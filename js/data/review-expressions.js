// 말문클릭 3D 한국어 타운 — 🎯 30초 오늘의 표현 3개 복습 (실제 생활 구어 한국어 우선)
// · 배열 순서는 i18n pick() 과 동일: [한국어, English, 日本語, 中文, Tiếng Việt, Bahasa Indonesia, Español]
// · text  = 소리 내어 말할 한국어 표현 (실제 생활에서 쓰는 자연스러운 구어 · 줄임말/억양 포함)
// · meaning = 짧은 뜻 · tip = 실제 한국인은 이렇게 말해요 (한 줄 말하기 팁)
// · match = 한 판에서 만난 퀴즈(tts/show)·미션 문장과 이 표현을 연결하는 키워드 (오답 우선 선택용)

const L7 = (ko, en, ja, zh, vi, id, es) => [ko, en, ja, zh, vi, id, es];

export const REVIEW_BANKS = {
  // ☕ 카페
  cafe: [
    { id: 'cafe-iced-americano', level: 'both', text: '아이스 아메리카노 한 잔 주세요', match: ['아이스 아메리카노', '아메리카노', '주문'],
      meaning: L7('차가운 아메리카노 한 잔을 주문해요', 'One iced americano, please', 'アイスアメリカーノを1杯ください', '请给我一杯冰美式', 'Cho một ly americano đá', 'Satu es americano, ya', 'Un americano helado, por favor'),
      tip: L7('실제로는 “아이스 아메리카노 하나요~”처럼 가볍게 말해요', 'In real cafés people say it shorter and lighter — the tone matters more than the full sentence.', '実際のカフェでは少し短く軽く言います。長い文より自然な調子が大切です。', '真实点单时会把话说得更短更轻松，语气比完整句子更重要。', 'Ở quán thật người ta nói ngắn và nhẹ hơn — ngữ điệu quan trọng hơn câu đầy đủ.', 'Di kafe sungguhan orang mengucapkannya lebih singkat dan santai — nadanya lebih penting.', 'En un café real se dice más corto y relajado: el tono importa más que la frase completa.') },
    { id: 'cafe-pay', level: 'both', text: '여기 계산할게요', match: ['계산'],
      meaning: L7('카운터에서 계산하겠다고 말해요', 'I’ll pay here, please', 'ここで会計します', '我在这里结账', 'Tôi thanh toán ở đây', 'Saya mau bayar di sini', 'Voy a pagar aquí'),
      tip: L7('실제로는 “여기 계산이요~”처럼 짧게 말해요', 'In daily speech it is even shorter: a quick “Check, please!” or just “Here, please.”', '実際は「ここで会計を」のように短く言います。韓国では会計はカウンターでするのが普通です。', '实际结账时常把话说得更短，在韩国一般是到收银台结账。', 'Khi nói thật thường ngắn hơn nữa; ở Hàn Quốc bạn ra quầy để thanh toán.', 'Saat bicara nyata lebih singkat lagi; di Korea biasanya bayar di kasir.', 'Al hablar se acorta aún más; en Corea normalmente se paga en la caja.') },
    { id: 'cafe-receipt', level: 'both', text: '영수증 주세요', match: ['영수증'],
      meaning: L7('영수증을 달라고 해요', 'The receipt, please', 'レシートをください', '请给我收据', 'Cho tôi hóa đơn', 'Tolong struknya', 'El recibo, por favor'),
      tip: L7('계산 후에는 “영수증 주세요”보다 “영수증 나와요?”도 자주 써요', 'After paying, “Can I get a receipt?” is just as common as “The receipt, please.”', '会計後は「レシートください」のほかに「レシート出ますか？」もよく使います。', '结账后除了“请给我收据”，也常问“有小票吗？”。', 'Sau khi trả tiền, hỏi “Có hóa đơn không?” cũng rất tự nhiên.', 'Setelah bayar, “Ada struknya?” juga sama umumnya.', 'Después de pagar, “¿Me da el recibo?” es igual de común.') },
    { id: 'cafe-wifi', level: 'inter', text: '와이파이 비밀번호 뭐예요?', match: ['와이파이', '인터넷'],
      meaning: L7('인터넷 비밀번호를 물어봐요', 'What’s the Wi-Fi password?', 'Wi-Fiのパスワードは何ですか？', 'Wi-Fi密码是多少？', 'Mật khẩu Wi-Fi là gì?', 'Apa kata sandi Wi-Fi-nya?', '¿Cuál es la contraseña del wifi?'),
      tip: L7('카페 직원에게는 “와이파이 비번 뭐예요?”처럼 줄여 말해도 자연스러워요', 'With café staff, locals often shorten it to “What’s the Wi-Fi code?”', 'カフェの店員には「Wi-Fiのパスワードは？」と短く聞くのが自然です。', '在咖啡店问店员时，直接说“Wi-Fi密码？”就很自然。', 'Với nhân viên quán, chỉ cần hỏi gọn “Mật khẩu Wi-Fi ạ?” là đủ.', 'Ke staf kafe cukup tanya singkat “Kata sandi Wi-Fi-nya?”.', 'Al personal del café basta con preguntar “¿La clave del wifi?”.') },
    { id: 'cafe-seat-move', level: 'inter', text: '자리 좀 옮겨도 돼요?', match: ['자리 옮', '옮겨'],
      meaning: L7('다른 자리로 가도 되는지 물어봐요', 'Can I move to another seat?', '席を移ってもいいですか？', '我可以换个座位吗？', 'Tôi đổi chỗ được không?', 'Bolehkah saya pindah kursi?', '¿Puedo cambiarme de sitio?'),
      tip: L7('실제로는 “저기 자리 좀 옮겨도 돼요?”처럼 “저기”를 붙이면 더 부드러워요', 'Starting with “Sorry, could I…” or “Excuse me, can I…” makes it sound much friendlier.', '実際は「すみません、席を移ってもいいですか？」のように前置きを添えると柔らかいです。', '实际在前面加一句“不好意思”会显得更客气。', 'Thêm một câu “Xin lỗi” ở đầu sẽ dịu dàng hơn nhiều.', 'Awali dengan “Permisi” agar terdengar lebih sopan.', 'Empezar con “Perdón, ¿puedo…?” suena mucho más amable.') },
    { id: 'cafe-window', level: 'inter', text: '창가 자리 있어요?', match: ['창가', '자리'],
      meaning: L7('창가에 앉을 자리가 있는지 물어봐요', 'Is there a seat by the window?', '窓際の席はありますか？', '有靠窗的座位吗？', 'Có chỗ cạnh cửa sổ không?', 'Ada tempat duduk dekat jendela?', '¿Hay sitio junto a la ventana?'),
      tip: L7('실제로는 “창가 자리 있어요?”처럼 짧게 묻고 “네, 있어요”를 들어요', 'Locals just ask “Any seats by the window?” and wait for a quick “Yes, over there.”', '実際は「窓際の席ありますか？」と短く聞いて、すぐ返事をもらいます。', '实际只要简短问“有靠窗的位置吗？”听到“有的”就行。', 'Người bản xứ chỉ hỏi gọn “Có chỗ cạnh cửa sổ không?” rồi chờ câu trả lời ngay.', 'Orang lokal cukup bertanya singkat “Ada kursi dekat jendela?” lalu menunggu jawabannya.', 'La gente solo pregunta “¿Hay sitio junto a la ventana?” y espera un “Sí, allí”.') },
    { id: 'cafe-takeout', level: 'both', text: '포장해 주세요', match: ['포장', '테이크아웃'],
      meaning: L7('가게에서 먹지 않고 들고 가겠다고 해요', 'To go, please', '持ち帰りでお願いします', '请打包带走', 'Cho tôi mang đi', 'Bungkus, ya', 'Para llevar, por favor'),
      tip: L7('한국 카페에서는 “테이크아웃이요~” 한마디면 바로 통해요', 'In Korean cafés, one word for “to go” is enough — no full sentence needed.', '韓国のカフェでは「テイクアウトで」の一言で通じます。', '在韩国咖啡店，只说一句“带走”就能听懂。', 'Ở quán Hàn Quốc chỉ cần một từ “mang đi” là đủ.', 'Di kafe Korea cukup satu kata “bawa pulang” saja.', 'En los cafés coreanos basta con una palabra: “para llevar”.') },
  ],

  // 🏪 편의점
  conv: [
    { id: 'conv-price', level: 'both', text: '이거 얼마예요?', match: ['얼마', '가격', '값'],
      meaning: L7('물건 값을 물어봐요', 'How much is this?', 'これはいくらですか？', '这个多少钱？', 'Cái này bao nhiêu tiền?', 'Ini berapa harganya?', '¿Cuánto cuesta esto?'),
      tip: L7('실제로는 말끝을 살짝 올려 “이거 얼마예요?” 하고 묻는 게 자연스러워요', 'Real shoppers just ask “How much is this?” with a rising tone — no extra words needed.', '実際は語尾を少し上げて「これはいくらですか？」と聞くのが自然です。', '实际买东西时尾音稍微上扬，问一句“这个多少钱？”就很自然。', 'Thực tế người mua chỉ hỏi với giọng hơi lên cuối câu: “Cái này bao nhiêu tiền?”', 'Pembeli sungguhan cukup bertanya dengan nada naik: “Ini berapa harganya?”', 'En la vida real basta preguntar con tono ascendente: “¿Cuánto cuesta esto?”') },
    { id: 'conv-bag', level: 'both', text: '봉투 주세요', match: ['봉투', '비닐'],
      meaning: L7('봉투 한 장 달라고 해요', 'A bag, please', '袋をください', '请给我一个袋子', 'Cho tôi một cái túi', 'Minta satu kantong', 'Una bolsa, por favor'),
      tip: L7('“비닐봉지 한 장 주세요”보다 “봉투 주세요”가 훨씬 자연스러워요', 'Short and simple wins: just “A bag, please.” Long textbook requests sound stiff.', '「袋を1枚ください」のほうが自然で、長い説明は堅く聞こえます。', '越短越自然，说“请给我一个袋子”就行，长句反而生硬。', 'Càng ngắn càng tự nhiên: chỉ cần “Cho tôi một cái túi”.', 'Makin singkat makin alami: cukup “Minta satu kantong”.', 'Cuanto más corto, más natural: solo “Una bolsa, por favor”.') },
    { id: 'conv-pay', level: 'both', text: '여기 계산할게요', match: ['계산', '결제'],
      meaning: L7('계산대로 가서 계산하겠다고 해요', 'I’ll pay here', 'ここで会計します', '我在这里结账', 'Tôi thanh toán ở đây', 'Saya bayar di sini', 'Pago aquí'),
      tip: L7('실제로는 “여기 계산이요~”처럼 짧게 말해요', 'In real stores it is shortened to a quick “Here, please!” with the card in hand.', '実際は「こちらで会計を」のように短く言い、カードを差し出します。', '实际结账时常把话说得很短，同时递上卡。', 'Ở cửa hàng thật người ta nói gọn hơn nữa khi đưa thẻ ra.', 'Di toko sungguhan orang bilang lebih singkat sambil menyerahkan kartu.', 'En tiendas reales se dice aún más corto mientras entregas la tarjeta.') },
    { id: 'conv-receipt', level: 'both', text: '영수증 주세요', match: ['영수증'],
      meaning: L7('영수증을 달라고 해요', 'The receipt, please', 'レシートをください', '请给我收据', 'Cho tôi hóa đơn', 'Tolong struknya', 'El recibo, por favor'),
      tip: L7('계산할 때 같이 “영수증 주세요” 한마디면 돼요', 'Just add “Receipt, please” while paying — no need for a full sentence.', '会計のときに「レシートください」と一言添えるだけです。', '结账时顺便加一句“请给我收据”就行。', 'Chỉ cần thêm một câu “Cho tôi hóa đơn” khi thanh toán.', 'Cukup tambahkan “Tolong struknya” saat membayar.', 'Basta añadir “El recibo, por favor” al pagar.') },
    { id: 'conv-heat', level: 'both', text: '전자레인지에 데워 주세요', match: ['전자레인지', '렌지', '데워'],
      meaning: L7('전자레인지로 음식을 따뜻하게 해 달라고 해요', 'Could you heat this up?', '電子レンジで温めてください', '请用微波炉加热一下', 'Làm nóng giúp tôi bằng lò vi sóng', 'Tolong panaskan di microwave', '¿Me lo calienta en el microondas?'),
      tip: L7('편의점에서는 “데워 주세요”만 말해도 바로 통해요', 'At a convenience store, just “Could you heat this up?” is enough — no need to say “microwave”.', 'コンビニでは「温めてください」だけで通じます。電子レンジと言わなくても大丈夫です。', '在便利店只说“请加热一下”就能听懂，不用说“微波炉”。', 'Ở cửa hàng tiện lợi chỉ cần nói “Làm nóng giúp tôi” là đủ.', 'Di minimarket cukup bilang “Tolong panaskan” saja.', 'En una tienda solo basta con “¿Me lo calienta?”.') },
    { id: 'conv-plusone', level: 'both', text: '이거 1+1 맞아요?', match: ['1+1', '원플러스원', '원 플러스'],
      meaning: L7('이 물건이 1+1 행사 상품인지 물어봐요', 'Is this buy-one-get-one?', 'これは1+1対象ですか？', '这个是一加一吗？', 'Cái này mua 1 tặng 1 phải không?', 'Ini beli 1 gratis 1?', '¿Esto es dos por uno?'),
      tip: L7('말로는 “원 플러스 원이에요?”라고 읽어서 묻는 게 자연스러워요', 'When speaking, read the sign aloud: “Is this one plus one?”', '話すときは「ワンプラスワンですか？」と読み上げて聞きます。', '口头说时要把“1+1”读出来问：“是一加一吗？”', 'Khi nói hãy đọc “1+1” thành lời: “Cái này một cộng một phải không?”', 'Saat bicara, bacalah “1+1” sebagai kata: “Ini satu tambah satu?”', 'Al hablar, lee el “1+1”: “¿Esto es uno más uno?”') },
    { id: 'conv-card', level: 'both', text: '카드로 계산할게요', match: ['카드'],
      meaning: L7('카드로 돈을 낸다고 말해요', 'I’ll pay by card', 'カードで払います', '我刷卡', 'Tôi trả bằng thẻ', 'Saya bayar pakai kartu', 'Pago con tarjeta'),
      tip: L7('카드를 내밀며 “카드요”라고만 해도 돼요', 'Card in hand, one word — “Card, please” — is all you need.', 'カードを差し出して「カードで」の一言でも通じます。', '递上卡时只说一句“刷卡”也可以。', 'Đưa thẻ ra và chỉ nói “Thẻ ạ” cũng đủ.', 'Sambil menyerahkan kartu, cukup bilang “Kartu”.', 'Mientras entregas la tarjeta, basta con decir “Con tarjeta”.') },
  ],

  // 🏥 병원
  hospital: [
    { id: 'hos-register', level: 'both', text: '접수할게요', match: ['접수'],
      meaning: L7('접수처에 왔다고 말해요', 'I’m here to check in', '受付をお願いします', '我来挂号', 'Tôi muốn đăng ký khám', 'Saya mau daftar', 'Vengo a registrarme'),
      tip: L7('접수처에서는 “접수할게요”보다 “접수 좀 할게요”가 더 부드러워요', 'Adding a small softener (“I’d like to check in”) makes it sound much warmer.', '「受付をお願いします」のように少し丁寧にすると柔らかいです。', '在挂号台说“我想挂个号”比单说“挂号”更自然更客气。', 'Thêm một chút nhẹ nhàng kiểu “Tôi muốn đăng ký khám” sẽ mềm hơn.', 'Tambahkan sedikit rasa sopan “Saya mau daftar, ya” agar lebih lembut.', 'Añadir un pequeño “por favor” (“Quisiera registrarme”) suena más amable.') },
    { id: 'hos-headache', level: 'both', text: '머리가 아파요', match: ['머리', '두통'],
      meaning: L7('머리가 아프다고 말해요', 'I have a headache', '頭が痛いです', '我头疼', 'Tôi bị đau đầu', 'Kepala saya sakit', 'Me duele la cabeza'),
      tip: L7('“머리가 아파요”보다 “머리가 좀 아파요”처럼 “좀”을 넣으면 더 부드러워요', 'Adding “a little” (“My head hurts a little”) sounds softer and more natural.', '「少し頭が痛いです」のように「少し」を入れると柔らかくなります。', '加一个“有点”（“我头有点疼”）听起来更自然柔和。', 'Thêm “hơi” (“Tôi hơi đau đầu”) nghe nhẹ và tự nhiên hơn.', 'Tambahkan “agak” (“Kepala saya agak sakit”) agar terdengar lebih lembut.', 'Añadir “un poco” (“Me duele un poco la cabeza”) suena más suave.') },
    { id: 'hos-symptom', level: 'both', text: '열이 나고 목이 아파요', match: ['열이', '목이', '열나', '감기'],
      meaning: L7('열이 나고 목이 아프다고 증상을 말해요', 'I have a fever and a sore throat', '熱があって喉が痛いです', '我发烧，嗓子也疼', 'Tôi bị sốt và đau họng', 'Saya demam dan sakit tenggorokan', 'Tengo fiebre y me duele la garganta'),
      tip: L7('실제로는 “열도 나고 목도 아파요”처럼 “도”를 넣어 말하면 자연스러워요', 'Natives often say “and… and…” with the particle “-do” to link two symptoms smoothly.', '実際は「熱もあって喉も痛いです」のように「も」でつなぐと自然です。', '实际用“也……也……”把两个症状连起来说更自然。', 'Người bản xứ nối hai triệu chứng bằng “cũng”: “Sốt cũng có mà họng cũng đau”.', 'Orang lokal menghubungkan dua gejala dengan “juga”: “Demam juga, tenggorokan juga sakit”.', 'Los nativos enlazan los síntomas con “también”: “Tengo fiebre y también me duele la garganta”.') },
    { id: 'hos-ask-place', level: 'both', text: '진료실 어디예요?', match: ['진료실', '어디'],
      meaning: L7('진료실이 어디 있는지 물어봐요', 'Where is the clinic room?', '診察室はどこですか？', '诊室在哪里？', 'Phòng khám ở đâu?', 'Di mana ruang periksa?', '¿Dónde está el consultorio?'),
      tip: L7('“진료실이 어디예요?”보다 “진료실 어디예요?”가 훨씬 자연스러워요', 'Dropping the subject particle makes the question shorter and more natural.', '助詞を省いて「診察室どこですか？」と短く言うほうが自然です。', '省掉助词，直接问“诊室哪儿？”更自然。', 'Bỏ bớt trợ từ, hỏi gọn “Phòng khám đâu?” nghe tự nhiên hơn.', 'Tanpa partikel, tanya singkat “Ruang periksa mana?” lebih alami.', 'Sin la partícula, preguntar “¿Consultorio dónde está?” suena más natural.') },
    { id: 'hos-medicine-after', level: 'both', text: '약은 식후 30분에 드세요', match: ['식후', '30분', '약 먹'],
      meaning: L7('약을 밥 먹고 30분 뒤에 먹어요', 'Take the medicine 30 minutes after a meal', '薬は食後30分に飲んでください', '药在饭后30分钟吃', 'Uống thuốc 30 phút sau bữa ăn', 'Minum obat 30 menit setelah makan', 'Tome la medicina 30 minutos después de comer'),
      tip: L7('실제로는 “밥 드시고 30분 뒤에 드세요”처럼 말해요', 'In real conversations people say “after a meal” in plain words instead of the Sino-Korean term.', '実際は「ご飯を食べてから30分後に飲んでください」のように言います。', '实际会说“吃完饭30分钟后再吃”这样的大白话。', 'Thực tế người ta nói “ăn cơm xong 30 phút rồi uống” chứ không dùng từ Hán-Việt.', 'Dalam percakapan orang bilang “30 menit setelah makan” dengan kata sehari-hari.', 'En la conversación se dice “30 minutos después de comer” en palabras sencillas.') },
    { id: 'hos-insurance', level: 'inter', text: '보험증 여기요', match: ['보험증', '보험'],
      meaning: L7('접수처에 보험증을 내요', 'Here’s my insurance card', '保険証はこちらです', '这是我的保险证', 'Thẻ bảo hiểm của tôi đây', 'Ini kartu asuransi saya', 'Aquí tiene mi tarjeta de seguro'),
      tip: L7('“여기 있습니다”보다 “여기요”가 훨씬 자연스러워요', 'Handing something over, people say the short “Here you go” instead of the stiff full form.', '物を渡すときは「こちらです」より短い「はい、どうぞ」が自然です。', '递东西时说短句“给您”比完整正式的“请您收下”自然得多。', 'Khi đưa đồ, nói gọn “Của anh/chị đây” tự nhiên hơn câu đầy đủ.', 'Saat menyerahkan sesuatu, ucapan singkat “Ini” lebih alami daripada kalimat lengkap.', 'Al entregar algo, un breve “Aquí está” suena mucho más natural.') },
    { id: 'hos-injection', level: 'inter', text: '주사 한 대 맞을게요', match: ['주사'],
      meaning: L7('주사를 맞겠다고 말해요', 'I’ll get an injection', '注射を1本お願いします', '我打一针', 'Tôi muốn tiêm một mũi', 'Saya mau disuntik', 'Voy a ponerme una inyección'),
      tip: L7('병원에서는 “주사 한 대 맞을게요”처럼 “한 대”를 써요', 'For injections Koreans count with “dae” — “one shot” — rather than “one time”.', '注射は韓国語では「1本」と数えます。', '韩语里打针用“一针”来数（量词和中文不同），不说“一次”。', 'Trong tiếng Hàn, mũi tiêm đếm bằng “dae” (một mũi), không dùng “lần”.', 'Dalam bahasa Korea, suntikan dihitung dengan “dae” (satu suntikan), bukan “kali”.', 'En coreano las inyecciones se cuentan con “dae” (una inyección), no con “vez”.') },
    { id: 'hos-prescription', level: 'both', text: '처방전 주세요', match: ['처방전'],
      meaning: L7('처방전을 달라고 해요', 'The prescription, please', '処方箋をください', '请给我处方', 'Cho tôi đơn thuốc', 'Tolong resepnya', 'La receta, por favor'),
      tip: L7('약국에서 “처방전이요~” 한마디면 충분해요', 'At the pharmacy, just handing it over with “The prescription, please” is enough.', '薬局では「処方箋です」と渡すだけで十分です。', '在药房递上处方单说一句“处方”就够了。', 'Ở nhà thuốc chỉ cần đưa ra và nói “Đơn thuốc đây ạ”.', 'Di apotek cukup menyerahkan dan bilang “Resepnya”.', 'En la farmacia basta entregarla diciendo “La receta”.') },
  ],

  // 🚇 지하철
  subway: [
    { id: 'sub-exit-num', level: 'both', text: '몇 번 출구예요?', match: ['출구', '몇 번'],
      meaning: L7('몇 번 출구로 나가야 하는지 물어봐요', 'Which exit is it?', '何番出口ですか？', '几号出口？', 'Ra cửa số mấy ạ?', 'Keluar di pintu nomor berapa?', '¿Qué salida es?'),
      tip: L7('지하철에서는 “몇 번 출구예요?”처럼 짧게 묻는 게 자연스러워요', 'On the subway, a short “Which exit?” is exactly how locals ask.', '地下鉄では「何番出口ですか？」と短く聞くのが自然です。', '在地铁里简短问“几号出口？”最自然。', 'Trên tàu điện, hỏi gọn “Ra cửa số mấy?” là tự nhiên nhất.', 'Di kereta bawah tanah, bertanya singkat “Pintu nomor berapa?” paling alami.', 'En el metro, preguntar corto “¿Qué salida?” es lo más natural.') },
    { id: 'sub-last-train', level: 'both', text: '막차가 몇 시예요?', match: ['막차', '첫차', '몇 시'],
      meaning: L7('마지막 기차 시간을 물어봐요', 'When is the last train?', '終電は何時ですか？', '末班车是几点？', 'Chuyến tàu cuối mấy giờ?', 'Kereta terakhir jam berapa?', '¿A qué hora es el último tren?'),
      tip: L7('“막차 몇 시예요?”처럼 “가”를 빼도 자연스러워요', 'You can drop the particle: “Last train, what time?” sounds completely natural.', '助詞を省いて「終電何時ですか？」と言っても自然です。', '省掉助词说“末班车几点？”也完全自然。', 'Có thể bỏ trợ từ: “Chuyến cuối mấy giờ?” nghe rất tự nhiên.', 'Boleh tanpa partikel: “Kereta terakhir jam berapa?” terdengar alami.', 'Puedes quitar la partícula: “¿Último tren qué hora?” suena natural.') },
    { id: 'sub-recharge', level: 'both', text: '교통카드 충전할게요', match: ['충전'],
      meaning: L7('교통카드를 충전하겠다고 말해요', 'I’d like to top up my transit card', '交通カードをチャージします', '我给交通卡充值', 'Tôi muốn nạp thẻ giao thông', 'Saya mau isi kartu transportasi', 'Quiero recargar mi tarjeta de transporte'),
      tip: L7('충전기 앞에서는 “충전할게요”만 말해도 통해요', 'At the recharge machine, just “Top up, please” with the card is enough.', 'チャージ機の前では「チャージで」の一言で通じます。', '在充值机前只说一句“充值”就够了。', 'Trước máy nạp, chỉ nói “Nạp tiền” là đủ.', 'Di depan mesin isi ulang, cukup bilang “Isi ulang”.', 'Ante la máquina de recarga, basta decir “Recargar”.') },
    { id: 'sub-transfer', level: 'both', text: '여기서 갈아타요?', match: ['갈아타', '환승'],
      meaning: L7('여기서 환승해야 하는지 물어봐요', 'Do I transfer here?', 'ここで乗り換えますか？', '在这里换乘吗？', 'Ở đây có phải đổi tuyến không?', 'Pindah jalur di sini?', '¿Aquí hago transbordo?'),
      tip: L7('“여기서 갈아타요?”는 끝을 살짝 올려 물어보면 자연스러워요', 'Raise the tone at the end to make it a friendly question.', '文末を少し上げると自然な質問になります。', '句尾稍微上扬，问起来就很自然。', 'Lên giọng nhẹ ở cuối câu để nghe như câu hỏi.', 'Naikkan nada sedikit di akhir agar terdengar seperti pertanyaan.', 'Sube un poco el tono al final para que suene como pregunta.') },
    { id: 'sub-stops-left', level: 'both', text: '몇 정거장 남았어요?', match: ['정거장', '남았', '몇 역'],
      meaning: L7('도착까지 몇 역 남았는지 물어봐요', 'How many stops are left?', 'あと何駅ですか？', '还剩几站？', 'Còn mấy trạm nữa?', 'Masih berapa halte lagi?', '¿Cuántas paradas faltan?'),
      tip: L7('옆 사람에게 “몇 정거장 남았어요?”라고 가볍게 물어보면 돼요', 'Locals ask the person next to them casually: “How many stops left?”', '隣の人に「あと何駅ですか？」と軽く聞くのが自然です。', '轻声问旁边的人“还剩几站？”就行。', 'Hỏi người bên cạnh thật nhẹ nhàng: “Còn mấy trạm nữa?”', 'Tanya orang di sebelah dengan santai: “Masih berapa halte lagi?”', 'Pregunta con soltura a la persona de al lado: “¿Cuántas paradas faltan?”') },
    { id: 'sub-direction', level: 'both', text: '이 기차 어디로 가요?', match: ['어디로 가', '방향'],
      meaning: L7('이 기차가 어디로 가는지 물어봐요', 'Where is this train going?', 'この電車はどこへ行きますか？', '这趟车开往哪里？', 'Tàu này đi đâu vậy?', 'Kereta ini ke mana?', '¿A dónde va este tren?'),
      tip: L7('“이 기차는”을 줄여 “이 기차 어디로 가요?”라고 말해요', 'Leave out the topic particle: “This train, where goes?” is how it is really said.', '助詞を省いて「この電車どこへ行きますか？」と言います。', '省掉助词，直接说“这趟车去哪儿？”更自然。', 'Bỏ trợ từ: “Tàu này đi đâu?” nghe tự nhiên hơn.', 'Tanpa partikel: “Kereta ini ke mana?” lebih alami.', 'Sin partícula: “¿Este tren a dónde va?” suena natural.') },
    { id: 'sub-ticket', level: 'both', text: '표 한 장 주세요', match: ['표 한 장', '표 사'],
      meaning: L7('표 하나를 달라고 해요', 'One ticket, please', '切符を1枚ください', '请给我一张票', 'Cho tôi một vé', 'Minta satu tiket', 'Un billete, por favor'),
      tip: L7('매표소에서는 “표 한 장 주세요”가 가장 자연스러워요', 'At the ticket office, “One ticket, please” is the most natural way to ask.', '切符売り場では「切符を1枚ください」が一番自然です。', '在售票处说“请给我一张票”最自然。', 'Ở quầy vé, “Cho tôi một vé” là tự nhiên nhất.', 'Di loket tiket, “Minta satu tiket” paling alami.', 'En la taquilla, “Un billete, por favor” es lo más natural.') },
    { id: 'sub-getoff', level: 'both', text: '여기서 내릴게요', match: ['내려', '내릴'],
      meaning: L7('이번 역에서 내리겠다고 해요', 'I’ll get off here', 'ここで降ります', '我在这里下车', 'Tôi xuống ở đây', 'Saya turun di sini', 'Me bajo aquí'),
      tip: L7('“여기서 내려요”도 자연스러워요. 기차 안에서는 “여기서 내릴게요”가 더 또렷해요', '“I’m getting off here” is said with a clear, final tone so people make way.', '車内では「ここで降ります」と少しはっきり言うと伝わりやすいです。', '在车厢里说清楚“我在这里下车”，别人会让路。', 'Trong tàu, nói rõ “Tôi xuống ở đây” để người khác nhường đường.', 'Di dalam kereta, ucapkan jelas “Saya turun di sini” agar orang memberi jalan.', 'Dentro del tren, dilo claro: “Me bajo aquí” para que te dejen pasar.') },
  ],
};

