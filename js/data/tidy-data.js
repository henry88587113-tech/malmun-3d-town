// 🧹 싹 정리 단어 퍼즐 (Tidy-Up Word Puzzle) — 말문 월드 (한국어 학습) 데이터
// · 7방(부엌 정리 · 편의점 진열 · 여행 가방 · 학교·교실 · 마트 장보기 · 병원·약국 · 동사 시제) × 18세트 = 카드 216장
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
  // 🏫 학교·교실
  stationery: { name: ['필기구', 'Stationery', '文房具', '文具', 'Dụng cụ viết', 'Alat tulis', 'Papelería'], icon: 'cat_stationery', cls: 'tdcat-stationery' },
  books:      { name: ['책·노트', 'Books & Notes', '本・ノート', '书·笔记本', 'Sách · Vở', 'Buku & Catatan', 'Libros y cuadernos'], icon: 'cat_books', cls: 'tdcat-books' },
  classroom:  { name: ['교실 물건', 'Classroom', '教室のもの', '教室物品', 'Đồ trong lớp', 'Benda kelas', 'Cosas de clase'], icon: 'cat_classroom', cls: 'tdcat-classroom' },
  // 🛒 마트 장보기
  produce:    { name: ['과일·채소', 'Produce', '果物・野菜', '水果·蔬菜', 'Trái cây · Rau', 'Buah & Sayur', 'Frutas y verduras'], icon: 'cat_produce', cls: 'tdcat-produce' },
  meat:       { name: ['고기·해산물', 'Meat & Seafood', '肉・魚介', '肉·海鲜', 'Thịt · Hải sản', 'Daging & Seafood', 'Carne y mariscos'], icon: 'cat_meat', cls: 'tdcat-meat' },
  condiments: { name: ['양념·소스', 'Condiments', '調味料・ソース', '调味料·酱料', 'Gia vị · Nước sốt', 'Bumbu & Saus', 'Condimentos y salsas'], icon: 'cat_condiments', cls: 'tdcat-condiments' },
  // 🏥 병원·약국
  symptoms:   { name: ['증상', 'Symptoms', '症状', '症状', 'Triệu chứng', 'Gejala', 'Síntomas'], icon: 'cat_symptoms', cls: 'tdcat-symptoms' },
  exam:       { name: ['진료·검사', 'Exam & Care', '診察・検査', '诊疗·检查', 'Khám & Kiểm tra', 'Pemeriksaan', 'Consulta y pruebas'], icon: 'cat_exam', cls: 'tdcat-exam' },
  medicine:   { name: ['약·치료', 'Medicine & First Aid', '薬・治療', '药·治疗', 'Thuốc & Sơ cứu', 'Obat & P3K', 'Medicina y botiquín'], icon: 'cat_medicine', cls: 'tdcat-medicine' },
};

