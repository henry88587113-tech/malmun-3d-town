// 말문클릭 3D 한국어 타운 — 📖 말문클릭(korean-click-flow) 웹진·교재 1:1 매칭 & 오답 직행 링크
//  · 4개 LIVE 테마(☕ 카페 · 🏪 편의점 · 🏥 병원 · 🚇 지하철)와 문제 카테고리를
//    korean-click-flow 에 실제로 열려 있는(HTTP 200 · 내용 확인) 교재 Reader 페이지에 1:1 매칭한다.
//  · 모든 주소는 https://henry88587113-tech.github.io/korean-click-flow/#/textbooks/<slug>/read
//  · 링크는 항상 새 창(target="_blank" rel="noopener")으로 열어 시험·문제 풀이 진행이 끊기지 않게 한다.
//  · 2026-12-21 라이브 확인(Playwright): 7종 모두 실제 본문(교재·듣기 문장) 로드 확인.
import { t, pick, esc } from '../core/i18n.js';

export const KCF_ORIGIN = 'https://henry88587113-tech.github.io/korean-click-flow/';

const L = (ko, en, ja, zh, vi, id, es) => [ko, en, ja, zh, vi, id, es];

// ── 실제 korean-click-flow 교재(웹진) 카탈로그 — slug 는 라이브 Textbook Library 에서 확인한 값 ──
export const WEBZINES = {
  // ☕ 카페 / 인사 / 카페 단어 — 말문클릭 한국어 기초 1 (1과 인사 · 2과 자기소개 · 3과 일상)
  basics1: {
    slug: 'korean-basics-1', emoji: '📖',
    title: L('말문클릭 한국어 기초 1', 'MalmunClick Korean Basics 1', 'マルムンクリック 韓国語基礎 1', 'MalmunClick 韩语基础 1', 'MalmunClick Tiếng Hàn Cơ bản 1', 'MalmunClick Dasar Bahasa Korea 1', 'MalmunClick Coreano Básico 1'),
    summary: L(
      '인사·자기소개·일상 — 안녕하세요? · 감사합니다 · 매일 아침 커피를 마셔요',
      'Greetings, self-intro & daily life — Hello? · Thank you · I drink coffee every morning',
      'あいさつ・自己紹介・日常 — こんにちは？・ありがとうございます・毎朝コーヒーを飲みます',
      '问候·自我介绍·日常 — 你好？· 谢谢 · 每天早上喝咖啡',
      'Chào hỏi, tự giới thiệu & hằng ngày — Xin chào? · Cảm ơn · Mỗi sáng tôi uống cà phê',
      'Sapaan, perkenalan & keseharian — Halo? · Terima kasih · Setiap pagi saya minum kopi',
      'Saludos, presentación y vida diaria — ¿Hola? · Gracias · Cada mañana tomo café'
    ),
  },
  // 🏪 편의점 / 주문·요청·기본 단어 — 한국어 초급 1권 (물·빵·메뉴판·봉투·영수증 주세요 · 냉장고에 우유가 있어요)
  beginner1: {
    slug: 'korean-beginner-1-listen-repeat', emoji: '🛍️',
    title: L('한국어 초급 1권 — 듣고 따라 말하기', 'Korean Beginner 1 — Listen & Repeat', '韓国語初級 1巻 — 聞いてまねる', '韩语初级 1册 — 听并跟读', 'Tiếng Hàn Sơ cấp 1 — Nghe và nói theo', 'Bahasa Korea Pemula 1 — Dengar & Ucapkan', 'Coreano Principiante 1 — Escucha y repite'),
    summary: L(
      '물건·주문·위치 — 물·빵·메뉴판·봉투·영수증 주세요 · 냉장고에 우유가 있어요',
      'Items, ordering & where — Water / bread / menu / bag / receipt, please · Milk is in the fridge',
      '物・注文・場所 — 水・パン・メニュー・袋・レシートください · 冷蔵庫に牛乳があります',
      '物品·点单·位置 — 请给我水·面包·菜单·袋子·收据 · 冰箱里有牛奶',
      'Đồ vật, gọi món & vị trí — Cho tôi nước / bánh mì / thực đơn / túi / hóa đơn · Sữa ở trong tủ lạnh',
      'Barang, pesanan & letak — Minta air / roti / menu / kantong / struk · Susu ada di kulkas',
      'Objetos, pedidos y lugar — Agua / pan / menú / bolsa / recibo, por favor · La leche está en la nevera'
    ),
  },
  // 🏥 병원 회화·증상 — 한국어왕초보 2권 말하기 훈련 (아파요? · 병원에 가요 · 카페에 가요)
  speaking: {
    slug: 'malmoonclick-beginner-korean-speaking-practice', emoji: '🏥',
    title: L('한국어왕초보 2권 — 말하기 훈련', 'Absolute Beginner Korean 2 — Speaking Practice', '韓国語超初心者 2巻 — スピーキング練習', '韩语零基础 2册 — 口语练习', 'Tiếng Hàn Nhập môn 2 — Luyện nói', 'Bahasa Korea Nol Dasar 2 — Latihan Bicara', 'Coreano desde cero 2 — Práctica de conversación'),
    summary: L(
      '몸·병원·생활 — 아파요? · 병원에 가요 · 카페에 가요',
      'Body, hospital & daily life — Are you sick? · I go to the hospital · I go to the café',
      '体・病院・生活 — 痛いですか？・病院に行きます・カフェに行きます',
      '身体·医院·生活 — 不舒服吗？· 去医院 · 去咖啡厅',
      'Cơ thể, bệnh viện & đời sống — Bạn bị đau à? · Tôi đi bệnh viện · Tôi đi quán cà phê',
      'Tubuh, rumah sakit & keseharian — Kamu sakit? · Saya pergi ke rumah sakit · Saya pergi ke kafe',
      'Cuerpo, hospital y vida diaria — ¿Te duele? · Voy al hospital · Voy a la cafetería'
    ),
  },
  // 🚇 지하철 / 길·방향·환승·시간·숫자 — 말문클릭 한국어 초급 2권 (지하철역까지 가는 길을 알려 주세요 · 아홉 시부터 열 시까지)
  listening2: {
    slug: 'malmoonclick-korean-listening-speaking-2', emoji: '🚇',
    title: L('말문클릭 한국어 초급 2권 — 듣고 따라 말하기', 'MalmunClick Korean Elementary 2 — Listen & Repeat', 'マルムンクリック 韓国語初級 2巻 — 聞いてまねる', 'MalmunClick 韩语初级 2册 — 听并跟读', 'MalmunClick Tiếng Hàn Sơ trung cấp 2 — Nghe và nói theo', 'MalmunClick Bahasa Korea Dasar 2 — Dengar & Ucapkan', 'MalmunClick Coreano Elemental 2 — Escucha y repite'),
    summary: L(
      '길 찾기·시간·숫자 — 지하철역까지 가는 길을 알려 주세요 · 아홉 시부터 열 시까지',
      'Directions, time & numbers — Tell me the way to the subway station · From nine to ten',
      '道案内・時間・数字 — 地下鉄の駅までの道を教えてください · 9時から10時まで',
      '问路·时间·数字 — 请告诉我到地铁站的路 · 从九点到十点',
      'Chỉ đường, giờ & số — Chỉ giúp tôi đường đến ga tàu điện ngầm · Từ 9 giờ đến 10 giờ',
      'Arah, waktu & angka — Tolong tunjukkan jalan ke stasiun subway · Dari jam sembilan sampai sepuluh',
      'Direcciones, hora y números — Dime cómo llegar a la estación de metro · De las nueve a las diez'
    ),
  },
  // ⚖️ 가격·색·방향·몸 — 왕초보 10권 반대말로 배우는 생활 한국어 (비싸요/싸요 · 색이 진해요/연해요 · 왼쪽/오른쪽 · 몸이 아파요)
  opposites10: {
    slug: 'beginner-korean-10-everyday-opposites-practice', emoji: '⚖️',
    title: L('왕초보 10권 — 반대말로 배우는 생활 한국어', 'Beginner Korean 10 — Everyday Opposites', '超初心者 10巻 — 反対語で学ぶ生活韓国語', '零基础 10册 — 用反义词学生活韩语', 'Nhập môn 10 — Học tiếng Hàn đời sống qua từ trái nghĩa', 'Pemula 10 — Bahasa Korea Sehari-hari lewat Antonim', 'Principiante 10 — Coreano diario con opuestos'),
    summary: L(
      '가격·색·방향·몸 — 비싸요/싸요 · 색이 진해요/연해요 · 왼쪽/오른쪽 · 몸이 아파요',
      'Price, colors, directions & body — Expensive/cheap · Dark/light color · Left/right · I feel sick',
      '値段・色・方向・体 — 高い/安い · 色が濃い/薄い · 左/右 · 体が痛いです',
      '价格·颜色·方向·身体 — 贵/便宜 · 颜色深/浅 · 左/右 · 身体不舒服',
      'Giá, màu, hướng & cơ thể — Đắt/rẻ · Màu đậm/nhạt · Trái/phải · Người mệt',
      'Harga, warna, arah & tubuh — Mahal/murah · Warna pekat/pucat · Kiri/kanan · Badan sakit',
      'Precio, colores, direcciones y cuerpo — Caro/barato · Color fuerte/claro · Izquierda/derecha · Me duele el cuerpo'
    ),
  },
  // 🏥 병원 단어·장소 — 왕초보 필수 한국어 300단어 그림 단어 사전 (병원·약국·의사·간호사·카페·마트·몸·음식)
  words300: {
    slug: 'malmun-book-1b2330', emoji: '🧩',
    title: L('왕초보 필수 한국어 300단어', 'Essential 300 Korean Words for Beginners', '超初心者 必須韓国語 300単語', '零基础必备韩语 300 词', '300 từ tiếng Hàn cần thiết cho người mới', '300 Kata Korea Wajib untuk Pemula', '300 palabras esenciales de coreano para principiantes'),
    summary: L(
      '그림 단어 사전 — 병원·약국·의사·간호사·카페·마트·몸·음식',
      'Picture vocabulary — hospital, pharmacy, doctor, nurse, café, mart, body, food',
      '絵で覚える単語帳 — 病院・薬局・医者・看護師・カフェ・マート・体・食べ物',
      '看图单词本 — 医院·药店·医生·护士·咖啡厅·超市·身体·食物',
      'Từ điển hình ảnh — bệnh viện, nhà thuốc, bác sĩ, y tá, quán cà phê, siêu thị, cơ thể, đồ ăn',
      'Kamus bergambar — rumah sakit, apotek, dokter, perawat, kafe, minimarket, tubuh, makanan',
      'Vocabulario con imágenes — hospital, farmacia, médico, enfermera, cafetería, súper, cuerpo, comida'
    ),
  },
  // ✍️ 문장(동사) — 왕초보 5권 생활동사 문장 변형 훈련 (점심을 먹어요 · 물을 마셔요 · 일찍 자요)
  verb5: {
    slug: 'beginner-korean-5-everyday-verb-practice', emoji: '✍️',
    title: L('왕초보 5권 — 생활동사 문장 변형 훈련', 'Beginner Korean 5 — Everyday Verb Practice', '超初心者 5巻 — 生活動詞の文変形練習', '零基础 5册 — 生活动词造句练习', 'Nhập môn 5 — Luyện đặt câu với động từ đời thường', 'Pemula 5 — Latihan Kalimat dengan Kata Kerja Harian', 'Principiante 5 — Práctica de oraciones con verbos diarios'),
    summary: L(
      '먹어요·마셔요·가요 — 점심을 먹어요 · 물을 마셔요 · 일찍 자요',
      'Eat, drink, go — I eat lunch · I drink water · I go to bed early',
      '食べる・飲む・行く — 昼ごはんを食べます · 水を飲みます · 早く寝ます',
      '吃·喝·去 — 吃午饭 · 喝水 · 早睡',
      'Ăn, uống, đi — Tôi ăn trưa · Tôi uống nước · Tôi đi ngủ sớm',
      'Makan, minum, pergi — Saya makan siang · Saya minum air · Saya tidur lebih awal',
      'Comer, beber, ir — Almuerzo · Bebo agua · Me acuesto temprano'
    ),
  },
};

