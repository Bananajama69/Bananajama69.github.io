'use strict';
// Formularz kontaktowy BananaJama Games: ten sam kod na stronie studia i w polityce prywatności gry.
// Adresu odbiorcy nie ma w kodzie: zna go tylko Web3Forms, do którego należy klucz z pliku kontakt-klucze.js.
window.Kontakt = (() => {
const KLUCZE = window.KONTAKT_KLUCZE ?? {};
const BAZA = 'https://lunaandfigaro-7ad20-default-rtdb.europe-west1.firebasedatabase.app';
const MAKS = 1000, MIEJSC = 200, PRZERWA = 60000, NAJSZYBCIEJ = 3000;
const BEZ_TURNSTILE = 9000;
const LOKALNIE = ['localhost', '127.0.0.1', ''].includes(location.hostname);
const TEMATY = ['gra', 'ogolne', 'wspolpraca', 'rodo'];
const T = {
  pl: {
    imie: 'Imię lub nick', email: 'Twój e-mail (do odpowiedzi)', temat: 'Temat', wybierz: 'Wybierz temat', gra: 'Wsparcie gry', ogolne: 'Pytanie ogólne', wspolpraca: 'Współpraca', rodo: 'RODO i prywatność',
    tresc: 'Wiadomość', licznik: '%1 / %2 znaków', captcha: 'Sprawdzenie, czy piszesz Ty, a nie robot', zadanie: 'Ile to jest %1 + %2?', czekaj_ts: 'Sprawdzenie wczyta się, gdy zaczniesz pisać.', wyslij: 'Wyślij wiadomość', wysylam: 'Wysyłam…',
    info: 'Użyjemy tych danych tylko do odpowiedzi. Masz mniej niż 14 lat? Poproś rodzica, żeby napisał za Ciebie.', pryw: 'Polityka prywatności',
    e_imie: 'Wpisz imię lub nick: od 2 do 40 znaków, bez < i >.', e_email: 'Sprawdź adres e-mail, np. imie@example.com.', e_temat: 'Wybierz temat z listy.', e_tresc: 'Napisz co najmniej 10 znaków.',
    e_captcha: 'Wynik się nie zgadza. Spróbuj jeszcze raz.', e_ts: 'Poczekaj, aż sprawdzenie się zakończy, i wyślij ponownie.',
    e_szybko: 'To było bardzo szybko. Sprawdź wiadomość i wyślij ją za chwilę.', e_przerwa: 'Przed chwilą wysłaliśmy Twoją wiadomość. Następną wyślesz za %1 s.', e_siec: 'Nie udało się wysłać. Twoja wiadomość nadal tu jest, więc spróbuj ponownie za chwilę.',
    e_popraw: 'Popraw zaznaczone pola.', ok: 'Dziękujemy, wiadomość dotarła!', ok2: 'Odpiszemy na adres %1.', nowa: 'Napisz kolejną wiadomość', test: 'Tryb testowy (tylko na Twoim komputerze)', t_w3: 'brak klucza Web3Forms: zapis do Firebase', t_ts: 'brak klucza Turnstile: proste zadanie'
  },
  de: {
    imie: 'Name oder Spitzname', email: 'Deine E-Mail-Adresse (für die Antwort)', temat: 'Thema', wybierz: 'Thema auswählen', gra: 'Hilfe zum Spiel', ogolne: 'Allgemeine Frage', wspolpraca: 'Zusammenarbeit', rodo: 'DSGVO und Datenschutz',
    tresc: 'Nachricht', licznik: '%1 / %2 Zeichen', captcha: 'Kurze Prüfung, dass du kein Roboter bist', zadanie: 'Wie viel ist %1 + %2?', czekaj_ts: 'Die Prüfung lädt, sobald du zu schreiben beginnst.', wyslij: 'Nachricht senden', wysylam: 'Wird gesendet…',
    info: 'Wir verwenden diese Daten nur für die Antwort. Unter 14? Bitte deine Eltern, für dich zu schreiben.', pryw: 'Datenschutzerklärung',
    e_imie: 'Gib einen Namen mit 2 bis 40 Zeichen ein, ohne < und >.', e_email: 'Prüfe die E-Mail-Adresse, z. B. name@example.com.', e_temat: 'Wähle ein Thema aus der Liste.', e_tresc: 'Schreib mindestens 10 Zeichen.',
    e_captcha: 'Das Ergebnis stimmt nicht. Versuch es noch einmal.', e_ts: 'Warte, bis die Prüfung fertig ist, und sende dann erneut.',
    e_szybko: 'Das ging sehr schnell. Prüfe die Nachricht und sende sie gleich noch einmal.', e_przerwa: 'Deine Nachricht wurde gerade gesendet. Die nächste geht in %1 s.', e_siec: 'Senden fehlgeschlagen. Deine Nachricht ist noch da, versuch es gleich noch einmal.',
    e_popraw: 'Bitte korrigiere die markierten Felder.', ok: 'Danke, deine Nachricht ist angekommen!', ok2: 'Wir antworten an %1.', nowa: 'Weitere Nachricht schreiben', test: 'Testmodus (nur auf deinem Computer)', t_w3: 'kein Web3Forms-Schlüssel: Speicherung in Firebase', t_ts: 'kein Turnstile-Schlüssel: einfache Aufgabe'
  },
  en: {
    imie: 'Name or nickname', email: 'Your email (so we can reply)', temat: 'Topic', wybierz: 'Choose a topic', gra: 'Game support', ogolne: 'General question', wspolpraca: 'Working together', rodo: 'GDPR and privacy',
    tresc: 'Message', licznik: '%1 / %2 characters', captcha: 'A quick check that you are not a robot', zadanie: 'What is %1 + %2?', czekaj_ts: 'The check loads once you start typing.', wyslij: 'Send message', wysylam: 'Sending…',
    info: 'We only use this data to reply. Under 14? Ask a parent to write for you.', pryw: 'Privacy policy',
    e_imie: 'Enter a name of 2 to 40 characters, without < and >.', e_email: 'Check the email address, e.g. name@example.com.', e_temat: 'Choose a topic from the list.', e_tresc: 'Write at least 10 characters.',
    e_captcha: 'That is not the right answer. Please try again.', e_ts: 'Wait for the check to finish, then send again.',
    e_szybko: 'That was very quick. Check your message and send it again in a moment.', e_przerwa: 'We have just sent your message. You can send another in %1 s.', e_siec: 'Sending failed. Your message is still here, so try again in a moment.',
    e_popraw: 'Please correct the highlighted fields.', ok: 'Thank you, your message has arrived!', ok2: 'We will reply to %1.', nowa: 'Write another message', test: 'Test mode (only on your computer)', t_w3: 'no Web3Forms key: saved to Firebase', t_ts: 'no Turnstile key: simple sum'
  }
};
const HTML = `
<form class="kf" novalidate>
  <p class="kf-test" hidden></p>
  <div class="kf-para">
    <div class="kf-pole"><label for="k-imie" data-k="imie"></label><input id="k-imie" name="imie" type="text" maxlength="40" autocomplete="name" aria-describedby="k-imie-b"><p class="kf-blad" id="k-imie-b"></p></div>
    <div class="kf-pole"><label for="k-email" data-k="email"></label><input id="k-email" name="email" type="email" maxlength="100" autocomplete="email" aria-describedby="k-email-b"><p class="kf-blad" id="k-email-b"></p></div>
  </div>
  <div class="kf-pole"><label for="k-temat" data-k="temat"></label><select id="k-temat" name="temat" aria-describedby="k-temat-b"><option value="" data-k="wybierz"></option>${TEMATY.map(t => `<option value="${t}" data-k="${t}"></option>`).join('')}</select><p class="kf-blad" id="k-temat-b"></p></div>
  <div class="kf-pole"><label for="k-tresc" data-k="tresc"></label><textarea id="k-tresc" name="tresc" rows="6" maxlength="${MAKS}" aria-describedby="k-licznik k-tresc-b"></textarea><p class="kf-licznik" id="k-licznik"></p><p class="kf-blad" id="k-tresc-b"></p></div>
  <div class="kf-miod" aria-hidden="true"><label for="k-www">Website</label><input id="k-www" name="website" type="text" tabindex="-1" autocomplete="off"></div>
  <div class="kf-pole kf-spr" role="group" aria-labelledby="k-spr"><b id="k-spr" data-k="captcha"></b><div class="kf-captcha"></div><p class="kf-blad" id="k-captcha-b"></p></div>
  <button type="submit" class="kf-wyslij" data-k="wyslij"></button>
  <p class="kf-stan" role="status" aria-live="polite"></p>
  <p class="kf-info"><span data-k="info"></span> <a class="kf-pryw" href="https://bananajamagames.com/luna-vs-figaro/privacy.html" data-k="pryw"></a></p>
</form>
<div class="kf-ok" hidden tabindex="-1"><p class="kf-ok1" data-k="ok"></p><p class="kf-ok2"></p><button type="button" class="kf-nowa" data-k="nowa"></button></div>`;

let el, f, j = 'pl', stan = null, start = 0, wysylanie = false, dokad = '';
// proste = zamiast Turnstile jest dodawanie: bez klucza albo gdy wtyczka lub sieć blokuje Cloudflare.
let proste = !KLUCZE.turnstile, straz = 0;
let suma = [0, 0], tsId = null, tsLad = null, token = '';
const $ = s => el.querySelector(s);
const t = (k, ...w) => w.reduce((s, x, i) => s.replace('%' + (i + 1), x), T[j][k]);

function teksty() {
  for (const e of el.querySelectorAll('[data-k]')) e.textContent = t(e.dataset.k);
  $('.kf-pryw').href = $('.kf-pryw').href.split('#')[0] + '#' + j;
  if (LOKALNIE) {
    const brak = [!KLUCZE.web3forms && t('t_w3'), !KLUCZE.turnstile && t('t_ts')].filter(Boolean);
    $('.kf-test').hidden = !brak.length;
    $('.kf-test').textContent = t('test') + ': ' + brak.join(' • ');
  }
  licznik();
  for (const e of el.querySelectorAll('.kf-blad')) if (e.dataset.b) e.textContent = t(e.dataset.b);
  if (stan) powiedz(...stan);
  if (dokad) $('.kf-ok2').textContent = t('ok2', dokad);
  if (proste) $('.kf-captcha label').textContent = t('zadanie', ...suma);
  else if (tsId !== null) pokazTurnstile(); // widżet w nowym języku
  else $('.kf-captcha').textContent = t('czekaj_ts');
}
const licznik = () => { $('.kf-licznik').textContent = t('licznik', f.tresc.value.length, MAKS); };
function powiedz(klucz, rodzaj = '', ...w) {
  stan = klucz ? [klucz, rodzaj, ...w] : null;
  $('.kf-stan').textContent = klucz ? t(klucz, ...w) : '';
  $('.kf-stan').dataset.r = rodzaj;
}
function blad(pole, klucz) {
  const b = $(`#k-${pole}-b`);
  b.dataset.b = klucz ?? '';
  b.textContent = klucz ? t(klucz) : '';
  const p = $('#k-' + pole) ?? $('#k-wynik');
  if (klucz) p?.setAttribute('aria-invalid', 'true'); else p?.removeAttribute('aria-invalid');
}

/* ---- CAPTCHA: Turnstile albo (bez klucza) dodawanie ---- */
function noweZadanie() {
  suma = [2 + Math.floor(Math.random() * 8), 1 + Math.floor(Math.random() * 9)];
  $('.kf-captcha').innerHTML = '<label for="k-wynik"></label><input id="k-wynik" name="wynik" type="text" inputmode="numeric" maxlength="3" autocomplete="off" aria-describedby="k-captcha-b">';
  $('.kf-captcha label').textContent = t('zadanie', ...suma);
}
/** Turnstile nie działa (np. AdBlock): formularz ma działać dalej, więc pokazujemy dodawanie. */
function bezTurnstile() {
  clearTimeout(straz);
  if (proste) return;
  proste = true;
  token = '';
  try { if (tsId !== null) window.turnstile.remove(tsId); } catch { /* widżet już nie istnieje */ }
  tsId = null;
  noweZadanie();
  blad('captcha');
}
const pilnuj = () => { clearTimeout(straz); straz = setTimeout(bezTurnstile, BEZ_TURNSTILE); };
/** Skrypt Cloudflare ładujemy dopiero, gdy ktoś zaczyna pisać: samo oglądanie strony niczego tam nie wysyła. */
function wczytajTurnstile() {
  if (tsLad || proste) return;
  tsLad = true;
  pilnuj();
  const s = document.createElement('script');
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  s.onload = pokazTurnstile;
  s.onerror = bezTurnstile;
  document.head.append(s);
}
function pokazTurnstile() {
  if (proste) return;
  pilnuj();
  token = '';
  try {
    if (tsId !== null) window.turnstile.remove(tsId);
    $('.kf-captcha').textContent = '';
    tsId = window.turnstile.render($('.kf-captcha'), {
      sitekey: KLUCZE.turnstile, theme: 'dark', size: 'flexible', language: j, action: 'kontakt',
      callback: x => { clearTimeout(straz); token = x; blad('captcha'); },
      // Widżet prosi o kliknięcie: działa, tylko czeka na człowieka.
      'before-interactive-callback': () => clearTimeout(straz),
      'expired-callback': () => { token = ''; },
      'error-callback': () => { bezTurnstile(); return true; }
    });
  } catch { bezTurnstile(); }
}
function odNowa() {
  if (proste) return noweZadanie();
  token = '';
  if (tsId !== null) window.turnstile.reset(tsId);
}

/* ---- wysyłka ---- */
const zapytaj = (adres, o = {}) => fetch(adres, { ...o, signal: AbortSignal.timeout(15000), referrerPolicy: 'strict-origin-when-cross-origin', credentials: 'omit' });
async function mailem(d) {
  try {
    // Darmowy plan Web3Forms odrzuca wiadomość z tokenem Turnstile, więc dołączamy go tylko w planie Pro.
    // FormData zamiast JSON-a: przeglądarka nie wysyła wtedy zapytania wstępnego (OPTIONS), które Web3Forms odrzuca.
    const dane = new FormData();
    const pola = { access_key: KLUCZE.web3forms, subject: `[BananaJama] ${T.pl[d.temat]}: ${d.imie}`, from_name: 'BananaJama Games', name: d.imie, email: d.email, temat: T.pl[d.temat], message: d.tresc, jezyk: d.jezyk, ...(KLUCZE.web3formsPro && token && { 'cf-turnstile-response': token }) };
    for (const [k, w] of Object.entries(pola)) dane.append(k, w);
    const o = await zapytaj('https://api.web3forms.com/submit', { method: 'POST', headers: { Accept: 'application/json' }, body: dane });
    return o.ok && (await o.json()).success === true;
  } catch { return false; }
}
async function doBazy(d) {
  const id = Date.now() + '-' + crypto.getRandomValues(new Uint32Array(1))[0] % 1000000, teraz = { '.sv': 'timestamp' };
  try {
    for (let proba = 0; proba < 2; proba++) {
      // Reguły przyjmują jedną wiadomość na 10 sekund.
      if (proba) await new Promise(r => setTimeout(r, 10500 + Math.random() * 2000));
      const l = await zapytaj(BAZA + '/licznik_kontakt/n.json');
      if (!l.ok) return false;
      const n = await l.json() ?? 0;
      if (n >= MIEJSC) return false;
      const o = await zapytaj(BAZA + '/.json', { method: 'PATCH', body: JSON.stringify({ ['contact_web/' + id]: { ...d, czas: teraz, zalatwione: false }, licznik_kontakt: { n: n + 1, czas: teraz, ostatnia: id } }) });
      if (o.ok) return true;
      if (o.status !== 401) return false;
    }
  } catch { /* brak sieci */ }
  return false;
}
const pamiec = { get() { try { return +localStorage.getItem('kontakt') || 0; } catch { return 0; } }, set() { try { localStorage.setItem('kontakt', Date.now()); } catch { /* tryb prywatny */ } } };
let ostatnio = pamiec.get();

async function wyslij(e) {
  e.preventDefault();
  if (wysylanie) return;
  const d = { imie: f.imie.value.trim().replace(/\s+/g, ' '), email: f.email.value.trim(), temat: f.temat.value, tresc: f.tresc.value.trim(), jezyk: j };
  const zle = [];
  const spr = (pole, dobrze, klucz) => { blad(pole, dobrze ? undefined : klucz); if (!dobrze) zle.push(pole); };
  spr('imie', d.imie.length >= 2 && !/[<>]/.test(d.imie), 'e_imie');
  spr('email', /^[^@\s<>]+@[^@\s<>]+\.[a-z]{2,}$/i.test(d.email), 'e_email');
  spr('temat', TEMATY.includes(d.temat), 'e_temat');
  spr('tresc', d.tresc.length >= 10, 'e_tresc');
  if (!proste) { wczytajTurnstile(); spr('captcha', token, 'e_ts'); } else spr('captcha', f.wynik.value.trim() === String(suma[0] + suma[1]), 'e_captcha');
  if (zle.length) {
    // Samo Turnstile jeszcze pracuje: nie ma czego poprawiać, trzeba chwilę poczekać.
    if (!proste && zle[0] === 'captcha') { powiedz(null); return; }
    powiedz('e_popraw', 'zle');
    if (zle[0] === 'captcha') { noweZadanie(); blad('captcha', 'e_captcha'); }
    ($('#k-' + zle[0]) ?? $('#k-wynik'))?.focus();
    return;
  }
  // Pułapka: człowiek nie widzi tego pola. Bot dostaje „dziękujemy”, ale nic nie wysyłamy.
  if (f.website.value) return koniec(d.email);
  if (Date.now() - start < NAJSZYBCIEJ) return powiedz('e_szybko', 'zle');
  const jeszcze = Math.ceil((ostatnio + PRZERWA - Date.now()) / 1000);
  if (jeszcze > 0) return powiedz('e_przerwa', 'zle', Math.min(jeszcze, 60));
  wysylanie = true;
  $('.kf-wyslij').disabled = true;
  powiedz('wysylam');
  // Bez klucza albo przy awarii Web3Forms wiadomość ląduje w bazie, więc żadna nie ginie.
  const poszlo = (KLUCZE.web3forms && await mailem(d)) || await doBazy(d);
  wysylanie = false;
  $('.kf-wyslij').disabled = false;
  if (!poszlo) { odNowa(); return powiedz('e_siec', 'zle'); }
  ostatnio = Date.now();
  pamiec.set();
  koniec(d.email);
}
function koniec(email) {
  f.reset();
  odNowa();
  licznik();
  powiedz(null);
  dokad = email;
  $('.kf-ok2').textContent = t('ok2', dokad);
  f.hidden = true;
  $('.kf-ok').hidden = false;
  $('.kf-ok').focus();
}

return {
  wstaw(gdzie, jezyk = 'pl') {
    el = gdzie; j = jezyk;
    el.innerHTML = HTML;
    f = $('form');
    start = Date.now();
    if (proste) noweZadanie();
    else for (const z of ['focusin', 'input']) f.addEventListener(z, wczytajTurnstile);
    f.addEventListener('submit', wyslij);
    f.tresc.addEventListener('input', licznik);
    f.addEventListener('input', e => { const p = e.target.id.slice(2); if (['imie', 'email', 'temat', 'tresc'].includes(p) && $(`#k-${p}-b`).dataset.b) blad(p); });
    $('.kf-nowa').addEventListener('click', () => { $('.kf-ok').hidden = true; f.hidden = false; dokad = ''; start = Date.now(); f.imie.focus(); });
    teksty();
  },
  jezyk(nowy) { if (nowy !== j) { j = nowy; if (el) teksty(); } }
};
})();
// Miejsce oznaczone data-od-razu dostaje formularz natychmiast, zanim wczyta się reszta strony.
{
  const miejsce = document.querySelector('#formularz-kontaktowy[data-od-razu]');
  if (miejsce) window.Kontakt.wstaw(miejsce, ['pl', 'de', 'en'].includes(document.documentElement.lang) ? document.documentElement.lang : 'pl');
}
