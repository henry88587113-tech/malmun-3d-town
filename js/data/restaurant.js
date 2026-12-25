// 말문클릭 3D 한국어 타운 — 🍽️ 식당 3D 미로형 방탈출 데이터 (미로 · 5개 구역 × 3문제 = 15문제 · 5종 미니게임 · 7개국어)
// · 미로: 8 × 6 칸(칸 2m = 16m × 12m) · 구역 5개(A 입구·자리 안내 → B 메뉴·주문 → C 맛·추가 요청 → D 식사·리필 → E 계산·포장)
// · 문 5개가 구역 경계를 막고 있음: 문 1~4는 내부 경계(잠김), 문 5는 동쪽 벽 EXIT 문 · 문마다 (그 문 앞 구역의) 3문제를 풀면 문이 열림
// · 훈련 모드 ? 없음 / 배틀 모드 ?mode=battle · ?tournament=1
import { getLang } from '../core/i18n.js';

// ---------- 7개국어 (KO · EN · JA · ZH · VI · ID · ES) ----------
export const LANG_IDX = { ko: 0, en: 1, ja: 2, zh: 3, vi: 4, id: 5, es: 6 };
const R = (ko, en, ja, zh, vi, id, es) => [ko, en, ja, zh, vi, id, es];

export const REST_I18N = {
  // 상단 · 공통
  'rest.title': R('식당 미로 방탈출', 'Restaurant Maze Escape', 'レストラン迷路脱出', '餐厅迷宫逃脱', 'Thoát hiểm mê cung nhà hàng', 'Escape Labirin Restoran', 'Escape del laberinto del restaurante'),
  'rest.broadcastOpen': R('📺 중계화면 열기', '📺 Open broadcast', '📺 中継画面を開く', '📺 打开直播画面', '📺 Mở màn hình truyền hình', '📺 Buka siaran', '📺 Abrir transmisión'),
  'rest.progressDoor': R('문 {n}/5', 'Door {n}/5', 'ドア {n}/5', '门 {n}/5', 'Cửa {n}/5', 'Pintu {n}/5', 'Puerta {n}/5'),
  'rest.qProgress': R('문제 {n}/15', 'Question {n}/15', '問題 {n}/15', '第 {n}/15 题', 'Câu {n}/15', 'Soal {n}/15', 'Pregunta {n}/15'),
  'rest.zoneQ': R('구역 {z}/5 · 문제 {q}/3', 'Zone {z}/5 · Question {q}/3', 'エリア {z}/5・問題 {q}/3', '区域 {z}/5 · 第 {q}/3 题', 'Khu {z}/5 · Câu {q}/3', 'Area {z}/5 · Soal {q}/3', 'Zona {z}/5 · Pregunta {q}/3'),
  'rest.battle': R('⚔️ 배틀 모드 · 문제당 20초', '⚔️ Battle mode · 20s per question', '⚔️ バトルモード・問題ごと20秒', '⚔️ 对战模式 · 每题20秒', '⚔️ Chế độ đấu · 20 giây mỗi câu', '⚔️ Mode duel · 20 dtk per soal', '⚔️ Modo batalla · 20 s por pregunta'),
  'rest.solo': R('🌱 혼자 연습 모드', '🌱 Solo practice', '🌱 ひとり練習モード', '🌱 单人练习模式', '🌱 Luyện tập một mình', '🌱 Latihan sendiri', '🌱 Práctica en solitario'),
  'rest.soloShort': R('🌱 연습', '🌱 Solo', '🌱 練習', '🌱 练习', '🌱 Luyện', '🌱 Latihan', '🌱 Práctica'),
  'rest.battleShort': R('⚔️ 배틀', '⚔️ Battle', '⚔️ バトル', '⚔️ 对战', '⚔️ Đấu', '⚔️ Duel', '⚔️ Batalla'),
  'rest.distTop': R('🧭 {n}번 문({zone})까지 {dist}m', '🧭 Door {n} ({zone}) · {dist}m', '🧭 {n}番ドア（{zone}）まで {dist}m', '🧭 距{n}号门（{zone}）{dist}m', '🧭 Cửa {n} ({zone}) · {dist}m', '🧭 Pintu {n} ({zone}) · {dist}m', '🧭 Puerta {n} ({zone}) · {dist}m'),
  'rest.arrivedTop': R('🚪 {n}번 문 도착! · 구역 {z}/5 · 문제 {q}/3', '🚪 Door {n} reached! · Zone {z}/5 · Q {q}/3', '🚪 {n}番ドアに到着！・エリア {z}/5・問題 {q}/3', '🚪 到达{n}号门！· 区域 {z}/5 · 第 {q}/3 题', '🚪 Đã đến cửa {n}! · Khu {z}/5 · Câu {q}/3', '🚪 Sampai di pintu {n}! · Area {z}/5 · Soal {q}/3', '🚪 ¡Llegaste a la puerta {n}! · Zona {z}/5 · Pregunta {q}/3'),
  'rest.nextZoneExit': R('EXIT 밖', 'Outside EXIT', 'EXITの外', 'EXIT 外面', 'Ngoài EXIT', 'Luar EXIT', 'Fuera del EXIT'),
  'rest.buffAuto': R('🚶 자동 안내', '🚶 Auto-guided', '🚶 自動案内', '🚶 自动引导', '🚶 Dẫn đường tự động', '🚶 Pemandu otomatis', '🚶 Guía automática'),
  'rest.timerLeft': R('⏰ {s}초', '⏰ {s}s', '⏰ {s}秒', '⏰ {s}秒', '⏰ {s} giây', '⏰ {s} dtk', '⏰ {s} s'),
  'rest.hintOn': R('⏰ 20초 경과 · 힌트 ON', '⏰ 20s passed · hint ON', '⏰ 20秒経過・ヒントON', '⏰ 过了20秒 · 提示 ON', '⏰ Quá 20 giây · bật gợi ý', '⏰ Lewat 20 dtk · petunjuk ON', '⏰ Pasaron 20 s · pista ON'),
  'rest.timeout': R('⏰ 시간 초과! 0점 · 다음 문제로', '⏰ Time up! 0 pts · next question', '⏰ 時間切れ！0点・次の問題へ', '⏰ 超时！0分 · 下一题', '⏰ Hết giờ! 0 điểm · câu tiếp theo', '⏰ Waktu habis! 0 poin · soal berikutnya', '⏰ ¡Tiempo agotado! 0 pts · siguiente pregunta'),

  // 구역
  'zone.A': R('입구 · 자리 안내', 'Entrance & Seating', '入口・席の案内', '入口 · 引座', 'Lối vào · Xếp chỗ', 'Pintu Masuk & Tempat Duduk', 'Entrada y asientos'),
  'zone.B': R('메뉴 · 주문', 'Menu & Order', 'メニュー・注文', '看菜单 · 点菜', 'Thực đơn · Gọi món', 'Menu & Pesanan', 'Menú y pedido'),
  'zone.C': R('맛 · 추가 요청', 'Taste & Requests', '味・追加注文', '口味 · 加料请求', 'Khẩu vị · Yêu cầu thêm', 'Rasa & Permintaan', 'Sabor y peticiones'),
  'zone.D': R('식사 · 리필', 'Dining & Refills', '食事・おかわり', '用餐 · 续加', 'Dùng bữa · Xin thêm', 'Makan & Isi Ulang', 'Comer y rellenar'),
  'zone.E': R('계산 · 포장', 'Checkout & Takeout', '会計・お持ち帰り', '结账 · 打包', 'Thanh toán · Mang về', 'Bayar & Bungkus', 'Pago y para llevar'),

  'door.n': R('{n}번 문', 'Door {n}', '{n}番ドア', '{n}号门', 'Cửa {n}', 'Pintu {n}', 'Puerta {n}'),

  // 미니게임 종류
  'game.meaning': R('객관식 · 뜻 고르기', 'Multiple choice', '選択式・意味を選ぶ', '选择意思（选择题）', 'Trắc nghiệm · Chọn nghĩa', 'Pilihan ganda · Arti', 'Opción múltiple · Significado'),
  'game.blank': R('빈칸 채우기', 'Fill the blank', '空欄うめ', '填空', 'Điền vào chỗ trống', 'Isi rumpang', 'Completar el espacio'),
  'game.order': R('문장 나열', 'Sentence order', '文の並べ替え', '句子排序', 'Sắp xếp câu', 'Susun kalimat', 'Ordenar la frase'),
  'game.listen': R('듣기 · 말하기 선택', 'Listen & choose', '聞いて選ぶ（音声）', '听音选择', 'Nghe · Chọn cách nói', 'Dengar · Pilih', 'Escuchar · Elegir'),
  'game.type': R('타이핑', 'Typing', 'タイピング', '打字', 'Gõ chữ', 'Mengetik', 'Escribir'),

  // 이동 안내 카드
  'guide.title': R('다음 목표: {n}번 문 · {zone}', 'Next goal: Door {n} · {zone}', '次の目標：{n}番ドア・{zone}', '下一目标：{n}号门 · {zone}', 'Mục tiêu tiếp theo: Cửa {n} · {zone}', 'Tujuan berikutnya: Pintu {n} · {zone}', 'Siguiente meta: Puerta {n} · {zone}'),
  'guide.sub': R('바닥 화살표를 따라 식당 미로를 지나가요. 문 앞에서 3문제를 풀면 문이 열려요!', 'Follow the floor arrows through the restaurant maze. Solve 3 questions at each door to open it!', '床の矢印に沿ってレストランの迷路を進み、ドアの前で3問解くとドアが開きます！', '沿着地面箭头穿过餐厅迷宫，在门前答对3题就能开门！', 'Đi theo mũi tên trên sàn qua mê cung nhà hàng. Giải 3 câu ở mỗi cửa để mở cửa!', 'Ikuti panah di lantai melewati labirin restoran. Jawab 3 soal di setiap pintu untuk membukanya!', 'Sigue las flechas del suelo por el laberinto del restaurante. ¡Resuelve 3 preguntas en cada puerta para abrirla!'),
  'guide.go': R('🧭 바로 안내 (걸어가기)', '🧭 Guide me (walk)', '🧭 案内する（歩く）', '🧭 带我去（走路）', '🧭 Dẫn đường (đi bộ)', '🧭 Antar saya (jalan)', '🧭 Guiarme (caminar)'),
  'guide.auto': R('🚶 자동 이동', '🚶 Auto move', '🚶 自動移動', '🚶 自动移动', '🚶 Tự động đi', '🚶 Jalan otomatis', '🚶 Avance automático'),
  'guide.autoOn': R('🚶 자동 이동 ON', '🚶 Auto move ON', '🚶 自動移動 ON', '🚶 自动移动 ON', '🚶 Tự động đi ON', '🚶 Jalan otomatis ON', '🚶 Avance automático ON'),
  'guide.autoOff': R('🚶 자동 이동 OFF', '🚶 Auto move OFF', '🚶 自動移動 OFF', '🚶 自动移动 OFF', '🚶 Tự động đi OFF', '🚶 Jalan otomatis OFF', '🚶 Avance automático OFF'),
  'guide.autoTip': R('벽을 피해 다음 문까지 자동으로 걸어가요 · 문제는 내가 직접 풀어요!', 'Walks to the next door without crossing walls · you solve the quiz yourself!', '壁を避けて次のドアまで自動で歩きます・問題は自分で解きます！', '自动绕开墙壁走到下一扇门 · 题目由你自己来答！', 'Tự đi đến cửa tiếp theo mà không xuyên tường · bạn tự giải câu đố nhé!', 'Berjalan ke pintu berikutnya tanpa menembus dinding · kamu sendiri yang menjawab soal!', 'Camina hasta la siguiente puerta sin atravesar paredes · ¡el reto lo resuelves tú!'),
  'guide.arrivedBanner': R('🚪 문 앞 도착! 문제를 풀고 문을 여세요', '🚪 At the door! Solve the quiz to open it', '🚪 ドアの前に到着！問題を解いて開けよう', '🚪 到达门前！答题开门', '🚪 Đã đến cửa! Giải câu đố để mở', '🚪 Di depan pintu! Jawab soal untuk membuka', '🚪 ¡En la puerta! Resuelve para abrir'),
  'guide.hintChip': R('💡 막히면 화면 아래 힌트를 따라 눌러도 돼요', '💡 Stuck? You can always follow the hint and tap to open', '💡 困ったらヒントを押して進めます', '💡 卡住时可按提示继续', '💡 Bí quá? Cứ theo gợi ý mà bấm tiếp nhé', '💡 Bingung? Ikuti petunjuk lalu ketuk untuk lanjut', '💡 ¿Atascado? Sigue la pista y toca para avanzar'),

  // 퀴즈
  'quiz.meaningPrompt': R('이 문장의 뜻을 고르세요', 'Choose the meaning of this sentence', 'この文の意味を選びましょう', '请选择这句话的意思', 'Chọn nghĩa của câu này', 'Pilih arti kalimat ini', 'Elige el significado de esta frase'),
  'quiz.blankPrompt': R('빈칸에 알맞은 말을 고르세요', 'Choose the right word for the blank', '空欄に合う言葉を選びましょう', '选择正确的词填入空格', 'Chọn từ đúng điền vào chỗ trống', 'Pilih kata yang tepat untuk rumpang', 'Elige la palabra correcta para el espacio'),
  'quiz.orderPrompt': R('블록을 순서대로 눌러 문장을 완성하세요', 'Tap the blocks in order to make the sentence', 'ブロックを順に押して文を作りましょう', '按顺序点击积木组成句子', 'Bấm các khối theo thứ tự để tạo câu', 'Ketuk balok secara berurutan untuk membuat kalimat', 'Toca los bloques en orden para formar la frase'),
  'quiz.listenPrompt': R('🔊 음성을 듣고 알맞은 표현을 고르세요', '🔊 Listen and choose the right expression', '🔊 音声を聞いて正しい表現を選びましょう', '🔊 听录音选择正确的表达', '🔊 Nghe và chọn cách nói đúng', '🔊 Dengar dan pilih ungkapan yang tepat', '🔊 Escucha y elige la expresión correcta'),
  'quiz.typePrompt': R('들은 표현을 한국어로 써 보세요', 'Type the expression you hear in Korean', '聞こえた表現を韓国語で書きましょう', '请把听到的表达用韩语写出来', 'Hãy viết lại cách nói bạn nghe được bằng tiếng Hàn', 'Tulis ungkapan yang kamu dengar dalam bahasa Korea', 'Escribe en coreano la expresión que escuchas'),
  'quiz.listen': R('🔊 듣기', '🔊 Listen', '🔊 聞く', '🔊 听', '🔊 Nghe', '🔊 Dengar', '🔊 Escuchar'),
  'quiz.listenSlow': R('🐢 0.75x 천천히', '🐢 0.75x slow', '🐢 0.75倍ゆっくり', '🐢 0.75倍慢速', '🐢 0.75x chậm', '🐢 0.75x pelan', '🐢 0.75x lento'),
  'quiz.listenNormal': R('🔊 1.0x 보통', '🔊 1.0x normal', '🔊 1.0倍ふつう', '🔊 1.0倍正常', '🔊 1.0x bình thường', '🔊 1.0x normal', '🔊 1.0x normal'),
  'quiz.check': R('✅ 확인', '✅ Check', '✅ 確認', '✅ 确认', '✅ Kiểm tra', '✅ Periksa', '✅ Comprobar'),
  'quiz.clear': R('⌫ 지우기', '⌫ Clear', '⌫ 消す', '⌫ 清除', '⌫ Xóa', '⌫ Hapus', '⌫ Borrar'),
  'quiz.inputPh': R('여기에 써 보세요', 'Type here', 'ここに書いてみよう', '在这里写写看', 'Viết ở đây nhé', 'Tulis di sini', 'Escribe aquí'),
  'quiz.chipsLabel': R('글자 버튼을 눌러도 돼요', 'You can tap the letter buttons too', '文字ボタンを押してもOK', '也可以点字块按钮', 'Bạn cũng có thể bấm nút chữ cái', 'Kamu juga bisa mengetuk tombol huruf', 'También puedes tocar los botones de letras'),
  'quiz.meaningLabel': R('뜻', 'Meaning', '意味', '意思', 'Nghĩa', 'Arti', 'Significado'),
  'quiz.correct': R('정답! 🎉 문이 열려요!', 'Correct! 🎉 The door opens!', '正解！🎉 ドアが開きます！', '答对了！🎉 门开了！', 'Chính xác! 🎉 Cửa mở rồi!', 'Benar! 🎉 Pintunya terbuka!', '¡Correcto! 🎉 ¡La puerta se abre!'),
  'quiz.correctNext': R('정답! 🎉 다음 문제로!', 'Correct! 🎉 Next question!', '正解！🎉 次の問題へ！', '答对了！🎉 下一题！', 'Chính xác! 🎉 Câu tiếp theo!', 'Benar! 🎉 Soal berikutnya!', '¡Correcto! 🎉 ¡Siguiente pregunta!'),
  'quiz.wrong1': R('아쉬워요! 힌트를 볼까요?', 'Not quite! Here is a hint', 'おしい！ヒントを見よう', '差一点！看看提示吧', 'Suýt đúng rồi! Xem gợi ý nhé', 'Hampir benar! Lihat petunjuknya', '¡Casi! Mira la pista'),
  'quiz.wrong2': R('괜찮아요! 정답을 알려 줄게요', 'It is okay! Here is the answer', '大丈夫！正解を教えるね', '没关系！告诉你正确答案', 'Không sao! Đây là đáp án', 'Tidak apa-apa! Ini jawabannya', '¡No pasa nada! Esta es la respuesta'),
  'quiz.hint': R('💡 힌트', '💡 Hint', '💡 ヒント', '💡 提示', '💡 Gợi ý', '💡 Petunjuk', '💡 Pista'),
  'quiz.answer': R('정답', 'Answer', '正解', '正确答案', 'Đáp án', 'Jawaban', 'Respuesta'),
  'quiz.follow': R('👉 정답 따라 누르고 문 열기', '👉 Follow the answer & open the door', '👉 正解を押してドアを開ける', '👉 跟着点答案并开门', '👉 Bấm theo đáp án và mở cửa', '👉 Ikuti jawaban lalu buka pintu', '👉 Toca la respuesta y abre la puerta'),
  'quiz.reviewLater': R('🔄 나중에 복습', '🔄 Review later', '🔄 あとで復習', '🔄 以后复习', '🔄 Ôn lại sau', '🔄 Tinjau nanti', '🔄 Repasar después'),
  'quiz.doorOpened': R('문이 열렸어요! 다음 문으로 가요 →', 'The door is open! On to the next door →', 'ドアが開きました！次のドアへ →', '门开了！去下一扇门 →', 'Cửa đã mở! Đi tới cửa tiếp theo →', 'Pintu terbuka! Lanjut ke pintu berikutnya →', '¡Puerta abierta! Vamos a la siguiente →'),
  'quiz.answerIs': R('정답: {ans}', 'Answer: {ans}', '正解：{ans}', '正确答案：{ans}', 'Đáp án: {ans}', 'Jawaban: {ans}', 'Respuesta: {ans}'),
  'quiz.tryAgain': R('다시 골라 보세요', 'Try again', 'もう一度選ぼう', '再选一次', 'Chọn lại nhé', 'Coba pilih lagi', 'Elige otra vez'),
  'quiz.orderDone': R('문장 완성! {s}', 'Sentence complete! {s}', '文が完成！{s}', '组成句子！{s}', 'Hoàn thành câu! {s}', 'Kalimat lengkap! {s}', '¡Frase completa! {s}'),
  'quiz.doorOf': R('문 {n}/5', 'Door {n}/5', 'ドア {n}/5', '门 {n}/5', 'Cửa {n}/5', 'Pintu {n}/5', 'Puerta {n}/5'),

  // 이벤트 로그
  'log.start': R('식당 미로 입장! 1번 문에 도전', 'Entered the restaurant maze! Door 1 challenge', 'レストランの迷路に入場！1番ドアに挑戦', '进入餐厅迷宫！挑战1号门', 'Đã vào mê cung nhà hàng! Thử thách cửa 1', 'Masuk labirin restoran! Tantangan pintu 1', '¡Entraste al laberinto del restaurante! Reto de la puerta 1'),
  'log.arrive': R('문 {n} 도착 · {zone} · 문제 {q}/15 시작', 'Door {n} reached · {zone} · starting Q {q}/15', '{n}番ドアに到着・{zone}・問題 {q}/15 開始', '到达{n}号门 · {zone} · 第 {q}/15 题开始', 'Đến cửa {n} · {zone} · bắt đầu câu {q}/15', 'Sampai di pintu {n} · {zone} · mulai soal {q}/15', 'Llegaste a la puerta {n} · {zone} · empieza la pregunta {q}/15'),
  'log.hint': R('문제 {n}/15 힌트 사용', 'Q {n}/15: hint used', '問題 {n}/15 ヒント使用', '第 {n}/15 题：使用提示', 'Câu {n}/15: dùng gợi ý', 'Soal {n}/15: pakai petunjuk', 'Pregunta {n}/15: pista usada'),
  'log.pass': R('문제 {n}/15 통과! +{pts}점', 'Q {n}/15 cleared! +{pts} pts', '問題 {n}/15 突破！+{pts}点', '第 {n}/15 题通过！+{pts}分', 'Qua câu {n}/15! +{pts} điểm', 'Lolos soal {n}/15! +{pts} poin', '¡Pregunta {n}/15 superada! +{pts} pts'),
  'log.review': R('문제 {n}/15 정답 공개로 통과 +{pts}점 · 🔄 나중에 복습', 'Q {n}/15 passed with answer reveal +{pts} pts · 🔄 Review later', '問題 {n}/15 正解公開で突破 +{pts}点・🔄 あとで復習', '第 {n}/15 题看答案通过 +{pts}分 · 🔄 以后复习', 'Qua câu {n}/15 nhờ xem đáp án +{pts} điểm · 🔄 Ôn lại sau', 'Lolos soal {n}/15 dengan jawaban +{pts} poin · 🔄 Tinjau nanti', 'Pregunta {n}/15 superada con respuesta +{pts} pts · 🔄 Repasar después'),
  'log.timeout': R('문제 {n}/15 시간 초과 · 0점 → 다음 문제', 'Q {n}/15 time up · 0 pts → next question', '問題 {n}/15 時間切れ・0点 → 次の問題', '第 {n}/15 题超时 · 0分 → 下一题', 'Câu {n}/15 hết giờ · 0 điểm → câu tiếp theo', 'Soal {n}/15 waktu habis · 0 poin → soal berikutnya', 'Pregunta {n}/15 tiempo agotado · 0 pts → siguiente pregunta'),
  'log.timeHint': R('문제 {n}/15 20초 경과 → 힌트 ON', 'Q {n}/15: 20s passed → hint ON', '問題 {n}/15 20秒経過 → ヒントON', '第 {n}/15 题过了20秒 → 提示 ON', 'Câu {n}/15 quá 20 giây → bật gợi ý', 'Soal {n}/15 lewat 20 dtk → petunjuk ON', 'Pregunta {n}/15: pasaron 20 s → pista ON'),
  'log.open': R('문 {n} 열림! 🟢', 'Door {n} opened! 🟢', '{n}番ドアが開きました！🟢', '{n}号门已打开！🟢', 'Cửa {n} đã mở! 🟢', 'Pintu {n} terbuka! 🟢', '¡Puerta {n} abierta! 🟢'),
  'log.qOpen': R('구역 {z}/5 마지막 문제 통과 → 문 {n} 열림! 🟢', 'Zone {z}/5 final question cleared → Door {n} opens! 🟢', 'エリア {z}/5 最後の問題突破 → {n}番ドアが開く！🟢', '区域 {z}/5 最后一题通过 → {n}号门打开！🟢', 'Câu cuối khu {z}/5 xong → cửa {n} mở! 🟢', 'Soal terakhir area {z}/5 lolos → pintu {n} terbuka! 🟢', '¡Última pregunta de la zona {z}/5 superada → puerta {n} abierta! 🟢'),
  'log.autoOn': R('🚶 자동 이동 ON — 다음 문까지 자동으로 걸어가요', '🚶 Auto move ON — walking to the next door', '🚶 自動移動ON — 次のドアまで自動で歩きます', '🚶 自动移动ON — 自动走到下一扇门', '🚶 Tự động đi ON — tự đi đến cửa tiếp theo', '🚶 Jalan otomatis ON — berjalan ke pintu berikutnya', '🚶 Avance automático ON — camina hasta la siguiente puerta'),
  'log.autoOff': R('🚶 자동 이동 OFF', '🚶 Auto move OFF', '🚶 自動移動OFF', '🚶 自动移动OFF', '🚶 Tự động đi OFF', '🚶 Jalan otomatis OFF', '🚶 Avance automático OFF'),
  'log.autoArrive': R('자동 안내 도착 — 문제는 직접 풀어요!', 'Auto-guided arrival — you solve the quiz!', '自動案内で到着 — 問題は自分で解こう！', '自动引导到达 — 题目要自己答哦！', 'Đã tự động đến — bạn tự giải câu đố nhé!', 'Tiba dengan pemandu otomatis — jawab sendiri ya!', '¡Llegada guiada — el reto lo resuelves tú!'),
  'log.autoBadge': R('🚶 자동 안내 완주', '🚶 Auto-guided clear', '🚶 自動案内で完走', '🚶 自动引导通关', '🚶 Hoàn thành có dẫn đường', '🚶 Tuntas dengan pemandu', '🚶 Completado con guía'),
  'log.demo': R('▶ AI 관전 데모 시작', '▶ AI demo started', '▶ AI観戦デモ開始', '▶ AI观战演示开始', '▶ Bắt đầu demo AI', '▶ Demo AI dimulai', '▶ Demo de IA iniciado'),
  'log.done': R('🏆 EXIT 탈출 성공! {score}점 · {time}', '🏆 EXIT escape complete! {score} pts · {time}', '🏆 EXIT脱出成功！{score}点・{time}', '🏆 EXIT 逃脱成功！{score}分 · {time}', '🏆 Thoát EXIT thành công! {score} điểm · {time}', '🏆 Berhasil kabur lewat EXIT! {score} poin · {time}', '¡🏆 Escape por el EXIT completado! {score} pts · {time}'),

  // 완료 화면
  'done.title': R('🏆 EXIT 탈출 성공!', '🏆 EXIT escape complete!', '🏆 EXIT脱出成功！', '🏆 EXIT 逃脱成功！', '🏆 Thoát EXIT thành công!', '🏆 Berhasil kabur lewat EXIT!', '¡🏆 Escape por el EXIT completado!'),
  'done.sub': R('식당 미로 5개 구역 · 15문제를 모두 통과했어요!', 'You cleared all 5 zones and 15 questions of the restaurant maze!', 'レストランの迷路5エリア・15問を全部クリアしました！', '餐厅迷宫5个区域 · 15题全部通过！', 'Bạn đã vượt qua cả 5 khu và 15 câu của mê cung nhà hàng!', 'Kamu melewati semua 5 area dan 15 soal labirin restoran!', '¡Superaste las 5 zonas y las 15 preguntas del laberinto del restaurante!'),
  'done.time': R('걸린 시간', 'Time', 'かかった時間', '用时', 'Thời gian', 'Waktu', 'Tiempo'),
  'done.score': R('점수', 'Score', 'スコア', '得分', 'Điểm', 'Skor', 'Puntos'),
  'done.review': R('복습할 문', 'To review', '復習するドア', '要复习的门', 'Cần ôn lại', 'Perlu ditinjau', 'Para repasar'),
  'done.hints': R('힌트 사용', 'Hints used', 'ヒント使用', '使用提示', 'Đã dùng gợi ý', 'Petunjuk dipakai', 'Pistas usadas'),
  'done.autoBadge': R('🚶 자동 안내 완주', '🚶 Auto-guided clear', '🚶 自動案内で完走', '🚶 自动引导通关', '🚶 Hoàn thành có dẫn đường', '🚶 Tuntas dengan pemandu', '🚶 Completado con guía'),
  'done.reviewBadge': R('🔄 나중에 복습 {n}개', '🔄 Review later ×{n}', '🔄 あとで復習 {n}個', '🔄 以后复习 {n}个', '🔄 Ôn lại sau ×{n}', '🔄 Tinjau nanti ×{n}', '🔄 Repasar después ×{n}'),
  'done.reviewTitle': R('🔄 나중에 복습할 문장', '🔄 Sentences to review later', '🔄 あとで復習する文', '🔄 以后要复习的句子', '🔄 Câu cần ôn lại sau', '🔄 Kalimat untuk ditinjau nanti', '🔄 Frases para repasar después'),
  'done.reviewNote': R('정답을 본 문장이에요. 다음에 꼭 다시 풀어 봐요!', 'You saw the answer for these. Try them again next time!', '正解を見た文です。次は必ず自分で解いてみよう！', '这些是看过答案的句子，下次一定要自己再答一遍！', 'Đây là câu bạn đã xem đáp án. Lần sau hãy tự giải lại nhé!', 'Ini kalimat yang jawabannya kamu lihat. Coba jawab sendiri lain kali!', 'Viste la respuesta de estas. ¡Inténtalas otra vez la próxima vez!'),
  'done.again': R('🔄 다시 도전', '🔄 Play again', '🔄 もう一度', '🔄 再来一次', '🔄 Chơi lại', '🔄 Main lagi', '🔄 Jugar otra vez'),
  'done.home': R('🏠 홈으로', '🏠 Home', '🏠 ホームへ', '🏠 回首页', '🏠 Về trang chủ', '🏠 Ke beranda', '🏠 Inicio'),
  'done.broadcast': R('📺 중계화면 열기', '📺 Open broadcast', '📺 中継画面を開く', '📺 打开直播画面', '📺 Mở màn hình truyền hình', '📺 Buka siaran', '📺 Abrir transmisión'),

  // 중계화면
  'b.title': R('🍽️ 식당 미로 방탈출', '🍽️ Restaurant Maze Escape', '🍽️ レストラン迷路脱出', '🍽️ 餐厅迷宫逃脱', '🍽️ Thoát hiểm mê cung nhà hàng', '🍽️ Escape Labirin Restoran', '🍽️ Escape del laberinto del restaurante'),
  'b.live': R('LIVE', 'LIVE', 'LIVE', 'LIVE', 'LIVE', 'LIVE', 'LIVE'),
  'b.door': R('QUESTION {n}/15', 'QUESTION {n}/15', 'QUESTION {n}/15', 'QUESTION {n}/15', 'QUESTION {n}/15', 'QUESTION {n}/15', 'QUESTION {n}/15'),
  'b.doorDone': R('EXIT 탈출!', 'EXIT ESCAPED!', 'EXIT脱出！', 'EXIT 逃脱！', 'Thoát EXIT!', 'Kabur lewat EXIT!', '¡Salida EXIT!'),
  'b.score': R('점수', 'SCORE', 'スコア', '得分', 'ĐIỂM', 'SKOR', 'PUNTOS'),
  'b.time': R('경과 시간', 'ELAPSED', '経過時間', '用时', 'THỜI GIAN', 'WAKTU', 'TIEMPO'),
  'b.progress': R('진행률', 'PROGRESS', '進行率', '进度', 'TIẾN ĐỘ', 'KEMAJUAN', 'PROGRESO'),
  'b.auto': R('🚶 자동 안내', '🚶 AUTO-GUIDED', '🚶 自動案内', '🚶 自动引导', '🚶 DẪN ĐƯỜNG TỰ ĐỘNG', '🚶 PEMANDU OTOMATIS', '🚶 GUÍA AUTOMÁTICA'),
  'b.manual': R('✋ 수동', '✋ MANUAL', '✋ 手動', '✋ 手动', '✋ THỦ CÔNG', '✋ MANUAL', '✋ MANUAL'),
  'b.events': R('📜 실시간 이벤트', '📜 LIVE EVENTS', '📜 リアルタイムイベント', '📜 实时事件', '📜 SỰ KIỆN TRỰC TIẾP', '📜 ACARA LANGSUNG', '📜 EVENTOS EN VIVO'),
  'b.waiting': R('플레이 화면을 기다리는 중…', 'Waiting for the player screen…', 'プレイ画面を待っています…', '正在等待游戏画面…', 'Đang chờ màn hình chơi…', 'Menunggu layar pemain…', 'Esperando la pantalla del jugador…'),
  'b.waitingSub': R('#/restaurant 에서 플레이를 시작하거나 ▶ AI 관전 데모를 눌러 보세요', 'Start playing at #/restaurant, or press ▶ AI demo', '#/restaurant でプレイを始めるか、▶ AI観戦デモを押してください', '在 #/restaurant 开始游戏，或点击 ▶ AI 观战演示', 'Bắt đầu chơi ở #/restaurant hoặc bấm ▶ Demo AI', 'Mulai bermain di #/restaurant atau tekan ▶ Demo AI', 'Empieza a jugar en #/restaurant o pulsa ▶ Demo IA'),
  'b.connected': R('🟢 실시간 연결됨', '🟢 Live connected', '🟢 リアルタイム接続中', '🟢 实时已连接', '🟢 Đã kết nối trực tiếp', '🟢 Terhubung langsung', '🟢 Conectado en vivo'),
  'b.standalone': R('⚪ 대기 중', '⚪ Standby', '⚪ 待機中', '⚪ 待机中', '⚪ Đang chờ', '⚪ Siaga', '⚪ En espera'),
  'b.demo': R('▶ AI 관전 데모', '▶ AI demo', '▶ AI観戦デモ', '▶ AI观战演示', '▶ Demo xem AI', '▶ Demo AI', '▶ Demo IA'),
  'b.demoStop': R('⏹ 데모 정지', '⏹ Stop demo', '⏹ デモ停止', '⏹ 停止演示', '⏹ Dừng demo', '⏹ Hentikan demo', '⏹ Detener demo'),
  'b.openPlayer': R('🎮 플레이 화면 열기', '🎮 Open player', '🎮 プレイ画面を開く', '🎮 打开游戏画面', '🎮 Mở màn hình chơi', '🎮 Buka layar pemain', '🎮 Abrir pantalla de juego'),
  'b.win': R('EXIT 탈출 성공!', 'EXIT ESCAPE SUCCESS!', 'EXIT脱出成功！', 'EXIT 逃脱成功！', 'THOÁT EXIT THÀNH CÔNG!', 'BERHASIL KABUR LEWAT EXIT!', '¡ESCAPE POR EL EXIT LOGRADO!'),
  'b.winSub': R('5개 문 · 15문제 모두 통과 · {score}점 · {time}', 'All 5 doors · 15 questions cleared · {score} pts · {time}', '5つのドア・15問すべて突破・{score}点・{time}', '5扇门 · 15题全部通过 · {score}分 · {time}', 'Cả 5 cửa · 15 câu đều qua · {score} điểm · {time}', 'Semua 5 pintu · 15 soal lolos · {score} poin · {time}', 'Las 5 puertas · 15 preguntas superadas · {score} pts · {time}'),
  'b.zone': R('구역', 'ZONE', 'エリア', '区域', 'KHU VỰC', 'AREA', 'ZONA'),
  'b.quiz': R('미니게임', 'MINI-GAME', 'ミニゲーム', '小游戏', 'TRÒ CHƠI', 'MINI-GAME', 'MINIJUEGO'),
  'b.hints': R('💡 힌트 {n}', '💡 Hints {n}', '💡 ヒント {n}', '💡 提示 {n}', '💡 Gợi ý {n}', '💡 Petunjuk {n}', '💡 Pistas {n}'),
  'b.wrongs': R('❌ 오답 {n}', '❌ Misses {n}', '❌ ミス {n}', '❌ 错 {n}', '❌ Sai {n}', '❌ Salah {n}', '❌ Fallos {n}'),
  'b.review': R('🔄 복습 {n}', '🔄 Review {n}', '🔄 復習 {n}', '🔄 复习 {n}', '🔄 Ôn {n}', '🔄 Tinjau {n}', '🔄 Repaso {n}'),
  'b.rotate': R('📱 가로 화면(16:9)에서 가장 잘 보여요', '📱 Best viewed in landscape (16:9)', '📱 横向き（16:9）で最も見やすいです', '📱 横屏(16:9)观看效果最佳', '📱 Xem đẹp nhất ở màn hình ngang (16:9)', '📱 Paling enak dilihat dalam mode mendatar (16:9)', '📱 Se ve mejor en horizontal (16:9)'),
  'b.demoBadge': R('관전 데모', 'DEMO', '観戦デモ', '观战演示', 'DEMO', 'DEMO', 'DEMO'),
  'b.realBadge': R('실시간 플레이', 'LIVE PLAY', 'リアルタイムプレイ', '实时游戏', 'CHƠI TRỰC TIẾP', 'PERMAINAN LANGSUNG', 'JUEGO EN VIVO'),
  'b.status': R('연결 상태', 'STATUS', '接続状態', '连接状态', 'TRẠNG THÁI', 'STATUS', 'ESTADO'),
};

