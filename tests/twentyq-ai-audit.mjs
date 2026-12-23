// 말문클릭 3D 한국어 타운 — ❓ 대화형 AI 스무고개 감사 — `node tests/twentyq-ai-audit.mjs`
//  · 자유 질문 로컬 판정(먹는 거예요?→맞습니다, 동물이에요?→아닙니다, 사과예요?→정답입니다)
//  · 정답 추측 감지(한/영) · 로컬 22속성 매칭 · /api/tutor canonical 요청(tier free · outputMode canonical) · 응답 파서
//  · 정답 누설 가드(응답에 비밀 단어가 있으면 안전 문구로 교체 · 1글자 단어 오탐 방지)
//  · [hotfix] AI '정답입니다'/'correct' 판정 금지 — 승리는 로컬 정확 단어 매칭(isExactSecretWord)만
//  · [hotfix] sanitizeReply: 응답에 섞여 오는 JSON·괄호·따옴표·hasissues 찌꺼기 제거 + 바다/"집에서 사용하는 거야"→아닙니다 회귀
//  · TXT 영문 한글 누출 0 · 화면 필수 요소(인사·마이크·입력·정답 외치기·힌트 기본 접힘) · sw v28
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const b64 = (s) => 'data:text/javascript;base64,' + Buffer.from(s).toString('base64');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const dataUrl = b64(read('js/data/twentyq.js'));
const aiSrc = read('js/core/twentyq-ai.js').replace("from '../data/twentyq.js'", `from '${dataUrl}'`);
const aiUrl = b64(aiSrc);
const D = await import(dataUrl);
const A = await import(aiUrl);
const { WORDS, WORD_BY_ID, ATTRS } = D;

let pass = 0; const fails = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1;
  else fails.push(`${name}${detail ? ' — ' + detail : ''}`);
}
const HANGUL = /[\uac00-\ud7a3]/;
const apple = WORD_BY_ID.apple;

// ---------- 1) 정답 추측 감지 ----------
check('guess: 사과예요? → apple', A.detectGuess('사과예요?', WORDS)?.id === 'apple', String(A.detectGuess('사과예요?', WORDS)?.id));
check('guess: 사과! → apple', A.detectGuess('사과!', WORDS)?.id === 'apple');
check('guess: 정답은 사과예요 → apple', A.detectGuess('정답은 사과예요', WORDS)?.id === 'apple');
check('guess: 사과 일까요? → apple', A.detectGuess('사과 일까요?', WORDS)?.id === 'apple');
check('guess: Is it an apple? → apple', A.detectGuess('Is it an apple?', WORDS)?.id === 'apple');
check('guess: apple? → apple', A.detectGuess('apple?', WORDS)?.id === 'apple');
check('guess: 바나나예요? → banana', A.detectGuess('바나나예요?', WORDS)?.id === 'banana');
check('guess: 아이스크림이에요? → icecream', A.detectGuess('아이스크림이에요?', WORDS)?.id === 'icecream');
check('guess: Is it ice cream? → icecream', A.detectGuess('Is it ice cream?', WORDS)?.id === 'icecream');
check('guess: 동물이에요? → null', A.detectGuess('동물이에요?', WORDS) === null);
check('guess: 먹는 거예요? → null', A.detectGuess('먹는 거예요?', WORDS) === null);
check('guess: 사과는 빨개요? → null(질문)', A.detectGuess('사과는 빨개요?', WORDS) === null);
check('guess: Is it bigger than an apple? → null', A.detectGuess('Is it bigger than an apple?', WORDS) === null);

