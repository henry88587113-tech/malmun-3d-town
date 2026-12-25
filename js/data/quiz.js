// 말문클릭 3D 한국어 타운 — 스마트 출제 엔진 + 문제은행
// 규칙(성헌님 필수):
//  1) 모든 퀴즈·미션은 한 판에 중복 출제 0건 (완전 랜덤 셔플)
//  2) 초보 모드에서는 숫자 · 요일 · 색상 · 기본 생활 단어가 '고정 필수 세트'로 무조건 포함!

const N = (en, ja, zh, vi, id, es) => ({ en, ja, zh, vi, id, es });

// ---------- 초보 고정 필수 세트 ----------
export const NUMBER_ITEMS = [
  { id: 'n1', show: '1', ko: '하나' }, { id: 'n2', show: '2', ko: '둘' }, { id: 'n3', show: '3', ko: '셋' },
  { id: 'n4', show: '4', ko: '넷' }, { id: 'n5', show: '5', ko: '다섯' }, { id: 'n6', show: '6', ko: '여섯' },
  { id: 'n7', show: '7', ko: '일곱' }, { id: 'n8', show: '8', ko: '여덟' }, { id: 'n9', show: '9', ko: '아홉' },
  { id: 'n10', show: '10', ko: '열' },
];

export const DAY_ITEMS = [
  { id: 'd-mon', ko: '월요일', names: N('Monday', '月曜日', '星期一', 'Thứ Hai', 'Senin', 'Lunes') },
  { id: 'd-tue', ko: '화요일', names: N('Tuesday', '火曜日', '星期二', 'Thứ Ba', 'Selasa', 'Martes') },
  { id: 'd-wed', ko: '수요일', names: N('Wednesday', '水曜日', '星期三', 'Thứ Tư', 'Rabu', 'Miércoles') },
  { id: 'd-thu', ko: '목요일', names: N('Thursday', '木曜日', '星期四', 'Thứ Năm', 'Kamis', 'Jueves') },
  { id: 'd-fri', ko: '금요일', names: N('Friday', '金曜日', '星期五', 'Thứ Sáu', 'Jumat', 'Viernes') },
  { id: 'd-sat', ko: '토요일', names: N('Saturday', '土曜日', '星期六', 'Thứ Bảy', 'Sabtu', 'Sábado') },
  { id: 'd-sun', ko: '일요일', names: N('Sunday', '日曜日', '星期日', 'Chủ Nhật', 'Minggu', 'Domingo') },
];

export const COLOR_ITEMS = [
  { id: 'c-red', ko: '빨간색', hex: '#e23b3b', names: N('red', '赤', '红色', 'đỏ', 'merah', 'rojo') },
  { id: 'c-blue', ko: '파란색', hex: '#2f6fe0', names: N('blue', '青', '蓝色', 'xanh dương', 'biru', 'azul') },
  { id: 'c-yellow', ko: '노란색', hex: '#f5c518', names: N('yellow', '黄色', '黄色', 'vàng', 'kuning', 'amarillo') },
  { id: 'c-green', ko: '초록색', hex: '#2eaa5b', names: N('green', '緑', '绿色', 'xanh lá', 'hijau', 'verde') },
  { id: 'c-black', ko: '검은색', hex: '#222222', names: N('black', '黒', '黑色', 'đen', 'hitam', 'negro') },
  { id: 'c-white', ko: '흰색', hex: '#ffffff', names: N('white', '白', '白色', 'trắng', 'putih', 'blanco') },
  { id: 'c-pink', ko: '분홍색', hex: '#ff7fae', names: N('pink', 'ピンク', '粉色', 'hồng', 'merah muda', 'rosa') },
  { id: 'c-orange', ko: '주황색', hex: '#ff8c1a', names: N('orange', 'オレンジ', '橙色', 'cam', 'oranye', 'naranja') },
  { id: 'c-purple', ko: '보라색', hex: '#8b5cf6', names: N('purple', '紫', '紫色', 'tím', 'ungu', 'morado') },
  { id: 'c-brown', ko: '갈색', hex: '#8b5a2b', names: N('brown', '茶色', '棕色', 'nâu', 'cokelat', 'marrón') },
];