export function pickLang(arr) {
  if (!arr) return '';
  if (typeof arr === 'string') return arr;
  const i = LANG_IDX[getLang()] ?? 1;
  return arr[i] ?? arr[1] ?? arr[0] ?? '';
}
export function st(key, vars) {
  const row = REST_I18N[key];
  let s = row ? pickLang(row) : key;
  if (vars) s = String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}

// ---------- 미로 기본 정보 ----------
export const MAZE = { COLS: 8, ROWS: 6, CELL: 2, WALL_H: 1.85, WALL_T: 0.22, OUTER_H: 2.6, OUTER_T: 0.3 };
const { COLS, ROWS, CELL } = MAZE;
export const ORIGIN = { x: -8, z: -6 }; // 칸(0,0)의 왼쪽-뒤 모서리

// 구역 배치 (r0 = 뒤쪽 z=-5 … r5 = 앞쪽 z=+5) · 모두 직사각형 방
export const ZONE_GRID = [
  'AABBBCCC',
  'AABBBCCC',
  'AADDDCCC',
  'AADDDEEE',
  'AADDDEEE',
  'AADDDEEE',
];
export const ZONE_BOUNDS = {
  A: { x1: -8, x2: -4, z1: -6, z2: 6 },
  B: { x1: -4, x2: 2, z1: -6, z2: -2 },
  C: { x1: 2, x2: 8, z1: -6, z2: 0 },
  D: { x1: -4, x2: 2, z1: -2, z2: 6 },
  E: { x1: 2, x2: 8, z1: 0, z2: 6 },
};
export const ZONE_IDS = ['A', 'B', 'C', 'D', 'E'];
export const ZONE_NO = { A: 1, B: 2, C: 3, D: 4, E: 5 };
export const ZONE_EMOJI = { A: '🛎️', B: '📋', C: '🌶️', D: '🥢', E: '🧾' };
export const Q_PER_ZONE = 3;
export const Q_TOTAL = 15;
export const START_CELL = [0, 5];