// ---------- 2) 로컬 22속성 폴백 판정 ----------
const jl = (text, lang = 'ko') => A.judgeLocal({ text, word: apple, lang, words: WORDS });
check('local KO: 먹는 거예요? → yes(맞습니다)', jl('먹는 거예요?').verdict === 'yes' && jl('먹는 거예요?').reply.includes('맞습니다'), JSON.stringify(jl('먹는 거예요?')));
check('local KO: 동물이에요? → no(아닙니다)', jl('동물이에요?').verdict === 'no' && jl('동물이에요?').reply.includes('아닙니다'), JSON.stringify(jl('동물이에요?')));
check('local KO: 사과예요? → correct(정답입니다)', jl('사과예요?').verdict === 'correct' && jl('사과예요?').reply.includes('정답입니다'), JSON.stringify(jl('사과예요?')));
check('local KO: 바나나예요? → no', jl('바나나예요?').verdict === 'no');
check('local KO: 빨간색이에요? → yes', jl('빨간색이에요?').verdict === 'yes');
check('local KO: 커요? → no', jl('커요?').verdict === 'no');
check('local KO: 집에 있어요? → no', jl('집에 있어요?').verdict === 'no');
check('local KO: 사람이에요? → maybe', jl('사람이에요?').verdict === 'maybe');
check('local EN: Can you eat it? → yes', jl('Can you eat it?', 'en').verdict === 'yes');
check('local EN: Is it an animal? → no', jl('Is it an animal?', 'en').verdict === 'no');
check('local EN: Is it red? → yes', jl('Is it red?', 'en').verdict === 'yes');
check('local EN: Is it an apple? → correct', jl('Is it an apple?', 'en').verdict === 'correct');
check('local EN: Is it a banana? → no', jl('Is it a banana?', 'en').verdict === 'no');

// 모든 단어: local 판정 응답에 비밀 단어 누설 0
for (const w of WORDS) {
  for (const q of ['먹는 거예요?', '동물이에요?', '사람이에요?', '커요?']) {
    const r = A.judgeLocal({ text: q, word: w, lang: 'ko', words: WORDS });
    check(`local ${w.id}: "${q}" 응답 누설 0`, !A.containsSecret(r.reply, w), r.reply);
  }
}

// ---------- 3) 프롬프트 ----------
const pKo = A.buildTwentyQPrompt(apple, 'ko');
const pEn = A.buildTwentyQPrompt(apple, 'en');
check('prompt KO: 비밀 단어 + 사실 표 포함', pKo.includes('사과') && pKo.includes('apple') && pKo.includes('음식이에요? → 예') && pKo.includes('동물이에요? → 아니요'));
check('prompt KO: 세 가지 판정 문구만 지시', pKo.includes('"맞습니다!"') && pKo.includes('"아닙니다!"') && pKo.includes('"조금 애매해요!"'));
check('prompt KO: 정답 판정 금지 지시', pKo.includes('정답 여부는 절대 네가 판정하지 마라') && pKo.includes('절대 쓰지 마라') && !pKo.includes('정답을 맞히면:'));
check('prompt KO: 정답 단어 직접 쓰기 금지', pKo.includes('절대로 reply') && pKo.includes('직접 쓰지 마라'));
check('prompt KO: 모순 없는 단일 JSON 계약(reply·tip) · canonical 문법지시 없음', !pKo.includes('correction 은') && !pKo.includes('has_issues": false') && !pKo.includes('절대 쓰지 마라. TTS') && pKo.includes('OUTPUT (JSON 객체 하나만') && pKo.includes('"reply"') && pKo.includes('"tip"'));
check('prompt EN: 세 가지 판정 문구만 지시', pEn.includes('"Yes!"') && pEn.includes('"No!"') && pEn.includes('"Maybe."') && !pEn.includes('"Correct!" when'));
check('prompt EN: 정답 판정 금지 지시', pEn.includes('NEVER decide whether a guess is right') && pEn.includes('NEVER write "Correct"'));
check('prompt EN: 정답 단어 직접 쓰기 금지', pEn.includes('NEVER write the secret word'));
check('prompt EN: 모순 없는 단일 JSON 계약(reply·tip) · canonical 문법지시 없음', !pEn.includes('Set correction to') && !pEn.includes('NEVER output JSON') && pEn.includes('OUTPUT (ONE JSON object only') && pEn.includes('"reply"') && pEn.includes('"tip"'));

