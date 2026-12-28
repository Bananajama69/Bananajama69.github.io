'use strict';
{
/* Film z gry (sam rusza i staje, gdy znika z ekranu) oraz zdjęcia powiększane na cały ekran. */
const d = document, $ = s => d.querySelector(s), t = k => (TEKSTY[d.documentElement.lang] ?? {})[k] ?? TEKSTY.pl[k];
const mniejRuchu = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- film ---- */
const film = $('#klip'), guzik = $('#klip-guzik');
let sam = !mniejRuchu;
function podpisz() {
  guzik.classList.toggle('stoi', film.paused);
  guzik.dataset.al = film.paused ? 'klip_graj' : 'klip_stop';
  guzik.setAttribute('aria-label', t(guzik.dataset.al));
}
film.muted = true;
for (const z of ['play', 'pause']) film.addEventListener(z, podpisz);
guzik.addEventListener('click', () => { sam = film.paused; if (sam) film.play().catch(podpisz); else film.pause(); });
new IntersectionObserver(([w]) => {
  if (!w.isIntersecting) film.pause();
  else if (sam) film.play().catch(podpisz);
}, { threshold: .25 }).observe(film);
podpisz();

/* ---- zdjęcia ---- */
const lista = [...d.querySelectorAll('.zdjecia [data-foto]')].map(b => b.dataset.foto);
const okno = d.createElement('dialog');
okno.id = 'podglad';
okno.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button type="button" class="p-wstecz"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button><button type="button" class="p-dalej"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg></button><button type="button" class="p-x" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>';
d.body.append(okno);
const obraz = okno.querySelector('img'), podpis = okno.querySelector('figcaption');
let nr = 0, skad = null, odX = null;

function pokaz(n, strona = 0) {
  nr = (n + lista.length) % lista.length;
  const nazwa = lista[nr], opis = t('z_' + nazwa);
  obraz.src = `grafika/gra/${nazwa}.webp`;
  obraz.alt = opis;
  podpis.textContent = `${opis} (${nr + 1}\u00a0/\u00a0${lista.length})`;
  if (strona && !mniejRuchu) obraz.animate([{ opacity: 0, transform: `translateX(${strona * 60}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
  // Następne zdjęcie czeka już w pamięci.
  new Image().src = `grafika/gra/${lista[(nr + 1) % lista.length]}.webp`;
}
function otworz(b) {
  skad = b;
  for (const [k, n] of [['.p-wstecz', 'p_wstecz'], ['.p-dalej', 'p_dalej'], ['.p-x', 'p_x']]) okno.querySelector(k).setAttribute('aria-label', t(n));
  pokaz(lista.indexOf(b.dataset.foto));
  okno.showModal();
  if (mniejRuchu) return;
  // Zdjęcie wyrasta z miejsca, w które ktoś stuknął.
  const a = b.getBoundingClientRect(), z = okno.getBoundingClientRect();
  const x = a.left + a.width / 2 - (z.left + z.width / 2), y = a.top + a.height / 2 - (z.top + z.height / 2);
  obraz.animate([{ transform: `translate(${x}px,${y}px) scale(${Math.max(a.width / z.width, .15)})`, opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,1.1,.3,1)' });
}
for (const b of d.querySelectorAll('[data-foto]')) {
  b.addEventListener('click', () => otworz(b));
  if (mniejRuchu || !matchMedia('(hover: hover)').matches) continue;
  // Kartka lekko przechyla się w stronę kursora.
  b.addEventListener('pointermove', e => {
    const r = b.getBoundingClientRect();
    b.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3));
    b.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3));
  });
  b.addEventListener('pointerleave', () => { b.style.setProperty('--px', 0); b.style.setProperty('--py', 0); });
}
okno.querySelector('.p-wstecz').addEventListener('click', () => pokaz(nr - 1, -1));
okno.querySelector('.p-dalej').addEventListener('click', () => pokaz(nr + 1, 1));
okno.querySelector('.p-x').addEventListener('click', () => okno.close());
okno.addEventListener('click', e => { if (e.target === okno) okno.close(); });
okno.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') pokaz(nr - 1, -1);
  if (e.key === 'ArrowRight') pokaz(nr + 1, 1);
});
okno.addEventListener('pointerdown', e => { odX = e.clientX; });
okno.addEventListener('pointerup', e => {
  if (odX !== null && Math.abs(e.clientX - odX) > 50) pokaz(nr + (e.clientX < odX ? 1 : -1), e.clientX < odX ? 1 : -1);
  odX = null;
});
okno.addEventListener('close', () => skad?.focus({ preventScroll: true }));
}
