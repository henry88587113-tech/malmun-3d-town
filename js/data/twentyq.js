// 말문클릭 3D 한국어 타운 — ❓ 스무고개(20 Questions) 챌린지 데이터 (확장형)
//
// · 단어 추가: RAW_WORDS 에 한 줄만 추가하면 게임·질문·후보·AI가 자동으로 반영됩니다 (코드 수정 0).
// · 각 단어는 한국어/영어 이름 + 이모지 + 분류(cat) + 예/아니요 속성 22종(yes 배열)을 가집니다.
//   (분류 속성 6종: isFood·isAnimal·isObject·isPlace·isVehicle·isNature 중 정확히 1개가 자동 true)
// · 질문 템플릿(ATTRS)은 한국어 존댓말 + 영어 Is it …? / Can you …? / Does it …? 어순 — 100% 즉시 응답 (외부 비용 0원).
// · 검수: `node tests/twentyq-audit.mjs` (단어 수·속성 완전성·중복·한글 누출·예문·엔진 동작)

// ---------- 분류 ----------
export const CATS = {
  food: { icon: '🍽️', ko: '음식', en: 'Food' },
  animal: { icon: '🐾', ko: '동물', en: 'Animals' },
  object: { icon: '🧸', ko: '물건', en: 'Objects' },
  place: { icon: '📍', ko: '장소', en: 'Places' },
  vehicle: { icon: '🚗', ko: '교통수단', en: 'Vehicles' },
  nature: { icon: '🌿', ko: '자연', en: 'Nature' },
};

// 분류 → 대표 속성 키 (단어의 cat 이 자동으로 이 속성을 true 로 만듭니다)
export const CAT_ATTR = {
  food: 'isFood',
  animal: 'isAnimal',
  object: 'isObject',
  place: 'isPlace',
  vehicle: 'isVehicle',
  nature: 'isNature',
};

// ---------- 질문 템플릿 (22종) — 한국어 존댓말 / English Yes-No questions ----------
export const ATTRS = [
  // 분류 질문 6종
  { key: 'isFood', icon: '🍔', ko: '음식이에요?', en: 'Is it food?' },
  { key: 'isAnimal', icon: '🐾', ko: '동물이에요?', en: 'Is it an animal?' },
  { key: 'isObject', icon: '🧸', ko: '물건이에요?', en: 'Is it an object?' },
  { key: 'isPlace', icon: '📍', ko: '장소예요?', en: 'Is it a place?' },
  { key: 'isVehicle', icon: '🚗', ko: '탈것이에요?', en: 'Is it a vehicle?' },
  { key: 'isNature', icon: '🌿', ko: '자연이에요?', en: 'Is it in nature?' },
  // 특징 질문 16종
  { key: 'isBig', icon: '⬆️', ko: '커요?', en: 'Is it big?' },
  { key: 'isSmall', icon: '⬇️', ko: '작아요?', en: 'Is it small?' },
  { key: 'isRed', icon: '🔴', ko: '빨간색이에요?', en: 'Is it red?' },
  { key: 'isYellow', icon: '🟡', ko: '노란색이에요?', en: 'Is it yellow?' },
  { key: 'isWhite', icon: '⚪', ko: '하얀색이에요?', en: 'Is it white?' },
  { key: 'isGreen', icon: '🟢', ko: '초록색이에요?', en: 'Is it green?' },
  { key: 'isInHome', icon: '🏠', ko: '집에 있어요?', en: 'Is it in a house?' },
  { key: 'isAlive', icon: '💓', ko: '살아 있어요?', en: 'Is it alive?' },
  { key: 'canEat', icon: '😋', ko: '먹을 수 있어요?', en: 'Can you eat it?' },
  { key: 'isHot', icon: '🔥', ko: '뜨거워요?', en: 'Is it hot?' },
  { key: 'isCold', icon: '❄️', ko: '차가워요?', en: 'Is it cold?' },
  { key: 'hasWheels', icon: '🛞', ko: '바퀴가 있어요?', en: 'Does it have wheels?' },
  { key: 'makesSound', icon: '🔊', ko: '소리가 나요?', en: 'Does it make a sound?' },
  { key: 'isSoft', icon: '☁️', ko: '부드러워요?', en: 'Is it soft?' },
  { key: 'isSweet', icon: '🍯', ko: '달콤해요?', en: 'Is it sweet?' },
  { key: 'usedDaily', icon: '📅', ko: '매일 써요?', en: 'Do you use it every day?' },
  { key: 'canFly', icon: '🕊️', ko: '날 수 있어요?', en: 'Can it fly?' },
  { key: 'canWear', icon: '👕', ko: '입거나 써요?', en: 'Can you wear it?' },
  { key: 'hasLegs', icon: '🦵', ko: '다리가 있어요?', en: 'Does it have legs?' },
];