// ---------- 4) 응답 파서 · 누설 가드 ----------
const parse = (body, lang = 'ko') => A.parseTQResponse(body, { lang, word: apple });
const rYes = parse({ ok: true, reply: '맞습니다! 또 물어보세요.', tip: '', nextQuestion: '' });
check('parse: 맞습니다 → yes', rYes && rYes.verdict === 'yes' && rYes.reply.startsWith('맞습니다!'), JSON.stringify(rYes));
const rNo = parse({ ok: true, reply: '아닙니다! 다른 특징을 물어보세요.', tip: '' });
check('parse: 아닙니다 → no', rNo && rNo.verdict === 'no');
const rMaybe = parse({ ok: true, reply: '조금 애매해요! 다른 질문으로 물어봐 주세요.', tip: '' });
check('parse: 조금 애매해요 → maybe', rMaybe && rMaybe.verdict === 'maybe');
const rCorr = parse({ ok: true, reply: '정답입니다! 정말 잘했어요!', tip: '' });
check('parse: AI 의 정답입니다 → correct 금지 (rejectedCorrect → 로컬 폴백)', rCorr && rCorr.verdict === null && rCorr.rejectedCorrect === true && rCorr.reply === '', JSON.stringify(rCorr));
const rNoPrefix = parse({ ok: true, reply: '그건 음식이 아니에요.', tip: '' });
check('parse: 첫 문구 없음 → 전체 키워드로 no 판정 + 접두 보정', rNoPrefix && rNoPrefix.verdict === 'no' && rNoPrefix.reply.startsWith('아닙니다!'), JSON.stringify(rNoPrefix));
const rPrefixAdd = parse({ ok: true, reply: '사과는 과일이에요.', tip: '' });
check('parse: 접두 없는 응답에도 판정 문구 보정', !!rPrefixAdd);
const rLeak = parse({ ok: true, reply: '아닙니다! 사과는 과일이에요.', tip: '사과가 무엇일까요?' });
check('parse: reply 누설 → 안전 문구 교체 + leaked', rLeak && rLeak.leaked === true && !rLeak.reply.includes('사과'), JSON.stringify(rLeak));
check('parse: tip 누설 → 마스킹', rLeak && !rLeak.tip.includes('사과'), rLeak && rLeak.tip);
const rLeakEn = A.parseTQResponse({ ok: true, reply: 'No! It is an apple.', tip: 'Is it apple?' }, { lang: 'en', word: apple });
check('parse EN: reply/tip 누설 → 마스킹', rLeakEn && !A.containsSecret(rLeakEn.reply, apple) && !A.containsSecret(rLeakEn.tip, apple), JSON.stringify(rLeakEn));
check('parse: ok:false → null', A.parseTQResponse({ ok: false, reply: '' }, { lang: 'ko', word: apple }) === null);
check('parse EN: Yes! → yes', A.parseTQResponse({ ok: true, reply: 'Yes! Ask me another question.' }, { lang: 'en', word: apple })?.verdict === 'yes');
check('parse EN: No, that\'s not it! → no', A.parseTQResponse({ ok: true, reply: "No, that's not it! Try again." }, { lang: 'en', word: apple })?.verdict === 'no');
check('parse EN: Correct! → correct 금지', (() => { const r = A.parseTQResponse({ ok: true, reply: 'Correct! Great job!' }, { lang: 'en', word: apple }); return r && r.verdict === null && r.rejectedCorrect === true; })());
check('parse EN: Maybe. → maybe', A.parseTQResponse({ ok: true, reply: 'Maybe. Try asking another way.' }, { lang: 'en', word: apple })?.verdict === 'maybe');

