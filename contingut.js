/* CONTINGUT DEL JOC. Per ampliar-lo només cal tocar aquest fitxer.
   Paraula: ['sí-l·la-bes', 'imatge'] → el guionet separa síl·labes; la imatge és opcional (només si no té dubte):
   un emoji que existeixi a iOS 12, o 'svg:nom' d'un dibuix de dibuixos.js.
   Els sons de cada paraula surten sols de com s'escriu (funció sonsDe); les excepcions van a ER_MUDA.
   {a} i {b} són els noms de les princeses i {u} el de l'unicorn: els tria la jugadora. */
globalThis.CONTINGUT = (() => {
  const SONS = {
    'r-suau': 'r suau (cara)', 'r-forta': 'r forta (roda)', rr: 'rr (gorra)', 'r-tanca': 'r que tanca síl·laba (porta, mar)',
    pl: 'pl', bl: 'bl', cl: 'cl', fl: 'fl', gl: 'gl', pr: 'pr', br: 'br', tr: 'tr', dr: 'dr', cr: 'cr', gr: 'gr', fr: 'fr',
    ny: 'ny', ll: 'll', 'l·l': 'l·l', ix: 'ix (caixa)', tx: 'tx (cotxe)', ig: 'ig final (maig)', x: 'x inicial (xocolata)',
    qu: 'que, qui', gu: 'gue, gui', 'ç': 'ç', gj: 'g, j (gel, joc)', tancada: 'síl·laba tancada (sol, pont)', directa: 'síl·laba directa (ma, pe)'
  };
  // Paraules on la r final normalment no sona en català central
  const ER_MUDA = ['flor', 'carrer', 'córrer', 'sopar'];
  const V = 'aeiouàèéíïòóúü';

  function sonsDe(text, sil) {
    const p = text.toLowerCase().replace(/[^a-zàèéíïòóúüç·]/g, ''), out = [];
    const mira = (id, re) => { if (re.test(p)) out.push(id); };
    mira('rr', /rr/);
    mira('r-forta', /^r|[lns]r(?!r)/);
    mira('r-suau', new RegExp(`[${V}]r[${V}]`));
    if (new RegExp(`[${V}]r([^r${V}]|$)`).test(ER_MUDA.includes(p) ? p.slice(0, -1) : p)) out.push('r-tanca');
    for (const t of ['pl', 'bl', 'cl', 'fl', 'gl', 'pr', 'br', 'tr', 'dr', 'cr', 'gr', 'fr']) mira(t, new RegExp(t));
    mira('ny', /ny/); mira('l·l', /l·l/); mira('ll', /ll/); mira('tx', /tx/);
    mira('ix', new RegExp(`[${V}]ix`)); mira('ig', new RegExp(`[${V}]ig$`)); mira('x', /^x/);
    mira('qu', /qu[eèéií]/); mira('gu', /gu[eèéií]/); mira('ç', /ç/); mira('gj', /g[eèéií](?!$)|g[ei]$|j/);
    if (p.endsWith('ig')) { const i = out.indexOf('gj'); if (i >= 0) out.splice(i, 1); }
    if (!out.length) out.push(sil && sil.some(s => !V.includes(s[s.length - 1])) ? 'tancada' : 'directa');
    return out;
  }

  const ZONES = [
    { id: 'prat', nom: 'Prat Nevat', que: 'Síl·labes directes',
      missions: ['La neu tapa el prat. Anem-hi!', '{u} no té la pala. La busquem?'],
      soltes: ['ma', 'pe', 'lu', 'so', 'ti', 'no', 'di', 'mu', 'la', 'te', 'pi', 'sa'],
      paraules: [['po-ma', '🍎'], ['pi-lo-ta', '⚽'], ['pa-ta-ta', '🥔'], ['do-na', '👩'], ['ne-na', '👧'], ['pi-la', '🔋'], ['mo-to', '🏍️'], ['lu-pa', '🔍'],
        ['so-pa', '🍲'], ['ma-le-ta', '🧳'], ['sa-la'], ['ta-pa'], ['mo-da'], ['na-ta'], ['te-la'], ['pa-la'], ['mi-da'], ['lo-na']],
      dibuixa: ['Una poma.', 'Una moto.', 'Una nena.'] },
    { id: 'bosc', nom: 'Bosc Blanc', que: 'Totes les consonants',
      missions: ['Una fada viu al bosc. La busquem?', 'Hi ha fum a la cabana. Anem-hi!'],
      paraules: [['va-ca', '🐄'], ['ca-sa', '🏠'], ['fo-ca', 'svg:foca'], ['bo-ca', '👄'], ['bo-ta', '🥾'], ['co-pa', '🏆'], ['ca-fè', '☕'], ['so-fà', '🛋️'], ['be-bè', '👶'],
        ['fa-da', '🧚'], ['ca-ma', '🦵'], ['ca-mi-sa', '👔'], ['sa-ba-ta', '👟'], ['ca-ba-na', 'svg:cabana'], ['ca-de-na', '⛓️'], ['do-fí', '🐬'],
        ['co-va'], ['fa-va'], ['vi-da'], ['go-ma'], ['fi-la'], ['go-la'], ['ba-ta'], ['bo-la'], ['ca-mí'], ['ga-vi-na']],
      dibuixa: ['Una casa.', 'Una foca i una bola.', 'Una vaca amb botes.'] },
    { id: 'llac', nom: 'Llac Gelat', que: 'Síl·labes tancades i paraules llargues',
      missions: ['El pont del llac està gelat. Anem amb compte!', 'Un gos salta damunt del gel. Seguim-lo!'],
      paraules: [['sol', '☀️'], ['mel', '🍯'], ['gat', '🐈'], ['nas', '👃'], ['gos', '🐕'], ['dent', '🦷'], ['pont', '🌉'], ['bosc', '🌲'], ['pas-tís', '🎂'], ['es-tel', '⭐'],
        ['es-cut', '🛡️'], ['bo-let', '🍄'], ['mos-ca', 'svg:mosca'], ['ves-tit', '👗'], ['à-nec', '🦆'], ['co-et', '🚀'], ['mus-sol', '🦉'], ['cac-tus', '🌵'], ['to-mà-quet', '🍅'],
        ['pan-ta-lons', '👖'], ['cam-pa-na', '🔔'], ['a-vi-ó', '✈️'], ['e-le-fant', '🐘'], ['pas-ta-na-ga', '🥕'], ['vent'], ['pols'], ['ves-pa'], ['tem-pes-ta']],
      dibuixa: ['Un gat i un sol.', 'Un bolet damunt la neu.', 'Un ànec amb un vestit.'] },
    { id: 'cova', nom: "Cova de l'Eco", que: 'La r: suau, forta i rr',
      missions: ["A la cova, l'eco repeteix: rrr! Entrem-hi!", 'Una rata porta una corona. Correm!'],
      paraules: [['pe-ra', '🍐'], ['ca-re-ta', '🎭'], ['gi-ra-fa', '🦒'], ['ci-re-ra', '🍒'], ['pi-ra-ta', '🏴‍☠️'], ['co-ro-na', '👑'], ['es-qui-rol', '🐿️'],
        ['ro-da', 'svg:roda'], ['ra-ta', '🐀'], ['ro-sa', '🌹'], ['ra-ïm', '🍇'], ['ro-bot', '🤖'], ['rà-di-o', '📻'], ['ro-ca', 'svg:roca'], ['re-gal', '🎁'],
        ['gor-ra', '🧢'], ['tor-re', '🗼'], ['gui-tar-ra', '🎸'], ['ar-ròs', '🍚'], ['bar-ret', '🎩'], ['ser-ra', 'svg:serra'],
        ['mar', '🌊'], ['cor', '❤️'], ['por-ta', '🚪'], ['bar-ca', '🛶'], ['u-ni-corn', '🦄'], ['for-mi-ga', '🐜'], ['tor-tu-ga', '🐢'], ['serp', '🐍'],
        ['ca-ra'], ['ce-ra'], ['pa-ra'], ['par-ra'], ['co-ral'], ['cor-ral'], ['car-re-ta'], ['car-ro'], ['gar-ra'], ['ter-ra'], ['car-rer'], ['au-ro-ra'], ['riu'], ['ra-mat'], ['cor-da']],
      dibuixa: ['Una corona i una rosa.', 'Un robot amb gorra.', 'Una torre i una porta.'] },
    { id: 'cristall', nom: 'Muntanyes de Cristall', que: 'Travades: pla, bra, tre…',
      missions: ['Tres dracs blaus guarden el cristall. Pugem-hi!', 'El tren porta una clau brillant. Agafem-lo!'],
      paraules: [['plo-ma', 'svg:ploma'], ['clau', '🔑'], ['plou', '🌧️'], ['blau', '🔵'], ['plat', '🍽️'], ['flor', '🌸'], ['glo-bus', '🎈'], ['plà-tan', '🍌'], ['pla-ne-ta', 'svg:planeta'], ['bi-ci-cle-ta', '🚲'],
        ['re-gle', '📏'], ['flau-ta', 'svg:flauta'], ['blat', '🌾'], ['plo-ra', '😭'], ['tren', '🚂'], ['tres', '3️⃣'], ['brui-xa', '🧙‍♀️'], ['bros-sa', '🗑️'], ['drac', '🐉'], ['cranc', '🦀'],
        ['gra-no-ta', '🐸'], ['gru-a', '🏗️'], ['prin-ce-sa', '👸'], ['fred', '🥶'], ['lli-bre', '📖'], ['ar-bre', '🌳'], ['ze-bra', '🦓'], ['ti-gre', '🐅'], ['es-tre-lla', '🌟'],
        ['braç', '💪'], ['co-co-dril', '🐊'], ['trac-tor', '🚜'], ['plan-xa'], ['cre-ma'], ['gris'], ['com-pra'], ['i-glú'], ['prat'], ['frui-ta'], ['cris-tall'], ['prou']],
      dibuixa: ['Un drac blau.', 'Tres flors i un arbre.', 'Un tren amb globus.'] },
    { id: 'vila', nom: 'Vila de les Aurores', que: 'Sons especials: ny, ll, ix, tx…',
      missions: ['A la vila fan xocolata calenta. En tastem?', 'La guineu ha perdut la caixa vermella. Ajudem-la!'],
      paraules: [['mun-ta-nya', '🏔️'], ['a-ra-nya', '🕷️'], ['pi-nya', '🍍'], ['ba-nye-ra', '🛁'], ['cas-ta-nya', '🌰'], ['ca-vall', '🐎'], ['co-nill', '🐇'], ['lla-pis', '✏️'], ['llu-na', '🌙'],
        ['lle-ó', '🦁'], ['cas-tell', '🏰'], ['pa-pa-llo-na', '🦋'], ['ull', '👁️'], ['lli-mo-na', '🍋'], ['cai-xa', '📦'], ['peix', '🐟'], ['ma-dui-xa', '🍓'], ['cot-xe', '🚗'], ['xo-co-la-ta', '🍫'],
        ['roig', '🔴'], ['for-mat-ge', '🧀'], ['es-quí', '🎿'], ['ra-que-ta', '🎾'], ['gui-neu', '🦊'], ['à-gui-la', '🦅'], ['gel', 'svg:gel'], ['ge-lat', '🍦'], ['col·-le-gi', '🏫'], ['pel·-lí-cu-la', '🎬'],
        ['maig'], ['pla-ça'], ['llen-çol'], ['des-patx'], ['ge-noll'], ['joc'], ['met-ge'], ['pan-xa']],
      dibuixa: ['Un castell i una lluna.', 'Una papallona damunt un cotxe.', 'Una muntanya amb un cavall.'] },
    { id: 'castell', nom: 'Castell de Gel', que: 'Frases i contes',
      missions: ['El castell torna a brillar. {a} i {b} obren la gran porta!', "Aquesta nit hi ha un ball. {u} porta llums de colors!"],
      frases: [
        { t: "L'unicorn té fred.", q: 'Qui té fred?', r: ['🦄', '🐉', '🐸'] },
        { t: 'El drac dorm a la cova.', q: 'Qui dorm?', r: ['🐉', '🐈', '🦊'] },
        { t: 'La clau obre la porta.', q: 'Què obre la porta?', r: ['🔑', 'svg:ploma', '🥄'] },
        { t: 'Tres granotes salten al llac.', q: 'Quantes granotes hi ha?', r: ['3️⃣', '2️⃣', '5️⃣'] },
        { t: "L'os blanc pesca un peix.", q: 'Què pesca?', r: ['🐟', '🦀', '🥾'] },
        { t: 'El gos rosega una pilota.', q: 'Què rosega?', r: ['⚽', '🥕', '📖'] },
        { t: 'La guineu amaga una ploma.', q: 'Què amaga?', r: ['svg:ploma', '🍎', '🔑'] },
        { t: 'El pirata perd la gorra.', q: 'Què perd?', r: ['🧢', '🥾', '👑'] },
        { t: 'La reina menja un gelat.', q: 'Què menja?', r: ['🍦', '🍕', '🍌'] },
        { t: 'A la torre hi ha una estrella.', q: 'Què hi ha a la torre?', r: ['⭐', '🌙', '🔔'] },
        { t: 'El tren corre per la vall.', q: 'Què corre?', r: ['🚂', '🚲', '🐎'] },
        { t: 'El mussol mira la lluna.', q: 'Què mira?', r: ['🌙', '☀️', '🌳'] },
        { t: 'Una abella vola damunt la flor.', q: 'Qui vola?', r: ['🐝', '🦋', '🦅'] },
        { t: 'Plou i la princesa porta paraigua.', q: 'Quin temps fa?', r: ['🌧️', '☀️', '🌈'] },
        { t: 'La neu cobreix la muntanya.' }, { t: 'La princesa porta una corona.' }, { t: 'Posem un barret al ninot de neu.' }, { t: 'El cavall blanc arrossega un carro.' },
        { t: 'Els pingüins patinen sobre el gel.' }, { t: 'Tinc un regal per a la meva germana.' }, { t: 'Sento un soroll darrere la porta.' }, { t: 'Preparem xocolata calenta.' },
        { t: 'Quin castell tan gran!' }, { t: "L'aurora pinta el cel de verd." }, { t: 'La bruixa bona vola amb una escombra.' }],
      dibuixa: ['Dibuixa un unicorn amb una corona groga.', "Dibuixa tres estrelles damunt d'un castell.", 'Dibuixa una princesa amb un barret vermell.', 'Dibuixa un drac que menja un gelat.'] }
  ];

  // Parells parany: la imatge és de la primera paraula. Sense imatge, només surten a les cartes.
  const PARELLS = [['ploma', 'poma'], ['clau', 'cau'], ['brossa', 'bossa'], ['plou', 'pou'], ['tres', 'tes'], ['blau', 'bau'], ['plat', 'pat'], ['careta', 'carreta'], ['serra', 'cera'],
    ['planxa', 'panxa'], ['coral', 'corral'], ['parra', 'para']];
  // Imatges que es podrien confondre: no surten mai juntes a la mateixa pregunta
  const CONFONEN = [['dona', 'nena'], ['bota', 'sabata'], ['casa', 'cabana'], ['mar', 'barca'], ['bosc', 'cactus'], ['pirata', 'barca'], ['muntanya', 'castell'], ['llapis', 'col·legi'], ['roig', 'maduixa'], ['sopa', 'patata'],
    ['gel', 'gelat'], ['mel', 'vespa'], ['gat', 'gos'], ['plora', 'fred'], ['rosa', 'cor'], ['tren', 'tractor'], ['tren', 'tres'], ['plou', 'blau'], ['estrella', 'planeta'], ['bruixa', 'princesa'], ['lluna', 'estel']];

  const CONTES = [
    { id: 'clau', titol: 'La clau de gel',
      pagines: ['{a} troba una clau dins la neu.', 'La clau és blava i molt freda.', '{u} diu: «Obre la porta de la torre!»', 'Dins la torre hi ha un drac petit que plora.', '{a} li dona una bufanda i el drac somriu.'],
      preguntes: [{ q: 'De quin color és la clau?', r: ['Blava', 'Vermella', 'Groga'] }, { q: 'Qui hi ha dins la torre?', r: ['Un drac petit', 'Una bruixa', 'Un gos'] }] },
    { id: 'tren', titol: 'El tren de les aurores',
      pagines: ['{b} puja a un tren de cristall.', 'El tren travessa tres ponts gelats.', "De cop, el tren s'atura: no hi ha llum!", '{u} encén la banya i tot brilla.', 'El tren arriba al castell abans de sopar.'],
      preguntes: [{ q: 'Quants ponts travessa el tren?', r: ['Tres', 'Dos', 'Cinc'] }, { q: 'Qui fa llum?', r: ['{u}', 'El drac', 'La lluna'] }] },
    { id: 'nas', titol: 'El ninot sense nas',
      pagines: ['Un ninot de neu no té nas.', '{a} li porta una pastanaga, però un conill se la menja.', '{b} li porta una pedra rodona, però cau a terra.', 'Llavors {u} troba una pinya petita.', 'Ara el ninot té nas i el conill té la panxa plena.'],
      preguntes: [{ q: 'Qui es menja la pastanaga?', r: ['Un conill', 'Un cavall', '{b}'] }, { q: 'De què és el nas, al final?', r: ['De pinya', 'De pedra', 'De gel'] }] }
  ];

  // Prova de nivell: 3 lectures per zona. Comença a la primera zona on en costen 2 o més.
  const PROVA = [['ma', 'sopa', 'pilota'], ['foca', 'camisa', 'gavina'], ['pont', 'vestit', 'tomàquet'], ['cara', 'gorra', 'porta'], ['ploma', 'tren', 'granota'], ['castanya', 'caixa', 'formatge'],
    ['El drac dorm a la cova.', 'La neu cobreix la muntanya.', 'Tres granotes salten al llac.']];

  const PREMIS = [
    { id: 'u-floc', tipus: 'unicorn', nom: 'Floc' }, { id: 'torre', tipus: 'peça', nom: 'Torre' }, { id: 'u-brisa', tipus: 'unicorn', nom: 'Brisa' }, { id: 'trineu', tipus: 'peça', nom: 'Trineu' },
    { id: 'u-perla', tipus: 'unicorn', nom: 'Perla' }, { id: 'porta', tipus: 'peça', nom: 'Gran porta' }, { id: 'u-trevol', tipus: 'unicorn', nom: 'Trèvol' }, { id: 'fanal', tipus: 'peça', nom: 'Fanal' },
    { id: 'u-aurora', tipus: 'unicorn', nom: 'Aurora' }, { id: 'vestit', tipus: 'peça', nom: 'Vestit de gala' }, { id: 'u-cristall', tipus: 'unicorn', nom: 'Cristall' }, { id: 'avet', tipus: 'peça', nom: 'Avet nevat' },
    { id: 'u-tresor', tipus: 'unicorn', nom: 'Tresor' }, { id: 'corona', tipus: 'peça', nom: 'Corona' }, { id: 'u-grisa', tipus: 'unicorn', nom: 'Boira' }, { id: 'pont', tipus: 'peça', nom: 'Pont de gel' }
  ];

  const ITEMS = {};
  for (const z of ZONES) {
    z.items = [];
    const afegeix = it => { it.zona = z.id; z.items.push(it.t); ITEMS[it.t] = it; };
    for (const t of z.soltes || []) afegeix({ t, sil: [t], tipus: 'sil', sons: sonsDe(t, [t]) });
    for (const [s, img] of z.paraules || []) { const sil = s.split('-'), t = sil.join(''); afegeix({ t, sil, img, tipus: 'mot', sons: sonsDe(t, sil) }); }
    for (const f of z.frases || []) afegeix({ ...f, tipus: 'frase', sons: [...new Set(f.t.split(' ').flatMap(w => sonsDe(w)))].filter(s => s !== 'directa' && s !== 'tancada') });
  }
  return { SONS, ZONES, ITEMS, PARELLS, CONFONEN, CONTES, PROVA, PREMIS, sonsDe };
})();
