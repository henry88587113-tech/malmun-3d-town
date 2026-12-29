// 말문클릭 3D 한국어 타운 — 🎮 새 공간 13종 게임 문제 만들기 + 채점 + 화면 부품
//  · 문제은행: js/data/zone-bank.json (korean-click-flow 공개 문제은행 경량 정제 · ₩0 · 외부 유료 API 0)
//  · 모든 객관식 정답은 정확히 1개 — makeSession 단계에서 한 번 더 검증합니다.
//  · 문장 잇기 AI(SentenceChainAI)만 기존 무료 /api/tutor(tier:'free') 사용, 실패 시 규칙 폴백.
import { zt } from '../data/zone-i18n.js';
import { esc } from './i18n.js';

export const SCORE_RULES = { first: 100, oneWrong: 60, revealed: 20 };
export const RUSH_SECONDS = 60;
const LEVEL_INDEX = { b: 'beginner', i: 'intermediate', a: 'advanced' };
export const levelKey = (level) => LEVEL_INDEX[level] || 'beginner';

let bankPromise = null;
export function loadZoneBank() {
  if (!bankPromise) {
    bankPromise = fetch(new URL('../data/zone-bank.json?v=20261229-roulettecourse1', import.meta.url).href)
      .then((r) => { if (!r.ok) throw new Error('zone-bank ' + r.status); return r.json(); })
      .then((b) => validateBank(b));
  }
  return bankPromise;
}

