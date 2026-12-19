/* MOTOR: pantalles, activitats, dibuix, premis, desat i mode per a la persona adulta. El contingut és a contingut.js. */
{
const C = CONTINGUT, P = PROGRES, D = DIBUIXOS;
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const joc = $('#joc'), full = $('#full');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const dia = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const avui = () => dia(new Date());
const NOMS = { a: 'Nívia', b: 'Gebra', u: 'Espurna' };
let E = P.nou();
const nom = k => (E.noms && E.noms[k]) || NOMS[k];
const ple = t => t.replace(/\{([abu])\}/g, (_, k) => nom(k));
const ESTEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500l3.200 6.900 7.500.9-5.600 5.100 1.500 7.400L12 18.100l-6.600 3.700 1.500-7.400L1.300 9.300l7.500-.9z"/></svg>';

/* ---------- Desat: tot es queda en aquest iPad (localStorage). Per passar-lo a un altre iPad, codi de còpia. ---------- */
const Mag = {
  ple: false,
  local(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('aurores-' + k)); localStorage.setItem('aurores-' + k, JSON.stringify(v)); return true; } catch (e) { return v === undefined ? null : false; } },
  desa() { E.mod = Date.now(); this.ple = !this.local('estat', E); },
  // Registre de les últimes sessions, per al resum
  doc(cami, dades) { const s = this.local('sessions') || {}; s[cami.split('/')[1]] = dades; const o = {}; Object.keys(s).sort().slice(-60).forEach(k => { o[k] = s[k]; }); this.local('sessions', o); },
  dibuixos() { const d = this.local('dibuixos') || {}; return Promise.resolve(new Map(Object.keys(d).filter(id => d[id].era === E.era).sort((a, b) => d[b].mod - d[a].mod).map(id => [id, d[id]]))); },
  // Els dibuixos ocupen: se'n guarden els 25 últims i, si no hi caben, es treuen els més vells
  desaDibuix(id, d) {
    const tots = this.local('dibuixos') || {}; tots[id] = Object.assign({}, d, { era: E.era, mod: Date.now(), dia: avui() });
    const ids = Object.keys(tots).sort((a, b) => tots[b].mod - tots[a].mod).slice(0, 25);
    while (ids.length) { const o = {}; ids.forEach(k => { o[k] = tots[k]; }); if (this.local('dibuixos', o)) return; ids.pop(); }
  }
};
let Pantalla = '';
document.addEventListener('visibilitychange', () => { if (document.hidden) Mag.desa(); });
// Codi de còpia del progrés (sense dibuixos), per passar-lo a un altre iPad
const codi = () => btoa(unescape(encodeURIComponent(JSON.stringify(E))));
const llegeixCodi = t => { const e = JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s/g, ''))))); if (!e || e.v !== 1 || !e.items) throw new Error('codi'); return e; };
// Copiar: amb l'API moderna si hi és; si no, a l'antiga (iOS 12)
function copia(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(() => true, () => copiaVella(text));
  return Promise.resolve(copiaVella(text));
}
function copiaVella(text) { const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(t); t.focus(); t.setSelectionRange(0, text.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } t.remove(); return ok; }
// Mida canviant: ResizeObserver on n'hi ha; si no (iOS 12), girar o redimensionar la finestra
function observa(el, fn) {
  if (window.ResizeObserver) { const ro = new ResizeObserver(fn); ro.observe(el); return () => ro.disconnect(); }
  const f = () => setTimeout(fn, 60); addEventListener('resize', f); addEventListener('orientationchange', f); return () => { removeEventListener('resize', f); removeEventListener('orientationchange', f); };
}
// Toc, llapis o ratolí amb una sola interfície: Pointer Events on n'hi ha; si no (iOS 12), Touch Events i ratolí
function toca(el, { baixa, mou, puja }) {
  const n = (e, id, tipus, pressio) => ({ id, tipus, pressio, x: e.clientX, y: e.clientY, ev: e });
  if (window.PointerEvent) {
    el.addEventListener('pointerdown', e => { if (baixa) baixa(n(e, e.pointerId, e.pointerType, e.pressure)); });
    el.addEventListener('pointermove', e => { if (!mou) return; const l = typeof e.getCoalescedEvents === 'function' && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]; l.forEach(q => mou(n(q, e.pointerId, e.pointerType, q.pressure))); });
    const fi = e => { if (puja) puja(n(e, e.pointerId, e.pointerType, 0)); };
    el.addEventListener('pointerup', fi); el.addEventListener('pointercancel', fi); el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') fi(e); });
    return;
  }
  const tt = t => t.touchType === 'stylus' ? 'pen' : 'touch';
  el.addEventListener('touchstart', e => { e.preventDefault(); [].forEach.call(e.changedTouches, t => { if (baixa) baixa(n(t, t.identifier, tt(t), t.force || .5)); }); }, { passive: false });
  el.addEventListener('touchmove', e => { e.preventDefault(); [].forEach.call(e.changedTouches, t => { if (mou) mou(n(t, t.identifier, tt(t), t.force || .5)); }); }, { passive: false });
  const fi = e => [].forEach.call(e.changedTouches, t => { if (puja) puja(n(t, t.identifier, tt(t), 0)); });
  el.addEventListener('touchend', fi); el.addEventListener('touchcancel', fi);
  let avall = false;
  el.addEventListener('mousedown', e => { avall = true; if (baixa) baixa(n(e, 'm', 'mouse', .5)); });
  addEventListener('mousemove', e => { if (avall && mou) mou(n(e, 'm', 'mouse', .5)); });
  addEventListener('mouseup', e => { if (avall) { avall = false; if (puja) puja(n(e, 'm', 'mouse', 0)); } });
}