// ── 4개 LIVE 테마 → 대표 웹진 1:1 매칭 ──
export const THEME_WEBZINE = {
  cafe: 'basics1',
  conv: 'beginner1',
  hospital: 'words300',
  subway: 'listening2',
};

// ── 문제 카테고리 → 웹진 매칭 (i18n 키 'play.cat.xxx' 도 자동으로 짧은 이름으로 변환) ──
export const CATEGORY_WEBZINE = {
  number: 'listening2',     // 숫자·시각: 아홉 시부터 열 시까지
  day: 'listening2',        // 요일: 월요일부터 금요일까지
  color: 'opposites10',     // 색: 색이 진해요/연해요 · 빨간불/초록불
  basic: 'beginner1',       // 기본 단어: 물·우유·빵·사과·김밥·컵
  cafe: 'basics1',          // 카페 단어: 매일 아침 커피를 마셔요
  order: 'beginner1',       // 주문: 메뉴판·물·빵 주세요
  request: 'beginner1',     // 요청: 영수증·봉투 주세요
  place: 'words300',        // 장소·시설: 병원·약국·카페·마트·은행·공원
  sentence: 'verb5',        // 문장: 먹어요·마셔요·가요
  action: 'basics1',
  custom: 'basics1',
  conv: 'beginner1',        // 🏪 편의점
  convPhrase: 'beginner1',
  hospital: 'words300',     // 🏥 병원 단어
  hospitalPhrase: 'speaking', // 🏥 병원 회화(증상): 아파요? · 병원에 가요
  subway: 'listening2',     // 🚇 지하철
  subwayPhrase: 'listening2',
};