export const TIDY_CAT_ORDER = {
  kitchen: ['waste', 'tools', 'dishes'],
  store: ['drinks', 'snacks', 'ready'],
  travel: ['summer', 'winter', 'essentials'],
  school: ['stationery', 'books', 'classroom'],
  market: ['produce', 'meat', 'condiments'],
  hospital: ['symptoms', 'exam', 'medicine'],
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
  // 🏫 school — 2세트 (24장)
  // ============================================================
  {
    id: 'school', emoji: '🏫', kind: 'items',
    sets: [
      {
        id: '1',
        cards: [
          { id: 'sc1_pencil', cat: 'stationery', word: '연필', gloss: 'pencil', ex: '연필로 공책에 글씨를 써요.' },
          { id: 'sc1_desk', cat: 'classroom', word: '책상', gloss: 'desk', ex: '책상에 앉아서 공부해요.' },
          { id: 'sc1_notebook', cat: 'books', word: '공책', gloss: 'notebook', ex: '공책에 오늘 배운 것을 적어요.' },
          { id: 'sc1_highlighter', cat: 'stationery', word: '형광펜', gloss: 'highlighter', ex: '형광펜으로 중요한 곳에 줄을 그어요.' },
          { id: 'sc1_chalkboard', cat: 'classroom', word: '칠판', gloss: 'chalkboard', ex: '선생님이 칠판에 글씨를 써요.' },
          { id: 'sc1_eraser', cat: 'stationery', word: '지우개', gloss: 'eraser', ex: '지우개로 연필 글씨를 지워요.' },
          { id: 'sc1_textbook', cat: 'books', word: '교과서', gloss: 'textbook', ex: '수업 시간에 교과서를 펼쳐요.' },
          { id: 'sc1_ballpointpen', cat: 'stationery', word: '볼펜', gloss: 'ballpoint pen', ex: '볼펜으로 이름을 써요.' },
          { id: 'sc1_clock', cat: 'classroom', word: '시계', gloss: 'clock', ex: '교실 벽에 걸린 시계를 봐요.' },
          { id: 'sc1_dictionary', cat: 'books', word: '사전', gloss: 'dictionary', ex: '모르는 단어는 사전에서 찾아요.' },
          { id: 'sc1_workbook', cat: 'books', word: '문제집', gloss: 'workbook', ex: '문제집에 있는 문제를 풀어요.' },
          { id: 'sc1_chair', cat: 'classroom', word: '의자', gloss: 'chair', ex: '의자에 앉아요.' },
        ],
        bonus: {
          stationery: { wordId: 'sc1_pencil', q: '___로 공책에 글씨를 써요.', full: '연필로 공책에 글씨를 써요.', ans: '연필', opts: ['연필', '칠판', '교과서'] },
          books: { wordId: 'sc1_dictionary', q: '모르는 단어는 ___에서 찾아요.', full: '모르는 단어는 사전에서 찾아요.', ans: '사전', opts: ['사전', '형광펜', '의자'] },
          classroom: { wordId: 'sc1_chalkboard', q: '선생님이 ___에 글씨를 써요.', full: '선생님이 칠판에 글씨를 써요.', ans: '칠판', opts: ['칠판', '지우개', '볼펜'] },
        },
      },
      {
        id: '2',
        cards: [
          { id: 'sc2_ruler', cat: 'stationery', word: '자', gloss: 'ruler', ex: '자로 선을 반듯하게 그어요.' },
          { id: 'sc2_backpack', cat: 'classroom', word: '책가방', gloss: 'backpack', ex: '책가방에 책과 필통을 넣어요.' },
          { id: 'sc2_diary', cat: 'books', word: '일기장', gloss: 'diary', ex: '일기장에 오늘 있었던 일을 써요.' },
          { id: 'sc2_crayon', cat: 'stationery', word: '크레용', gloss: 'crayon', ex: '크레용으로 그림을 색칠해요.' },
          { id: 'sc2_globe', cat: 'classroom', word: '지구본', gloss: 'globe', ex: '지구본에서 나라를 찾아봐요.' },
          { id: 'sc2_gluestick', cat: 'stationery', word: '딱풀', gloss: 'glue stick', ex: '딱풀로 종이를 붙여요.' },
          { id: 'sc2_comic', cat: 'books', word: '만화책', gloss: 'comic book', ex: '쉬는 시간에 만화책을 읽어요.' },
          { id: 'sc2_marker', cat: 'stationery', word: '마커펜', gloss: 'marker', ex: '마커펜으로 큰 글씨를 써요.' },
          { id: 'sc2_locker', cat: 'classroom', word: '사물함', gloss: 'locker', ex: '사물함에 가방을 넣어요.' },
          { id: 'sc2_map', cat: 'books', word: '지도', gloss: 'map', ex: '벽에 걸린 지도에서 우리 동네를 찾아요.' },
          { id: 'sc2_newspaper', cat: 'books', word: '신문', gloss: 'newspaper', ex: '아침마다 신문을 읽어요.' },
          { id: 'sc2_projector', cat: 'classroom', word: '프로젝터', gloss: 'projector', ex: '프로젝터로 화면을 벽에 비춰요.' },
        ],
        bonus: {
          stationery: { wordId: 'sc2_ruler', q: '___로 선을 반듯하게 그어요.', full: '자로 선을 반듯하게 그어요.', ans: '자', opts: ['자', '일기장', '사물함'] },
          books: { wordId: 'sc2_diary', q: '___에 오늘 있었던 일을 써요.', full: '일기장에 오늘 있었던 일을 써요.', ans: '일기장', opts: ['일기장', '딱풀', '프로젝터'] },
          classroom: { wordId: 'sc2_projector', q: '___로 화면을 벽에 비춰요.', full: '프로젝터로 화면을 벽에 비춰요.', ans: '프로젝터', opts: ['프로젝터', '크레용', '만화책'] },
        },
      },
    ],
  },
  // ============================================================
  // 🛒 market — 2세트 (24장)
  // ============================================================
  {
    id: 'market', emoji: '🛒', kind: 'items',
    sets: [
      {
        id: '1',
        cards: [
          { id: 'mk1_apple', cat: 'produce', word: '사과', gloss: 'apple', ex: '아침마다 사과를 한 개 먹어요.' },
          { id: 'mk1_beef', cat: 'meat', word: '소고기', gloss: 'beef', ex: '소고기로 불고기를 만들어요.' },
          { id: 'mk1_soysauce', cat: 'condiments', word: '간장', gloss: 'soy sauce', ex: '간장으로 맛을 내요.' },
          { id: 'mk1_salt', cat: 'condiments', word: '소금', gloss: 'salt', ex: '국에 소금을 조금 넣어요.' },
          { id: 'mk1_banana', cat: 'produce', word: '바나나', gloss: 'banana', ex: '바나나는 달콤해요.' },
          { id: 'mk1_shrimp', cat: 'meat', word: '새우', gloss: 'shrimp', ex: '새우를 바삭하게 튀겨요.' },
          { id: 'mk1_carrot', cat: 'produce', word: '당근', gloss: 'carrot', ex: '토끼는 당근을 좋아해요.' },
          { id: 'mk1_ketchup', cat: 'condiments', word: '케첩', gloss: 'ketchup', ex: '감자튀김에 케첩을 뿌려요.' },
          { id: 'mk1_pork', cat: 'meat', word: '돼지고기', gloss: 'pork', ex: '돼지고기로 삼겹살을 구워요.' },
          { id: 'mk1_sugar', cat: 'condiments', word: '설탕', gloss: 'sugar', ex: '커피에 설탕을 넣어요.' },
          { id: 'mk1_onion', cat: 'produce', word: '양파', gloss: 'onion', ex: '양파를 썰면 눈물이 나요.' },
          { id: 'mk1_salmon', cat: 'meat', word: '연어', gloss: 'salmon', ex: '연어 회를 먹어 봤어요.' },
        ],
        bonus: {
          produce: { wordId: 'mk1_apple', q: '아침마다 ___를 한 개 먹어요.', full: '아침마다 사과를 한 개 먹어요.', ans: '사과', opts: ['사과', '소고기', '간장'] },
          meat: { wordId: 'mk1_beef', q: '___로 불고기를 만들어요.', full: '소고기로 불고기를 만들어요.', ans: '소고기', opts: ['소고기', '바나나', '케첩'] },
          condiments: { wordId: 'mk1_soysauce', q: '___으로 맛을 내요.', full: '간장으로 맛을 내요.', ans: '간장', opts: ['간장', '새우', '당근'] },
        },
      },
      {
        id: '2',
        cards: [
          { id: 'mk2_strawberry', cat: 'produce', word: '딸기', gloss: 'strawberry', ex: '봄에는 딸기가 아주 달아요.' },
          { id: 'mk2_chicken', cat: 'meat', word: '닭고기', gloss: 'chicken', ex: '닭고기로 백숙을 끓여요.' },
          { id: 'mk2_vinegar', cat: 'condiments', word: '식초', gloss: 'vinegar', ex: '물에 식초를 한 숟가락 넣어요.' },
          { id: 'mk2_pepper', cat: 'condiments', word: '후추', gloss: 'black pepper', ex: '스프에 후추를 뿌려요.' },
          { id: 'mk2_grape', cat: 'produce', word: '포도', gloss: 'grape', ex: '포도는 껍질째 먹어도 돼요.' },
          { id: 'mk2_squid', cat: 'meat', word: '오징어', gloss: 'squid', ex: '오징어를 길게 잘라요.' },
          { id: 'mk2_broccoli', cat: 'produce', word: '브로콜리', gloss: 'broccoli', ex: '브로콜리를 데쳐서 먹어요.' },
          { id: 'mk2_honey', cat: 'condiments', word: '꿀', gloss: 'honey', ex: '빵에 꿀을 발라요.' },
          { id: 'mk2_sausage', cat: 'meat', word: '소시지', gloss: 'sausage', ex: '소시지를 프라이팬에 구워요.' },
          { id: 'mk2_mustard', cat: 'condiments', word: '겨자', gloss: 'mustard', ex: '샌드위치에 겨자를 넣어요.' },
          { id: 'mk2_potato', cat: 'produce', word: '감자', gloss: 'potato', ex: '감자로 감자탕을 끓여요.' },
          { id: 'mk2_crab', cat: 'meat', word: '꽃게', gloss: 'crab', ex: '꽃게는 가을에 가장 맛있어요.' },
        ],
        bonus: {
          produce: { wordId: 'mk2_strawberry', q: '봄에는 ___가 아주 달아요.', full: '봄에는 딸기가 아주 달아요.', ans: '딸기', opts: ['딸기', '닭고기', '식초'] },
          meat: { wordId: 'mk2_chicken', q: '___로 백숙을 끓여요.', full: '닭고기로 백숙을 끓여요.', ans: '닭고기', opts: ['닭고기', '포도', '후추'] },
          condiments: { wordId: 'mk2_vinegar', q: '물에 ___를 한 숟가락 넣어요.', full: '물에 식초를 한 숟가락 넣어요.', ans: '식초', opts: ['식초', '오징어', '브로콜리'] },
        },
      },
    ],
  },
  // ============================================================
  // 🏥 hospital — 2세트 (24장)
  // ============================================================
  {
    id: 'hospital', emoji: '🏥', kind: 'items',
    sets: [
      {
        id: '1',
        cards: [
          { id: 'hp1_fever', cat: 'symptoms', word: '열', gloss: 'fever', ex: '열이 38도라서 많이 뜨거워요.' },
          { id: 'hp1_thermometer', cat: 'exam', word: '체온계', gloss: 'thermometer', ex: '체온계로 열을 재요.' },
          { id: 'hp1_pill', cat: 'medicine', word: '알약', gloss: 'pill', ex: '식후에 알약을 한 알 먹어요.' },
          { id: 'hp1_cough', cat: 'symptoms', word: '기침', gloss: 'cough', ex: '밤새 기침이 나서 잠을 못 잤어요.' },
          { id: 'hp1_stethoscope', cat: 'exam', word: '청진기', gloss: 'stethoscope', ex: '의사 선생님이 청진기로 가슴을 들어요.' },
          { id: 'hp1_syrup', cat: 'medicine', word: '감기 시럽', gloss: 'cough syrup', ex: '감기 시럽을 한 스푼 먹어요.' },
          { id: 'hp1_headache', cat: 'symptoms', word: '두통', gloss: 'headache', ex: '두통이 심해서 약을 먹었어요.' },
          { id: 'hp1_bloodtest', cat: 'exam', word: '피 검사', gloss: 'blood test', ex: '피 검사로 건강 상태를 알아봐요.' },
          { id: 'hp1_bandage', cat: 'medicine', word: '반창고', gloss: 'bandage', ex: '상처에 반창고를 붙여요.' },
          { id: 'hp1_stomachache', cat: 'symptoms', word: '복통', gloss: 'stomachache', ex: '복통이 있어서 병원에 갔어요.' },
          { id: 'hp1_xray', cat: 'exam', word: '엑스레이', gloss: 'X-ray', ex: '엑스레이로 뼈를 찍어요.' },
          { id: 'hp1_ointment', cat: 'medicine', word: '연고', gloss: 'ointment', ex: '긁은 곳에 연고를 발라요.' },
        ],
        bonus: {
          symptoms: { wordId: 'hp1_fever', q: '___이 38도라서 많이 뜨거워요.', full: '열이 38도라서 많이 뜨거워요.', ans: '열', opts: ['열', '체온계', '알약'] },
          exam: { wordId: 'hp1_stethoscope', q: '의사 선생님이 ___로 가슴을 들어요.', full: '의사 선생님이 청진기로 가슴을 들어요.', ans: '청진기', opts: ['청진기', '기침', '반창고'] },
          medicine: { wordId: 'hp1_pill', q: '식후에 ___을 한 알 먹어요.', full: '식후에 알약을 한 알 먹어요.', ans: '알약', opts: ['알약', '두통', '엑스레이'] },
        },
      },
      {
        id: '2',
        cards: [
          { id: 'hp2_sneeze', cat: 'symptoms', word: '재채기', gloss: 'sneeze', ex: '꽃가루 때문에 재채기가 나요.' },
          { id: 'hp2_bp', cat: 'exam', word: '혈압', gloss: 'blood pressure', ex: '혈압을 재면 120이에요.' },
          { id: 'hp2_eyedrops', cat: 'medicine', word: '안약', gloss: 'eye drops', ex: '눈이 뻑뻑해서 안약을 넣어요.' },
          { id: 'hp2_runny', cat: 'symptoms', word: '콧물', gloss: 'runny nose', ex: '감기에 걸려서 콧물이 나요.' },
          { id: 'hp2_injection', cat: 'exam', word: '주사', gloss: 'injection', ex: '팔에 주사를 맞았어요.' },
          { id: 'hp2_icepack', cat: 'medicine', word: '냉찜질 팩', gloss: 'ice pack', ex: '발목을 삐어서 냉찜질 팩을 올려요.' },
          { id: 'hp2_dizzy', cat: 'symptoms', word: '어지럼증', gloss: 'dizziness', ex: '갑자기 어지럼증이 생겼어요.' },
          { id: 'hp2_checkup', cat: 'exam', word: '건강검진', gloss: 'checkup', ex: '매년 건강검진을 받아요.' },
          { id: 'hp2_vitamin', cat: 'medicine', word: '비타민', gloss: 'vitamin', ex: '아침마다 비타민을 하나 먹어요.' },
          { id: 'hp2_toothache', cat: 'symptoms', word: '치통', gloss: 'toothache', ex: '충치 때문에 치통이 심해요.' },
          { id: 'hp2_mask', cat: 'exam', word: '마스크', gloss: 'mask', ex: '감기 예방을 위해 마스크를 써요.' },
          { id: 'hp2_cast', cat: 'medicine', word: '깁스', gloss: 'cast', ex: '다리가 부러져서 깁스를 했어요.' },
        ],
        bonus: {
          symptoms: { wordId: 'hp2_sneeze', q: '꽃가루 때문에 ___가 나요.', full: '꽃가루 때문에 재채기가 나요.', ans: '재채기', opts: ['재채기', '혈압', '안약'] },
          exam: { wordId: 'hp2_bp', q: '___을 재면 120이에요.', full: '혈압을 재면 120이에요.', ans: '혈압', opts: ['혈압', '콧물', '냉찜질 팩'] },
          medicine: { wordId: 'hp2_vitamin', q: '아침마다 ___을 하나 먹어요.', full: '아침마다 비타민을 하나 먹어요.', ans: '비타민', opts: ['비타민', '어지럼증', '마스크'] },
        },
      },
    ],
  },
  // ============================================================
  // ⏰ 동사 시제 정리 — 6세트 (72장) · 24개 동사 × 3시제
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
      {
        id: '4',
        cards: [
          { id: 'v4_past_walk', cat: 'past', verb: 'walk', icon: 'v_walk', word: '걸었어요', gloss: 'walked', ex: '어제 공원에서 걸었어요.' },
          { id: 'v4_pres_jump', cat: 'present', verb: 'jump', icon: 'v_jump', word: '뛰어요', gloss: 'jump', ex: '오늘 운동장에서 뛰어요.' },
          { id: 'v4_fut_laugh', cat: 'future', verb: 'laugh', icon: 'v_laugh', word: '웃을 거예요', gloss: 'will laugh', ex: '내일 만화를 보고 웃을 거예요.' },
          { id: 'v4_pres_cry', cat: 'present', verb: 'cry', icon: 'v_cry', word: '울어요', gloss: 'cry', ex: '오늘 슬픈 영화라서 울어요.' },
          { id: 'v4_past_jump', cat: 'past', verb: 'jump', icon: 'v_jump', word: '뛰었어요', gloss: 'jumped', ex: '어제 운동장에서 뛰었어요.' },
          { id: 'v4_pres_walk', cat: 'present', verb: 'walk', icon: 'v_walk', word: '걸어요', gloss: 'walk', ex: '오늘 공원에서 걸어요.' },
          { id: 'v4_fut_walk', cat: 'future', verb: 'walk', icon: 'v_walk', word: '걸을 거예요', gloss: 'will walk', ex: '내일 공원에서 걸을 거예요.' },
          { id: 'v4_fut_cry', cat: 'future', verb: 'cry', icon: 'v_cry', word: '울 거예요', gloss: 'will cry', ex: '내일 슬픈 영화라서 울 거예요.' },
          { id: 'v4_past_laugh', cat: 'past', verb: 'laugh', icon: 'v_laugh', word: '웃었어요', gloss: 'laughed', ex: '어제 만화를 보고 웃었어요.' },
          { id: 'v4_pres_laugh', cat: 'present', verb: 'laugh', icon: 'v_laugh', word: '웃어요', gloss: 'laugh', ex: '오늘 만화를 보고 웃어요.' },
          { id: 'v4_fut_jump', cat: 'future', verb: 'jump', icon: 'v_jump', word: '뛸 거예요', gloss: 'will jump', ex: '내일 운동장에서 뛸 거예요.' },
          { id: 'v4_past_cry', cat: 'past', verb: 'cry', icon: 'v_cry', word: '울었어요', gloss: 'cried', ex: '어제 슬픈 영화라서 울었어요.' },
        ],
        bonus: {
          past: { wordId: 'v4_past_walk', q: '어제 공원에서 ___.', full: '어제 공원에서 걸었어요.', ans: '걸었어요', opts: ['걸었어요', '걸어요', '걸을 거예요'] },
          present: { wordId: 'v4_pres_walk', q: '오늘 공원에서 ___.', full: '오늘 공원에서 걸어요.', ans: '걸어요', opts: ['걸어요', '걸었어요', '걸을 거예요'] },
          future: { wordId: 'v4_fut_walk', q: '내일 공원에서 ___.', full: '내일 공원에서 걸을 거예요.', ans: '걸을 거예요', opts: ['걸을 거예요', '걸어요', '걸었어요'] },
        },
      },
      {
        id: '5',
        cards: [
          { id: 'v5_past_learn', cat: 'past', verb: 'learn', icon: 'v_learn', word: '배웠어요', gloss: 'learned', ex: '어제 태권도를 배웠어요.' },
          { id: 'v5_pres_teach', cat: 'present', verb: 'teach', icon: 'v_teach', word: '가르쳐요', gloss: 'teach', ex: '오늘 동생에게 한글을 가르쳐요.' },
          { id: 'v5_fut_open', cat: 'future', verb: 'open', icon: 'v_open', word: '열 거예요', gloss: 'will open', ex: '내일 창문을 열 거예요.' },
          { id: 'v5_pres_close', cat: 'present', verb: 'close', icon: 'v_close', word: '닫아요', gloss: 'close', ex: '오늘 문을 닫아요.' },
          { id: 'v5_past_teach', cat: 'past', verb: 'teach', icon: 'v_teach', word: '가르쳤어요', gloss: 'taught', ex: '어제 동생에게 한글을 가르쳤어요.' },
          { id: 'v5_pres_learn', cat: 'present', verb: 'learn', icon: 'v_learn', word: '배워요', gloss: 'learn', ex: '오늘 태권도를 배워요.' },
          { id: 'v5_fut_learn', cat: 'future', verb: 'learn', icon: 'v_learn', word: '배울 거예요', gloss: 'will learn', ex: '내일 태권도를 배울 거예요.' },
          { id: 'v5_fut_close', cat: 'future', verb: 'close', icon: 'v_close', word: '닫을 거예요', gloss: 'will close', ex: '내일 문을 닫을 거예요.' },
          { id: 'v5_past_open', cat: 'past', verb: 'open', icon: 'v_open', word: '열었어요', gloss: 'opened', ex: '어제 창문을 열었어요.' },
          { id: 'v5_pres_open', cat: 'present', verb: 'open', icon: 'v_open', word: '열어요', gloss: 'open', ex: '오늘 창문을 열어요.' },
          { id: 'v5_fut_teach', cat: 'future', verb: 'teach', icon: 'v_teach', word: '가르칠 거예요', gloss: 'will teach', ex: '내일 동생에게 한글을 가르칠 거예요.' },
          { id: 'v5_past_close', cat: 'past', verb: 'close', icon: 'v_close', word: '닫았어요', gloss: 'closed', ex: '어제 문을 닫았어요.' },
        ],
        bonus: {
          past: { wordId: 'v5_past_learn', q: '어제 태권도를 ___.', full: '어제 태권도를 배웠어요.', ans: '배웠어요', opts: ['배웠어요', '배워요', '배울 거예요'] },
          present: { wordId: 'v5_pres_learn', q: '오늘 태권도를 ___.', full: '오늘 태권도를 배워요.', ans: '배워요', opts: ['배워요', '배웠어요', '배울 거예요'] },
          future: { wordId: 'v5_fut_learn', q: '내일 태권도를 ___.', full: '내일 태권도를 배울 거예요.', ans: '배울 거예요', opts: ['배울 거예요', '배워요', '배웠어요'] },
        },
      },
      {
        id: '6',
        cards: [
          { id: 'v6_past_find', cat: 'past', verb: 'find', icon: 'v_find', word: '찾았어요', gloss: 'found', ex: '어제 잃어버린 열쇠를 찾았어요.' },
          { id: 'v6_pres_wash', cat: 'present', verb: 'wash', icon: 'v_wash', word: '씻어요', gloss: 'wash', ex: '오늘 손을 깨끗이 씻어요.' },
          { id: 'v6_fut_cook', cat: 'future', verb: 'cook', icon: 'v_cook', word: '요리할 거예요', gloss: 'will cook', ex: '내일 저녁에 김치찌개를 요리할 거예요.' },
          { id: 'v6_pres_clean', cat: 'present', verb: 'clean', icon: 'v_clean', word: '청소해요', gloss: 'clean', ex: '오늘 방을 깨끗이 청소해요.' },
          { id: 'v6_past_wash', cat: 'past', verb: 'wash', icon: 'v_wash', word: '씻었어요', gloss: 'washed', ex: '어제 손을 깨끗이 씻었어요.' },
          { id: 'v6_pres_find', cat: 'present', verb: 'find', icon: 'v_find', word: '찾아요', gloss: 'find', ex: '오늘 잃어버린 열쇠를 찾아요.' },
          { id: 'v6_fut_find', cat: 'future', verb: 'find', icon: 'v_find', word: '찾을 거예요', gloss: 'will find', ex: '내일 잃어버린 열쇠를 찾을 거예요.' },
          { id: 'v6_fut_clean', cat: 'future', verb: 'clean', icon: 'v_clean', word: '청소할 거예요', gloss: 'will clean', ex: '내일 방을 깨끗이 청소할 거예요.' },
          { id: 'v6_past_cook', cat: 'past', verb: 'cook', icon: 'v_cook', word: '요리했어요', gloss: 'cooked', ex: '어제 저녁에 김치찌개를 요리했어요.' },
          { id: 'v6_pres_cook', cat: 'present', verb: 'cook', icon: 'v_cook', word: '요리해요', gloss: 'cook', ex: '오늘 저녁에 김치찌개를 요리해요.' },
          { id: 'v6_fut_wash', cat: 'future', verb: 'wash', icon: 'v_wash', word: '씻을 거예요', gloss: 'will wash', ex: '내일 손을 깨끗이 씻을 거예요.' },
          { id: 'v6_past_clean', cat: 'past', verb: 'clean', icon: 'v_clean', word: '청소했어요', gloss: 'cleaned', ex: '어제 방을 깨끗이 청소했어요.' },
        ],
        bonus: {
          past: { wordId: 'v6_past_find', q: '어제 잃어버린 열쇠를 ___.', full: '어제 잃어버린 열쇠를 찾았어요.', ans: '찾았어요', opts: ['찾았어요', '찾아요', '찾을 거예요'] },
          present: { wordId: 'v6_pres_find', q: '오늘 잃어버린 열쇠를 ___.', full: '오늘 잃어버린 열쇠를 찾아요.', ans: '찾아요', opts: ['찾아요', '찾았어요', '찾을 거예요'] },
          future: { wordId: 'v6_fut_find', q: '내일 잃어버린 열쇠를 ___.', full: '내일 잃어버린 열쇠를 찾을 거예요.', ans: '찾을 거예요', opts: ['찾을 거예요', '찾아요', '찾았어요'] },
        },
      },
    ],
  },
];

// 세트를 펼친 전체 순서 (부엌1 → … → 병원2 → 동사6) = 18세트 · 216장
export const TIDY_FLAT = TIDY_ROOMS.flatMap((r) => r.sets.map((s) => ({ roomId: r.id, setId: s.id })));
export const TIDY_TOTAL_SETS = TIDY_FLAT.length;
export const TIDY_TOTAL_CARDS = TIDY_ROOMS.reduce((n, r) => n + r.sets.reduce((m, s) => m + s.cards.length, 0), 0);

export function tidyRoom(id) { return TIDY_ROOMS.find((r) => r.id === id) || TIDY_ROOMS[0]; }
export function tidySet(roomId, setId) { const r = tidyRoom(roomId); return r.sets.find((s) => s.id === String(setId)) || r.sets[0]; }
export function tidyNextSet(roomId, setId) {
  const i = TIDY_FLAT.findIndex((x) => x.roomId === roomId && x.setId === String(setId));
  return i >= 0 && i < TIDY_FLAT.length - 1 ? TIDY_FLAT[i + 1] : null;
}
