// 말문 월드 verbs.json v2 자동 감사 테스트 — `node tests/verbs-audit.mjs`
//  · 스키마 · 중복 0 · 시제 3형태(180표현) · 음절 블록 재구성 · 불규칙 활용 전수 · 로마자 · 7개국어 EN 한글 누출 0 · 모션 템플릿/소품 존재
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'js/data/verbs.json'), 'utf8'));
const avatarSrc = fs.readFileSync(path.join(ROOT, 'js/three/avatar.js'), 'utf8');
// i18n-dict.js 는 package.json type 없이 브라우저 ESM 으로만 쓰이므로 data: URL ESM 으로 읽어 검사
const dictSrc = fs.readFileSync(path.join(ROOT, 'js/data/i18n-dict.js'), 'utf8');
const dictMod = await import('data:text/javascript;base64,' + Buffer.from(dictSrc, 'utf8').toString('base64'));
const DICT = dictMod.DICT;

let pass = 0; const fails = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1;
  else fails.push(`${name}${detail ? ' — ' + detail : ''}`);
}
const LANGS = ['ko', 'en', 'ja', 'zh', 'vi', 'id', 'es'];
const TENSES = ['present', 'past', 'future'];
const HANGUL = /[\uac00-\ud7a3]/;

// ---------- 1) 스키마 & 개수 ----------
check('schemaVersion === 2', data.schemaVersion === 2);
check('10 packs', data.packs.length === 10, String(data.packs.length));
const flat = data.packs.flatMap((p) => p.verbs || []);
check('60 verbs', flat.length === 60, String(flat.length));
check('pack ids 1..10 sequential', data.packs.every((p, i) => p.id === i + 1));
check('each pack has 6 verbs', data.packs.every((p) => p.verbs.length === 6));
check('each pack title/subtitle 7 langs', data.packs.every((p) => p.title.length === 7 && p.subtitle.length === 7 && p.title.every(Boolean)));
const ids = flat.map((v) => v.id);
check('unique verb ids (60)', new Set(ids).size === 60);
const presentKos = flat.map((v) => v.tenses?.present?.ko);
check('unique present forms (60)', new Set(presentKos).size === 60, presentKos.filter((x, i) => presentKos.indexOf(x) !== i).join(','));
// 기존 1~3팩 18동사 유지
const legacy18 = ['wake_up','wash_up','brush_teeth','eat','drink','put_on','run','walk','sit','sleep','buy','meet','call','answer','speak','ask','read','laugh'];
check('legacy 18 verbs preserved in packs 1-3', legacy18.every((id) => data.packs.slice(0, 3).flatMap((p) => p.verbs.map((v) => v.id)).includes(id)));