// 문제 문장 속 '토픽 단서' — 카테고리보다 더 정확한 웹진이 있을 때 우선 적용한다.
const TOPIC_RULES = [
  // 인사 (greetings) → 말문클릭 한국어 기초 1 (1과 인사: 안녕하세요? · 감사합니다 · 죄송합니다)
  { re: /안녕하세요|안녕히|감사합니다|고맙|죄송|반갑/, key: 'basics1' },
  // 가격·화폐 (price/money) → 왕초보 10권 (비싸요/싸요 · 가격이 올랐어요/내렸어요 · 할인 · 거스름돈)
  { re: /얼마|비싸|싸게|가격|할인|거스름|돈을|돈이|출금|현금|카드로 계산|만 원|천 원/, key: 'opposites10' },
  // 증상 (symptoms) → 한국어왕초보 2권 (아파요? · 아프지 않아요 · 병원에 가요)
  { re: /아파|아픈|열이 나|기침이 나|감기약|두통|머리가 아|목이 아|배가 아|어디가 아/, key: 'speaking' },
  // 환승·길·방향·지하철 (transfers/directions) → 말문클릭 한국어 초급 2권 (지하철역까지 가는 길 · ~부터 ~까지)
  { re: /갈아타|환승|노선도|승강장|개찰|지하철|교통카드|막차|첫차|몇 번 출구|출구로|방향이에요/, key: 'listening2' },
  // 주문·요청 (ordering) → 한국어 초급 1권 (물·빵·메뉴판·봉투·영수증 주세요)
  { re: /주세요|메뉴|아메리카노|라떼|주스|설탕|빨대|포장|케이크|빵|주문|영수증|봉투/, key: 'beginner1' },
];