function norm(s) {
  return String(s || '').toLowerCase().replace(/[\s.,!?~·'"’“”()[\]\-]/g, '');
}

/**
 * 한 판에서 만난 오답(최우선) → 만난 표현(퀴즈·미션) → 그 방의 대표 생활 표현 순으로 3개를 고른다.
 * @param {{place?:string, level?:string, wrongTexts?:string[], seenTexts?:string[], count?:number}} opts
 * @returns {Array<{id:string, text:string, meaning:string[], tip:string[], tag:'wrong'|'seen'|'key'}>}
 */
export function pickReviewExpressions({ place = 'cafe', level = 'beginner', wrongTexts = [], seenTexts = [], count = 3 } = {}) {
  const bank = REVIEW_BANKS[place] || REVIEW_BANKS.cafe;
  const chosen = [];
  const has = (id) => chosen.some((c) => c.id === id);
  const findEntry = (text) => {
    const n = norm(text);
    if (!n) return null;
    return bank.find((e) => (e.match || []).some((k) => n.includes(norm(k))));
  };
  (wrongTexts || []).forEach((t) => { const e = findEntry(t); if (e && !has(e.id) && chosen.length < count) chosen.push({ ...e, tag: 'wrong' }); });
  (seenTexts || []).forEach((t) => { const e = findEntry(t); if (e && !has(e.id) && chosen.length < count) chosen.push({ ...e, tag: 'seen' }); });
  const lvOrder = (e) => (e.level === level ? 0 : e.level === 'both' ? 1 : 2);
  bank.filter((e) => !has(e.id)).sort((a, b) => lvOrder(a) - lvOrder(b)).forEach((e) => { if (chosen.length < count) chosen.push({ ...e, tag: 'key' }); });
  return chosen.slice(0, count);
}
