/* PROGRÉS: regles pures (sense pantalla), perquè es puguin provar. Cada perfil té el seu estat. */
globalThis.PROGRES = (() => {
  const C = globalThis.CONTINGUT, NIVELL = { be: 0, cost: 1, no: 2 };
  const ESPERA = [0, 1, 3, 7]; // dies fins a repassar, segons com de dominada està
  const dies = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const barreja = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

  // cap = capítol triat al mapa; obert = l'últim capítol obert (al principi, només el primer); cur = capítol a mig fer
  const nou = cami => ({ v: 2, era: Date.now(), mod: 0, cami: cami || 'regne', noms: null, vestits: { a: '#c2255c', b: '#e8a317' }, cap: 0, obert: 0, acabats: [], cur: null,
    lletra: 'lligada', veu: 'cap', estrelles: 0, items: {}, sons: {}, dies: [], premis: [], contes: {} });

  // Apunta una lectura. canvis = sons que s'han marcat com a saltats o canviats.
  function registra(e, t, r, canvis, dia) {
    const it = C.ITEMS[t], sons = it ? it.sons : C.sonsFrase(t);
    for (const s of sons) { const c = e.sons[s] || (e.sons[s] = [0, 0, 0, 0]), falla = !canvis.length || canvis.indexOf(s) >= 0;
      c[falla ? NIVELL[r] : 0]++; if (canvis.indexOf(s) >= 0) c[3]++; }
    if (it) { const a = e.items[t] || { c: 0, n: 0 }; e.items[t] = { c: r === 'be' ? Math.min(3, a.c + 1) : r === 'cost' ? Math.max(0, a.c - 1) : 0, n: a.n + 1, d: dia, r }; }
    e.estrelles++;
  }

  /* Tria n ítems per a una parada. pool = els del capítol; vells = els dels capítols d'abans.
     Primer el que costa (del capítol i d'abans), després el que no ha vist mai, i una mica de repàs espaiat.
     Si el capítol en té pocs, s'hi afegeixen els d'abans; si encara no n'hi ha prou, es repeteixen (mai dos d'iguals seguits). */
  function tria(e, pool, vells, n, dia) {
    pool = [...new Set(pool)]; vells = [...new Set(vells)].filter(t => pool.indexOf(t) < 0);
    if (pool.length < 4) { pool = pool.concat(barreja(vells)); vells = []; }
    if (!pool.length) return [];
    const costa = t => e.items[t] && e.items[t].r !== 'be';
    const abans = barreja(vells.filter(costa)).slice(0, Math.round(n * 0.3));
    const repas = barreja(vells.filter(t => { const i = e.items[t]; return i && i.r === 'be' && dies(i.d, dia) >= ESPERA[i.c]; })).slice(0, Math.round(n * 0.15));
    const l = barreja([...new Set([...abans, ...repas, ...barreja(pool.filter(costa)), ...barreja(pool.filter(t => !e.items[t])), ...barreja(pool)])].slice(0, n));
    while (l.length < n) { const x = barreja(pool).filter(t => t !== l[l.length - 1])[0]; l.push(x === undefined ? pool[0] : x); }
    return l;
  }

  // Capítol acabat: s'obre el següent i es guanya el primer premi que encara no té. Torna el premi (o null).
  function acaba(e, k) {
    const cami = C.CAMINS[e.cami], N = cami.caps.length;
    if (e.acabats.indexOf(k) < 0) e.acabats.push(k);
    e.obert = Math.max(e.obert, Math.min(k + 1, N - 1)); e.cap = e.obert; e.cur = null;
    const p = cami.premis.filter(x => e.premis.indexOf(x.id) < 0)[0];
    if (p) e.premis.push(p.id);
    return p || null;
  }

  // Estat de la primera versió (zones) → perfil del camí de lectura. Es queden les lectures i els premis; els capítols comencen pel primer.
  function migra(v) {
    const n = nou('regne');
    for (const k of ['era', 'noms', 'vestits', 'lletra', 'veu', 'estrelles', 'items', 'sons', 'dies', 'premis', 'contes']) if (v[k] !== undefined && v[k] !== null) n[k] = v[k];
    return n;
  }

  // Ajunta dos dispositius sense perdre lectures. «Començar de zero» (era més nova) guanya.
  function fusiona(a, b) {
    if (!a || !b) return a || b;
    if (a.era !== b.era) return a.era > b.era ? a : b;
    const [vell, nova] = a.mod > b.mod ? [b, a] : [a, b], m = JSON.parse(JSON.stringify(nova));
    for (const t of Object.keys(vell.items)) { const i = vell.items[t]; if (!m.items[t] || m.items[t].n < i.n) m.items[t] = Object.assign({}, i); }
    for (const s of Object.keys(vell.sons)) m.sons[s] = vell.sons[s].map((x, i) => Math.max(x, (m.sons[s] || [])[i] || 0));
    m.contes = Object.assign({}, vell.contes, m.contes);
    m.premis = [...new Set([...m.premis, ...vell.premis])]; m.dies = [...new Set([...m.dies, ...vell.dies])].sort();
    m.acabats = [...new Set([...m.acabats, ...vell.acabats])].sort((x, y) => x - y);
    for (const k of ['estrelles', 'obert']) m[k] = Math.max(m[k], vell[k]);
    m.noms = m.noms || vell.noms;
    return m;
  }
  return { nou, registra, tria, acaba, migra, fusiona, barreja };
})();
