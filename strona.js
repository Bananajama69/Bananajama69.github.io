'use strict';
{
const d = document, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
const BAZA = 'https://lunaandfigaro-7ad20-default-rtdb.europe-west1.firebasedatabase.app';
const MIEJSC = 200; // tyle zgłoszeń naraz przyjmują reguły bazy
const spokojnie = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- język ---- */
for (const e of $$('[data-t]')) TEKSTY.pl[e.dataset.t] ??= e.innerHTML;
for (const e of $$('[data-alt]')) TEKSTY.pl[e.dataset.alt] = e.alt;
TEKSTY.pl.menu = 'Menu';
let jezyk = 'pl', komunikat = null;
const t = k => TEKSTY[jezyk][k] ?? TEKSTY.pl[k];

function ustawJezyk(j) {
  jezyk = j;
  d.documentElement.lang = j;
  // Teksty pochodzą tylko z naszych plików, więc innerHTML jest tu bezpieczne.
  for (const e of $$('[data-t]')) e.innerHTML = t(e.dataset.t).replace(/&(?!\w+;)/g, '&amp;');
  for (const e of $$('[data-alt]')) e.alt = t(e.dataset.alt);
  for (const e of $$('[data-al]')) e.setAttribute('aria-label', t(e.dataset.al));
  for (const b of $$('[data-j]')) b.setAttribute('aria-pressed', b.dataset.j === j);
  const p = $('[data-pryw]');
  p.href = p.href.split('#')[0] + '#' + j;
  for (const p of $$('.pasek')) {
    const n = +p.dataset.etap, etapy = t('etapy');
    p.replaceChildren(...etapy.map((nazwa, i) => {
      const e = d.createElement('i');
      e.textContent = nazwa;
      e.style.setProperty('--n', i);
      e.className = (i < n ? 'pelny' : '') + (i === n - 1 ? ' teraz' : '');
      return e;
    }));
    p.setAttribute('role', 'img');
    p.setAttribute('aria-label', t('postep').replace('%1', n).replace('%2', etapy[n - 1]));
  }
  if (komunikat) powiedz(...komunikat);
}
const pamiec = { get() { try { return localStorage.getItem('jezyk'); } catch { return null; } }, set(j) { try { localStorage.setItem('jezyk', j); } catch { /* tryb prywatny */ } } };
for (const b of $$('[data-j]')) b.addEventListener('click', () => { ustawJezyk(b.dataset.j); pamiec.set(b.dataset.j); });
const zPrzegladarki = (navigator.language || 'pl').slice(0, 2);
ustawJezyk([pamiec.get(), zPrzegladarki].find(j => Object.hasOwn(TEKSTY, j ?? '')) ?? 'en');

/* ---- pojawianie się kart ---- */
const wjazd = new IntersectionObserver(lista => {
  for (const w of lista) if (w.isIntersecting) { w.target.classList.add('widac'); wjazd.unobserve(w.target); }
}, { rootMargin: '0px 0px -8% 0px' });
$$('.wjazd').forEach(e => wjazd.observe(e));

/* ---- świetliki i łapki w tle, uciekają przed kursorem ---- */
const tlo = $('#tlo'), c = tlo.getContext('2d');
let W = 0, H = 0, czastki = [], kursor = { x: -999, y: -999 }, klatka = 0, poprz = 0;
function rozmiar() {
  const g = Math.min(devicePixelRatio || 1, 1.5), nowaW = innerWidth, nowaH = innerHeight;
  // Pasek adresu na telefonie zmienia tylko wysokość; wtedy nie losujemy od nowa.
  const odNowa = nowaW !== W;
  W = nowaW; H = nowaH;
  tlo.width = W * g; tlo.height = H * g;
  c.setTransform(g, 0, 0, g, 0, 0);
  if (odNowa) czastki = Array.from({ length: Math.min(70, Math.round(W * H / 15000)) }, (_, i) => ({
    x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, r: 1.4 + Math.random() * 2.6, faza: Math.random() * 6.3,
    lapka: i % 6 === 0, kat: Math.random() * 1.2 - .6, kolor: i % 3 ? '255,210,60' : '255,248,234'
  }));
  if (spokojnie) rysuj(0);
}
function kolo(x, y, r) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.3); }
function rysuj(czas) {
  const k = Math.min((czas - poprz) / 16.7, 3) || 1;
  poprz = czas;
  c.clearRect(0, 0, W, H);
  for (const p of czastki) {
    const dx = p.x - kursor.x, dy = p.y - kursor.y, o = Math.hypot(dx, dy);
    if (o < 150 && o > 0) { const f = (1 - o / 150) * .55 * k; p.vx += dx / o * f; p.vy += dy / o * f; }
    p.vx *= .95 ** k; p.vy *= .95 ** k;
    p.x += (p.vx + Math.sin(czas / 2600 + p.faza) * .22) * k;
    p.y += (p.vy - .16 - p.r * .04) * k;
    if (p.y < -20) { p.y = H + 20; p.x = Math.random() * W; }
    if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
    const jasno = .3 + .25 * Math.sin(czas / 900 + p.faza) + Math.min(Math.hypot(p.vx, p.vy) * .12, .4);
    c.fillStyle = `rgba(${p.kolor},${(p.lapka ? jasno * .5 : jasno).toFixed(3)})`;
    c.beginPath();
    if (p.lapka) {
      c.save(); c.translate(p.x, p.y); c.rotate(p.kat);
      kolo(0, 5, 6.5); kolo(-8.5, -3, 3); kolo(-3.2, -8, 3); kolo(3.2, -8, 3); kolo(8.5, -3, 3);
      c.fill(); c.restore();
    } else { kolo(p.x, p.y, p.r); c.fill(); }
  }
}
function petla(czas) { rysuj(czas); klatka = requestAnimationFrame(petla); }
addEventListener('resize', rozmiar);
rozmiar();
if (!spokojnie) {
  addEventListener('pointermove', e => { kursor = { x: e.clientX, y: e.clientY }; }, { passive: true });
  for (const z of ['pointerup', 'pointercancel']) addEventListener(z, e => { if (e.pointerType !== 'mouse') kursor = { x: -999, y: -999 }; });
  d.documentElement.addEventListener('mouseleave', () => { kursor = { x: -999, y: -999 }; });
  d.addEventListener('visibilitychange', () => { cancelAnimationFrame(klatka); if (!d.hidden) klatka = requestAnimationFrame(petla); });
  klatka = requestAnimationFrame(petla);
}