// 열린 칸 경계 (문이 없는 통로) — 각 구역 안의 미로 복도 (막다른 길 · 우회로 포함)
export const OPEN_EDGES = [
  // A 입구·자리 안내 (cols 0-1 × rows 0-5)
  [0, 5, 1, 5], [1, 5, 1, 4], [1, 4, 0, 4], [0, 4, 0, 3], [0, 3, 1, 3], [1, 3, 1, 2],
  [1, 2, 1, 1], [1, 2, 0, 2], [0, 2, 0, 1], [0, 1, 0, 0], [0, 1, 1, 1], [1, 1, 1, 0],
  // B 메뉴·주문 (cols 2-4 × rows 0-1)
  [2, 1, 3, 1], [3, 1, 4, 1], [4, 1, 4, 0], [3, 1, 3, 0], [3, 0, 4, 0], [2, 1, 2, 0],
  // C 맛·추가 요청 (cols 5-7 × rows 0-2)
  [5, 0, 6, 0], [6, 0, 7, 0], [6, 0, 6, 1], [6, 1, 5, 1], [5, 1, 5, 2], [6, 1, 7, 1],
  [7, 1, 7, 2], [7, 2, 6, 2], [6, 2, 5, 2],
  // D 식사·리필 (cols 2-4 × rows 2-5)
  [4, 2, 3, 2], [3, 2, 2, 2], [3, 2, 3, 3], [3, 3, 2, 3], [2, 3, 2, 4], [2, 4, 2, 5],
  [2, 4, 3, 4], [3, 4, 4, 4], [3, 4, 3, 5], [3, 5, 4, 5], [4, 5, 4, 4], [4, 2, 4, 3], [4, 3, 4, 4],
  // E 계산·포장 (cols 5-7 × rows 3-5)
  [5, 4, 5, 3], [5, 3, 6, 3], [6, 3, 7, 3], [7, 3, 7, 4], [5, 4, 6, 4], [6, 4, 7, 4],
  [6, 4, 6, 5], [5, 4, 5, 5], [7, 4, 7, 5],
];

