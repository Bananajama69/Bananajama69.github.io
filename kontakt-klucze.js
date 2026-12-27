// ┌─────────────────────────────────────────────────────────────────────────┐
// │ TU WKLEJ SWOJE KLUCZE (między apostrofy). Działają od razu w obu        │
// │ miejscach: na stronie studia i w polityce prywatności gry.              │
// │ Oba klucze są jawne z założenia i mogą być w kodzie strony.             │
// │ NIGDY nie wklejaj tu „Secret Key” z Cloudflare.                         │
// └─────────────────────────────────────────────────────────────────────────┘
window.KONTAKT_KLUCZE = {
  // Web3Forms → Access Key. Pusty = wiadomości trafiają tylko do bazy Firebase (Panel Admina → Wiadomości).
  web3forms: '06ecfe89-913c-4b13-9210-bc8dc9e77437',
  // Zmień na true dopiero po wykupieniu Web3Forms Pro i wklejeniu Secret Key Turnstile w ich panelu.
  // W darmowym planie true zablokuje wysyłkę e-maili.
  web3formsPro: false,
  // Cloudflare Turnstile → Site Key. Pusty = zamiast Turnstile proste zadanie z dodawaniem.
  turnstile: '0x4AAAAAAHELz_EZUPZGpTXA'
};
