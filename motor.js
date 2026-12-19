/* MOTOR: perfils, mapa de capítols, activitats, dibuix, premis, desat i mode per a la persona adulta. El contingut és a contingut.js. */
// Dins d'una funció i no d'un bloc { }: el Safari de iOS 12 no deixa que les funcions d'un bloc vegin les variables del mateix bloc
(function () {
const C = CONTINGUT, P = PROGRES, D = DIBUIXOS;
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const joc = $('#joc'), full = $('#full');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const dia = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const avui = () => dia(new Date());
let E = null, PF = null, CAMI = C.CAMINS.regne; // estat del perfil actiu, perfil i camí
const nom = k => (E && E.noms && E.noms[k]) || CAMI.pers[k].nom;
const ple = t => t.replace(/\{([abun])\}/g, (_, k) => k === 'n' ? (PF && PF.nom) || '' : nom(k)).replace(/, !/g, '!');
const ESTEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500l3.200 6.900 7.500.9-5.600 5.100 1.500 7.400L12 18.100l-6.600 3.700 1.500-7.400L1.300 9.300l7.500-.9z"/></svg>';
const BASICS = ['directa', 'tancada', 'vocal', 'diftong', 'lletra'];

/* ---------- Desat: tot es queda en aquest iPad (localStorage), separat per perfil ---------- */
const Mag = {
  ple: false,
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  treu(k) { try { localStorage.removeItem(k); } catch (e) { /* res */ } },
  local(k, v) { const q = 'aurores-' + PF.id + '-' + k; return v === undefined ? this.get(q) : this.set(q, v); },
  desa() { if (!E || !PF) return; E.mod = Date.now(); this.ple = !this.local('estat', E); },
  // Registre de les últimes sessions, per al resum
  doc(id, dades) { const s = this.local('sessions') || {}; s[id] = dades; const o = {}; Object.keys(s).sort().slice(-60).forEach(k => { o[k] = s[k]; }); this.local('sessions', o); },
  dibuixos() { const d = this.local('dibuixos') || {}; return Promise.resolve(new Map(Object.keys(d).filter(id => d[id].era === E.era).sort((a, b) => d[b].mod - d[a].mod).map(id => [id, d[id]]))); },
  // Els dibuixos ocupen: se'n guarden els 25 últims i, si no hi caben, es treuen els més vells
  desaDibuix(id, d) {
    const tots = this.local('dibuixos') || {}; tots[id] = Object.assign({}, d, { era: E.era, mod: Date.now(), dia: avui() });
    const ids = Object.keys(tots).sort((a, b) => tots[b].mod - tots[a].mod).slice(0, 25);
    while (ids.length) { const o = {}; ids.forEach(k => { o[k] = tots[k]; }); if (this.local('dibuixos', o)) return; ids.pop(); }
  }
};
// Llista de perfils: només id, nom (l'escriu la persona adulta a l'iPad) i camí
const Perfils = { llista: () => (Mag.get('aurores-perfils') || { llista: [] }).llista, desa: l => Mag.set('aurores-perfils', { llista: l }) };
let Pantalla = '';
document.addEventListener('visibilitychange', () => { if (document.hidden) Mag.desa(); });
// Codi de còpia del progrés d'un perfil (sense dibuixos), per passar-lo a un altre iPad
const codi = () => btoa(unescape(encodeURIComponent(JSON.stringify(E))));
const llegeixCodi = t => { const e = JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s/g, ''))))); if (!e || e.v !== 2 || !e.items) throw new Error('codi'); return e; };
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
function posa(html, pantalla) { Pantalla = pantalla; joc.innerHTML = D.fons(CAMI.mon) + html; document.body.className = E && E.lletra !== 'lligada' ? E.lletra : ''; }
function neva() { const n = document.createElement('div'); n.className = 'neva'; n.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#fff', '#ffcf4a', '#ff9db0', '#8fe3e0'][i % 4]};animation-delay:${Math.random()}s"></i>`).join(''); document.body.append(n); setTimeout(() => n.remove(), 4000); }
const cap = (titol, i, n) => `<header><button class="torna" data-f="mapa" aria-label="Torna al mapa">‹</button><h2>${titol}</h2><div class="flocs" aria-label="${i} de ${n}">${Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'fet' : ''}"></i>`).join('')}</div></header>`;
const mida = t => t.length > 11 ? 'frase' : '';
const espera = ms => new Promise(r => setTimeout(r, ms));
let torn = 0; // cada pantalla nova invalida les esperes de l'anterior
joc.addEventListener('click', e => { if (e.target.closest('[data-f=mapa]')) mapa(); });
// Espera un clic al botó #ok; null si mentrestant s'ha canviat de pantalla
const esperaOk = meu => new Promise(res => { const m = setInterval(() => { if (torn !== meu) { clearInterval(m); res(null); } }, 200); $('#ok').onclick = () => { clearInterval(m); res(true); }; });

/* ---------- Personatges de cada camí ---------- */
const PINTA = { gel: v => D.gel(v), aventurera: v => D.aventurera(v), unicorn: () => D.unicorn(), fada: v => D.fada(v), fadeta: v => D.fada(v || '#7d4fb3', true),
  guineu: () => D.guineu(), conill: () => D.conill(), papallona: () => D.papallona(), cuca: () => D.cuca() };
const VESTIT = { gel: 1, aventurera: 1, fada: 1, fadeta: 1 };
const pers = (k, v) => PINTA[CAMI.pers[k].tipus]((v || (E && E.vestits) || {})[k]);
const retrat = id => { const p = C.CAMINS[id].pers.a; return PINTA[p.tipus](); };

/* ---------- Perfils ---------- */
function perfils() {
  torn++; E = null; PF = null; CAMI = C.CAMINS.regne; full.hidden = true;
  const l = Perfils.llista(); if (!l.length) return perfil(null);
  posa(`<div class="perfils"><h1>Qui juga?</h1><div class="llista-perfils">${l.map(p => { const c = C.CAMINS[p.cami];
    return `<div class="perfil"><button class="tria-perfil" data-perfil="${p.id}"><span class="cara">${retrat(p.cami)}</span><span class="nom llegir">${esc(p.nom || 'Sense nom')}</span><span class="mon">${c.nom}<br>${c.que}</span></button><button class="edita" data-edita="${p.id}">Canvia</button></div>`; }).join('')}</div>
    <button class="boto clar petit" id="nou">Nou perfil</button></div>`, 'perfils');
  $$('[data-perfil]').forEach(b => b.onclick = () => entra(b.dataset.perfil));
  $$('[data-edita]').forEach(b => b.onclick = () => perfil(b.dataset.edita));
  $('#nou').onclick = () => perfil(null);
}
function perfil(id) {
  torn++; const l = Perfils.llista(), vell = l.filter(p => p.id === id)[0], p = vell ? Object.assign({}, vell) : { id: 'p' + Date.now(), nom: '', cami: 'regne' };
  posa(`<div class="inici"><h1>${vell ? 'Canvia el perfil' : 'Perfil nou'}</h1><div class="fitxa-perfil"><label>Nom<input id="pnom" maxlength="14" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(p.nom)}"></label>
    ${vell ? `<p class="sec">${C.CAMINS[p.cami].nom}: ${C.CAMINS[p.cami].que}</p>` : `<b>Quin camí?</b><div class="camins">${Object.keys(C.CAMINS).map(k => { const c = C.CAMINS[k];
      return `<button data-cami="${k}" aria-pressed="${k === p.cami}"><span class="cara">${retrat(k)}</span><b>${c.nom}</b><span>${c.que}</span></button>`; }).join('')}</div>`}
    <p class="dos"><button class="boto" id="desa">Desa</button>${l.length ? '<button class="boto clar" id="enrere">Enrere</button>' : ''}${vell ? '<button class="boto clar petit" id="esborra">Esborra el perfil</button>' : ''}</p><p class="sec" id="avis" role="status"></p></div></div>`, 'perfil');
  $$('[data-cami]').forEach(b => b.onclick = () => { p.cami = b.dataset.cami; $$('[data-cami]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#desa').onclick = () => { p.nom = $('#pnom').value.trim(); if (!p.nom) { $('#avis').textContent = 'Escriu-hi un nom.'; return; }
    Perfils.desa(vell ? l.map(x => x.id === p.id ? p : x) : l.concat([p])); perfils(); };
  if ($('#enrere')) $('#enrere').onclick = perfils;
  if ($('#esborra')) $('#esborra').onclick = e => { const b = e.currentTarget; if (!b.dataset.segur) { b.dataset.segur = 1; b.textContent = 'Segur? S\'esborra tot el que ha fet. Toca un altre cop'; return; }
    ['estat', 'sessions', 'dibuixos'].forEach(k => Mag.treu('aurores-' + p.id + '-' + k)); Perfils.desa(l.filter(x => x.id !== p.id)); perfils(); };
}
function entra(id) {
  PF = Perfils.llista().filter(p => p.id === id)[0]; if (!PF) return perfils();
  CAMI = C.CAMINS[PF.cami]; const d = Mag.local('estat');
  E = d && d.v === 2 && d.cami === PF.cami ? d : P.nou(PF.cami);
  const N = CAMI.caps.length; E.obert = Math.min(E.obert, N - 1); E.cap = Math.min(E.cap, E.obert); if (E.cur && !CAMI.caps[E.cur.cap]) E.cur = null;
  mapa();
}

/* ---------- Noms dels personatges ---------- */
const COLORS = ['#c2255c', '#e8a317', '#1b7f86', '#6b4fa3', '#3c8d40'];
function inici(tornar) {
  torn++; const v = Object.assign({}, E.vestits), ks = ['a', 'b', 'u'];
  posa(`<div class="inici"><h1>${CAMI.nom}</h1><p>${esc(CAMI.intro)}</p>
    <div class="tria">${ks.map(k => { const q = CAMI.pers[k]; return `<div><div data-pers="${k}">${pers(k, v)}</div><input id="nom-${k}" maxlength="14" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Nom: ${q.que}" placeholder="${q.nom}" value="${esc((E.noms || {})[k] || '')}">
      ${VESTIT[q.tipus] ? `<div class="mostres">${COLORS.map(c => `<button data-c="${c}" data-k="${k}" aria-pressed="${v[k] === c}" aria-label="Color del vestit" style="background:${c}"></button>`).join('')}</div>` : ''}</div>`; }).join('')}</div>
    <button class="boto" id="comenca">${tornar ? 'Desa' : 'Comencem!'}</button></div>`, 'inici');
  $$('[data-c]').forEach(b => b.onclick = () => { v[b.dataset.k] = b.dataset.c; $$(`[data-k=${b.dataset.k}]`).forEach(x => x.setAttribute('aria-pressed', x === b)); $(`[data-pers=${b.dataset.k}]`).innerHTML = pers(b.dataset.k, v); });
  $('#comenca').onclick = () => { E.noms = {}; ks.forEach(k => { E.noms[k] = $('#nom-' + k).value.trim() || CAMI.pers[k].nom; }); E.vestits = v; Mag.desa(); mapa(); };
}

/* ---------- Lectura en veu alta, validada per l'adult ---------- */
// Mostra un text i espera la valoració. Retorna {r, canvis, mots} o null si s'ha sortit.
function lectura({ titol, i, n, text, item, dalt = '' }) {
  const meu = ++torn, frase = text.indexOf(' ') >= 0, sons = item && !frase ? item.sons.filter(s => BASICS.indexOf(s) < 0) : [];
  posa(`<div class="act">${cap(titol, i, n)}<div class="centre">${dalt}<div class="carta llegir entra ${frase ? 'frase' : mida(text)}" id="carta">${frase ? text.split(' ').map(w => `<span class="toc">${esc(w)}</span>`).join(' ') : esc(text)}</div>
    <div class="ajuda">${item && item.sil && item.sil.length > 1 ? '<button class="boto clar petit" id="parts">A trossets</button>' : ''}${E.veu !== 'cap' ? '<button class="boto clar petit" id="veu">Escolta</button>' : ''}</div></div>
    <div class="adult"><div class="sons">${frase ? 'Toca a la frase les paraules que li han costat' : sons.length ? `Ha saltat o canviat un so? ${sons.map(s => `<button data-so="${s}" aria-pressed="false">${s.indexOf('r-') === 0 ? { 'r-suau': 'r suau', 'r-forta': 'r forta', 'r-tanca': 'r final de síl·laba' }[s] : s}</button>`).join('')}` : ''}</div>
      <div class="nota"><button data-r="be">Bé</button><button data-r="cost">Li ha costat</button><button data-r="no">No li ha sortit</button></div></div></div>`, 'lectura');
  if ($('#parts')) $('#parts').onclick = () => { $('#carta').innerHTML = item.sil.map(s => `<span>${esc(s)}</span>`).join('<span style="opacity:.35"> - </span>'); $('#carta').classList.add('frase'); };
  if ($('#veu')) $('#veu').onclick = () => digues(text);
  $$('.toc').forEach(s => s.onclick = () => s.classList.toggle('marcat'));
  $$('[data-so]').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
  return new Promise(res => {
    const mira = setInterval(() => { if (torn !== meu) { clearInterval(mira); res(null); } }, 200);
    $$('[data-r]').forEach(b => b.onclick = () => { clearInterval(mira); const mots = $$('.toc.marcat').map(s => s.textContent);
      res({ r: b.dataset.r, mots, canvis: frase ? C.sonsFrase(mots.join(' ')) : $$('[data-so][aria-pressed=true]').map(x => x.dataset.so) }); });
  });
}
// Apunta el resultat. clau = l'ítem on es desa (null: només compta per a la sessió i l'estrella)
function apunta(act, t, v, clau) {
  const r = v.r === 'be' && v.canvis && v.canvis.length ? 'cost' : v.r, k = clau === undefined ? t : clau;
  if (k) P.registra(E, k, r, v.canvis || [], avui()); else E.estrelles++;
  if (E.cur) { const l = { t, r, act }; if (v.canvis && v.canvis.length) l.canvis = v.canvis; if (v.mots && v.mots.length) l.mots = v.mots; E.cur.lect.push(l); }
  if (E.dies.indexOf(avui()) < 0) E.dies.push(avui());
  Mag.desa();
}

/* ---------- Mapa de capítols ---------- */
function mapa() {
  torn++; full.hidden = true; if (!E) return perfils(); if (!E.noms) return inici();
  const caps = CAMI.caps, N = caps.length, cols = innerWidth > innerHeight * 1.05 ? 5 : 4, files = Math.ceil(N / cols);
  const pos = caps.map((_, i) => { const f = Math.floor(i / cols), c = f % 2 ? cols - 1 - i % cols : i % cols; return [((c + .5) / cols * 100).toFixed(1), ((f + .5) / files * 100).toFixed(1)]; });
  const k = E.cap, cp = caps[k], seguir = !!(E.cur && E.cur.cap === k);
  const dies = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return dia(d); });
  posa(`<div class="mapa"><header><button class="boto clar petit" id="qui">‹ ${esc(PF.nom || 'Perfils')}</button><h1>${CAMI.nom}</h1><span class="marca">${ESTEL}${E.estrelles}</span><button class="boto clar petit" id="album">La meva col·lecció</button></header>
    <div class="cami"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pos.map(p => p.join(',')).join(' ')}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="2 14" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
    ${caps.map((c, i) => { const tancat = i > E.obert, fet = E.acabats.indexOf(i) >= 0;
      return `<button class="lloc${i === k ? ' ara' : ''}${tancat ? ' boira' : ''}${fet ? ' fet' : ''}" data-cap="${i}" style="left:${pos[i][0]}%;top:${pos[i][1]}%" aria-label="Capítol ${i + 1}${tancat ? ', encara tancat' : ''}"><i>${fet ? ESTEL : i + 1}${tancat ? D.nuvol : ''}</i></button>`; }).join('')}</div>
    <div class="peu"><div class="pers">${pers('a')}<span class="llegir">${esc(nom('a'))}</span></div>
      <div class="accio"><div class="rotul"><b>Capítol ${k + 1}</b><span class="llegir">${esc(cp.titol)}</span></div><div class="calen" aria-label="Dies que has jugat aquesta setmana">${dies.map(d => `<span style="fill:${E.dies.indexOf(d) >= 0 ? '#e8a317' : '#b9dadd'}">${ESTEL}</span>`).join('')}</div>
        <button class="boto" id="juga">${seguir ? 'Continua el capítol' : E.acabats.indexOf(k) >= 0 ? 'Torna-hi a jugar' : 'Comença el capítol'}</button></div>
      <div class="uni">${pers('u')}<span class="llegir">${esc(nom('u'))}</span></div><div class="pers">${pers('b')}<span class="llegir">${esc(nom('b'))}</span></div></div></div>`, 'mapa');
  $$('[data-cap]').forEach(b => b.onclick = () => { const i = +b.dataset.cap;
    if (i > E.obert) { b.classList.remove('sacseja'); void b.offsetWidth; b.classList.add('sacseja'); return; }
    E.cap = i; Mag.desa(); mapa(); });
  $('#juga').onclick = () => seguir ? continua() : comenca();
  $('#album').onclick = album; $('#qui').onclick = perfils;
}
addEventListener('resize', () => { if (Pantalla === 'mapa') mapa(); });

/* ---------- Capítol: escena, frase clau, parades amb pauses, repàs i premi ---------- */
function desaSessio() { const c = E.cur; if (c && c.lect.length) Mag.doc(c.id, { dia: c.dia, era: E.era, cap: c.cap + 1, lectures: JSON.stringify(c.lect) }); }
function comenca() {
  if (E.cur) desaSessio();
  E.cur = { cap: E.cap, id: 'c' + Date.now(), dia: avui(), fase: 'escena', p: 0, l: null, i: 0, lect: [], torna: [] }; Mag.desa();
  continua();
}
async function continua() {
  const c = E.cur, cp = CAMI.caps[c.cap];
  if (c.fase === 'escena') { if (!await escena(cp)) return; c.fase = 'clau'; Mag.desa(); }
  if (c.fase === 'clau') { const t = ple(cp.clau), v = await lectura({ titol: 'Llegeix-ho per començar!', i: 0, n: 0, text: t, item: C.ITEMS[t], dalt: `<div class="petit-pers">${pers('u')}</div>` });
    if (!v) return; apunta('clau', t, v); c.fase = 'parades'; Mag.desa(); }
  while (c.fase === 'parades') {
    if (c.p >= cp.parades.length) { c.fase = 'repas'; c.l = null; break; }
    if (!c.l && c.p > 0 && !await pausa(cp, c.p)) return;
    if (!await parada(cp)) return;
  }
  if (c.fase === 'repas') {
    if (!c.l) { c.l = c.torna.filter(t => C.ITEMS[t]).slice(0, 6); c.i = 0; Mag.desa(); }
    while (c.i < c.l.length) { const t = c.l[c.i], v = await lectura({ titol: 'Un altre cop, que ja la tens!', i: c.i, n: c.l.length, text: t, item: C.ITEMS[t] }); if (!v) return; apunta('repetida', t, v); c.i++; Mag.desa(); }
    c.fase = 'fi';
  }
  if (c.fase === 'fi') final(cp);
}
function escena(cp) {
  const meu = ++torn; let k = 0;
  posa(`<div class="act escena">${cap(`Capítol ${E.cur.cap + 1}: ${esc(cp.titol)}`, 0, 0)}<div class="escenari">${['a', 'u', 'b'].map(q => `<div class="qui" data-q="${q}">${pers(q)}</div>`).join('')}</div>
    <div class="baf"><div class="bafarada" id="baf"></div><button class="boto" id="ok">Continua</button></div></div>`, 'escena');
  const mostra = () => { const [q, t] = cp.escena[k]; $('#baf').innerHTML = `<b>${esc(nom(q))}</b><span class="llegir">${esc(ple(t))}</span>`; $$('.qui').forEach(x => x.classList.toggle('parla', x.dataset.q === q)); };
  mostra();
  return new Promise(res => { const m = setInterval(() => { if (torn !== meu) { clearInterval(m); res(null); } }, 200);
    $('#ok').onclick = () => { k++; if (k < cp.escena.length) return mostra(); clearInterval(m); res(true); }; });
}
function pausa(cp, p) {
  const meu = ++torn, [q, t] = C.ANIMS[(E.cur.cap + p) % C.ANIMS.length], seg = ACT[cp.parades[p][0]];
  posa(`<div class="festa pausa"><div class="ruta">${cp.parades.map((x, i) => `<span class="${i < p ? 'fet' : i === p ? 'ara' : ''}">${ACT[x[0]].icona}</span>`).join('')}</div>
    <div class="parla"><div class="qui">${pers(q)}</div><div class="bafarada"><b>${esc(nom(q))}</b><span class="llegir">${esc(ple(t).replace('{k}', p))}</span></div></div>
    <p style="font-size:22px">Ara: ${seg.nom}</p><div class="dos" style="justify-content:center"><button class="boto" id="ok">Continuem!</button><button class="boto clar" data-f="mapa">Prou per avui</button></div></div>`, 'pausa');
  return esperaOk(meu);
}
// Una parada: tria els ítems (es desen, per poder reprendre-la) i els fa un per un
async function parada(cp) {
  const c = E.cur, tipus = cp.parades[c.p][0], A = ACT[tipus];
  if (!c.l) { c.l = A.tria(cp, cp.parades[c.p][1]); c.i = 0; Mag.desa(); }
  while (c.i < c.l.length) {
    const t = c.l[c.i], v = await A.fes(t, c.i, c.l.length, cp);
    if (!v) return false;
    if (v !== true) { apunta(tipus, t, v, A.clau ? A.clau(t) : t); if (A.torna && (v.r !== 'be' || (v.canvis || []).length) && c.torna.indexOf(t) < 0) c.torna.push(t); }
    c.i++; Mag.desa();
  }
  c.p++; c.l = null; c.i = 0; desaSessio(); Mag.desa(); return true;
}
async function final(cp) {
  const k = E.cur.cap, abans = E.obert; desaSessio(); const premi = P.acaba(E, k); Mag.desa();
  const tot = E.acabats.length === CAMI.caps.length;
  await new Promise(r => festa(ple(cp.final), tot ? 'Has acabat tot el camí!' : E.obert > abans ? `S'ha obert el capítol ${E.obert + 1}.` : 'Capítol acabat!', premi ? 'El premi!' : 'Cap al mapa', r));
  if (premi) cofre(premi); else mapa();
}
function festa(t, p, boto, fet) {
  const meu = ++torn; posa(`<div class="festa"><div class="duet"><div>${pers('a')}</div><div>${pers('u')}</div><div>${pers('b')}</div></div><h1>${esc(t)}</h1><p style="font-size:22px">${esc(p)}</p><button class="boto" id="ok">${boto}</button></div>`, 'festa'); neva();
  $('#ok').onclick = () => { if (torn === meu) fet(); };
}