// ---------- 유틸 ----------
export function shuffle(arr) { const a = [...(arr || [])]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export function pickN(arr, n) { return shuffle(arr).slice(0, n); }
export function normalizeKo(s) {
  let v = String(s == null ? '' : s);
  try { v = v.normalize('NFKC'); } catch (_) {}
  return v.replace(/[\s?!.,~。？！'’‘"“”]/g, '').trim().toLowerCase();
}
export function answerMatches(input, answers) {
  const mine = normalizeKo(input); if (!mine) return false;
  return (answers || []).some((a) => normalizeKo(a) === mine);
}
function stripPunct(s) { return String(s || '').normalize('NFC').replace(/[.,!?;:。、]/g, '').replace(/\s+/g, ' ').trim(); }
export function orderCorrect(tokens, placed, answer) {
  return stripPunct((placed || []).join(' ')) === stripPunct(answer || tokens.join(' '));
}

// 객관식 단일 정답 검증 — 정답이 정확히 1개가 아니면 그 문항은 버린다
function validChoice(opts) {
  if (!Array.isArray(opts) || opts.length < 2) return false;
  const texts = opts.map((o) => String(o.t ?? o).trim());
  if (texts.some((x) => !x) || new Set(texts).size !== texts.length) return false;
  return opts.filter((o) => o.correct).length === 1;
}
function validateBank(b) {
  const errs = [];
  const chk = (arr, label) => { for (const x of arr || []) { if (!validChoice(x.o.map((v) => ({ t: v, correct: v === x.a || v === x.s || v === x.key })))) errs.push(label + ':' + (x.id || '')); } };
  chk(b.listening?.beginner.map((x) => ({ ...x, a: x.s })) || [], 'listening');
  chk(b.tikitaka?.beginner || [], 'tikitaka');
  chk(b.fillblank?.beginner.map((x) => ({ ...x, o: [x.key, ...x.wr], a: x.key })) || [], 'fillblank');
  if (errs.length) console.warn('[zone-bank] 단일 정답 검증 제외', errs.length, errs.slice(0, 8));
  return b;
}

// ---------- 세션 만들기 ----------
export function makeSession(bank, game, level = 'b') {
  const lk = levelKey(level);
  const S = {
    game, level: level || 'b', round: 0, idx: 0, total: 1, score: 0, correctFirst: 0, wrongTotal: 0, hintsUsed: 0, review: [],
    wrong: 0, revealed: false, passed: false, fb: '', fbKind: '', hintShown: false, typed: '', item: null, opts: null, items: [],
    done: false, summary: '',
  };
  if (game === 'listening') {
    S.items = pickN((bank.listening[lk].length ? bank.listening[lk] : bank.listening.beginner), 5);
    S.total = S.items.length;
  } else if (game === 'dictation') {
    S.items = pickN((bank.dictation[lk].length ? bank.dictation[lk] : bank.dictation.beginner), 5);
    S.total = S.items.length;
  } else if (game === 'fillblank') {
    S.items = pickN((bank.fillblank[lk].length ? bank.fillblank[lk] : bank.fillblank.beginner), 5);
    S.total = S.items.length;
  } else if (game === 'transform') {
    S.items = pickN(bank.transform, 5);
    S.total = S.items.length;
  } else if (game === 'wrong') {
    S.items = pickN((bank.wrong[lk].length ? bank.wrong[lk] : bank.wrong.beginner), 5);
    S.total = S.items.length;
  } else if (game === 'typing') {
    S.items = pickN(bank.typing[lk] || bank.typing.beginner, 5);
    S.total = S.items.length;
  } else if (game === 'verbtyping') {
    S.items = pickN(bank.verbtyping[lk] || bank.verbtyping.beginner, 5);
    S.total = S.items.length;
  } else if (game === 'wordpuzzle') {
    S.items = pickN(bank.puzzle, 5);
    S.total = S.items.length;
  } else if (game === 'tikitaka') {
    S.items = pickN(bank.tikitaka[lk] || bank.tikitaka.beginner, 5);
    S.total = S.items.length;
  } else if (game === 'wordmatch') {
    S.rounds = pickN(bank.wordmatch.beginner, 3);
    S.total = S.rounds.length;
    setupMatchRound(S);
    return S;
  } else if (game === 'wordrush') {
    S.rush = { left: RUSH_SECONDS, hits: 0, combo: 0, best: 0, ended: false, pool: shuffle(bank.wordrush), qi: 0, item: null };
    S.total = 1; S.rush.item = S.rush.pool[0];
    return S;
  } else if (game === 'imageword') {
    S.images = pickN(bank.imageword, 2);
    S.total = S.images.length;
    setupImage(S);
    return S;
  } else if (game === 'sentencechain') {
    const starters = pickN(bank.chainStarter, 5);
    S.chain = { turns: [{ who: 'ai', text: starters[0].ko, starter: true }], nexts: starters.slice(1), turn: 0, input: '', busy: false, note: '', usedFallback: false };
    S.total = 5;
    return S;
  } else {
    throw new Error('unknown game ' + game);
  }
  setupQuestion(S);
  return S;
}

/** 다음 문제·라운드 준비 (존 화면이 부르는 공개 함수) */
export function setupNext(S) {
  if (S.game === 'wordmatch') { setupMatchRound(S); return; }
  if (S.game === 'imageword') { setupImage(S); return; }
  setupQuestion(S);
}

function setupQuestion(S) {
  const q = S.items[S.idx]; S.item = q; S.wrong = 0; S.revealed = false; S.passed = false; S.fb = ''; S.fbKind = ''; S.hintShown = false; S.typed = '';
  const g = S.game;
  if (g === 'listening') S.opts = shuffle(q.o.map((t) => ({ t, correct: t === q.s })));
  else if (g === 'fillblank') S.opts = shuffle([q.key, ...q.wr].map((t) => ({ t, correct: t === q.key })));
  else if (g === 'tikitaka') S.opts = shuffle(q.o.map((t) => ({ t, correct: t === q.a })));
  else if (g === 'wrong') S.opts = shuffle(q.o.map((t) => ({ t, correct: t === q.a })));
  else if (g === 'transform') {
    const forms = ['cur', 'past', 'fut', 'nan', 'nmot'];
    const ak = { past: 'past', future: 'fut', negative_an: 'nan', negative_mot: 'nmot', current: 'cur' }[q.rt] || 'past';
    const answer = q[ak];
    const others = shuffle(forms.filter((k) => k !== ak).map((k) => q[k])).slice(0, 3);
    S.opts = shuffle([answer, ...others].map((t) => ({ t, correct: t === answer })));
    S.tfAnswer = answer;
    S.tfEn = (q.en || {})[ak] || '';
  }
  if (S.opts && !validChoice(S.opts)) { S.opts = S.opts.map((o, i) => ({ ...o, correct: i === 0 })); }
}

function setupMatchRound(S) {
  const r = S.rounds[S.round];
  S.pairs = r.pairs.map((p, i) => ({ id: i, en: p.en, ko: p.ko }));
  S.left = shuffle(S.pairs.map((p) => p.id));
  S.right = shuffle(S.pairs.map((p) => p.id));
  S.matched = []; S.selEn = null; S.roundWrong = 0; S.roundDone = false; S.wrong = 0; S.fb = ''; S.fbKind = '';
}
function setupImage(S) {
  const q = S.images[S.idx];
  S.item = q; S.found = []; S.imgWrong = 0; S.wrong = 0; S.revealed = false; S.passed = false; S.fb = ''; S.fbKind = ''; S.hintShown = false; S.typed = '';
}

// ---------- 채점 도우미 ----------
export function pointsFor(wrong, revealed) { return revealed ? SCORE_RULES.revealed : wrong === 0 ? SCORE_RULES.first : SCORE_RULES.oneWrong; }

export function matchWordInPool(img, typed) {
  const n = normalizeKo(typed); if (!n) return null;
  for (const w of img.w || []) {
    if (normalizeKo(w) === n) return w;
    const als = (img.al || {})[w] || [];
    if (als.some((a) => normalizeKo(a) === n)) return w;
  }
  return null;
}
export function remainingFirstLetters(img, found) {
  return (img.w || []).filter((w) => !(found || []).includes(w)).map((w) => [...w][0]).join(' · ');
}

// ---------- 문장 잇기 AI (무료 /api/tutor · 실패 시 규칙 폴백) ----------
export const TUTOR_URL = 'https://younggo-voice-api.vercel.app/api/tutor';
export function hasHangul(s) { return /[\uAC00-\uD7A3]/.test(String(s || '')); }
export function hangulCount(s) { return (String(s || '').match(/[\uAC00-\uD7A3]/g) || []).length; }
function extractJson(txt) {
  const s = String(txt || '');
  const a = s.indexOf('{'); const b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(s.slice(a, b + 1)); } catch (_) { return null; }
}
export async function askChainAI({ prev, mine, timeoutMs = 6000 } = {}) {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (_) {} }, timeoutMs) : 0;
  try {
    const res = await fetch(TUTOR_URL, {
      method: 'POST', mode: 'cors', signal: ctrl ? ctrl.signal : undefined,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        site: 'malmun', tier: 'free', lang: 'ko', outputMode: 'raw', maxTokens: 200, temperature: 0.5,
        systemPrompt: 'You are a friendly Korean teacher for beginners. The learner continues a sentence chain. Reply in Korean only, very short and easy. Return ONLY JSON: {"reply":"<one short praise or gentle correction>","next":"<one short Korean sentence for the learner to continue>"}',
        messages: [{ role: 'user', content: `앞 문장: ${prev}\n내 문장: ${mine}` }],
      }),
    });
    if (!res.ok) return { ok: false };
    const body = await res.json().catch(() => null);
    if (!body || body.ok === false) return { ok: false };
    const raw = typeof body.reply === 'string' ? body.reply : (body.text || JSON.stringify(body));
    const j = extractJson(raw) || (body.next ? body : null);
    const reply = String((j && j.reply) || '').trim().slice(0, 120);
    let next = String((j && j.next) || '').trim().slice(0, 120);
    if (!reply && !next) return { ok: false };
    if (!next || !hasHangul(next)) next = '';
    return { ok: true, reply: reply || zt('c.fallback1'), next };
  } catch (_) {
    return { ok: false };
  } finally { if (timer) clearTimeout(timer); }
}