export const BASIC_ITEMS = [
  { id: 'b-water', ko: '물', emoji: '💧', names: N('water', '水', '水', 'nước', 'air', 'agua') },
  { id: 'b-coffee', ko: '커피', emoji: '☕', names: N('coffee', 'コーヒー', '咖啡', 'cà phê', 'kopi', 'café') },
  { id: 'b-bread', ko: '빵', emoji: '🍞', names: N('bread', 'パン', '面包', 'bánh mì', 'roti', 'pan') },
  { id: 'b-cake', ko: '케이크', emoji: '🍰', names: N('cake', 'ケーキ', '蛋糕', 'bánh ngọt', 'kue', 'pastel') },
  { id: 'b-money', ko: '돈', emoji: '💰', names: N('money', 'お金', '钱', 'tiền', 'uang', 'dinero') },
  { id: 'b-house', ko: '집', emoji: '🏠', names: N('house', '家', '家', 'nhà', 'rumah', 'casa') },
  { id: 'b-school', ko: '학교', emoji: '🏫', names: N('school', '学校', '学校', 'trường học', 'sekolah', 'escuela') },
  { id: 'b-friend', ko: '친구', emoji: '🧑‍🤝‍🧑', names: N('friend', '友達', '朋友', 'bạn bè', 'teman', 'amigo') },
  { id: 'b-chair', ko: '의자', emoji: '🪑', names: N('chair', '椅子', '椅子', 'ghế', 'kursi', 'silla') },
  { id: 'b-window', ko: '창문', emoji: '🪟', names: N('window', '窓', '窗户', 'cửa sổ', 'jendela', 'ventana') },
  { id: 'b-door', ko: '문', emoji: '🚪', names: N('door', 'ドア', '门', 'cửa', 'pintu', 'puerta') },
  { id: 'b-cup', ko: '컵', emoji: '🥤', names: N('cup', 'コップ', '杯子', 'cốc', 'cangkir', 'vaso') },
  { id: 'b-restroom', ko: '화장실', emoji: '🚻', names: N('restroom', 'トイレ', '洗手间', 'nhà vệ sinh', 'toilet', 'baño') },
  { id: 'b-pencil', ko: '연필', emoji: '✏️', names: N('pencil', '鉛筆', '铅笔', 'bút chì', 'pensil', 'lápiz') },
  { id: 'b-book', ko: '책', emoji: '📖', names: N('book', '本', '书', 'sách', 'buku', 'libro') },
  { id: 'b-phone', ko: '전화기', emoji: '📱', names: N('phone', '電話', '手机', 'điện thoại', 'telepon', 'teléfono') },
];

export const CAFE_ITEMS = [
  { id: 'cf-americano', ko: '아메리카노', emoji: '☕', names: N('americano', 'アメリカーノ', '美式咖啡', 'americano', 'americano', 'americano') },
  { id: 'cf-latte', ko: '라떼', emoji: '🥛', names: N('latte', 'ラテ', '拿铁', 'latte', 'latte', 'latte') },
  { id: 'cf-juice', ko: '주스', emoji: '🧃', names: N('juice', 'ジュース', '果汁', 'nước ép', 'jus', 'jugo') },
  { id: 'cf-milk', ko: '우유', emoji: '🥛', names: N('milk', '牛乳', '牛奶', 'sữa', 'susu', 'leche') },
  { id: 'cf-sugar', ko: '설탕', emoji: '🍬', names: N('sugar', '砂糖', '糖', 'đường', 'gula', 'azúcar') },
  { id: 'cf-straw', ko: '빨대', emoji: '🥤', names: N('straw', 'ストロー', '吸管', 'ống hút', 'sedotan', 'popote') },
  { id: 'cf-receipt', ko: '영수증', emoji: '🧾', names: N('receipt', 'レシート', '收据', 'hóa đơn', 'struk', 'recibo') },
  { id: 'cf-menu', ko: '메뉴', emoji: '📋', names: N('menu', 'メニュー', '菜单', 'thực đơn', 'menu', 'menú') },
  { id: 'cf-napkin', ko: '냅킨', emoji: '🧻', names: N('napkin', 'ナプキン', '餐巾纸', 'khăn giấy', 'serbet', 'servilleta') },
  { id: 'cf-ice', ko: '얼음', emoji: '🧊', names: N('ice', '氷', '冰块', 'đá', 'es', 'hielo') },
];

