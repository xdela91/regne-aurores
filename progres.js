/* PROGRÉS: regles pures (sense pantalla), perquè es puguin provar. */
globalThis.PROGRES = (() => {
  const C = globalThis.CONTINGUT, NIVELL = { be: 0, cost: 1, no: 2 };
  const PASSA = { lectures: 20, encert: 0.8 }, ESPERA = [0, 1, 3, 7]; // dies fins a repassar, segons com de dominada està
  const dies = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const barreja = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

  const nou = () => ({ v: 1, era: Date.now(), mod: 0, noms: null, vestits: { a: '#c2255c', b: '#e8a317' }, nivell: false, zona: 0, oberta: 0, lletra: 'lligada', activitats: 4, veu: 'cap',
    estrelles: 0, items: {}, sons: {}, zones: {}, dies: [], cofre: '', premis: [], contes: {}, sessio: null, fetes: 0 });

  // Apunta una lectura. canvis = sons que s'han marcat com a saltats o canviats.
  function registra(e, t, r, canvis, dia) {
    const it = C.ITEMS[t], sons = it ? it.sons : [...new Set(t.split(' ').flatMap(w => C.sonsDe(w)))].filter(s => s !== 'directa' && s !== 'tancada');
    for (const s of sons) { const c = e.sons[s] || (e.sons[s] = [0, 0, 0, 0]), falla = !canvis.length || canvis.includes(s);
      c[falla ? NIVELL[r] : 0]++; if (canvis.includes(s)) c[3]++; }
    if (it) { const a = e.items[t] || { c: 0, n: 0 }; e.items[t] = { c: r === 'be' ? Math.min(3, a.c + 1) : r === 'cost' ? Math.max(0, a.c - 1) : 0, n: a.n + 1, d: dia, r }; }
    e.estrelles++;
  }
  // Igual, però també compta per obrir la zona següent. Retorna true si s'acaba d'obrir.
  function llegeix(e, t, r, canvis, dia) {
    registra(e, t, r, canvis, dia);
    const it = C.ITEMS[t]; if (!it) return false;
    const l = (e.zones[it.zona] || []).concat(r === 'be' ? 1 : 0).slice(-PASSA.lectures); e.zones[it.zona] = l;
    if (C.ZONES[e.zona].id !== it.zona || e.zona >= C.ZONES.length - 1) return false;
    if (l.length < PASSA.lectures || l.reduce((a, b) => a + b) < PASSA.lectures * PASSA.encert - 1e-9) return false;
    e.zona++; e.oberta = Math.max(e.oberta, e.zona); return true;
  }
  // Tria n lectures: primer les que costen, després noves de la zona, i repàs espaiat de les dominades.
  function tria(e, n, dia, val = () => true) {
    const zona = C.ZONES[e.zona].items.filter(t => val(C.ITEMS[t])), tot = C.ZONES.slice(0, e.zona + 1).flatMap(z => z.items).filter(t => val(C.ITEMS[t]));
    const costen = tot.filter(t => e.items[t] && e.items[t].r !== 'be').sort((a, b) => e.items[a].d < e.items[b].d ? -1 : 1).slice(0, Math.ceil(n * 0.4));
    const noves = barreja(zona.filter(t => !e.items[t]));
    const repas = barreja(tot.filter(t => { const i = e.items[t]; return i && i.r === 'be' && dies(i.d, dia) >= ESPERA[i.c]; })).slice(0, Math.ceil(n * 0.25));
    return barreja([...new Set([...costen, ...repas, ...noves, ...barreja(zona), ...barreja(tot)])].slice(0, n));
  }
  const situa = res => { const i = res.findIndex(l => l.filter(x => !x).length >= 2); return i < 0 ? Math.min(res.length, C.ZONES.length) - 1 : i; };

  // Ajunta la còpia del dispositiu i la del compte sense perdre lectures. «Començar de zero» (era més nova) guanya.
  function fusiona(a, b) {
    if (!a || !b) return a || b;
    if (a.era !== b.era) return a.era > b.era ? a : b;
    const [vell, nova] = a.mod > b.mod ? [b, a] : [a, b], m = JSON.parse(JSON.stringify(nova));
    for (const [t, i] of Object.entries(vell.items)) if (!m.items[t] || m.items[t].n < i.n) m.items[t] = { ...i };
    for (const [s, c] of Object.entries(vell.sons)) m.sons[s] = c.map((x, i) => Math.max(x, (m.sons[s] || [])[i] || 0));
    for (const [z, l] of Object.entries(vell.zones)) if (!m.zones[z]) m.zones[z] = [...l];
    m.contes = { ...vell.contes, ...m.contes };
    m.premis = [...new Set([...m.premis, ...vell.premis])]; m.dies = [...new Set([...m.dies, ...vell.dies])].sort();
    for (const k of ['estrelles', 'oberta', 'fetes']) m[k] = Math.max(m[k], vell[k]);
    if (vell.cofre > m.cofre) m.cofre = vell.cofre;
    m.nivell = m.nivell || vell.nivell; m.noms = m.noms || vell.noms;
    return m;
  }
  return { nou, registra, llegeix, tria, situa, fusiona, barreja };
})();
