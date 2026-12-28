'use strict';
// Podgląd 3D zwierzaków. Duży plik 3D pobiera się dopiero, gdy ktoś przewinie w jego pobliże; bez WebGL zostaje obrazek.
{
const pole = document.querySelector('#z3d'), stan = document.querySelector('#z3d-s');
const dymki = Object.fromEntries([...pole.querySelectorAll('.dymek')].map(e => [e.dataset.kto, e]));
const guziki = [...document.querySelectorAll('[data-macha]')], ktory = { luna: 0, figaro: 0 };
let widok = null, czeka = null;
function machaj(kto) {
  if (!widok) { czeka = kto; return; }
  const teksty = (TEKSTY[document.documentElement.lang] ?? TEKSTY.en)['p3d_' + kto], tekst = teksty[ktory[kto]++ % teksty.length];
  widok.pomachaj(kto, tekst);
  stan.textContent = tekst;
}
for (const g of guziki) g.addEventListener('click', () => machaj(g.dataset.macha));
pole.addEventListener('zwierzak', e => machaj(e.detail));
const blisko = new IntersectionObserver(async l => {
  if (!l.some(w => w.isIntersecting)) return;
  blisko.disconnect();
  try {
    const { start } = await import('./podglad3d.js?v=83');
    widok = await start(pole, { dymki, spokojnie: matchMedia('(prefers-reduced-motion: reduce)').matches, gotowe: () => pole.classList.add('gotowe') });
    if (czeka) machaj(czeka);
  } catch (e) {
    console.info('Podgląd 3D niedostępny:', e.message);
    for (const g of guziki) g.hidden = true;
    const o = document.querySelector('#z3d-o'); o.hidden = true;
  }
}, { rootMargin: '500px 0px' });
blisko.observe(pole);
}