// ---------- 중급 (카페 실전 문장 · 주문 · 요청 · 장소 · 문장) ----------
// kind:'choice' — show + promptKey + options[3] + answer
export const INTER_QUESTIONS = [
  // 주문 표현 (order)
  { id: 'io1', cat: 'order', show: '아이스 아메리카노 한 잔을 ___', promptKey: 'play.quizBlankPrompt', options: ['주세요', '있어요', '아니에요'], answer: 0, tts: '아이스 아메리카노 한 잔을 주세요' },
  { id: 'io2', cat: 'order', show: '포장해 주세요', promptKey: 'play.quizMeaningPrompt', options: ['🛍️ 들고 가요', '🍽️ 가게에서 먹어요', '🚚 배달해요'], answer: 0, tts: '포장해 주세요' },
  { id: 'io3', cat: 'order', show: '카페에서 차가운 커피를 시키고 싶어요. ___', promptKey: 'play.quizBlankPrompt', options: ['아이스로 주세요', '따뜻하게 주세요', '안 주셔도 돼요'], answer: 0, tts: '아이스로 주세요' },
  { id: 'io4', cat: 'order', show: '커피 두 잔을 주문할 때: "커피 ___ 주세요."', promptKey: 'play.quizBlankPrompt', options: ['두 잔', '두 명', '두 시'], answer: 0, tts: '커피 두 잔 주세요' },
  { id: 'io5', cat: 'order', show: '설탕을 넣고 싶을 때: "설탕 ___ 주세요."', promptKey: 'play.quizBlankPrompt', options: ['넣어', '빼', '가'], answer: 0, tts: '설탕 넣어 주세요' },
  { id: 'io6', cat: 'order', show: '진동벨이 울리면 어떻게 해요?', promptKey: 'play.quizMeaningPrompt', options: ['카운터에서 음료를 받아요', '계산을 안 해요', '그냥 나가요'], answer: 0, tts: '진동벨' },

  // 요청 표현 (request)
  { id: 'ir1', cat: 'request', show: '영수증 주세요', promptKey: 'play.quizMeaningPrompt', options: ['🧾 영수증을 달라고 해요', '🍬 설탕을 달라고 해요', '🥤 빨대를 달라고 해요'], answer: 0, tts: '영수증 주세요' },
  { id: 'ir2', cat: 'request', show: '빨대 주세요', promptKey: 'play.quizMeaningPrompt', options: ['🥤 빨대를 달라고 해요', '🍰 케이크를 달라고 해요', '🧾 영수증을 달라고 해요'], answer: 0, tts: '빨대 주세요' },
  { id: 'ir3', cat: 'request', show: '와이파이 비밀번호가 뭐예요?', promptKey: 'play.quizMeaningPrompt', options: ['📶 인터넷 비밀번호를 물어봐요', '💳 돈을 물어봐요', '🕐 시간을 물어봐요'], answer: 0, tts: '와이파이 비밀번호가 뭐예요' },
  { id: 'ir4', cat: 'request', show: '자리 옮겨도 돼요?', promptKey: 'play.quizMeaningPrompt', options: ['다른 자리로 가도 돼요?', '여기 앉으면 안 돼요?', '계산해도 돼요?'], answer: 0, tts: '자리 옮겨도 돼요' },
  { id: 'ir5', cat: 'request', show: '트레이 정리해 주세요', promptKey: 'play.quizMeaningPrompt', options: ['🍽️ 쟁반을 치워 달라고 해요', '☕ 커피를 더 달라고 해요', '🧾 영수증을 달라고 해요'], answer: 0, tts: '트레이 정리해 주세요' },
  { id: 'ir6', cat: 'request', show: '점원에게 부탁할 때: "물 좀 더 ___"', promptKey: 'play.quizBlankPrompt', options: ['주세요', '먹어요', '자요'], answer: 0, tts: '물 좀 더 주세요' },

  // 장소·시설 (place)
  { id: 'ip1', cat: 'place', show: '출구 문에 크게 쓰여 있는 영어: ___', promptKey: 'play.quizBlankPrompt', options: ['EXIT', 'OPEN', 'MENU'], answer: 0, tts: 'EXIT' },
  { id: 'ip2', cat: 'place', show: '음료를 받고 계산하는 곳: ___', promptKey: 'play.quizMeaningPrompt', options: ['카운터', '화장실', '테라스'], answer: 0, tts: '카운터' },
  { id: 'ip3', cat: 'place', show: '손을 씻으러 가는 곳: ___', promptKey: 'play.quizMeaningPrompt', options: ['화장실', '주방', '출구'], answer: 0, tts: '화장실' },
  { id: 'ip4', cat: 'place', show: '카페 메뉴가 적혀 있는 판: ___', promptKey: 'play.quizMeaningPrompt', options: ['메뉴판', '영수증', '진동벨'], answer: 0, tts: '메뉴판' },
  { id: 'ip5', cat: 'place', show: '음료를 만드는 기계: ___', promptKey: 'play.quizMeaningPrompt', options: ['에스프레소 머신', '냉장고', '오븐'], answer: 0, tts: '에스프레소 머신' },
  { id: 'ip6', cat: 'place', show: '카페 바깥으로 나가는 문: ___', promptKey: 'play.quizMeaningPrompt', options: ['출구 (EXIT)', '입구 (ENTRANCE)', '창문'], answer: 0, tts: '출구' },

  // 문장 (sentence)
  { id: 'is1', cat: 'sentence', show: '아이스 아메리카노 주문해', promptKey: 'play.quizMeaningPrompt', options: ['🧊 차가운 커피를 주문해요', '🔥 뜨거운 커피를 주문해요', '🍰 케이크를 주문해요'], answer: 0, tts: '아이스 아메리카노 주문해' },
  { id: 'is2', cat: 'sentence', show: '카페에서 나갈 때 하는 인사: "안녕히 ___"', promptKey: 'play.quizBlankPrompt', options: ['가세요', '먹어요', '마셔요'], answer: 0, tts: '안녕히 가세요' },
  { id: 'is3', cat: 'sentence', show: '케이크 먹어', promptKey: 'play.quizMeaningPrompt', options: ['🍰 케이크를 먹어요', '☕ 커피를 마셔요', '💳 계산을 해요'], answer: 0, tts: '케이크 먹어' },
  { id: 'is4', cat: 'sentence', show: '물 마셔', promptKey: 'play.quizMeaningPrompt', options: ['🥤 물을 마셔요', '🍞 빵을 먹어요', '🪑 의자에 앉아요'], answer: 0, tts: '물 마셔' },
  { id: 'is5', cat: 'sentence', show: '컵 들어', promptKey: 'play.quizMeaningPrompt', options: ['☕ 컵을 들어 올려요', '🚪 문을 열어요', '🧾 영수증을 받아요'], answer: 0, tts: '컵 들어' },
  { id: 'is6', cat: 'sentence', show: '설탕 넣어', promptKey: 'play.quizMeaningPrompt', options: ['🍬 설탕을 넣어요', '🧊 얼음을 빼요', '🥛 우유를 마셔요'], answer: 0, tts: '설탕 넣어' },
];

