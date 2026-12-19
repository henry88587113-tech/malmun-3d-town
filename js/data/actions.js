// 말문클릭 3D 한국어 타운 — 카페 10개 음성 행동 미션 (TPR · 초보 / 중급)
// tr 배열 순서: [한국어 설명, English, 日本語, 中文, Tiếng Việt, Bahasa Indonesia, Español]
export const BEGINNER_ACTIONS = [
  { id: 'sit', emoji: '🪑', ko: '앉아', anim: 'sit', match: ['앉'],
    tr: ['의자에 앉아요', 'Sit down', '座ります', '坐下', 'Ngồi xuống', 'Duduk', 'Siéntate'] },
  { id: 'stand', emoji: '🧍', ko: '일어나', anim: 'stand', match: ['일어'],
    tr: ['일어서요', 'Stand up', '立ちます', '站起来', 'Đứng lên', 'Berdiri', 'Levántate'] },
  { id: 'greet', emoji: '👋', ko: '인사해', anim: 'greet', match: ['인사', '안녕'],
    tr: ['손을 흔들며 인사해요', 'Say hello (wave)', 'あいさつします', '打招呼', 'Chào hỏi', 'Sapa (melambai)', 'Saluda (adiós con la mano)'] },
  { id: 'order', emoji: '🙋', ko: '주문해', anim: 'order', match: ['주문'],
    tr: ['카운터에 주문해요', 'Order at the counter', '注文します', '点单', 'Gọi món', 'Pesan', 'Pide'] },
  { id: 'liftCup', emoji: '☕', ko: '컵 들어', anim: 'liftCup', match: ['컵'],
    tr: ['컵을 들어 올려요', 'Lift the cup', 'カップを持ち上げます', '拿起杯子', 'Nâng cốc lên', 'Angkat cangkir', 'Levanta la taza'] },
  { id: 'drinkWater', emoji: '🥤', ko: '물 마셔', anim: 'drinkWater', match: ['물', '마셔'],
    tr: ['시원한 물을 마셔요', 'Drink water', '水を飲みます', '喝水', 'Uống nước', 'Minum air', 'Bebe agua'] },
  { id: 'eatCake', emoji: '🍰', ko: '케이크 먹어', anim: 'eatCake', match: ['케이크', '먹'],
    tr: ['맛있는 케이크를 먹어요', 'Eat the cake', 'ケーキを食べます', '吃蛋糕', 'Ăn bánh', 'Makan kue', 'Come el pastel'] },
  { id: 'wait', emoji: '⏳', ko: '기다려', anim: 'wait', match: ['기다', '잠시'],
    tr: ['시계를 보며 기다려요', 'Wait a moment', '待ちます', '等一下', 'Chờ một chút', 'Tunggu sebentar', 'Espera un momento'] },
  { id: 'pay', emoji: '💳', ko: '계산해', anim: 'pay', match: ['계산'],
    tr: ['카드로 계산해요', 'Pay (by card)', '会計します', '结账', 'Thanh toán', 'Bayar', 'Paga'] },
  { id: 'thank', emoji: '🙏', ko: '고마워', anim: 'thank', match: ['고마', '감사'],
    tr: ['고맙다고 인사해요', 'Say thank you', 'ありがとうと言います', '说谢谢', 'Cảm ơn', 'Ucapkan terima kasih', 'Di gracias'] },
];

