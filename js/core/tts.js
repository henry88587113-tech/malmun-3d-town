// 말문클릭 3D 한국어 타운 — 한국어 발음 듣기 (브라우저 내장 음성 · 0원)
let voices = [];
let koVoice = null;

function load() {
  if (!('speechSynthesis' in window)) return;
  voices = window.speechSynthesis.getVoices() || [];
  const ko = voices.filter((v) => /^ko([-_]|$)/i.test(v.lang));
  koVoice = ko.find((v) => /female|yuna|heami|sora|지연|여/i.test(v.name)) || ko[0] || null;
}
if ('speechSynthesis' in window) {
  load();
  window.speechSynthesis.onvoiceschanged = load;
  try { window.speechSynthesis.getVoices(); } catch (_) {}
}

export function speak(text, { rate = 0.92 } = {}) {
  if (!('speechSynthesis' in window) || !text) return false;
  try {
    window.speechSynthesis.cancel();
    if (!koVoice) load();
    const u = new SpeechSynthesisUtterance(String(text));
    u.lang = 'ko-KR';
    if (koVoice) u.voice = koVoice;
    u.rate = rate; u.pitch = 1.05;
    window.speechSynthesis.speak(u);
    return true;
  } catch (_) { return false; }
}
export function stopSpeak() {
  try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (_) {}
}
export function ttsAvailable() { return 'speechSynthesis' in window; }