export const ATTR_BY_KEY = Object.fromEntries(ATTRS.map((a) => [a.key, a]));
export const ATTR_KEYS = ATTRS.map((a) => a.key);

// ---------- 단어 원본 (88개 · 분류 6종 · 초급 위주) ----------
// yes: 추가로 true 인 속성 키 목록 (분류 속성은 cat 에서 자동 true, 나머지 속성은 기본 false)
const RAW_WORDS = [
  // ===== 🍽️ 음식 (16) =====
  { id: 'apple', emoji: '🍎', ko: '사과', en: 'apple', cat: 'food', yes: ['canEat', 'isSmall', 'isRed', 'isSweet'], exKo: '사과가 빨개요.', exEn: 'The apple is red.' },
  { id: 'banana', emoji: '🍌', ko: '바나나', en: 'banana', cat: 'food', yes: ['canEat', 'isYellow', 'isSweet'], exKo: '바나나는 노래요.', exEn: 'The banana is yellow.' },
  { id: 'strawberry', emoji: '🍓', ko: '딸기', en: 'strawberry', cat: 'food', yes: ['canEat', 'isSmall', 'isRed', 'isSweet'], exKo: '딸기는 빨갛고 달콤해요.', exEn: 'Strawberries are red and sweet.' },
  { id: 'lemon', emoji: '🍋', ko: '레몬', en: 'lemon', cat: 'food', yes: ['canEat', 'isSmall', 'isYellow'], exKo: '레몬은 신맛이 나요.', exEn: 'A lemon tastes sour.' },
  { id: 'bread', emoji: '🍞', ko: '빵', en: 'bread', cat: 'food', yes: ['canEat', 'isSoft'], exKo: '빵은 폭신폭신해요.', exEn: 'Bread is soft and fluffy.' },
  { id: 'cake', emoji: '🎂', ko: '케이크', en: 'cake', cat: 'food', yes: ['canEat', 'isSweet', 'isSoft', 'isWhite'], exKo: '케이크는 달콤해요.', exEn: 'Cake is sweet.' },
  { id: 'milk', emoji: '🥛', ko: '우유', en: 'milk', cat: 'food', yes: ['canEat', 'isWhite', 'isCold'], exKo: '우유는 하얗고 차가워요.', exEn: 'Milk is white and cold.' },
  { id: 'rice', emoji: '🍚', ko: '밥', en: 'rice', cat: 'food', yes: ['canEat', 'isWhite', 'isHot'], exKo: '밥은 하얗고 따뜻해요.', exEn: 'Rice is white and warm.' },
  { id: 'pizza', emoji: '🍕', ko: '피자', en: 'pizza', cat: 'food', yes: ['canEat', 'isBig', 'isHot'], exKo: '피자는 크고 뜨거워요.', exEn: 'Pizza is big and hot.' },
  { id: 'ramen', emoji: '🍜', ko: '라면', en: 'ramen', cat: 'food', yes: ['canEat', 'isHot'], exKo: '라면은 뜨거워요.', exEn: 'Ramen is hot.' },
  { id: 'icecream', emoji: '🍦', ko: '아이스크림', en: 'ice cream', cat: 'food', yes: ['canEat', 'isSmall', 'isWhite', 'isCold', 'isSoft', 'isSweet'], exKo: '아이스크림은 차갑고 달콤해요.', exEn: 'Ice cream is cold and sweet.' },
  { id: 'broccoli', emoji: '🥦', ko: '브로콜리', en: 'broccoli', cat: 'food', yes: ['canEat', 'isSmall', 'isGreen'], exKo: '브로콜리는 초록색이에요.', exEn: 'Broccoli is green.' },
  { id: 'candy', emoji: '🍬', ko: '사탕', en: 'candy', cat: 'food', yes: ['canEat', 'isSmall', 'isSweet'], exKo: '사탕은 달콤해요.', exEn: 'Candy is sweet.' },
  { id: 'egg', emoji: '🥚', ko: '달걀', en: 'egg', cat: 'food', yes: ['canEat', 'isSmall', 'isWhite'], exKo: '달걀은 하얘요.', exEn: 'An egg is white.' },
  { id: 'cheese', emoji: '🧀', ko: '치즈', en: 'cheese', cat: 'food', yes: ['canEat', 'isSmall', 'isYellow'], exKo: '치즈는 노란색이에요.', exEn: 'Cheese is yellow.' },
  { id: 'chocolate', emoji: '🍫', ko: '초콜릿', en: 'chocolate', cat: 'food', yes: ['canEat', 'isSmall', 'isSweet'], exKo: '초콜릿은 달콤해요.', exEn: 'Chocolate is sweet.' },

  // ===== 🐾 동물 (18) =====
  { id: 'dog', emoji: '🐶', ko: '강아지', en: 'dog', cat: 'animal', yes: ['isAlive', 'isSmall', 'isInHome', 'makesSound', 'hasLegs'], exKo: '강아지는 멍멍 짖어요.', exEn: 'A dog says woof woof.' },
  { id: 'cat', emoji: '🐱', ko: '고양이', en: 'cat', cat: 'animal', yes: ['isAlive', 'isSmall', 'isInHome', 'makesSound', 'hasLegs'], exKo: '고양이는 야옹 하고 울어요.', exEn: 'A cat says meow.' },
  { id: 'elephant', emoji: '🐘', ko: '코끼리', en: 'elephant', cat: 'animal', yes: ['isAlive', 'isBig', 'makesSound', 'hasLegs'], exKo: '코끼리는 아주 커요.', exEn: 'An elephant is very big.' },
  { id: 'lion', emoji: '🦁', ko: '사자', en: 'lion', cat: 'animal', yes: ['isAlive', 'isBig', 'isYellow', 'makesSound', 'hasLegs'], exKo: '사자는 크고 용감해요.', exEn: 'A lion is big and brave.' },
  { id: 'giraffe', emoji: '🦒', ko: '기린', en: 'giraffe', cat: 'animal', yes: ['isAlive', 'isBig', 'isYellow', 'makesSound', 'hasLegs'], exKo: '기린은 목이 길어요.', exEn: 'A giraffe has a long neck.' },
  { id: 'rabbit', emoji: '🐰', ko: '토끼', en: 'rabbit', cat: 'animal', yes: ['isAlive', 'isSmall', 'isWhite', 'hasLegs'], exKo: '토끼는 하얗고 귀여워요.', exEn: 'A rabbit is white and cute.' },
  { id: 'whale', emoji: '🐳', ko: '고래', en: 'whale', cat: 'animal', yes: ['isAlive', 'isBig', 'makesSound'], exKo: '고래는 바다에 살아요.', exEn: 'A whale lives in the sea.' },
  { id: 'fish', emoji: '🐟', ko: '물고기', en: 'fish', cat: 'animal', yes: ['isAlive', 'isSmall'], exKo: '물고기는 물에서 헤엄쳐요.', exEn: 'A fish swims in the water.' },
  { id: 'chick', emoji: '🐤', ko: '병아리', en: 'chick', cat: 'animal', yes: ['isAlive', 'isSmall', 'isYellow', 'makesSound', 'hasLegs'], exKo: '병아리는 삐약삐약 울어요.', exEn: 'A chick says cheep cheep.' },
  { id: 'cow', emoji: '🐮', ko: '소', en: 'cow', cat: 'animal', yes: ['isAlive', 'isBig', 'isWhite', 'makesSound', 'hasLegs'], exKo: '소는 음매 하고 울어요.', exEn: 'A cow says moo.' },
  { id: 'pig', emoji: '🐷', ko: '돼지', en: 'pig', cat: 'animal', yes: ['isAlive', 'makesSound', 'hasLegs'], exKo: '돼지는 꿀꿀 하고 울어요.', exEn: 'A pig says oink oink.' },
  { id: 'bear', emoji: '🐻', ko: '곰', en: 'bear', cat: 'animal', yes: ['isAlive', 'isBig', 'makesSound', 'hasLegs'], exKo: '곰은 크고 힘이 세요.', exEn: 'A bear is big and strong.' },
  { id: 'snake', emoji: '🐍', ko: '뱀', en: 'snake', cat: 'animal', yes: ['isAlive', 'isGreen'], exKo: '뱀은 초록색이에요.', exEn: 'A snake is green.' },
  { id: 'tiger', emoji: '🐯', ko: '호랑이', en: 'tiger', cat: 'animal', yes: ['isAlive', 'isBig', 'isYellow', 'makesSound', 'hasLegs'], exKo: '호랑이는 어흥 하고 울어요.', exEn: 'A tiger says roar.' },
  { id: 'panda', emoji: '🐼', ko: '판다', en: 'panda', cat: 'animal', yes: ['isAlive', 'isBig', 'isWhite', 'makesSound', 'hasLegs'], exKo: '판다는 대나무를 먹어요.', exEn: 'A panda eats bamboo.' },
  { id: 'frog', emoji: '🐸', ko: '개구리', en: 'frog', cat: 'animal', yes: ['isAlive', 'isSmall', 'isGreen', 'makesSound', 'hasLegs'], exKo: '개구리는 개굴개굴 울어요.', exEn: 'A frog says ribbit.' },
  { id: 'butterfly', emoji: '🦋', ko: '나비', en: 'butterfly', cat: 'animal', yes: ['isAlive', 'isSmall', 'hasLegs', 'canFly'], exKo: '나비는 꽃 위를 날아요.', exEn: 'A butterfly flies over flowers.' },
  { id: 'bee', emoji: '🐝', ko: '벌', en: 'bee', cat: 'animal', yes: ['isAlive', 'isSmall', 'isYellow', 'makesSound', 'hasLegs', 'canFly'], exKo: '벌은 윙윙 소리를 내요.', exEn: 'A bee buzzes.' },

  // ===== 🧸 물건 (21) =====
  { id: 'cup', emoji: '🥤', ko: '컵', en: 'cup', cat: 'object', yes: ['isSmall', 'isInHome', 'usedDaily'], exKo: '컵에 물을 따라요.', exEn: 'I pour water into the cup.' },
  { id: 'pencil', emoji: '✏️', ko: '연필', en: 'pencil', cat: 'object', yes: ['isSmall', 'isYellow', 'isInHome', 'usedDaily'], exKo: '연필로 글자를 써요.', exEn: 'I write letters with a pencil.' },
  { id: 'book', emoji: '📖', ko: '책', en: 'book', cat: 'object', yes: ['isInHome', 'usedDaily'], exKo: '책을 읽어요.', exEn: 'I read a book.' },
  { id: 'phone', emoji: '📱', ko: '휴대폰', en: 'phone', cat: 'object', yes: ['isSmall', 'isInHome', 'makesSound', 'usedDaily'], exKo: '휴대폰으로 전화해요.', exEn: 'I make calls with my phone.' },
  { id: 'clock', emoji: '⏰', ko: '시계', en: 'clock', cat: 'object', yes: ['isSmall', 'isInHome', 'makesSound', 'usedDaily'], exKo: '시계는 똑딱똑딱 소리가 나요.', exEn: 'A clock goes tick tock.' },
  { id: 'chair', emoji: '🪑', ko: '의자', en: 'chair', cat: 'object', yes: ['isInHome', 'usedDaily', 'hasLegs'], exKo: '의자에 앉아요.', exEn: 'I sit on a chair.' },
  { id: 'bed', emoji: '🛏️', ko: '침대', en: 'bed', cat: 'object', yes: ['isBig', 'isInHome', 'usedDaily'], exKo: '침대에서 자요.', exEn: 'I sleep in bed.' },
  { id: 'teddy', emoji: '🧸', ko: '인형', en: 'doll', cat: 'object', yes: ['isSmall', 'isInHome', 'isSoft'], exKo: '인형은 부드러워요.', exEn: 'A doll is soft.' },
  { id: 'umbrella', emoji: '☂️', ko: '우산', en: 'umbrella', cat: 'object', yes: ['isInHome'], exKo: '비가 오면 우산을 써요.', exEn: 'I use an umbrella when it rains.' },
  { id: 'toothbrush', emoji: '🪥', ko: '칫솔', en: 'toothbrush', cat: 'object', yes: ['isSmall', 'isInHome', 'usedDaily'], exKo: '칫솔로 이를 닦아요.', exEn: 'I brush my teeth with a toothbrush.' },
  { id: 'key', emoji: '🔑', ko: '열쇠', en: 'key', cat: 'object', yes: ['isSmall', 'isYellow', 'isInHome', 'usedDaily'], exKo: '열쇠로 문을 열어요.', exEn: 'I open the door with a key.' },
  { id: 'cap', emoji: '🧢', ko: '모자', en: 'hat', cat: 'object', yes: ['isSmall', 'isInHome', 'usedDaily', 'canWear'], exKo: '모자를 써요.', exEn: 'I wear a hat.' },
  { id: 'shoes', emoji: '👟', ko: '신발', en: 'shoes', cat: 'object', yes: ['isSmall', 'isInHome', 'usedDaily', 'canWear'], exKo: '신발을 신어요.', exEn: 'I put on my shoes.' },
  { id: 'glasses', emoji: '👓', ko: '안경', en: 'glasses', cat: 'object', yes: ['isSmall', 'isInHome', 'usedDaily', 'canWear'], exKo: '안경을 써요.', exEn: 'I wear glasses.' },
  { id: 'laptop', emoji: '💻', ko: '컴퓨터', en: 'computer', cat: 'object', yes: ['isInHome', 'makesSound', 'usedDaily'], exKo: '컴퓨터로 숙제를 해요.', exEn: 'I do homework on the computer.' },
  { id: 'tv', emoji: '📺', ko: '텔레비전', en: 'television', cat: 'object', yes: ['isBig', 'isInHome', 'makesSound', 'usedDaily'], exKo: '텔레비전을 봐요.', exEn: 'I watch television.' },
  { id: 'ball', emoji: '⚽', ko: '공', en: 'ball', cat: 'object', yes: ['isSmall', 'isWhite'], exKo: '공을 차요.', exEn: 'I kick the ball.' },
  { id: 'socks', emoji: '🧦', ko: '양말', en: 'socks', cat: 'object', yes: ['isSmall', 'isInHome', 'isSoft', 'usedDaily', 'canWear'], exKo: '양말을 신어요.', exEn: 'I put on socks.' },
  { id: 'bag', emoji: '🎒', ko: '가방', en: 'bag', cat: 'object', yes: ['isInHome', 'usedDaily'], exKo: '가방에 책을 넣어요.', exEn: 'I put books in my bag.' },
  { id: 'guitar', emoji: '🎸', ko: '기타', en: 'guitar', cat: 'object', yes: ['isInHome', 'makesSound'], exKo: '기타를 쳐요.', exEn: 'I play the guitar.' },
  { id: 'scissors', emoji: '✂️', ko: '가위', en: 'scissors', cat: 'object', yes: ['isSmall', 'isInHome'], exKo: '가위로 종이를 잘라요.', exEn: 'I cut paper with scissors.' },

  // ===== 📍 장소 (10) =====
  { id: 'school', emoji: '🏫', ko: '학교', en: 'school', cat: 'place', yes: ['isBig'], exKo: '학교에서 공부해요.', exEn: 'I study at school.' },
  { id: 'hospital', emoji: '🏥', ko: '병원', en: 'hospital', cat: 'place', yes: ['isBig', 'isWhite'], exKo: '아플 때 병원에 가요.', exEn: 'I go to the hospital when I am sick.' },
  { id: 'store', emoji: '🏪', ko: '편의점', en: 'convenience store', cat: 'place', yes: [], exKo: '편의점에서 간식을 사요.', exEn: 'I buy snacks at the convenience store.' },
  { id: 'bank', emoji: '🏦', ko: '은행', en: 'bank', cat: 'place', yes: [], exKo: '은행에서 돈을 찾아요.', exEn: 'I get money from the bank.' },
  { id: 'hotel', emoji: '🏨', ko: '호텔', en: 'hotel', cat: 'place', yes: ['isBig'], exKo: '호텔에서 지내요.', exEn: 'I stay at a hotel.' },
  { id: 'shop', emoji: '🏬', ko: '가게', en: 'shop', cat: 'place', yes: ['isBig'], exKo: '가게에서 물건을 사요.', exEn: 'I buy things at a shop.' },
  { id: 'house', emoji: '🏠', ko: '집', en: 'house', cat: 'place', yes: ['isInHome'], exKo: '집에서 쉬어요.', exEn: 'I rest at home.' },
  { id: 'amusement', emoji: '🎡', ko: '놀이공원', en: 'amusement park', cat: 'place', yes: ['isBig', 'makesSound'], exKo: '놀이공원에서 놀아요.', exEn: 'I play at the amusement park.' },
  { id: 'hairsalon', emoji: '💇', ko: '미용실', en: 'hair salon', cat: 'place', yes: [], exKo: '미용실에서 머리를 잘라요.', exEn: 'I get a haircut at the hair salon.' },
  { id: 'station', emoji: '🚉', ko: '기차역', en: 'train station', cat: 'place', yes: ['isBig', 'makesSound'], exKo: '기차역에서 기차를 타요.', exEn: 'I take a train at the station.' },

  // ===== 🚗 교통수단 (11) =====
  { id: 'car', emoji: '🚗', ko: '자동차', en: 'car', cat: 'vehicle', yes: ['isBig', 'isRed', 'hasWheels', 'makesSound'], exKo: '자동차는 빨간색이에요.', exEn: 'The car is red.' },
  { id: 'bus', emoji: '🚌', ko: '버스', en: 'bus', cat: 'vehicle', yes: ['isBig', 'isYellow', 'hasWheels', 'makesSound'], exKo: '버스를 타고 학교에 가요.', exEn: 'I take the bus to school.' },
  { id: 'train', emoji: '🚂', ko: '기차', en: 'train', cat: 'vehicle', yes: ['isBig', 'hasWheels', 'makesSound'], exKo: '기차는 칙칙폭폭 달려요.', exEn: 'The train goes choo choo.' },
  { id: 'plane', emoji: '✈️', ko: '비행기', en: 'airplane', cat: 'vehicle', yes: ['isBig', 'hasWheels', 'makesSound', 'canFly'], exKo: '비행기는 하늘을 날아요.', exEn: 'An airplane flies in the sky.' },
  { id: 'bike', emoji: '🚲', ko: '자전거', en: 'bicycle', cat: 'vehicle', yes: ['isSmall', 'hasWheels'], exKo: '자전거를 타요.', exEn: 'I ride a bicycle.' },
  { id: 'ship', emoji: '🚢', ko: '배', en: 'ship', cat: 'vehicle', yes: ['isBig', 'makesSound'], exKo: '배는 바다 위를 가요.', exEn: 'A ship sails on the sea.' },
  { id: 'taxi', emoji: '🚕', ko: '택시', en: 'taxi', cat: 'vehicle', yes: ['isBig', 'isYellow', 'hasWheels', 'makesSound'], exKo: '택시는 노란색이에요.', exEn: 'The taxi is yellow.' },
  { id: 'subway', emoji: '🚇', ko: '지하철', en: 'subway', cat: 'vehicle', yes: ['isBig', 'hasWheels', 'makesSound'], exKo: '지하철을 타요.', exEn: 'I ride the subway.' },
  { id: 'firetruck', emoji: '🚒', ko: '소방차', en: 'fire truck', cat: 'vehicle', yes: ['isBig', 'isRed', 'hasWheels', 'makesSound'], exKo: '소방차는 빨간색이에요.', exEn: 'The fire truck is red.' },
  { id: 'policecar', emoji: '🚓', ko: '경찰차', en: 'police car', cat: 'vehicle', yes: ['isBig', 'isWhite', 'hasWheels', 'makesSound'], exKo: '경찰차가 사이렌을 울려요.', exEn: 'The police car sounds its siren.' },
  { id: 'helicopter', emoji: '🚁', ko: '헬리콥터', en: 'helicopter', cat: 'vehicle', yes: ['makesSound'], exKo: '헬리콥터는 하늘을 날아요.', exEn: 'A helicopter flies in the sky.' },

  // ===== 🌿 자연 (12) =====
  { id: 'sun', emoji: '☀️', ko: '해', en: 'sun', cat: 'nature', yes: ['isBig', 'isYellow', 'isHot'], exKo: '해는 밝고 따뜻해요.', exEn: 'The sun is bright and warm.' },
  { id: 'moon', emoji: '🌙', ko: '달', en: 'moon', cat: 'nature', yes: ['isBig', 'isYellow'], exKo: '달은 밤에 빛나요.', exEn: 'The moon shines at night.' },
  { id: 'star', emoji: '⭐', ko: '별', en: 'star', cat: 'nature', yes: ['isSmall', 'isYellow'], exKo: '별은 밤하늘에 반짝여요.', exEn: 'Stars twinkle in the night sky.' },
  { id: 'cloud', emoji: '☁️', ko: '구름', en: 'cloud', cat: 'nature', yes: ['isBig', 'isWhite', 'isSoft'], exKo: '구름은 하얗고 폭신해요.', exEn: 'Clouds are white and fluffy.' },
  { id: 'rainbow', emoji: '🌈', ko: '무지개', en: 'rainbow', cat: 'nature', yes: ['isBig', 'isRed', 'isYellow', 'isGreen'], exKo: '무지개는 일곱 빛깔이에요.', exEn: 'A rainbow has seven colors.' },
  { id: 'tree', emoji: '🌳', ko: '나무', en: 'tree', cat: 'nature', yes: ['isBig', 'isGreen', 'isAlive'], exKo: '나무는 초록색이에요.', exEn: 'The tree is green.' },
  { id: 'flower', emoji: '🌹', ko: '꽃', en: 'flower', cat: 'nature', yes: ['isSmall', 'isRed', 'isAlive'], exKo: '꽃은 빨갛고 예뻐요.', exEn: 'The flower is red and pretty.' },
  { id: 'mountain', emoji: '⛰️', ko: '산', en: 'mountain', cat: 'nature', yes: ['isBig'], exKo: '산은 높아요.', exEn: 'The mountain is high.' },
  { id: 'sea', emoji: '🌊', ko: '바다', en: 'sea', cat: 'nature', yes: ['isBig', 'makesSound'], exKo: '바다는 넓고 파도 소리가 나요.', exEn: 'The sea is wide and waves make sound.' },
  { id: 'snow', emoji: '❄️', ko: '눈', en: 'snow', cat: 'nature', yes: ['isSmall', 'isWhite', 'isCold'], exKo: '눈은 하얗고 차가워요.', exEn: 'Snow is white and cold.' },
  { id: 'fire', emoji: '🔥', ko: '불', en: 'fire', cat: 'nature', yes: ['isRed', 'isHot'], exKo: '불은 뜨겁고 빨개요.', exEn: 'Fire is hot and red.' },
  { id: 'rain', emoji: '🌧️', ko: '비', en: 'rain', cat: 'nature', yes: ['makesSound'], exKo: '비가 주룩주룩 내려요.', exEn: 'The rain falls pit-a-pat.' },
];

// ---------- 속성 펼치기: 모든 단어가 22개 속성을 빠짐없이 boolean 으로 가집니다 ----------
function expandWord(raw) {
  const a = {};
  ATTR_KEYS.forEach((k) => { a[k] = false; });
  const catAttr = CAT_ATTR[raw.cat];
  if (catAttr) a[catAttr] = true;
  (raw.yes || []).forEach((k) => { if (k in a) a[k] = true; });
  return { ...raw, yes: (raw.yes || []).slice(), a };
}

export const WORDS = RAW_WORDS.map(expandWord);
export const WORD_BY_ID = Object.fromEntries(WORDS.map((w) => [w.id, w]));

export function wordName(word, lang) {
  if (!word) return '';
  return lang === 'ko' ? word.ko : word.en;
}
export function wordExample(word, lang) {
  if (!word) return '';
  return lang === 'ko' ? word.exKo : word.exEn;
}
export function attrQuestion(attrKey, lang) {
  const a = ATTR_BY_KEY[attrKey];
  if (!a) return '';
  return lang === 'ko' ? a.ko : a.en;
}
export function catLabel(cat, lang) {
  const c = CATS[cat];
  if (!c) return '';
  return `${c.icon} ${lang === 'ko' ? c.ko : c.en}`;
}