export const INTER_ACTIONS = [
  { id: 'orderIced', emoji: '🧊', ko: '아이스 아메리카노 주문해', anim: 'orderIced', small: true, match: ['아이스', '아메리카노', '아메리카노 주문'],
    tr: ['아이스 아메리카노를 주문해요', 'Order an iced americano', 'アイスアメリカーノを注文します', '点一杯冰美式', 'Gọi một cốc americano đá', 'Pesan es americano', 'Pide un americano helado'] },
  { id: 'askReceipt', emoji: '🧾', ko: '영수증 요청해', anim: 'askReceipt', match: ['영수증'],
    tr: ['영수증을 달라고 해요', 'Ask for the receipt', 'レシートをもらいます', '要收据', 'Xin hóa đơn', 'Minta struk', 'Pide el recibo'] },
  { id: 'moveSeat', emoji: '🪑', ko: '자리 옮겨', anim: 'moveSeat', match: ['자리', '옮겨'],
    tr: ['다른 자리로 옮겨요', 'Move to another seat', '席を移ります', '换座位', 'Đổi chỗ ngồi', 'Pindah tempat duduk', 'Cambia de asiento'] },
  { id: 'askWifi', emoji: '📶', ko: '와이파이 물어봐', anim: 'askWifi', match: ['와이파이', '인터넷'],
    tr: ['와이파이를 물어봐요', 'Ask about the Wi-Fi', 'Wi-Fiについて聞きます', '问Wi-Fi', 'Hỏi về Wi-Fi', 'Tanya Wi-Fi', 'Pregunta por el wifi'] },
  { id: 'takeout', emoji: '🛍️', ko: '포장해 줘', anim: 'takeout', match: ['포장'],
    tr: ['포장해 달라고 해요', 'Ask for takeout', 'テイクアウトをお願いします', '请打包', 'Xin mang đi', 'Minta dibungkus', 'Pide para llevar'] },
  { id: 'addSugar', emoji: '🍬', ko: '설탕 넣어', anim: 'addSugar', match: ['설탕'],
    tr: ['설탕을 넣어요', 'Add sugar', '砂糖を入れます', '加糖', 'Cho đường', 'Tambahkan gula', 'Añade azúcar'] },
  { id: 'bringStraw', emoji: '🥤', ko: '빨대 가져와', anim: 'bringStraw', match: ['빨대'],
    tr: ['빨대를 가져와요', 'Bring me a straw', 'ストローを持ってきます', '拿吸管', 'Lấy ống hút', 'Ambil sedotan', 'Trae un popote'] },
  { id: 'waitBuzzer', emoji: '📳', ko: '진동벨 기다려', anim: 'waitBuzzer', match: ['진동', '벨'],
    tr: ['진동벨을 기다려요', 'Wait for the buzzer', '呼び出しベルを待ちます', '等震动铃', 'Đợi chuông rung', 'Tunggu pager', 'Espera el localizador'] },
  { id: 'tidyTray', emoji: '🍽️', ko: '트레이 정리해', anim: 'tidyTray', match: ['트레이', '정리', '쟁반'],
    tr: ['트레이를 정리해요', 'Tidy the tray', 'トレーを片付けます', '整理托盘', 'Dọn khay', 'Rapikan nampan', 'Recoge la bandeja'] },
  { id: 'bye', emoji: '🚪', ko: '안녕히 가세요', anim: 'bye', match: ['안녕히', '잘 가', '잘가'],
    tr: ['나가면서 인사해요', 'Say goodbye', 'さようならと言います', '说再见', 'Chào tạm biệt', 'Ucapkan selamat tinggal', 'Di adiós'] },
];

export function getActions(level) {
  return level === 'inter' ? INTER_ACTIONS : BEGINNER_ACTIONS;
}

// 음성 인식 결과 텍스트 → 행동 매칭
export function matchSpoken(text, action) {
  const norm = String(text || '').replace(/[\s.,!?~·]/g, '').toLowerCase();
  if (!norm) return false;
  return (action.match || []).some((k) => norm.includes(String(k).replace(/\s/g, '').toLowerCase()));
}

// 폴백(클릭 선택)용 보기 3개: 정답 + 같은 레벨 다른 행동 2개 (셔플)
export function buildActionChoices(action, level, rng = Math.random) {
  const pool = getActions(level).filter((a) => a.id !== action.id);
  const sh = [...pool];
  for (let i = sh.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [sh[i], sh[j]] = [sh[j], sh[i]]; }
  const opts = [action, sh[0], sh[1]].filter(Boolean);
  for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
  return opts.map((a) => ({ id: a.id, ko: a.ko, correct: a.id === action.id }));
}
