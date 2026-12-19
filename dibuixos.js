/* DIBUIXOS: personatges i escenaris originals, en SVG. linia = versió per pintar (blanc amb contorn). */
globalThis.DIBUIXOS = (() => {
  const svg = (w, h, dins, linia) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"${linia ? ' stroke="#17414f" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"' : ''}>${dins}</svg>`;
  const estel = (x, y, r) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; return (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); }).join('')}Z"/>`;

  const MARCA = { floc: '<path d="M112 112v32M98 120l28 16M126 120l-28 16" fill="none" stroke="#17414f" stroke-width="3.5"/>', brisa: '<path d="M92 122c12-12 20 8 32-2M92 138c12-12 20 8 32-2" fill="none"/>', perla: '<circle cx="104" cy="130" r="7"/><circle cx="124" cy="126" r="9"/>',
    trevol: '<circle cx="104" cy="126" r="8"/><circle cx="120" cy="126" r="8"/><circle cx="112" cy="114" r="8"/><path d="M112 130v16"/>', aurora: '<path d="M90 144c4-30 36-30 42 0zM100 144c3-16 20-16 24 0z"/>', cristall: '<path d="M112 106l14 14-14 28-14-28z"/><path d="M98 120h28"/>',
    tresor: '<path d="M112 148c-24-16-16-34 0-24 16-10 24 8 0 24z"/>', grisa: '<path d="M94 142c-12-14 6-24 12-14 4-14 24-8 20 4 12 2 8 12 2 10z"/>' };
  function unicorn({ crin = '#2a9d9a', crin2 = '#ffcf4a', cos = '#fff6ea', linia, marca } = {}) {
    const c = x => linia ? '#fff' : x;
    return svg(240, 220, `
      <path fill="${c('#b9d3da')}" d="M98 148l2 52h16l3-50zM124 148l0 52h15l3-50z"/>
      <path fill="${c(crin)}" d="M66 116C40 102 24 128 30 152c3 14-6 22-14 26 22 8 38-6 38-24 0-12 4-20 12-22z"/>
      <path fill="${c(cos)}" d="M60 122c0-26 32-30 62-27 14-14 18-38 34-49 15-10 35-4 41 10 9 7 19 17 13 27-6 8-21 4-30 1-8 12-12 27-13 42-1 14-6 24-10 29v47h-19l-2-40c-16 4-34 4-47-1l-4 41H66l-3-47c-7-8-4-23-3-33z"/>
      ${linia ? '' : '<path fill="#e6d3c4" d="M64 146c24 18 70 18 98 0-2 8-4 11-7 14-18 8-46 10-67 2l-21-3c-2-4-3-8-3-13z" opacity=".75"/><path fill="#1b7f86" d="M64 194h19l-1 10H65zM136 197h19v10h-19zM100 192h15l-1 9h-13zM124 192h15l-1 9h-14z"/>'}
      <path fill="${c('#ffcf4a')}" d="M170 43l14-4 9-34z"/><path fill="none" ${linia ? '' : 'stroke="#d99a1c" stroke-width="2.5"'} d="M175 32l11-3M180 20l8-2"/>
      <path fill="${c(cos)}" d="M153 48l-4-24 18 17z"/>
      <path fill="${c(crin)}" d="M166 38c-28-4-40 16-45 32-5 14-18 16-22 30 18 8 36-2 43-16 7-13 10-26 26-33 8-4 6-11-2-13z"/>
      ${linia ? '' : `<path fill="none" stroke="${crin2}" stroke-width="5" stroke-linecap="round" d="M156 45c-16 6-20 20-25 32-4 8-10 13-16 18M48 122c-14 8-10 24-10 34"/>`}
      <ellipse cx="184" cy="61" rx="4.5" ry="6" fill="#17414f" stroke="none"/><circle cx="185.500" cy="58.500" r="1.800" fill="#fff" stroke="none"/>
      ${linia ? '' : '<circle cx="180" cy="74" r="6" fill="#ff9db0" opacity=".7"/>'}
      <path fill="none" stroke="#17414f" stroke-width="2.5" stroke-linecap="round" d="M196 82c4 1 7 0 9-2"/><circle cx="204" cy="72" r="1.800" fill="#17414f" stroke="none"/>
      ${marca ? `<g fill="${c('#ffcf4a')}">${MARCA[marca]}</g>` : ''}`, linia);
  }
  const cara = (y, pell) => `<ellipse cx="82" cy="${y}" rx="5" ry="7" fill="#17303a"/><ellipse cx="118" cy="${y}" rx="5" ry="7" fill="#17303a"/><circle cx="84" cy="${y - 3}" r="2" fill="#fff"/><circle cx="120" cy="${y - 3}" r="2" fill="#fff"/>
    <circle cx="72" cy="${y + 14}" r="7" fill="${pell}"/><circle cx="128" cy="${y + 14}" r="7" fill="${pell}"/><path d="M90 ${y + 16}q10 10 20 0" fill="none" stroke="#17303a" stroke-width="3.5" stroke-linecap="round"/>`;
  // Germana del gel: cabell fosc i ondulat, capa curta i corona de mitja lluna
  const gel = (v = '#c2255c') => svg(200, 300, `
    <path fill="#38203f" d="M100 34c-46 0-60 36-58 70 2 30-18 40-12 70 8 32 46 22 70 22s62 10 70-22c6-30-14-40-12-70 2-34-12-70-58-70z"/>
    <path fill="${v}" d="M76 144c-8 44-30 90-42 140 40 14 92 14 132 0-12-50-34-96-42-140z"/><path fill="#fff" opacity=".25" d="M100 150c-4 40-16 90-20 142 14 2 28 2 40 0-4-52-16-102-20-142z"/>
    <path fill="none" stroke="#b9764f" stroke-width="13" stroke-linecap="round" d="M72 160c-14 14-22 30-18 48M128 160c16 8 26 4 34-14"/>
    <path fill="#e8f7f8" d="M64 140c10 14 62 14 72 0 8 14 10 28 6 38-24 12-60 12-84 0-4-10-2-24 6-38z"/><circle cx="100" cy="160" r="6" fill="#ffcf4a"/>
    <circle cx="100" cy="94" r="44" fill="#c98860"/><path fill="#38203f" d="M56 92c0-36 22-50 46-50 28 0 44 22 42 50-16-4-34-14-44-30-8 16-24 28-44 30z"/>${cara(102, '#e58b74')}
    <path fill="#ffcf4a" d="M78 46c4 10 40 10 44 0 4 20-12 26-22 26s-26-6-22-26z" transform="translate(0 -14)"/><circle cx="100" cy="28" r="6" fill="#8fe3e0"/>
    <g fill="#8fe3e0">${estel(168, 132, 13)}</g>`);
  // Germana aventurera: rínxols curts, anorac, botes i fanal
  const aventurera = (v = '#e8a317') => svg(200, 300, `
    <path fill="#24515e" d="M74 222h22v50H74zM104 222h22v50h-22z"/><path fill="#7a3b2e" d="M68 262h30v24H62c0-12 2-18 6-24zM102 262h30c4 6 6 12 6 24h-36z"/>
    <path fill="${v}" d="M70 144c-10 26-14 56-14 88 26 10 62 10 88 0 0-32-4-62-14-88z"/><path fill="none" stroke="#fff" stroke-width="5" d="M100 148v88"/><path fill="none" stroke="#17303a" stroke-opacity=".35" stroke-width="6" d="M57 206q43 12 86 0"/>
    <path fill="none" stroke="${v}" stroke-width="17" stroke-linecap="round" d="M70 162c-16 8-26 4-34-10M130 162c12 12 18 24 18 38"/><circle cx="34" cy="148" r="8" fill="#f3c9a5"/><circle cx="148" cy="206" r="8" fill="#f3c9a5"/>
    <path fill="none" stroke="#17303a" stroke-width="3" d="M148 206v12"/><path fill="#17303a" d="M138 218h20v5h-20zM138 248h20v5h-20z"/><path fill="#ffe28a" d="M140 223h16v25h-16z"/>
    <g fill="#6b3f22"><circle cx="58" cy="84" r="20"/><circle cx="142" cy="84" r="20"/><circle cx="56" cy="112" r="17"/><circle cx="144" cy="112" r="17"/><circle cx="76" cy="58" r="22"/><circle cx="124" cy="58" r="22"/><circle cx="100" cy="48" r="23"/></g>
    <circle cx="100" cy="98" r="43" fill="#f6d3b3"/><g fill="#6b3f22"><circle cx="78" cy="66" r="15"/><circle cx="100" cy="62" r="15"/><circle cx="122" cy="66" r="15"/></g>${cara(104, '#f5a58e')}
    <g fill="#c58a5e"><circle cx="92" cy="114" r="1.800"/><circle cx="100" cy="116" r="1.800"/><circle cx="108" cy="114" r="1.800"/></g>
    <path fill="#fff" d="M66 142c18 14 50 14 68 0 6 8 4 16 0 20-20 10-48 10-68 0-4-4-6-12 0-20z"/><path fill="#2a9d9a" d="M72 34l8 16 20-14 20 14 8-16 2 26c-20-8-40-8-60 0z" transform="translate(0 -8)"/>`);

  const PECES = {
    torre: '<path d="M70 80h100v140H70z"/><path d="M58 80V52h20v12h22V52h40v12h22V52h20v28z"/><path d="M120 10v42M120 12l34 10-34 12"/><path d="M100 220v-40c0-26 40-26 40 0v40z"/><path d="M106 130v-14c0-18 28-18 28 0v14z"/>',
    trineu: '<path d="M40 110c0 50 20 60 50 60h90c20 0 24-20 24-40v-20h-44c0 24-20 24-60 24-30 0-30-40-60-24z"/><path d="M24 206h170c24 0 30-26 12-30M76 170v36M170 170v36"/><path d="M96 152l12-14 12 14-12 12zM140 152l12-14 12 14-12 12z"/>',
    porta: '<path d="M40 220V110c0-110 160-110 160 0v110z"/><path d="M62 220V114c0-80 116-80 116 0v106z"/><path d="M120 54v166"/><circle cx="106" cy="146" r="7"/><circle cx="134" cy="146" r="7"/><path d="M76 190l16-20 16 20zM132 190l16-20 16 20z"/>',
    fanal: '<path d="M112 120h16v86h-16zM90 206h60v14H90z"/><path d="M88 60h64l-12 60h-40z"/><path d="M80 60l40-36 40 36z"/><path d="M120 76c16 16 8 32 0 32s-16-16 0-32z"/>',
    vestit: '<path d="M92 30l28 14 28-14 8 60H84z"/><path d="M84 90h72l44 124c-50 16-110 16-160 0z"/><path d="M84 90h72v14H84z"/><path d="M92 30c-30 4-42 24-40 44l34-4zM148 30c30 4 42 24 40 44l-34-4z"/><path d="M56 170q16 18 32 0 16 18 32 0 16 18 32 0 16 18 32 0" fill="none"/>',
    avet: '<path d="M108 186h24v34h-24z"/><path d="M120 110l74 78H46z"/><path d="M120 66l58 70H62z"/><path d="M120 22l42 62H78z"/><circle cx="104" cy="122" r="7"/><circle cx="136" cy="164" r="7"/><circle cx="92" cy="172" r="7"/>' + estel(120, 20, 15),
    corona: '<path d="M36 180L22 76l52 46 46-82 46 82 52-46-14 104z"/><path d="M34 180h172v26H34z"/><circle cx="22" cy="72" r="10"/><circle cx="120" cy="36" r="11"/><circle cx="218" cy="72" r="10"/><path d="M120 120l16 20-16 24-16-24z"/>',
    pont: '<path d="M14 120h212v26H14z"/><path d="M14 146h212v60h-30c0-56-64-56-64 0h-24c0-56-64-56-64 0H14z"/><path d="M34 120V84h14v36zM84 120V84h14v36zM142 120V84h14v36zM192 120V84h14v36z"/><path d="M28 84h184v-10H28z"/>'
  };
  const premi = id => id.startsWith('u-') ? unicorn({ linia: true, marca: id.slice(2) }) : svg(240, 230, `<g fill="#fff">${PECES[id] || PECES.torre}</g>`, true);

  const castell = () => svg(160, 150, `<g fill="#f4fbfb"><path d="M20 70h30v76H20zM110 70h30v76h-30zM44 84h72v62H44z"/><path d="M62 40h36v60H62z"/></g><g fill="#b7dfe2"><path d="M40 70h10v76H40zM130 70h10v76h-10zM88 40h10v44H88z"/></g><g fill="#c2255c"><path d="M14 72l21-36 21 36zM104 72l21-36 21 36zM55 42l25-38 25 38z"/></g><path fill="#24616f" d="M68 146v-22c0-18 24-18 24 0v22zM74 64c0-10 12-10 12 0v10H74zM30 94h9v14h-9zM121 94h9v14h-9z"/>`);
  const cofre = obert => svg(240, 200, `${obert ? '<path fill="#ffe9a8" opacity=".8" d="M60 90L20 4h200l-40 86z"/>' : ''}<path fill="#a8442f" d="M36 96h168v84a10 10 0 01-10 10H46a10 10 0 01-10-10z"/><path fill="#7d2d20" d="M36 150h168v30a10 10 0 01-10 10H46a10 10 0 01-10-10z"/>
    <path fill="${obert ? '#7d2d20' : '#c65a3f'}" d="${obert ? 'M36 96l-10-40c40-22 148-22 188 0l-10 40z' : 'M36 100V76c0-56 168-56 168 0v24z'}"/><path fill="#ffcf4a" d="M56 ${obert ? 96 : 46}h16v144H56zM168 ${obert ? 96 : 46}h16v144h-16zM36 94h168v12H36z"/><path fill="#ffcf4a" d="M104 88h32v36h-32z"/><circle cx="120" cy="104" r="6" fill="#7d2d20"/>`);
  const nuvol = '<svg viewBox="0 0 160 90" aria-hidden="true"><path fill="#eef7f8" d="M36 80C4 80 4 44 34 46 36 14 80 8 90 34c22-16 48 2 42 22 26 2 22 24 2 24z"/><path fill="#cfe6ea" d="M36 80c-16 0-24-9-24-18 20 12 100 14 136 4-2 8-8 14-16 14z"/></svg>';

  const fons = () => `<svg class="fons" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="cel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d4a5e"/><stop offset=".45" stop-color="#3fa5ad"/><stop offset=".75" stop-color="#ffd9b8"/></linearGradient>
    <linearGradient id="au" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b6f5c9" stop-opacity="0"/><stop offset="1" stop-color="#b6f5c9" stop-opacity=".75"/></linearGradient>
    <linearGradient id="neu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfe9ec"/></linearGradient></defs>
    <path fill="url(#cel)" d="M0 0h1200v800H0z"/><g fill="#fff">${[[90, 70, 2.5], [210, 130, 2], [330, 50, 3], [470, 110, 2], [610, 40, 2.5], [760, 120, 2], [890, 60, 3], [1010, 140, 2], [1130, 80, 2.5], [150, 210, 2], [560, 180, 2], [960, 220, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
    <path fill="url(#au)" d="M-20 60C200 0 340 150 560 90S940 10 1220 120v130C980 130 800 220 580 220S220 130-20 220z"/><path fill="url(#au)" opacity=".5" d="M-20 170c260-60 420 90 640 40s380-60 600 30v90c-240-70-380 0-600 20S240 260-20 310z"/>
    <path fill="#7cc3c8" d="M0 470l130-150 90 90 150-190 160 200 110-110 150 170 130-190 140 170 140-120v460H0z"/><path fill="#fff" opacity=".85" d="M370 220l-58 74 32-8 24 22 26-24 34 12zM920 290l-50 72 30-8 22 18 22-18 34 10zM130 320l-42 48 26-4 18 16 20-18 22-4z"/>
    <path fill="#a9dadd" d="M0 560c140-90 260-60 400-10s280-70 440-40 240 50 360-10v300H0z"/>
    <g fill="#24717a">${[[60, 560, 1], [110, 580, .8], [1120, 540, 1.1], [1060, 560, .8], [690, 540, .7], [320, 560, .7]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-90l26 40H14l22 34H-36l22-34h-12z"/><path d="M-5-16H5V4H-5z"/><path fill="#fff" d="M0-90l13 20-9-3-6 5-8-4z"/></g>`).join('')}</g>
    <path fill="url(#neu)" d="M0 640c180-70 320-20 520-20s380-70 680 0v180H0z"/></svg>`;
  // Dibuixos de paraules per als emojis que l'iPad del 2013 (iOS 12) no té
  const IMATGES = {
    foca: '<path fill="#7b8f9a" d="M20 78c0-26 18-44 40-48 14-2 22 6 20 14-2 10-14 12-18 22-4 10 4 18 18 16v8H26c-4 0-6-4-6-12z"/><circle cx="70" cy="36" r="3" fill="#17303a"/><path fill="#5c707a" d="M30 86l-14 8 22-2zM62 78l18 12-22-4z"/><path d="M78 42l12-2M78 46l12 2" stroke="#17303a" stroke-width="1.500"/>',
    cabana: '<path fill="#c58a3e" d="M50 12L8 50h10v38h64V50h10z"/><path fill="#a0682a" d="M50 12L8 50h84z"/><path fill="#5a3a1a" d="M42 88V64h16v24z"/><path fill="none" stroke="#7a4f1f" stroke-width="2" d="M14 44l36-28 36 28M22 38l28-20 28 20"/>',
    mosca: '<ellipse cx="36" cy="44" rx="20" ry="12" fill="#cfe6f2" opacity=".9" transform="rotate(-30 36 44)"/><ellipse cx="64" cy="44" rx="20" ry="12" fill="#cfe6f2" opacity=".9" transform="rotate(30 64 44)"/><ellipse cx="50" cy="62" rx="13" ry="20" fill="#2f3b3f"/><circle cx="50" cy="38" r="11" fill="#2f3b3f"/><circle cx="44" cy="36" r="5" fill="#b3261e"/><circle cx="56" cy="36" r="5" fill="#b3261e"/>',
    roda: '<circle cx="50" cy="50" r="40" fill="#2f3b3f"/><circle cx="50" cy="50" r="24" fill="#c9d3d6"/><circle cx="50" cy="50" r="7" fill="#7a8f96"/><path stroke="#7a8f96" stroke-width="4" d="M50 28v44M28 50h44M34 34l32 32M66 34L34 66"/>',
    roca: '<path fill="#8c8a86" d="M12 80l10-34 24-20 26 8 18 26-4 20z"/><path fill="#a9a7a2" d="M22 46l24-20 26 8-14 18z"/><path fill="#6f6d69" d="M58 52l14-18 18 26-4 20H60z"/>',
    serra: '<path fill="#c9d3d6" d="M10 58l60-26 8 18-62 24z"/><path fill="#9aa7ab" d="M16 74l4-6 4 4 3-7 5 4 3-7 5 4 3-7 5 4 3-7 5 4 3-7 5 4 2-6 8 0-62 24z"/><path fill="#b5651d" d="M66 20h22c4 0 6 4 4 8l-8 20H70z"/><path fill="#fff" d="M74 28h10l-4 10h-8z"/>',
    ploma: '<path fill="#8fd3e0" d="M80 12C46 14 24 40 20 78l10-6c4-18 14-30 28-38-12 10-20 22-24 36 26-6 44-26 46-58z"/><path fill="none" stroke="#2b6f7e" stroke-width="3" stroke-linecap="round" d="M78 14C58 32 40 52 14 90"/>',
    planeta: '<ellipse cx="50" cy="54" rx="44" ry="12" fill="none" stroke="#d9a441" stroke-width="6" transform="rotate(-18 50 54)"/><circle cx="50" cy="50" r="26" fill="#e8a317"/><path fill="#c97f12" d="M28 42c12 4 32 4 44 0v6c-12 4-32 4-44 0zM26 56c14 4 34 4 48 0v5c-14 4-34 4-48 0z"/><path fill="none" stroke="#d9a441" stroke-width="6" d="M10 64c10 8 40 4 80-20" transform="rotate(-4 50 54)"/>',
    flauta: '<path fill="#c58a3e" d="M14 80L76 18l8 8-62 62z"/><g fill="#5a3a1a"><circle cx="34" cy="64" r="3.500"/><circle cx="44" cy="54" r="3.500"/><circle cx="54" cy="44" r="3.500"/><circle cx="64" cy="34" r="3.500"/></g><path fill="#8a5a24" d="M70 24l6-6 8 8-6 6z"/>',
    gel: '<path fill="#bfe6f0" d="M20 34l30-14 32 12v36L50 84 20 70z"/><path fill="#e6f7fb" d="M20 34l30-14 32 12-32 14z"/><path fill="#9fd3e3" d="M50 46l32-14v36L50 84z"/><path fill="#fff" d="M28 40l6 3v14l-6-3zM58 54l6-3v10l-6 3z"/>'
  };
  const imatge = x => x.indexOf('svg:') === 0 ? `<svg viewBox="0 0 100 100" class="dib" aria-hidden="true">${IMATGES[x.slice(4)] || ''}</svg>` : x.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  return { IMATGES, imatge, unicorn, gel, aventurera, premi, castell, cofre, nuvol, fons };
})();
