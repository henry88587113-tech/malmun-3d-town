// 말문클릭 3D 한국어 타운 — 한국어 발음 듣기 (성우 음성 neural TTS 1순위 · 브라우저 TTS 자동 폴백)
// · 1순위: younggo-voice-api 성우 음성 (ko-KR-SunHiNeural · 0원)
// · 3초 타임아웃·오프라인·오류 → 즉시 브라우저 내장 speechSynthesis 폴백 (게임이 막히지 않음)
// · 기본 0.92배속 → 성우 서버 rate 파라미터(-8%)로 반영
import { neuralSpeak, stopNeural, cleanForSpeech } from './neural-tts.js?v=20261229-roulettecourse1';
import * as bgm from './bgm.js?v=20261229-roulettecourse1';

let koVoice = null;
let seq = 0;
let ttsHold = null; // 🎵 BGM 덕킹(3.5%) 해제 함수 — 성우/브라우저 음성 재생 중에만 유지
function releaseTtsHold() { if (ttsHold) { const r = ttsHold; ttsHold = null; try { r(); } catch (_) {} } }

function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const voices = window.speechSynthesis.getVoices() || [];
  const ko = voices.filter((v) => /^ko([-_]|$)/i.test(v.lang));
  koVoice = ko.find((v) => /female|yuna|heami|sora|지연|여/i.test(v.name)) || ko[0] || null;
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
  try { window.speechSynthesis.getVoices(); } catch (_) {}
}

export function ttsAvailable() {
  if (typeof window === 'undefined') return false;
  return ('speechSynthesis' in window) || (typeof fetch === 'function');
}

export function stopSpeak() {
  seq += 1;
  try { stopNeural(); } catch (_) {}
  try { if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (_) {}
  releaseTtsHold();
}

/** 2순위: 브라우저 내장 음성 (기존 동작 그대로 — 성우 음성 실패 시 즉시 폴백) */
function browserSpeak(clean, rate, alive) {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !clean) { resolve(false); return; }
    if (!alive()) { resolve(false); return; }
    try {
      window.speechSynthesis.cancel();
      if (!koVoice) loadVoices();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = 'ko-KR';
      if (koVoice) u.voice = koVoice;
      u.rate = rate;
      u.pitch = 1.05;
      let done = false;
      const finish = (ok) => { if (done) return; done = true; resolve(ok); };
      u.onend = () => finish(true);
      u.onerror = () => finish(false);
      window.speechSynthesis.speak(u);
      // 일부 브라우저(헤드리스·음성 없음)는 onend 가 오지 않음 → 글자 수 기준으로 안전 종료
      const guard = Math.min(14000, 1200 + (clean.length * 260) / Math.max(0.5, rate));
      setTimeout(() => finish(true), guard);
    } catch (_) { resolve(false); }
  });
}

/**
 * @param {string} text
 * @param {{rate?: number}} opts  기본 0.92배속
 * @returns {Promise<boolean>} 실제 발화를 시작했으면 true
 */
export function speak(text, { rate = 0.92 } = {}) {
  const clean = cleanForSpeech(text);
  const r = Number(rate) || 0.92;
  const meta = { text: clean, lang: 'ko-KR', rate: r, tag: '', ts: Date.now(), engine: '' };
  try { window.__m3dLastTts = meta; } catch (_) {}
  if (!clean) return Promise.resolve(false);

  stopSpeak(); // 이전 성우 음성·브라우저 음성 모두 중단 (겹침 방지)
  const my = ++seq;
  const alive = () => my === seq;
  // 🎵 듣기/성우 재생 중에는 BGM 을 3.5% 로 부드럽게 낮춘다 (끝나면 복귀)
  releaseTtsHold();
  let hold = null;
  try { hold = bgm.holdTts(Math.min(30000, 1500 + clean.length * 400)); ttsHold = hold; } catch (_) { hold = null; }
  const doneHold = () => { if (hold && ttsHold === hold) ttsHold = null; if (hold) { try { hold(); } catch (_) {} } };

  return (async () => {
    // 1순위: 성우 음성 (younggo-voice-api)
    let result = 'failed';
    const onPlay = () => { try { meta.engine = 'neural'; } catch (_) {} };
    try { result = await neuralSpeak(clean, { lang: 'ko-KR', rate: r, onPlay }); } catch (_) { result = 'failed'; }
    if (!alive() || result === 'cancelled') { doneHold(); return false; }
    if (result === 'neural') {
      try { meta.engine = 'neural'; } catch (_) {}
      doneHold();
      return true;
    }
    if (result === 'empty') { doneHold(); return false; }
    // 2순위: 브라우저 내장 음성 — 오프라인·타임아웃·오류 시 즉시 폴백
    try { meta.engine = 'browser'; } catch (_) {}
    const spoke = await browserSpeak(clean, r, alive);
    doneHold();
    if (!spoke && alive()) {
      // 🚨 성우 음성·브라우저 음성 모두 실패 — 관제탑 「사용자 실시간 막힘」에 신고
      try { if (typeof window !== 'undefined' && typeof window.bmnReportUserBlock === 'function') window.bmnReportUserBlock({ action: 'voice', code: 'tts-failed', message: '음성 재생 실패(성우+브라우저 모두)' }); } catch (_) {}
    }
    return spoke;
  })();
}
