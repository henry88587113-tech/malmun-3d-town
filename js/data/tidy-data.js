// 🧹 싹 정리 단어 퍼즐 (Tidy-Up Word Puzzle) — 말문 월드 (한국어 학습) 데이터
// · 4방(부엌 정리 · 편의점 진열 · 여행 가방 · 동사 시제) × 9세트 = 카드 108장
// · 카드마다 정답 상자(분류)는 언제나 딱 1개 — 규칙: "무조건 정답은 한개야 두개가 없어"
// · cards 배열 순서 = 화면 자리(0~11) 순서 (상자 색과 자리가 섞이도록 섞어 둠)
// · word = 배우는 말(한국어) · gloss = 뜻 힌트(영어) · ex = 짧은 예문(한국어, 성우 음성 MP3에 들어감)
// · bonus[cat] = 상자 4/4 완성 보너스 문장 (정답 1개 · full 은 그 상자 단어의 ex 와 똑같음)
// · 범용 모듈이라 import 없음 (감사 tests/tidy-audit.mjs 가 그대로 import)
export const TIDY_CONF = {
  world: 'malmun',
  targetLang: 'ko',
  speechLang: 'ko-KR',
  otherLang: 'en',
  progressKey: 'mm3d.tidy.progress.v1',
  soundKey: 'mm3d.tidy.muted.v1',
  lastKey: 'mm3d.tidy.last.v1',
  audioBase: './audio/tidy/',
  howtoKey: 'game.tidy',
  version: '2.0-prod',
};

// 상자(분류) 이름 — 7개국어 [ko, en, ja, zh, vi, id, es]
export const TIDY_CATS = {
  // 🍳 부엌
  waste:      { name: ['껍질·쓰레기', 'Peels & Waste', '皮・ゴミ', '果皮·垃圾', 'Vỏ · Rác', 'Kulit & Sampah', 'Cáscaras y basura'], icon: 'cat_waste', cls: 'tdcat-waste' },
  tools:      { name: ['조리도구', 'Tools', '調理器具', '厨具', 'Dụng cụ nấu', 'Alat masak', 'Utensilios'], icon: 'cat_tools', cls: 'tdcat-tools' },
  dishes:     { name: ['식기', 'Dishes', '食器', '餐具', 'Bát đĩa', 'Perlengkapan makan', 'Vajilla'], icon: 'cat_dishes', cls: 'tdcat-dishes' },
  // 🏪 편의점
  drinks:     { name: ['음료', 'Drinks', '飲み物', '饮料', 'Đồ uống', 'Minuman', 'Bebidas'], icon: 'cat_drinks', cls: 'tdcat-drinks' },
  snacks:     { name: ['간식', 'Snacks', 'おやつ', '零食', 'Đồ ăn vặt', 'Camilan', 'Aperitivos'], icon: 'cat_snacks', cls: 'tdcat-snacks' },
  ready:      { name: ['즉석식품', 'Ready Meals', '即席食品', '即食食品', 'Thực phẩm ăn liền', 'Makanan instan', 'Comida lista'], icon: 'cat_ready', cls: 'tdcat-ready' },
  // 🧳 여행 가방
  summer:     { name: ['여름옷', 'Summer Clothes', '夏服', '夏装', 'Quần áo mùa hè', 'Pakaian musim panas', 'Ropa de verano'], icon: 'cat_summer', cls: 'tdcat-summer' },
  winter:     { name: ['겨울옷', 'Winter Clothes', '冬服', '冬装', 'Quần áo mùa đông', 'Pakaian musim dingin', 'Ropa de invierno'], icon: 'cat_winter', cls: 'tdcat-winter' },
  essentials: { name: ['소품', 'Essentials', '小物', '随身小物', 'Đồ cần thiết', 'Perlengkapan', 'Esenciales'], icon: 'cat_essentials', cls: 'tdcat-essentials' },
  // ⏰ 동사 시제
  past:       { name: ['과거', 'Past', '過去', '过去', 'Quá khứ', 'Lampau', 'Pasado'], icon: 'cat_past', cls: 'tdcat-past' },
  present:    { name: ['현재', 'Present', '現在', '现在', 'Hiện tại', 'Sekarang', 'Presente'], icon: 'cat_present', cls: 'tdcat-present' },
  future:     { name: ['미래', 'Future', '未来', '将来', 'Tương lai', 'Akan datang', 'Futuro'], icon: 'cat_future', cls: 'tdcat-future' },
};

