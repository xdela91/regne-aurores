/* CONTINGUT DEL JOC. Per ampliar-lo només cal tocar aquest fitxer.
   CAMINS (al final): un per perfil, amb els capítols, la història i les parades.
   Paraula: ['sí-l·la-bes', 'imatge'] → el guionet separa síl·labes; la imatge és opcional (només si no té dubte):
   un emoji que existeixi a iOS 12, o 'svg:nom' d'un dibuix de dibuixos.js.
   Els sons de cada paraula surten sols de com s'escriu (funció sonsDe); les excepcions van a ER_MUDA.
   {a} i {b} són els noms de les princeses i {u} el de l'unicorn: els tria la jugadora. */
globalThis.CONTINGUT = (() => {
  const SONS = {
    'r-suau': 'r suau (cara)', 'r-forta': 'r forta (roda)', rr: 'rr (gorra)', 'r-tanca': 'r que tanca síl·laba (porta, mar)',
    pl: 'pl', bl: 'bl', cl: 'cl', fl: 'fl', gl: 'gl', pr: 'pr', br: 'br', tr: 'tr', dr: 'dr', cr: 'cr', gr: 'gr', fr: 'fr',
    ny: 'ny', ll: 'll', 'l·l': 'l·l', ix: 'ix (caixa)', tx: 'tx (cotxe)', ig: 'ig final (maig)', x: 'x inicial (xocolata)',
    qu: 'que, qui', gu: 'gue, gui', 'ç': 'ç', gj: 'g, j (gel, joc)', tancada: 'síl·laba tancada (sol, pont)', directa: 'síl·laba directa (ma, pe)',
    vocal: 'vocal', diftong: 'dues vocals (ai, ou)', lletra: 'lletra sola'
  };
  // Sons massa generals per marcar-los com a saltats en una frase
  const BASICS = ['directa', 'tancada', 'vocal', 'diftong', 'lletra'];
  // Paraules on la r final normalment no sona en català central
  const ER_MUDA = ['flor', 'carrer', 'córrer', 'sopar'];
  const V = 'aeiouàèéíïòóúü';

  function sonsDe(text, sil) {
    const p = text.toLowerCase().replace(/[^a-zàèéíïòóúüç·]/g, ''), out = [];
    if (new RegExp(`^[${V}]+$`).test(p)) return [p.length === 1 ? 'vocal' : 'diftong'];
    if (/^[b-df-hj-np-tv-z]$/.test(p)) return ['lletra'];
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
  const sonsFrase = t => [...new Set(t.split(' ').flatMap(w => sonsDe(w)))].filter(x => BASICS.indexOf(x) < 0);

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

  const PREMIS = [
    { id: 'u-floc', tipus: 'unicorn', nom: 'Floc' }, { id: 'torre', tipus: 'peça', nom: 'Torre' }, { id: 'u-brisa', tipus: 'unicorn', nom: 'Brisa' }, { id: 'trineu', tipus: 'peça', nom: 'Trineu' },
    { id: 'u-perla', tipus: 'unicorn', nom: 'Perla' }, { id: 'porta', tipus: 'peça', nom: 'Gran porta' }, { id: 'u-trevol', tipus: 'unicorn', nom: 'Trèvol' }, { id: 'fanal', tipus: 'peça', nom: 'Fanal' },
    { id: 'u-aurora', tipus: 'unicorn', nom: 'Aurora' }, { id: 'vestit', tipus: 'peça', nom: 'Vestit de gala' }, { id: 'u-cristall', tipus: 'unicorn', nom: 'Cristall' }, { id: 'avet', tipus: 'peça', nom: 'Avet nevat' },
    { id: 'u-tresor', tipus: 'unicorn', nom: 'Tresor' }, { id: 'corona', tipus: 'peça', nom: 'Corona' }, { id: 'u-grisa', tipus: 'unicorn', nom: 'Boira' }, { id: 'pont', tipus: 'peça', nom: 'Pont de gel' },
    { id: 'ninot', tipus: 'peça', nom: 'Ninot de neu' }, { id: 'u-lluna', tipus: 'unicorn', nom: 'Lluna' }, { id: 'patins', tipus: 'peça', nom: 'Patins' }, { id: 'castell', tipus: 'peça', nom: 'Castell de gel' }
  ];

  // Paraules amb dibuix per als camins de les petites (també serveixen per al de lectura)
  const PETITS = [['a-be-lla', '🐝'], ['a-nell', '💍'], ['e-ri-çó', '🦔'], ['i-lla', '🏝️'], ['i-mant', '🧲'], ['ou', '🥚'], ['ós', '🐻'], ['o-re-lla', '👂'], ['o-ve-lla', '🐑'],
    ['or-di-na-dor', '💻'], ['u-lle-res', '👓'], ['mo-na', '🐒'], ['mà', '✋'], ['me-ló', '🍈'], ['ma-pa', '🗺️'], ['peu', '🦶'], ['pa', '🍞'], ['pop', '🐙'], ['sín-dri-a', '🍉'],
    ['nú-vol', '☁️'], ['dau', '🎲'], ['dit', '👆'], ['co-co', '🥥'], ['go-ta', '💧'], ['ca-mell', '🐫']];
  // Frases curtes per al final del camí de síl·labes: la primera imatge és la bona
  const FRASES_PETITES = [
    { t: 'la poma', q: 'Quina és?', r: ['🍎', '🍐', '🍌'] }, { t: 'una mona', q: 'Quina és?', r: ['🐒', '🐻', '🐈'] }, { t: 'la nena', q: 'Quina és?', r: ['👧', '👶', '👩'] },
    { t: 'una foca', q: 'Quina és?', r: ['svg:foca', '🐬', '🐟'] }, { t: 'la casa', q: 'Quina és?', r: ['🏠', '🏰', '🌳'] }, { t: 'una vaca', q: 'Quina és?', r: ['🐄', '🐑', '🐎'] },
    { t: 'la moto', q: 'Quina és?', r: ['🏍️', '🚲', '🚗'] }, { t: 'una fada', q: 'Quina és?', r: ['🧚', '👸', '🐝'] }, { t: 'la sopa', q: 'Quina és?', r: ['🍲', '🎂', '🍞'] },
    { t: 'un bebè', q: 'Quin és?', r: ['👶', '👧', '🐻'] }, { t: 'la lupa', q: 'Quina és?', r: ['🔍', '🔑', '✏️'] }, { t: 'una pilota', q: 'Quina és?', r: ['⚽', '🎈', '🥥'] },
    { t: 'la gota', q: 'Quina és?', r: ['💧', '☁️', '☀️'] }, { t: 'el mapa', q: 'Quin és?', r: ['🗺️', '📖', '🎁'] }, { t: 'la mà', q: 'Quina és?', r: ['✋', '🦶', '👂'] },
    { t: 'la dona', q: 'Quina és?', r: ['👩', '👧', '👶'] }, { t: 'una bota', q: 'Quina és?', r: ['🥾', '👟', '🧢'] }];

  // Premis per pintar del Bosc de les fades: un per capítol
  const PREMIS_BOSC = [['fada', 'Fada'], ['guineu', 'Guineu'], ['conill', 'Conill'], ['papallona', 'Papallona'], ['bolet', 'Bolet'], ['flor', 'Flor'], ['cargol', 'Cargol'], ['erico', 'Eriçó'],
    ['mussol', 'Mussol'], ['casa', 'Casa del bolet'], ['cuca', 'Cuca de llum'], ['arbre', 'Roure màgic'], ['tassa', 'Tassa de te'], ['corona', 'Corona de flors'], ['fanal', 'Fanal']].map(([id, nom]) => ({ id: 'f-' + id, nom }));

  const ITEMS = {};
  for (const z of ZONES) {
    z.items = [];
    const afegeix = it => { it.zona = z.id; z.items.push(it.t); ITEMS[it.t] = it; };
    for (const t of z.soltes || []) afegeix({ t, sil: [t], tipus: 'sil', sons: sonsDe(t, [t]) });
    for (const [s, img] of z.paraules || []) { const sil = s.split('-'), t = sil.join(''); afegeix({ t, sil, img, tipus: 'mot', sons: sonsDe(t, sil) }); }
    for (const f of z.frases || []) afegeix({ ...f, tipus: 'frase', sons: sonsFrase(f.t) });
  }

  /* ---------- Camins: un per perfil ----------
     Cada capítol: escena (qui parla: a, b o u, i què diu), clau (el que llegeix per obrir el capítol), parades ([activitat, quantes]),
     ítems, final i un premi per pintar. Només el primer capítol comença obert. {n} és el nom del perfil. */
  const nouItem = (zona, it) => { if (ITEMS[it.t]) return; it.zona = zona; ITEMS[it.t] = it; };
  for (const [sl, img] of PETITS) { const sil = sl.split('-'), t = sil.join(''); nouItem('petits', { t, sil, img, tipus: 'mot', sons: sonsDe(t, sil) }); }
  for (const f of FRASES_PETITES) nouItem('petits', { ...f, tipus: 'frase', sons: sonsFrase(f.t) });
  const VOCALS = ['a', 'e', 'i', 'o', 'u'], DIFTONGS = ['ai', 'au', 'ei', 'eu', 'ia', 'ie', 'io', 'iu', 'oi', 'ou', 'ua', 'ue', 'ui'];
  const SIL = l => (l === 'c' || l === 'g' ? ['a', 'o', 'u'] : VOCALS).map(v => l + v);
  for (const v of VOCALS.concat(DIFTONGS)) nouItem('vocals', { t: v, sil: [v], tipus: 'sil', sons: sonsDe(v) });
  for (const l of ['m', 'p', 'l', 's', 't', 'n', 'd', 'c', 'b', 'f', 'g', 'r', 'v']) {
    nouItem('lletres', { t: l, tipus: 'lletra', sons: ['lletra'] });
    for (const x of SIL(l)) nouItem('sil', { t: x, sil: [x], tipus: 'sil', sons: sonsDe(x, [x]) });
  }
  const norm = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const MOTS = Object.keys(ITEMS).filter(t => ITEMS[t].img && ITEMS[t].tipus === 'mot');
  // Paraules amb dibuix per lletra inicial (sense les que comencen amb ll o ny)
  const INICIAL = {};
  for (const t of MOTS) { if (/^(ll|ny)/.test(t)) continue; const l = norm(t)[0]; (INICIAL[l] || (INICIAL[l] = [])).push(t); }
  // Lletres que s'assemblen, per a «Troba la igual»
  const CONFUS = { a: ['o', 'e', 'u'], e: ['a', 'o', 'c'], i: ['l', 'u', 'j'], o: ['a', 'e', 'c'], u: ['n', 'a', 'o'], m: ['n', 'u', 'w'], p: ['q', 'b', 'd'], s: ['z', 'e', 'a'], t: ['l', 'f', 'i'], n: ['m', 'u', 'h'], d: ['b', 'p', 'a'] };
  const confusa = t => (t.length === 1 ? CONFUS[t] || ['a', 'o', 'e'] : [t[1] + t[0], t[0] + (t[1] === 'u' ? 'i' : 'u'), (t[0] === 'a' ? 'e' : 'a') + t[1]]).filter(x => x !== t);

  // Ànims entre parades (qui parla i què diu). {k} = parades fetes.
  const ANIMS = [['u', 'Molt bé! Ja en portem {k}.'], ['a', 'Quina feina més ben feta!'], ['b', 'Som-hi, que ja falta menys!'], ['u', 'Fem una respiració i continuem.'], ['a', 'Ho estàs fent molt bé.'], ['b', 'Una mica més i ho tindrem!']];

  // El Regne de les Aurores: 20 capítols sobre les 7 zones
  const ZONA = id => ZONES.filter(z => z.id === id)[0];
  const R = [['cartes', 10], ['sillabes', 8], ['imatge', 8], ['sillabes', 8], ['paraula', 8], ['dibuixa', 1]];
  const RC = [['cartes', 10], ['imatge', 8], ['sillabes', 8], ['conte', 1], ['sillabes', 8], ['dibuixa', 1]];
  const REGNE = [
    ['prat', 'La boira arriba', [['u', 'Una boira grisa ha esborrat les paraules del regne!'], ['a', 'Sense paraules, el prat ha perdut els colors.'], ['b', 'Necessitem algú que sàpiga llegir. Ens ajudes?']], 'Anem a buscar les paraules!', 'El prat torna a tenir colors!'],
    ['prat', 'La pala perduda', [['b', 'Necessito la pala per obrir camí a la neu.'], ['u', 'Les paraules ens diran on és.']], 'La pala és sota la neu.', 'Amb la pala, el camí ja és obert.'],
    ['prat', 'El rierol gelat', [['a', 'Faré un pont de gel per creuar el rierol.'], ['b', 'Però primer hem de llegir el senyal.']], 'Una nena passa el pont.', 'Ja som a l\'altra banda del rierol!'],
    ['bosc', 'La fada sense veu', [['u', 'Al Bosc Blanc hi viu una fada que canta.'], ['b', 'La boira li ha pres la veu.']], 'La fada vol cantar.', 'La fada torna a cantar i els arbres ballen.'],
    ['bosc', 'La cabana del fum', [['b', 'Surt fum d\'una cabana!'], ['a', 'Potser algú ens necessita.']], 'A la cabana hi ha una foca.', 'La foca us dona una bufanda de colors.'],
    ['bosc', 'Les petjades', [['u', 'Hi ha petjades a la neu.'], ['a', 'Segur que són d\'algú que ha vist la boira.']], 'Les botes van cap al llac.', 'Les petjades porten al Llac Gelat.'],
    ['llac', 'El llac sense llum', [['a', 'El llac ha perdut la llum.'], ['u', 'Les paraules la faran tornar.']], 'El sol tornarà al llac.', 'El llac brilla com un mirall.'],
    ['llac', 'El mussol savi', [['u', 'Un mussol vigila el llac de nit.'], ['b', 'Li preguntarem on s\'amaga la boira.']], 'El mussol ho sap tot.', 'El mussol diu: «La boira s\'amaga a la Cova de l\'Eco.»'],
    ['llac', 'El pont trencat', [['b', 'El pont de gel té un forat!'], ['a', 'El taparé amb gel, però m\'has d\'ajudar.']], 'Passem el pont amb compte.', 'El pont aguanta. Cap a la cova!'],
    ['cova', 'L\'eco de la cova', [['u', 'Dins la cova, l\'eco repeteix les paraules.'], ['a', 'Si les diem ben dites, la roca s\'obrirà.']], 'La roca rodola: rrrr!', 'La roca s\'aparta i us deixa passar.'],
    ['cova', 'La rata i la corona', [['b', 'Una rata s\'ha endut la corona de la meva germana!'], ['u', 'Seguim-la, que corre molt!']], 'La rata corre per la cova.', 'La rata torna la corona: només volia jugar.'],
    ['cova', 'El vaixell del pirata', [['a', 'Hi ha un vaixell atrapat al gel.'], ['b', 'El pirata ens fa senyals!']], 'El pirata porta un barret vermell.', 'El pirata us regala un mapa de les muntanyes.'],
    ['cristall', 'El mapa de cristall', [['u', 'El mapa diu que la boira viu dalt de les muntanyes.'], ['a', 'Pugem!']], 'Pugem a les muntanyes de cristall.', 'Des de dalt es veu tot el regne.'],
    ['cristall', 'El drac blau', [['b', 'Un drac blau vigila el pas.'], ['a', 'No és dolent: tremola de fred!']], 'El drac blau té fred.', 'Li doneu una bufanda i el drac us deixa passar.'],
    ['cristall', 'El tren de les estrelles', [['u', 'Cada nit, un tren travessa les muntanyes.'], ['b', 'Si el prenem, arribarem a la vila.']], 'El tren porta tres estrelles.', 'El tren arriba a la Vila de les Aurores.'],
    ['vila', 'La vila trista', [['a', 'A la vila tothom està trist.'], ['b', 'Fem xocolata calenta per animar-los!']], 'La xocolata és calenta.', 'La vila torna a riure.'],
    ['vila', 'La caixa de la guineu', [['u', 'La guineu ha perdut una caixa vermella.'], ['a', 'Diu que és molt important.']], 'La caixa és a la plaça.', 'Dins la caixa hi ha llums de colors!'],
    ['vila', 'Els llums de la muntanya', [['b', 'Posem els llums dalt de la muntanya.'], ['u', 'Així la boira no tornarà.']], 'La lluna i els llums brillen.', 'Ara el castell ja es veu de lluny.'],
    ['castell', 'La porta del castell', [['a', 'Ja som al castell! La boira és a dins.'], ['u', 'Llegint, la farem marxar.']], 'Obrim la gran porta del castell.', 'La boira es fa petita cada cop que llegeixes.'],
    ['castell', 'El ball de les aurores', [['b', 'La boira se\'n va!'], ['a', 'Totes les paraules han tornat. Fem un ball!']], 'El regne torna a brillar.', 'Gràcies, {n}! El Regne de les Aurores torna a tenir totes les paraules.']
  ];
  const regne = REGNE.map(([zona, titol, escena, clau, final], i) => {
    const z = ZONA(zona), castell = zona === 'castell';
    return { titol, lloc: z.nom, escena, clau, final, items: z.items.concat(zona === 'prat' ? ['mona', 'mapa', 'meló', 'coco'] : []), parades: castell ? RC : R, dibuixa: z.dibuixa, conte: castell ? ['clau', 'tren'][i - 18] : null };
  });

  // El Bosc de les fades (síl·labes): una lletra nova a cada capítol; les paraules només porten síl·labes que ja coneix
  const MS = [['m', 'p'], ['l'], ['s'], ['t'], ['n'], ['d'], ['c'], ['b'], ['f'], ['g'], ['r'], ['v']];
  const BOSC_SIL = [
    ['La vareta sense lletres', [['a', 'La meva vareta no fa màgia!'], ['u', 'Les lletres han caigut pel bosc.'], ['b', 'M\'ajudes a trobar-les? Comencem per la m i la p!']], 'ma'],
    ['El roure gran', [['b', 'Al roure gran hi ha lletres penjades.'], ['a', 'Pugem a buscar la l!']], 'la'],
    ['El rierol', [['u', 'Sento aigua! Al rierol hi ha una s que neda.'], ['b', 'Jo l\'agafo!']], 'sopa'],
    ['Els bolets', [['a', 'Els bolets amaguen la t.'], ['u', 'Mira sota el bolet vermell!']], 'moto'],
    ['El niu', [['b', 'Un ocell ha fet el niu amb la n.'], ['a', 'Li demanem si ens la deixa?']], 'nena'],
    ['La casa del cargol', [['u', 'El cargol guarda la d a casa seva.'], ['b', 'Truquem a la porta!']], 'dona'],
    ['El cau dels conills', [['a', 'Al cau dels conills hi ha la c.'], ['b', 'Els conills volen jugar a amagar.']], 'casa'],
    ['El pont de fulles', [['u', 'El pont de fulles s\'ha trencat.'], ['a', 'Amb la b el tornarem a fer.']], 'bota'],
    ['El prat de flors', [['b', 'Les flors fan olor de màgia.'], ['a', 'És la f! Dorm dins d\'una flor.']], 'fada'],
    ['La gota de rosada', [['u', 'Una gota de rosada té la g a dins.'], ['a', 'Ui, que rellisca!']], 'gota'],
    ['L\'ocell que canta', [['b', 'Un ocell canta: rrrr!'], ['a', 'És la r! Cantem amb ell.']], 'rosa'],
    ['La vaca perduda', [['u', 'Una vaca s\'ha perdut pel bosc.'], ['b', 'Porta la v penjada al coll!']], 'vaca'],
    ['Paraules llargues', [['a', 'La vareta ja fa màgia petita.'], ['u', 'Per a la màgia gran calen paraules llargues!']], 'pilota'],
    ['La festa de les fades', [['b', 'Les fades fan una festa!'], ['a', 'Llegim les invitacions.']], 'la fada'],
    ['La màgia torna', [['a', 'La vareta ja té totes les lletres!'], ['u', 'Fem la màgia més gran del bosc!']], 'una poma']
  ];
  const M1 = [['cartes', 10], ['silinicial', 6], ['compta', 5], ['cartes', 10], ['silinicial', 8], ['dibuixa', 1]];
  const M2 = [['cartes', 10], ['sillabes', 8], ['silinicial', 6], ['imatge', 6], ['sillabes', 8], ['dibuixa', 1]];
  const M3 = [['cartes', 10], ['imatge', 8], ['sillabes', 8], ['compta', 5], ['sillabes', 8], ['dibuixa', 1]];
  const DIB_BOSC = [['poma', '🍎'], ['flor', '🌸'], ['fada', '🧚'], ['conill', '🐇'], ['bolet', '🍄'], ['casa', '🏠'], ['sol', '☀️'], ['papallona', '🦋']];
  let sabudes = [];
  const bosc_sil = BOSC_SIL.map(([titol, escena, clau], i) => {
    const lletres = i < MS.length ? MS[i] : [], noves = lletres.reduce((a, l) => a.concat(SIL(l)), []);
    sabudes = sabudes.concat(noves);
    const mots = Object.keys(ITEMS).filter(t => ITEMS[t].tipus === 'mot' && ITEMS[t].sil.length > 1 && ITEMS[t].sil.every(x => sabudes.indexOf(norm(x)) >= 0));
    let items, parades = mots.length >= 6 ? M2 : M1;
    if (i === 0) items = VOCALS.concat(noves, mots);
    else if (lletres.length) items = noves.concat(mots.filter(t => lletres.some(l => norm(t).indexOf(l) >= 0)));
    else if (i === MS.length) { items = mots.filter(t => ITEMS[t].sil.length > 2); parades = M3; }
    else { const k = (i - MS.length - 1) * 8; items = FRASES_PETITES.slice(k, k + 9).map(f => f.t).concat(mots.filter(t => ITEMS[t].img).slice(k, k + 10)); parades = M3; }
    return { titol, lloc: 'Bosc de les fades', escena, clau, items, sils: sabudes.slice(), parades, dibuixa: DIB_BOSC,
      final: lletres.length ? `La vareta ja té la ${lletres.join(' i la ')}!` : i === BOSC_SIL.length - 1 ? 'La vareta fa la màgia més gran: el bosc s\'omple de llum. Molt bé, {n}!' : 'La vareta brilla cada cop més.' };
  });

  // El Bosc de les fades (vocals i lletres)
  const BOSC_VOC = [
    [['a', 'e'], [['a', 'Hola! Soc una fada petita i he perdut les vocals.'], ['b', 'Jo t\'ajudo! Comencem per la a i la e.']]],
    [['i', 'o'], [['u', 'Mira! Una i i una o volen amb el vent.'], ['b', 'Salta, salta, que les atrapem!']]],
    [['u'], [['a', 'La u s\'ha amagat dins d\'un bolet.'], ['u', 'La veig! Fa: uuu!']]],
    [VOCALS, [['b', 'Ja tenim les cinc vocals!'], ['a', 'Cantem-les: a, e, i, o, u!']]],
    [['ai', 'au'], [['u', 'Les vocals s\'agafen de la mà!'], ['a', 'La a i la i juntes diuen: ai!']]],
    [['ei', 'eu'], [['b', 'Ei! Hola!'], ['a', 'El conill diu ei, i la papallona diu eu.']]],
    [['ia', 'ie', 'io', 'iu'], [['u', 'La i vol ballar amb totes!'], ['a', 'Ia, ie, io, iu!']]],
    [['oi', 'ou'], [['b', 'He trobat un ou!'], ['a', 'Ou! I la o amb la i diuen: oi!']]],
    [['ua', 'ue', 'ui'], [['u', 'La u fa un tren amb les altres.'], ['b', 'Ua, ue, ui! Pugem-hi!']]],
    [['m'], [['a', 'Ara busquem lletres noves. La primera és la m!'], ['b', 'Mmm, la m fa olor de mel.']]],
    [['p'], [['u', 'La p fa: p, p, p!'], ['a', 'Com quan saltem!']]],
    [['s'], [['b', 'Sss! La s és com una serp.'], ['u', 'Una serp molt simpàtica!']]],
    [['t'], [['a', 'Toc, toc! Qui truca?'], ['b', 'És la t!']]],
    [['n'], [['u', 'La n fa nnn, com quan diem no.'], ['a', 'Però la n diu que sí a jugar!']]],
    [['d'], [['b', 'La d és l\'última lletra!'], ['a', 'Amb totes les lletres, el bosc fa festa!']]]
  ];
  const C1 = [['igual', 8], ['cartes', 8], ['inicial', 6], ['compta', 5], ['igual', 6], ['cartes', 6], ['dibuixa', 1]];
  let conegudes = VOCALS.slice();
  const bosc_voc = BOSC_VOC.map(([lletres, escena], i) => {
    const vocals = lletres[0].length === 2 || VOCALS.indexOf(lletres[0]) >= 0;
    if (!vocals) conegudes = conegudes.concat(lletres);
    const items = [...new Set(lletres.concat(vocals ? VOCALS : conegudes))];
    return { titol: i === 3 ? 'Les cinc vocals' : lletres[0].length === 2 ? `Vocals juntes: ${lletres.join(', ')}` : `La ${lletres.join(' i la ')}`, lloc: 'Bosc de les fades', escena, clau: lletres[0], items,
      inicials: vocals ? VOCALS : lletres, opcions: conegudes.slice(), parades: C1, dibuixa: DIB_BOSC,
      final: i === BOSC_VOC.length - 1 ? 'El bosc fa festa! Molt bé, {n}!' : `Ja tenim ${lletres.length > 1 ? 'les lletres' : 'la lletra'} ${lletres.join(', ')}!` };
  });

  const CAMINS = {
    regne: { id: 'regne', nom: 'El Regne de les Aurores', que: 'Paraules, frases i contes', mon: 'regne', caps: regne, premis: PREMIS,
      intro: 'Una boira ha esborrat totes les paraules. Dues germanes i un unicorn necessiten algú que sàpiga llegir. Com es diuen?',
      pers: { a: { tipus: 'gel', nom: 'Nívia', que: 'Princesa del gel' }, b: { tipus: 'aventurera', nom: 'Gebra', que: 'Princesa aventurera' }, u: { tipus: 'unicorn', nom: 'Espurna', que: 'Unicorn' } } },
    sil: { id: 'sil', nom: 'El Bosc de les fades', que: 'Síl·labes i paraules curtes', mon: 'bosc', caps: bosc_sil, premis: PREMIS_BOSC,
      intro: 'La vareta de la fada ha perdut les lletres pel bosc. Una guineu i una cuca de llum l\'ajuden a buscar-les. Com es diuen?',
      pers: { a: { tipus: 'fada', nom: 'Rosella', que: 'Fada' }, b: { tipus: 'guineu', nom: 'Canyella', que: 'Guineu' }, u: { tipus: 'cuca', nom: 'Llumeta', que: 'Cuca de llum' } } },
    voc: { id: 'voc', nom: 'El Bosc de les fades', que: 'Vocals i primeres lletres', mon: 'bosc', caps: bosc_voc, premis: PREMIS_BOSC,
      intro: 'Una fada petita ha perdut les vocals. Un conill i una papallona l\'ajuden a trobar-les. Com es diuen?',
      pers: { a: { tipus: 'fadeta', nom: 'Fadeta', que: 'Fada petita' }, b: { tipus: 'conill', nom: 'Pompó', que: 'Conill' }, u: { tipus: 'papallona', nom: 'Ales', que: 'Papallona' } } }
  };
  return { SONS, ZONES, ITEMS, MOTS, PARELLS, CONFONEN, CONTES, PREMIS, PREMIS_BOSC, CAMINS, ANIMS, INICIAL, confusa, norm, VOCALS, sonsDe, sonsFrase };
})();
