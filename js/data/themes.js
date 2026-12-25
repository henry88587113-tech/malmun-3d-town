// 말문클릭 3D 한국어 타운 — 🏪 편의점(conv) · 🏥 병원(hospital) · 🚇 지하철(subway) 테마 데이터
// · 각 테마: 3D 스테이션 좌표(stations) · 레벨별 5개 행동 미션(actions) · 한국어 문제은행(>=30: items 16 + questions 16)
// · tr 배열 순서: [한국어 설명, English, 日本語, 中文, Tiếng Việt, Bahasa Indonesia, Español]

const N = (en, ja, zh, vi, id, es) => ({ en, ja, zh, vi, id, es });

const EXIT_ST = { x: 5.25, z: -4.55, faceYaw: 3.044 };

export const THEMES = {
  // ============================================================
  // 🏪 편의점 탈출 (conv)
  // ============================================================
  conv: {
    id: 'conv', placeId: 'convenience', titleKey: 'place.convenience', emoji: '🏪',
    completeSubKey: 'play.completeSub.conv',
    catKey: 'play.cat.conv', phraseCatKey: 'play.cat.convPhrase',
    start: { x: 1.2, z: 1.6, rot: 0 },
    stations: {
      counter: { x: -1.6, z: -2.95, faceYaw: Math.PI },
      bag: { x: -4.5, z: -2.95, faceYaw: Math.PI },
      microwave: { x: 0.9, z: -2.95, faceYaw: Math.PI },
      shelf: { x: 3.2, z: -4.25, faceYaw: Math.PI },
      fridge: { x: -6.0, z: 0.75, faceYaw: -Math.PI / 2 },
      atm: { x: -6.3, z: -4.5, faceYaw: Math.PI },
      exit: EXIT_ST,
    },
    stationMeta: {
      counter: { emoji: '🧾', labelKey: 'theme.conv.counter' },
      bag: { emoji: '🛍️', labelKey: 'theme.conv.bag' },
      microwave: { emoji: '🔥', labelKey: 'theme.conv.microwave' },
      shelf: { emoji: '🍙', labelKey: 'theme.conv.shelf' },
      fridge: { emoji: '🥤', labelKey: 'theme.conv.fridge' },
      atm: { emoji: '🏧', labelKey: 'theme.conv.atm' },
      exit: { emoji: '🚪', labelKey: 'theme.conv.exit' },
    },
    quickChips: ['counter', 'shelf', 'fridge', 'microwave', 'exit'],
    destKeys: [
      { dest: 'counter', emoji: '🧾', labelKey: 'theme.conv.counter', keys: ['계산대', '카운터', '계산하는곳', '주문대'] },
      { dest: 'bag', emoji: '🛍️', labelKey: 'theme.conv.bag', keys: ['봉투대', '포장대', '봉투'] },
      { dest: 'microwave', emoji: '🔥', labelKey: 'theme.conv.microwave', keys: ['전자레인지', '렌지', '데우는곳'] },
      { dest: 'shelf', emoji: '🍙', labelKey: 'theme.conv.shelf', keys: ['진열대', '선반', '삼각김밥', '과자'] },
      { dest: 'fridge', emoji: '🥤', labelKey: 'theme.conv.fridge', keys: ['냉장고', '음료', '음료수', '차가운곳'] },
      { dest: 'atm', emoji: '🏧', labelKey: 'theme.conv.atm', keys: ['ATM', '현금', '출금'] },
      { dest: 'exit', emoji: '🚪', labelKey: 'theme.conv.exit', keys: ['출구', '문앞', '문으로', '현관', '나가는곳', 'exit'] },
    ],
    actions: {
      beginner: [
        { id: 'convPick', emoji: '🍙', ko: '삼각김밥 집어', anim: 'pickUp', spot: 'shelf', match: ['삼각김밥', '김밥', '집어', '집어줘'],
          tr: ['진열대에서 삼각김밥을 집어요', 'Pick up a triangle kimbap', '三角キンパを取ります', '拿起三角紫菜包饭', 'Lấy cơm nắm tam giác', 'Ambil kimbap segitiga', 'Coge un triángulo de kimbap'] },
        { id: 'convDrink', emoji: '🥤', ko: '음료 꺼내', anim: 'liftCup', spot: 'fridge', match: ['음료', '꺼내', '음료수', '콜라'],
          tr: ['냉장고에서 음료를 꺼내요', 'Take a drink from the fridge', '冷蔵庫から飲み物を出します', '从冰箱里拿饮料', 'Lấy nước uống từ tủ lạnh', 'Ambil minuman dari kulkas', 'Saca una bebida del refrigerador'] },
        { id: 'convHeat', emoji: '🔥', ko: '전자레인지 돌려', anim: 'heat', spot: 'microwave', match: ['전자레인지', '렌지', '돌려', '데워'],
          tr: ['전자레인지에 데워요', 'Heat it in the microwave', '電子レンジで温めます', '用微波炉加热', 'Hâm nóng trong lò vi sóng', 'Panaskan di microwave', 'Calienta en el microondas'] },
        { id: 'convPay', emoji: '💳', ko: '계산해', anim: 'pay', spot: 'counter', match: ['계산', '결제'],
          tr: ['계산대에서 카드로 계산해요', 'Pay by card at the counter', 'レジでカードで会計します', '在收银台刷卡结账', 'Thanh toán bằng thẻ ở quầy', 'Bayar dengan kartu di kasir', 'Paga con tarjeta en la caja'] },
        { id: 'convBye', emoji: '🚪', ko: '안녕히 가세요', anim: 'bye', spot: 'exit', faceCamera: true, match: ['안녕히', '잘 가', '잘가'],
          tr: ['나가면서 인사해요', 'Say goodbye', 'さようならと言います', '说再见', 'Chào tạm biệt', 'Ucapkan selamat tinggal', 'Di adiós'] },
      ],
      inter: [
        { id: 'convOnePlusOne', emoji: '🏷️', ko: '1+1 골라', anim: 'pickUp', spot: 'shelf', say: '이거 1+1 맞아요?', match: ['1+1', '원플러스원', '골라'],
          tr: ['1+1 상품을 골라요', 'Pick a 1+1 item', '1+1商品を選びます', '挑选1+1商品', 'Chọn hàng mua 1 tặng 1', 'Pilih barang 1+1', 'Elige un producto 1+1'] },
        { id: 'convReceipt', emoji: '🧾', ko: '영수증 받아', anim: 'askReceipt', spot: 'counter', say: '영수증 주세요.', match: ['영수증'],
          tr: ['영수증을 받아요', 'Take the receipt', 'レシートをもらいます', '拿收据', 'Nhận hóa đơn', 'Ambil struk', 'Coge el recibo'] },
        { id: 'convBag', emoji: '🛍️', ko: '봉투에 담아', anim: 'takeout', spot: 'bag', say: '봉투에 담아 주세요.', match: ['봉투', '담아', '포장'],
          tr: ['봉투에 담아요', 'Put it in a bag', '袋に入れます', '装进袋子里', 'Cho vào túi', 'Masukkan ke kantong', 'Ponlo en una bolsa'] },
        { id: 'convAtm', emoji: '🏧', ko: 'ATM에서 출금해', anim: 'chargeCard', spot: 'atm', say: '만 원 출금할게요.', match: ['ATM', '출금', '현금', '뽑아'],
          tr: ['ATM에서 현금을 찾아요', 'Withdraw cash from the ATM', 'ATMでお金をおろします', '在ATM取现金', 'Rút tiền ở máy ATM', 'Tarik uang di ATM', 'Saca dinero del cajero'] },
        { id: 'convBye2', emoji: '🚪', ko: '안녕히 가세요', anim: 'bye', spot: 'exit', faceCamera: true, match: ['안녕히', '잘 가', '잘가'],
          tr: ['나가면서 인사해요', 'Say goodbye', 'さようならと言います', '说再见', 'Chào tạm biệt', 'Ucapkan selamat tinggal', 'Di adiós'] },
      ],
    },
    items: [
      { id: 'cv-kimbap', emoji: '🍙', ko: '삼각김밥', names: N('triangle kimbap', '三角キンパ', '三角紫菜包饭', 'cơm nắm tam giác', 'kimbap segitiga', 'triángulo de kimbap') },
      { id: 'cv-box', emoji: '🍱', ko: '도시락', names: N('lunchbox', 'お弁当', '便当', 'cơm hộp', 'kotak makan', 'fiambrera') },
      { id: 'cv-ramen', emoji: '🍜', ko: '라면', names: N('ramen', 'ラーメン', '方便面', 'mì gói', 'mi instan', 'ramen') },
      { id: 'cv-milk', emoji: '🥛', ko: '우유', names: N('milk', '牛乳', '牛奶', 'sữa', 'susu', 'leche') },
      { id: 'cv-water', emoji: '💧', ko: '생수', names: N('bottled water', 'ミネラルウォーター', '瓶装水', 'nước đóng chai', 'air mineral', 'agua embotellada') },
      { id: 'cv-coffee', emoji: '☕', ko: '커피', names: N('coffee', 'コーヒー', '咖啡', 'cà phê', 'kopi', 'café') },
      { id: 'cv-snack', emoji: '🍪', ko: '과자', names: N('snack', 'お菓子', '零食', 'bánh kẹo', 'camilan', 'aperitivo') },
      { id: 'cv-ice', emoji: '🍦', ko: '아이스크림', names: N('ice cream', 'アイスクリーム', '冰淇淋', 'kem', 'es krim', 'helado') },
      { id: 'cv-receipt', emoji: '🧾', ko: '영수증', names: N('receipt', 'レシート', '收据', 'hóa đơn', 'struk', 'recibo') },
      { id: 'cv-bag', emoji: '🛍️', ko: '봉투', names: N('plastic bag', 'レジ袋', '塑料袋', 'túi nilon', 'kantong plastik', 'bolsa') },
      { id: 'cv-change', emoji: '💰', ko: '거스름돈', names: N('change', 'お釣り', '零钱', 'tiền thừa', 'uang kembalian', 'cambio') },
      { id: 'cv-card', emoji: '💳', ko: '카드', names: N('card', 'カード', '卡', 'thẻ', 'kartu', 'tarjeta') },
      { id: 'cv-counter', emoji: '🧮', ko: '계산대', names: N('checkout counter', 'レジ', '收银台', 'quầy thanh toán', 'kasir', 'caja') },
      { id: 'cv-fridge', emoji: '🧊', ko: '냉장고', names: N('fridge', '冷蔵庫', '冰箱', 'tủ lạnh', 'kulkas', 'refrigerador') },
      { id: 'cv-microwave', emoji: '📻', ko: '전자레인지', names: N('microwave', '電子レンジ', '微波炉', 'lò vi sóng', 'microwave', 'microondas') },
      { id: 'cv-atm', emoji: '🏧', ko: 'ATM', names: N('ATM', 'ATM', 'ATM', 'máy ATM', 'ATM', 'cajero automático') },
    ],
    questions: [
      { id: 'cq1', show: '삼각김밥 두 개를 ___', promptKey: 'play.quizBlankPrompt', options: ['주세요', '있어요', '마셔요'], answer: 0, tts: '삼각김밥 두 개를 주세요' },
      { id: 'cq2', show: '이거 얼마예요?', promptKey: 'play.quizMeaningPrompt', options: ['이 물건의 가격을 물어봐요', '이 물건의 이름을 물어봐요', '화장실 위치를 물어봐요'], answer: 0, tts: '이거 얼마예요' },
      { id: 'cq3', show: '1+1', promptKey: 'play.quizMeaningPrompt', options: ['하나를 사면 하나를 더 줘요', '두 개를 사면 세 개를 줘요', '반값으로 팔아요'], answer: 0, tts: '원 플러스 원' },
      { id: 'cq4', show: '전자레인지에 데워 주세요', promptKey: 'play.quizMeaningPrompt', options: ['전자레인지로 음식을 따뜻하게 해 달라고 해요', '냉장고에 넣어 달라고 해요', '봉투에 담아 달라고 해요'], answer: 0, tts: '전자레인지에 데워 주세요' },
      { id: 'cq5', show: '봉투 ___', promptKey: 'play.quizBlankPrompt', options: ['주세요', '마셔요', '가요'], answer: 0, tts: '봉투 주세요' },
      { id: 'cq6', show: '영수증 주세요', promptKey: 'play.quizMeaningPrompt', options: ['🧾 계산한 기록을 달라고 해요', '💰 거스름돈을 달라고 해요', '🛍️ 봉투를 달라고 해요'], answer: 0, tts: '영수증 주세요' },
      { id: 'cq7', show: '카드로 계산할게요', promptKey: 'play.quizMeaningPrompt', options: ['💳 카드로 돈을 내요', '💵 현금으로 내요', '📱 휴대폰을 충전해요'], answer: 0, tts: '카드로 계산할게요' },
      { id: 'cq8', show: '편의점에서 음료를 차갑게 보관하는 곳: ___', promptKey: 'play.quizBlankPrompt', options: ['냉장고', '계산대', '전자레인지'], answer: 0, tts: '냉장고' },
      { id: 'cq9', show: '계산은 ___에서 해요', promptKey: 'play.quizBlankPrompt', options: ['계산대', '냉장고', '화장실'], answer: 0, tts: '계산대' },
      { id: 'cq10', show: '거스름돈', promptKey: 'play.quizMeaningPrompt', options: ['💰 낸 돈보다 적게 받는 나머지 돈', '🧾 물건 목록이 적힌 종이', '🛍️ 물건을 담는 것'], answer: 0, tts: '거스름돈' },
      { id: 'cq11', show: '생수 한 병 주세요', promptKey: 'play.quizMeaningPrompt', options: ['💧 물 한 병을 달라고 해요', '🥛 우유 한 병을 달라고 해요', '☕ 커피 한 잔을 달라고 해요'], answer: 0, tts: '생수 한 병 주세요' },
      { id: 'cq12', show: '전자레인지로 도시락을 ___ 주세요', promptKey: 'play.quizBlankPrompt', options: ['데워', '담아', '팔아'], answer: 0, tts: '전자레인지로 도시락을 데워 주세요' },
      { id: 'cq13', show: '이거 1+1 맞아요?', promptKey: 'play.quizMeaningPrompt', options: ['이거 하나 사면 하나 더 주는 게 맞아요?', '이거 두 개 사면 할인이에요?', '이거 진짜 비싸요?'], answer: 0, tts: '이거 원 플러스 원 맞아요' },
      { id: 'cq14', show: '포장해 주세요', promptKey: 'play.quizMeaningPrompt', options: ['🛍️ 봉투에 담아 달라고 해요', '🍽️ 가게에서 먹겠다고 해요', '💳 카드로 내겠다고 해요'], answer: 0, tts: '포장해 주세요' },
      { id: 'cq15', show: '현금을 찾는 기계: ___', promptKey: 'play.quizBlankPrompt', options: ['ATM', '냉장고', '전자레인지'], answer: 0, tts: '에이티엠' },
      { id: 'cq16', show: '감사합니다', promptKey: 'play.quizMeaningPrompt', options: ['🙏 고맙다고 인사해요', '👋 헤어질 때 인사해요', '🙇 미안하다고 말해요'], answer: 0, tts: '감사합니다' },
    ],
  },

  // ============================================================
  // 🏥 병원 탈출 (hospital)
  // ============================================================
  hospital: {
    id: 'hospital', placeId: 'hospital', titleKey: 'place.hospital', emoji: '🏥',
    completeSubKey: 'play.completeSub.hospital',
    catKey: 'play.cat.hospital', phraseCatKey: 'play.cat.hospitalPhrase',
    start: { x: 1.2, z: 1.6, rot: 0 },
    stations: {
      reception: { x: -2.2, z: -2.95, faceYaw: Math.PI },
      clinic: { x: 2.6, z: -3.9, faceYaw: Math.PI },
      lab: { x: 6.1, z: -1.5, faceYaw: Math.PI / 2 },
      pharmacy: { x: -1.0, z: 4.4, faceYaw: 0 },
      waiting: { x: -4.6, z: 1.2, faceYaw: -Math.PI / 2 },
      exit: EXIT_ST,
    },
    stationMeta: {
      reception: { emoji: '📋', labelKey: 'theme.hospital.reception' },
      clinic: { emoji: '🩺', labelKey: 'theme.hospital.clinic' },
      lab: { emoji: '💉', labelKey: 'theme.hospital.lab' },
      pharmacy: { emoji: '💊', labelKey: 'theme.hospital.pharmacy' },
      waiting: { emoji: '🪑', labelKey: 'theme.hospital.waiting' },
      exit: { emoji: '🚪', labelKey: 'theme.hospital.exit' },
    },
    quickChips: ['reception', 'clinic', 'pharmacy', 'waiting', 'exit'],
    destKeys: [
      { dest: 'reception', emoji: '📋', labelKey: 'theme.hospital.reception', keys: ['접수대', '접수', '데스크', '원무과'] },
      { dest: 'clinic', emoji: '🩺', labelKey: 'theme.hospital.clinic', keys: ['진료실', '진료', '의사'] },
      { dest: 'lab', emoji: '💉', labelKey: 'theme.hospital.lab', keys: ['주사실', '검사실', '주사', '검사'] },
      { dest: 'pharmacy', emoji: '💊', labelKey: 'theme.hospital.pharmacy', keys: ['약국', '약국창구', '약받는곳'] },
      { dest: 'waiting', emoji: '🪑', labelKey: 'theme.hospital.waiting', keys: ['대기실', '대기석', '기다리는곳', '의자'] },
      { dest: 'exit', emoji: '🚪', labelKey: 'theme.hospital.exit', keys: ['출구', '문앞', '문으로', '현관', '나가는곳', 'exit'] },
    ],
    actions: {
      beginner: [
        { id: 'hosReception', emoji: '📋', ko: '접수해', anim: 'order', spot: 'reception', say: '접수할게요.', match: ['접수'],
          tr: ['접수 데스크에서 접수해요', 'Check in at the reception desk', '受付で受付をします', '在前台挂号', 'Đăng ký ở quầy tiếp nhận', 'Daftar di meja resepsionis', 'Regístrate en recepción'] },
        { id: 'hosWait', emoji: '🪑', ko: '의자에 앉아', anim: 'sit', spot: 'waiting', match: ['앉아', '의자', '앉'],
          tr: ['대기실 의자에 앉아요', 'Sit on the waiting chair', '待合室の椅子に座ります', '坐在候诊椅上', 'Ngồi xuống ghế chờ', 'Duduk di kursi tunggu', 'Siéntate en la silla de espera'] },
        { id: 'hosClinic', emoji: '🩺', ko: '진료 받아', anim: 'order', spot: 'clinic', say: '머리가 아파요.', match: ['진료', '진찰'],
          tr: ['진료실에서 진료를 받아요', 'See the doctor', '診察を受けます', '看医生', 'Khám bệnh', 'Periksa ke dokter', 'Recibe la consulta'] },
        { id: 'hosMedicine', emoji: '💊', ko: '약 받아', anim: 'liftCup', spot: 'pharmacy', say: '감기약 주세요.', match: ['약 받', '약을 받', '감기약'],
          tr: ['약국에서 약을 받아요', 'Pick up medicine at the pharmacy', '薬局で薬をもらいます', '在药房拿药', 'Nhận thuốc ở nhà thuốc', 'Ambil obat di apotek', 'Recoge la medicina en la farmacia'] },
        { id: 'hosBye', emoji: '🚪', ko: '안녕히 가세요', anim: 'bye', spot: 'exit', faceCamera: true, match: ['안녕히', '잘 가', '잘가'],
          tr: ['나가면서 인사해요', 'Say goodbye', 'さようならと言います', '说再见', 'Chào tạm biệt', 'Ucapkan selamat tinggal', 'Di adiós'] },
      ],
      inter: [
        { id: 'hosSymptom', emoji: '🤒', ko: '증상 말해', anim: 'order', spot: 'clinic', say: '열이 나고 목이 아파요.', match: ['증상', '열이', '목이', '아파요'],
          tr: ['의사에게 증상을 말해요', 'Tell the doctor your symptoms', '医者に症状を伝えます', '向医生说明症状', 'Nói triệu chứng với bác sĩ', 'Ceritakan gejala ke dokter', 'Cuenta los síntomas al médico'] },
        { id: 'hosInsurance', emoji: '📇', ko: '보험증 내', anim: 'askReceipt', spot: 'reception', say: '보험증 여기 있습니다.', match: ['보험증', '보험'],
          tr: ['접수처에 보험증을 내요', 'Show your insurance card at reception', '受付に保険証を出します', '在前台出示保险证', 'Đưa thẻ bảo hiểm ở quầy', 'Serahkan kartu asuransi di resepsionis', 'Entrega la tarjeta de seguro en recepción'] },
        { id: 'hosInjection', emoji: '💉', ko: '주사 맞아', anim: 'inject', spot: 'lab', say: '주사 한 대 맞을게요.', match: ['주사', '맞아'],
          tr: ['주사실에서 주사를 맞아요', 'Get an injection', '注射を打ちます', '打针', 'Tiêm thuốc', 'Disuntik', 'Ponte una inyección'] },
        { id: 'hosDose', emoji: '💊', ko: '식후 30분에 먹어', anim: 'takeMedicine', spot: 'waiting', say: '식후 30분에 먹어요.', match: ['식후', '먹어', '30분', '약 먹'],
          tr: ['약을 식후 30분에 먹어요', 'Take the medicine 30 minutes after a meal', '食後30分に薬を飲みます', '饭后30分钟吃药', 'Uống thuốc 30 phút sau bữa ăn', 'Minum obat 30 menit setelah makan', 'Toma la medicina 30 minutos después de comer'] },
        { id: 'hosBye2', emoji: '🚪', ko: '안녕히 가세요', anim: 'bye', spot: 'exit', faceCamera: true, match: ['안녕히', '잘 가', '잘가'],
          tr: ['나가면서 인사해요', 'Say goodbye', 'さようならと言います', '说再见', 'Chào tạm biệt', 'Ucapkan selamat tinggal', 'Di adiós'] },
      ],
    },
    items: [
      { id: 'hs-hospital', emoji: '🏥', ko: '병원', names: N('hospital', '病院', '医院', 'bệnh viện', 'rumah sakit', 'hospital') },
      { id: 'hs-doctor', emoji: '👨‍⚕️', ko: '의사', names: N('doctor', '医者', '医生', 'bác sĩ', 'dokter', 'médico') },
      { id: 'hs-nurse', emoji: '👩‍⚕️', ko: '간호사', names: N('nurse', '看護師', '护士', 'y tá', 'perawat', 'enfermera') },
      { id: 'hs-reception', emoji: '📋', ko: '접수', names: N('reception', '受付', '挂号', 'đăng ký', 'pendaftaran', 'recepción') },
      { id: 'hs-care', emoji: '🩺', ko: '진료', names: N('medical care', '診療', '就诊', 'khám bệnh', 'pemeriksaan', 'consulta') },
      { id: 'hs-medicine', emoji: '💊', ko: '약', names: N('medicine', '薬', '药', 'thuốc', 'obat', 'medicina') },
      { id: 'hs-pharmacy', emoji: '🏬', ko: '약국', names: N('pharmacy', '薬局', '药房', 'nhà thuốc', 'apotek', 'farmacia') },
      { id: 'hs-injection', emoji: '💉', ko: '주사', names: N('injection', '注射', '打针', 'tiêm', 'suntik', 'inyección') },
      { id: 'hs-insurance', emoji: '📇', ko: '보험증', names: N('insurance card', '保険証', '保险证', 'thẻ bảo hiểm', 'kartu asuransi', 'tarjeta de seguro') },
      { id: 'hs-fever', emoji: '🤒', ko: '열', names: N('fever', '熱', '发烧', 'sốt', 'demam', 'fiebre') },
      { id: 'hs-cough', emoji: '😷', ko: '기침', names: N('cough', '咳', '咳嗽', 'ho', 'batuk', 'tos') },
      { id: 'hs-headache', emoji: '🤕', ko: '두통', names: N('headache', '頭痛', '头痛', 'đau đầu', 'sakit kepala', 'dolor de cabeza') },
      { id: 'hs-cold', emoji: '🛌', ko: '감기', names: N('cold', '風邪', '感冒', 'cảm cúm', 'flu', 'resfriado') },
      { id: 'hs-waiting', emoji: '🪑', ko: '대기실', names: N('waiting room', '待合室', '候诊室', 'phòng chờ', 'ruang tunggu', 'sala de espera') },
      { id: 'hs-prescription', emoji: '📝', ko: '처방전', names: N('prescription', '処方箋', '处方', 'đơn thuốc', 'resep', 'receta') },
      { id: 'hs-aftermeal', emoji: '🍚', ko: '식후', names: N('after a meal', '食後', '饭后', 'sau bữa ăn', 'setelah makan', 'después de comer') },
    ],
    questions: [
      { id: 'hq1', show: '보험증 ___', promptKey: 'play.quizBlankPrompt', options: ['여기 있습니다', '맛있어요', '추워요'], answer: 0, tts: '보험증 여기 있습니다' },
      { id: 'hq2', show: '어디가 아파요?', promptKey: 'play.quizMeaningPrompt', options: ['어느 부위가 아픈지 물어봐요', '몇 시인지 물어봐요', '이름이 뭐인지 물어봐요'], answer: 0, tts: '어디가 아파요' },
      { id: 'hq3', show: '열이 나고 목이 아파요', promptKey: 'play.quizMeaningPrompt', options: ['🤒 열이 나고 목이 아픈 증상을 말해요', '🤕 배가 아픈 증상을 말해요', '😷 기침이 안 난다고 말해요'], answer: 0, tts: '열이 나고 목이 아파요' },
      { id: 'hq4', show: '식후 30분에 드세요', promptKey: 'play.quizMeaningPrompt', options: ['🍚 밥을 먹고 30분 뒤에 약을 먹어요', '🍚 밥을 먹기 전에 30분 동안 약을 먹어요', '💊 하루에 30번 약을 먹어요'], answer: 0, tts: '식후 삼십 분에 드세요' },
      { id: 'hq5', show: '이 약은 하루 세 번 ___', promptKey: 'play.quizBlankPrompt', options: ['드세요', '가세요', '사세요'], answer: 0, tts: '이 약은 하루 세 번 드세요' },
      { id: 'hq6', show: '접수할게요', promptKey: 'play.quizMeaningPrompt', options: ['📋 병원에 왔다고 먼저 알려요', '💊 약을 사러 가요', '🚪 집에 가요'], answer: 0, tts: '접수할게요' },
      { id: 'hq7', show: '주사 한 대 맞을게요', promptKey: 'play.quizMeaningPrompt', options: ['💉 주사를 맞겠다고 말해요', '💊 약을 받겠다고 말해요', '🛏️ 입원하겠다고 말해요'], answer: 0, tts: '주사 한 대 맞을게요' },
      { id: 'hq8', show: '진료실이 어디예요?', promptKey: 'play.quizMeaningPrompt', options: ['진료실 위치를 물어봐요', '진료 시간을 물어봐요', '의사 이름을 물어봐요'], answer: 0, tts: '진료실이 어디예요' },
      { id: 'hq9', show: '약국 ___', promptKey: 'play.quizBlankPrompt', options: ['어디예요', '맛있어요', '빨라요'], answer: 0, tts: '약국 어디예요' },
      { id: 'hq10', show: '처방전 주세요', promptKey: 'play.quizMeaningPrompt', options: ['📝 약을 받을 종이를 달라고 해요', '💳 카드를 달라고 해요', '🧾 영수증을 달라고 해요'], answer: 0, tts: '처방전 주세요' },
      { id: 'hq11', show: '머리가 아파요', promptKey: 'play.quizMeaningPrompt', options: ['🤕 두통이 있다고 말해요', '🤒 열이 난다고 말해요', '😷 기침이 난다고 말해요'], answer: 0, tts: '머리가 아파요' },
      { id: 'hq12', show: '기침이 나요', promptKey: 'play.quizMeaningPrompt', options: ['😷 기침 증상을 말해요', '💉 주사를 맞겠다고 해요', '🪑 기다리겠다고 해요'], answer: 0, tts: '기침이 나요' },
      { id: 'hq13', show: '대기실에서 ___', promptKey: 'play.quizBlankPrompt', options: ['기다려요', '계산해요', '주문해요'], answer: 0, tts: '대기실에서 기다려요' },
      { id: 'hq14', show: '감기약 주세요', promptKey: 'play.quizMeaningPrompt', options: ['🛌 감기 약을 달라고 해요', '🤕 두통 약을 달라고 해요', '💉 주사를 달라고 해요'], answer: 0, tts: '감기약 주세요' },
      { id: 'hq15', show: '보험증', promptKey: 'play.quizMeaningPrompt', options: ['📇 병원에서 내는 증서', '📝 약 봉투', '🩺 의사 선생님'], answer: 0, tts: '보험증' },
      { id: 'hq16', show: '아파서 병원에 ___', promptKey: 'play.quizBlankPrompt', options: ['왔어요', '샀어요', '마셨어요'], answer: 0, tts: '아파서 병원에 왔어요' },
    ],
  },

  // ============================================================
  // 🚇 지하철 탈출 (subway)
  // ============================================================
  subway: {
    id: 'subway', placeId: 'subway', titleKey: 'place.subway', emoji: '🚇',
    completeSubKey: 'play.completeSub.subway',
    catKey: 'play.cat.subway', phraseCatKey: 'play.cat.subwayPhrase',
    start: { x: 1.2, z: -0.8, rot: 0 },
    stations: {
      ticket: { x: -2.2, z: -2.95, faceYaw: Math.PI },
      map: { x: 2.6, z: -3.9, faceYaw: Math.PI },
      gate: { x: 0.3, z: 0.2, faceYaw: 0 },
      platform: { x: -1.0, z: 4.3, faceYaw: 0 },
      exit: EXIT_ST,
    },
    stationMeta: {
      ticket: { emoji: '💳', labelKey: 'theme.subway.ticket' },
      map: { emoji: '🗺️', labelKey: 'theme.subway.map' },
      gate: { emoji: '🛂', labelKey: 'theme.subway.gate' },
      platform: { emoji: '🛤️', labelKey: 'theme.subway.platform' },
      exit: { emoji: '🚪', labelKey: 'theme.subway.exit' },
    },
    quickChips: ['ticket', 'map', 'gate', 'platform', 'exit'],
    destKeys: [
      { dest: 'ticket', emoji: '💳', labelKey: 'theme.subway.ticket', keys: ['매표소', '충전기', '충전하는곳', '표사는곳'] },
      { dest: 'map', emoji: '🗺️', labelKey: 'theme.subway.map', keys: ['노선도', '지도', '역안내'] },
      { dest: 'gate', emoji: '🛂', labelKey: 'theme.subway.gate', keys: ['개찰구', '게이트', '개찰'] },
      { dest: 'platform', emoji: '🛤️', labelKey: 'theme.subway.platform', keys: ['승강장', '타는곳', '스크린도어', '기차'] },
      { dest: 'exit', emoji: '🚪', labelKey: 'theme.subway.exit', keys: ['출구', '문앞', '문으로', '현관', '나가는곳', 'exit'] },
    ],
    actions: {
      beginner: [
        { id: 'subCharge', emoji: '💳', ko: '교통카드 충전해', anim: 'chargeCard', spot: 'ticket', say: '만 원 충전해 주세요.', match: ['충전'],
          tr: ['충전기에서 교통카드를 충전해요', 'Recharge your transit card', '交通カードをチャージします', '给交通卡充值', 'Nạp tiền vào thẻ giao thông', 'Isi ulang kartu transportasi', 'Recarga la tarjeta de transporte'] },
        { id: 'subMap', emoji: '🗺️', ko: '노선도 봐', anim: 'look', spot: 'map', match: ['노선도', '노선', '지도'],
          tr: ['노선도를 봐요', 'Look at the route map', '路線図を見ます', '看路线图', 'Xem sơ đồ tuyến', 'Lihat peta rute', 'Mira el mapa de rutas'] },
        { id: 'subGate', emoji: '🛂', ko: '개찰구 통과해', anim: 'pay', spot: 'gate', say: '삑, 들어가요.', match: ['개찰', '통과', '들어가'],
          tr: ['개찰구에서 카드를 대고 들어가요', 'Tap your card and go through the gate', '改札でカードをタッチして入ります', '在闸机刷卡通过', 'Quẹt thẻ qua cổng soát vé', 'Tempel kartu dan lewat gerbang', 'Pasa la tarjeta y cruza el torniquete'] },
        { id: 'subPlatform', emoji: '🛤️', ko: '승강장으로 가', anim: 'wait', spot: 'platform', match: ['승강장', '기다려', '타러'],
          tr: ['승강장에서 지하철을 기다려요', 'Wait for the train on the platform', 'ホームで電車を待ちます', '在站台等地铁', 'Đợi tàu ở sân ga', 'Tunggu kereta di peron', 'Espera el tren en el andén'] },
        { id: 'subBye', emoji: '🚪', ko: '안녕히 가세요', anim: 'bye', spot: 'exit', faceCamera: true, match: ['안녕히', '잘 가', '잘가'],
          tr: ['나가면서 인사해요', 'Say goodbye', 'さようならと言います', '说再见', 'Chào tạm biệt', 'Ucapkan selamat tinggal', 'Di adiós'] },
      ],
      inter: [
        { id: 'subTransfer', emoji: '🔄', ko: '환승해', anim: 'look', spot: 'platform', say: '시청역에서 갈아타요.', match: ['환승', '갈아타', '갈아 타'],
          tr: ['다른 호선으로 갈아타요', 'Transfer to another line', '別の路線に乗り換えます', '换乘其他线路', 'Chuyển sang tuyến khác', 'Pindah ke jalur lain', 'Haz transbordo a otra línea'] },
        { id: 'subExitAsk', emoji: '6️⃣', ko: '몇 번 출구 물어봐', anim: 'order', spot: 'map', say: '몇 번 출구로 나가야 돼요?', match: ['출구', '몇 번'],
          tr: ['몇 번 출구인지 물어봐요', 'Ask which exit to take', '何番出口か聞きます', '问是几号出口', 'Hỏi xem nên ra cửa số mấy', 'Tanya keluar di pintu nomor berapa', 'Pregunta por qué salida se sale'] },
        { id: 'subLast', emoji: '🌙', ko: '막차 시간 물어봐', anim: 'order', spot: 'ticket', say: '막차가 몇 시예요?', match: ['막차', '첫차', '시간'],
          tr: ['막차 시간을 물어봐요', 'Ask when the last train is', '終電の時間を聞きます', '问末班车时间', 'Hỏi giờ chuyến tàu cuối', 'Tanya jam kereta terakhir', 'Pregunta la hora del último tren'] },
        { id: 'subGate2', emoji: '🎫', ko: '교통카드 대', anim: 'pay', spot: 'gate', say: '카드를 대고 들어가요.', match: ['교통카드', '카드'],
          tr: ['개찰구에 교통카드를 대요', 'Hold your transit card on the gate reader', '改札に交通カードをかざします', '把交通卡贴在闸机感应处', 'Đưa thẻ giao thông vào đầu đọc', 'Tempelkan kartu transportasi di gerbang', 'Acerca la tarjeta al lector del torniquete'] },
        { id: 'subBye2', emoji: '🚪', ko: '안녕히 가세요', anim: 'bye', spot: 'exit', faceCamera: true, match: ['안녕히', '잘 가', '잘가'],
          tr: ['나가면서 인사해요', 'Say goodbye', 'さようならと言います', '说再见', 'Chào tạm biệt', 'Ucapkan selamat tinggal', 'Di adiós'] },
      ],
    },
    items: [
      { id: 'sw-subway', emoji: '🚇', ko: '지하철', names: N('subway', '地下鉄', '地铁', 'tàu điện ngầm', 'subway', 'metro') },
      { id: 'sw-card', emoji: '💳', ko: '교통카드', names: N('transit card', '交通カード', '交通卡', 'thẻ giao thông', 'kartu transportasi', 'tarjeta de transporte') },
      { id: 'sw-ticket', emoji: '🎫', ko: '표', names: N('ticket', '切符', '票', 'vé', 'tiket', 'billete') },
      { id: 'sw-gate', emoji: '🛂', ko: '개찰구', names: N('ticket gate', '改札口', '闸机', 'cổng soát vé', 'gerbang tiket', 'torniquete') },
      { id: 'sw-platform', emoji: '🛤️', ko: '승강장', names: N('platform', 'ホーム', '站台', 'sân ga', 'peron', 'andén') },
      { id: 'sw-map', emoji: '🗺️', ko: '노선도', names: N('route map', '路線図', '路线图', 'sơ đồ tuyến', 'peta rute', 'mapa de rutas') },
      { id: 'sw-exit', emoji: '🚪', ko: '출구', names: N('exit', '出口', '出口', 'lối ra', 'pintu keluar', 'salida') },
      { id: 'sw-transfer', emoji: '🔄', ko: '환승', names: N('transfer', '乗り換え', '换乘', 'chuyển tuyến', 'transit', 'transbordo') },
      { id: 'sw-stop', emoji: '🚉', ko: '정거장', names: N('stop', '駅', '站', 'trạm dừng', 'halte', 'parada') },
      { id: 'sw-last', emoji: '🌙', ko: '막차', names: N('last train', '終電', '末班车', 'chuyến cuối', 'kereta terakhir', 'último tren') },
      { id: 'sw-first', emoji: '🌅', ko: '첫차', names: N('first train', '始発', '首班车', 'chuyến đầu', 'kereta pertama', 'primer tren') },
      { id: 'sw-charger', emoji: '🔌', ko: '충전기', names: N('recharge machine', 'チャージ機', '充值机', 'máy nạp tiền', 'mesin isi ulang', 'máquina de recarga') },
      { id: 'sw-stairs', emoji: '🪜', ko: '계단', names: N('stairs', '階段', '楼梯', 'cầu thang', 'tangga', 'escaleras') },
      { id: 'sw-staff', emoji: '👮', ko: '역무원', names: N('station staff', '駅員', '站务员', 'nhân viên nhà ga', 'petugas stasiun', 'personal de la estación') },
      { id: 'sw-info', emoji: 'ℹ️', ko: '안내소', names: N('information desk', '案内所', '问讯处', 'quầy thông tin', 'pusat informasi', 'información') },
      { id: 'sw-dir', emoji: '➡️', ko: '방향', names: N('direction', '方面', '方向', 'hướng', 'arah', 'dirección') },
    ],
    questions: [
      { id: 'sq1', show: '몇 번 출구로 나가요?', promptKey: 'play.quizMeaningPrompt', options: ['출구 번호를 물어봐요', '표 값을 물어봐요', '기차 시간을 물어봐요'], answer: 0, tts: '몇 번 출구로 나가요' },
      { id: 'sq2', show: '시청역에서 ___', promptKey: 'play.quizBlankPrompt', options: ['갈아타요', '계산해요', '주문해요'], answer: 0, tts: '시청역에서 갈아타요' },
      { id: 'sq3', show: '여기서 세 정거장이에요', promptKey: 'play.quizMeaningPrompt', options: ['🚉 여기서 세 번 지나면 내려요', '🚉 여기서 세 번 갈아타요', '🚉 세 시에 출발해요'], answer: 0, tts: '여기서 세 정거장이에요' },
      { id: 'sq4', show: '막차가 몇 시예요?', promptKey: 'play.quizMeaningPrompt', options: ['🌙 마지막 기차 시간을 물어봐요', '🌅 첫 기차 시간을 물어봐요', '🚇 지하철 요금을 물어봐요'], answer: 0, tts: '막차가 몇 시예요' },
      { id: 'sq5', show: '충전기에서 교통카드를 ___ 주세요', promptKey: 'play.quizBlankPrompt', options: ['충전해', '계산해', '주문해'], answer: 0, tts: '충전기에서 교통카드를 충전해 주세요' },
      { id: 'sq6', show: '강남 방향이에요?', promptKey: 'play.quizMeaningPrompt', options: ['강남 쪽으로 가는 기차인지 물어봐요', '강남역이 몇 번 출구인지 물어봐요', '강남까지 몇 정거장인지 물어봐요'], answer: 0, tts: '강남 방향이에요' },
      { id: 'sq7', show: '개찰구 단말기에 카드를 ___', promptKey: 'play.quizBlankPrompt', options: ['대요', '마셔요', '들어요'], answer: 0, tts: '개찰구 단말기에 카드를 대요' },
      { id: 'sq8', show: '환승', promptKey: 'play.quizMeaningPrompt', options: ['🔄 다른 노선으로 갈아타요', '🎫 표를 새로 사요', '🚪 밖으로 나가요'], answer: 0, tts: '환승' },
      { id: 'sq9', show: '이 기차는 어디로 가요?', promptKey: 'play.quizMeaningPrompt', options: ['기차의 도착지를 물어봐요', '기차표 가격을 물어봐요', '기차 시간을 물어봐요'], answer: 0, tts: '이 기차는 어디로 가요' },
      { id: 'sq10', show: '2호선으로 ___', promptKey: 'play.quizBlankPrompt', options: ['갈아타요', '먹어요', '팔아요'], answer: 0, tts: '이호선으로 갈아타요' },
      { id: 'sq11', show: '승강장이 어디예요?', promptKey: 'play.quizMeaningPrompt', options: ['기차 타는 곳의 위치를 물어봐요', '표 파는 곳의 위치를 물어봐요', '화장실 위치를 물어봐요'], answer: 0, tts: '승강장이 어디예요' },
      { id: 'sq12', show: '다음 역은 어디예요?', promptKey: 'play.quizMeaningPrompt', options: ['지나가는 다음 정거장 이름을 물어봐요', '지금 몇 시인지 물어봐요', '표가 몇 원인지 물어봐요'], answer: 0, tts: '다음 역은 어디예요' },
      { id: 'sq13', show: '여기서 내려요', promptKey: 'play.quizMeaningPrompt', options: ['🚪 이번에 기차에서 내려요', '🚇 다시 타요', '🎫 표를 사요'], answer: 0, tts: '여기서 내려요' },
      { id: 'sq14', show: '노선도 좀 봐요', promptKey: 'play.quizMeaningPrompt', options: ['🗺️ 지하철 길 안내 지도를 봐요', '🕛 지하철 시간표를 봐요', '🎫 표를 봐요'], answer: 0, tts: '노선도 좀 봐요' },
      { id: 'sq15', show: '표 한 장 주세요', promptKey: 'play.quizMeaningPrompt', options: ['🎫 표 하나를 달라고 해요', '💳 교통카드 두 개를 달라고 해요', '🗺️ 노선도를 달라고 해요'], answer: 0, tts: '표 한 장 주세요' },
      { id: 'sq16', show: '여기서 갈아타나요?', promptKey: 'play.quizMeaningPrompt', options: ['🔄 여기서 환승해야 하는지 물어봐요', '🚪 여기서 내려야 하는지 물어봐요', '🎫 여기서 표를 사야 하는지 물어봐요'], answer: 0, tts: '여기서 갈아타나요' },
    ],
  },
};