// ---------- 4-b) [hotfix] sanitizeReply · JSON 찌꺼기 제거 ----------
const leakShot = '정답입니다! [ {"hasissues":false,"original":"","corrected":"","issues":[]},"","" ]';
const leakLive = '[\n{"has_issues":false,"original":"","corrected":"","issues":[]},"",""\n]';
check('sanitize: 사용자 캡처 JSON 찌꺼기 제거', A.sanitizeReply(leakShot) === '정답입니다!', JSON.stringify(A.sanitizeReply(leakShot)));
check('sanitize: 라이브 canonical 배열 → 빈 문자열', A.sanitizeReply(leakLive) === '', JSON.stringify(A.sanitizeReply(leakLive)));
check('sanitize: 정상 문장은 그대로', A.sanitizeReply('아닙니다! 다른 특징을 물어보세요.') === '아닙니다! 다른 특징을 물어보세요.');
check('sanitize: 문장 중간 JSON 블록 제거', A.sanitizeReply('아닙니다! {"hasissues":false,"issues":[]} 또 물어보세요.') === '아닙니다! 또 물어보세요.', JSON.stringify(A.sanitizeReply('아닙니다! {"hasissues":false,"issues":[]} 또 물어보세요.')));
check('sanitize: reply JSON 객체에서 문장 복구', A.sanitizeReply('{"reply":"아닙니다! 다른 특징을 물어보세요.","correction":{}}') === '아닙니다! 다른 특징을 물어보세요.');
check('sanitize: 빈 배열·따옴표·역슬래시 찌꺼기 → 빈 문자열', A.sanitizeReply('[]') === '' && A.sanitizeReply('"" \\ [ ]') === '');
check('sanitize: 깨진 조각(hasissues:false) → 빈 문자열', A.sanitizeReply('아닙니다! "hasissues":false') === '', JSON.stringify(A.sanitizeReply('아닙니다! "hasissues":false')));
check('sanitize: 어떤 출력에도 JSON/괄호/hasissues 0', [leakShot, leakLive, '{"a":1}', '[1,2]', 'Yes! {"has_issues":true}'].every((x) => !/[\[\]{}"]|has_?issues/i.test(A.sanitizeReply(x))));
check('safeReplyText: 빈 문구 → 판정별 기본 문구', A.safeReplyText('', 'no', 'ko') === '아닙니다! 다른 특징을 물어보세요.' && A.safeReplyText(leakLive, 'yes', 'en') === 'Yes! Ask me another question.');
check('safeReplyText: non-correct 에 정답 문구 → 기본 문구 대체', A.safeReplyText('정답입니다!', 'no', 'ko') === '아닙니다! 다른 특징을 물어보세요.' && A.safeReplyText('Correct!', 'maybe', 'en') === 'Maybe… try asking another way.');

// ---------- 4-c) [hotfix] 바다(sea) 회귀 — '집에서 사용하는 거야' 는 반드시 아닙니다 ----------
const sea = WORD_BY_ID.sea;
const jSea = (text, lang = 'ko') => A.judgeLocal({ text, word: sea, lang, words: WORDS });
check('sea: 집에서 사용하는 거야 → no(아닙니다)', jSea('집에서 사용하는 거야').verdict === 'no' && jSea('집에서 사용하는 거야').reply.startsWith('아닙니다'), JSON.stringify(jSea('집에서 사용하는 거야')));
check('sea: 먹는 거야 → no(아닙니다)', jSea('먹는 거야').verdict === 'no' && jSea('먹는 거야').reply.startsWith('아닙니다'), JSON.stringify(jSea('먹는 거야')));
check('sea: 바다 → correct', jSea('바다').verdict === 'correct' && jSea('바다').reply.startsWith('정답입니다'));
check('sea: 바다예요? → correct', jSea('바다예요?').verdict === 'correct');
check('sea: 바다에 있어요? → correct 아님(부분 문자열 금지)', jSea('바다에 있어요?').verdict !== 'correct', JSON.stringify(jSea('바다에 있어요?')));
check('sea: Is it the sea? → correct', jSea('Is it the sea?', 'en').verdict === 'correct');
check('isExactSecretWord: 바다예요? → true / 집에서 사용하는 거야 → false / 바다에 있어요? → false', A.isExactSecretWord('바다예요?', sea) === true && A.isExactSecretWord('집에서 사용하는 거야', sea) === false && A.isExactSecretWord('바다에 있어요?', sea) === false);

const fakeReply = (reply, tip = '') => async () => ({ ok: true, json: async () => ({ ok: true, reply, tip, nextQuestion: '' }) });
const leakAiSea = await A.askTwentyQAI({ word: sea, lang: 'ko', userText: '집에서 사용하는 거야', words: WORDS, fetchImpl: fakeReply(leakLive), timeoutMs: 500 });
check('askAI sea: 라이브 JSON 배열 응답 → 아닙니다 로컬 폴백 + 찌꺼기 0', leakAiSea && leakAiSea.verdict === 'no' && leakAiSea.reply.startsWith('아닙니다') && !/[\[\]{}"]|has_?issues/i.test(leakAiSea.reply), JSON.stringify(leakAiSea));
const corrAiSea = await A.askTwentyQAI({ word: sea, lang: 'ko', userText: '집에서 사용하는 거야', words: WORDS, fetchImpl: fakeReply(leakShot), timeoutMs: 500 });
check('askAI sea: AI 가 정답입니다! 를 내놔도 → 승리 아님 (아닙니다)', corrAiSea && corrAiSea.verdict === 'no' && corrAiSea.source === 'ai-rejected' && corrAiSea.reply.startsWith('아닙니다') && !/정답|\[|hasissues/i.test(corrAiSea.reply), JSON.stringify(corrAiSea));
const corrAiGuess = await A.askTwentyQAI({ word: sea, lang: 'ko', userText: '바다예요?', words: WORDS, fetchImpl: fakeReply('정답입니다! 정말 잘했어요!'), timeoutMs: 500 });
check('askAI sea: "바다예요?" (로컬 정확 매칭) → correct', corrAiGuess && corrAiGuess.verdict === 'correct' && corrAiGuess.reply.startsWith('정답입니다'), JSON.stringify(corrAiGuess));
const corrAiWord = await A.askTwentyQAI({ word: sea, lang: 'ko', userText: '바다', words: WORDS, fetchImpl: fakeReply('정답입니다!'), timeoutMs: 500 });
check('askAI sea: "바다" → correct', corrAiWord && corrAiWord.verdict === 'correct');
const cleanAiSea = await A.askTwentyQAI({ word: sea, lang: 'ko', userText: '집에서 사용하는 거야', words: WORDS, fetchImpl: fakeReply('아닙니다! 다른 특징을 물어보세요.'), timeoutMs: 500 });
check('askAI sea: 정상 아닙니다 응답 → source ai · no', cleanAiSea && cleanAiSea.verdict === 'no' && cleanAiSea.source === 'ai' && cleanAiSea.reply === '아닙니다! 다른 특징을 물어보세요.', JSON.stringify(cleanAiSea));

// 1글자 정답 단어("해"·"별"·"눈") 오탐 방지
check('containsSecret: "해" — 애매해요! 는 누설 아님', A.containsSecret('조금 애매해요! 다른 질문으로 물어봐 주세요.', WORD_BY_ID.sun) === false);
check('containsSecret: "해" — "해예요?" 는 누설', A.containsSecret('정답은 해예요!', WORD_BY_ID.sun) === true);
check('containsSecret: "해" — "해가 있어요" 는 누설', A.containsSecret('맞습니다! 해가 있어요.', WORD_BY_ID.sun) === true);
check('containsSecret: sun — sunflower 는 누설 아님', A.containsSecret('No! Sunflowers are plants.', WORD_BY_ID.sun) === false);
check('containsSecret: sun — "the sun" 은 누설', A.containsSecret('Yes! It is the sun.', WORD_BY_ID.sun) === true);
check('parse: 해 단어에 "애매해요" 응답 → 누설 아님 유지', (() => {
  const r = A.parseTQResponse({ ok: true, reply: '조금 애매해요! 다른 질문으로 물어봐 주세요.' }, { lang: 'ko', word: WORD_BY_ID.sun });
  return r && r.leaked === false && r.verdict === 'maybe' && r.reply.startsWith('조금 애매해요');
})());

// ---------- 5) askTwentyQAI 요청 계약 ----------
let captured = null;
const fakeFetch = async (url, opts) => {
  captured = { url, opts, body: JSON.parse(opts.body) };
  return { ok: true, json: async () => ({ ok: true, reply: '맞습니다! 또 물어보세요.', tip: '', nextQuestion: '' }) };
};
const aiRes = await A.askTwentyQAI({
  word: apple, lang: 'ko', userText: '먹는 거예요?',
  history: [{ role: 'user', content: '동물이에요?' }, { role: 'assistant', content: '아닙니다! 다른 특징을 물어보세요.' }],
  words: WORDS, fetchImpl: fakeFetch, timeoutMs: 1000,
});
check('askAI: 요청 URL', captured && captured.url === A.TQ_AI_URL);
check('askAI: POST JSON', captured && captured.opts.method === 'POST' && captured.opts.headers['Content-Type'] === 'application/json');
check('askAI: site malmun · tier free · outputMode raw(지시문 자체 JSON 계약)', captured && captured.body.site === 'malmun' && captured.body.tier === 'free' && captured.body.outputMode === 'raw', JSON.stringify(captured && captured.body && { site: captured.body.site, tier: captured.body.tier, outputMode: captured.body.outputMode }));
check('askAI: lang ko · maxTokens', captured && captured.body.lang === 'ko' && captured.body.maxTokens === A.TQ_AI_MAX_TOKENS);
check('askAI: systemPrompt 에 비밀 단어·판정 지시', captured && captured.body.systemPrompt.includes('사과') && captured.body.systemPrompt.includes('맞습니다!'));
check('askAI: messages = 기록 + 현재 질문', captured && captured.body.messages.length === 3 && captured.body.messages[2].content === '먹는 거예요?' && captured.body.messages[0].role === 'user');
check('askAI: 응답 파싱 결과', aiRes && aiRes.verdict === 'yes' && aiRes.source === 'ai', JSON.stringify(aiRes));
// 실패 시 null
const failRes = await A.askTwentyQAI({ word: apple, lang: 'ko', userText: '먹어요?', words: WORDS, fetchImpl: async () => { throw new Error('net'); }, timeoutMs: 200 });
check('askAI: 네트워크 실패 → null (로컬 폴백)', failRes === null);
const badRes = await A.askTwentyQAI({ word: apple, lang: 'ko', userText: '먹어요?', words: WORDS, fetchImpl: async () => ({ ok: false, status: 500 }), timeoutMs: 200 });
check('askAI: HTTP 실패 → null', badRes === null);

// ---------- 6) 화면 TXT · 필수 요소 ----------
const src = read('js/screens/twentyq.js');
const txMatch = src.match(/const TXT = (\{[\s\S]*?\n\});/);
check('twentyq.js TXT 표 파싱', !!txMatch);
if (txMatch) {
  const TXT = new Function(`return ${txMatch[1]}`)();
  const bad = [];
  for (const [k, row] of Object.entries(TXT)) {
    if (!Array.isArray(row) || row.length !== 2 || !row[0] || !row[1]) bad.push('len:' + k);
    else if (HANGUL.test(row[1])) bad.push('hangul:' + k);
  }
  check('TXT: [ko, en] 2개 모두 존재', bad.filter((x) => x.startsWith('len:')).length === 0, bad.join(','));
  check('TXT EN: 한글 누출 0', bad.filter((x) => x.startsWith('hangul:')).length === 0, bad.join(','));
  check('TXT greet KO: 요구 인사 원문', TXT.greet[0].includes('스무고개에 온 걸 환영합니다') && TXT.greet[0].includes('저는 저만 답을 알고 있습니다') && TXT.greet[0].includes('질문을 해 주세요'));
  check('TXT greet EN', TXT.greet[1].includes('Welcome to 20 Questions') && TXT.greet[1].includes('Ask me'));
  check('TXT: 판정 배지 4종', TXT.verdictYes[0].includes('맞습니다') && TXT.verdictNo[0].includes('아닙니다') && TXT.verdictMaybe[0].includes('애매해요') && TXT.verdictCorrect[0].includes('정답입니다'));
  check('TXT: 말로 질문 · 정답 외치기 · 힌트', TXT.mic[0].includes('말로 질문하기') && TXT.shout[0].includes('정답 외치기') && TXT.hintToggle[0].includes('질문 예시 힌트'));
  check('TXT: 남은 질문 {n}/{m}', TXT.remaining[0].includes('남은 질문') && TXT.remaining[1].includes('Questions left'));
  check('TXT: 힌트 예시에 구체 단어(정답 후보) 없음', [TXT.hint1[0], TXT.hint2[0], TXT.hint3[0], TXT.hint4[0], TXT.hint5[0], TXT.hint6[0]].every((q) => !WORDS.some((w) => q.toLowerCase().includes(w.ko.toLowerCase()))));
}
check('screen: /api/tutor 대화형 모듈 연결', src.includes('askTwentyQAI') && src.includes('judgeLocal') && src.includes('detectGuess') && src.includes('twentyq-ai.js'));
check('screen: [hotfix] sanitizeReply·safeReplyText·isExactSecretWord 로 화면·TTS 전 검열', src.includes('safeReplyText(res.reply') && src.includes('sanitizeReply(res.tip') && src.includes("verdict === 'correct' && !isExactSecretWord(text, word)"));
check('screen: 음성 인식(SpeechRecognition) 연결', src.includes('SpeechRecognition') && src.includes("'ko-KR'") && src.includes("'en-US'"));
check('screen: TTS 성우 + speechSynthesis 폴백', src.includes('neuralSpeak') && src.includes('speechSynthesis'));
check('screen: 힌트 패널은 기본 접힘 (S.hintOpen ? … : \'\')', src.includes("${S.hintOpen ? hintPanelHtml() : ''}") && !/view === 'chat'[\s\S]{0,400}hintPanelHtml\(\)/.test(src));
check('screen: 대화형 화면에 질문 블록(qgrid) 없음', (() => {
  const m = src.match(/function chatHtml\(\)[\s\S]*?\n  \}\n/);
  return !!m && !m[0].includes('tq-qbtn') && !m[0].includes('tq-qgrid') && !m[0].includes('tq-qbank');
})());
check('screen: 1:1 대결(블록 모드) 유지', src.includes('function playHtml()') && src.includes('beginAiTurnIfNeeded') && src.includes('tq-tab-duel'));
check('screen: 남은 질문 20/20 표시', src.includes("data-testid=\"tq-remaining\"") && src.includes("tx('remaining'"));
check('screen: 결과 카드에 대화 기록 포함', src.includes('data-testid="tq-history"'));

// ---------- 7) sw.js · app.js ----------
const sw = read('sw.js');
check('sw.js: v33 scramble1 캐시 버전', sw.includes("malmun3d-v36-2026-12-23-tikitaka1"));
check('sw.js: twentyq-ai.js 캐시 목록', sw.includes('twentyq-ai.js'));
check('app.js: twentyq.js 캐시 버스터', read('js/app.js').includes("screens/twentyq.js?v=20261222-twentyq-hotfix"));

// ---------- 결과 ----------
console.log(`\n📊 대화형 스무고개 AI 감사: PASS ${pass} / FAIL ${fails.length}`);
if (fails.length) {
  console.log(`\n❌ FAIL ${fails.length}건`);
  fails.slice(0, 60).forEach((f) => console.log('  - ' + f));
  process.exit(1);
} else {
  console.log('✅ PASS');
}