export function cellCenter(c, r) {
  return { x: ORIGIN.x + CELL * c + CELL / 2, z: ORIGIN.z + CELL * r + CELL / 2 };
}
export function zoneAt(c, r) {
  if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return null;
  return ZONE_GRID[r][c];
}
export function zoneAtWorld(x, z) {
  const c = Math.floor((x - ORIGIN.x) / CELL);
  const r = Math.floor((z - ORIGIN.z) / CELL);
  return zoneAt(c, r) || 'A';
}
export function worldToCell(x, z) {
  const c = Math.max(0, Math.min(COLS - 1, Math.floor((x - ORIGIN.x) / CELL)));
  const r = Math.max(0, Math.min(ROWS - 1, Math.floor((z - ORIGIN.z) / CELL)));
  return [c, r];
}

// ---------- 문 5개 (구역 경계를 막는 문) ----------
// axis 'v' = x가 일정한 세로 벽(문이 z 방향으로 열림) · axis 'exit' = 동쪽 외벽 EXIT 문
// 문 n의 zone = 그 문 앞에 서 있는 칸(cellA)의 구역 → 문 1은 A(입구·자리 안내), 문 2는 B(메뉴·주문), … 문 5는 E(계산·포장)의 문제 3개를 묻는다
export const DOORS = [
  { n: 1, id: 'door1', zone: 'A', cellA: [1, 1], cellB: [2, 1], axis: 'v', x: -4, z: -3, swing: 1 },
  { n: 2, id: 'door2', zone: 'B', cellA: [4, 0], cellB: [5, 0], axis: 'v', x: 2, z: -5, swing: 1 },
  { n: 3, id: 'door3', zone: 'C', cellA: [5, 2], cellB: [4, 2], axis: 'v', x: 2, z: -1, swing: -1 },
  { n: 4, id: 'door4', zone: 'D', cellA: [4, 4], cellB: [5, 4], axis: 'v', x: 2, z: 3, swing: 1 },
  { n: 5, id: 'door5', zone: 'E', cellA: [7, 4], cellB: null, axis: 'exit', x: 8, z: 3, swing: 1 },
];
DOORS.forEach((d) => {
  const a = cellCenter(d.cellA[0], d.cellA[1]);
  if (d.axis === 'exit') {
    d.doorX = 7.95; d.doorZ = d.z;
    d.approach = { x: 7.38, z: d.z };
  } else {
    d.doorX = d.x; d.doorZ = d.z;
    const dx = d.doorX - a.x, dz = d.doorZ - a.z;
    const len = Math.hypot(dx, dz) || 1;
    d.approach = { x: a.x + (dx / len) * 0.52, z: a.z + (dz / len) * 0.52 };
  }
  const cA = cellCenter(d.cellA[0], d.cellA[1]);
  d.facing = Math.atan2(d.doorX - cA.x, d.doorZ - cA.z);
});
export function doorByN(n) { return DOORS.find((d) => d.n === n) || null; }
export const DOOR_OPENING = 1.1; // 문 개구부 폭
export const APPROACH_RADIUS = 0.62; // 문 앞 도착 판정

// ---------- 칸 경계 그래프 ----------
function ekey(c1, r1, c2, r2) {
  const a = r1 * COLS + c1, b = r2 * COLS + c2;
  return a < b ? `${c1},${r1}|${c2},${r2}` : `${c2},${r2}|${c1},${r1}`;
}
export const EDGE_OPEN = new Set(OPEN_EDGES.map(([c1, r1, c2, r2]) => ekey(c1, r1, c2, r2)));
export const EDGE_DOOR = new Map();
DOORS.filter((d) => d.cellB).forEach((d) => EDGE_DOOR.set(ekey(d.cellA[0], d.cellA[1], d.cellB[0], d.cellB[1]), d.n));

const ADJ = new Map(); // cell index → [neighbor index]
function idx(c, r) { return r * COLS + c; }
export function cellFromIdx(i) { return [i % COLS, Math.floor(i / COLS)]; }
OPEN_EDGES.forEach(([c1, r1, c2, r2]) => {
  const a = idx(c1, r1), b = idx(c2, r2);
  if (!ADJ.has(a)) ADJ.set(a, []);
  if (!ADJ.has(b)) ADJ.set(b, []);
  ADJ.get(a).push(b); ADJ.get(b).push(a);
});
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!ADJ.has(idx(c, r))) ADJ.set(idx(c, r), []);
// 문으로 이어지는 칸 쌍 (열렸을 때만 통과 가능)
const DOOR_ADJ = new Map(); // `${fromIdx}|${doorN}` → toIdx
DOORS.filter((d) => d.cellB).forEach((d) => {
  const a = idx(d.cellA[0], d.cellA[1]), b = idx(d.cellB[0], d.cellB[1]);
  DOOR_ADJ.set(`${a}|${d.n}`, b);
  DOOR_ADJ.set(`${b}|${d.n}`, a);
});

// 문 열림 집합(Set 또는 열린 문 개수)을 받아 BFS 최단 경로 (칸 목록) 반환
export function findCellPath(fromCell, toCell, openDoors) {
  const openSet = openDoors instanceof Set ? openDoors : new Set(Array.from({ length: Number(openDoors) || 0 }, (_, i) => i + 1));
  const start = idx(fromCell[0], fromCell[1]);
  const goal = idx(toCell[0], toCell[1]);
  if (start === goal) return [fromCell.slice(), toCell.slice()];
  const prev = new Map([[start, -1]]);
  const q = [start];
  while (q.length) {
    const cur = q.shift();
    if (cur === goal) break;
    const nbrs = (ADJ.get(cur) || []).slice();
    for (const dn of openSet) {
      const to = DOOR_ADJ.get(`${cur}|${dn}`);
      if (to != null) nbrs.push(to);
    }
    for (const nb of nbrs) {
      if (prev.has(nb)) continue;
      prev.set(nb, cur);
      q.push(nb);
    }
  }
  if (!prev.has(goal)) return null;
  const path = [];
  let cur = goal;
  while (cur !== -1) { path.push(cellFromIdx(cur)); cur = prev.get(cur); }
  path.reverse();
  return path;
}

