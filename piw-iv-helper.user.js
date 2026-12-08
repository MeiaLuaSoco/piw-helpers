// ==UserScript==
// @name         PIW IV Helper — Depósito (Poke Idle World)
// @namespace    piw-iv-helper
// @version      2.0.0
// @description  Ao passar o mouse num Pokémon do Depósito/Breeding Box, estima os IVs com a fórmula do PIW Tools. O botão "Escanear Box" passa por todos os Pokémons da lista e mostra uma tabela ranqueada com os que chegam mais perto de 32.
// @author       Mestre
// @match        https://poke.idleworld.online/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==
(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // DADOS — stats base dos Pokémons (mesma base usada pelo PIW Tools).
  // Ordem: [HP, Atk, Def, SpA, SpD, Vel]
  // ---------------------------------------------------------------------------
  const BASE = {"abomasnow":[90,92,75,92,85,60],"abra":[25,20,15,105,55,90],"absol":[65,130,60,75,60,75],"aegislash":[60,50,150,50,150,60],"aerodactyl":[80,105,65,60,75,130],"aggron":[70,110,180,60,60,50],"aipom":[55,70,55,40,55,85],"alakazam":[55,50,45,135,95,120],"altaria":[75,70,90,70,105,80],"ampharos":[90,75,85,115,90,55],"ancient dragonair":[61,84,65,70,70,70],"ancient granbull":[90,120,75,60,60,45],"ancient hypno":[85,73,70,73,115,67],"ancient marowak":[60,80,110,50,80,45],"ancient meganium":[80,82,100,83,100,80],"ancient pinsir":[65,125,100,55,70,85],"ancient pupitar":[70,84,70,65,70,51],"ancient xatu":[65,75,70,95,70,95],"appletun":[110,85,80,100,80,30],"arbok":[60,85,69,65,79,80],"arcanine":[90,110,80,100,80,95],"archen":[55,112,45,74,45,70],"archeops":[75,140,65,112,65,110],"ariados":[70,90,70,60,60,40],"aron":[50,70,100,40,40,30],"articuno":[90,85,100,95,125,85],"azumarill":[100,50,80,60,80,50],"bagon":[45,75,60,40,30,50],"baltoy":[40,40,55,40,70,55],"banette":[64,115,65,83,63,65],"banshee misdreavus":[60,60,60,85,85,85],"barboach":[50,48,43,46,41,60],"bastiodon":[60,52,168,47,138,30],"bayleef":[60,62,80,63,80,60],"beedrill":[65,90,40,45,80,75],"beldum":[40,55,80,35,60,30],"bellossom":[75,80,95,90,100,50],"bellsprout":[50,75,35,70,30,40],"blastoise":[79,83,100,85,105,78],"blaziken":[80,120,70,110,70,80],"blissey":[255,10,10,75,135,55],"brave alakazam":[55,50,45,135,95,120],"brave arcanine":[90,110,80,100,80,95],"brave blastoise":[79,83,100,85,105,78],"brave charizard":[78,84,78,109,85,100],"brave clefable":[95,70,73,95,90,60],"brave mantine":[65,40,70,80,140,70],"brave nidoking":[81,102,77,85,75,85],"brave nidoqueen":[90,92,87,75,85,76],"brave noctowl":[100,50,50,76,96,70],"brave steelix":[75,85,200,55,65,30],"brave venusaur":[80,82,83,100,100,80],"braviary":[100,123,75,57,75,80],"brute rhydon":[105,130,120,45,45,40],"bulbasaur":[45,49,49,65,65,45],"butterfree":[60,45,50,90,80,70],"cacturne":[70,115,60,115,60,55],"camerupt":[70,100,70,105,75,40],"carracosta":[74,108,133,83,65,32],"carvanha":[45,90,20,65,20,65],"castform fire":[70,70,70,70,70,70],"caterpie":[45,30,35,20,20,45],"celebi":[100,100,100,100,100,100],"chandelure":[60,55,90,145,90,80],"chansey":[250,5,5,35,105,50],"charged raichu":[60,90,55,90,80,110],"charizard":[78,84,78,109,85,100],"charmander":[39,52,43,60,50,65],"charmeleon":[58,64,58,80,65,80],"chikorita":[45,49,65,49,65,45],"chinchou":[75,38,38,56,56,67],"claydol":[60,70,105,70,120,75],"clefable":[95,70,73,95,90,60],"clefairy":[70,45,48,60,65,35],"cleffa":[50,25,28,45,55,15],"cloyster":[50,95,180,85,45,70],"combusken":[60,85,60,85,60,55],"corphish":[43,80,65,50,35,35],"corsola":[55,55,85,65,85,35],"cranidos":[67,125,40,30,30,58],"crawdaunt":[63,120,85,90,55,55],"crobat":[85,90,80,70,80,130],"croconaw":[65,80,80,59,63,58],"cubone":[50,50,95,40,50,35],"cyndaquil":[39,52,43,60,50,65],"dark crobat":[85,90,80,70,80,130],"delibird":[45,55,45,65,45,75],"dewgong":[90,70,80,70,95,70],"diglett":[10,55,25,35,45,95],"ditto":[48,48,48,48,48,48],"dodrio":[60,110,70,60,60,100],"doduo":[35,85,45,35,35,75],"donphan":[90,120,120,60,60,50],"dragalge":[65,75,90,97,123,44],"dragonair":[61,84,65,70,70,70],"dragonite":[91,134,95,100,100,80],"drampa":[78,60,85,135,91,36],"dratini":[41,64,45,50,50,50],"drowzee":[60,48,45,43,90,42],"dugtrio":[35,80,50,50,70,120],"dunsparce":[100,70,70,65,65,45],"dusclops":[40,70,130,60,130,25],"dusknoir":[45,100,135,65,135,45],"duskull":[20,40,90,30,90,25],"eelektrik":[65,85,70,75,70,40],"eelektross":[85,115,80,105,80,50],"eevee":[55,55,50,45,65,55],"ekans":[35,60,44,40,54,55],"electabuzz":[65,83,57,95,85,105],"electivire":[75,123,67,95,85,95],"electrike":[40,45,40,65,40,65],"electrode":[60,50,70,80,80,140],"elekid":[45,63,37,65,55,95],"enigmatic girafarig":[70,80,65,90,65,85],"enraged typhlosion":[78,84,78,109,85,100],"entei":[115,115,85,90,75,100],"espeon":[65,65,60,130,95,110],"espurr":[62,48,54,63,60,68],"evil cloyster":[50,95,180,85,45,70],"exeggcute":[60,40,80,60,45,40],"exeggutor":[95,95,85,125,65,55],"exploud":[104,91,63,91,73,68],"farfetchd":[52,65,55,58,62,60],"fearow":[65,90,65,61,61,100],"feebas":[20,15,20,10,55,80],"feraligatr":[85,105,100,79,83,78],"flaaffy":[70,55,55,80,60,45],"flabebe":[44,38,39,61,79,42],"flareon":[65,130,60,95,110,65],"floette":[54,45,47,75,98,52],"florges":[78,65,68,112,154,75],"flygon":[80,100,80,80,80,100],"forretress":[75,90,140,60,60,40],"freezing dewgong":[90,70,80,70,95,70],"furious ampharos":[90,75,85,115,90,55],"furious gyarados":[95,125,79,60,100,81],"furious magmar":[65,95,57,100,85,93],"furious pidgeot":[83,80,75,70,70,101],"furious sandslash":[75,100,110,45,55,65],"furious scyther":[70,110,80,55,80,105],"furious skarmory":[65,80,140,40,70,70],"furious wigglytuff":[140,70,45,85,50,45],"furret":[85,76,64,45,55,90],"gabite":[68,90,65,50,55,82],"gallade":[68,125,65,65,115,80],"garchomp":[108,130,95,80,85,102],"gardevoir":[68,65,65,125,115,80],"gastly":[30,35,30,100,35,80],"gengar":[60,65,60,130,75,110],"geodude":[40,80,100,30,30,20],"gible":[58,70,45,40,45,42],"girafarig":[70,80,65,90,65,85],"glaceon":[65,60,110,130,95,65],"glalie":[80,80,80,80,80,80],"gligar":[65,75,105,35,65,85],"gliscor":[75,95,125,45,75,95],"gloom":[60,65,70,85,75,40],"gogoat":[123,100,62,97,81,68],"golbat":[75,80,70,65,75,90],"goldeen":[45,67,60,35,50,63],"golduck":[80,82,78,95,80,85],"golem":[80,120,130,55,65,45],"goodra":[90,100,70,110,150,80],"goomy":[45,50,35,55,75,40],"granbull":[90,120,75,60,60,45],"graveler":[55,95,115,45,45,35],"grimer":[80,80,50,40,50,25],"grovyle":[50,65,45,85,65,95],"growlithe":[55,70,45,70,50,60],"grumpig":[80,45,65,90,110,80],"gyarados":[95,125,79,60,100,81],"hard golem":[80,120,130,55,65,45],"haunter":[45,50,45,115,55,95],"heavy piloswine":[100,100,80,60,60,50],"heracross":[80,125,75,40,95,85],"hitmonchan":[50,105,79,35,110,76],"hitmonlee":[50,120,53,35,110,87],"hitmontop":[50,95,95,35,110,70],"ho-oh":[106,130,90,110,154,90],"hoothoot":[60,30,30,36,56,50],"hoppip":[35,35,40,35,55,50],"horsea":[30,40,70,70,25,60],"houndoom":[75,90,50,110,80,95],"houndour":[45,60,30,80,50,65],"hypno":[85,73,70,73,115,67],"igglybuff":[90,30,15,40,20,15],"infernape":[76,104,71,104,71,108],"ivysaur":[60,62,63,80,80,60],"jigglypuff":[115,45,20,45,25,20],"jolteon":[65,65,60,110,95,130],"jumpluff":[75,55,70,55,95,110],"jynx":[65,50,35,115,95,95],"kabuto":[30,80,90,55,45,55],"kabutops":[60,115,105,65,70,80],"kadabra":[40,35,30,120,70,105],"kakuna":[45,25,50,25,25,35],"kangaskhan":[105,95,80,40,80,90],"kingdra":[75,95,95,95,95,85],"kingler":[55,130,115,50,50,75],"kirlia":[38,35,35,65,55,50],"klang":[60,80,95,70,85,50],"klink":[40,55,70,45,60,30],"klinklang":[60,100,115,70,85,90],"koffing":[40,65,95,60,45,35],"krabby":[30,105,90,25,25,50],"lairon":[60,90,140,50,50,40],"lampent":[60,40,60,95,60,55],"lanturn":[125,58,58,76,76,67],"lapras":[130,85,80,85,95,60],"larvesta":[55,85,55,50,55,60],"larvitar":[50,64,50,45,50,41],"leafeon":[65,110,130,60,65,95],"ledian":[55,35,50,55,110,85],"ledyba":[40,20,30,40,80,55],"lickitung":[90,55,75,60,75,30],"lilligant":[70,60,75,110,75,90],"litleo":[62,50,58,73,54,72],"litwick":[50,30,55,65,55,20],"lombre":[60,50,50,60,70,50],"lopunny":[65,76,84,54,96,105],"lotad":[40,30,30,40,50,30],"loudred":[84,71,43,71,43,48],"lucario":[70,110,70,115,70,90],"ludicolo":[80,70,70,90,100,70],"lugia":[106,90,130,90,154,110],"lunatone":[70,55,65,95,85,70],"luxray":[80,120,79,95,79,70],"machamp":[90,130,80,65,85,55],"machoke":[80,100,70,50,60,45],"machop":[70,80,50,35,35,35],"magby":[45,75,37,70,55,83],"magcargo":[50,50,120,80,80,30],"magikarp":[20,10,55,15,20,80],"magmar":[65,95,57,100,85,93],"magmortar":[75,95,67,125,95,83],"magnemite":[25,35,70,95,55,45],"magnetic electabuzz":[65,83,57,95,85,105],"magneton":[50,60,95,120,70,70],"magnezone":[70,70,115,130,90,60],"makuhita":[72,60,30,20,30,25],"manectric":[70,75,60,105,60,105],"mankey":[40,80,35,35,45,70],"mantine":[65,40,70,80,140,70],"mantyke":[45,20,50,60,120,50],"mareep":[55,40,40,65,45,35],"marill":[70,20,50,20,50,40],"marowak":[60,80,110,50,80,45],"marshtomp":[70,85,70,60,70,50],"mawile":[50,85,85,55,55,50],"medicham":[60,60,75,60,75,80],"meditite":[30,40,55,40,55,60],"mega alakazam":[55,50,65,175,95,150],"mega altaria":[75,110,110,110,105,80],"mega blastoise":[79,103,120,135,115,78],"mega gardevoir":[68,85,65,165,135,100],"mega lucario":[70,145,88,140,70,112],"mega sableye":[50,85,125,85,115,20],"meganium":[80,82,100,83,100,80],"meowth":[40,45,35,40,40,90],"metagross":[80,135,130,95,90,70],"metang":[60,75,100,55,80,50],"metapod":[50,20,55,25,25,30],"mew":[100,100,100,100,100,100],"mewtwo":[106,110,90,154,90,130],"mightyena":[70,90,70,60,60,70],"milch-miltank":[95,80,105,40,70,100],"milotic":[95,60,79,100,125,81],"miltank":[95,80,105,40,70,100],"misdreavus":[60,60,60,85,85,85],"moltres":[90,100,90,125,85,90],"mr. mime":[40,45,65,100,120,90],"mudkip":[50,70,50,50,50,40],"muk":[105,105,75,65,100,50],"murkrow":[60,85,42,85,42,91],"natu":[40,50,45,70,45,70],"nidoking":[81,102,77,85,75,85],"nidoqueen":[90,92,87,75,85,76],"nidoran female":[55,47,52,40,40,41],"nidoran male":[46,57,40,40,40,50],"nidorina":[70,62,67,55,55,56],"nidorino":[61,72,57,55,55,65],"nightmare abomasnow":[90,92,75,92,85,60],"nightmare alakazam":[55,50,45,135,95,120],"nightmare alolan diglett":[10,55,30,35,45,90],"nightmare alolan dugtrio":[35,100,60,50,70,110],"nightmare alolan meowth":[40,35,35,50,40,90],"nightmare alolan muk":[105,105,75,65,100,50],"nightmare alolan persian":[65,60,60,75,65,115],"nightmare alolan raichu":[60,85,50,95,85,110],"nightmare altaria":[75,70,90,70,105,80],"nightmare appletun":[110,85,80,100,80,30],"nightmare bagon":[45,75,60,40,30,50],"nightmare banette":[64,115,65,83,63,65],"nightmare barboach":[50,48,43,46,41,60],"nightmare beedrill":[65,90,40,45,80,75],"nightmare braviary":[100,123,75,57,75,80],"nightmare carvanha":[45,90,20,65,20,65],"nightmare chandelure":[60,55,90,145,90,80],"nightmare cloyster":[50,95,180,85,45,70],"nightmare cranidos":[67,125,40,30,30,58],"nightmare dragonair":[61,84,65,70,70,70],"nightmare dragonite":[91,134,95,100,100,80],"nightmare drampa":[78,60,85,135,91,36],"nightmare dratini":[41,64,45,50,50,50],"nightmare eelektrik":[65,85,70,75,70,40],"nightmare eelektross":[85,115,80,105,80,50],"nightmare elekid":[45,63,37,65,55,95],"nightmare espurr":[62,48,54,63,60,68],"nightmare farfetchd":[52,65,55,58,62,60],"nightmare gabite":[68,90,65,50,55,82],"nightmare galarian darmanitan":[105,140,55,30,55,95],"nightmare galarian darumaka":[70,90,45,15,45,50],"nightmare galarian farfetch'd":[52,95,55,58,62,55],"nightmare galarian meowth":[50,65,55,40,40,40],"nightmare gallade":[68,125,65,65,115,80],"nightmare garchomp":[108,130,95,80,85,102],"nightmare gardevoir":[68,65,65,125,115,80],"nightmare gible":[58,70,45,40,45,42],"nightmare glalie":[80,80,80,80,80,80],"nightmare gogoat":[123,100,62,97,81,68],"nightmare goodra":[90,100,70,110,150,80],"nightmare goomy":[45,50,35,55,75,40],"nightmare granbull":[90,120,75,60,60,45],"nightmare grimer":[80,80,50,40,50,25],"nightmare houndoom":[75,90,50,110,80,95],"nightmare infernape":[76,104,71,104,71,108],"nightmare kirlia":[38,35,35,65,55,50],"nightmare klang":[60,80,95,70,85,50],"nightmare klink":[40,55,70,45,60,30],"nightmare klinklang":[60,100,115,70,85,90],"nightmare lampent":[60,40,60,95,60,55],"nightmare lilligant":[70,60,75,110,75,90],"nightmare litleo":[62,50,58,73,54,72],"nightmare litwick":[50,30,55,65,55,20],"nightmare lunatone":[70,55,65,95,85,70],"nightmare luxray":[80,120,79,95,79,70],"nightmare machamp":[90,130,80,65,85,55],"nightmare machoke":[80,100,70,50,60,45],"nightmare magby":[45,75,37,70,55,83],"nightmare magnezone":[70,70,115,130,90,60],"nightmare manectric":[70,75,60,105,60,105],"nightmare mantine":[65,40,70,80,140,70],"nightmare mantyke":[45,20,50,60,120,50],"nightmare misdreavus":[60,60,60,85,85,85],"nightmare muk":[105,105,75,65,100,50],"nightmare ninetales":[73,76,75,81,100,100],"nightmare nuzleaf":[70,70,40,60,40,60],"nightmare petilil":[45,35,50,70,50,30],"nightmare pidgeot":[83,80,75,70,70,101],"nightmare piloswine":[100,100,80,60,60,50],"nightmare pinsir":[65,125,100,55,70,85],"nightmare porygon":[65,60,70,85,75,40],"nightmare pyroar female":[86,68,72,109,66,106],"nightmare raichu":[60,90,55,90,80,110],"nightmare ralts":[28,25,25,45,35,40],"nightmare rampardos":[97,165,60,65,50,58],"nightmare rockruff":[45,65,40,30,40,60],"nightmare rufflet":[70,83,50,37,50,60],"nightmare sandaconda":[72,107,125,65,70,71],"nightmare scizor":[70,130,100,55,80,65],"nightmare scolipede":[60,100,89,55,69,112],"nightmare seviper":[73,100,60,100,60,65],"nightmare sharpedo":[70,120,40,95,40,95],"nightmare shelgon":[65,95,100,60,50,50],"nightmare shiftry":[90,100,60,90,60,80],"nightmare shuppet":[44,75,35,63,33,45],"nightmare silicobra":[52,57,75,35,50,46],"nightmare simisear":[75,98,63,98,63,101],"nightmare sirfetch'd":[62,135,95,68,82,65],"nightmare skiddo":[66,65,48,62,57,52],"nightmare sliggoo":[68,75,53,83,113,60],"nightmare sneasel":[55,95,55,35,75,115],"nightmare snorunt":[50,50,50,50,50,50],"nightmare snubbull":[60,80,50,40,40,30],"nightmare solrock":[70,95,85,55,65,70],"nightmare spoink":[60,25,35,70,80,60],"nightmare starmie":[60,75,85,100,85,115],"nightmare steelix":[75,85,200,55,65,30],"nightmare sudowoodo":[70,100,115,30,65,30],"nightmare tangela":[65,55,115,100,40,60],"nightmare togekiss":[85,50,95,120,115,80],"nightmare togetic":[55,40,85,80,105,40],"nightmare torkoal":[70,85,140,85,70,20],"nightmare turtonator":[60,78,135,91,85,36],"nightmare tynamo":[35,55,40,45,40,60],"nightmare tyranitar":[100,134,110,95,100,61],"nightmare ursaring":[90,130,75,75,75,55],"nightmare venipede":[30,45,59,30,39,57],"nightmare weavile":[70,120,65,45,85,125],"nightmare whiscash":[110,78,73,76,71,60],"nightmare wormadam":[60,59,85,79,105,36],"ninetales":[73,76,75,81,100,100],"noctowl":[100,50,50,76,96,70],"numel":[60,60,40,65,45,35],"nuzleaf":[70,70,40,60,40,60],"octillery":[75,105,75,105,75,45],"oddish":[45,50,55,75,65,30],"omanyte":[35,40,100,90,55,35],"omastar":[70,60,125,115,70,55],"onix":[35,45,160,30,45,70],"pachirisu":[60,45,70,45,90,95],"pancham":[67,82,62,46,48,43],"pangoro":[95,124,78,69,71,58],"paras":[35,70,55,45,55,25],"parasect":[60,95,80,60,80,30],"pelipper":[60,50,100,85,70,65],"persian":[65,70,60,65,65,115],"petilil":[45,35,50,70,50,30],"phanpy":[90,60,60,40,40,40],"pichu":[20,40,15,35,35,60],"pidgeot":[83,80,75,70,70,101],"pidgeotto":[63,60,55,50,50,71],"pidgey":[40,45,40,35,35,56],"pikachu":[35,55,40,50,50,90],"piloswine":[100,100,80,60,60,50],"pineco":[50,65,90,35,35,15],"pinsir":[65,125,100,55,70,85],"politoed":[90,75,75,90,100,70],"poliwag":[40,50,40,40,40,90],"poliwhirl":[65,65,65,50,50,90],"poliwrath":[90,95,95,70,90,70],"ponyta":[50,85,55,65,65,90],"poochyena":[35,55,35,30,30,35],"porygon":[65,60,70,85,75,40],"porygon2":[85,80,90,105,95,60],"primeape":[65,105,60,60,70,95],"psy jynx":[65,50,35,115,95,95],"psyduck":[50,52,48,65,50,55],"pupitar":[70,84,70,65,70,51],"quagsire":[95,85,85,65,65,35],"quilava":[58,64,58,80,65,80],"qwilfish":[65,95,75,55,55,85],"raichu":[60,90,55,90,80,110],"raikou":[90,85,75,115,100,115],"ralts":[28,25,25,45,35,40],"rampardos":[97,165,60,65,50,58],"rapidash":[65,100,70,80,80,105],"raticate":[55,81,60,50,70,97],"rattata":[30,56,35,25,35,72],"remoraid":[35,65,35,65,35,65],"rhydon":[105,130,120,45,45,40],"rhyhorn":[80,85,95,30,30,25],"rhyperior":[115,140,130,55,55,40],"riolu":[40,70,40,35,40,60],"rockruff":[45,65,40,30,40,60],"roll donphan":[90,120,120,60,60,50],"rufflet":[70,83,50,37,50,60],"sableye":[50,75,75,65,65,50],"salamence":[95,135,80,110,80,100],"sandaconda":[72,107,125,65,70,71],"sandshrew":[50,75,85,20,30,40],"sandslash":[75,100,110,45,55,65],"sawk":[75,125,75,30,75,85],"sceptile":[70,85,65,105,85,120],"scizor":[70,130,100,55,80,65],"scolipede":[60,100,89,55,69,112],"scyther":[70,110,80,55,80,105],"seadra":[55,65,95,95,45,85],"seaking":[80,92,65,65,80,68],"sealeo":[90,60,70,75,70,45],"seedot":[40,40,50,30,30,30],"seel":[65,45,55,45,70,45],"sentret":[35,46,34,35,45,20],"seviper":[73,100,60,100,60,65],"sharpedo":[70,120,40,95,40,95],"shelgon":[65,95,100,60,50,50],"shellder":[30,65,100,45,25,40],"shieldon":[30,42,118,42,88,30],"shiftry":[90,100,60,90,60,80],"shuckle":[20,10,230,10,230,5],"shuppet":[44,75,35,63,33,45],"silicobra":[52,57,75,35,50,46],"simisear":[75,98,63,98,63,101],"sirfetch'd":[62,135,95,68,82,65],"skarmory":[65,80,140,40,70,70],"skiddo":[66,65,48,62,57,52],"skiploom":[55,45,50,45,65,80],"skrelp":[50,60,60,60,60,30],"slaking":[150,160,100,95,65,100],"slakoth":[60,60,60,35,35,30],"sliggoo":[68,75,53,83,113,60],"slowbro":[95,75,110,100,80,30],"slowking":[95,75,80,100,110,30],"slowpoke":[90,65,65,40,40,15],"slugma":[40,40,40,70,40,20],"smeargle":[55,20,35,20,45,75],"smoochum":[45,30,15,85,65,65],"sneasel":[55,95,55,35,75,115],"snorlax":[160,110,65,65,110,30],"snorunt":[50,50,50,50,50,50],"snubbull":[60,80,50,40,40,30],"solrock":[70,95,85,55,65,70],"spearow":[40,60,30,31,31,70],"spheal":[70,40,50,55,50,25],"spinarak":[40,60,40,40,40,30],"spoink":[60,25,35,70,80,60],"squirtle":[44,48,65,50,64,43],"stantler":[73,95,62,85,65,85],"starmie":[60,75,85,100,85,115],"staryu":[30,45,55,70,55,85],"steelix":[75,85,200,55,65,30],"sudowoodo":[70,100,115,30,65,30],"suicune":[100,75,115,90,115,85],"sunflora":[75,75,55,105,85,30],"sunkern":[30,30,30,30,30,30],"swablu":[45,40,60,40,75,50],"swampert":[100,110,90,85,90,60],"swellow":[60,85,60,50,50,125],"swinub":[50,50,40,30,30,50],"sylveon":[95,65,65,110,130,60],"taekwondo hitmonchan":[50,105,79,35,110,76],"taekwondo hitmonlee":[50,120,53,35,110,87],"taekwondo hitmontop":[50,95,95,35,110,70],"taillow":[40,55,30,30,30,85],"tangela":[65,55,115,100,40,60],"tangrowth":[100,100,125,110,50,50],"tauros":[75,100,95,40,70,110],"teddiursa":[60,80,50,50,50,40],"tentacool":[40,40,35,50,100,70],"tentacruel":[80,70,65,80,120,100],"throh":[120,100,85,30,85,45],"tirtouga":[54,78,103,53,45,22],"togekiss":[85,50,95,120,115,80],"togepi":[35,20,65,40,65,20],"togetic":[55,40,85,80,105,40],"torchic":[45,60,40,70,50,45],"torkoal":[70,85,140,85,70,20],"totodile":[50,65,64,44,48,43],"trapinch":[45,100,45,45,45,10],"treecko":[40,45,35,65,55,70],"tribal feraligatr":[85,105,100,79,83,78],"trickmaster gengar":[60,65,60,130,75,110],"tropius":[99,68,83,72,87,51],"turtonator":[60,78,135,91,85,36],"tynamo":[35,55,40,45,40,60],"typhlosion":[78,84,78,109,85,100],"tyranitar":[100,134,110,95,100,61],"tyrogue":[35,35,35,35,35,35],"umbreon":[95,65,110,60,130,65],"ursaring":[90,130,75,75,75,55],"vaporeon":[130,65,60,110,95,65],"venipede":[30,45,59,30,39,57],"venomoth":[70,65,60,90,75,90],"venonat":[60,55,50,40,55,45],"venusaur":[80,82,83,100,100,80],"vespiquen":[70,80,102,80,102,40],"vibrava":[50,70,50,50,50,70],"victreebel":[80,105,65,100,70,70],"vigoroth":[80,80,80,55,55,90],"vileplume":[75,80,85,110,90,50],"volcarona":[85,60,65,135,105,100],"voltorb":[40,30,50,55,55,100],"vulpix":[38,41,40,50,65,65],"walrein":[110,80,90,95,90,65],"war heracross":[80,125,75,40,95,85],"wartortle":[59,63,80,65,80,58],"weavile":[70,120,65,45,85,125],"weedle":[40,35,30,20,20,50],"weepinbell":[65,90,50,85,45,55],"weezing":[65,90,120,85,70,60],"whiscash":[110,78,73,76,71,60],"whismur":[64,51,23,51,23,28],"wigglytuff":[140,70,45,85,50,45],"wingull":[40,30,30,55,30,85],"wobbuffet":[190,33,58,33,58,33],"wooper":[55,45,45,25,25,15],"wormadam":[60,59,85,79,105,36],"xatu":[65,75,70,95,70,95],"yanma":[65,65,45,75,45,95],"zangoose":[73,115,60,60,60,90],"zapdos":[90,90,85,125,90,100],"zoroark":[60,105,60,120,60,105],"zubat":[40,45,35,30,40,55]};

  // Expoentes da qualidade por stat (fórmula do PIW Tools):
  // Stat = arredondar((Base + 2 x IV) x (Level / 100) x Qualidade^expoente)
  const EXPO = [0.95, 0.80, 0.80, 0.80, 0.80, 0.95];
  const STATS = ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Vel'];
  const MAX_IV = 32;          // IV máximo por stat no jogo
  const KEEP_AT = 28;         // a partir de quanto consideramos "perto de 32"
  const EPS = 1e-9;

  let enabled = localStorage.getItem('piwIvHelper') !== 'off';
  let panel = null;
  let currentTip = null;
  let scanTimer = null;
  let scanning = false;   // true enquanto o scanner em massa está rodando
  let scanCancel = false;

  // ---------------------------------------------------------------------------
  // CÁLCULO (inverso da fórmula do PIW Tools)
  // ---------------------------------------------------------------------------
  function parseNum(s) {
    if (s == null) return null;
    const v = parseFloat(String(s).replace(',', '.'));
    return Number.isFinite(v) ? v : null;
  }

  // Estima o IV de um stat a partir do stat observado, e a faixa de IVs
  // compatível com aquele valor arredondado (o jogo arredonda o stat).
  function estimateIv(base, stat, level, quality, exp) {
    const p = (level / 100) * Math.pow(quality, exp);
    if (!(p > 0)) return null;
    const raw = (stat / p - base) / 2;
    const est = Math.max(0, Math.min(MAX_IV, Math.round(raw)));
    // faixa: valores de IV que, arredondados pela fórmula, dão o stat observado
    const lo = ((stat - 0.5) / p - base) / 2;
    const hiExcl = ((stat + 0.5) / p - base) / 2;
    let loIv = Math.max(0, Math.ceil(lo - EPS));
    let hiIv = Math.min(MAX_IV, Math.ceil(hiExcl - EPS) - 1);
    if (hiIv < loIv) { loIv = est; hiIv = est; }
    return { est, lo: loIv, hi: hiIv };
  }

  function confidence(estimatedTotal, informedTotal) {
    if (informedTotal == null) return null;
    const d = Math.abs(estimatedTotal - informedTotal);
    if (d <= 1) return { pct: 99, label: 'Alta confiança' };
    if (d <= 3) return { pct: 90, label: 'Boa confiança' };
    if (d <= 5) return { pct: 80, label: 'Confiança moderada' };
    return { pct: 70, label: 'Baixa confiança — suba o level p/ confirmar' };
  }

  // ---------------------------------------------------------------------------
  // LEITURA DA JANELINHA (tooltip) DO JOGO
  // ---------------------------------------------------------------------------
  // O tooltip é um nó DOM solto no fim do documento, que surge no hover e some
  // no mouseleave. Ele contém algo como:
  //   Alakazam / PSYCHIC / Nv 1 / Qualidade Lendária ×1.74 / IV 154/192 /
  //   HP 2 Atk 2 Def 1 SpA 3 SpD 2 Vel 3 / Poder 23
  function isTooltip(el) {
    if (!el || el.nodeType !== 1) return false;
    const t = el.innerText || '';
    return t.includes('Qualidade') && /IV\s*\d+\s*\/\s*192/.test(t) &&
      STATS.every(s => new RegExp(s + '\\s*\\d+').test(t));
  }

  function parseTooltip(el) {
    const t = (el.innerText || '').replace(/\u00a0/g, ' ');
    const lines = t.split('\n').map(s => s.trim()).filter(Boolean);
    // O nome nem sempre é a primeira linha: a ordem do texto no DOM pode
    // diferir da ordem visual do cartão. Procura em todas as linhas um
    // nome conhecido da tabela de stats base.
    let name = '';
    for (const line of lines) {
      if (BASE[line.toLowerCase()]) { name = line; break; }
    }
    if (!name) name = lines[0] || '';
    const mNv = t.match(/Nv\.?\s*(\d+)/i);
    const mQ = t.match(/×\s*([\d.,]+)/);
    const mIv = t.match(/IV\s*(\d+)\s*\/\s*192/i);
    const mPoder = t.match(/Poder\s*(\d+)/i);
    const stats = STATS.map(s => {
      const m = t.match(new RegExp(s + '\\s*(\\d+)'));
      return m ? parseInt(m[1], 10) : null;
    });
    const level = mNv ? parseInt(mNv[1], 10) : null;
    const quality = mQ ? parseNum(mQ[1]) : null;
    if (!name || level == null || quality == null || stats.some(v => v == null)) return null;
    return {
      name,
      level,
      quality,
      ivTotal: mIv ? parseInt(mIv[1], 10) : null,
      poder: mPoder ? parseInt(mPoder[1], 10) : null,
      stats
    };
  }

  // ---------------------------------------------------------------------------
  // PAINEL
  // ---------------------------------------------------------------------------
  function colorFor(iv) {
    if (iv >= KEEP_AT) return '#4ade80'; // verde — perto de 32
    if (iv >= 20) return '#facc15';      // amarelo
    return '#f87171';                     // vermelho
  }

  function ensurePanel() {
    if (panel) return panel;
    panel = document.createElement('div');
    panel.id = 'piw-iv-helper-panel';
    panel.style.cssText = [
      'position:fixed', 'z-index:999999', 'pointer-events:none',
      'background:rgba(10,14,24,0.96)', 'border:2px solid #d4af37',
      'border-radius:12px', 'padding:10px 12px', 'min-width:230px',
      'color:#fff', 'font-family:Arial,sans-serif', 'font-size:13px',
      'line-height:1.45', 'box-shadow:0 6px 24px rgba(0,0,0,0.6)'
    ].join(';');
    document.body.appendChild(panel);
    return panel;
  }

  function hidePanel() {
    if (panel) panel.style.display = 'none';
    currentTip = null;
  }

  function showPanel(data, tipEl) {
    const base = BASE[data.name.toLowerCase()];
    const el = ensurePanel();
    if (!base) {
      el.innerHTML = `<b>${escapeHtml(data.name)}</b><br>` +
        `<span style="color:#f87171">Stats base não encontrados p/ este Pokémon.</span>`;
    } else {
      const rows = data.stats.map((stat, i) => {
        const r = estimateIv(base[i], stat, data.level, data.quality, EXPO[i]);
        const mark = r.est >= KEEP_AT ? ' ★' : '';
        return `<tr><td style="color:#9ca3af">${STATS[i]}</td>` +
          `<td style="text-align:center">${stat}</td>` +
          `<td style="text-align:center;color:${colorFor(r.est)}"><b>${r.est}${mark}</b></td>` +
          `<td style="text-align:center;color:#9ca3af">${r.lo}–${r.hi}</td></tr>`;
      }).join('');
      const estTotal = data.stats.reduce((acc, stat, i) => {
        const r = estimateIv(base[i], stat, data.level, data.quality, EXPO[i]);
        return acc + (r ? r.est : 0);
      }, 0);
      const nearCount = data.stats.reduce((acc, stat, i) => {
        const r = estimateIv(base[i], stat, data.level, data.quality, EXPO[i]);
        return acc + (r && r.est >= KEEP_AT ? 1 : 0);
      }, 0);
      const conf = confidence(estTotal, data.ivTotal);
      let verdict, vcolor;
      if (nearCount === 6) { verdict = '⭐ MANTER — 6/6 perto de 32!'; vcolor = '#4ade80'; }
      else if (nearCount >= 4) { verdict = `👍 BOM — ${nearCount}/6 perto de 32`; vcolor = '#4ade80'; }
      else if (nearCount >= 2) { verdict = `😐 Razoável — ${nearCount}/6 perto de 32`; vcolor = '#facc15'; }
      else { verdict = `👎 Devolver — ${nearCount}/6 perto de 32`; vcolor = '#f87171'; }
      const warn = data.level < 10
        ? `<div style="color:#facc15;font-size:11px;margin-top:6px">⚠ Level ${data.level}: estimativa imprecisa — a faixa de IV é larga. Confirme num level maior.</div>`
        : '';
      el.innerHTML =
        `<div style="font-size:14px"><b>${escapeHtml(data.name)}</b> <span style="color:#9ca3af">Nv ${data.level} · Q ×${data.quality}</span></div>` +
        `<div style="color:${vcolor};font-weight:bold;margin:2px 0 6px">${verdict}</div>` +
        `<table style="border-collapse:collapse;width:100%;color:#fff">` +
        `<tr style="color:#9ca3af;font-size:11px"><td>Stat</td><td style="text-align:center">No jogo</td><td style="text-align:center">IV est.</td><td style="text-align:center">Faixa</td></tr>` +
        rows + `</table>` +
        `<div style="margin-top:6px">IV Total est.: <b>${estTotal}</b>` +
        (data.ivTotal != null ? ` <span style="color:#9ca3af">(informado: ${data.ivTotal})</span>` : '') + `</div>` +
        (conf ? `<div style="color:#9ca3af;font-size:12px">Confiança: ${conf.pct}% — ${conf.label}</div>` : '') +
        warn;
    }
    // posiciona ao lado da janelinha do jogo
    const r = tipEl.getBoundingClientRect();
    el.style.display = 'block';
    const pw = el.offsetWidth, ph = el.offsetHeight;
    let left = r.right + 12, top = Math.max(8, r.top);
    if (left + pw > window.innerWidth - 8) left = Math.max(8, r.left - pw - 12);
    if (top + ph > window.innerHeight - 8) top = Math.max(8, window.innerHeight - ph - 8);
    el.style.left = left + 'px';
    el.style.top = top + 'px';
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ---------------------------------------------------------------------------
  // OBSERVAÇÃO DO TOOLTIP
  // ---------------------------------------------------------------------------
  // Sobe até 4 níveis a partir de um bloco do tooltip procurando o cartão
  // inteiro (o que contém o nome do Pokémon). O tooltip é um nó solto no
  // fim do documento, então os ancestrais dele não incluem as linhas da
  // lista — não há risco de pegar o nome de outro Pokémon.
  function findTooltipRoot(startEl) {
    let node = startEl;
    for (let i = 0; i < 4 && node; i++) {
      const data = parseTooltip(node);
      if (data && BASE[data.name.toLowerCase()]) return { node, data };
      node = node.parentElement;
    }
    return null;
  }

  function scanForTooltip() {
    if (!enabled || scanning) return;
    const all = document.body.querySelectorAll('div,section,aside,article');
    let best = null;
    for (const el of all) {
      if (el === panel || el.contains(panel)) continue;
      if (!isTooltip(el) || el.offsetParent === null) continue;
      const found = findTooltipRoot(el);
      if (found) {
        // prefere o menor cartão válido (o mais interno que tem o nome)
        if (!best || found.node.innerText.length < best.node.innerText.length) best = found;
      }
    }
    if (best) {
      if (currentTip !== best.node) {
        currentTip = best.node;
        showPanel(best.data, best.node);
      }
      return;
    }
    // Nenhum cartão com nome conhecido: mostra o primeiro tooltip parseável
    // (ao menos exibe a mensagem de erro, em vez de nada).
    for (const el of all) {
      if (el === panel) continue;
      if (isTooltip(el) && el.offsetParent !== null) {
        const data = parseTooltip(el);
        if (data) {
          if (currentTip !== el) { currentTip = el; showPanel(data, el); }
          return;
        }
      }
    }
    if (currentTip && !document.body.contains(currentTip)) hidePanel();
  }

  const observer = new MutationObserver(() => {
    clearTimeout(scanTimer);
    scanTimer = setTimeout(scanForTooltip, 60);
  });
  observer.observe(document.body, { childList: true, subtree: true });

  // reforço: ao passar o mouse nas linhas da lista, escaneia de novo
  document.addEventListener('mouseover', () => {
    clearTimeout(scanTimer);
    scanTimer = setTimeout(scanForTooltip, 120);
  }, true);

  // ---------------------------------------------------------------------------
  // SCANNER EM MASSA — passa o mouse virtual por cada linha do Depósito e
  // monta uma tabela com todos os Pokémons ranqueados (sem precisar da API,
  // que não expõe a lista dos Pokémons: /api/game/depot só devolve itens).
  // ---------------------------------------------------------------------------
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // Linhas da lista: botões cujo texto traz "Nv X · IV Y/192".
  function rowButtons() {
    const out = [];
    for (const b of document.querySelectorAll('button')) {
      if (b.dataset.piwScanned) continue;
      const t = (b.innerText || '').replace(/\u00a0/g, ' ');
      if (/Nv\.?\s*\d+/.test(t) && /IV\s*\d+\s*\/\s*192/.test(t)) out.push(b);
    }
    return out;
  }

  function rowName(btn) {
    const t = (btn.innerText || '').replace(/\u00a0/g, ' ');
    const lines = t.split('\n').map(s => s.trim()).filter(Boolean);
    for (const line of lines) if (BASE[line.toLowerCase()]) return line;
    const m = t.match(/^([A-Za-zÀ-ú' .\-]+?)\s+Nv\.?\s*\d+/);
    if (m) {
      const cand = m[1].trim();
      if (BASE[cand.toLowerCase()]) return cand;
      for (const key of Object.keys(BASE)) {
        if (cand.toLowerCase().includes(key)) return key;
      }
    }
    return lines[0] || '';
  }

  // Equipe fica na coluna da esquerda do Depósito, Box na da direita.
  function rowSection(btn) {
    let el = btn;
    for (let i = 0; i < 10 && el; i++) {
      if ((el.innerText || '').includes('DEPÓSITO')) {
        const r = el.getBoundingClientRect();
        const midX = r.left + r.width / 2;
        return btn.getBoundingClientRect().left + btn.getBoundingClientRect().width / 2 < midX ? 'Equipe' : 'Box';
      }
      el = el.parentElement;
    }
    return 'Box';
  }

  function findTooltipNow() {
    const all = document.body.querySelectorAll('div,section,aside,article');
    for (const el of all) {
      if (el === panel || (panel && el.contains(panel))) continue;
      if (!isTooltip(el) || el.offsetParent === null) continue;
      const found = findTooltipRoot(el);
      if (found) return found;
    }
    return null;
  }

  function computeResult(data) {
    const base = BASE[data.name.toLowerCase()];
    if (!base) return null;
    const ivs = data.stats.map((stat, i) => estimateIv(base[i], stat, data.level, data.quality, EXPO[i]));
    const estTotal = ivs.reduce((a, r) => a + (r ? r.est : 0), 0);
    const near = ivs.reduce((a, r) => a + (r && r.est >= KEEP_AT ? 1 : 0), 0);
    return { ...data, ivs, estTotal, near, conf: confidence(estTotal, data.ivTotal) };
  }

  function hoverRow(btn) {
    const opts = { bubbles: true, cancelable: true, view: window };
    btn.dispatchEvent(new MouseEvent('mouseover', opts));
    btn.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false, cancelable: true, view: window }));
  }
  function unhoverRow(btn) {
    btn.dispatchEvent(new MouseEvent('mouseout', { bubbles: true, cancelable: true, view: window }));
    btn.dispatchEvent(new MouseEvent('mouseleave', { bubbles: false, cancelable: true, view: window }));
  }

  // Rola o container da lista para revelar mais linhas (lista virtualizada).
  function scrollListMore() {
    const btn = document.querySelector('button[data-piw-scanned]') || rowButtons()[0];
    if (!btn) return false;
    let el = btn.parentElement;
    while (el && el !== document.body) {
      if (el.scrollHeight > el.clientHeight + 10) {
        const before = el.scrollTop;
        el.scrollTop = Math.min(el.scrollHeight, el.scrollTop + el.clientHeight * 0.9);
        return el.scrollTop !== before;
      }
      el = el.parentElement;
    }
    return false;
  }

  let progressEl = null;
  function showProgress(done) {
    if (!progressEl) {
      progressEl = document.createElement('div');
      progressEl.style.cssText = [
        'position:fixed', 'left:50%', 'bottom:16px', 'transform:translateX(-50%)',
        'z-index:1000000', 'background:rgba(10,14,24,0.97)', 'border:2px solid #d4af37',
        'border-radius:12px', 'padding:10px 16px', 'color:#fff',
        'font-family:Arial,sans-serif', 'font-size:13px', 'box-shadow:0 6px 24px rgba(0,0,0,0.6)',
        'display:flex', 'gap:12px', 'align-items:center'
      ].join(';');
      progressEl.innerHTML = `<span id="piw-scan-txt">🔍 Escaneando…</span>` +
        `<button id="piw-scan-cancel" style="background:#dc2626;color:#fff;border:none;border-radius:8px;padding:4px 10px;font-weight:bold;cursor:pointer">Cancelar</button>`;
      progressEl.querySelector('#piw-scan-cancel').addEventListener('click', () => { scanCancel = true; });
      document.body.appendChild(progressEl);
    }
    progressEl.style.display = 'flex';
    const txt = progressEl.querySelector('#piw-scan-txt');
    if (txt) txt.textContent = `🔍 Escaneando… ${done} lido(s) — deixe a aba do Depósito aberta`;
  }
  function hideProgress() {
    if (progressEl) progressEl.style.display = 'none';
  }

  function toast(msg, ms) {
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = [
      'position:fixed', 'left:50%', 'bottom:16px', 'transform:translateX(-50%)',
      'z-index:1000000', 'background:rgba(10,14,24,0.97)', 'border:2px solid #d4af37',
      'border-radius:12px', 'padding:10px 16px', 'color:#fff',
      'font-family:Arial,sans-serif', 'font-size:13px', 'box-shadow:0 6px 24px rgba(0,0,0,0.6)'
    ].join(';');
    document.body.appendChild(t);
    setTimeout(() => t.remove(), ms || 4000);
  }

  async function runScan() {
    if (scanning) return;
    if (!rowButtons().length) {
      toast('Abra o Depósito (aba Pokémon ou Breeding Box) e toque em "Escanear Box" de novo.');
      return;
    }
    scanning = true; scanCancel = false; hidePanel();
    const results = [];
    const failed = [];
    let done = 0;
    showProgress(0);
    try {
      let guard = 0;
      while (guard++ < 40 && !scanCancel) {
        const rows = rowButtons();
        if (!rows.length) {
          if (!scrollListMore()) break;
          await sleep(400);
          continue;
        }
        for (const btn of rows) {
          if (scanCancel) break;
          if (!btn.isConnected) continue;
          const name = rowName(btn);
          const section = rowSection(btn);
          btn.scrollIntoView({ block: 'center' });
          await sleep(120);
          hoverRow(btn);
          let found = null;
          for (let w = 0; w < 18 && !scanCancel; w++) {
            await sleep(50);
            const f = findTooltipNow();
            if (f && f.data && (!name || f.data.name.toLowerCase() === name.toLowerCase())) { found = f; break; }
          }
          unhoverRow(btn);
          btn.dataset.piwScanned = '1';
          done++;
          if (found) {
            const r = computeResult(found.data);
            if (r) { r.section = section; results.push(r); }
            else failed.push(name || '?');
          } else {
            failed.push(name || '?');
          }
          showProgress(done);
        }
        if (scanCancel) break;
        if (!scrollListMore()) break;
        await sleep(400);
      }
    } finally {
      scanning = false;
      hideProgress();
      document.querySelectorAll('[data-piw-scanned]').forEach(b => { delete b.dataset.piwScanned; });
    }
    showResults(results, failed, scanCancel);
  }

  function verdictFor(r) {
    if (r.near === 6) return { txt: '⭐ MANTER', color: '#4ade80' };
    if (r.near >= 4) return { txt: '👍 Guardar', color: '#4ade80' };
    if (r.near >= 2) return { txt: '😐 Razoável', color: '#facc15' };
    return { txt: '👎 Vender', color: '#f87171' };
  }

  function showResults(results, failed, cancelled) {
    results.sort((a, b) => (b.near - a.near) || (b.estTotal - a.estTotal));
    const keep = results.filter(r => r.near >= 4).length;
    const mid = results.filter(r => r.near >= 2 && r.near < 4).length;
    const sell = results.filter(r => r.near < 2).length;

    const overlay = document.createElement('div');
    overlay.id = 'piw-scan-results';
    overlay.style.cssText = [
      'position:fixed', 'inset:0', 'z-index:1000001', 'background:rgba(0,0,0,0.75)',
      'display:flex', 'align-items:center', 'justify-content:center', 'font-family:Arial,sans-serif'
    ].join(';');
    overlay.innerHTML =
      `<div style="background:#0f172a;border:2px solid #d4af37;border-radius:14px;max-width:760px;width:94%;max-height:86vh;display:flex;flex-direction:column;color:#fff;box-shadow:0 10px 40px rgba(0,0,0,0.7)">
        <div style="padding:14px 16px 8px;display:flex;justify-content:space-between;align-items:center">
          <b style="font-size:16px">🔍 Resultado do scan — ${results.length} Pokémon(s)${cancelled ? ' (cancelado no meio)' : ''}</b>
          <button id="piw-res-close" style="background:#dc2626;color:#fff;border:none;border-radius:8px;padding:4px 12px;font-weight:bold;cursor:pointer">✕ Fechar</button>
        </div>
        <div style="padding:0 16px 8px;color:#d1d5db;font-size:13px">
          <b style="color:#4ade80">⭐ ${keep} para guardar</b> (4+/6 perto de 32) ·
          <b style="color:#facc15"> ${mid} razoáveis</b> ·
          <b style="color:#f87171"> ${sell} para vender</b>
          ${failed.length ? ` · <span style="color:#f87171">${failed.length} não lido(s)</span>` : ''}
          <div style="color:#9ca3af;font-size:11px;margin-top:4px">Estimativa pela fórmula do PIW Tools. Level abaixo de 10 é impreciso — confirme os melhores num level maior antes de vender o resto.</div>
        </div>
        <div style="padding:0 16px 8px;display:flex;gap:8px;flex-wrap:wrap">
          <button data-f="all" style="background:#d4af37;color:#111;border:none;border-radius:8px;padding:5px 12px;font-weight:bold;cursor:pointer">Todos (${results.length})</button>
          <button data-f="keep" style="background:#166534;color:#fff;border:none;border-radius:8px;padding:5px 12px;font-weight:bold;cursor:pointer">⭐ Guardar (${keep})</button>
          <button data-f="sell" style="background:#7f1d1d;color:#fff;border:none;border-radius:8px;padding:5px 12px;font-weight:bold;cursor:pointer">👎 Vender (${sell})</button>
          <button id="piw-res-csv" style="background:#2563eb;color:#fff;border:none;border-radius:8px;padding:5px 12px;font-weight:bold;cursor:pointer;margin-left:auto">⬇ Exportar CSV</button>
        </div>
        <div style="overflow:auto;padding:0 16px 16px">
          <table style="border-collapse:collapse;width:100%;font-size:12px">
            <thead><tr style="color:#9ca3af;text-align:left">
              <th style="padding:4px 6px">#</th><th style="padding:4px 6px">Pokémon</th><th style="padding:4px 6px">Nv</th>
              <th style="padding:4px 6px">Qual.</th><th style="padding:4px 6px">IV inf.</th>
              <th style="padding:4px 6px">IVs est. (HP·Atk·Def·SpA·SpD·Vel)</th>
              <th style="padding:4px 6px">Perto 32</th><th style="padding:4px 6px">Veredito</th>
            </tr></thead>
            <tbody id="piw-res-body"></tbody>
          </table>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    const body = overlay.querySelector('#piw-res-body');
    function render(filter) {
      const list = filter === 'keep' ? results.filter(r => r.near >= 4)
        : filter === 'sell' ? results.filter(r => r.near < 2) : results;
      body.innerHTML = list.map((r, i) => {
        const v = verdictFor(r);
        const ivCells = r.ivs.map(x => x ? `<span style="color:${colorFor(x.est)}"><b>${x.est}</b></span>` : '?').join(' · ');
        const warn = r.level < 10 ? ' ⚠' : '';
        return `<tr style="border-top:1px solid #1e293b">
          <td style="padding:4px 6px;color:#9ca3af">${i + 1}</td>
          <td style="padding:4px 6px"><b>${escapeHtml(r.name)}</b> <span style="color:#9ca3af;font-size:11px">${r.section || ''}</span></td>
          <td style="padding:4px 6px">${r.level}${warn}</td>
          <td style="padding:4px 6px">×${r.quality}</td>
          <td style="padding:4px 6px">${r.ivTotal != null ? r.ivTotal + '/192' : '—'}</td>
          <td style="padding:4px 6px">${ivCells}</td>
          <td style="padding:4px 6px"><b>${r.near}/6</b></td>
          <td style="padding:4px 6px;color:${v.color}"><b>${v.txt}</b></td>
        </tr>`;
      }).join('') || `<tr><td colspan="8" style="padding:12px;color:#9ca3af">Nada nesta categoria.</td></tr>`;
    }
    render('all');
    overlay.querySelectorAll('[data-f]').forEach(b => {
      b.addEventListener('click', () => render(b.dataset.f));
    });
    overlay.querySelector('#piw-res-close').addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    overlay.querySelector('#piw-res-csv').addEventListener('click', () => {
      const head = 'Nome;Nv;Qualidade;IV_Informado;IV_Total_Est;HP;Atk;Def;SpA;SpD;Vel;Perto32;Veredito;Secao\n';
      const lines = results.map(r => {
        const v = verdictFor(r);
        return [r.name, r.level, r.quality, r.ivTotal != null ? r.ivTotal : '', r.estTotal,
          ...r.ivs.map(x => x ? x.est : ''), r.near + '/6', v.txt, r.section || ''].join(';');
      }).join('\n');
      const blob = new Blob(['\ufeff' + head + lines], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'piw-scan-box.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
  }

  // Botão "Escanear Box" — fica acima do botão liga/desliga.
  const scanBtn = document.createElement('button');
  scanBtn.textContent = '🔍 Escanear Box';
  scanBtn.title = 'PIW IV Helper — lê todos os Pokémons do Depósito e mostra a tabela ranqueada';
  scanBtn.style.cssText = [
    'position:fixed', 'right:12px', 'bottom:52px', 'z-index:999999',
    'background:#2563eb', 'color:#fff', 'border:none', 'border-radius:20px',
    'padding:6px 12px', 'font-weight:bold', 'font-size:12px',
    'cursor:pointer', 'box-shadow:0 2px 10px rgba(0,0,0,0.5)'
  ].join(';');
  scanBtn.addEventListener('click', () => { runScan(); });
  document.body.appendChild(scanBtn);

  // ---------------------------------------------------------------------------
  // BOTÃO LIGA/DESLIGA
  // ---------------------------------------------------------------------------
  const toggle = document.createElement('button');
  toggle.textContent = enabled ? 'IV Helper: ON' : 'IV Helper: OFF';
  toggle.title = 'PIW IV Helper — clique para ligar/desligar';
  toggle.style.cssText = [
    'position:fixed', 'right:12px', 'bottom:12px', 'z-index:999999',
    'background:#d4af37', 'color:#111', 'border:none', 'border-radius:20px',
    'padding:6px 12px', 'font-weight:bold', 'font-size:12px',
    'cursor:pointer', 'box-shadow:0 2px 10px rgba(0,0,0,0.5)'
  ].join(';');
  toggle.addEventListener('click', () => {
    enabled = !enabled;
    localStorage.setItem('piwIvHelper', enabled ? 'on' : 'off');
    toggle.textContent = enabled ? 'IV Helper: ON' : 'IV Helper: OFF';
    if (!enabled) hidePanel();
  });
  document.body.appendChild(toggle);
})();