/* ---------- Veu opcional de l'iPad (apagada per defecte) ---------- */
const veuIpad = () => { try { return speechSynthesis.getVoices().filter(v => /^ca/i.test(v.lang))[0]; } catch (e) { return null; } };
function digues(text, quina) {
  if ((quina || E.veu) !== 'ipad') return '';
  const v = veuIpad(); if (!v) return 'Aquest iPad no té cap veu catalana instal·lada (Configuració › Accessibilitat › Contingut parlat › Veus).';
  const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = .8; speechSynthesis.cancel(); speechSynthesis.speak(u); return '';
}

/* ---------- Peces comunes ---------- */
function posa(html, pantalla) { Pantalla = pantalla; joc.innerHTML = D.fons() + html; document.body.className = E.lletra === 'lligada' ? '' : E.lletra; }
function neva() { const n = document.createElement('div'); n.className = 'neva'; n.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#fff', '#ffcf4a', '#ff9db0', '#8fe3e0'][i % 4]};animation-delay:${Math.random()}s"></i>`).join(''); document.body.append(n); setTimeout(() => n.remove(), 4000); }
const cap = (titol, i, n) => `<header><button class="torna" data-f="mapa" aria-label="Torna al mapa">‹</button><h2>${titol}</h2><div class="flocs" aria-label="${i} de ${n}">${Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'fet' : ''}"></i>`).join('')}</div></header>`;
const mida = t => t.length > 11 ? 'frase' : '';
const espera = ms => new Promise(r => setTimeout(r, ms));
let torn = 0; // cada pantalla nova invalida les esperes de l'anterior
joc.addEventListener('click', e => { if (e.target.closest('[data-f=mapa]')) mapa(); });

/* ---------- Inici ---------- */
const COLORS = ['#c2255c', '#e8a317', '#1b7f86', '#6b4fa3', '#3c8d40'];
function inici(tornar) {
  torn++;
  const v = { ...E.vestits };
  const pinta = k => k === 'u' ? D.unicorn() : k === 'a' ? D.gel(v.a) : D.aventurera(v.b);
  posa(`<div class="inici"><h1>El Regne de les Aurores</h1><p>Una boira ha esborrat totes les paraules. Dues germanes i un unicorn necessiten algú que sàpiga llegir. Com es diuen?</p>
    <div class="tria">${[['a', 'Princesa del gel'], ['b', 'Princesa aventurera'], ['u', 'Unicorn']].map(([k, t]) => `<div><div data-p="${k}">${pinta(k)}</div><input id="nom-${k}" maxlength="14" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Nom: ${t}" placeholder="${NOMS[k]}" value="${esc((E.noms || {})[k] || '')}">
      ${k === 'u' ? '' : `<div class="mostres">${COLORS.map(c => `<button data-c="${c}" data-k="${k}" aria-pressed="${v[k] === c}" aria-label="Color del vestit" style="background:${c}"></button>`).join('')}</div>`}</div>`).join('')}</div>
    <button class="boto" id="comenca">${tornar ? 'Desa' : 'Comencem!'}</button></div>`, 'inici');
  $$('[data-c]').forEach(b => b.onclick = () => { v[b.dataset.k] = b.dataset.c; $$(`[data-k=${b.dataset.k}]`).forEach(x => x.setAttribute('aria-pressed', x === b)); $(`[data-p=${b.dataset.k}]`).innerHTML = pinta(b.dataset.k); });
  $('#comenca').onclick = () => { E.noms = {}; ['a', 'b', 'u'].forEach(k => { E.noms[k] = $('#nom-' + k).value.trim() || NOMS[k]; }); E.vestits = v; Mag.desa(); E.nivell ? mapa() : prova(); };
}

/* ---------- Lectura en veu alta, validada per l'adult ---------- */
// Mostra un text i espera la valoració. Retorna {r, canvis, mots} o null si s'ha sortit.
function lectura({ titol, i, n, text, item, dalt = '' }) {
  const meu = ++torn, frase = text.includes(' '), sons = item && !frase ? item.sons.filter(s => s !== 'directa' && s !== 'tancada') : [];
  posa(`<div class="act">${cap(titol, i, n)}<div class="centre">${dalt}<div class="carta llegir entra ${frase ? 'frase' : mida(text)}" id="carta">${frase ? text.split(' ').map(w => `<span class="toc">${esc(w)}</span>`).join(' ') : esc(text)}</div>
    <div class="ajuda">${item && item.sil && item.sil.length > 1 ? '<button class="boto clar petit" id="parts">A trossets</button>' : ''}${E.veu !== 'cap' ? '<button class="boto clar petit" id="veu">Escolta</button>' : ''}</div></div>
    <div class="adult"><div class="sons">${frase ? 'Toca a la frase les paraules que li han costat' : sons.length ? `Ha saltat o canviat un so? ${sons.map(s => `<button data-so="${s}" aria-pressed="false">${s.startsWith('r-') ? { 'r-suau': 'r suau', 'r-forta': 'r forta', 'r-tanca': 'r final de síl·laba' }[s] : s}</button>`).join('')}` : ''}</div>
      <div class="nota"><button data-r="be">Bé</button><button data-r="cost">Li ha costat</button><button data-r="no">No li ha sortit</button></div></div></div>`, 'lectura');
  if ($('#parts')) $('#parts').onclick = () => { $('#carta').innerHTML = item.sil.map(s => `<span>${esc(s)}</span>`).join('<span style="opacity:.35"> - </span>'); $('#carta').classList.add('frase'); };
  if ($('#veu')) $('#veu').onclick = () => digues(text);
  $$('.toc').forEach(s => s.onclick = () => s.classList.toggle('marcat'));
  $$('[data-so]').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
  return new Promise(res => {
    const mira = setInterval(() => { if (torn !== meu) { clearInterval(mira); res(null); } }, 200);
    $$('[data-r]').forEach(b => b.onclick = () => { clearInterval(mira); const mots = $$('.toc.marcat').map(s => s.textContent);
      res({ r: b.dataset.r, mots, canvis: frase ? [...new Set(mots.flatMap(w => C.sonsDe(w)))] : $$('[data-so][aria-pressed=true]').map(x => x.dataset.so) }); });
  });
}
function apunta(act, t, v, nomesRegistra) {
  // «Bé» amb un so marcat vol dir que ha costat aquell so
  const r = v.r === 'be' && v.canvis.length ? 'cost' : v.r;
  const obre = (nomesRegistra ? P.registra : P.llegeix)(E, t, r, v.canvis, avui());
  if (E.sessio) { E.sessio.lect.push({ t, r, act, ...(v.canvis.length ? { canvis: v.canvis } : {}), ...(v.mots && v.mots.length ? { mots: v.mots } : {}) }); if (obre) E.sessio.obre = E.zona; }
  if (!E.dies.includes(avui())) E.dies.push(avui());
  Mag.desa();
}

/* ---------- Prova de nivell ---------- */
async function prova() {
  const total = C.PROVA.flat().length, res = []; let fets = 0;
  E.sessio = { id: 's' + Date.now(), dia: avui(), prova: true, pla: [], i: 0, lect: [] };
  for (const bloc of C.PROVA) {
    const l = []; res.push(l);
    for (const t of bloc) {
      const v = await lectura({ titol: 'Encén els flocs per obrir el camí', i: fets++, n: total, text: t, item: C.ITEMS[t] });
      if (!v) { E.sessio = null; return; }
      apunta('prova', t, v, true); l.push(v.r === 'be' && !v.canvis.length ? 1 : 0);
      if (l.filter(x => !x).length >= 2) break;
    }
    if (l.filter(x => !x).length >= 2) break;
  }
  E.zona = E.oberta = P.situa(res); E.nivell = true; desaSessio(); E.sessio = null; Mag.desa();
  festa(`Has obert el camí!`, `${nom('u')} t'espera: ${C.ZONES[E.zona].nom}`, 'Cap al mapa', mapa);
}