export function normalizeWzTheme(themeCode) {
  const c = String(themeCode || 'cafe').toLowerCase();
  if (c === 'convenience') return 'conv';
  return THEME_WEBZINE[c] ? c : 'cafe';
}

export function themeWebzineKey(themeCode) {
  return THEME_WEBZINE[normalizeWzTheme(themeCode)] || 'basics1';
}

export function webzineUrl(key) {
  const wz = WEBZINES[key] || WEBZINES.basics1;
  return `${KCF_ORIGIN}#/textbooks/${wz.slug}/read`;
}

function shortCat(cat) {
  const k = String(cat || '');
  if (CATEGORY_WEBZINE[k]) return k;
  if (k.startsWith('play.cat.')) {
    const s = k.slice('play.cat.'.length);
    return CATEGORY_WEBZINE[s] ? s : '';
  }
  return '';
}

/**
 * 문제 1개 → 가장 잘 맞는 말문클릭 웹진 key
 * @param {object} q generateRound / generateThemeRound 가 만든 문제
 * @param {string} [themeCode] cafe | conv | hospital | subway
 */
export function resolveWebzineKey(q, themeCode = 'cafe') {
  const text = [q && q.show && q.show.value, q && q.tts, q && q.answerText, q && q.label]
    .filter((x) => x != null && x !== '')
    .join(' ');
  if (text) {
    for (const rule of TOPIC_RULES) {
      if (rule.re.test(text)) return rule.key;
    }
  }
  const sc = shortCat(q && q.cat);
  if (sc && CATEGORY_WEBZINE[sc]) return CATEGORY_WEBZINE[sc];
  return themeWebzineKey(themeCode);
}

// ─────────────────────────────────────────────────────────────
// 화면용 HTML 조각 (7개국어 · i18n keys: wz.*)
// ─────────────────────────────────────────────────────────────

/** 테마 카드 위 작은 칩: 📖 말문클릭 웹진 보기 → 테마 대표 웹진 새 창으로 */
export function themeChipHtml(themeCode, { testid = '' } = {}) {
  const key = themeWebzineKey(themeCode);
  const wz = WEBZINES[key];
  return `<a class="pc-wz" href="${esc(webzineUrl(key))}" target="_blank" rel="noopener"${testid ? ` data-testid="${esc(testid)}"` : ''} data-wz="${esc(key)}" title="${esc(pick(wz.title))}">${esc(t('wz.chip'))}</a>`;
}