// ================================================================
// 화면 부품 — renderBody(S, ctx) / bindPanel(panel, S, ctx)
//   ctx: { zt, esc, speak(text,rate), stopSpeak(), sfx, toast, onCorrect(opts), onWrong(), onFollow(), rerender(), nextImage(), rushEnd(), chainSend(text), nextRound() }
// ================================================================
function optButtons(S, cls = 'col', extraCls = 'word2') {
  const locked = S.passed || S.revealed;
  return `<div class="sal-opts ${cls}" data-testid="zone-options">
    ${S.opts.map((o, i) => `<button type="button" class="sal-opt ${extraCls} ${S.passed && o.correct ? 'correct' : ''}" data-i="${i}" data-correct="${o.correct ? '1' : '0'}" ${locked ? 'disabled' : ''}>${extraCls === 'word' ? `<b>${esc(o.t)}</b>` : esc(o.t)}</button>`).join('')}
  </div>`;
}
function typeRow(S, { testid = 'zone-type' } = {}) {
  const locked = S.passed || S.revealed;
  return `<div class="sal-type-row">
    <input id="zone-type-input" class="sal-type-input" data-testid="${testid}-input" type="text" value="${esc(S.typed || '')}" placeholder="${esc(zt('b.inputPh'))}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" ${locked ? 'disabled' : ''}>
    <button type="button" class="sal-btn sal-btn-green sal-btn-big" id="zone-type-check" data-testid="${testid}-check" ${locked ? 'disabled' : ''}>${esc(zt('b.check'))}</button>
  </div>`;
}
function listenRow() {
  return `<div class="sal-listen-row" data-testid="zone-listen-row">
    <button type="button" class="sal-btn sal-btn-teal sal-btn-big" data-zone-listen="1" data-testid="zone-listen">${esc(zt('b.listen'))}</button>
    <button type="button" class="sal-btn sal-btn-ghost" data-zone-listen="0.75" data-testid="zone-listen-slow">${esc(zt('b.listenSlow'))}</button>
  </div>`;
}