/* ---------- Mapa ---------- */
const APAISAT = [[8, 78], [21, 52], [34, 74], [47, 44], [61, 66], [74, 36], [90, 42]], DRET = [[22, 90], [72, 80], [27, 66], [74, 53], [27, 40], [72, 28], [40, 12]];
function mapa() {
  torn++; if (!E.noms) return inici();
  const pos = innerWidth > innerHeight * 1.05 ? APAISAT : DRET, hui = avui();
  if (E.sessio && (E.sessio.prova || E.sessio.dia !== hui)) { desaSessio(); E.sessio = null; }
  const dies = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return dia(d); });
  posa(`<div class="mapa"><header><h1>El Regne de les Aurores</h1><span class="marca">${ESTEL}${E.estrelles}</span><button class="boto clar petit" id="album">La meva col·lecció</button></header>
    <div class="cami"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pos.map(p => p.join(',')).join(' ')}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="2 14" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
    ${C.ZONES.map((z, i) => `<div class="lloc ${i === E.zona ? 'ara' : i > E.oberta ? 'boira' : ''}" style="left:${pos[i][0]}%;top:${pos[i][1]}%">${i === 6 ? `<div class="cast">${D.castell()}</div>` : ''}<i>${i + 1}${i > E.oberta ? D.nuvol : ''}</i><b>${z.nom}</b></div>`).join('')}</div>
    <div class="peu"><div class="pers">${D.gel(E.vestits.a)}<span class="llegir">${esc(nom('a'))}</span></div>
      <div class="accio"><div class="calen" aria-label="Dies que has jugat aquesta setmana">${dies.map(d => `<span style="fill:${E.dies.includes(d) ? '#e8a317' : '#b9dadd'}">${ESTEL}</span>`).join('')}</div>
        <button class="boto" id="juga">${!E.nivell ? 'Obre el camí' : E.sessio ? 'Continua la missió' : 'Comença la missió'}</button></div>
      <div class="uni">${D.unicorn()}<span class="llegir">${esc(nom('u'))}</span></div><div class="pers">${D.aventurera(E.vestits.b)}<span class="llegir">${esc(nom('b'))}</span></div></div></div>`, 'mapa');
  $('#juga').onclick = () => !E.nivell ? prova() : E.sessio ? segueix() : missio();
  $('#album').onclick = album;
}
addEventListener('resize', () => { if (Pantalla === 'mapa') mapa(); });