export function nextLockedDoor(openDoors) {
  for (const d of DOORS) if (!openDoors.has(d.n)) return d;
  return null;
}

// 문 앞까지 가는 웨이포인트(월드 좌표) — 칸 중심 → 문 앞 정지점
export function routeToDoor(door, doorsOpen, fromX, fromZ) {
  if (!door) return null;
  const fromCell = worldToCell(fromX, fromZ);
  const cellPath = findCellPath(fromCell, door.cellA, doorsOpen);
  if (!cellPath) return null;
  const pts = [];
  for (let i = 1; i < cellPath.length; i++) pts.push(cellCenter(cellPath[i][0], cellPath[i][1]));
  pts.push({ x: door.approach.x, z: door.approach.z });
  // 현재 칸에서 바로 문 앞이면 칸 중심은 건너뜀
  if (cellPath.length === 2) {
    const c0 = cellCenter(cellPath[0][0], cellPath[0][1]);
    if (Math.hypot(fromX - c0.x, fromZ - c0.z) < 0.4) pts.shift();
  }
  return { door: door.n, cellPath, points: pts };
}

// ---------- 벽 계산 (닫힌 칸 경계 + 외벽) ----------
export function computeWalls() {
  const vWalls = [], hWalls = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS - 1; c++) {
      const k = ekey(c, r, c + 1, r);
      if (EDGE_OPEN.has(k) || EDGE_DOOR.has(k)) continue;
      const x = ORIGIN.x + CELL * (c + 1);
      const zc = ORIGIN.z + CELL * r + CELL / 2;
      vWalls.push({ x, z: zc, x1: x, x2: x, z1: zc - CELL / 2, z2: zc + CELL / 2, c, r });
    }
  }
  for (let r = 0; r < ROWS - 1; r++) {
    for (let c = 0; c < COLS; c++) {
      const k = ekey(c, r, c, r + 1);
      if (EDGE_OPEN.has(k) || EDGE_DOOR.has(k)) continue;
      const z = ORIGIN.z + CELL * (r + 1);
      const xc = ORIGIN.x + CELL * c + CELL / 2;
      hWalls.push({ z, x: xc, x1: xc - CELL / 2, x2: xc + CELL / 2, z1: z, z2: z, c, r });
    }
  }
  return { vWalls, hWalls };
}

// 충돌용 상자 목록 (내부 벽 + 외벽 + 문 옆 벽기둥). 문 패널은 화면에서 열림 상태에 따라 추가.
export function computeCollisionBoxes() {
  const { vWalls, hWalls } = computeWalls();
  const T = MAZE.WALL_T / 2;
  const boxes = [];
  vWalls.forEach((w) => boxes.push({ x1: w.x - T, x2: w.x + T, z1: w.z1, z2: w.z2, kind: 'wall' }));
  hWalls.forEach((w) => boxes.push({ x1: w.x1, x2: w.x2, z1: w.z - T, z2: w.z + T, kind: 'wall' }));
  // 외벽 (안쪽 면: x=±7.9, z=±5.9) · 동쪽 벽은 EXIT 문 개구부(z 2.42~3.58)를 비움
  const OT = MAZE.OUTER_T;
  boxes.push({ x1: -8.2 - OT, x2: -7.9, z1: -6.2, z2: 6.2, kind: 'outer' });           // 왼쪽
  boxes.push({ x1: -8.2, x2: 8.2, z1: -6.2 - OT, z2: -5.9, kind: 'outer' });          // 뒤
  boxes.push({ x1: -8.2, x2: 8.2, z1: 5.9, z2: 6.2 + OT, kind: 'outer' });            // 앞
  boxes.push({ x1: 7.9, x2: 8.2 + OT, z1: -6.2, z2: 2.42, kind: 'outer' });           // 오른쪽(위쪽 조각)
  boxes.push({ x1: 7.9, x2: 8.2 + OT, z1: 3.58, z2: 6.2, kind: 'outer' });            // 오른쪽(아래쪽 조각)
  // 문 경계의 양옆 벽기둥 (개구부 1.1m 밖 스텁)
  DOORS.filter((d) => d.axis === 'v').forEach((d) => {
    const half = DOOR_OPENING / 2;
    const stub = (CELL - DOOR_OPENING) / 2;
    boxes.push({ x1: d.x - T, x2: d.x + T, z1: d.z - half - stub, z2: d.z - half, kind: 'stub' });
    boxes.push({ x1: d.x - T, x2: d.x + T, z1: d.z + half, z2: d.z + half + stub, kind: 'stub' });
  });
  return boxes;
}
export function doorCollisionBox(d) {
  if (d.axis === 'exit') return { x1: 7.79, x2: 8.11, z1: d.z - DOOR_OPENING / 2, z2: d.z + DOOR_OPENING / 2, kind: 'door', n: d.n };
  return { x1: d.doorX - 0.11, x2: d.doorX + 0.11, z1: d.doorZ - DOOR_OPENING / 2, z2: d.doorZ + DOOR_OPENING / 2, kind: 'door', n: d.n };
}

