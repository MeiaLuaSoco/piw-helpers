// ==UserScript==
// @name         PIW Próximo Alvo — Pokédex 100 abates
// @namespace    piw-proximo-alvo
// @version      1.0.0
// @description  Lê a Pokédex, lista as espécies com menos de 100 abates em ordem, viaja para a área de caça do próximo alvo e monitora o progresso até 100/100, avançando sozinho para o próximo. Não resgata bônus — só avisa quando está disponível.
// @author       Mestre
// @match        https://poke.idleworld.online/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==
(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // CONFIG
  // ---------------------------------------------------------------------------
  const TARGET_KILLS = 100;              // abates para desbloquear a espécie
  const CHECK_EVERY_MS = 5 * 60 * 1000;  // verifica o progresso a cada 5 min
  const STEP_TIMEOUT = 25000;
  const MAX_SKIPS = 5;                   // viagens falhas seguidas antes de parar

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function waitFor(fn, timeoutMs, intervalMs) {
    const t0 = Date.now();
    for (;;) {
      let v = null;
      try { v = fn(); } catch (e) {}
      if (v) return v;
      if (Date.now() - t0 > (timeoutMs || STEP_TIMEOUT)) return null;
      await sleep(intervalMs || 250);
    }
  }
  const norm = s => (s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  const txt = el => norm(el ? el.innerText : '');
  const visible = el => !!(el && el.offsetParent !== null);

  // Elementos visíveis cujo texto casa com o padrão, preferindo os mais internos.
  function leafMatches(regex, tags) {
    const out = [];
    const els = document.querySelectorAll(tags || 'button,a,div,span,li');
    for (const el of els) {
      if (!visible(el)) continue;
      if (!regex.test(txt(el))) continue;
      let hasChild = false;
      for (const d of el.querySelectorAll('button,a,div,span,li')) {
        if (d !== el && regex.test(txt(d))) { hasChild = true; break; }
      }
      if (!hasChild) out.push(el);
    }
    return out;
  }
  function clickEl(el) {
    if (!el) return false;
    try { el.scrollIntoView({ block: 'center' }); } catch (e) {}
    el.click();
    return true;
  }
  function setInputValue(input, value) {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ---------------------------------------------------------------------------
  // ESTADO (separado por conta: BOLA7 e MEIALUASOCO jogam em abas diferentes,
  // mas o localStorage é o mesmo na origem — por isso a chave leva o nome)
  // ---------------------------------------------------------------------------
  function findCharName() {
    const cands = leafMatches(/Nível\s*\d+/, 'div,span');
    for (const el of cands) {
      const t = txt(el);
      const m = t.match(/^([A-Za-z0-9_]{3,20})\s+Nível/i);
      if (m) return m[1];
      const lines = t.split(' ').filter(Boolean);
      if (lines.length >= 2 && /^[A-Za-z0-9_]{3,20}$/.test(lines[0]) && /Nível/i.test(lines[1])) return lines[0];
    }
    return '';
  }
  let charName = '';
  function storeKey() {
    if (!charName) charName = findCharName();
    return 'piwProximoAlvo:' + (charName || 'conta');
  }
  function loadState() {
    try { return JSON.parse(localStorage.getItem(storeKey()) || '{}'); } catch (e) { return {}; }
  }
  function saveState() {
    try { localStorage.setItem(storeKey(), JSON.stringify(state)); } catch (e) {}
  }
  let state = Object.assign(
    { running: false, current: null, done: [], skipped: [], lastCheck: null, totalRead: 0, unlocked: 0 },
    loadState()
  );
  let checkTimer = null;
  let busy = false;
  let consecFails = 0; // viagens falhas seguidas (para parar se o mapa mudar)

  // ---------------------------------------------------------------------------
  // POKÉDEX — abrir, ler, fechar
  // ---------------------------------------------------------------------------
  function pokedexOpen() {
    return leafMatches(/CAPTURADOS/, 'div,span').length > 0 &&
      leafMatches(/DESBLOQUEADOS/, 'div,span').length > 0;
  }
  async function openPokedex() {
    if (pokedexOpen()) return true;
    const btns = leafMatches(/Pok[eé]dex/i, 'button,a,div,span');
    for (const b of btns) {
      clickEl(b);
      if (await waitFor(() => pokedexOpen(), 8000)) return true;
    }
    return false;
  }
  async function closePokedex() {
    const closers = leafMatches(/^[×✕]$/, 'button,span,div');
    for (const c of closers) {
      clickEl(c);
      await sleep(400);
      if (!pokedexOpen()) return true;
    }
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await sleep(400);
    if (!pokedexOpen()) return true;
    const btns = leafMatches(/Pok[eé]dex/i, 'button,a,div,span');
    if (btns.length) clickEl(btns[0]);
    await sleep(400);
    return !pokedexOpen();
  }

  // Lê UMA entrada da lista a partir de um elemento que contém "#NNN" e "X/100 abates".
  function parseEntry(el) {
    const t = txt(el);
    const mNum = t.match(/#(\d{1,4})/);
    const mAb = t.match(/(\d+)\s*\/\s*100\s*abates/i);
    if (!mNum || !mAb) return null;
    const mName = t.match(/#\d{1,4}\s+([A-Za-zÀ-ú' .\-]+?)(?:\s+\d+\s*\/\s*100|\s*$)/);
    const name = mName ? mName[1].trim() : '';
    if (!name) return null;
    return { num: parseInt(mNum[1], 10), name, abates: parseInt(mAb[1], 10), el };
  }
  function parseEntriesFromDom() {
    const out = [];
    const els = document.querySelectorAll('div,li,button,article,section');
    for (const el of els) {
      if (!visible(el)) continue;
      const t = txt(el);
      if (!/#\d{1,4}/.test(t) || !/(\d+)\s*\/\s*100\s*abates/i.test(t)) continue;
      let inner = false;
      for (const d of el.querySelectorAll('div,li,button,article,section')) {
        const dt = txt(d);
        if (/#\d{1,4}/.test(dt) && /(\d+)\s*\/\s*100\s*abates/i.test(dt)) { inner = true; break; }
      }
      if (inner) continue;
      const e = parseEntry(el);
      if (e) out.push(e);
    }
    return out;
  }
  function pokedexScrollContainer() {
    const entries = parseEntriesFromDom();
    if (!entries.length) return null;
    let el = entries[0].el;
    for (let i = 0; i < 10 && el; i++) {
      el = el.parentElement;
      if (el && el.scrollHeight > el.clientHeight + 20) return el;
    }
    return null;
  }
  // Rola a lista da Pokédex até não aparecer mais nenhuma espécie nova.
  async function readPokedex() {
    const seen = new Map();
    let stable = 0;
    for (let step = 0; step < 60 && stable < 3; step++) {
      const before = seen.size;
      for (const e of parseEntriesFromDom()) {
        if (!seen.has(e.num)) seen.set(e.num, { num: e.num, name: e.name, abates: e.abates });
      }
      if (seen.size === before) stable++;
      else stable = 0;
      const cont = pokedexScrollContainer();
      if (!cont) break;
      cont.scrollTop = Math.min(cont.scrollHeight, cont.scrollTop + cont.clientHeight * 0.9);
      await sleep(350);
    }
    return [...seen.values()].sort((a, b) => a.num - b.num);
  }

  // ---------------------------------------------------------------------------
  // MAPA — abrir e viajar para a área do alvo
  // ---------------------------------------------------------------------------
  function mapOpen() {
    return leafMatches(/Buscar hunt/i, 'input').length > 0;
  }
  async function openMap() {
    if (mapOpen()) return true;
    const mundo = leafMatches(/^Mundo$/i, 'button,a,div,span');
    for (const m of mundo) {
      clickEl(m);
      await sleep(700);
      const mapa = leafMatches(/^Mapa$/i, 'button,a,div,span');
      for (const mp of mapa) {
        clickEl(mp);
        if (await waitFor(() => mapOpen(), 9000)) return true;
      }
    }
    return false;
  }
  async function travelTo(entry) {
    if (!await openMap()) return { ok: false, reason: 'não consegui abrir o mapa (Mundo > Mapa)' };
    const input = await waitFor(() => leafMatches(/Buscar hunt/i, 'input')[0], 9000);
    if (!input) return { ok: false, reason: 'campo "Buscar hunt…" não encontrado' };
    setInputValue(input, entry.name);
    await sleep(1000);
    const btns = leafMatches(/Viajar/i, 'button,a');
    let target = null;
    for (const b of btns) {
      let p = b.parentElement;
      for (let i = 0; i < 5 && p; i++) {
        if (txt(p).toLowerCase().includes(entry.name.toLowerCase())) { target = b; break; }
        p = p.parentElement;
      }
      if (target) break;
    }
    if (!target) target = btns[0];
    if (!target) return { ok: false, reason: 'nenhum botão "Viajar" para ' + entry.name + ' — pode não haver caça dele liberada' };
    clickEl(target);
    await sleep(2500);
    if (mapOpen()) return { ok: false, reason: 'o mapa continuou aberto após clicar em Viajar' };
    return { ok: true };
  }

  // ---------------------------------------------------------------------------
  // FLUXO — avançar, verificar, concluir
  // ---------------------------------------------------------------------------
  async function refreshList() {
    if (!await openPokedex()) return null;
    const list = await readPokedex();
    await closePokedex();
    return list;
  }
  async function advance(entries) {
    if (!state.running) return;
    entries = entries || await refreshList();
    if (!entries || entries.length < 10) {
      toast('Não consegui ler a Pokédex (poucas espécies lidas). Abra a Pokédex e toque em "Ler Pokédex".');
      state.running = false; saveState(); updatePanel();
      return;
    }
    state.totalRead = entries.length;
    state.unlocked = entries.filter(e => e.abates >= TARGET_KILLS).length;
    saveState();
    const next = entries.find(e =>
      e.abates < TARGET_KILLS && !state.done.includes(e.num) && !state.skipped.includes(e.num));
    if (!next) {
      state.running = false; state.current = null; saveState(); updatePanel();
      toast('🎉 Pokédex completa! Todas as espécies lidas estão com 100/100 abates.');
      return;
    }
    state.current = { num: next.num, name: next.name, abates: next.abates };
    saveState(); updatePanel();
    let tries = 0, res = null;
    while (tries < 2) {
      res = await travelTo(next);
      if (res.ok) break;
      tries++;
      await sleep(1500);
    }
    if (!res || !res.ok) {
      state.skipped.push(next.num); saveState();
      consecFails++;
      logLine('⚠ ' + next.name + ': ' + (res ? res.reason : 'falha') + ' — pulando para o próximo.');
      if (consecFails >= MAX_SKIPS) {
        state.running = false; saveState(); updatePanel();
        toast('Parei após ' + MAX_SKIPS + ' viagens falhas seguidas. Veja o painel para os motivos.');
        return;
      }
      await sleep(1000);
      await advance(entries);
      return;
    }
    consecFails = 0;
    logLine('🏹 Caçando ' + next.name + ' (#' + String(next.num).padStart(3, '0') + ') — ' + next.abates + '/100 abates.');
    scheduleNextCheck();
  }

  async function checkTargetProgress() {
    if (!state.current) return null;
    const opened = await openPokedex();
    if (!opened) return { ok: false, reason: 'não consegui abrir a Pokédex' };
    const entries = await readPokedex();
    await closePokedex();
    const cur = entries.find(e => e.num === state.current.num);
    if (!cur) return { ok: false, reason: 'alvo não encontrado na Pokédex' };
    state.current.abates = cur.abates;
    state.lastCheck = Date.now();
    state.totalRead = entries.length;
    state.unlocked = entries.filter(e => e.abates >= TARGET_KILLS).length;
    saveState();
    return { ok: true, abates: cur.abates, entries };
  }

  function scheduleNextCheck() {
    clearTimeout(checkTimer);
    if (!state.running || !state.current) return;
    checkTimer = setTimeout(runCheck, CHECK_EVERY_MS);
  }
  async function runCheck() {
    if (!state.running || !state.current || busy) return;
    busy = true;
    try {
      const r = await checkTargetProgress();
      updatePanel();
      if (r && r.ok) {
        if (r.abates >= TARGET_KILLS) {
          state.done.push(state.current.num);
          logLine('✅ ' + state.current.name + ' chegou a 100/100 abates! Bônus +25% XP disponível — resgate na Pokédex.');
          toast('✅ ' + state.current.name + ' chegou a 100/100! Bônus +25% XP liberado.');
          state.current = null; saveState(); updatePanel();
          await advance(r.entries);
        } else {
          logLine('… ' + state.current.name + ': ' + r.abates + '/100 abates.');
          scheduleNextCheck();
        }
      } else {
        logLine('⚠ Verificação falhou (' + (r ? r.reason : 'sem alvo') + '). Tento de novo em 5 min.');
        scheduleNextCheck();
      }
    } finally {
      busy = false;
    }
  }

  async function start() {
    if (state.running) return;
    if (busy) return;
    busy = true;
    try {
      state.running = true; state.skipped = []; saveState(); updatePanel();
      logLine('▶ Iniciando: lendo a Pokédex…');
      if (!await openPokedex()) {
        toast('Não consegui abrir a Pokédex. Abra ela e toque em "Ler Pokédex".');
        state.running = false; saveState(); updatePanel();
        return;
      }
      const list = await readPokedex();
      await closePokedex();
      if (!list || list.length < 10) {
        toast('Li poucas espécies (' + (list ? list.length : 0) + '). Abra a Pokédex, role até o fim e toque em "Ler Pokédex".');
        state.running = false; saveState(); updatePanel();
        return;
      }
      logLine('📖 Pokédex lida: ' + list.length + ' espécies, ' +
        list.filter(e => e.abates >= TARGET_KILLS).length + ' com 100/100.');
      await advance(list);
    } finally {
      busy = false;
    }
  }
  function pause() {
    state.running = false; clearTimeout(checkTimer); saveState(); updatePanel();
    logLine('⏸ Pausado. O alvo atual continua salvo — toque em Iniciar para continuar.');
  }
  function stopAll() {
    state.running = false; state.current = null; clearTimeout(checkTimer); saveState(); updatePanel();
    logLine('⏹ Parado.');
  }

  // ---------------------------------------------------------------------------
  // PAINEL
  // ---------------------------------------------------------------------------
  let panel = null, logBox = null, statusLine = null;
  function toast(msg, ms) {
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = [
      'position:fixed', 'left:50%', 'bottom:16px', 'transform:translateX(-50%)',
      'z-index:1000002', 'background:rgba(10,14,24,0.97)', 'border:2px solid #d4af37',
      'border-radius:12px', 'padding:10px 16px', 'color:#fff',
      'font-family:Arial,sans-serif', 'font-size:13px', 'box-shadow:0 6px 24px rgba(0,0,0,0.6)',
      'max-width:90vw', 'text-align:center'
    ].join(';');
    document.body.appendChild(t);
    setTimeout(() => t.remove(), ms || 6000);
  }
  function logLine(msg) {
    if (!logBox) return;
    const d = document.createElement('div');
    d.textContent = msg;
    logBox.appendChild(d);
    logBox.scrollTop = logBox.scrollHeight;
    while (logBox.children.length > 40) logBox.removeChild(logBox.firstChild);
  }
  function buildPanel() {
    if (panel) return;
    panel = document.createElement('div');
    panel.id = 'piw-alvo-panel';
    panel.style.cssText = [
      'position:fixed', 'right:12px', 'bottom:132px', 'z-index:999998',
      'width:300px', 'background:rgba(10,14,24,0.97)', 'border:2px solid #d4af37',
      'border-radius:12px', 'padding:10px 12px', 'color:#fff',
      'font-family:Arial,sans-serif', 'font-size:12px', 'line-height:1.5',
      'box-shadow:0 6px 24px rgba(0,0,0,0.6)'
    ].join(';');
    panel.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center">
        <b style="font-size:14px">🎯 Próximo Alvo</b>
        <span id="piw-alvo-conta" style="color:#9ca3af;font-size:11px"></span>
      </div>
      <div id="piw-alvo-status" style="margin:6px 0;color:#d1d5db">Parado.</div>
      <div id="piw-alvo-bar" style="background:#1e293b;border-radius:6px;height:10px;overflow:hidden;margin:4px 0">
        <div id="piw-alvo-fill" style="background:#4ade80;height:100%;width:0%"></div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
        <button id="piw-alvo-start" style="flex:1;background:#16a34a;color:#fff;border:none;border-radius:8px;padding:5px 8px;font-weight:bold;cursor:pointer">▶ Iniciar</button>
        <button id="piw-alvo-pause" style="flex:1;background:#ca8a04;color:#fff;border:none;border-radius:8px;padding:5px 8px;font-weight:bold;cursor:pointer">⏸ Pausar</button>
        <button id="piw-alvo-stop" style="background:#dc2626;color:#fff;border:none;border-radius:8px;padding:5px 8px;font-weight:bold;cursor:pointer">⏹</button>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
        <button id="piw-alvo-check" style="flex:1;background:#2563eb;color:#fff;border:none;border-radius:8px;padding:5px 8px;font-weight:bold;cursor:pointer">🔄 Verificar agora</button>
        <button id="piw-alvo-list" style="flex:1;background:#374151;color:#fff;border:none;border-radius:8px;padding:5px 8px;font-weight:bold;cursor:pointer">📋 Lista</button>
        <button id="piw-alvo-read" style="flex:1;background:#374151;color:#fff;border:none;border-radius:8px;padding:5px 8px;font-weight:bold;cursor:pointer">📖 Ler Pokédex</button>
      </div>
      <div id="piw-alvo-log" style="margin-top:8px;max-height:110px;overflow:auto;color:#9ca3af;font-size:11px;border-top:1px solid #1e293b;padding-top:6px"></div>
      <div style="color:#6b7280;font-size:10px;margin-top:6px">Verifica o progresso a cada 5 min (a caça continua rodando). Não resgata bônus — só avisa.</div>`;
    document.body.appendChild(panel);
    statusLine = panel.querySelector('#piw-alvo-status');
    logBox = panel.querySelector('#piw-alvo-log');
    panel.querySelector('#piw-alvo-start').addEventListener('click', () => { start(); });
    panel.querySelector('#piw-alvo-pause').addEventListener('click', () => { pause(); });
    panel.querySelector('#piw-alvo-stop').addEventListener('click', () => { stopAll(); });
    panel.querySelector('#piw-alvo-check').addEventListener('click', () => {
      if (state.current && !busy) { toast('Verificando o progresso do alvo…'); runCheck(); }
      else if (!state.current) toast('Nenhum alvo ativo. Toque em Iniciar.');
    });
    panel.querySelector('#piw-alvo-list').addEventListener('click', () => { showListModal(); });
    panel.querySelector('#piw-alvo-read').addEventListener('click', async () => {
      if (!pokedexOpen()) { toast('Abra a Pokédex primeiro e toque de novo.'); return; }
      const list = await readPokedex();
      state.totalRead = list.length;
      state.unlocked = list.filter(e => e.abates >= TARGET_KILLS).length;
      saveState(); updatePanel();
      toast('Pokédex lida: ' + list.length + ' espécies, ' + state.unlocked + ' com 100/100. Faltam ' +
        list.filter(e => e.abates < TARGET_KILLS).length + '.');
    });
    updatePanel();
  }
  function updatePanel() {
    if (!panel) return;
    const conta = panel.querySelector('#piw-alvo-conta');
    if (conta) conta.textContent = charName || findCharName() || '';
    if (!statusLine) return;
    const miss = state.totalRead ? (state.totalRead - state.unlocked) : null;
    let html;
    if (state.current) {
      html = `<b style="color:#4ade80">${escapeHtml(state.current.name)}</b> (#${String(state.current.num).padStart(3, '0')})<br>` +
        `${state.current.abates}/100 abates — faltam ${Math.max(0, 100 - state.current.abates)}<br>` +
        `<span style="color:#9ca3af">${state.running ? 'Monitorando… próxima verificação em 5 min.' : 'Pausado.'}</span>`;
      const fill = panel.querySelector('#piw-alvo-fill');
      if (fill) fill.style.width = Math.min(100, state.current.abates) + '%';
    } else {
      html = state.running ? 'Procurando o próximo alvo…' :
        (miss != null ? `Parado. ${state.unlocked}/${state.totalRead} desbloqueados — faltam ${miss}.` : 'Parado. Toque em Iniciar.');
      const fill = panel.querySelector('#piw-alvo-fill');
      if (fill) fill.style.width = '0%';
    }
    if (state.lastCheck) {
      html += `<br><span style="color:#6b7280;font-size:11px">Última verificação: ${new Date(state.lastCheck).toLocaleTimeString('pt-BR')}</span>`;
    }
    statusLine.innerHTML = html;
    const startBtn = panel.querySelector('#piw-alvo-start');
    if (startBtn) startBtn.textContent = state.running ? '▶ Rodando…' : '▶ Iniciar';
  }

  async function showListModal() {
    let list = null;
    if (pokedexOpen()) {
      list = await readPokedex();
    } else {
      toast('Abrindo a Pokédex para ler a lista…');
      list = await refreshList();
    }
    if (!list || list.length < 10) {
      toast('Não consegui ler a lista. Abra a Pokédex e tente de novo.');
      return;
    }
    const missing = list.filter(e => e.abates < TARGET_KILLS);
    const overlay = document.createElement('div');
    overlay.style.cssText = [
      'position:fixed', 'inset:0', 'z-index:1000003', 'background:rgba(0,0,0,0.75)',
      'display:flex', 'align-items:center', 'justify-content:center', 'font-family:Arial,sans-serif'
    ].join(';');
    overlay.innerHTML =
      `<div style="background:#0f172a;border:2px solid #d4af37;border-radius:14px;max-width:520px;width:94%;max-height:86vh;display:flex;flex-direction:column;color:#fff">
        <div style="padding:14px 16px 8px;display:flex;justify-content:space-between;align-items:center">
          <b style="font-size:15px">📋 Faltam ${missing.length} espécies para 100 abates</b>
          <button id="piw-alvo-lm-close" style="background:#dc2626;color:#fff;border:none;border-radius:8px;padding:4px 12px;font-weight:bold;cursor:pointer">✕</button>
        </div>
        <div style="padding:0 16px 8px;color:#9ca3af;font-size:12px">Em ordem da Pokédex. O "Ir" viaja para a área daquele Pokémon. Os selvagens aparecem aleatoriamente na área.</div>
        <div style="overflow:auto;padding:0 16px 16px">
          <table style="border-collapse:collapse;width:100%;font-size:12px">
            <thead><tr style="color:#9ca3af;text-align:left"><th style="padding:4px 6px">#</th><th style="padding:4px 6px">Pokémon</th><th style="padding:4px 6px">Abates</th><th style="padding:4px 6px">Faltam</th><th></th></tr></thead>
            <tbody>${missing.map(e => `<tr style="border-top:1px solid #1e293b">
              <td style="padding:4px 6px;color:#9ca3af">#${String(e.num).padStart(3, '0')}</td>
              <td style="padding:4px 6px"><b>${escapeHtml(e.name)}</b>${state.current && state.current.num === e.num ? ' 🎯' : ''}</td>
              <td style="padding:4px 6px">${e.abates}/100</td>
              <td style="padding:4px 6px">${100 - e.abates}</td>
              <td style="padding:4px 6px;text-align:right"><button data-num="${e.num}" data-name="${escapeHtml(e.name)}" style="background:#2563eb;color:#fff;border:none;border-radius:6px;padding:3px 10px;font-weight:bold;cursor:pointer">Ir</button></td>
            </tr>`).join('')}</tbody>
          </table>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.querySelector('#piw-alvo-lm-close').addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    overlay.querySelectorAll('[data-num]').forEach(b => {
      b.addEventListener('click', async () => {
        overlay.remove();
        const entry = { num: parseInt(b.dataset.num, 10), name: b.dataset.name, abates: 0 };
        state.running = true; state.current = entry; saveState(); updatePanel();
        const res = await travelTo(entry);
        if (res.ok) {
          toast('🏹 Caçando ' + entry.name + '. O monitoramento continua a cada 5 min.');
          scheduleNextCheck();
        } else {
          toast('Não consegui viajar para ' + entry.name + ': ' + res.reason);
          state.running = false; state.current = null; saveState(); updatePanel();
        }
      });
    });
  }

  // Botão para mostrar/esconder o painel.
  const toggleBtn = document.createElement('button');
  toggleBtn.textContent = '🎯 Próximo Alvo';
  toggleBtn.title = 'PIW Próximo Alvo — lista os que faltam para 100 abates, viaja e monitora';
  toggleBtn.style.cssText = [
    'position:fixed', 'right:12px', 'bottom:92px', 'z-index:999999',
    'background:#7c3aed', 'color:#fff', 'border:none', 'border-radius:20px',
    'padding:6px 12px', 'font-weight:bold', 'font-size:12px',
    'cursor:pointer', 'box-shadow:0 2px 10px rgba(0,0,0,0.5)'
  ].join(';');
  toggleBtn.addEventListener('click', () => {
    if (!panel) { buildPanel(); return; }
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
  });
  document.body.appendChild(toggleBtn);
  buildPanel();
  if (state.running && state.current) {
    logLine('▶ Retomado: monitorando ' + state.current.name + ' (' + state.current.abates + '/100).');
    scheduleNextCheck();
  } else if (state.current) {
    logLine('Alvo salvo: ' + state.current.name + ' (' + state.current.abates + '/100). Toque em Iniciar para continuar.');
  }
  updatePanel();
})();