export const MANDATORY_BEGINNER_CATS = ['number', 'day', 'color', 'basic'];
export const CATEGORY_KEYS = {
  number: 'play.cat.number', day: 'play.cat.day', color: 'play.cat.color', basic: 'play.cat.basic',
  cafe: 'play.cat.cafe', order: 'play.cat.order', request: 'play.cat.request', place: 'play.cat.place',
  sentence: 'play.cat.sentence', custom: 'play.cat.custom', action: 'play.cat.action',
  conv: 'play.cat.conv', convPhrase: 'play.cat.convPhrase',
  hospital: 'play.cat.hospital', hospitalPhrase: 'play.cat.hospitalPhrase',
  subway: 'play.cat.subway', subwayPhrase: 'play.cat.subwayPhrase',
};

/**
 * 테마(편의점·병원·지하철) 스마트 출제 — 한 판에 같은 문제 0건 · 보기 순서 셔플 · 단일 정답.
 * · beginner: 단어 pick 문항(theme.items) + 문장 choice 문항(theme.questions)
 * · inter: 문장 choice 문항만
 * @param {object} theme THEMES.conv | THEMES.hospital | THEMES.subway
 */
export function generateThemeRound(theme, { level = 'beginner', count = 5, seed = null, lang = 'ko' } = {}) {
  if (!theme) return [];
  const rng = seed != null ? mulberry32(hashSeed(seed)) : Math.random;
  const items = Array.isArray(theme.items) ? theme.items : [];
  const qs = Array.isArray(theme.questions) ? theme.questions : [];
  const itemPool = items.map((it) => ({ kind: 'item', it }));
  const choicePool = qs.map((q) => ({ kind: 'choice', q }));
  const pool = level === 'inter' ? choicePool : [...itemPool, ...choicePool];
  const picked = shuffle(pool, rng).slice(0, Math.min(count, pool.length));
  return picked.map((p) => {
    if (p.kind === 'item') return buildPickQuestion(p.it, theme.catKey, lang, rng, items);
    return buildChoiceQuestion({ ...p.q, cat: theme.phraseCatKey }, level === 'inter' ? 'inter' : 'beginner', rng);
  });
}