export function renderBody(S, ctx) {
  const { zt: Z, esc: E } = ctx;
  const q = S.item;
  const g = S.game;
  if (g === 'listening') {
    return `<div class="sal-prompt">${E(Z('g.listenPrompt'))}</div>${listenRow()}
      <div class="sal-opts col" data-testid="zone-options">${S.opts.map((o, i) => `<button type="button" class="sal-opt word2 ${S.passed && o.correct ? 'correct' : ''}" data-i="${i}" data-correct="${o.correct ? '1' : '0'}" ${S.passed || S.revealed ? 'disabled' : ''}><b>${E(o.t)}</b></button>`).join('')}</div>`;
  }
  if (g === 'dictation') {
    return `<div class="sal-prompt">${E(Z('g.dictPrompt'))}</div>${listenRow()}${typeRow(S)}`;
  }
  if (g === 'fillblank') {
    const parts = String(q.st).split('___');
    return `<div class="sal-prompt">${E(Z('g.blankPrompt'))}</div>
      <div class="sal-sentence big"><span class="sal-sentence-ko">${E(parts[0])}<span class="sal-blank">___</span>${E(parts[1] || '')}</span></div>
      ${optButtons(S, 'row3', 'word')}`;
  }
  if (g === 'transform') {
    const show = q.rt === 'current' ? q.base : q.cur;
    const tr = q.rt === 'current' ? `${Z('tf.baseLabel')} · ${(q.en || {}).base || ''}` : `${(q.en || {}).cur || ''}`;
    return `<div class="sal-prompt">${E(Z('g.transformPrompt'))}</div>
      <div class="sal-note" data-testid="zone-task">🔄 ${E(Z('tf.' + q.rt))}</div>
      <div class="sal-sentence big"><span class="sal-sentence-ko">${E(show)}</span></div>
      <div class="sal-order-tr">${E(tr)}</div>
      ${optButtons(S, 'col', 'word2')}`;
  }
  if (g === 'wrong') {
    return `<div class="sal-prompt">${E(Z('g.wrongPrompt'))}</div>
      <div class="sal-note" data-testid="zone-instruction">${E(q.ins)}</div>
      ${optButtons(S, 'col', 'word2')}`;
  }
  if (g === 'typing') {
    return `<div class="sal-prompt">${E(Z('g.typingPrompt'))}</div>
      <div class="sal-type-mean" data-testid="zone-meaning">${E(Z('b.meaningLabel'))} → <b>${E(q.m)}</b></div>
      ${typeRow(S)}`;
  }
  if (g === 'verbtyping') {
    return `<div class="sal-prompt">${E(Z('g.verbPrompt'))}</div>
      <div class="sal-type-mean" data-testid="zone-meaning">🇺🇸 <b>${E(q.p)}</b> → 🇰🇷 ?</div>
      ${typeRow(S)}`;
  }
  if (g === 'wordpuzzle') {
    return `<div class="sal-prompt">${E(Z('g.puzzlePrompt'))}</div>
      <div class="sal-initials" data-testid="zone-initials">${E(q.ini)}</div>
      <div class="sal-order-tr">${E([q.h1, q.h2].filter(Boolean).join(' · '))}</div>
      ${typeRow(S)}`;
  }
  if (g === 'tikitaka') {
    const lines = String(q.p).split(/\n/);
    return `<div class="sal-prompt">${E(Z('g.tikiPrompt'))}</div>
      <div class="sal-sentence big"><span class="sal-sentence-ko">${lines.map((l) => E(l)).join('<br>')}</span></div>
      <div class="sal-opts col" data-testid="zone-options">${S.opts.map((o, i) => `<button type="button" class="sal-opt ${S.passed && o.correct ? 'correct' : ''}" data-i="${i}" data-correct="${o.correct ? '1' : '0'}" ${S.passed || S.revealed ? 'disabled' : ''}>${E(o.t)}</button>`).join('')}</div>`;
  }
  if (g === 'wordmatch') {
    const enCards = S.left.map((id) => { const p = S.pairs[id]; const done = S.matched.includes(id); return `<button type="button" class="sal-wm-card en ${S.selEn === id ? 'sel' : ''} ${done ? 'done' : ''}" data-side="en" data-id="${id}" ${done || S.roundDone ? 'disabled' : ''}>${E(p.en)}</button>`; }).join('');
    const koCards = S.right.map((id) => { const p = S.pairs[id]; const done = S.matched.includes(id); return `<button type="button" class="sal-wm-card ko ${done ? 'done' : ''}" data-side="ko" data-id="${id}" ${done || S.roundDone ? 'disabled' : ''}>${E(p.ko)}</button>`; }).join('');
    return `<div class="sal-prompt">${E(Z('g.matchPrompt'))}</div>
      <div class="sal-wm-meta" data-testid="zone-wm-meta">${E(Z('m.matched', { n: S.matched.length, total: S.pairs.length }))} · ${S.round + 1}/${S.total}</div>
      <div class="sal-wm-cols" data-testid="zone-wm"><div class="sal-wm-col">${enCards}</div><div class="sal-wm-col">${koCards}</div></div>`;
  }
  if (g === 'wordrush') {
    const r = S.rush;
    return `<div class="sal-prompt">${E(Z('g.rushPrompt'))}</div>
      <div class="sal-rush-bar" data-testid="zone-rush-bar"><span class="sal-chip timer ${r.left <= 10 ? 'low' : ''}" data-testid="zone-rush-time">⏱ ${Math.max(0, Math.ceil(r.left))}s</span><span class="sal-chip game" data-testid="zone-rush-hits">🔥 ${E(Z('r.hits', { n: r.hits }))}</span>${r.combo > 1 ? `<span class="sal-chip hinton">${E(Z('r.combo', { n: r.combo }))}</span>` : ''}</div>
      <div class="sal-type-mean" data-testid="zone-meaning"><b>${E(r.item ? r.item.en : '')}</b></div>
      <div class="sal-type-row">
        <input id="zone-type-input" class="sal-type-input" data-testid="zone-type-input" type="text" value="${esc(S.typed || '')}" placeholder="${esc(Z('b.inputPh'))}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" ${r.ended ? 'disabled' : ''}>
        <button type="button" class="sal-btn sal-btn-green sal-btn-big" id="zone-type-check" data-testid="zone-type-check" ${r.ended ? 'disabled' : ''}>${E(Z('b.check'))}</button>
      </div>
      <button type="button" class="sal-btn sal-btn-ghost sal-rush-skip" id="zone-rush-skip" data-testid="zone-rush-skip" ${r.ended ? 'disabled' : ''}>${E(Z('r.skip'))}</button>`;
  }
  if (g === 'imageword') {
    const img = S.item; const need = Math.max(0, (img.tc || 4) - S.found.length);
    return `<div class="sal-prompt">${E(Z('g.imagePrompt', { n: need }))}</div>
      <div class="sal-img-wrap"><img class="sal-img-word" data-testid="zone-img" src="${esc(img.img)}" alt="picture" loading="eager" decoding="async"></div>
      <div class="sal-found" data-testid="zone-found">${S.found.map((w) => `<span class="sal-found-chip">✅ ${E(w)}</span>`).join('')}</div>
      ${typeRow(S)}`;
  }
  if (g === 'sentencechain') {
    const c = S.chain;
    return `<div class="sal-prompt">${E(Z('g.chainPrompt'))}</div>
      <div class="sal-chain" data-testid="zone-chain">
        ${c.turns.map((t2) => `<div class="sal-chain-msg ${t2.who}">${t2.who === 'ai' ? `<span class="sal-chain-who">🎓 ${E(Z('c.aiReply'))}</span>` : `<span class="sal-chain-who">🙋 ${E(Z('c.me'))}</span>`}<div class="sal-chain-bubble">${E(t2.text)}</div></div>`).join('')}
        ${c.busy ? `<div class="sal-chain-msg ai"><span class="sal-chain-who">🎓 ${E(Z('c.aiReply'))}</span><div class="sal-chain-bubble">…</div></div>` : ''}
      </div>
      <div class="sal-note" data-testid="zone-chain-turn">${E(Z('c.turn', { i: Math.min(S.total, c.turn + 1), n: S.total }))} · ${E(Z('c.hintNext', { words: '그리고 · 그래서 · 하지만 · 그래도' }))}</div>
      <div class="sal-type-row">
        <input id="zone-type-input" class="sal-type-input" data-testid="zone-type-input" type="text" value="${esc(c.input || '')}" placeholder="${esc(Z('c.ph'))}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" ${c.busy || S.done ? 'disabled' : ''}>
        <button type="button" class="sal-btn sal-btn-green sal-btn-big" id="zone-type-check" data-testid="zone-type-check" ${c.busy || S.done ? 'disabled' : ''}>${E(Z('b.send'))}</button>
      </div>`;
  }
  return '';
}