// ---------- 15문제 (5개 구역 × 3문제 · 미니게임 5종이 구역마다 골고루) ----------
// · 정답은 언제나 1개 (correct:true 1개 · accept 배열의 정확 일치로만 판정) · options 는 렌더 시 섞음
// · n = 전체 문제 번호 1~15 · zone = 구역(A~E) · qi = 그 구역 안 문제 번호 1~3 · id = 'rest-A1' … 'rest-E3'
// · meaning·hint·note 등 모든 문장은 7개국어 R(ko,en,ja,zh,vi,id,es) · EN 힌트에는 로마자 발음(romanization) 포함
export const QUESTIONS = [
  // ===== 구역 A · 입구 · 자리 안내 (문 1) — 문제 1~3 =====
  {
    id: 'rest-A1', n: 1, zone: 'A', qi: 1, game: 'meaning',
    ko: '두 명인데 창가 자리 있어요?',
    say: '두 명인데 창가 자리 있어요?',
    meaning: R('두 명인데 창가 자리 있어요?', 'Do you have a window seat for two?', '二人ですが窓際の席はありますか？', '两个人，有靠窗的座位吗？', 'Cho hai người, có chỗ ngồi cạnh cửa sổ không?', 'Berdua, ada tempat duduk dekat jendela?', 'Somos dos, ¿tienen una mesa junto a la ventana?'),
    options: [
      { tr: R('두 명인데 창가 자리 있어요?', 'Do you have a window seat for two?', '二人ですが窓際の席はありますか？', '两个人，有靠窗的座位吗？', 'Cho hai người, có chỗ ngồi cạnh cửa sổ không?', 'Berdua, ada tempat duduk dekat jendela?', 'Somos dos, ¿tienen una mesa junto a la ventana?'), correct: true },
      { tr: R('두 명인데 안쪽 자리 있어요?', 'Do you have an inner seat for two?', '二人ですが奥の席はありますか？', '两个人，有里面的座位吗？', 'Cho hai người, có chỗ ngồi bên trong không?', 'Berdua, ada tempat duduk di bagian dalam?', 'Somos dos, ¿tienen una mesa interior?') },
      { tr: R('두 명인데 창가 자리를 예약할 수 있어요?', 'Can I reserve a window seat for two?', '二人ですが窓際の席を予約できますか？', '两个人，可以预订靠窗的座位吗？', 'Cho hai người, tôi có thể đặt chỗ cạnh cửa sổ không?', 'Berdua, bisa reservasi tempat duduk dekat jendela?', 'Somos dos, ¿puedo reservar una mesa junto a la ventana?') },
    ],
    hint: R(
      '두 명 = two people · 창가 = by the window · 자리 = seat/table · 있어요? = is there? → "두 명인데 창가 자리 있어요?"',
      'Romanization: du myeong-in-de chang-ga ja-ri iss-eo-yo? · 두 명 = two people · 창가 = by the window · 자리 = seat/table · 있어요? = is there? → "Do you have a window seat for two?"',
      '두 명＝二人・창가＝窓際・자리＝席・있어요?＝ありますか →「二人ですが窓際の席はありますか？」',
      '두 명＝两个人 · 창가＝窗边 · 자리＝座位 · 있어요?＝有吗 → “有靠窗的座位吗？”',
      '두 명 = hai người · 창가 = cạnh cửa sổ · 자리 = chỗ ngồi · 있어요? = có không? → “Cho hai người, có chỗ ngồi cạnh cửa sổ không?”',
      '두 명 = dua orang · 창가 = dekat jendela · 자리 = tempat duduk · 있어요? = ada? → “Berdua, ada tempat duduk dekat jendela?”',
      '두 명 = dos personas · 창가 = junto a la ventana · 자리 = mesa/asiento · 있어요? = ¿hay? → “Somos dos, ¿tienen una mesa junto a la ventana?”'
    ),
  },
  {
    id: 'rest-A2', n: 2, zone: 'A', qi: 2, game: 'blank',
    show: '어른 둘과 아이 [ ___ ] 명, 모두 세 명이에요',
    note: R('상황: 어른 둘과 아이 하나, 모두 세 명이 왔어요', 'Situation: Two adults and one child — three people in total', '状況：大人2人と子ども1人、合わせて3人で来ました', '情况：两位大人和一个孩子，一共来了三个人', 'Tình huống: Hai người lớn và một em nhỏ, tổng cộng ba người', 'Situasi: Dua orang dewasa dan satu anak, total tiga orang', 'Situación: Dos adultos y un niño, tres personas en total'),
    ko: '어른 둘과 아이 한 명, 모두 세 명이에요',
    say: '어른 둘과 아이 한 명, 모두 세 명이에요',
    meaning: R('어른 둘과 아이 한 명, 모두 세 명이에요', 'Two adults and one child — three people in total', '大人2人と子ども1人、合わせて3人です', '两位大人和一个孩子，一共三个人', 'Hai người lớn và một em nhỏ, tổng cộng ba người', 'Dua orang dewasa dan satu anak, total tiga orang', 'Dos adultos y un niño, tres personas en total'),
    options: [
      { ko: '한', tr: R('한 — 하나 (1) · 한 명 = one person', 'han — one (1) · "han myeong" = one person', '한（1つ・1人）', '한（一）· 한 명＝一个人', '한 (một) · 한 명 = một người', '한 (satu) · 한 명 = satu orang', '한 (uno) · 한 명 = una persona'), correct: true },
      { ko: '두', tr: R('두 — 둘 (2) · 두 명 = two people', 'du — two (2) · "du myeong" = two people', '두（2つ・2人）', '두（二）· 두 명＝两个人', '두 (hai) · 두 명 = hai người', '두 (dua) · 두 명 = dua orang', '두 (dos) · 두 명 = dos personas') },
      { ko: '세', tr: R('세 — 셋 (3) · 세 명 = three people', 'se — three (3) · "se myeong" = three people', '세（3つ・3人）', '세（三）· 세 명＝三个人', '세 (ba) · 세 명 = ba người', '세 (tiga) · 세 명 = tiga orang', '세 (tres) · 세 명 = tres personas') },
    ],
    hint: R(
      '어른 둘 + 아이 한 명 = 모두 세 명 → "한"만 들어가요 (두 → 4명, 세 → 5명) → "어른 둘과 아이 한 명, 모두 세 명이에요"',
      'Romanization: eo-reun dul-gwa a-i han myeong, mo-du se myeong-i-e-yo · 어른 둘 = two adults · 아이 = child · 한 명 = one person · 모두 세 명 = three in total · 두 → four people, 세 → five people → "Two adults and one child — three people in total"',
      '어른 둘＝大人2人・아이 한 명＝子ども1人・모두 세 명＝合わせて3人 →「大人2人と子ども1人、合わせて3人です」',
      '어른 둘＝两位大人 · 아이 한 명＝一个孩子 · 모두 세 명＝一共三人 → “两位大人和一个孩子，一共三个人”',
      '어른 둘 = hai người lớn · 아이 한 명 = một em nhỏ · 모두 세 명 = tổng cộng ba người → “Hai người lớn và một em nhỏ, tổng cộng ba người”',
      '어른 둘 = dua orang dewasa · 아이 한 명 = satu anak · 모두 세 명 = total tiga orang → “Dua orang dewasa dan satu anak, total tiga orang”',
      '어른 둘 = dos adultos · 아이 한 명 = un niño · 모두 세 명 = tres en total → “Dos adultos y un niño, tres personas en total”'
    ),
  },
  {
    id: 'rest-A3', n: 3, zone: 'A', qi: 3, game: 'listen',
    ko: '대기 번호표 뽑아야 해요?',
    say: '대기 번호표 뽑아야 해요?',
    meaning: R('대기 번호표 뽑아야 해요?', 'Do I need to take a waiting number?', '待ち番号札を取らないといけませんか？', '需要取排队号码吗？', 'Tôi có phải rút số chờ không?', 'Apakah saya harus ambil nomor antrean?', '¿Tengo que sacar un número para esperar?'),
    options: [
      { ko: '대기 번호표 뽑아야 해요?', tr: R('대기 번호표 뽑아야 해요? — take a waiting number', 'Do I need to take a waiting number?', '대기 번호표 뽑아야 해요?（待ち番号札を取る）', '대기 번호표 뽑아야 해요?（取排队号码）', '대기 번호표 뽑아야 해요? (rút số chờ)', '대기 번호표 뽑아야 해요? (ambil nomor antrean)', '대기 번호표 뽑아야 해요? (sacar número de espera)'), correct: true },
      { ko: '주차는 무료예요?', tr: R('주차는 무료예요? — Is parking free?', 'Is parking free?', '주차는 무료예요?（駐車は無料？）', '주차는 무료예요?（停车免费吗？）', '주차는 무료예요? (đỗ xe miễn phí không?)', '주차는 무료예요? (parkir gratis?)', '주차는 무료예요? (¿el estacionamiento es gratis?)') },
      { ko: '자리를 옮겨도 돼요?', tr: R('자리를 옮겨도 돼요? — Can I move seats?', 'Can I move seats?', '자리를 옮겨도 돼요?（席を移ってもいい？）', '자리를 옮겨도 돼요?（可以换座位吗？）', '자리를 옮겨도 돼요? (đổi chỗ được không?)', '자리를 옮겨도 돼요? (boleh pindah tempat duduk?)', '자리를 옮겨도 돼요? (¿puedo cambiar de mesa?)') },
    ],
    hint: R(
      '대기 = waiting · 번호표 = number ticket · 뽑다 = to take/draw → "대기 번호표 뽑아야 해요?"',
      'Romanization: dae-gi beon-ho-pyo ppob-a-ya hae-yo? · 대기 = waiting · 번호표 = numbered ticket · 뽑다 = to take (a ticket) · -아야 해요? = do I have to…? → "Do I need to take a waiting number?"',
      '대기＝待ち・번호표＝番号札・뽑다＝取る・-아야 해요?＝〜しないといけませんか →「待ち番号札を取らないといけませんか？」',
      '대기＝等待 · 번호표＝号码牌 · 뽑다＝抽取 · -아야 해요?＝要…吗 → “需要取排队号码吗？”',
      '대기 = chờ · 번호표 = phiếu số · 뽑다 = rút · -아야 해요? = có phải…? → “Tôi có phải rút số chờ không?”',
      '대기 = antre · 번호표 = nomor antrean · 뽑다 = mengambil · -아야 해요? = harus…? → “Apakah saya harus ambil nomor antrean?”',
      '대기 = espera · 번호표 = número de turno · 뽑다 = sacar · -아야 해요? = ¿tengo que…? → “¿Tengo que sacar un número para esperar?”'
    ),
  },

  // ===== 구역 B · 메뉴 · 주문 (문 2) — 문제 4~6 =====
  {
    id: 'rest-B1', n: 4, zone: 'B', qi: 1, game: 'type',
    ko: '김치찌개 하나 주세요',
    say: '김치찌개 하나 주세요',
    meaning: R('김치찌개 하나 주세요', 'Please give me one kimchi stew', 'キムチチゲを1つください', '请给我一份泡菜汤', 'Cho tôi một phần canh kimchi', 'Tolong satu kimchi jjigae', 'Un kimchi jjigae, por favor'),
    accept: ['김치찌개 하나 주세요'],
    chips: ['김', '치', '찌', '개', '하', '나', '주', '세', '요'],
    hint: R(
      '김치찌개 = kimchi stew · 하나 = one · 주세요 = please → "김치찌개 하나 주세요"',
      'Romanization: gim-chi-jji-gae ha-na ju-se-yo · 김치찌개 = kimchi stew · 하나 = one · 주세요 = please → "Please give me one kimchi stew"',
      '김치찌개＝キムチチゲ・하나＝1つ・주세요＝ください →「キムチチゲを1つください」',
      '김치찌개＝泡菜汤 · 하나＝一份 · 주세요＝请给 → “请给我一份泡菜汤”',
      '김치찌개 = canh kimchi · 하나 = một · 주세요 = làm ơn cho → “Cho tôi một phần canh kimchi”',
      '김치찌개 = kimchi jjigae · 하나 = satu · 주세요 = tolong → “Tolong satu kimchi jjigae”',
      '김치찌개 = kimchi jjigae (estofado de kimchi) · 하나 = uno · 주세요 = por favor → “Un kimchi jjigae, por favor”'
    ),
    hint2: R(
      '정답은 "김치찌개 하나 주세요" — 메뉴를 하나 골라 정중하게 주문할 때 쓰는 말이에요',
      'The answer is "gim-chi-jji-gae ha-na ju-se-yo" — how you politely order one dish',
      '正解は「김치찌개 하나 주세요」— 料理を1つ選んで丁寧に注文するときの言葉',
      '答案是“김치찌개 하나 주세요”——选好一道菜礼貌点餐时说的话',
      'Đáp án là “김치찌개 하나 주세요” — cách gọi món lịch sự khi chọn một món',
      'Jawabannya “김치찌개 하나 주세요” — cara memesan satu hidangan dengan sopan',
      'La respuesta es “김치찌개 하나 주세요” — la forma de pedir un plato con cortesía'
    ),
  },
  {
    id: 'rest-B2', n: 5, zone: 'B', qi: 2, game: 'blank',
    show: '여기 [ ___ ] 메뉴가 뭐예요?',
    note: R('상황: 처음 온 식당에서 뭐가 잘 나가는지 묻고 싶어요', 'Situation: You want to ask what is popular at a restaurant you are visiting for the first time', '状況：初めて来た食堂で何が人気か聞きたい', '情况：第一次来这家餐厅，想问什么菜最受欢迎', 'Tình huống: Lần đầu đến quán này, bạn muốn hỏi món nào được yêu thích nhất', 'Situasi: Baru pertama kali ke restoran ini, kamu mau tanya menu apa yang paling laris', 'Situación: Es tu primera vez en este restaurante y quieres preguntar cuál es el plato popular'),
    ko: '여기 인기 메뉴가 뭐예요?',
    say: '여기 인기 메뉴가 뭐예요?',
    meaning: R('여기 인기 메뉴가 뭐예요?', 'What is the popular menu here?', 'ここの人気メニューは何ですか？', '这里的人气菜单是什么？', 'Món ăn nổi tiếng ở đây là gì?', 'Apa menu favorit di sini?', '¿Cuál es el plato popular aquí?'),
    options: [
      { ko: '인기', tr: R('인기 — 인기가 많아요 (잘 나가요)', 'popular (best-selling)', '인기（人気がある）', '인기（人气高、卖得好）', '인기 (nổi tiếng, bán chạy)', '인기 (populer, paling laris)', '인기 (popular, el más vendido)'), correct: true },
      { ko: '조용한', tr: R('조용한 — 소리가 없어요 (장소에 써요)', 'quiet (for places, not for menus)', '조용한（静か — 場所に使う言葉）', '조용한（安静 — 形容场所，不能形容菜）', '조용한 (yên tĩnh — dùng cho nơi chốn)', '조용한 (sunyi — untuk tempat)', '조용한 (silencioso — para lugares)') },
      { ko: '넓은', tr: R('넓은 — 공간이 커요 (장소에 써요)', 'wide / spacious (for places, not for menus)', '넓은（広い — 場所に使う言葉）', '넓은（宽敞 — 形容空间，不能形容菜）', '넓은 (rộng — dùng cho không gian)', '넓은 (luas — untuk ruangan)', '넓은 (amplio — para espacios)') },
    ],
    hint: R(
      '인기 = popular · 조용한·넓은 = 장소에 쓰는 말이라 메뉴에는 안 어울려요 → "여기 인기 메뉴가 뭐예요?"',
      'Romanization: yeo-gi in-gi me-nyu-ga mwo-ye-yo? · 여기 = here · 인기 = popular · 조용한 = quiet (for places) · 넓은 = wide (for spaces) · 메뉴 = menu · 뭐예요? = what is it? → "What is the popular menu here?"',
      '여기＝ここ・인기＝人気・조용한／넓은＝場所に使う言葉・메뉴＝メニュー →「ここの人気メニューは何ですか？」',
      '여기＝这里 · 인기＝人气 · 조용한／넓은＝形容场所的词 · 메뉴＝菜单 · 뭐예요?＝是什么 → “这里的人气菜单是什么？”',
      '여기 = ở đây · 인기 = nổi tiếng · 조용한／넓은 = chỉ dùng cho nơi chốn · 메뉴 = thực đơn · 뭐예요? = là gì? → “Món ăn nổi tiếng ở đây là gì?”',
      '여기 = di sini · 인기 = populer · 조용한／넓은 = untuk tempat · 메뉴 = menu · 뭐예요? = apa? → “Apa menu favorit di sini?”',
      '여기 = aquí · 인기 = popular · 조용한／넓은 = para lugares · 메뉴 = menú · 뭐예요? = ¿qué es? → “¿Cuál es el plato popular aquí?”'
    ),
  },
  {
    id: 'rest-B3', n: 6, zone: 'B', qi: 3, game: 'order',
    ko: '된장찌개랑 불고기 하나씩 주세요',
    say: '된장찌개랑 불고기 하나씩 주세요',
    tiles: ['된장찌개랑', '불고기', '하나씩', '주세요'],
    meaning: R('된장찌개랑 불고기 하나씩 주세요', 'One doenjang jjigae and one bulgogi, please', 'テンジャンチゲとプルコギを1つずつください', '请给我一份大酱汤和一份烤肉', 'Cho tôi một phần canh tương đậu và một phần thịt nướng bulgogi', 'Tolong satu doenjang jjigae dan satu bulgogi', 'Un doenjang jjigae y un bulgogi, por favor'),
    hint: R(
      '된장찌개 = soybean paste stew · 불고기 = bulgogi · 하나씩 = one each → "된장찌개랑 불고기 하나씩 주세요"',
      'Romanization: doen-jang-jji-gae-rang bul-go-gi ha-na-ssik ju-se-yo · 된장찌개 = soybean paste stew · 불고기 = bulgogi · 랑 = and · 하나씩 = one each → "One doenjang jjigae and one bulgogi, please"',
      '된장찌개＝テンジャンチゲ・불고기＝プルコギ・하나씩＝1つずつ →「テンジャンチゲとプルコギを1つずつください」',
      '된장찌개＝大酱汤 · 불고기＝烤肉 · 하나씩＝各一份 → “请给我一份大酱汤和一份烤肉”',
      '된장찌개 = canh tương đậu · 불고기 = thịt nướng bulgogi · 하나씩 = mỗi thứ một → “Cho tôi một phần canh tương đậu và một phần thịt nướng bulgogi”',
      '된장찌개 = doenjang jjigae · 불고기 = bulgogi · 하나씩 = masing-masing satu → “Tolong satu doenjang jjigae dan satu bulgogi”',
      '된장찌개 = doenjang jjigae · 불고기 = bulgogi · 하나씩 = uno de cada uno → “Un doenjang jjigae y un bulgogi, por favor”'
    ),
  },

  // ===== 구역 C · 맛 · 추가 요청 (문 3) — 문제 7~9 =====
  {
    id: 'rest-C1', n: 7, zone: 'C', qi: 1, game: 'meaning',
    ko: '덜 맵게 해 주세요',
    say: '덜 맵게 해 주세요',
    meaning: R('덜 맵게 해 주세요', 'Please make it less spicy', '辛さを控えめにしてください', '请做得不那么辣', 'Làm ơn nấu bớt cay hơn', 'Tolong buat lebih tidak pedas', 'Hágalo menos picante, por favor'),
    options: [
      { tr: R('덜 맵게 해 주세요', 'Please make it less spicy', '辛さを控えめにしてください', '请做得不那么辣', 'Làm ơn nấu bớt cay hơn', 'Tolong buat lebih tidak pedas', 'Hágalo menos picante, por favor'), correct: true },
      { tr: R('더 맵게 해 주세요', 'Please make it spicier', 'もっと辛くしてください', '请做得更辣一点', 'Làm ơn nấu cay hơn', 'Tolong buat lebih pedas', 'Hágalo más picante, por favor') },
      { tr: R('짜지 않게 해 주세요', 'Please make it not salty', 'しょっぱくしないでください', '请做得不咸', 'Làm ơn đừng nấu mặn', 'Tolong jangan buat asin', 'Hágalo sin sal, por favor') },
    ],
    hint: R(
      '덜 = less · 맵다 = spicy → 맵게 = spicily · -게 해 주세요 = please make it … → "덜 맵게 해 주세요"',
      'Romanization: deol maep-ge hae ju-se-yo · 덜 = less · 맵다 = to be spicy · 더 = more · 짜다 = salty · -게 해 주세요 = please make it… → "Please make it less spicy"',
      '덜＝少なめに・맵다＝辛い・더＝もっと・짜다＝しょっぱい →「辛さを控えめにしてください」',
      '덜＝少一些 · 맵다＝辣 · 더＝更 · 짜다＝咸 → “请做得不那么辣”',
      '덜 = bớt · 맵다 = cay · 더 = hơn · 짜다 = mặn → “Làm ơn nấu bớt cay hơn”',
      '덜 = lebih sedikit · 맵다 = pedas · 더 = lebih · 짜다 = asin → “Tolong buat lebih tidak pedas”',
      '덜 = menos · 맵다 = picante · 더 = más · 짜다 = salado → “Hágalo menos picante, por favor”'
    ),
  },
  {
    id: 'rest-C2', n: 8, zone: 'C', qi: 2, game: 'listen',
    ko: '면은 곱빼기로 주세요',
    say: '면은 곱빼기로 주세요',
    meaning: R('면은 곱빼기로 주세요', 'Please give me an extra-large portion of noodles', '麺は大盛りにしてください', '面条请给我加量', 'Cho tôi phần mì gấp đôi nhé', 'Tolong mie-nya porsi dobel', 'Deme la porción de fideos doble, por favor'),
    options: [
      { ko: '면은 곱빼기로 주세요', tr: R('면은 곱빼기로 주세요 — extra-large noodles', 'extra-large portion of noodles', '면은 곱빼기로 주세요（麺は大盛り）', '면은 곱빼기로 주세요（面条加量）', '면은 곱빼기로 주세요 (mì gấp đôi)', '면은 곱빼기로 주세요 (mie porsi dobel)', '면은 곱빼기로 주세요 (fideos dobles)'), correct: true },
      { ko: '면을 빼 주세요', tr: R('면을 빼 주세요 — without noodles', 'without noodles', '면을 빼 주세요（麺なしで）', '면을 빼 주세요（不要面）', '면을 빼 주세요 (không lấy mì)', '면을 빼 주세요 (tanpa mie)', '면을 빼 주세요 (sin fideos)') },
      { ko: '국물은 따로 주세요', tr: R('국물은 따로 주세요 — broth on the side', 'broth on the side', '국물은 따로 주세요（スープは別に）', '국물은 따로 주세요（汤分开装）', '국물은 따로 주세요 (nước dùng để riêng)', '국물은 따로 주세요 (kuah terpisah)', '국물은 따로 주세요 (caldo aparte)') },
    ],
    hint: R(
      '면 = noodles · 곱빼기 = double portion · 빼다 = to leave out → "면은 곱빼기로 주세요"',
      'Romanization: myeon-eun gop-ppae-gi-ro ju-se-yo · 면 = noodles · 곱빼기 = double/extra-large portion · 빼다 = to take out · 따로 = separately → "Please give me an extra-large portion of noodles"',
      '면＝麺・곱빼기＝大盛り・빼다＝抜く・따로＝別に →「麺は大盛りにしてください」',
      '면＝面条 · 곱빼기＝双份、加量 · 빼다＝去掉 · 따로＝分开 → “面条请给我加量”',
      '면 = mì · 곱빼기 = gấp đôi · 빼다 = bỏ ra · 따로 = riêng → “Cho tôi phần mì gấp đôi nhé”',
      '면 = mie · 곱빼기 = porsi dobel · 빼다 = tanpa · 따로 = terpisah → “Tolong mie-nya porsi dobel”',
      '면 = fideos · 곱빼기 = porción doble · 빼다 = quitar · 따로 = aparte → “Deme la porción de fideos doble, por favor”'
    ),
  },
  {
    id: 'rest-C3', n: 9, zone: 'C', qi: 3, game: 'blank',
    show: '국물은 밥에 말지 말고 [ ___ ] 주세요',
    note: R('상황: 국물을 다른 그릇에 따로 받고 싶어요', 'Situation: You want the broth in a separate bowl', '状況：スープを別の器に分けてもらいたい', '情况：想把汤单独装到另一个碗里', 'Tình huống: Bạn muốn nước dùng để riêng trong một bát khác', 'Situasi: Kamu mau kuahnya dipisah di mangkuk lain', 'Situación: Quieres el caldo en un cuenco aparte'),
    ko: '국물은 밥에 말지 말고 따로 주세요',
    say: '국물은 밥에 말지 말고 따로 주세요',
    meaning: R('국물은 밥에 말지 말고 따로 주세요', 'Please give me the broth separately, not mixed with the rice', 'スープはご飯に混ぜずに、別にしてください', '汤请不要和饭拌在一起，单独给我', 'Xin đừng trộn nước dùng vào cơm, cho tôi để riêng nhé', 'Tolong jangan dicampur dengan nasi, kuahnya dipisah saja', 'No mezcle el caldo con el arroz; démelo aparte, por favor'),
    options: [
      { ko: '따로', tr: R('따로 — 다른 그릇에 분리해서', 'separately / on the side', '따로（別々に・別にして）', '따로（单独、另外）', '따로 (riêng ra)', '따로 (terpisah)', '따로 (aparte, por separado)'), correct: true },
      { ko: '같이', tr: R('같이 — 함께, 한 그릇에', 'together / in the same bowl', '같이（一緒に）', '같이（一起、同一个碗里）', '같이 (cùng nhau)', '같이 (bersama)', '같이 (juntos, en el mismo cuenco)') },
      { ko: '함께', tr: R('함께 — 같이, 한데 모아서', 'together / along with', '함께（一緒に）', '함께（一起、共同）', '함께 (cùng với nhau)', '함께 (bersama-sama)', '함께 (juntos)') },
    ],
    hint: R(
      '밥에 말다 = mix into rice · -지 말고 = do not mix, instead… · 따로 = separately (↔ 같이·함께 = together) → "국물은 밥에 말지 말고 따로 주세요"',
      'Romanization: guk-mul-eun bap-e mal-ji mal-go tta-ro ju-se-yo · 국물 = broth · 밥에 말다 = to mix into rice · -지 말고 = do not … but · 따로 = separately (↔ 같이/함께 = together) → "Please give me the broth separately, not mixed with the rice"',
      '국물＝スープ・밥에 말다＝ご飯に混ぜる・-지 말고＝〜せずに・따로＝別に（↔ 같이／함께＝一緒に）→「スープはご飯に混ぜずに、別にしてください」',
      '국물＝汤 · 밥에 말다＝拌进饭里 · -지 말고＝不要…而是 · 따로＝单独（↔ 같이／함께＝一起）→ “汤请不要和饭拌在一起，单独给我”',
      '국물 = nước dùng · 밥에 말다 = trộn vào cơm · -지 말고 = đừng… mà · 따로 = riêng (↔ 같이/함께 = cùng nhau) → “Xin đừng trộn nước dùng vào cơm, cho tôi để riêng nhé”',
      '국물 = kuah · 밥에 말다 = dicampur ke nasi · -지 말고 = jangan… melainkan · 따로 = terpisah (↔ 같이/함께 = bersama) → “Tolong jangan dicampur dengan nasi, kuahnya dipisah saja”',
      '국물 = caldo · 밥에 말다 = mezclar con el arroz · -지 말고 = en vez de… · 따로 = aparte (↔ 같이/함께 = juntos) → “No mezcle el caldo con el arroz; démelo aparte, por favor”'
    ),
  },

  // ===== 구역 D · 식사 · 리필 (문 4) — 문제 10~12 =====
  {
    id: 'rest-D1', n: 10, zone: 'D', qi: 1, game: 'order',
    ko: '물이랑 반찬 좀 더 주세요',
    say: '물이랑 반찬 좀 더 주세요',
    tiles: ['물이랑', '반찬', '좀', '더', '주세요'],
    meaning: R('물이랑 반찬 좀 더 주세요', 'More water and side dishes, please', '水とおかずをもう少しください', '请再给我一些水和配菜', 'Cho tôi thêm nước và vài món phụ nhé', 'Tolong tambah air dan lauknya sedikit', 'Más agua y acompañamientos, por favor'),
    hint: R(
      '물 = water · 이랑 = and · 반찬 = side dishes · 좀 더 = a bit more → "물이랑 반찬 좀 더 주세요"',
      'Romanization: mul-i-rang ban-chan jom deo ju-se-yo · 물 = water · 이랑 = and · 반찬 = side dishes · 좀 더 = a little more → "More water and side dishes, please"',
      '물＝水・반찬＝おかず・좀 더＝もう少し →「水とおかずをもう少しください」',
      '물＝水 · 반찬＝配菜 · 좀 더＝再一点 → “请再给我一些水和配菜”',
      '물 = nước · 반찬 = món phụ · 좀 더 = thêm một chút → “Cho tôi thêm nước và vài món phụ nhé”',
      '물 = air · 반찬 = lauk · 좀 더 = sedikit lagi → “Tolong tambah air dan lauknya sedikit”',
      '물 = agua · 반찬 = acompañamientos · 좀 더 = un poco más → “Más agua y acompañamientos, por favor”'
    ),
  },
  {
    id: 'rest-D2', n: 11, zone: 'D', qi: 2, game: 'type',
    ko: '밥 한 공기 더 주세요',
    say: '밥 한 공기 더 주세요',
    meaning: R('밥 한 공기 더 주세요', 'Please give me one more bowl of rice', 'ご飯をもう1杯ください', '请再来一碗饭', 'Cho tôi thêm một bát cơm nữa', 'Tolong tambah satu mangkuk nasi lagi', 'Deme otro cuenco de arroz, por favor'),
    accept: ['밥 한 공기 더 주세요'],
    chips: ['밥', '한', '공', '기', '더', '주', '세', '요'],
    hint: R(
      '밥 = rice · 한 공기 = one bowl · 더 = more → "밥 한 공기 더 주세요"',
      'Romanization: bap han gong-gi deo ju-se-yo · 밥 = rice · 한 공기 = one bowl · 더 = more · 주세요 = please → "Please give me one more bowl of rice"',
      '밥＝ご飯・한 공기＝1杯・더＝もっと →「ご飯をもう1杯ください」',
      '밥＝饭 · 한 공기＝一碗 · 더＝再 → “请再来一碗饭”',
      '밥 = cơm · 한 공기 = một bát · 더 = thêm → “Cho tôi thêm một bát cơm nữa”',
      '밥 = nasi · 한 공기 = satu mangkuk · 더 = lagi → “Tolong tambah satu mangkuk nasi lagi”',
      '밥 = arroz · 한 공기 = un cuenco · 더 = más → “Deme otro cuenco de arroz, por favor”'
    ),
    hint2: R(
      '정답은 "밥 한 공기 더 주세요" — 밥을 다 먹고 한 그릇 더 부탁할 때 쓰는 말이에요',
      'The answer is "bap han gong-gi deo ju-se-yo" — what you say when you want one more bowl of rice',
      '正解は「밥 한 공기 더 주세요」— ご飯を食べ終えて、もう一杯お願いするときの言葉',
      '答案是“밥 한 공기 더 주세요”——吃完饭后想再要一碗时说的话',
      'Đáp án là “밥 한 공기 더 주세요” — câu bạn nói khi muốn thêm một bát cơm nữa',
      'Jawabannya “밥 한 공기 더 주세요” — untuk meminta satu mangkuk nasi lagi',
      'La respuesta es “밥 한 공기 더 주세요” — para pedir otro cuenco de arroz'
    ),
  },
  {
    id: 'rest-D3', n: 12, zone: 'D', qi: 3, game: 'meaning',
    ko: '여기 리필 되나요?',
    say: '여기 리필 되나요?',
    meaning: R('여기 리필 되나요?', 'Can I get a refill here?', 'ここはおかわり自由ですか？', '这里可以续加吗？', 'Ở đây có được thêm (refill) không?', 'Di sini bisa isi ulang?', '¿Se puede rellenar aquí?'),
    options: [
      { tr: R('여기 리필 되나요?', 'Can I get a refill here?', 'ここはおかわり自由ですか？', '这里可以续加吗？', 'Ở đây có được thêm (refill) không?', 'Di sini bisa isi ulang?', '¿Se puede rellenar aquí?'), correct: true },
      { tr: R('여기 예약 되나요?', 'Can I make a reservation here?', 'ここは予約できますか？', '这里可以预约吗？', 'Ở đây có đặt bàn được không?', 'Di sini bisa reservasi?', '¿Se puede reservar aquí?') },
      { tr: R('여기 주차 되나요?', 'Is there parking here?', 'ここは駐車できますか？', '这里可以停车吗？', 'Ở đây có chỗ đậu xe không?', 'Di sini bisa parkir?', '¿Se puede estacionar aquí?') },
    ],
    hint: R(
      '리필 = refill · 되나요? = is it possible? · 예약 = reservation · 주차 = parking → "여기 리필 되나요?"',
      'Romanization: yeo-gi ri-pil doe-na-yo? · 여기 = here · 리필 = refill · 되나요? = is it possible? · 예약 = reservation · 주차 = parking → "Can I get a refill here?"',
      '여기＝ここ・리필＝おかわり・되나요?＝できますか →「ここはおかわり自由ですか？」',
      '여기＝这里 · 리필＝续加 · 되나요?＝可以吗 → “这里可以续加吗？”',
      '여기 = ở đây · 리필 = thêm (refill) · 되나요? = có được không? → “Ở đây có được thêm (refill) không?”',
      '여기 = di sini · 리필 = isi ulang · 되나요? = bisa? → “Di sini bisa isi ulang?”',
      '여기 = aquí · 리필 = rellenar · 되나요? = ¿se puede? → “¿Se puede rellenar aquí?”'
    ),
  },

  // ===== 구역 E · 계산 · 포장 (문 5 · EXIT) — 문제 13~15 =====
  {
    id: 'rest-E1', n: 13, zone: 'E', qi: 1, game: 'order',
    ko: '남은 음식 포장해 주세요',
    say: '남은 음식 포장해 주세요',
    tiles: ['남은', '음식', '포장해', '주세요'],
    meaning: R('남은 음식 포장해 주세요', 'Please pack up the leftovers for takeout', '残った料理を持ち帰り用に包んでください', '请把剩下的菜打包', 'Hãy đóng gói phần thức ăn còn lại giúp tôi', 'Tolong bungkus sisa makanannya', 'Empáqueme lo que sobró para llevar, por favor'),
    hint: R(
      '남은 = leftover · 음식 = food · 포장하다 = to pack up / take out → "남은 음식 포장해 주세요"',
      'Romanization: nam-eun eum-sik po-jang-hae ju-se-yo · 남은 = leftover · 음식 = food · 포장하다 = to pack up (takeout) → "Please pack up the leftovers for takeout"',
      '남은＝残った・음식＝食べ物・포장하다＝持ち帰り用に包む →「残った料理を持ち帰り用に包んでください」',
      '남은＝剩下的 · 음식＝食物 · 포장하다＝打包 → “请把剩下的菜打包”',
      '남은 = còn lại · 음식 = thức ăn · 포장하다 = đóng gói → “Hãy đóng gói phần thức ăn còn lại giúp tôi”',
      '남은 = sisa · 음식 = makanan · 포장하다 = membungkus → “Tolong bungkus sisa makanannya”',
      '남은 = lo que sobró · 음식 = comida · 포장하다 = empaquetar → “Empáqueme lo que sobró para llevar, por favor”'
    ),
  },
  {
    id: 'rest-E2', n: 14, zone: 'E', qi: 2, game: 'listen',
    ko: '따로따로 계산할게요',
    say: '따로따로 계산할게요',
    meaning: R('따로따로 계산할게요', "We'll pay separately", '別々に会計します', '我们分开结账', 'Chúng tôi sẽ thanh toán riêng từng người', 'Kami akan bayar terpisah', 'Pagaremos por separado'),
    options: [
      { ko: '따로따로 계산할게요', tr: R('따로따로 계산할게요 — pay separately', "We'll pay separately", '따로따로 계산할게요（別々に会計します）', '따로따로 계산할게요（分开结账）', '따로따로 계산할게요 (thanh toán riêng)', '따로따로 계산할게요 (bayar terpisah)', '따로따로 계산할게요 (pagar por separado)'), correct: true },
      { ko: '카드로 계산할게요', tr: R('카드로 계산할게요 — pay by card', "I'll pay by card", '카드로 계산할게요（カードで会計します）', '카드로 계산할게요（刷卡结账）', '카드로 계산할게요 (thanh toán bằng thẻ)', '카드로 계산할게요 (bayar dengan kartu)', '카드로 계산할게요 (pagar con tarjeta)') },
      { ko: '현금으로 계산할게요', tr: R('현금으로 계산할게요 — pay in cash', "I'll pay in cash", '현금으로 계산할게요（現金で会計します）', '현금으로 계산할게요（现金结账）', '현금으로 계산할게요 (thanh toán bằng tiền mặt)', '현금으로 계산할게요 (bayar tunai)', '현금으로 계산할게요 (pagar en efectivo)') },
    ],
    hint: R(
      '따로따로 = separately, each · 계산하다 = to pay · 카드 = card · 현금 = cash → "따로따로 계산할게요"',
      'Romanization: tta-ro-tta-ro gye-san-hal-ge-yo · 따로따로 = separately (each) · 계산하다 = to pay · 카드 = card · 현금 = cash → "We\'ll pay separately"',
      '따로따로＝別々に・계산하다＝会計する・카드＝カード・현금＝現金 →「別々に会計します」',
      '따로따로＝各自、分开 · 계산하다＝结账 · 카드＝卡 · 현금＝现金 → “我们分开结账”',
      '따로따로 = riêng từng người · 계산하다 = thanh toán · 카드 = thẻ · 현금 = tiền mặt → “Chúng tôi sẽ thanh toán riêng từng người”',
      '따로따로 = terpisah · 계산하다 = membayar · 카드 = kartu · 현금 = tunai → “Kami akan bayar terpisah”',
      '따로따로 = por separado · 계산하다 = pagar · 카드 = tarjeta · 현금 = efectivo → “Pagaremos por separado”'
    ),
  },
  {
    id: 'rest-E3', n: 15, zone: 'E', qi: 3, game: 'type',
    ko: '영수증 뽑아 주세요',
    say: '영수증 뽑아 주세요',
    meaning: R('영수증 뽑아 주세요', 'Please print a receipt for me', 'レシートを発行してください', '请给我打印小票', 'Hãy in hóa đơn cho tôi', 'Tolong cetak struknya', 'Imprímame el recibo, por favor'),
    accept: ['영수증 뽑아 주세요'],
    chips: ['영', '수', '증', '뽑', '아', '주', '세', '요'],
    hint: R(
      '영수증 = receipt · 뽑다 = to print/pull out → "영수증 뽑아 주세요"',
      'Romanization: yeong-su-jeung ppob-a ju-se-yo · 영수증 = receipt · 뽑다 = to print (pull out) · 주세요 = please → "Please print a receipt for me"',
      '영수증＝レシート・뽑다＝発行する →「レシートを発行してください」',
      '영수증＝小票 · 뽑다＝打印出来 → “请给我打印小票”',
      '영수증 = hóa đơn · 뽑다 = in ra → “Hãy in hóa đơn cho tôi”',
      '영수증 = struk · 뽑다 = mencetak → “Tolong cetak struknya”',
      '영수증 = recibo · 뽑다 = imprimir → “Imprímame el recibo, por favor”'
    ),
    hint2: R(
      '정답은 "영수증 뽑아 주세요" — 계산 후에 영수증을 달라고 할 때 쓰는 말이에요',
      'The answer is "yeong-su-jeung ppob-a ju-se-yo" — how you ask for a receipt after paying',
      '正解は「영수증 뽑아 주세요」— 会計のあとにレシートをもらうときの言葉',
      '答案是“영수증 뽑아 주세요”——结账后要小票时说的话',
      'Đáp án là “영수증 뽑아 주세요” — câu bạn nói khi muốn lấy hóa đơn sau khi thanh toán',
      'Jawabannya “영수증 뽑아 주세요” — untuk meminta struk setelah membayar',
      'La respuesta es “영수증 뽑아 주세요” — para pedir el recibo después de pagar'
    ),
  },
];