/* ---- zapisy do Beta testów ---- */
const form = $('#formularz'), stan = $('#stan'), wyslij = $('#wyslij');
function powiedz(klucz, rodzaj) {
  komunikat = klucz && [klucz, rodzaj];
  stan.textContent = klucz ? t(klucz) : '';
  stan.className = rodzaj ?? '';
}
const czekaj = ms => new Promise(r => setTimeout(r, ms));
const zapytaj = (adres, opcje = {}) => fetch(BAZA + adres, { ...opcje, signal: AbortSignal.timeout(12000), referrerPolicy: 'no-referrer', credentials: 'omit' });

/** Zwraca klucz komunikatu: ok, zamkniete (nowe reguły jeszcze nie działają), pelno albo siec. */
async function zapisz(dane) {
  const id = Date.now() + '-' + crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
  for (let proba = 0; proba < 3; proba++) {
    // Reguły przyjmują jedno zgłoszenie na 5 sekund, więc przy tłoku chwilę czekamy.
    if (proba) await czekaj(5200 + Math.random() * 2500);
    const licznik = await zapytaj('/licznik_beta/n.json');
    if (licznik.status === 401) return 'zamkniete';
    if (!licznik.ok) return 'siec';
    const n = await licznik.json() ?? 0;
    if (n >= MIEJSC) return 'pelno';
    const teraz = { '.sv': 'timestamp' };
    const o = await zapytaj('/.json', { method: 'PATCH', body: JSON.stringify({ ['beta_testers/' + id]: { ...dane, czas: teraz }, licznik_beta: { n: n + 1, czas: teraz, ostatnia: id } }) });
    if (o.ok) return 'ok';
    if (o.status !== 401) return 'siec';
  }
  return 'siec';
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (wyslij.disabled) return;
  const nick = form.nick.value.trim().replace(/\s+/g, ' '), kontakt = form.kontakt.value.trim(), platforma = form.platforma.value;
  const zle = /[<>&{}$#]/;
  const blad = nick.length < 2 ? ['e_nick', form.nick] : zle.test(nick) ? ['e_znaki', form.nick] : !platforma ? ['e_plat', $('#pl-android')]
    : kontakt && kontakt.length < 3 ? ['e_kon', form.kontakt] : zle.test(kontakt) ? ['e_znaki', form.kontakt] : null;
  for (const p of [form.nick, form.kontakt]) p.toggleAttribute('aria-invalid', false);
  if (blad) {
    if (blad[1].type === 'text') blad[1].setAttribute('aria-invalid', 'true');
    powiedz(blad[0], 'zle');
    blad[1].focus();
    return;
  }
  wyslij.disabled = true;
  powiedz('wysylam');
  let wynik = 'siec';
  try { wynik = await zapisz({ nick, platforma, jezyk, ...(kontakt && { kontakt }) }); } catch { /* brak sieci */ }
  wyslij.disabled = false;
  if (wynik === 'ok') {
    powiedz(kontakt ? 'ok' : 'ok2', 'dobrze');
    form.reset();
    wyslij.hidden = true;
  } else powiedz(wynik, 'zle');
});

/* ---- adres e-mail powstaje dopiero po kliknięciu, żeby nie zebrały go automaty ---- */
$('#mail').addEventListener('click', e => {
  const m = ['mat', 'eusz', 'kloc', 'zkow', 'ski'].join('') + String.fromCharCode(64) + ['gm', 'ail'].join('') + String.fromCharCode(46) + ['c', 'om'].join(''), a = d.createElement('a');
  a.href = 'mail' + 'to:' + m;
  a.textContent = m;
  e.currentTarget.replaceWith(a);
  a.focus();
});
}