/* ---------- Sessió ---------- */
function desaSessio() { const s = E.sessio; if (s && s.lect.length) Mag.doc('sessions/' + s.id, { dia: s.dia, era: E.era, prova: !!s.prova, zona: C.ZONES[E.zona].id, lectures: JSON.stringify(s.lect) }); }
async function missio() {
  const z = C.ZONES[E.zona], ultim = E.zona === C.ZONES.length - 1, altres = ultim ? ['conte', 'imatge', 'dibuixa', 'sillabes'] : ['imatge', 'sillabes', 'paraula', 'dibuixa'];
  const gir = E.fetes % altres.length, resta = ultim ? ['conte', ...altres.slice(1 + E.fetes % 3), ...altres.slice(1, 1 + E.fetes % 3)] : [...altres.slice(gir), ...altres.slice(0, gir)];
  E.sessio = { id: 's' + Date.now(), dia: avui(), pla: ['cartes', ...resta].slice(0, E.activitats), i: 0, lect: [] };
  const v = await lectura({ titol: `La missió d'avui`, i: 0, n: E.sessio.pla.length, text: ple(z.missions[E.fetes % z.missions.length]), dalt: `<div style="width:min(220px,30vh)">${D.unicorn()}</div>` });
  if (!v) { if (!(E.sessio && E.sessio.lect.length)) E.sessio = null; return; }
  apunta('missió', ple(z.missions[E.fetes % z.missions.length]), v); segueix();
}
async function segueix() {
  while (E.sessio && E.sessio.i < E.sessio.pla.length) {
    const fet = await ACT[E.sessio.pla[E.sessio.i]]();
    if (!fet) return;
    if (!E.sessio) return;
    E.sessio.i++; desaSessio(); Mag.desa();
    if (E.sessio.obre !== undefined && E.sessio.i < E.sessio.pla.length) { const z = C.ZONES[E.sessio.obre]; delete E.sessio.obre; if (!await new Promise(r => festa('La boira se n\'ha anat!', `S'ha obert una zona nova: ${z.nom}`, 'Continuem', () => r(true), () => r(false)))) return; }
  }
  if (!E.sessio) return;
  const obre = E.sessio.obre; desaSessio(); E.sessio = null; E.fetes++; Mag.desa();
  obre !== undefined ? festa('La boira se n\'ha anat!', `S'ha obert una zona nova: ${C.ZONES[obre].nom}`, 'El cofre!', cofre) : cofre();
}
function festa(t, p, boto, fet, surt) {
  const meu = ++torn; posa(`<div class="festa"><div class="duet"><div>${D.gel(E.vestits.a)}</div><div>${D.unicorn()}</div><div>${D.aventurera(E.vestits.b)}</div></div><h1>${esc(t)}</h1><p style="font-size:22px">${esc(p)}</p><button class="boto" id="ok">${boto}</button></div>`, 'festa'); neva();
  $('#ok').onclick = fet; if (surt) { const m = setInterval(() => { if (torn !== meu) { clearInterval(m); surt(); } }, 200); }
}

const ambImatge = i => i.img && i.tipus === 'mot';
const confosa = (a, b) => C.CONFONEN.some(p => p.includes(a) && p.includes(b));
const semblanca = (a, b) => (a[0] === b[0] ? 3 : 0) + (C.ITEMS[a].sil.length === C.ITEMS[b].sil.length ? 2 : 0) - Math.abs(a.length - b.length) + Math.random();
function distractors(t, n) { const it = C.ITEMS[t], l = C.ZONES.find(z => z.id === it.zona).items.filter(x => x !== t && ambImatge(C.ITEMS[x]) && C.ITEMS[x].img !== it.img && !confosa(x, t)).sort((a, b) => semblanca(t, b) - semblanca(t, a)), out = []; for (const x of l) if (out.length < n && !out.some(y => confosa(x, y))) out.push(x); return out; }

// Pregunta que es corregeix sola: el primer intent és el que compta
function pregunta({ titol, i, n, dalt, ops, classe }) {
  const meu = ++torn; let primer = true;
  posa(`<div class="act">${cap(titol, i, n)}<div class="centre">${dalt}<div class="imatges">${P.barreja(ops).map(o => `<button class="${classe}" data-ok="${o.ok ? 1 : ''}">${classe === 'imatge' ? D.imatge(o.t) : esc(o.t)}</button>`).join('')}</div></div><div></div></div>`, 'pregunta');
  return new Promise(res => {
    const mira = setInterval(() => { if (torn !== meu) { clearInterval(mira); res(null); } }, 200); let fet = false;
    $$('[data-ok]').forEach(b => b.onclick = async () => { if (fet) return;
      if (!b.dataset.ok) { primer = false; b.classList.add('fora'); b.disabled = true; const c = $('.carta'); if (c) { c.classList.remove('entra', 'sacseja'); void c.offsetWidth; c.classList.add('sacseja'); } return; }
      fet = true; b.classList.add('be'); await espera(900); clearInterval(mira); res(torn === meu ? { r: primer ? 'be' : 'cost', canvis: [] } : null); });
  });
}