export function bindPanel(panel, S, ctx) {
  const q = S.item;
  // 듣기 버튼
  panel.querySelectorAll('[data-zone-listen]').forEach((b) => b.addEventListener('click', () => {
    try { ctx.sfx.sfxTap(); } catch (_) {}
    let text = q.s || q.w || '';
    if (S.game === 'listening') text = q.s;
    if (S.game === 'dictation') text = q.s;
    ctx.speak(text, Number(b.dataset.zoneListen) || 1, S.game);
  }));
  // 객관식
  panel.querySelectorAll('.sal-opt[data-i]').forEach((b) => b.addEventListener('click', () => {
    if (S.passed || S.revealed) return;
    const i = Number(b.dataset.i); const o = S.opts[i]; if (!o) return;
    if (o.correct) ctx.onCorrect(); else ctx.onWrong();
  }));
  // 타이핑 계열 공통 확인
  const input = panel.querySelector('#zone-type-input');
  if (input) {
    input.addEventListener('input', () => { S.typed = input.value; if (S.chain) S.chain.input = input.value; });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submitTyped(); } });
  }
  panel.querySelector('#zone-type-check')?.addEventListener('click', submitTyped);
  function submitTyped() {
    if (S.passed || S.revealed || S.done) return;
    const el = panel.querySelector('#zone-type-input');
    const val = el ? el.value : (S.typed || '');
    S.typed = val;
    const g = S.game;
    if (g === 'dictation') {
      if (!normalizeKo(val)) return ctx.toast(zt('b.tryAgain'));
      if (answerMatches(val, [q.s])) ctx.onCorrect(); else ctx.onWrong();
    } else if (g === 'typing') {
      if (!normalizeKo(val)) return ctx.toast(zt('b.tryAgain'));
      if (answerMatches(val, [q.w])) ctx.onCorrect(); else ctx.onWrong();
    } else if (g === 'verbtyping') {
      if (!normalizeKo(val)) return ctx.toast(zt('b.tryAgain'));
      if (answerMatches(val, [q.a, ...(q.acc || [])])) ctx.onCorrect(); else ctx.onWrong();
    } else if (g === 'wordpuzzle') {
      if (!normalizeKo(val)) return ctx.toast(zt('b.tryAgain'));
      if (answerMatches(val, [q.w])) ctx.onCorrect(); else ctx.onWrong();
    } else if (g === 'wordrush') {
      if (S.rush.ended || !normalizeKo(val)) return;
      if (answerMatches(val, [S.rush.item.ko])) ctx.rushHit(); else ctx.rushMiss();
    } else if (g === 'imageword') {
      if (!normalizeKo(val)) return ctx.toast(zt('b.tryAgain'));
      const hit = matchWordInPool(q, val);
      if (hit) { if (S.found.includes(hit)) ctx.imageDup(hit); else ctx.imageHit(hit); }
      else ctx.imageMiss();
    } else if (g === 'sentencechain') {
      if (S.chain.busy || S.done) return;
      ctx.chainSend(val);
    }
  }
  // 단어 짝 맞추기
  if (S.game === 'wordmatch') {
    panel.querySelectorAll('.sal-wm-card').forEach((b) => b.addEventListener('click', () => {
      if (S.roundDone) return;
      const side = b.dataset.side; const id = Number(b.dataset.id);
      if (side === 'en') { S.selEn = id; ctx.sfx.sfxTap(); ctx.rerender(); return; }
      if (S.selEn === null) { ctx.wmHint(); return; }
      if (S.selEn === id) {
        S.matched.push(id); S.selEn = null; ctx.wmMatch(id);
      } else {
        S.roundWrong++; S.selEn = null; ctx.wmWrong();
      }
    }));
  }
  // 워드 러시 건너뛰기
  panel.querySelector('#zone-rush-skip')?.addEventListener('click', () => { if (!S.rush.ended) ctx.rushSkip(); });
}