export const THEME_IDS = ['conv', 'hospital', 'subway'];

export function getTheme(id) {
  const key = id === 'convenience' ? 'conv' : id;
  return THEMES[key] || null;
}

export function themeActions(theme, level) {
  if (!theme) return [];
  const a = theme.actions[level === 'inter' ? 'inter' : 'beginner'];
  return Array.isArray(a) ? a : [];
}

// 테마의 목적지(스테이션) 맵: { id: { id, x, z, faceYaw, emoji, labelKey } }
export function themeDestMap(theme) {
  const out = {};
  if (!theme) return out;
  Object.entries(theme.stations).forEach(([id, st]) => {
    const meta = theme.stationMeta[id] || {};
    out[id] = { id, x: st.x, z: st.z, faceYaw: st.faceYaw, emoji: meta.emoji || '📍', labelKey: meta.labelKey || null, label: meta.labelKey || id };
  });
  return out;
}

// 미션 스테이션 마커 좌표 (행동의 spot 기준)
export function themeSpotOf(theme, action) {
  if (!theme || !action) return null;
  const st = theme.stations[action.spot];
  const meta = theme.stationMeta[action.spot] || {};
  if (!st) return null;
  return { x: st.x, z: st.z, faceYaw: st.faceYaw, emoji: meta.emoji || action.emoji, labelKey: meta.labelKey || null };
}

// 테마 문제은행 총 문항 수 (items=pick 문항 + choice 문항)
export function themeBankCount(theme) {
  if (!theme) return 0;
  return (theme.items?.length || 0) + (theme.questions?.length || 0);
}