const ACT = {
  async cartes() {
    const frases = C.ZONES[E.zona].id === 'castell', l = P.tria(E, frases ? 6 : 8, avui(), i => frases ? i.tipus === 'frase' || (E.items[i.t] || {}).r === 'no' : true), torna = []; let i = 0; const n = l.length;
    for (const [a, b] of C.PARELLS) { const x = l.indexOf(a), y = l.indexOf(b); if (x >= 0 && y >= 0) { l.splice(y, 1); l.splice(l.indexOf(a) + 1, 0, b); } }
    for (const t of l) { const v = await lectura({ titol: 'Les cartes del bagul', i: i++, n, text: t, item: C.ITEMS[t] }); if (!v) return false; apunta('cartes', t, v); if (v.r !== 'be' || v.canvis.length) torna.push(t); }
    for (const t of torna.slice(0, 3)) { const v = await lectura({ titol: 'Un altre cop, que ja la tens!', i: n, n, text: t, item: C.ITEMS[t] }); if (!v) return false; apunta('repetida', t, v, true); }
    return true;
  },
  async imatge() {
    const frases = C.ZONES[E.zona].id === 'castell', l = P.tria(E, 6, avui(), i => frases ? !!i.q : ambImatge(i)); let i = 0;
    for (const t of l) { const it = C.ITEMS[t];
      const v = await pregunta({ titol: it.q || 'Quina imatge és?', i: i++, n: l.length, dalt: `<div class="carta llegir entra ${it.q ? 'frase' : mida(t)}">${esc(t)}</div>`, classe: 'imatge', ops: it.q ? it.r.map((x, k) => ({ t: x, ok: !k })) : [{ t: it.img, ok: true }, ...distractors(t, 2).map(x => ({ t: C.ITEMS[x].img }))] });
      if (!v) return false; apunta('imatge', t, v); }
    return true;
  },
  async paraula() {
    const trampes = P.barreja(C.PARELLS.filter(([a]) => C.ITEMS[a].img && C.ZONES.findIndex(z => z.id === C.ITEMS[a].zona) <= E.zona)).slice(0, 4), l = P.tria(E, 6 - trampes.length, avui(), i => ambImatge(i) && !trampes.flat().includes(i.t));
    const tot = P.barreja([...trampes.map(([a, b]) => [a, [b]]), ...l.map(t => [t, distractors(t, 2)])]); let i = 0;
    for (const [t, altres] of tot) { const v = await pregunta({ titol: 'Quina paraula és?', i: i++, n: tot.length, dalt: `<div class="imatge sol" data-img="${esc(C.ITEMS[t].img)}">${D.imatge(C.ITEMS[t].img)}</div>`, classe: 'opcio llegir', ops: [{ t, ok: true }, ...altres.map(x => ({ t: x }))] });
      if (!v) return false; apunta('paraula', t, v); }
    return true;
  },
  async sillabes() {
    const l = P.tria(E, 5, avui(), i => ambImatge(i) && i.sil.length > 1); let i = 0;
    for (const t of l) { const v = await sillabes(t, i++, l.length); if (!v) return false; apunta('síl·labes', t, v, true); }
    return true;
  },
  async dibuixa() {
    const text = P.barreja(C.ZONES[E.zona].dibuixa)[0], meu = ++torn;
    posa(`<div class="act">${cap('Llegeix i dibuixa', 0, 1)}<div class="estudi"><div class="carta breu llegir">${esc(text)}</div><div id="pintor"></div></div><div class="adult"><button class="boto petit" id="fet">Ja està!</button></div></div>`, 'dibuix');
    const p = pintor($('#pintor'), { w: 1000, h: 700 });
    const ok = await new Promise(res => { const m = setInterval(() => { if (torn !== meu) { clearInterval(m); res(false); } }, 200); $('#fet').onclick = () => { clearInterval(m); res(true); }; });
    if (p.tracos.length) Mag.desaDibuix('d' + Date.now(), { tipus: 'dibuix', text, json: JSON.stringify(p.tracos) });
    p.tanca(); if (!ok) return false;
    const v = await lectura({ titol: "Torna-la a llegir: hi és tot?", i: 1, n: 1, text }); if (!v) return false;
    apunta('dibuixa', text, v); return true;
  },
  async conte() {
    const c = [...C.CONTES].sort((a, b) => (E.contes[a.id] || 0) - (E.contes[b.id] || 0))[0], n = c.pagines.length + c.preguntes.length; let i = 0;
    for (const pg of c.pagines) { const v = await lectura({ titol: c.titol, i: i++, n, text: ple(pg) }); if (!v) return false; apunta('conte', ple(pg), v); }
    for (const q of c.preguntes) { const v = await pregunta({ titol: c.titol, i: i++, n, dalt: `<div class="carta breu llegir">${esc(ple(q.q))}</div>`, classe: 'opcio conte llegir', ops: q.r.map((x, k) => ({ t: ple(x), ok: !k })) }); if (!v) return false; E.sessio.lect.push({ t: ple(q.q), r: v.r, act: 'comprensió' }); E.estrelles++; }
    E.contes[c.id] = (E.contes[c.id] || 0) + 1; Mag.desa(); return true;
  }
};
function sillabes(t, i, n) {
  const meu = ++torn, it = C.ITEMS[t], z = C.ZONES.find(x => x.id === it.zona);
  const extra = P.barreja(z.items.flatMap(x => (C.ITEMS[x].sil || []).length > 1 ? C.ITEMS[x].sil : []).filter(s => !it.sil.includes(s) && !s.includes('·')))[0];
  const fitxes = P.barreja([...it.sil, extra]), pos = []; let primer = true, fet = false;
  posa(`<div class="act">${cap('Síl·labes màgiques', i, n)}<div class="centre"><div class="imatge sol" data-img="${esc(it.img)}">${D.imatge(it.img)}</div><div class="forat" id="forat"></div><div class="forat">${fitxes.map((s, k) => `<button class="fitxa llegir" data-s="${k}">${esc(s)}</button>`).join('')}</div></div><div></div></div>`, 'sillabes');
  const pinta = () => { $('#forat').innerHTML = it.sil.map((_, k) => `<span class="llegir ${pos[k] !== undefined ? 'ple' : ''}" data-h="${k}">${pos[k] !== undefined ? esc(fitxes[pos[k]]) : ''}</span>`).join(''); $$('[data-s]').forEach(b => b.classList.toggle('usada', pos.includes(+b.dataset.s))); };
  pinta();
  return new Promise(res => {
    const mira = setInterval(() => { if (torn !== meu) { clearInterval(mira); res(null); } }, 200);
    $('#forat').onclick = e => { const h = e.target.closest('[data-h]'); if (h && !fet && pos[+h.dataset.h] !== undefined) { pos.splice(+h.dataset.h, 1); pinta(); } };
    $$('[data-s]').forEach(b => b.onclick = async () => {
      if (fet || pos.length >= it.sil.length) return; pos.push(+b.dataset.s); pinta();
      if (pos.length < it.sil.length) return;
      if (pos.map(k => fitxes[k]).join('') === t) { fet = true; $('#forat').innerHTML = `<div class="carta llegir entra" style="font-size:clamp(40px,7vw,76px)">${esc(t)}</div>`; await espera(1700); clearInterval(mira); res(torn === meu ? { r: primer ? 'be' : 'cost', canvis: [] } : null); }
      else { primer = false; fet = true; $('#forat').classList.add('sacseja'); await espera(700); if (torn !== meu) return; fet = false; pos.length = 0; $('#forat').classList.remove('sacseja'); pinta(); }
    });
  });
}