/** 테마 문제은행 자동 감사: 단일 정답·보기 중복 0·빈 값 0·id 중복 0 */
export function auditThemeBank(theme) {
  const problems = [];
  if (!theme) return { ok: false, total: 0, problems: ['theme 없음'] };
  const items = Array.isArray(theme.items) ? theme.items : [];
  const qs = Array.isArray(theme.questions) ? theme.questions : [];
  const ids = [...items.map((x) => x.id), ...qs.map((x) => x.id)];
  if (new Set(ids).size !== ids.length) problems.push('id 중복');
  if (ids.length < 30) problems.push(`문항 수 ${ids.length} (30 미만)`);
  items.forEach((it) => {
    if (!it.ko || !it.ko.trim()) problems.push(`${it.id}: ko 빈값`);
    const tr = it.ko.trim();
    const others = items.filter((x) => x.id !== it.id).map((x) => x.ko.trim());
    if (others.includes(tr)) problems.push(`${it.id}: 같은 정답 단어 중복 '${tr}'`);
    if (!it.names || ['en', 'ja', 'zh', 'vi', 'id', 'es'].some((l) => !it.names[l] || !String(it.names[l]).trim())) problems.push(`${it.id}: names 번역 누락`);
  });
  qs.forEach((q) => {
    if (!Array.isArray(q.options) || q.options.length !== 3) { problems.push(`${q.id}: 보기 3개 아님`); return; }
    const opts = q.options.map((o) => String(o).trim());
    if (opts.some((o) => !o)) problems.push(`${q.id}: 빈 보기`);
    if (new Set(opts).size !== opts.length) problems.push(`${q.id}: 보기 중복`);
    if (!(q.answer >= 0 && q.answer < opts.length)) problems.push(`${q.id}: answer 범위 오류`);
    if (!q.show || !String(q.show).trim()) problems.push(`${q.id}: show 빈값`);
    if (!q.promptKey) problems.push(`${q.id}: promptKey 없음`);
    // 단일 정답 감사: 정답 보기가 정확히 하나의 텍스트이고, 다른 보기가 정답을 포함하지 않는다
    const correct = opts[q.answer];
    opts.forEach((o, i) => { if (i !== q.answer && o === correct) problems.push(`${q.id}: 복수 정답`); });
    if (!q.tts || !String(q.tts).trim()) problems.push(`${q.id}: tts 빈값`);
  });
  return { ok: problems.length === 0, total: ids.length, problems };
}