// ---------- 2) 모션 템플릿·소품 존재 (avatar.js 실제 정의 기준) ----------
const metaBlock = avatarSrc.slice(avatarSrc.indexOf('const TPL_META = {'), avatarSrc.indexOf('/** 재사용 모션 템플릿 재생'));
const tplNames = new Set([...metaBlock.matchAll(/\b([A-Z][A-Z0-9_]+)\s*:\s*\{/g)].map((m) => m[1]));
const animBlock = avatarSrc.slice(avatarSrc.indexOf('const TPL_ANIMS = {'), avatarSrc.indexOf('Object.entries(TPL_ANIMS)'));
const animNames = new Set([...animBlock.matchAll(/^\s{4}([A-Z_]+):\s*\(p, ph/gm)].map((m) => m[1]));
check('avatar TPL_META has >= 57 templates', tplNames.size >= 57, String(tplNames.size));
check('every template in TPL_META has TPL_ANIMS', [...tplNames].every((n) => animNames.has(n)));
// 소품: `const props = {...}` 와 `Object.assign(props, {...})` 의 키(축약형 포함)를 정확히 파싱
function parsePropNames() {
  const out = new Set(['none', 'chair']);
  const pStart = avatarSrc.indexOf('const props = {');
  const pEnd = avatarSrc.indexOf('};', pStart);
  const pBlock = avatarSrc.slice(pStart + 'const props = {'.length, pEnd);
  for (const part of pBlock.split(',')) {
    const t = part.trim();
    if (!t) continue;
    const m = t.match(/^([a-zA-Z_]\w*)\s*:/);
    if (m) out.add(m[1]);
    else if (/^[a-zA-Z_]\w*$/.test(t)) out.add(t);
  }
  const aStart = avatarSrc.indexOf('Object.assign(props, {');
  const aEnd = avatarSrc.indexOf('});', aStart);
  const aBlock = avatarSrc.slice(aStart + 'Object.assign(props, {'.length, aEnd).replace(/\n/g, ' ');
  for (const part of aBlock.split(',')) {
    const t = part.trim();
    if (!t) continue;
    const m = t.match(/^([a-zA-Z_]\w*)\s*:/);
    if (m) out.add(m[1]);
    else if (/^[a-zA-Z_]\w*$/.test(t)) out.add(t);
  }
  return out;
}
const realPropKeys = parsePropNames();
for (const v of flat) {
  check(`${v.id}: motionTemplate ${v.motionTemplate} defined`, tplNames.has(v.motionTemplate) && animNames.has(v.motionTemplate));
  if (['none', 'chair'].includes(v.prop)) continue;
  check(`${v.id}: prop ${v.prop} defined in avatar props`, realPropKeys.has(v.prop));
}

// ---------- 3) 시제 3형태 · 음절 블록 · 로마자 · 7개국어 ----------
for (const v of flat) {
  check(`${v.id}: ko/roman alias = present`, v.ko === v.tenses.present.ko && v.roman === v.tenses.present.roman);
  check(`${v.id}: mean 7 langs`, LANGS.every((lg) => typeof v.mean[lg] === 'string' && v.mean[lg].trim().length > 0));
  for (const lg of LANGS) if (lg !== 'ko') check(`${v.id}: mean.${lg} no Hangul leak`, !HANGUL.test(v.mean[lg]), v.mean[lg]);
  check(`${v.id}: 3 distractorIds valid`, Array.isArray(v.distractorIds) && v.distractorIds.length === 3 && new Set(v.distractorIds).size === 3 && !v.distractorIds.includes(v.id) && v.distractorIds.every((d) => ids.includes(d)));
  for (const tn of TENSES) {
    const tt = v.tenses[tn];
    check(`${v.id}.${tn}: exists`, !!tt && typeof tt.ko === 'string' && tt.ko.length > 0 && typeof tt.roman === 'string' && tt.roman.length > 0);
    if (!tt) continue;
    check(`${v.id}.${tn}: roman ascii only`, /^[a-z0-9 ]+$/.test(tt.roman), tt.roman);
    check(`${v.id}.${tn}: roman words match ko`, (tt.roman.match(/ /g) || []).length === tt.ko.split(/\s+/).length - 1, `${tt.ko} / ${tt.roman}`);
    check(`${v.id}.${tn}: syllables are single Hangul chars`, Array.isArray(tt.syllables) && tt.syllables.every((s) => /^[\uac00-\ud7a3]$/.test(s)), JSON.stringify(tt.syllables));
    check(`${v.id}.${tn}: syllables join = ko (no spaces)`, tt.syllables.join('') === tt.ko.replace(/\s/g, ''), `${tt.syllables.join('')} vs ${tt.ko}`);
    const rebuilt = tt.syllables.map((s, i) => (tt.breaks.includes(i) ? ' ' : '') + s).join('');
    check(`${v.id}.${tn}: breaks reconstruct ko`, rebuilt === tt.ko, `"${rebuilt}" vs "${tt.ko}"`);
    check(`${v.id}.${tn}: breaks sorted/unique/in range`, Array.isArray(tt.breaks) && tt.breaks.every((b, i) => b > 0 && b < tt.syllables.length && (i === 0 || b > tt.breaks[i - 1])));
    check(`${v.id}.${tn}: 1-2 blockDistractors, not in syllables`, tt.blockDistractors.length >= 1 && tt.blockDistractors.length <= 2 && tt.blockDistractors.every((b) => /^[\uac00-\ud7a3]$/.test(b) && !tt.syllables.includes(b)), JSON.stringify(tt.blockDistractors));
    // 시제 어미 규칙 (과거=…어요, 미래=을/ㄹ 거예요)
    if (tn === 'past') check(`${v.id}.past: past ending ~어요 & differs from present`, tt.ko.endsWith('어요') && tt.ko !== v.tenses.present.ko, tt.ko);
    if (tn === 'future') {
      const w = tt.ko.split(' ');
      const prev = w.length >= 2 ? w[w.length - 2] : '';
      const lastCh = prev.slice(-1);
      const jong = lastCh >= '가' && lastCh <= '힣' ? (lastCh.charCodeAt(0) - 0xAC00) % 28 : -1;
      check(`${v.id}.future: future ending 을/ㄹ 거예요`, w[w.length - 1] === '거예요' && (prev === '을' || jong === 8), tt.ko);
    }
  }
}

// ---------- 4) 불규칙 활용 전수 감사 (독립 정답표) ----------
// [현재, 과거, 미래] — ㅂ/ㄷ/르/ㅡ/ㄹ 불규칙 + 받침 변형 + 하다/보다 활용 포함 60동사 전체
const EXPECTED = {
  wake_up: ['일어나요', '일어났어요', '일어날 거예요'],
  wash_up: ['씻어요', '씻었어요', '씻을 거예요'],
  brush_teeth: ['이를 닦아요', '이를 닦았어요', '이를 닦을 거예요'],
  eat: ['먹어요', '먹었어요', '먹을 거예요'],
  drink: ['마셔요', '마셨어요', '마실 거예요'],
  put_on: ['입어요', '입었어요', '입을 거예요'],
  run: ['뛰어요', '뛰었어요', '뛸 거예요'],
  walk: ['걸어요', '걸었어요', '걸을 거예요'],
  sit: ['앉아요', '앉았어요', '앉을 거예요'],
  sleep: ['자요', '잤어요', '잘 거예요'],
  buy: ['사요', '샀어요', '살 거예요'],
  meet: ['만나요', '만났어요', '만날 거예요'],
  call: ['전화 걸어요', '전화 걸었어요', '전화 걸 거예요'],
  answer: ['전화 받아요', '전화 받았어요', '전화 받을 거예요'],
  speak: ['말해요', '말했어요', '말할 거예요'],
  ask: ['물어봐요', '물어봤어요', '물어볼 거예요'],
  read: ['읽어요', '읽었어요', '읽을 거예요'],
  laugh: ['웃어요', '웃었어요', '웃을 거예요'],
  cook: ['요리해요', '요리했어요', '요리할 거예요'],
  cut: ['잘라요', '잘랐어요', '자를 거예요'],
  stir_fry: ['볶아요', '볶았어요', '볶을 거예요'],
  boil: ['끓여요', '끓였어요', '끓일 거예요'],
  order: ['주문해요', '주문했어요', '주문할 거예요'],
  pay_bill: ['계산해요', '계산했어요', '계산할 거예요'],
  choose: ['골라요', '골랐어요', '고를 거예요'],
  try_clothes: ['입어 봐요', '입어 봤어요', '입어 볼 거예요'],
  try_shoes: ['신어 봐요', '신어 봤어요', '신어 볼 거예요'],
  sell: ['팔아요', '팔았어요', '팔 거예요'],
  exchange: ['교환해요', '교환했어요', '교환할 거예요'],
  wrap: ['포장해요', '포장했어요', '포장할 거예요'],
  study: ['공부해요', '공부했어요', '공부할 거예요'],
  write: ['써요', '썼어요', '쓸 거예요'],
  reply: ['대답해요', '대답했어요', '대답할 거예요'],
  memorize: ['외워요', '외웠어요', '외울 거예요'],
  present: ['발표해요', '발표했어요', '발표할 거예요'],
  learn: ['배워요', '배웠어요', '배울 거예요'],
  clean: ['청소해요', '청소했어요', '청소할 거예요'],
  wipe: ['닦아요', '닦았어요', '닦을 거예요'],
  dishes: ['설거지해요', '설거지했어요', '설거지할 거예요'],
  laundry: ['빨래해요', '빨래했어요', '빨래할 거예요'],
  throw_away: ['버려요', '버렸어요', '버릴 거예요'],
  tidy: ['정리해요', '정리했어요', '정리할 거예요'],
  cry: ['울어요', '울었어요', '울 거예요'],
  angry: ['화나요', '화났어요', '화날 거예요'],
  sick: ['아파요', '아팠어요', '아플 거예요'],
  rest: ['쉬어요', '쉬었어요', '쉴 거예요'],
  take_medicine: ['약 먹어요', '약 먹었어요', '약 먹을 거예요'],
  cough: ['기침해요', '기침했어요', '기침할 거예요'],
  sing: ['노래해요', '노래했어요', '노래할 거예요'],
  dance: ['춤춰요', '춤췄어요', '춤출 거예요'],
  take_photo: ['찍어요', '찍었어요', '찍을 거예요'],
  draw: ['그려요', '그렸어요', '그릴 거예요'],
  swim: ['수영해요', '수영했어요', '수영할 거예요'],
  play: ['놀아요', '놀았어요', '놀 거예요'],
  ride: ['타요', '탔어요', '탈 거예요'],
  get_off: ['내려요', '내렸어요', '내릴 거예요'],
  wait: ['기다려요', '기다렸어요', '기다릴 거예요'],
  late: ['늦어요', '늦었어요', '늦을 거예요'],
  arrive: ['도착해요', '도착했어요', '도착할 거예요'],
  depart: ['출발해요', '출발했어요', '출발할 거예요'],
};
check('EXPECTED covers all 60 ids', Object.keys(EXPECTED).length === 60 && Object.keys(EXPECTED).every((id) => ids.includes(id)));
for (const v of flat) {
  const exp = EXPECTED[v.id];
  if (!exp) continue;
  TENSES.forEach((tn, i) => {
    check(`${v.id}.${tn} === "${exp[i]}" (불규칙 감사)`, v.tenses[tn].ko === exp[i], `got "${v.tenses[tn].ko}"`);
  });
}

// ---------- 5) 로마자 정확성 감사 (불규칙·된소리·받침 이동 등 까다로운 40동사) ----------
const ROMAN_EXPECT = {
  walk: ['georeoyo', 'georeosseoyo', 'georeul geoyeyo'],
  call: ['jeonhwa georeoyo', 'jeonhwa georeosseoyo', 'jeonhwa geol geoyeyo'],
  ask: ['mureobwayo', 'mureobwasseoyo', 'mureobol geoyeyo'],
  write: ['sseoyo', 'sseosseoyo', 'sseul geoyeyo'],
  sick: ['apayo', 'apasseoyo', 'apeul geoyeyo'],
  play: ['norayo', 'norasseoyo', 'nol geoyeyo'],
  choose: ['gollayo', 'gollasseoyo', 'goreul geoyeyo'],
  cut: ['jallayo', 'jallasseoyo', 'jareul geoyeyo'],
  sell: ['parayo', 'parasseoyo', 'pal geoyeyo'],
  ride: ['tayo', 'tasseoyo', 'tal geoyeyo'],
  get_off: ['naeryeoyo', 'naeryeosseoyo', 'naeril geoyeyo'],
  wait: ['gidaryeoyo', 'gidaryeosseoyo', 'gidaril geoyeyo'],
  late: ['neujeoyo', 'neujeosseoyo', 'neujeul geoyeyo'],
  memorize: ['oewoyo', 'oewosseoyo', 'oeul geoyeyo'],
  learn: ['baewoyo', 'baewosseoyo', 'baeul geoyeyo'],
  brush_teeth: ['ireul dakayo', 'ireul dakkasseoyo', 'ireul dakkeul geoyeyo'],
  wipe: ['dakkayo', 'dakkasseoyo', 'dakkeul geoyeyo'],
  stir_fry: ['bokkayo', 'bokkasseoyo', 'bokkeul geoyeyo'],
  boil: ['kkeureoyo', 'kkeuryeosseoyo', 'kkeuril geoyeyo'],
  laundry: ['ppallaehaeyo', 'ppallaehaesseoyo', 'ppallaehal geoyeyo'],
  tidy: ['jeongnihaeyo', 'jeongnihaesseoyo', 'jeongnihal geoyeyo'],
  take_medicine: ['yak meogeoyo', 'yak meogeosseoyo', 'yak meogeul geoyeyo'],
  try_clothes: ['ibeo bwayo', 'ibeo bwasseoyo', 'ibeo bol geoyeyo'],
  try_shoes: ['sineo bwayo', 'sineo bwasseoyo', 'sineo bol geoyeyo'],
  wake_up: ['ireonayo', 'ireonasseoyo', 'ireonal geoyeyo'],
  drink: ['masyeoyo', 'masyeosseoyo', 'masil geoyeyo'],
  run: ['ttwieoyo', 'ttwieosseoyo', 'ttwil geoyeyo'],
  answer: ['jeonhwa badayo', 'jeonhwa badasseoyo', 'jeonhwa badeul geoyeyo'],
  study: ['gongbuhaeyo', 'gongbuhaesseoyo', 'gongbuhal geoyeyo'],
  dance: ['chumchwoyo', 'chumchwosseoyo', 'chumchul geoyeyo'],
};
for (const [id, exp] of Object.entries(ROMAN_EXPECT)) {
  if (!exp.length) continue;
  const v = flat.find((x) => x.id === id);
  if (!v) { check(`roman: ${id} exists`, false); continue; }
  TENSES.forEach((tn, i) => {
    if (exp[i] == null) return;
    check(`${id}.${tn} roman === "${exp[i]}"`, v.tenses[tn].roman === exp[i], `got "${v.tenses[tn].roman}"`);
  });
}

// ---------- 6) 7개국어 UI 사전 — 새 시제·무료 로그인 키 (EN 한글 0 · 결제/유료 문구 0) ----------
const newKeys = [
  'vb.tense.present', 'vb.tense.past', 'vb.tense.future', 'vb.tense.sub.present', 'vb.tense.sub.past', 'vb.tense.sub.future',
  'vb.tense.badge.past', 'vb.tense.badge.future', 'vb.tenseAria', 'vb.tenseHint', 'vb.expressionsDone', 'vb.freeNote',
  'vb.accountChip', 'vb.guestPackLock', 'vb.guestPackOpen', 'vb.guestModalTitle', 'vb.guestModalDesc', 'vb.googleLoginBtn',
  'vb.loginNote', 'vb.later', 'vb.saveTitle', 'vb.saveDesc', 'vb.saveNote1', 'vb.saveNote2', 'vb.loggingIn', 'vb.loginSavedToast',
  'vb.savedTitle', 'vb.savedDesc', 'vb.guestUnlockAll', 'vb.homeMeta', 'vb.packsSub', 'vb.packDone', 'vb.packDoneAll', 'vb.homeDesc',
];
const BAD_WORDS = /결제|유료|payment|paid|price|구독|subscription/i;
for (const k of newKeys) {
  const row = DICT[k];
  check(`dict ${k}: exists with 7 languages`, Array.isArray(row) && row.length === 7 && row.every((s) => typeof s === 'string' && s.trim().length > 0), row ? String(row.length) : 'missing');
  if (!row) continue;
  check(`dict ${k}: EN no Hangul leak`, !HANGUL.test(row[1]), row[1]);
  row.forEach((s, i) => {
    if (i !== 0) check(`dict ${k}[${i}]: no Hangul leak`, !HANGUL.test(s), s);
    check(`dict ${k}[${i}]: no payment wording`, !BAD_WORDS.test(s), s);
  });
}
// 새 UI 코드가 쓰는 모든 'vb.*' 키가 사전에 있는지
const verbsSrc = fs.readFileSync(path.join(ROOT, 'js/screens/verbs.js'), 'utf8');
const usedKeys = new Set([...verbsSrc.matchAll(/\bt\('([a-zA-Z0-9_.]+)'/g)].map((m) => m[1]).filter((k) => k.startsWith('vb.') && !k.endsWith('.')));
for (const k of usedKeys) check(`used i18n key ${k} exists`, !!DICT[k]);
check('vb.packDone has {done}/{total}', DICT['vb.packDone'][0].includes('{done}') && DICT['vb.packDone'][0].includes('{total}'));

// ---------- 결과 ----------
if (fails.length) {
  console.error(`VERBS AUDIT: PASS ${pass} · FAIL ${fails.length}`);
  for (const f of fails.slice(0, 80)) console.error('  FAIL', f);
  process.exit(1);
}
console.log(`VERBS AUDIT: PASS ${pass} · FAIL 0 — 10팩 60동사 × 3시제 180표현 · 불규칙 감사 · EN 한글 누출 0 · 결제 문구 0`);