/* ---------- Pintar: Apple Pencil (amb pressió) o dit ---------- */
const TINTES = ['#17303a', '#d7263d', '#f08a24', '#ffcf1f', '#3c9d4e', '#2b7fd0', '#7d4fb3', '#ef7fa9', '#8a5a34', '#8fd3e0'];
function traca(x, s, k) { // k = escala del llenç
  x.globalCompositeOperation = s.c === 'goma' ? 'destination-out' : 'source-over'; x.strokeStyle = x.fillStyle = s.c === 'goma' ? '#000' : s.c; x.lineCap = x.lineJoin = 'round';
  const p = s.p; if (p.length === 3) { x.beginPath(); x.arc(p[0] * k, p[1] * k, s.w * p[2] / 200 * k, 0, 7); x.fill(); return; }
  for (let i = 3; i < p.length; i += 3) { x.lineWidth = s.w * (p[i - 1] + p[i + 2]) / 200 * k; x.beginPath(); x.moveTo(p[i - 3] * k, p[i - 2] * k); x.lineTo(p[i] * k, p[i + 1] * k); x.stroke(); }
}
function pintor(on, { w, h, fons = '', tracos = [] }) {
  on.className = 'pintor'; let color = TINTES[1], gruix = 14, ara = null, quin = null, llapis = 0;
  on.innerHTML = `<div class="eines">${TINTES.map(c => `<button data-t="${c}" aria-label="Color" aria-pressed="${c === color}" style="background:${c}"></button>`).join('')}${[8, 14, 34].map(g => `<button class="gruix" data-g="${g}" aria-label="Gruix" aria-pressed="${g === gruix}"><i style="width:${6 + g * .55}px;height:${6 + g * .55}px"></i></button>`).join('')}<button data-t="goma" aria-pressed="false" aria-label="Goma"><svg width="24" viewBox="0 0 24 24"><path fill="#ef7fa9" d="M13 3l8 8-6 6-8-8z"/><path fill="#8fd3e0" d="M7 9l8 8-4 4H8l-5-5v-3z"/></svg></button><button class="eina" data-e="desfes">Desfés</button></div><div class="tela"><div class="paper">${fons}<canvas></canvas></div></div>`;
  const tela = $('.tela', on), paper = $('.paper', on), cv = $('canvas', on), x = cv.getContext('2d'); let k = 1;
  const tot = () => { x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, cv.width, cv.height); for (const s of tracos) traca(x, s, k); };
  const ajusta = () => { const f = Math.min(tela.clientWidth / w, tela.clientHeight / h); if (!f) return; paper.style.width = w * f + 'px'; paper.style.height = h * f + 'px'; const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(w * f * dpr); cv.height = Math.round(h * f * dpr); k = cv.width / w; tot(); };
  const para = observa(tela, ajusta); ajusta();
  const punt = e => { const b = cv.getBoundingClientRect(); return [Math.round((e.x - b.left) / b.width * w), Math.round((e.y - b.top) / b.height * h), e.tipus === 'pen' ? Math.round(45 + Math.min(1, e.pressio || .3) * 110) : 100]; };
  toca(cv, {
    baixa(e) { if (e.ev.preventDefault) e.ev.preventDefault();
      if (e.tipus === 'pen') { llapis = Date.now(); if (ara && quin !== e.id) { tracos.pop(); tot(); ara = null; } } // el palmell havia començat un traç: fora
      else if (Date.now() - llapis < 60000) return; // amb el Pencil en ús, la mà no pinta
      if (ara) return; if (e.ev.pointerId !== undefined) { try { cv.setPointerCapture(e.ev.pointerId); } catch (x) { /* sense captura també pinta */ } }
      quin = e.id; ara = { c: color, w: color === 'goma' ? gruix * 2 : gruix, p: punt(e) }; tracos.push(ara); traca(x, ara, k); },
    mou(e) { if (!ara || e.id !== quin) return; if (e.tipus === 'pen') llapis = Date.now();
      const n = punt(e), l = ara.p.length; if (Math.hypot(n[0] - ara.p[l - 3], n[1] - ara.p[l - 2]) < 3) return; ara.p.push(n[0], n[1], n[2]); traca(x, { c: ara.c, w: ara.w, p: ara.p.slice(-6) }, k); },
    puja(e) { if (e.id === quin) ara = null; }
  });
  on.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.e) { tracos.pop(); ara = null; tot(); return; }
    const a = b.dataset.t ? 't' : 'g'; if (a === 't') color = b.dataset.t; else gruix = +b.dataset.g; $$(`[data-${a}]`, on).forEach(o => o.setAttribute('aria-pressed', o === b)); };
  return { tracos, tanca: para };
}