// ---------- 유틸 ----------
function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < String(str).length; i++) { h ^= String(str).charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(arr, rng = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// 표시용 이름 (UI 언어에 맞춘 '바깥말' — 한국어 UI 에서는 영어로 보여 줍니다)
function shownName(names, lang) {
  if (lang === 'ko') return names.en;
  return names[lang] || names.en;
}

// ---------- 문제 생성 ----------
function buildPickQuestion(item, cat, lang, rng, poolItems) {
  const others = poolItems.filter((x) => x.id !== item.id);
  const distractors = shuffle(others, rng).slice(0, 2).map((x) => x.ko);
  const opts = shuffle([item.ko, ...distractors], rng);
  let show;
  if (cat === 'number') show = { type: 'text', value: item.show };
  else if (cat === 'day') show = { type: 'text', value: shownName(item.names, lang) };
  else if (cat === 'color') show = { type: 'swatch', hex: item.hex, value: shownName(item.names, lang) };
  else show = { type: 'emoji', emoji: item.emoji, value: shownName(item.names, lang) };
  return {
    id: item.id, cat, level: 'beginner', kind: 'pick', show,
    promptKey: 'play.quizPickPrompt', options: opts, answer: opts.indexOf(item.ko),
    answerText: item.ko, tts: item.ko, essential: MANDATORY_BEGINNER_CATS.includes(cat),
  };
}

function buildChoiceQuestion(q, level, rng = Math.random) {
  // 보기 순서 셔플 — 정답이 항상 첫 번째에 나오지 않게 한다
  const correctText = q.options[q.answer];
  const opts = shuffle([...q.options], rng);
  return {
    id: q.id, cat: q.cat || 'custom', level: q.level || level, kind: 'choice',
    show: { type: 'text', value: q.show }, promptKey: q.promptKey || 'play.quizBlankPrompt',
    promptText: q.promptText || null,
    options: opts, answer: Math.max(0, opts.indexOf(correctText)), answerText: correctText, tts: q.tts || q.show, essential: false,
  };
}

/**
 * 스마트 출제: 한 판(기본 10문항) 생성 — 한 판에 같은 문제 0건.
 * @param {{level?:'beginner'|'inter', count?:number, seed?:string|number|null, lang?:string, custom?:Array}} opts
 */
export function generateRound(opts = {}) {
  const { level = 'beginner', count = 10, seed = null, lang = 'ko', custom = [] } = opts;
  const rng = seed != null ? mulberry32(hashSeed(seed)) : Math.random;

  if (level === 'inter') {
    const pool = [...INTER_QUESTIONS, ...custom.filter((q) => q.level !== 'beginner')];
    const picked = shuffle(pool, rng).slice(0, Math.min(count, pool.length));
    return picked.map((q) => buildChoiceQuestion(q, 'inter', rng));
  }

  // ----- 초보: 고정 필수 세트(숫자·요일·색상·기본 단어) 무조건 포함 + 카페 단어 + 직접 추가 문제 -----
  const pools = {
    number: shuffle(NUMBER_ITEMS, rng),
    day: shuffle(DAY_ITEMS, rng),
    color: shuffle(COLOR_ITEMS, rng),
    basic: shuffle(BASIC_ITEMS, rng),
    cafe: shuffle(CAFE_ITEMS, rng),
  };
  const customBeginner = custom.filter((q) => q.level === 'beginner');
  const customBag = shuffle(customBeginner, rng);

  const chosen = [];
  const usedIds = new Set();
  const take = (cat) => {
    const it = pools[cat].shift();
    if (!it || usedIds.has(it.id)) return false;
    usedIds.add(it.id); chosen.push({ cat, item: it }); return true;
  };

  // 1) 필수 4영역에서 하나씩 먼저 확보
  MANDATORY_BEGINNER_CATS.forEach((c) => take(c));

  // 2) 남는 자리는 (카페 단어 + 숫자/요일/색상/기본 단어)에서 무작위로 채움
  const bag = shuffle(['cafe', 'cafe', 'number', 'day', 'color', 'basic', 'number', 'color', 'basic', 'day'], rng);
  let bi = 0;
  while (chosen.length < count && bi < bag.length) { take(bag[bi++]); }
  // 3) 직접 추가한 초보 문제로 빈자리 채움
  while (chosen.length < count && customBag.length) {
    const q = customBag.shift();
    if (usedIds.has(q.id)) continue; usedIds.add(q.id); chosen.push({ custom: q });
  }
  // 4) 그래도 부족하면 전체 풀에서 남은 것 채움
  const leftovers = shuffle([...pools.number, ...pools.day, ...pools.color, ...pools.basic, ...pools.cafe], rng);
  for (const it of leftovers) {
    if (chosen.length >= count) break;
    if (usedIds.has(it.id)) continue;
    const cat = NUMBER_ITEMS.includes(it) ? 'number' : DAY_ITEMS.includes(it) ? 'day' : COLOR_ITEMS.includes(it) ? 'color' : BASIC_ITEMS.includes(it) ? 'basic' : 'cafe';
    usedIds.add(it.id); chosen.push({ cat, item: it });
  }

  // 표시 순서도 완전 랜덤 셔플
  const ordered = shuffle(chosen, rng);
  return ordered.map((c) => {
    if (c.custom) return buildChoiceQuestion(c.custom, 'beginner', rng);
    const pool = { number: NUMBER_ITEMS, day: DAY_ITEMS, color: COLOR_ITEMS, basic: BASIC_ITEMS, cafe: CAFE_ITEMS }[c.cat];
    return buildPickQuestion(c.item, c.cat, lang, rng, pool);
  });
}

/** 한 판 검증: 중복 0건 + 초보 필수 세트 100% 포함 */
export function validateRound(questions, level = 'beginner') {
  const ids = questions.map((q) => q.id);
  const duplicates = [...new Set(ids.filter((v, i) => ids.indexOf(v) !== i))];
  const cats = new Set(questions.map((q) => q.cat));
  const missing = level === 'beginner' ? MANDATORY_BEGINNER_CATS.filter((c) => !cats.has(c)) : [];
  const badOptions = questions.filter((q) => !Array.isArray(q.options) || q.options.length < 2 || new Set(q.options).size !== q.options.length || q.answer < 0 || q.answer >= q.options.length).map((q) => q.id);
  return { ok: duplicates.length === 0 && missing.length === 0 && badOptions.length === 0, count: questions.length, duplicates, missing, badOptions };
}

/** 랜덤 점검: 초보 n판을 돌려 전부 통과하는지 */
export function randomCheck(rounds = 20, count = 10) {
  let pass = 0; const problems = [];
  for (let i = 0; i < rounds; i++) {
    const qs = generateRound({ level: 'beginner', count });
    const v = validateRound(qs, 'beginner');
    if (v.ok && qs.length === count) pass++; else problems.push({ round: i + 1, ...v });
  }
  return { rounds, pass, ok: pass === rounds, problems };
}

/** 문제은행 집계 (관리자 화면용) */
export function bankSummary(custom = []) {
  const cats = [
    ['number', NUMBER_ITEMS.length], ['day', DAY_ITEMS.length], ['color', COLOR_ITEMS.length], ['basic', BASIC_ITEMS.length], ['cafe', CAFE_ITEMS.length],
    ...['order', 'request', 'place', 'sentence'].map((c) => [c, INTER_QUESTIONS.filter((q) => q.cat === c).length]),
  ];
  const customCount = custom.length;
  return { cats, total: cats.reduce((s, c) => s + c[1], 0) + customCount, customCount };
}

/** 전체 문항 목록 (관리자 화면 표시용) */
export function allQuestions(lang = 'ko') {
  const out = [];
  const pushPick = (items, cat) => items.forEach((it) => {
    let show = '';
    if (cat === 'number') show = it.show;
    else if (cat === 'color') show = `■ ${shownName(it.names, lang)}`;
    else if (it.emoji) show = `${it.emoji} ${shownName(it.names, lang)}`;
    else show = shownName(it.names, lang);
    out.push({ id: it.id, level: 'beginner', cat, show, answer: it.ko });
  });
  pushPick(NUMBER_ITEMS, 'number'); pushPick(DAY_ITEMS, 'day'); pushPick(COLOR_ITEMS, 'color'); pushPick(BASIC_ITEMS, 'basic'); pushPick(CAFE_ITEMS, 'cafe');
  INTER_QUESTIONS.forEach((q) => out.push({ id: q.id, level: 'inter', cat: q.cat, show: q.show, answer: q.options[q.answer] }));
  return out;
}

// ---------- 🎯 20261222-overlapfix: 미션 직후 "그 미션과 같은 맥락" 확인 문제를 만들기 위한 공개 래퍼 ----------
// (action-quiz.js 가 테마 items/questions · 카페 문장 문제를 같은 모양의 문제로 만들 때 사용)
export function buildActionPick(item, cat, lang, rng, poolItems) {
  return buildPickQuestion(item, cat, lang, rng, poolItems);
}
export function buildActionChoice(q, level, rng) {
  return buildChoiceQuestion(q, level, rng);
}