/* ---------- Activitats ---------- */
const ambImatge = i => !!(i && i.img && i.tipus === 'mot');
const abansDe = cp => CAMI.caps.slice(0, CAMI.caps.indexOf(cp)).reduce((a, x) => a.concat(x.items), []);
const de = (l, val) => l.filter(t => C.ITEMS[t] && val(C.ITEMS[t]));
const triaDe = (cp, n, val) => P.tria(E, de(cp.items, val), de(abansDe(cp), val), n, avui());
const sola = t => `<div class="imatge sol" data-img="${esc(C.ITEMS[t].img)}">${D.imatge(C.ITEMS[t].img)}</div>`;
const confosa = (a, b) => C.CONFONEN.some(p => p.indexOf(a) >= 0 && p.indexOf(b) >= 0);
const semblanca = (a, b) => (a[0] === b[0] ? 3 : 0) + (C.ITEMS[a].sil.length === C.ITEMS[b].sil.length ? 2 : 0) - Math.abs(a.length - b.length) + Math.random();
function distractors(t, n, pool) {
  const it = C.ITEMS[t], ok = x => x !== t && ambImatge(C.ITEMS[x]) && C.ITEMS[x].img !== it.img && !confosa(x, t);
  let l = [...new Set(pool)].filter(ok); if (l.length < n + 2) l = l.concat(C.MOTS.filter(x => ok(x) && l.indexOf(x) < 0));
  l.sort((a, b) => semblanca(t, b) - semblanca(t, a));
  const out = []; for (const x of l) if (out.length < n && !out.some(y => confosa(x, y) || C.ITEMS[y].img === C.ITEMS[x].img)) out.push(x);
  return out;
}
const unic = l => l.filter((x, k) => l.indexOf(x) === k);