/* ---------- Cofre, pintar premis i col·lecció ---------- */
function cofre() {
  torn++; if (E.cofre === avui()) return festa('Missió acomplerta!', 'Demà hi haurà un altre cofre.', 'Cap al mapa', mapa);
  posa(`<div class="festa"><h1>Missió acomplerta!</h1><p style="font-size:22px">Toca el cofre</p><button class="cof" id="cof" aria-label="Obre el cofre">${D.cofre(false)}</button></div>`, 'cofre');
  $('#cof').onclick = async () => { const meu = torn; $('#cof').onclick = null; $('#cof').innerHTML = D.cofre(true); neva(); await espera(900); if (torn !== meu) return;
    const p = C.PREMIS.find(x => !E.premis.includes(x.id)); E.cofre = avui(); if (p) E.premis.push(p.id); Mag.desa();
    if (!p) return festa('Ja ho tens tot!', 'Pots tornar a pintar la teva col·lecció.', 'La meva col·lecció', album);
    posa(`<div class="festa"><h1>${p.tipus === 'unicorn' ? 'Has rescatat un unicorn!' : 'Una peça nova per al castell!'}</h1><div class="premi">${D.premi(p.id)}</div><div class="carta breu llegir">${p.nom}</div><div class="dos" style="justify-content:center"><button class="boto" id="pin">Pinta'l ara</button><button class="boto clar" data-f="mapa">Més tard</button></div></div>`.replace("Pinta'l ara", 'A pintar!'), 'cofre');
    $('#pin').onclick = () => pintaPremi(p.id); };
}
async function pintaPremi(id) {
  const meu = ++torn, p = C.PREMIS.find(x => x.id === id), d = (await Mag.dibuixos()).get(id); if (torn !== meu) return;
  posa(`<div class="act">${cap(esc(p.nom), 0, 0)}<div class="estudi" style="grid-template-rows:1fr"><div id="pintor"></div></div><div class="adult"><button class="boto petit" id="fet">Ja està!</button></div></div>`, 'pinta');
  const q = pintor($('#pintor'), { w: 1000, h: 1000, fons: D.premi(id), tracos: d ? JSON.parse(d.json) : [] });
  const desa = () => { q.tanca(); if (q.tracos.length) Mag.desaDibuix(id, { tipus: 'premi', text: p.nom, json: JSON.stringify(q.tracos) }); };
  const m = setInterval(() => { if (torn !== meu) { clearInterval(m); desa(); } }, 200);
  $('#fet').onclick = () => { clearInterval(m); desa(); album(); };
}
async function album() {
  const meu = ++torn, ds = await Mag.dibuixos(); if (torn !== meu) return;
  const lliures = [...ds].filter(([, d]) => d.tipus === 'dibuix');
  posa(`<div class="act">${cap('La meva col·lecció', 0, 0)}<div class="llista"><div class="album">${C.PREMIS.map(p => E.premis.includes(p.id) ? `<button data-pr="${p.id}"><span class="mini">${D.premi(p.id)}<canvas data-d="${p.id}" width="300" height="300"></canvas></span><span class="llegir">${p.nom}</span></button>` : '<div class="buit">?</div>').join('')}</div>
    ${lliures.length ? `<h2 style="color:#fff;background:var(--nit);border-radius:18px;padding:8px 18px;margin:20px 0 12px">Els meus dibuixos</h2><div class="album">${lliures.map(([id, d]) => `<button data-v="${esc(id)}"><span class="mini ample"><canvas data-d="${esc(id)}" width="400" height="280"></canvas></span><span class="llegir" style="font-size:17px">${esc(d.text)}</span></button>`).join('')}</div>` : ''}</div><div></div></div>`, 'album');
  $$('canvas[data-d]').forEach(c => { const d = ds.get(c.dataset.d); if (d) for (const s of JSON.parse(d.json)) traca(c.getContext('2d'), s, c.width / 1000); });
  $$('[data-pr]').forEach(b => b.onclick = () => pintaPremi(b.dataset.pr));
}