export const ZONE_QUESTIONS = Object.fromEntries(ZONE_IDS.map((z) => [z, QUESTIONS.filter((q) => q.zone === z)]));
export function questionsForDoor(n) { const d = doorByN(n); return d ? (ZONE_QUESTIONS[d.zone] || []) : []; }
export function quizForDoor(n) { return questionsForDoor(n)[0] || null; } // 문 n의 첫 문제(호환용)
export function questionByGlobal(n) { return QUESTIONS[n - 1] || null; }
export function questionAt(doorN, qi) { return questionsForDoor(doorN)[(qi || 1) - 1] || null; }
export function normalizeKoAnswer(s) {
  let v = String(s || '');
  try { v = v.normalize('NFKC'); } catch (_) {}
  return v.replace(/[\s?!.,~。？！]/g, '').trim();
}
export function isTypingCorrect(quiz, input) {
  const v = normalizeKoAnswer(input);
  if (!v) return false;
  return (quiz.accept || [normalizeKoAnswer(quiz.ko)]).some((a) => normalizeKoAnswer(a) === v);
}

// 점수 규칙: 첫 시도 정답 +100 · 1번 틀림 후 정답 +60 · 2번 틀림(정답 공개 후 따라 누르기) +20 · 배틀 시간 초과 0
export const SCORE_RULES = { first: 100, oneWrong: 60, revealed: 20, timeout: 0 };
export const BATTLE_SECONDS = 20;
export const SOFT_HINT_MS = 20000;

export function shuffleArr(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function fmtClock(ms) {
  const s = Math.max(0, Math.round((ms || 0) / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