// ---------- 피드백 · 힌트 · 정답 공개 HTML ----------
export function renderFeedback(S, ctx) {
  const { zt: Z, esc: E } = ctx;
  const q = S.item; const g = S.game;
  let html = '';
  if (S.fb) html += `<div class="sal-fb ${S.fbKind}" data-testid="zone-fb">${E(S.fb)}</div>`;
  if (!S.passed && !S.revealed && S.hintShown) {
    let hint = '';
    if (g === 'listening') hint = q.m || '';
    else if (g === 'dictation') hint = q.m ? `${Z('b.meaningLabel')}: ${q.m}` : (q.h || '');
    else if (g === 'fillblank') hint = q.h || q.m || '';
    else if (g === 'transform') hint = `${Z('tf.baseLabel')}: ${q.base}`;
    else if (g === 'wrong') hint = q.tr ? `${Z('b.meaningLabel')}: ${q.tr}` : (q.pr || '');
    else if (g === 'typing') hint = `${[...String(q.w)].map((c, i) => (i === 0 ? c : '＿')).join('')}`;
    else if (g === 'verbtyping') hint = `${[...String(q.a)].map((c, i) => (i === 0 ? c : '＿')).join('')} (${[...String(q.a)].length})`;
    else if (g === 'wordpuzzle') hint = q.h3 || q.h2 || '';
    else if (g === 'tikitaka') hint = q.h || '';
    else if (g === 'imageword') hint = `${Z('b.hint')}: ${remainingFirstLetters(q, S.found)}`;
    if (hint || g === 'wordpuzzle') html += `<div class="sal-hint" data-testid="zone-hint"><b>${E(Z('b.hint'))}</b><span>${E(hint)}</span></div>`;
  }
  return html;
}
export function renderReveal(S, ctx) {
  const { zt: Z, esc: E } = ctx;
  if (!S.revealed || S.passed) return '';
  const q = S.item; const g = S.game;
  let ans = ''; let sub = ''; let why = '';
  if (g === 'listening') { ans = q.s; sub = q.m || ''; }
  else if (g === 'dictation') { ans = q.s; sub = q.m || ''; }
  else if (g === 'fillblank') { ans = q.key; sub = q.full || ''; why = q.m || ''; }
  else if (g === 'transform') { ans = S.tfAnswer || ''; sub = S.tfEn || ''; }
  else if (g === 'wrong') { ans = q.a; sub = q.tr || ''; why = q.ex || ''; }
  else if (g === 'typing') { ans = q.w; sub = q.m || ''; }
  else if (g === 'verbtyping') { ans = q.a; sub = q.p || ''; }
  else if (g === 'wordpuzzle') { ans = q.w; sub = [q.h1, q.h3].filter(Boolean).join(' · '); }
  else if (g === 'tikitaka') { ans = q.a; sub = q.m || ''; why = q.ex ? `${q.ex}` : ''; }
  return `<div class="sal-reveal" data-testid="zone-reveal">
    <div class="sal-reveal-top"><span class="sal-reveal-tag">${E(Z('b.answer'))}</span><b class="sal-reveal-ans">${E(ans)}</b></div>
    ${sub ? `<div class="sal-reveal-tr">${E(sub)}</div>` : ''}
    ${why ? `<div class="sal-reveal-tip">${E(why)}</div>` : ''}
    <span class="sal-badge review">${E(Z('b.reviewLater'))}</span>
    <button type="button" class="sal-btn sal-btn-green sal-btn-big sal-follow" id="zone-follow" data-testid="zone-follow">${E(Z('b.follow'))}</button>
  </div>`;
}
export function renderPassed(S, ctx) {
  const { zt: Z, esc: E } = ctx;
  if (!S.passed) return '';
  const q = S.item; const g = S.game;
  let ans = ''; let sub = '';
  if (g === 'listening') { ans = q.s; sub = q.m || ''; }
  else if (g === 'dictation') { ans = q.s; sub = q.m || ''; }
  else if (g === 'fillblank') { ans = q.full || q.key; sub = q.m || ''; }
  else if (g === 'transform') { ans = S.tfAnswer || ''; sub = S.tfEn || ''; }
  else if (g === 'wrong') { ans = q.a; sub = q.ex || ''; }
  else if (g === 'typing') { ans = q.w; sub = q.m || ''; }
  else if (g === 'verbtyping') { ans = q.a; sub = q.p || ''; }
  else if (g === 'wordpuzzle') { ans = q.w; sub = [q.h1, q.h3].filter(Boolean).join(' · '); }
  else if (g === 'tikitaka') { ans = q.a; sub = q.exm || q.m || ''; }
  if (!ans) return '';
  return `<div class="sal-passed" data-testid="zone-passed"><div class="sal-passed-ans"><b>${E(ans)}</b>${sub ? `<span>${E(sub)}</span>` : ''}</div></div>`;
}
export function chipGameName(S, ctx) { const gn = { listening: '👂', dictation: '✍️', fillblank: '📝', transform: '🔄', wrong: '🔍', typing: '⌨️', verbtyping: '🖥️', wordrush: '🔥', wordmatch: '🃏', wordpuzzle: '🧩', imageword: '🎨', sentencechain: '💬', tikitaka: '🗣️' }[S.game] || '🎮'; return `${gn} ${ctx.zt('gn.' + S.game)}`; }
export { zt };