/* ---------- Mode per a la persona adulta: mantenir premut 1 segon ---------- */
const gran = $('#gran'); let prem;
toca(gran, { baixa() { clearTimeout(prem); gran.classList.add('prem'); prem = setTimeout(() => { gran.classList.remove('prem'); adult(); }, 1000); }, puja() { clearTimeout(prem); gran.classList.remove('prem'); } });
gran.oncontextmenu = e => e.preventDefault(); gran.onkeydown = e => { if (e.key === 'Enter') adult(); };
function resum() {
  const s = Object.entries(E.sons).map(([id, c]) => ({ id, c, n: c[0] + c[1] + c[2] })).filter(x => x.n).sort((a, b) => b.c[0] / b.n < a.c[0] / a.n ? 1 : -1);
  const costen = Object.entries(E.items).filter(([, i]) => i.r !== 'be').map(([t]) => t);
  return { s, costen, text: [`Zona: ${E.zona + 1}. ${C.ZONES[E.zona].nom}. Dies jugats: ${E.dies.length}. Sessions acabades: ${E.fetes}.`, 'Sons (bé / li ha costat / no li ha sortit):', ...s.map(x => `- ${C.SONS[x.id]}: ${x.c[0]} / ${x.c[1]} / ${x.c[2]}${x.c[3] ? `, saltat o canviat ${x.c[3]} cops` : ''}`), `Lectures que ara costen: ${costen.join(', ') || 'cap'}`, `Últimes sessions: ${Object.values(Mag.local('sessions') || {}).slice(-5).map(x => `${x.dia} (${x.zona}): ` + JSON.parse(x.lectures).map(l => l.r === 'be' ? l.t : `${l.t} [${l.r}${l.canvis ? ', ' + l.canvis.join('/') : ''}]`).join(', ')).join(' | ') || 'cap'}`].join('\n') };
}
function adult() {
  const { s, costen, text } = resum(), op = (l, v) => l.map(([k, t]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${t}</option>`).join('');
  full.hidden = false;
  full.innerHTML = `<div><header><h2>Per a la persona adulta</h2><button class="boto petit" id="tanca">Torna al joc</button></header>
    <section><h3>Ajustos</h3><div class="camps"><label>Zona del mapa<select id="zona">${op(C.ZONES.map((z, i) => [i, `${i + 1}. ${z.que}`]), E.zona)}</select></label><label>Lletra<select id="lletra">${op([['lligada', 'Lligada'], ['impremta', 'Impremta'], ['pal', 'Majúscula']], E.lletra)}</select></label>
      <label>Durada<select id="durada">${op([[2, 'Curta (2 activitats)'], [3, 'Mitjana (3 activitats)'], [4, 'Normal (4 activitats)'], [5, 'Llarga (5 activitats)']], E.activitats)}</select></label><label>Botó «Escolta»<select id="qveu">${op([['cap', 'Sense veu'], ['ipad', "Veu de l'iPad"]], E.veu)}</select></label></div>
      <p class="dos" style="margin-top:12px"><button class="boto clar petit" id="provaveu">Prova la veu</button><button class="boto clar petit" id="noms">Canvia noms i vestits</button><button class="boto clar petit" id="reprova">Repeteix la prova de nivell</button></p><p class="sec" id="avis" role="status"></p></section>
    <section><h3>Sons, del que més costa al que menys</h3>${s.length ? `<p class="clau"><span style="--c:#38a169">Bé</span><span style="--c:#e8a317">Li ha costat</span><span style="--c:#7a8f96">No li ha sortit</span></p>${s.map(x => `<div class="fila"><span>${C.SONS[x.id]}</span><div class="barra">${[0, 1, 2].map(i => `<i style="width:${x.c[i] / x.n * 100}%"></i>`).join('')}</div><span>${x.c[0]} de ${x.n}</span></div>`).join('')}<p class="sec">Amb menys de 5 lectures d'un so, el resultat encara no diu gaire.</p>` : '<p>Encara no hi ha lectures. Apareixeran aquí quan comenceu a jugar.</p>'}</section>
    <section><h3>Lectures que ara costen</h3>${costen.length ? `<div class="mots">${costen.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : '<p>Cap, de moment.</p>'}</section>
    <section><h3>Progrés</h3><p>${E.dies.length} dies jugats, ${E.fetes} sessions acabades i ${E.estrelles} estrelles. La zona següent s'obre amb 16 encerts a les últimes 20 lectures de la zona.</p><p class="sec">${Mag.ple ? 'Atenció: aquest iPad no té espai per desar més progrés.' : 'El progrés es desa en aquest iPad.'}</p>
      <p class="dos" style="margin-top:12px"><button class="boto petit" id="copia">Copia el resum per a Claude</button><button class="boto clar petit" id="zero">Comença de zero</button></p></section>
    <section><h3>Passar el progrés a un altre iPad</h3><p class="sec">Copia el codi en aquest iPad i enganxa'l a l'altre. Les lectures s'ajunten. Els dibuixos no hi van.</p>
      <p class="dos" style="margin:10px 0"><button class="boto clar petit" id="copiacodi">Copia el codi</button></p>
      <textarea id="nou-codi" aria-label="Codi d'un altre iPad" placeholder="Enganxa aquí el codi de l'altre iPad"></textarea>
      <p class="dos" style="margin-top:10px"><button class="boto clar petit" id="recupera">Afegeix aquest progrés</button></p><p class="sec" id="avis2" role="status"></p></section></div>`;
  full.scrollTop = 0;
  let canvi = false; const avis = t => $('#avis').textContent = t;
  $('#tanca').onclick = () => { full.hidden = true; if (canvi || Pantalla === 'mapa') mapa(); };
  $('#zona').onchange = e => { E.zona = +e.target.value; E.oberta = Math.max(E.oberta, E.zona); E.nivell = true; E.zones[C.ZONES[E.zona].id] = []; if (E.sessio) { desaSessio(); E.sessio = null; } canvi = true; Mag.desa(); };
  $('#lletra').onchange = e => { E.lletra = e.target.value; document.body.className = E.lletra === 'lligada' ? '' : E.lletra; Mag.desa(); };
  $('#durada').onchange = e => { E.activitats = +e.target.value; Mag.desa(); };
  $('#qveu').onchange = e => { E.veu = e.target.value; Mag.desa(); avis(digues('La princesa té tres unicorns blaus.') || ''); };
  $('#provaveu').onclick = () => avis(digues('La princesa té tres unicorns blaus.', 'ipad') || 'Si ha sonat bé, tria «Veu de l\'iPad».');
  $('#noms').onclick = () => { full.hidden = true; inici(true); };
  $('#reprova').onclick = () => { full.hidden = true; if (E.sessio) desaSessio(); E.sessio = null; E.noms ? prova() : inici(); };
  $('#copia').onclick = e => { const b = e.currentTarget; copia(text).then(ok => { b.textContent = ok ? 'Copiat: enganxa-ho al xat amb Claude' : 'No s\'ha pogut copiar'; }); };
  $('#copiacodi').onclick = e => { const b = e.currentTarget; copia(codi()).then(ok => { b.textContent = ok ? 'Codi copiat' : 'No s\'ha pogut copiar'; }); };
  $('#recupera').onclick = e => { const b = e.currentTarget, a = t => { $('#avis2').textContent = t; };
    let nou; try { nou = llegeixCodi($('#nou-codi').value); } catch (x) { a('Aquest codi no és vàlid. Torna a copiar-lo sencer.'); return; }
    if (nou.era !== E.era && !b.dataset.segur) { b.dataset.segur = 1; b.textContent = 'Aquest codi substitueix el progrés d\'aquest iPad. Toca per confirmar'; return; }
    const m = nou.era === E.era ? P.fusiona(E, nou) : nou, net = JSON.parse(JSON.stringify(m)); Object.keys(E).forEach(k => { delete E[k]; }); Object.assign(E, net); Mag.desa(); canvi = true; a('Fet. Torna al joc per veure-ho.'); b.textContent = 'Afegeix aquest progrés'; delete b.dataset.segur; };
  $('#zero').onclick = e => { const b = e.currentTarget; if (!b.dataset.segur) { b.dataset.segur = 1; b.textContent = 'Segur? Toca un altre cop i s\'esborra el progrés'; return; } const n = P.nou(); n.era = Math.max(n.era, E.era + 1); for (const k of Object.keys(E)) delete E[k]; Object.assign(E, n); Mag.desa(); full.hidden = true; inici(); };
}

/* ---------- Arrencada ---------- */
{
  const desat = Mag.local('estat'); if (desat && desat.v === 1) E = desat; else E.era = 1;
  mapa();
}
}