// Pregunta que es corregeix sola: el primer intent és el que compta
function pregunta({ titol, i, n, dalt, ops, classe }) {
  const meu = ++torn; let primer = true;
  posa(`<div class="act">${cap(titol, i, n)}<div class="centre">${dalt}<div class="imatges">${P.barreja(ops).map(o => `<button class="${classe}" data-ok="${o.ok ? 1 : ''}">${classe === 'imatge' ? D.imatge(o.t) : esc(o.t)}</button>`).join('')}</div></div><div></div></div>`, 'pregunta');
  return new Promise(res => {
    const mira = setInterval(() => { if (torn !== meu) { clearInterval(mira); res(null); } }, 200); let fet = false;
    $$('[data-ok]').forEach(b => b.onclick = async () => { if (fet) return;
      if (!b.dataset.ok) { primer = false; b.classList.add('fora'); b.disabled = true; const c = $('.carta') || $('.imatge.sol'); if (c) { c.classList.remove('entra', 'sacseja'); void c.offsetWidth; c.classList.add('sacseja'); } return; }
      fet = true; b.classList.add('be'); await espera(900); clearInterval(mira); res(torn === meu ? { r: primer ? 'be' : 'cost', canvis: [] } : null); });
  });
}

/* Cada activitat: nom i icona (per a la ruta), tria (els ítems de la parada), fes (un ítem: torna {r, canvis}, true si ja s'ha apuntat sola, o null si s'ha sortit),
   clau (on es desa el resultat; null = enlloc) i torna (si el que costa es torna a llegir al final del capítol). */