export const TIDY_CAT_ORDER = {
  kitchen: ['waste', 'tools', 'dishes'],
  store: ['drinks', 'snacks', 'ready'],
  travel: ['summer', 'winter', 'essentials'],
  verbs: ['past', 'present', 'future'],
};

export const TIDY_ROOMS = [
  // ============================================================
  // 🍳 1. 부엌 정리 — 2세트 (24장)
  // ============================================================
  {
    id: 'kitchen', emoji: '🍳', kind: 'items',
    sets: [
      {
        id: '1',
        cards: [
          { id: 'k1_orange',     cat: 'waste',  word: '오렌지 껍질',  gloss: 'orange peel',    ex: '오렌지 껍질은 벗겨서 버려요.' },
          { id: 'k1_bowl',       cat: 'dishes', word: '그릇',        gloss: 'bowl',           ex: '그릇에 밥을 담아요.' },
          { id: 'k1_chopsticks', cat: 'dishes', word: '젓가락',      gloss: 'chopsticks',     ex: '젓가락으로 국수를 먹어요.' },
          { id: 'k1_mug',        cat: 'dishes', word: '머그컵',      gloss: 'mug',            ex: '따뜻한 차는 머그컵에 담아 마셔요.' },
          { id: 'k1_banana',     cat: 'waste',  word: '바나나 껍질', gloss: 'banana peel',    ex: '바나나 껍질은 쓰레기통에 버려요.' },
          { id: 'k1_onion',      cat: 'waste',  word: '양파 껍질',   gloss: 'onion skin',     ex: '양파 껍질을 벗겨요.' },
          { id: 'k1_board',      cat: 'tools',  word: '도마',        gloss: 'cutting board',  ex: '채소를 도마 위에서 썰어요.' },
          { id: 'k1_eggshell',   cat: 'waste',  word: '달걀 껍질',   gloss: 'eggshell',       ex: '달걀 껍질은 깨지기 쉬워요.' },
          { id: 'k1_knife',      cat: 'tools',  word: '부엌칼',      gloss: 'chef knife',     ex: '부엌칼로 채소를 썰어요.' },
          { id: 'k1_scissors',   cat: 'tools',  word: '가위',        gloss: 'scissors',       ex: '가위로 김을 잘라요.' },
          { id: 'k1_peeler',     cat: 'tools',  word: '필러',        gloss: 'peeler',         ex: '필러로 감자 껍질을 벗겨요.' },
          { id: 'k1_spoon',      cat: 'dishes', word: '숟가락',      gloss: 'spoon',          ex: '숟가락으로 국을 떠요.' },
        ],
        bonus: {
          waste:  { wordId: 'k1_banana', q: '바나나 ___은 쓰레기통에 버려요.', full: '바나나 껍질은 쓰레기통에 버려요.', ans: '껍질',  opts: ['껍질', '도마', '숟가락'] },
          tools:  { wordId: 'k1_board',  q: '채소를 ___ 위에서 썰어요.',      full: '채소를 도마 위에서 썰어요.',       ans: '도마',  opts: ['도마', '그릇', '머그컵'] },
          dishes: { wordId: 'k1_mug',    q: '따뜻한 차는 ___에 담아 마셔요.', full: '따뜻한 차는 머그컵에 담아 마셔요.', ans: '머그컵', opts: ['머그컵', '필러', '양파 껍질'] },
        },
      },
      {
        id: '2',
        cards: [
          { id: 'k2_applecore', cat: 'waste',  word: '사과 심지',   gloss: 'apple core',     ex: '사과 심지는 쓰레기통에 버려요.' },
          { id: 'k2_plate',     cat: 'dishes', word: '접시',        gloss: 'plate',          ex: '접시에 과일을 담아요.' },
          { id: 'k2_fork',      cat: 'dishes', word: '포크',        gloss: 'fork',           ex: '포크로 케이크를 먹어요.' },
          { id: 'k2_wineglass', cat: 'dishes', word: '와인잔',      gloss: 'wine glass',     ex: '와인잔에 포도주를 따라요.' },
          { id: 'k2_teabag',    cat: 'waste',  word: '티백',        gloss: 'tea bag',        ex: '다 마신 티백은 쓰레기통에 버려요.' },
          { id: 'k2_fishbone',  cat: 'waste',  word: '생선 가시',   gloss: 'fish bone',      ex: '생선 가시를 발라내요.' },
          { id: 'k2_ladle',     cat: 'tools',  word: '국자',        gloss: 'ladle',          ex: '국자로 국을 떠요.' },
          { id: 'k2_coffee',    cat: 'waste',  word: '커피 찌꺼기', gloss: 'coffee grounds', ex: '커피 찌꺼기는 쓰레기통에 버려요.' },
          { id: 'k2_whisk',     cat: 'tools',  word: '거품기',      gloss: 'whisk',          ex: '거품기로 달걀을 풀어요.' },
          { id: 'k2_spatula',   cat: 'tools',  word: '뒤집개',      gloss: 'spatula',        ex: '뒤집개로 전을 뒤집어요.' },
          { id: 'k2_tongs',     cat: 'tools',  word: '집게',        gloss: 'tongs',          ex: '집게로 고기를 집어요.' },
          { id: 'k2_cup',       cat: 'dishes', word: '컵',          gloss: 'cup',            ex: '컵에 물을 따라요.' },
        ],
        bonus: {
          waste:  { wordId: 'k2_teabag', q: '다 마신 ___은 쓰레기통에 버려요.', full: '다 마신 티백은 쓰레기통에 버려요.', ans: '티백', opts: ['티백', '접시', '국자'] },
          tools:  { wordId: 'k2_ladle',  q: '___로 국을 떠요.',               full: '국자로 국을 떠요.',                ans: '국자', opts: ['국자', '포크', '와인잔'] },
          dishes: { wordId: 'k2_cup',    q: '___에 물을 따라요.',              full: '컵에 물을 따라요.',                ans: '컵',   opts: ['컵', '뒤집개', '티백'] },
        },
      },
    ],
  },
  // ============================================================
  // 🏪 2. 편의점 진열 — 2세트 (24장)
  // ============================================================
  {
    id: 'store', emoji: '🏪', kind: 'items',
    sets: [
      {
        id: '1',
        cards: [
          { id: 's1_milk',       cat: 'drinks', word: '우유',        gloss: 'milk',              ex: '우유를 한 잔 마셔요.' },
          { id: 's1_chips',      cat: 'snacks', word: '감자칩',      gloss: 'potato chips',      ex: '감자칩을 오독오독 먹어요.' },
          { id: 's1_chocopie',   cat: 'snacks', word: '초코파이',    gloss: 'choco pie',         ex: '달콤한 초코파이를 한 봉지 먹어요.' },
          { id: 's1_candy',      cat: 'snacks', word: '사탕',        gloss: 'candy',             ex: '사탕은 입에 녹아요.' },
          { id: 's1_bananamilk', cat: 'drinks', word: '바나나맛 우유', gloss: 'banana milk',      ex: '바나나맛 우유는 달콤해요.' },
          { id: 's1_cola',       cat: 'drinks', word: '콜라',        gloss: 'cola',              ex: '콜라는 톡 쏘는 맛이에요.' },
          { id: 's1_cookie',     cat: 'snacks', word: '쿠키',        gloss: 'cookie',            ex: '쿠키를 우유에 찍어 먹어요.' },
          { id: 's1_water',      cat: 'drinks', word: '생수',        gloss: 'bottled water',     ex: '목이 말라서 생수를 마셔요.' },
          { id: 's1_ramen',      cat: 'ready',  word: '컵라면',      gloss: 'cup ramen',         ex: '뜨거운 물을 붓고 컵라면을 먹어요.' },
          { id: 's1_kimbap',     cat: 'ready',  word: '김밥',        gloss: 'kimbap',            ex: '점심으로 김밥을 먹어요.' },
          { id: 's1_riceball',   cat: 'ready',  word: '삼각김밥',    gloss: 'triangle rice ball', ex: '삼각김밥을 간식으로 먹어요.' },
          { id: 's1_hotbar',     cat: 'ready',  word: '핫바',        gloss: 'hot bar',           ex: '핫바를 전자레인지에 데워요.' },
        ],
        bonus: {
          drinks: { wordId: 's1_water',    q: '목이 말라서 ___를 마셔요.',      full: '목이 말라서 생수를 마셔요.',        ans: '생수',     opts: ['생수', '감자칩', '김밥'] },
          snacks: { wordId: 's1_chocopie', q: '달콤한 ___를 한 봉지 먹어요.',   full: '달콤한 초코파이를 한 봉지 먹어요.', ans: '초코파이', opts: ['초코파이', '우유', '컵라면'] },
          ready:  { wordId: 's1_kimbap',   q: '점심으로 ___을 먹어요.',         full: '점심으로 김밥을 먹어요.',           ans: '김밥',     opts: ['김밥', '사탕', '콜라'] },
        },
      },
      {
        id: '2',
        cards: [
          { id: 's2_oj',         cat: 'drinks', word: '오렌지주스',  gloss: 'orange juice',      ex: '아침에 오렌지주스를 마셔요.' },
          { id: 's2_jelly',      cat: 'snacks', word: '젤리',        gloss: 'jelly',             ex: '젤리는 탱글탱글해요.' },
          { id: 's2_chocolate',  cat: 'snacks', word: '초콜릿',      gloss: 'chocolate bar',     ex: '초콜릿을 한 조각 먹어요.' },
          { id: 's2_popcorn',    cat: 'snacks', word: '팝콘',        gloss: 'popcorn',           ex: '영화 볼 때 팝콘을 먹어요.' },
          { id: 's2_icedcoffee', cat: 'drinks', word: '아이스커피',  gloss: 'iced coffee',       ex: '더운 날에는 아이스커피를 마셔요.' },
          { id: 's2_greentea',   cat: 'drinks', word: '녹차',        gloss: 'green tea',         ex: '따뜻한 녹차를 마셔요.' },
          { id: 's2_crackers',   cat: 'snacks', word: '크래커',      gloss: 'crackers',          ex: '크래커는 바삭해요.' },
          { id: 's2_sparkling',  cat: 'drinks', word: '탄산수',      gloss: 'sparkling water',   ex: '탄산수를 시원하게 마셔요.' },
          { id: 's2_bento',      cat: 'ready',  word: '도시락',      gloss: 'bento box',         ex: '도시락을 전자레인지에 데워요.' },
          { id: 's2_sandwich',   cat: 'ready',  word: '샌드위치',    gloss: 'sandwich',          ex: '샌드위치를 반으로 잘라요.' },
          { id: 's2_tteokbokki', cat: 'ready',  word: '떡볶이 컵',   gloss: 'tteokbokki cup',    ex: '매운 떡볶이 컵을 먹어요.' },
          { id: 's2_sausage',    cat: 'ready',  word: '소시지 꼬치', gloss: 'sausage skewer',    ex: '소시지 꼬치는 따뜻해요.' },
        ],
        bonus: {
          drinks: { wordId: 's2_greentea', q: '따뜻한 ___를 마셔요.',        full: '따뜻한 녹차를 마셔요.',          ans: '녹차',     opts: ['녹차', '팝콘', '샌드위치'] },
          snacks: { wordId: 's2_popcorn',  q: '영화 볼 때 ___을 먹어요.',    full: '영화 볼 때 팝콘을 먹어요.',      ans: '팝콘',     opts: ['팝콘', '녹차', '도시락'] },
          ready:  { wordId: 's2_sandwich', q: '___를 반으로 잘라요.',        full: '샌드위치를 반으로 잘라요.',      ans: '샌드위치', opts: ['샌드위치', '젤리', '탄산수'] },
        },
      },
    ],
  },
  // ============================================================
  // 🧳 3. 여행 가방 — 2세트 (24장)
  // ============================================================
  {
    id: 'travel', emoji: '🧳', kind: 'items',
    sets: [
      {
        id: '1',
        cards: [
          { id: 't1_tshirt',     cat: 'summer',     word: '반팔 티셔츠',   gloss: 't-shirt',        ex: '더울 때는 반팔 티셔츠를 입어요.' },
          { id: 't1_cap',        cat: 'summer',     word: '챙모자',        gloss: 'sun cap',        ex: '햇볕이 강해서 챙모자를 써요.' },
          { id: 't1_coat',       cat: 'winter',     word: '코트',          gloss: 'wool coat',      ex: '추울 때는 코트를 입어요.' },
          { id: 't1_gloves',     cat: 'winter',     word: '장갑',          gloss: 'gloves',         ex: '겨울에는 장갑을 껴요.' },
          { id: 't1_shorts',     cat: 'summer',     word: '반바지',        gloss: 'shorts',         ex: '여름에는 반바지를 입어요.' },
          { id: 't1_sunglasses', cat: 'summer',     word: '선글라스',      gloss: 'sunglasses',     ex: '햇빛이 눈부셔서 선글라스를 써요.' },
          { id: 't1_scarf',      cat: 'winter',     word: '목도리',        gloss: 'scarf',          ex: '추울 때는 목도리를 둘러요.' },
          { id: 't1_beanie',     cat: 'winter',     word: '비니',          gloss: 'beanie',         ex: '비니를 쓰면 머리가 따뜻해요.' },
          { id: 't1_charger',    cat: 'essentials', word: '휴대폰 충전기', gloss: 'phone charger',  ex: '휴대폰 충전기를 챙겨요.' },
          { id: 't1_passport',   cat: 'essentials', word: '여권',          gloss: 'passport',       ex: '공항에서 여권을 보여 줘요.' },
          { id: 't1_toothbrush', cat: 'essentials', word: '칫솔',          gloss: 'toothbrush',     ex: '호텔에서 칫솔로 이를 닦아요.' },
          { id: 't1_umbrella',   cat: 'essentials', word: '우산',          gloss: 'umbrella',       ex: '비가 올 것 같아서 우산을 챙겨요.' },
        ],
        bonus: {
          summer:     { wordId: 't1_tshirt',   q: '더울 때는 ___를 입어요.',       full: '더울 때는 반팔 티셔츠를 입어요.', ans: '반팔 티셔츠', opts: ['반팔 티셔츠', '코트', '목도리'] },
          winter:     { wordId: 't1_scarf',    q: '추울 때는 ___를 둘러요.',       full: '추울 때는 목도리를 둘러요.',      ans: '목도리',     opts: ['목도리', '반바지', '선글라스'] },
          essentials: { wordId: 't1_passport', q: '공항에서 ___을 보여 줘요.',     full: '공항에서 여권을 보여 줘요.',      ans: '여권',       opts: ['여권', '우산', '장갑'] },
        },
      },
      {
        id: '2',
        cards: [
          { id: 't2_swimsuit',     cat: 'summer',     word: '수영복',          gloss: 'swimsuit',       ex: '여름 바다에서는 수영복을 입어요.' },
          { id: 't2_sandals',      cat: 'summer',     word: '샌들',            gloss: 'sandals',        ex: '여름에는 샌들을 신어요.' },
          { id: 't2_padded',       cat: 'winter',     word: '패딩 점퍼',       gloss: 'padded jacket',  ex: '겨울에는 패딩 점퍼를 입어요.' },
          { id: 't2_earmuffs',     cat: 'winter',     word: '귀마개',          gloss: 'earmuffs',       ex: '바람이 불 때 귀마개를 껴요.' },
          { id: 't2_tanktop',      cat: 'summer',     word: '민소매 티셔츠',   gloss: 'tank top',       ex: '더운 날에는 민소매 티셔츠를 입어요.' },
          { id: 't2_linen',        cat: 'summer',     word: '린넨 셔츠',       gloss: 'linen shirt',    ex: '시원한 린넨 셔츠를 입어요.' },
          { id: 't2_sweater',      cat: 'winter',     word: '니트 스웨터',     gloss: 'knit sweater',   ex: '따뜻한 니트 스웨터를 입어요.' },
          { id: 't2_thermalsocks', cat: 'winter',     word: '보온 양말',       gloss: 'thermal socks',  ex: '보온 양말을 신으면 발이 따뜻해요.' },
          { id: 't2_powerbank',    cat: 'essentials', word: '보조 배터리',     gloss: 'power bank',     ex: '보조 배터리를 가방에 넣어요.' },
          { id: 't2_ticket',       cat: 'essentials', word: '탑승권',          gloss: 'boarding ticket', ex: '탑승구에서 탑승권을 보여 줘요.' },
          { id: 't2_camera',       cat: 'essentials', word: '카메라',          gloss: 'camera',         ex: '여행지에서 카메라로 사진을 찍어요.' },
          { id: 't2_neckpillow',   cat: 'essentials', word: '목베개',          gloss: 'neck pillow',    ex: '비행기에서 목베개를 베고 자요.' },
        ],
        bonus: {
          summer:     { wordId: 't2_sandals', q: '여름에는 ___을 신어요.',        full: '여름에는 샌들을 신어요.',           ans: '샌들',        opts: ['샌들', '패딩 점퍼', '귀마개'] },
          winter:     { wordId: 't2_sweater', q: '따뜻한 ___를 입어요.',           full: '따뜻한 니트 스웨터를 입어요.',       ans: '니트 스웨터', opts: ['니트 스웨터', '샌들', '수영복'] },
          essentials: { wordId: 't2_ticket',  q: '탑승구에서 ___을 보여 줘요.',     full: '탑승구에서 탑승권을 보여 줘요.',     ans: '탑승권',      opts: ['탑승권', '목베개', '린넨 셔츠'] },
        },
      },
    ],
  },
  // ============================================================
  // ⏰ 4. 동사 시제 정리 — 3세트 (36장) · 12개 동사 × 3시제
  //   각 카드의 verb = 같은 동사 묶음(복습 퀴즈에서 그 동사의 3시제 중 고르기)
  // ============================================================
  {
    id: 'verbs', emoji: '⏰', kind: 'verbs',
    sets: [
      {
        id: '1',
        cards: [
          { id: 'v1_past_go',    cat: 'past',    verb: 'go',    icon: 'v_go',    word: '갔어요',     gloss: 'went',     ex: '어제 학교에 갔어요.' },
          { id: 'v1_pres_eat',   cat: 'present', verb: 'eat',   icon: 'v_eat',   word: '먹어요',     gloss: 'eat',      ex: '오늘 사과를 먹어요.' },
          { id: 'v1_fut_see',    cat: 'future',  verb: 'see',   icon: 'v_see',   word: '볼 거예요',  gloss: 'will see', ex: '내일 드라마를 볼 거예요.' },
          { id: 'v1_pres_sleep', cat: 'present', verb: 'sleep', icon: 'v_sleep', word: '자요',       gloss: 'sleep',    ex: '오늘 일찍 자요.' },
          { id: 'v1_past_eat',   cat: 'past',    verb: 'eat',   icon: 'v_eat',   word: '먹었어요',   gloss: 'ate',      ex: '어제 빵을 먹었어요.' },
          { id: 'v1_pres_go',    cat: 'present', verb: 'go',    icon: 'v_go',    word: '가요',       gloss: 'go',       ex: '오늘 학교에 가요.' },
          { id: 'v1_fut_go',     cat: 'future',  verb: 'go',    icon: 'v_go',    word: '갈 거예요',  gloss: 'will go',  ex: '내일 학교에 갈 거예요.' },
          { id: 'v1_fut_sleep',  cat: 'future',  verb: 'sleep', icon: 'v_sleep', word: '잘 거예요',  gloss: 'will sleep', ex: '내일 푹 잘 거예요.' },
          { id: 'v1_past_see',   cat: 'past',    verb: 'see',   icon: 'v_see',   word: '봤어요',     gloss: 'saw',      ex: '어제 영화를 봤어요.' },
          { id: 'v1_pres_see',   cat: 'present', verb: 'see',   icon: 'v_see',   word: '봐요',       gloss: 'see',      ex: '오늘 티비를 봐요.' },
          { id: 'v1_fut_eat',    cat: 'future',  verb: 'eat',   icon: 'v_eat',   word: '먹을 거예요', gloss: 'will eat', ex: '내일 케이크를 먹을 거예요.' },
          { id: 'v1_past_sleep', cat: 'past',    verb: 'sleep', icon: 'v_sleep', word: '잤어요',     gloss: 'slept',    ex: '어제 일찍 잤어요.' },
        ],
        bonus: {
          past:    { wordId: 'v1_past_go', q: '어제 학교에 ___.', full: '어제 학교에 갔어요.',      ans: '갔어요',    opts: ['갔어요', '가요', '갈 거예요'] },
          present: { wordId: 'v1_pres_go', q: '오늘 학교에 ___.', full: '오늘 학교에 가요.',        ans: '가요',      opts: ['가요', '갔어요', '갈 거예요'] },
          future:  { wordId: 'v1_fut_go',  q: '내일 학교에 ___.', full: '내일 학교에 갈 거예요.',   ans: '갈 거예요', opts: ['갈 거예요', '가요', '갔어요'] },
        },
      },
      {
        id: '2',
        cards: [
          { id: 'v2_past_study', cat: 'past',    verb: 'study', icon: 'v_study', word: '공부했어요',   gloss: 'studied',     ex: '어제 도서관에서 공부했어요.' },
          { id: 'v2_pres_buy',   cat: 'present', verb: 'buy',   icon: 'v_buy',   word: '사요',         gloss: 'buy',         ex: '오늘 과자를 사요.' },
          { id: 'v2_fut_meet',   cat: 'future',  verb: 'meet',  icon: 'v_meet',  word: '만날 거예요',  gloss: 'will meet',   ex: '내일 가족을 만날 거예요.' },
          { id: 'v2_pres_read',  cat: 'present', verb: 'read',  icon: 'v_read',  word: '읽어요',       gloss: 'read',        ex: '오늘 신문을 읽어요.' },
          { id: 'v2_past_buy',   cat: 'past',    verb: 'buy',   icon: 'v_buy',   word: '샀어요',       gloss: 'bought',      ex: '어제 새 신발을 샀어요.' },
          { id: 'v2_pres_study', cat: 'present', verb: 'study', icon: 'v_study', word: '공부해요',     gloss: 'study',       ex: '오늘 교실에서 공부해요.' },
          { id: 'v2_fut_study',  cat: 'future',  verb: 'study', icon: 'v_study', word: '공부할 거예요', gloss: 'will study', ex: '내일 집에서 공부할 거예요.' },
          { id: 'v2_fut_read',   cat: 'future',  verb: 'read',  icon: 'v_read',  word: '읽을 거예요',  gloss: 'will read',   ex: '내일 만화책을 읽을 거예요.' },
          { id: 'v2_past_meet',  cat: 'past',    verb: 'meet',  icon: 'v_meet',  word: '만났어요',     gloss: 'met',         ex: '어제 친구를 만났어요.' },
          { id: 'v2_pres_meet',  cat: 'present', verb: 'meet',  icon: 'v_meet',  word: '만나요',       gloss: 'meet',        ex: '오늘 선생님을 만나요.' },
          { id: 'v2_fut_buy',    cat: 'future',  verb: 'buy',   icon: 'v_buy',   word: '살 거예요',    gloss: 'will buy',    ex: '내일 책을 살 거예요.' },
          { id: 'v2_past_read',  cat: 'past',    verb: 'read',  icon: 'v_read',  word: '읽었어요',     gloss: 'read',        ex: '어제 책을 읽었어요.' },
        ],
        bonus: {
          past:    { wordId: 'v2_past_study', q: '어제 도서관에서 ___.', full: '어제 도서관에서 공부했어요.',   ans: '공부했어요',   opts: ['공부했어요', '공부해요', '공부할 거예요'] },
          present: { wordId: 'v2_pres_study', q: '오늘 교실에서 ___.',   full: '오늘 교실에서 공부해요.',       ans: '공부해요',     opts: ['공부해요', '공부했어요', '공부할 거예요'] },
          future:  { wordId: 'v2_fut_study',  q: '내일 집에서 ___.',     full: '내일 집에서 공부할 거예요.',    ans: '공부할 거예요', opts: ['공부할 거예요', '공부해요', '공부했어요'] },
        },
      },
      {
        id: '3',
        cards: [
          { id: 'v3_past_drink',  cat: 'past',    verb: 'drink',  icon: 'v_drink',  word: '마셨어요',     gloss: 'drank',      ex: '어제 우유를 마셨어요.' },
          { id: 'v3_pres_make',   cat: 'present', verb: 'make',   icon: 'v_make',   word: '만들어요',     gloss: 'make',       ex: '오늘 케이크를 만들어요.' },
          { id: 'v3_fut_listen',  cat: 'future',  verb: 'listen', icon: 'v_listen', word: '들을 거예요',  gloss: 'will hear',  ex: '내일 새 노래를 들을 거예요.' },
          { id: 'v3_pres_write',  cat: 'present', verb: 'write',  icon: 'v_write',  word: '써요',         gloss: 'write',      ex: '오늘 일기를 써요.' },
          { id: 'v3_past_make',   cat: 'past',    verb: 'make',   icon: 'v_make',   word: '만들었어요',   gloss: 'made',       ex: '어제 김밥을 만들었어요.' },
          { id: 'v3_pres_drink',  cat: 'present', verb: 'drink',  icon: 'v_drink',  word: '마셔요',       gloss: 'drink',      ex: '오늘 주스를 마셔요.' },
          { id: 'v3_fut_drink',   cat: 'future',  verb: 'drink',  icon: 'v_drink',  word: '마실 거예요',  gloss: 'will drink', ex: '내일 차를 마실 거예요.' },
          { id: 'v3_fut_write',   cat: 'future',  verb: 'write',  icon: 'v_write',  word: '쓸 거예요',    gloss: 'will write', ex: '내일 메시지를 쓸 거예요.' },
          { id: 'v3_past_listen', cat: 'past',    verb: 'listen', icon: 'v_listen', word: '들었어요',     gloss: 'heard',      ex: '어제 음악을 들었어요.' },
          { id: 'v3_pres_listen', cat: 'present', verb: 'listen', icon: 'v_listen', word: '들어요',       gloss: 'hear',       ex: '오늘 팟캐스트를 들어요.' },
          { id: 'v3_fut_make',    cat: 'future',  verb: 'make',   icon: 'v_make',   word: '만들 거예요',  gloss: 'will make',  ex: '내일 도시락을 만들 거예요.' },
          { id: 'v3_past_write',  cat: 'past',    verb: 'write',  icon: 'v_write',  word: '썼어요',       gloss: 'wrote',      ex: '어제 편지를 썼어요.' },
        ],
        bonus: {
          past:    { wordId: 'v3_past_drink', q: '어제 우유를 ___.', full: '어제 우유를 마셨어요.',     ans: '마셨어요',    opts: ['마셨어요', '마셔요', '마실 거예요'] },
          present: { wordId: 'v3_pres_drink', q: '오늘 주스를 ___.', full: '오늘 주스를 마셔요.',       ans: '마셔요',      opts: ['마셔요', '마셨어요', '마실 거예요'] },
          future:  { wordId: 'v3_fut_drink',  q: '내일 차를 ___.',   full: '내일 차를 마실 거예요.',    ans: '마실 거예요', opts: ['마실 거예요', '마셔요', '마셨어요'] },
        },
      },
    ],
  },
];

// 세트를 펼친 전체 순서 (부엌1 → 부엌2 → 편의점1 → … → 동사3) = 9세트
export const TIDY_FLAT = TIDY_ROOMS.flatMap((r) => r.sets.map((s) => ({ roomId: r.id, setId: s.id })));
export const TIDY_TOTAL_SETS = TIDY_FLAT.length;
export const TIDY_TOTAL_CARDS = TIDY_ROOMS.reduce((n, r) => n + r.sets.reduce((m, s) => m + s.cards.length, 0), 0);

export function tidyRoom(id) { return TIDY_ROOMS.find((r) => r.id === id) || TIDY_ROOMS[0]; }
export function tidySet(roomId, setId) { const r = tidyRoom(roomId); return r.sets.find((s) => s.id === String(setId)) || r.sets[0]; }
export function tidyNextSet(roomId, setId) {
  const i = TIDY_FLAT.findIndex((x) => x.roomId === roomId && x.setId === String(setId));
  return i >= 0 && i < TIDY_FLAT.length - 1 ? TIDY_FLAT[i + 1] : null;
}