/** 퀴즈 헤더용 카드: 이 테마의 웹진 제목·한 줄 요약 + 보기 버튼 */
export function themeStudyCardHtml(themeCode) {
  const key = themeWebzineKey(themeCode);
  const wz = WEBZINES[key];
  return `<div class="wz-quiz-head" data-testid="wz-quiz-header" data-wz="${esc(key)}">
    <div class="wz-qh-txt">
      <span class="wz-qh-label">${esc(t('wz.themeLabel'))}</span>
      <b class="wz-qh-title">${esc(wz.emoji)} ${esc(pick(wz.title))}</b>
      <span class="wz-qh-sum">${esc(pick(wz.summary))}</span>
    </div>
    <a class="wz-chip-btn" data-testid="wz-quiz-header-link" href="${esc(webzineUrl(key))}" target="_blank" rel="noopener">${esc(t('wz.chip'))}</a>
  </div>`;
}

/** 오답 직행 박스: 틀린 문제 바로 아래에 표시 */
export function studyBackBoxHtml(question, themeCode = 'cafe') {
  const key = resolveWebzineKey(question, themeCode);
  const wz = WEBZINES[key];
  return `<div class="wz-study-back" data-testid="wz-study-back" data-wz="${esc(key)}">
    <div class="wz-sb-head"><span class="wz-sb-emoji" aria-hidden="true">📖</span><b>${esc(t('wz.studyTitle'))}</b></div>
    <div class="wz-sb-book"><span class="wz-sb-book-emoji" aria-hidden="true">${esc(wz.emoji)}</span><span class="wz-sb-book-name">${esc(pick(wz.title))}</span></div>
    <p class="wz-sb-sum">${esc(pick(wz.summary))}</p>
    <a class="wz-go-btn" data-testid="wz-study-link" data-wz="${esc(key)}" href="${esc(webzineUrl(key))}" target="_blank" rel="noopener">${esc(t('wz.goBtn', { title: pick(wz.title) }))}</a>
    <span class="wz-sb-note">↗ ${esc(t('wz.newTab'))}</span>
  </div>`;
}

/**
 * 결과 화면용: 이번 판에서 틀린 문제들의 '고유 웹진'만 모아 [📖 다시 공부하기 →] 링크 목록
 * @param {Array<{correct:boolean, wz?:string, cat?:string}>} answers
 */
export function missedWebzinesHtml(answers = []) {
  const wrong = (Array.isArray(answers) ? answers : []).filter((a) => a && !a.correct);
  if (!wrong.length) return '';
  const map = new Map();
  wrong.forEach((a) => {
    const key = a.wz && WEBZINES[a.wz] ? a.wz : (shortCat(a.cat) && CATEGORY_WEBZINE[shortCat(a.cat)]) || 'basics1';
    if (!map.has(key)) map.set(key, { key, n: 0 });
    map.get(key).n += 1;
  });
  const rows = [...map.values()].map(({ key, n }) => {
    const wz = WEBZINES[key];
    return `<div class="wz-missed-row" data-testid="wz-missed-row" data-wz="${esc(key)}">
      <div class="wz-mr-info">
        <b class="wz-mr-title"><span aria-hidden="true">${esc(wz.emoji)}</span> ${esc(pick(wz.title))}</b>
        <span class="wz-mr-sum">${esc(pick(wz.summary))}</span>
        <span class="wz-mr-count">${esc(t('wz.wrongN', { n }))}</span>
      </div>
      <a class="wz-missed-link" data-testid="wz-missed-link" data-wz="${esc(key)}" href="${esc(webzineUrl(key))}" target="_blank" rel="noopener">${esc(t('wz.goShort'))}</a>
    </div>`;
  }).join('');
  return `<div class="wz-missed-card" data-testid="wz-missed-list" data-count="${wrong.length}">
    <div class="wz-missed-head"><span aria-hidden="true">📖</span><b>${esc(t('wz.resultTitle'))}</b></div>
    <p class="wz-missed-sub">${esc(t('wz.resultSub', { n: wrong.length }))}</p>
    <div class="wz-missed-rows">${rows}</div>
    <span class="wz-sb-note">↗ ${esc(t('wz.newTab'))}</span>
  </div>`;
}

export const WEBZINE_COUNT = Object.keys(WEBZINES).length;