const ACT = {
  cartes: { nom: 'Les cartes del bagul', icona: '🃏', torna: true,
    tria: (cp, n) => triaDe(cp, n, () => true),
    fes: (t, i, n) => lectura({ titol: CAMI.id === 'voc' ? 'Les cartes màgiques' : 'Les cartes del bagul', i, n, text: t, item: C.ITEMS[t] }) },
  imatge: { nom: 'Quina imatge és?', icona: '🖼️', torna: true,
    tria: (cp, n) => triaDe(cp, n, i => !!i.q || ambImatge(i)),
    fes: (t, i, n, cp) => { const it = C.ITEMS[t];
      return pregunta({ titol: it.q || 'Quina imatge és?', i, n, dalt: `<div class="carta llegir entra ${it.q ? 'frase' : mida(t)}">${esc(t)}</div>`, classe: 'imatge',
        ops: it.q ? it.r.map((x, k) => ({ t: x, ok: !k })) : [{ t: it.img, ok: true }].concat(distractors(t, 2, cp.items.concat(abansDe(cp))).map(x => ({ t: C.ITEMS[x].img }))) }); } },
  paraula: { nom: 'Quina paraula és?', icona: '🔤', torna: true,
    tria: (cp, n) => triaDe(cp, n, ambImatge),
    fes: (t, i, n, cp) => { const par = C.PARELLS.filter(x => x[0] === t)[0], altres = (par ? [par[1]] : []).concat(distractors(t, par ? 1 : 2, cp.items.concat(abansDe(cp))));
      return pregunta({ titol: 'Quina paraula és?', i, n, dalt: sola(t), classe: 'opcio llegir', ops: [{ t, ok: true }].concat(altres.map(x => ({ t: x }))) }); } },
  sillabes: { nom: 'Síl·labes màgiques', icona: '🧩',
    tria: (cp, n) => triaDe(cp, n, i => ambImatge(i) && i.sil.length > 1),
    fes: (t, i, n, cp) => sillabes(t, i, n, cp) },
  silinicial: { nom: 'Per quina síl·laba comença?', icona: '🔡', clau: t => C.norm(C.ITEMS[t].sil[0]),
    tria: (cp, n) => P.tria(E, C.MOTS.filter(t => cp.sils.indexOf(C.norm(C.ITEMS[t].sil[0])) >= 0), [], n, avui()),
    fes: (t, i, n, cp) => { const s = C.norm(C.ITEMS[t].sil[0]), germana = P.barreja(cp.sils.filter(x => x !== s && x[0] === s[0])).slice(0, 1);
      const altres = germana.concat(P.barreja(cp.sils.filter(x => x !== s && germana.indexOf(x) < 0)).slice(0, 2 - germana.length));
      return pregunta({ titol: 'Per quina síl·laba comença?', i, n, dalt: sola(t), classe: 'opcio llegir', ops: [{ t: s, ok: true }].concat(altres.map(x => ({ t: x }))) }); } },
  compta: { nom: 'Picem de mans', icona: '👏', clau: () => null,
    tria: (cp, n) => P.tria(E, C.MOTS.filter(t => C.ITEMS[t].sil.length <= 3), [], n, avui()),
    fes: (t, i, n) => { const k = C.ITEMS[t].sil.length;
      return pregunta({ titol: 'Quants cops piquem de mans?', i, n, dalt: sola(t), classe: 'opcio punts', ops: [1, 2, 3].map(x => ({ t: '●'.repeat(x), ok: x === k })) }); } },
  igual: { nom: 'Troba la igual', icona: '👀',
    tria: (cp, n) => triaDe(cp, n, i => i.t.length <= 2),
    fes: (t, i, n, cp) => { const altres = unic(P.barreja(C.confusa(t).concat(cp.items.filter(x => x.length === t.length)))).filter(x => x !== t).slice(0, 2);
      return pregunta({ titol: 'Troba la igual', i, n, dalt: `<div class="carta llegir entra">${esc(t)}</div>`, classe: 'opcio llegir', ops: [{ t, ok: true }].concat(altres.map(x => ({ t: x }))) }); } },
  inicial: { nom: 'Per quina lletra comença?', icona: '🔠', clau: t => C.norm(t)[0],
    tria: (cp, n) => P.tria(E, cp.inicials.reduce((a, l) => a.concat(C.INICIAL[l] || []), []), [], n, avui()),
    fes: (t, i, n, cp) => { const l = C.norm(t)[0], altres = P.barreja(cp.opcions.filter(x => x !== l)).slice(0, 2);
      return pregunta({ titol: 'Per quina lletra comença?', i, n, dalt: sola(t), classe: 'opcio llegir', ops: [{ t: l, ok: true }].concat(altres.map(x => ({ t: x }))) }); } },
  dibuixa: { nom: 'Llegeix i dibuixa', icona: '🖍️',
    tria: cp => [String(Math.floor(Math.random() * cp.dibuixa.length))],
    fes: (t, i, n, cp) => dibuixa(cp.dibuixa[+t]) },
  conte: { nom: 'Un conte', icona: '📖',
    tria: cp => [cp.conte || C.CONTES[0].id],
    fes: t => conte(t) }
};
function sillabes(t, i, n, cp) {
  const meu = ++torn, it = C.ITEMS[t], nd = CAMI.id === 'regne' || CAMI.caps.indexOf(cp) >= 6 ? 2 : 1;
  const font = cp.sils || cp.items.concat(abansDe(cp)).reduce((a, x) => a.concat(C.ITEMS[x] && C.ITEMS[x].sil && C.ITEMS[x].sil.length > 1 ? C.ITEMS[x].sil : []), []);
  const extra = P.barreja(unic(font).filter(s => it.sil.indexOf(s) < 0 && s.indexOf('·') < 0)).slice(0, nd);
  const fitxes = P.barreja(it.sil.concat(extra)), pos = []; let primer = true, fet = false;
  posa(`<div class="act">${cap('Síl·labes màgiques', i, n)}<div class="centre">${sola(t)}<div class="forat" id="forat"></div><div class="forat">${fitxes.map((s, k) => `<button class="fitxa llegir" data-s="${k}">${esc(s)}</button>`).join('')}</div></div><div></div></div>`, 'sillabes');
  const pinta = () => { $('#forat').innerHTML = it.sil.map((_, k) => `<span class="llegir ${pos[k] !== undefined ? 'ple' : ''}" data-h="${k}">${pos[k] !== undefined ? esc(fitxes[pos[k]]) : ''}</span>`).join(''); $$('[data-s]').forEach(b => b.classList.toggle('usada', pos.indexOf(+b.dataset.s) >= 0)); };
  pinta();
  return new Promise(res => {
    const mira = setInterval(() => { if (torn !== meu) { clearInterval(mira); res(null); } }, 200);
    $('#forat').onclick = e => { const h = e.target.closest('[data-h]'); if (h && !fet && pos[+h.dataset.h] !== undefined) { pos.splice(+h.dataset.h, 1); pinta(); } };
    $$('[data-s]').forEach(b => b.onclick = async () => {
      if (fet || pos.length >= it.sil.length) return; pos.push(+b.dataset.s); pinta();
      if (pos.length < it.sil.length) return;
      if (pos.map(k => fitxes[k]).join('') === t) { fet = true; $('#forat').innerHTML = `<div class="carta llegir entra" style="font-size:max(40px,min(7vw,76px))">${esc(t)}</div>`; await espera(1700); clearInterval(mira); res(torn === meu ? { r: primer ? 'be' : 'cost', canvis: [] } : null); }
      else { primer = false; fet = true; $('#forat').classList.add('sacseja'); await espera(700); if (torn !== meu) return; fet = false; pos.length = 0; $('#forat').classList.remove('sacseja'); pinta(); }
    });
  });
}
// Dibuix: al camí de lectura, una frase per llegir i dibuixar (i tornar-la a llegir); a les petites, un dibuix per copiar amb la paraula
async function dibuixa(d) {
  const meu = ++torn, petit = Array.isArray(d), text = petit ? d[0] : d;
  posa(`<div class="act">${cap(petit ? 'Dibuixa-ho!' : 'Llegeix i dibuixa', 0, 1)}<div class="estudi">${petit ? `<div class="model"><span class="emoji">${D.imatge(d[1])}</span>${CAMI.id === 'sil' ? `<span class="llegir">${esc(text)}</span>` : ''}</div>` : `<div class="carta breu llegir">${esc(text)}</div>`}<div id="pintor"></div></div><div class="adult"><button class="boto petit" id="fet">Ja està!</button></div></div>`, 'dibuix');
  const p = pintor($('#pintor'), { w: 1000, h: 700 });
  const ok = await new Promise(res => { const m = setInterval(() => { if (torn !== meu) { clearInterval(m); res(false); } }, 200); $('#fet').onclick = () => { clearInterval(m); res(true); }; });
  if (p.tracos.length) Mag.desaDibuix('d' + Date.now(), { tipus: 'dibuix', text, json: JSON.stringify(p.tracos) });
  p.tanca(); if (!ok) return null;
  if (petit) { apunta('dibuixa', text, { r: 'be', canvis: [] }, null); return true; }
  const v = await lectura({ titol: 'Torna-la a llegir: hi és tot?', i: 1, n: 1, text }); if (!v) return null;
  apunta('dibuixa', text, v); return true;
}
async function conte(id) {
  const c = C.CONTES.filter(x => x.id === id)[0] || C.CONTES[0], n = c.pagines.length + c.preguntes.length; let i = 0;
  for (const pg of c.pagines) { const v = await lectura({ titol: c.titol, i: i++, n, text: ple(pg) }); if (!v) return null; apunta('conte', ple(pg), v); }
  for (const q of c.preguntes) { const v = await pregunta({ titol: c.titol, i: i++, n, dalt: `<div class="carta breu llegir">${esc(ple(q.q))}</div>`, classe: 'opcio conte llegir', ops: q.r.map((x, k) => ({ t: ple(x), ok: !k })) }); if (!v) return null; apunta('comprensió', ple(q.q), v, null); }
  E.contes[c.id] = (E.contes[c.id] || 0) + 1; Mag.desa(); return true;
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
function cofre(p) {
  torn++;
  posa(`<div class="festa"><h1>Has guanyat un premi!</h1><p style="font-size:22px">Toca el cofre</p><button class="cof" id="cof" aria-label="Obre el cofre">${D.cofre(false)}</button></div>`, 'cofre');
  $('#cof').onclick = async () => { const meu = torn; $('#cof').onclick = null; $('#cof').innerHTML = D.cofre(true); neva(); await espera(900); if (torn !== meu) return;
    posa(`<div class="festa"><h1>${p.tipus === 'unicorn' ? 'Has rescatat un unicorn!' : p.tipus === 'peça' ? 'Una peça nova per al castell!' : 'Un dibuix nou per pintar!'}</h1><div class="premi">${D.premi(p.id)}</div><div class="carta breu llegir">${esc(p.nom)}</div><div class="dos" style="justify-content:center"><button class="boto" id="pin">A pintar!</button><button class="boto clar" data-f="mapa">Més tard</button></div></div>`, 'cofre');
    $('#pin').onclick = () => pintaPremi(p.id); };
}
async function pintaPremi(id) {
  const meu = ++torn, p = CAMI.premis.filter(x => x.id === id)[0], d = (await Mag.dibuixos()).get(id); if (torn !== meu) return;
  posa(`<div class="act">${cap(esc(p.nom), 0, 0)}<div class="estudi" style="grid-template-rows:1fr"><div id="pintor"></div></div><div class="adult"><button class="boto petit" id="fet">Ja està!</button></div></div>`, 'pinta');
  const q = pintor($('#pintor'), { w: 1000, h: 1000, fons: D.premi(id), tracos: d ? JSON.parse(d.json) : [] });
  const desa = () => { q.tanca(); if (q.tracos.length) Mag.desaDibuix(id, { tipus: 'premi', text: p.nom, json: JSON.stringify(q.tracos) }); };
  const m = setInterval(() => { if (torn !== meu) { clearInterval(m); desa(); } }, 200);
  $('#fet').onclick = () => { clearInterval(m); desa(); album(); };
}
async function album() {
  const meu = ++torn, ds = await Mag.dibuixos(); if (torn !== meu) return;
  const lliures = [...ds].filter(x => x[1].tipus === 'dibuix');
  posa(`<div class="act">${cap('La meva col·lecció', 0, 0)}<div class="llista"><div class="album">${CAMI.premis.map(p => E.premis.indexOf(p.id) >= 0 ? `<button data-pr="${p.id}"><span class="mini">${D.premi(p.id)}<canvas data-d="${p.id}" width="300" height="300"></canvas></span><span class="llegir">${esc(p.nom)}</span></button>` : '<div class="buit">?</div>').join('')}</div>
    ${lliures.length ? `<h2 style="color:#fff;background:var(--nit);border-radius:18px;padding:8px 18px;margin:20px 0 12px">Els meus dibuixos</h2><div class="album">${lliures.map(([id, d]) => `<button data-v="${esc(id)}"><span class="mini ample"><canvas data-d="${esc(id)}" width="400" height="280"></canvas></span><span class="llegir" style="font-size:17px">${esc(d.text)}</span></button>`).join('')}</div>` : ''}</div><div></div></div>`, 'album');
  $$('canvas[data-d]').forEach(c => { const d = ds.get(c.dataset.d); if (d) for (const s of JSON.parse(d.json)) traca(c.getContext('2d'), s, c.width / 1000); });
  $$('[data-pr]').forEach(b => b.onclick = () => pintaPremi(b.dataset.pr));
}

/* ---------- Mode per a la persona adulta: mantenir premut 1 segon ---------- */
const gran = $('#gran'); let prem;
toca(gran, { baixa() { clearTimeout(prem); gran.classList.add('prem'); prem = setTimeout(() => { gran.classList.remove('prem'); adult(); }, 1000); }, puja() { clearTimeout(prem); gran.classList.remove('prem'); } });
gran.oncontextmenu = e => e.preventDefault(); gran.onkeydown = e => { if (e.key === 'Enter') adult(); };
function resum() {
  const s = Object.keys(E.sons).map(id => { const c = E.sons[id]; return { id, c, n: c[0] + c[1] + c[2] }; }).filter(x => x.n).sort((a, b) => b.c[0] / b.n < a.c[0] / a.n ? 1 : -1);
  const costen = Object.keys(E.items).filter(t => E.items[t].r !== 'be'), N = CAMI.caps.length;
  const ses = Object.keys(Mag.local('sessions') || {}).sort().slice(-5).map(k => (Mag.local('sessions') || {})[k]);
  return { s, costen, text: [`Camí: ${CAMI.nom} (${CAMI.que}). Capítol ${E.cap + 1} de ${N}, obert fins al ${E.obert + 1}, ${E.acabats.length} acabats. Dies jugats: ${E.dies.length}.`,
    'Sons (bé / li ha costat / no li ha sortit):', ...s.map(x => `- ${C.SONS[x.id]}: ${x.c[0]} / ${x.c[1]} / ${x.c[2]}${x.c[3] ? `, saltat o canviat ${x.c[3]} cops` : ''}`),
    `Lectures que ara costen: ${costen.join(', ') || 'cap'}`,
    `Últimes sessions: ${ses.map(x => `${x.dia} (cap. ${x.cap || x.zona}): ` + JSON.parse(x.lectures).map(l => l.r === 'be' ? l.t : `${l.t} [${l.r}${l.canvis ? ', ' + l.canvis.join('/') : ''}]`).join(', ')).join(' | ') || 'cap'}`].join('\n') };
}
function adult() {
  if (!E) return; // a la pantalla de perfils no hi ha res a ajustar
  const { s, costen, text } = resum(), op = (l, v) => l.map(([k, t]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${t}</option>`).join(''), N = CAMI.caps.length;
  full.hidden = false;
  full.innerHTML = `<div><header><h2>Per a la persona adulta · ${esc(PF.nom || '')}</h2><button class="boto petit" id="tanca">Torna al joc</button></header>
    <section><h3>Ajustos</h3><div class="camps"><label>Capítols oberts<select id="obert">${op(CAMI.caps.map((c, i) => [i, `Fins al ${i + 1}: ${c.titol}`]), E.obert)}</select></label><label>Lletra<select id="lletra">${op([['lligada', 'Lligada'], ['impremta', 'Impremta'], ['pal', 'Majúscula']], E.lletra)}</select></label>
      <label>Botó «Escolta»<select id="qveu">${op([['cap', 'Sense veu'], ['ipad', "Veu de l'iPad"]], E.veu)}</select></label></div>
      <p class="dos" style="margin-top:12px"><button class="boto clar petit" id="provaveu">Prova la veu</button><button class="boto clar petit" id="noms">Canvia noms i vestits</button><button class="boto clar petit" id="canvia">Canvia de perfil</button></p><p class="sec" id="avis" role="status"></p></section>
    <section><h3>Sons, del que més costa al que menys</h3>${s.length ? `<p class="clau"><span style="--c:#38a169">Bé</span><span style="--c:#e8a317">Li ha costat</span><span style="--c:#7a8f96">No li ha sortit</span></p>${s.map(x => `<div class="fila"><span>${C.SONS[x.id]}</span><div class="barra">${[0, 1, 2].map(i => `<i style="width:${x.c[i] / x.n * 100}%"></i>`).join('')}</div><span>${x.c[0]} de ${x.n}</span></div>`).join('')}<p class="sec">Amb menys de 5 lectures d'un so, el resultat encara no diu gaire.</p>` : '<p>Encara no hi ha lectures. Apareixeran aquí quan comenceu a jugar.</p>'}</section>
    <section><h3>Lectures que ara costen</h3>${costen.length ? `<div class="mots">${costen.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : '<p>Cap, de moment.</p>'}</section>
    <section><h3>Progrés</h3><p>${E.acabats.length} capítols acabats de ${N}, ${E.dies.length} dies jugats i ${E.estrelles} estrelles. Cada capítol acabat obre el següent i dona un premi per pintar. El que costa torna al final del capítol i als capítols següents.</p><p class="sec">${Mag.ple ? 'Atenció: aquest iPad no té espai per desar més progrés.' : 'El progrés es desa en aquest iPad.'}</p>
      <p class="dos" style="margin-top:12px"><button class="boto petit" id="copia">Copia el resum per a Claude</button><button class="boto clar petit" id="zero">Comença de zero</button></p></section>
    <section><h3>Passar el progrés a un altre iPad</h3><p class="sec">Copia el codi en aquest iPad i enganxa'l al mateix perfil de l'altre. Les lectures s'ajunten. Els dibuixos no hi van.</p>
      <p class="dos" style="margin:10px 0"><button class="boto clar petit" id="copiacodi">Copia el codi</button></p>
      <textarea id="nou-codi" aria-label="Codi d'un altre iPad" placeholder="Enganxa aquí el codi de l'altre iPad"></textarea>
      <p class="dos" style="margin-top:10px"><button class="boto clar petit" id="recupera">Afegeix aquest progrés</button></p><p class="sec" id="avis2" role="status"></p></section></div>`;
  full.scrollTop = 0;
  let canvi = false; const avis = t => { $('#avis').textContent = t; };
  $('#tanca').onclick = () => { full.hidden = true; if (canvi || Pantalla === 'mapa') mapa(); };
  $('#obert').onchange = e => { E.obert = +e.target.value; E.cap = E.obert; if (E.cur && E.cur.cap > E.obert) { desaSessio(); E.cur = null; } canvi = true; Mag.desa(); };
  $('#lletra').onchange = e => { E.lletra = e.target.value; document.body.className = E.lletra === 'lligada' ? '' : E.lletra; Mag.desa(); };
  $('#qveu').onchange = e => { E.veu = e.target.value; Mag.desa(); avis(digues('La princesa té tres unicorns blaus.') || ''); };
  $('#provaveu').onclick = () => avis(digues('La princesa té tres unicorns blaus.', 'ipad') || 'Si ha sonat bé, tria «Veu de l\'iPad».');
  $('#noms').onclick = () => { full.hidden = true; inici(true); };
  $('#canvia').onclick = () => { Mag.desa(); perfils(); };
  $('#copia').onclick = e => { const b = e.currentTarget; copia(text).then(ok => { b.textContent = ok ? 'Copiat: enganxa-ho al xat amb Claude' : 'No s\'ha pogut copiar'; }); };
  $('#copiacodi').onclick = e => { const b = e.currentTarget; copia(codi()).then(ok => { b.textContent = ok ? 'Codi copiat' : 'No s\'ha pogut copiar'; }); };
  $('#recupera').onclick = e => { const b = e.currentTarget, a = t => { $('#avis2').textContent = t; };
    let nou; try { nou = llegeixCodi($('#nou-codi').value); } catch (x) { a('Aquest codi no és vàlid. Torna a copiar-lo sencer.'); return; }
    if (nou.cami !== E.cami) { a('Aquest codi és d\'un altre camí. Enganxa\'l al perfil que toca.'); return; }
    if (nou.era !== E.era && !b.dataset.segur) { b.dataset.segur = 1; b.textContent = 'Aquest codi substitueix el progrés d\'aquest perfil. Toca per confirmar'; return; }
    const m = nou.era === E.era ? P.fusiona(E, nou) : nou, net = JSON.parse(JSON.stringify(m)); Object.keys(E).forEach(k => { delete E[k]; }); Object.assign(E, net); Mag.desa(); canvi = true; a('Fet. Torna al joc per veure-ho.'); b.textContent = 'Afegeix aquest progrés'; delete b.dataset.segur; };
  $('#zero').onclick = e => { const b = e.currentTarget; if (!b.dataset.segur) { b.dataset.segur = 1; b.textContent = 'Segur? Toca un altre cop i s\'esborra el progrés d\'aquest perfil'; return; }
    const n = P.nou(E.cami); n.era = Math.max(n.era, E.era + 1); for (const k of Object.keys(E)) delete E[k]; Object.assign(E, n); Mag.desa(); full.hidden = true; inici(); };
}

/* ---------- Arrencada ---------- */
{
  // La primera versió (sense perfils) passa a un perfil del camí de lectura, amb les lectures, els premis i els dibuixos
  if (!Perfils.llista().length) {
    const vell = Mag.get('aurores-estat');
    if (vell && vell.v === 1) {
      const id = 'p' + Date.now();
      if (Mag.set('aurores-' + id + '-estat', P.migra(vell))) {
        ['sessions', 'dibuixos'].forEach(k => { const x = Mag.get('aurores-' + k); if (x && Mag.set('aurores-' + id + '-' + k, x)) Mag.treu('aurores-' + k); });
        Perfils.desa([{ id, nom: '', cami: 'regne' }]); Mag.treu('aurores-estat');
      }
    }
  }
  window.MOTOR = 'arrencant';
  perfils();
  window.MOTOR = 'fet';
}
})();
