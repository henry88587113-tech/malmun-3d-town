// 말문클릭 3D 한국어 타운 — 💇 미용실 3D 미로형 방탈출 데이터 (미로 · 5개 구역 × 3문제 = 15문제 · 5종 미니게임 · 7개국어)
// · 미로: 8 × 6 칸(칸 2m = 16m × 12m) · 구역 5개(A 예약·접수 → B 커트 상담 → C 샴푸실 → D 염색·파마 → E 드라이·계산)
// · 문 5개가 구역 경계를 막고 있음: 문 1~4는 내부 경계(잠김), 문 5는 동쪽 벽 EXIT 문 · 문마다 (그 문 앞 구역의) 3문제를 풀면 문이 열림
// · 훈련 모드 ? 없음 / 배틀 모드 ?mode=battle · ?tournament=1
import { getLang } from '../core/i18n.js';

// ---------- 7개국어 (KO · EN · JA · ZH · VI · ID · ES) ----------
export const LANG_IDX = { ko: 0, en: 1, ja: 2, zh: 3, vi: 4, id: 5, es: 6 };
const R = (ko, en, ja, zh, vi, id, es) => [ko, en, ja, zh, vi, id, es];

export const SALON_I18N = {
  // 상단 · 공통
  'salon.title': R('미용실 미로 방탈출', 'Salon Maze Escape', '美容室ミステリー脱出', '美发店迷宫逃脱', 'Thoát hiểm mê cung tiệm tóc', 'Escape Labirin Salon', 'Escape del laberinto de peluquería'),
  'salon.broadcastOpen': R('📺 중계화면 열기', '📺 Open broadcast', '📺 中継画面を開く', '📺 打开直播画面', '📺 Mở màn hình truyền hình', '📺 Buka siaran', '📺 Abrir transmisión'),
  'salon.progressDoor': R('문 {n}/5', 'Door {n}/5', 'ドア {n}/5', '门 {n}/5', 'Cửa {n}/5', 'Pintu {n}/5', 'Puerta {n}/5'),
  'salon.qProgress': R('문제 {n}/15', 'Question {n}/15', '問題 {n}/15', '第 {n}/15 题', 'Câu {n}/15', 'Soal {n}/15', 'Pregunta {n}/15'),
  'salon.zoneQ': R('구역 {z}/5 · 문제 {q}/3', 'Zone {z}/5 · Question {q}/3', 'エリア {z}/5・問題 {q}/3', '区域 {z}/5 · 第 {q}/3 题', 'Khu {z}/5 · Câu {q}/3', 'Area {z}/5 · Soal {q}/3', 'Zona {z}/5 · Pregunta {q}/3'),
  'salon.battle': R('⚔️ 배틀 모드 · 문제당 20초', '⚔️ Battle mode · 20s per question', '⚔️ バトルモード・問題ごと20秒', '⚔️ 对战模式 · 每题20秒', '⚔️ Chế độ đấu · 20 giây mỗi câu', '⚔️ Mode duel · 20 dtk per soal', '⚔️ Modo batalla · 20 s por pregunta'),
  'salon.solo': R('🌱 혼자 연습 모드', '🌱 Solo practice', '🌱 ひとり練習モード', '🌱 单人练习模式', '🌱 Luyện tập một mình', '🌱 Latihan sendiri', '🌱 Práctica en solitario'),
  'salon.soloShort': R('🌱 연습', '🌱 Solo', '🌱 練習', '🌱 练习', '🌱 Luyện', '🌱 Latihan', '🌱 Práctica'),
  'salon.battleShort': R('⚔️ 배틀', '⚔️ Battle', '⚔️ バトル', '⚔️ 对战', '⚔️ Đấu', '⚔️ Duel', '⚔️ Batalla'),
  'salon.distTop': R('🧭 {n}번 문({zone})까지 {dist}m', '🧭 Door {n} ({zone}) · {dist}m', '🧭 {n}番ドア（{zone}）まで {dist}m', '🧭 距{n}号门（{zone}）{dist}m', '🧭 Cửa {n} ({zone}) · {dist}m', '🧭 Pintu {n} ({zone}) · {dist}m', '🧭 Puerta {n} ({zone}) · {dist}m'),
  'salon.arrivedTop': R('🚪 {n}번 문 도착! · 구역 {z}/5 · 문제 {q}/3', '🚪 Door {n} reached! · Zone {z}/5 · Q {q}/3', '🚪 {n}番ドアに到着！・エリア {z}/5・問題 {q}/3', '🚪 到达{n}号门！· 区域 {z}/5 · 第 {q}/3 题', '🚪 Đã đến cửa {n}! · Khu {z}/5 · Câu {q}/3', '🚪 Sampai di pintu {n}! · Area {z}/5 · Soal {q}/3', '🚪 ¡Llegaste a la puerta {n}! · Zona {z}/5 · Pregunta {q}/3'),
  'salon.nextZoneExit': R('EXIT 밖', 'Outside EXIT', 'EXITの外', 'EXIT 外面', 'Ngoài EXIT', 'Luar EXIT', 'Fuera del EXIT'),
  'salon.buffAuto': R('🚶 자동 안내', '🚶 Auto-guided', '🚶 自動案内', '🚶 自动引导', '🚶 Dẫn đường tự động', '🚶 Pemandu otomatis', '🚶 Guía automática'),
  'salon.timerLeft': R('⏰ {s}초', '⏰ {s}s', '⏰ {s}秒', '⏰ {s}秒', '⏰ {s} giây', '⏰ {s} dtk', '⏰ {s} s'),
  'salon.hintOn': R('⏰ 20초 경과 · 힌트 ON', '⏰ 20s passed · hint ON', '⏰ 20秒経過・ヒントON', '⏰ 过了20秒 · 提示 ON', '⏰ Quá 20 giây · bật gợi ý', '⏰ Lewat 20 dtk · petunjuk ON', '⏰ Pasaron 20 s · pista ON'),
  'salon.timeout': R('⏰ 시간 초과! 0점 · 다음 문제로', '⏰ Time up! 0 pts · next question', '⏰ 時間切れ！0点・次の問題へ', '⏰ 超时！0分 · 下一题', '⏰ Hết giờ! 0 điểm · câu tiếp theo', '⏰ Waktu habis! 0 poin · soal berikutnya', '⏰ ¡Tiempo agotado! 0 pts · siguiente pregunta'),

  // 구역
  'zone.A': R('예약 · 접수', 'Booking & Reception', '予約・受付', '预约 · 接待', 'Đặt lịch · Tiếp đón', 'Reservasi & Resepsionis', 'Reserva y recepción'),
  'zone.B': R('커트 상담', 'Haircut Consultation', 'カット相談', '剪发咨询', 'Tư vấn cắt tóc', 'Konsultasi Potong', 'Consulta de corte'),
  'zone.C': R('샴푸실', 'Shampoo Room', 'シャンプー室', '洗头区', 'Phòng gội đầu', 'Ruang Keramas', 'Sala de lavado'),
  'zone.D': R('염색 · 파마', 'Color & Perm', 'カラー・パーマ', '染发 · 烫发', 'Nhuộm · Uốn', 'Sewarna & Keriting', 'Tinte y permanente'),
  'zone.E': R('드라이 · 계산', 'Dry & Checkout', 'ドライ・会計', '吹风 · 结账', 'Sấy · Thanh toán', 'Pengeringan & Bayar', 'Secado y pago'),

  'door.n': R('{n}번 문', 'Door {n}', '{n}番ドア', '{n}号门', 'Cửa {n}', 'Pintu {n}', 'Puerta {n}'),

  // 미니게임 종류
  'game.meaning': R('객관식 · 뜻 고르기', 'Multiple choice', '選択式・意味を選ぶ', '选择意思（选择题）', 'Trắc nghiệm · Chọn nghĩa', 'Pilihan ganda · Arti', 'Opción múltiple · Significado'),
  'game.blank': R('빈칸 채우기', 'Fill the blank', '空欄うめ', '填空', 'Điền vào chỗ trống', 'Isi rumpang', 'Completar el espacio'),
  'game.order': R('문장 나열', 'Sentence order', '文の並べ替え', '句子排序', 'Sắp xếp câu', 'Susun kalimat', 'Ordenar la frase'),
  'game.listen': R('듣기 · 말하기 선택', 'Listen & choose', '聞いて選ぶ（音声）', '听音选择', 'Nghe · Chọn cách nói', 'Dengar · Pilih', 'Escuchar · Elegir'),
  'game.type': R('타이핑', 'Typing', 'タイピング', '打字', 'Gõ chữ', 'Mengetik', 'Escribir'),

  // 이동 안내 카드
  'guide.title': R('다음 목표: {n}번 문 · {zone}', 'Next goal: Door {n} · {zone}', '次の目標：{n}番ドア・{zone}', '下一目标：{n}号门 · {zone}', 'Mục tiêu tiếp theo: Cửa {n} · {zone}', 'Tujuan berikutnya: Pintu {n} · {zone}', 'Siguiente meta: Puerta {n} · {zone}'),
  'guide.sub': R('바닥 화살표를 따라 미로를 지나가요. 문 앞에서 3문제를 풀면 문이 열려요!', 'Follow the floor arrows through the maze. Solve 3 questions at each door to open it!', '床の矢印に沿って迷路を進み、ドアの前で3問解くとドアが開きます！', '沿着地面箭头穿过迷宫，在门前答对3题就能开门！', 'Đi theo mũi tên trên sàn qua mê cung. Giải 3 câu ở mỗi cửa để mở cửa!', 'Ikuti panah di lantai melewati labirin. Jawab 3 soal di setiap pintu untuk membukanya!', 'Sigue las flechas del suelo por el laberinto. ¡Resuelve 3 preguntas en cada puerta para abrirla!'),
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
  'log.start': R('미용실 미로 입장! 1번 문에 도전', 'Entered the salon maze! Door 1 challenge', '美容室の迷路に入場！1番ドアに挑戦', '进入美发店迷宫！挑战1号门', 'Đã vào mê cung tiệm tóc! Thử thách cửa 1', 'Masuk labirin salon! Tantangan pintu 1', '¡Entraste al laberinto del salón! Reto de la puerta 1'),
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
  'done.sub': R('미용실 미로 5개 구역 · 15문제를 모두 통과했어요!', 'You cleared all 5 zones and 15 questions of the salon maze!', '美容室の迷路5エリア・15問を全部クリアしました！', '美发店迷宫5个区域 · 15题全部通过！', 'Bạn đã vượt qua cả 5 khu và 15 câu của mê cung tiệm tóc!', 'Kamu melewati semua 5 area dan 15 soal labirin salon!', '¡Superaste las 5 zonas y las 15 preguntas del laberinto del salón!'),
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
  'b.title': R('💇 미용실 미로 방탈출', '💇 Salon Maze Escape', '💇 美容室ミステリー脱出', '💇 美发店迷宫逃脱', '💇 Thoát hiểm mê cung tiệm tóc', '💇 Escape Labirin Salon', '💇 Escape del laberinto de peluquería'),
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
  'b.waitingSub': R('#/salon 에서 플레이를 시작하거나 ▶ AI 관전 데모를 눌러 보세요', 'Start playing at #/salon, or press ▶ AI demo', '#/salon でプレイを始めるか、▶ AI観戦デモを押してください', '在 #/salon 开始游戏，或点击 ▶ AI 观战演示', 'Bắt đầu chơi ở #/salon hoặc bấm ▶ Demo AI', 'Mulai bermain di #/salon atau tekan ▶ Demo AI', 'Empieza a jugar en #/salon o pulsa ▶ Demo IA'),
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
  const row = SALON_I18N[key];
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
export const ZONE_EMOJI = { A: '🛎️', B: '✂️', C: '🫧', D: '🎨', E: '💳' };
export const Q_PER_ZONE = 3;
export const Q_TOTAL = 15;
export const START_CELL = [0, 5];

// 열린 칸 경계 (문이 없는 통로) — 각 구역 안의 미로 복도 (막다른 길 · 우회로 포함)
export const OPEN_EDGES = [
  // A 입구 리셉션 (cols 0-1 × rows 0-5)
  [0, 5, 1, 5], [1, 5, 1, 4], [1, 4, 0, 4], [0, 4, 0, 3], [0, 3, 1, 3], [1, 3, 1, 2],
  [1, 2, 1, 1], [1, 2, 0, 2], [0, 2, 0, 1], [0, 1, 0, 0], [0, 1, 1, 1], [1, 1, 1, 0],
  // B 샴푸실 (cols 2-4 × rows 0-1)
  [2, 1, 3, 1], [3, 1, 4, 1], [4, 1, 4, 0], [3, 1, 3, 0], [3, 0, 4, 0], [2, 1, 2, 0],
  // C 커트 존 (cols 5-7 × rows 0-2)
  [5, 0, 6, 0], [6, 0, 7, 0], [6, 0, 6, 1], [6, 1, 5, 1], [5, 1, 5, 2], [6, 1, 7, 1],
  [7, 1, 7, 2], [7, 2, 6, 2], [6, 2, 5, 2],
  // D 드라이/스타일링 존 (cols 2-4 × rows 2-5)
  [4, 2, 3, 2], [3, 2, 2, 2], [3, 2, 3, 3], [3, 3, 2, 3], [2, 3, 2, 4], [2, 4, 2, 5],
  [2, 4, 3, 4], [3, 4, 4, 4], [3, 4, 3, 5], [3, 5, 4, 5], [4, 5, 4, 4], [4, 2, 4, 3], [4, 3, 4, 4],
  // E 계산대/EXIT (cols 5-7 × rows 3-5)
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
// 문 n의 zone = 그 문 앞에 서 있는 칸(cellA)의 구역 → 문 1은 A(예약·접수), 문 2는 B(커트 상담), … 문 5는 E(드라이·계산)의 문제 3개를 묻는다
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
// · n = 전체 문제 번호 1~15 · zone = 구역(A~E) · qi = 그 구역 안 문제 번호 1~3 · id = 'salon-A1' … 'salon-E3'
// · meaning·hint·note 등 모든 문장은 7개국어 R(ko,en,ja,zh,vi,id,es) · EN 힌트에는 로마자 발음(romanization) 포함
export const QUESTIONS = [
  // ===== 구역 A · 예약 · 접수 (문 1) — 문제 1~3 =====
  {
    id: 'salon-A1', n: 1, zone: 'A', qi: 1, game: 'meaning',
    ko: '예약 시간을 확인하고 싶어요',
    say: '예약 시간을 확인하고 싶어요',
    meaning: R('예약 시간을 확인하고 싶어요', "I'd like to check my reservation time", '予約時間を確認したいです', '我想确认一下预约时间', 'Tôi muốn kiểm tra thời gian đặt lịch', 'Saya ingin memastikan waktu reservasi saya', 'Quisiera confirmar la hora de mi reserva'),
    options: [
      { tr: R('예약 시간을 확인하고 싶어요', "I'd like to check my reservation time", '予約時間を確認したいです', '我想确认一下预约时间', 'Tôi muốn kiểm tra thời gian đặt lịch', 'Saya ingin memastikan waktu reservasi saya', 'Quisiera confirmar la hora de mi reserva'), correct: true },
      { tr: R('예약 시간을 바꾸고 싶어요', "I'd like to change my reservation time", '予約時間を変更したいです', '我想改一下预约时间', 'Tôi muốn đổi thời gian đặt lịch', 'Saya ingin mengubah waktu reservasi', 'Quisiera cambiar la hora de mi reserva') },
      { tr: R('예약을 취소하고 싶어요', "I'd like to cancel my reservation", '予約をキャンセルしたいです', '我想取消预约', 'Tôi muốn hủy đặt lịch', 'Saya ingin membatalkan reservasi', 'Quisiera cancelar mi reserva') },
    ],
    hint: R(
      '예약 = reservation · 시간 = time · 확인하다 = check · -고 싶어요 = want to → "예약 시간을 확인하고 싶어요"',
      'Romanization: ye-yak si-gan-eul hwak-in-ha-go sip-eo-yo · 예약 = reservation · 시간 = time · 확인하다 = to check · -(으)고 싶어요 = "want to" → "I\'d like to check my reservation time"',
      '예약＝予約・시간＝時間・확인하다＝確認する・-고 싶어요＝〜したい →「予約時間を確認したいです」',
      '예약＝预约 · 시간＝时间 · 확인하다＝确认 · -고 싶어요＝想要… →“我想确认一下预约时间”',
      '예약 = đặt lịch · 시간 = thời gian · 확인하다 = kiểm tra · -고 싶어요 = muốn… → “Tôi muốn kiểm tra thời gian đặt lịch”',
      '예약 = reservasi · 시간 = waktu · 확인하다 = memastikan · -고 싶어요 = ingin… → “Saya ingin memastikan waktu reservasi saya”',
      '예약 = reserva · 시간 = hora · 확인하다 = confirmar · -고 싶어요 = querer… → “Quisiera confirmar la hora de mi reserva”'
    ),
  },
  {
    id: 'salon-A2', n: 2, zone: 'A', qi: 2, game: 'blank',
    show: '자주 하는 디자이너님을 콕 집어 [ ___ ] 싶어요',
    note: R('상황: 자주 하는 디자이너님을 콕 집어서 맡기고 싶어요', 'Situation: You want a particular stylist to do your hair', '状況：いつもの担当スタイリストを指名したい', '情况：你想指定一位熟悉的发型师', 'Tình huống: Bạn muốn chỉ định một nhà tạo mẫu cụ thể', 'Situasi: Kamu ingin memilih penata rambut tertentu', 'Situación: quieres elegir a un estilista en concreto'),
    ko: '자주 하는 디자이너님을 콕 집어 지정하고 싶어요',
    say: '자주 하는 디자이너님을 콕 집어 지정하고 싶어요',
    meaning: R('자주 하는 디자이너님을 콕 집어 지정하고 싶어요', "I'd like to designate my usual stylist specifically", 'いつもの担当スタイリストを指名したいです', '我想指定常去的那位发型师', 'Tôi muốn chỉ định đúng nhà tạo mẫu quen thuộc của mình', 'Saya ingin menunjuk penata rambut langganan saya', 'Quisiera designar a mi estilista de siempre'),
    options: [
      { ko: '지정하고', tr: R('지정하고 — 콕 집어서 정해요', 'choose / designate (a specific stylist)', '지정하고（指名する）', '지정하고（指定）', '지정하고 (chỉ định)', '지정하고 (memilih/menunjuk)', '지정하고 (elegir/designar)'), correct: true },
      { ko: '바꾸고', tr: R('바꾸고 — 다른 걸로 바꿔요', 'change (to another one)', '바꾸고（変える）', '바꾸고（更换）', '바꾸고 (đổi)', '바꾸고 (mengganti)', '바꾸고 (cambiar)') },
      { ko: '취소하고', tr: R('취소하고 — 없던 걸로 해요', 'cancel', '취소하고（キャンセルする）', '취소하고（取消）', '취소하고 (hủy)', '취소하고 (membatalkan)', '취소하고 (cancelar)') },
    ],
    hint: R(
      '콕 집어 = 콕 찍어서(특정하게) · 지정하다 = 콕 집어 정하다 · 바꾸다 = 다른 걸로 · 취소하다 = 없던 걸로 → "자주 하는 디자이너님을 콕 집어 지정하고 싶어요"',
      'Romanization: ja-ju ha-neun di-ja-i-neo-nim-eul kok jip-eo ji-jeong-ha-go sip-eo-yo · 자주 하는 = the one you usually go to · 콕 집어 = picking specifically · 지정하다 = to designate · 바꾸다 = to change · 취소하다 = to cancel → "I would like to designate my usual stylist specifically"',
      '자주 하는＝いつもの・콕 집어＝ピンポイントで・지정하다＝指名する・바꾸다＝変える・취소하다＝キャンセルする →「いつもの担当スタイリストを指名したいです」',
      '자주 하는＝常去的 · 콕 집어＝特意点出 · 지정하다＝指定 · 바꾸다＝更换 · 취소하다＝取消 → “我想指定常去的那位发型师”',
      '자주 하는 = hay đến · 콕 집어 = chọn đích danh · 지정하다 = chỉ định · 바꾸다 = đổi · 취소하다 = hủy → “Tôi muốn chỉ định đúng nhà tạo mẫu quen thuộc của mình”',
      '자주 하는 = yang biasa didatangi · 콕 집어 = menunjuk dengan pasti · 지정하다 = menunjuk · 바꾸다 = mengganti · 취소하다 = membatalkan → “Saya ingin menunjuk penata rambut langganan saya”',
      '자주 하는 = el de siempre · 콕 집어 = señalando en concreto · 지정하다 = designar · 바꾸다 = cambiar · 취소하다 = cancelar → “Quisiera designar a mi estilista de siempre”'
    ),
  },
  {
    id: 'salon-A3', n: 3, zone: 'A', qi: 3, game: 'listen',
    ko: '대기 시간이 얼마나 걸려요?',
    say: '대기 시간이 얼마나 걸려요?',
    meaning: R('대기 시간이 얼마나 걸려요?', 'How long is the wait?', '待ち時間はどのくらいかかりますか？', '要等多久呢？', 'Thời gian chờ mất bao lâu?', 'Berapa lama waktu menunggunya?', '¿Cuánto tiempo hay que esperar?'),
    options: [
      { ko: '대기 시간이 얼마나 걸려요?', tr: R('대기 시간이 얼마나 걸려요? — How long is the wait?', 'How long is the wait?', '대기 시간이 얼마나 걸려요?（待ち時間はどれくらい？）', '대기 시간이 얼마나 걸려요?（要等多久？）', '대기 시간이 얼마나 걸려요? (chờ bao lâu?)', '대기 시간이 얼마나 걸려요? (berapa lama menunggu?)', '대기 시간이 얼마나 걸려요? (¿cuánto se espera?)'), correct: true },
      { ko: '주차 공간이 있나요?', tr: R('주차 공간이 있나요? — Is there parking?', 'Is there parking?', '주차 공간이 있나요?（駐車場はありますか？）', '주차 공간이 있나요?（有停车位吗？）', '주차 공간이 있나요? (có chỗ đỗ xe không?)', '주차 공간이 있나요? (ada tempat parkir?)', '주차 공간이 있나요? (¿hay estacionamiento?)') },
      { ko: '예약금을 내야 해요?', tr: R('예약금을 내야 해요? — Do I need to pay a deposit?', 'Do I need to pay a deposit?', '예약금을 내야 해요?（予約金を払いますか？）', '예약금을 내야 해요?（要付定金吗？）', '예약금을 내야 해요? (có phải đặt cọc không?)', '예약금을 내야 해요? (harus bayar uang muka?)', '예약금을 내야 해요? (¿tengo que pagar depósito?)') },
    ],
    hint: R(
      '대기 시간 = wait time · 얼마나 걸려요? = how long does it take? → "대기 시간이 얼마나 걸려요?"',
      'Romanization: dae-gi si-gan-i eol-ma-na geol-lyeo-yo? · 대기 시간 = waiting time · 얼마나 = how much · 걸리다 = to take (time) → "How long is the wait?"',
      '대기＝待ち・시간＝時間・얼마나 걸려요?＝どのくらいかかりますか →「待ち時間はどのくらいかかりますか？」',
      '대기 시간＝等待时间 · 얼마나 걸려요?＝要花多久？→“要等多久呢？”',
      '대기 시간 = thời gian chờ · 얼마나 걸려요? = mất bao lâu? → “Thời gian chờ mất bao lâu?”',
      '대기 시간 = waktu tunggu · 얼마나 걸려요? = berapa lama? → “Berapa lama waktu menunggunya?”',
      '대기 시간 = tiempo de espera · 얼마나 걸려요? = ¿cuánto tarda? → “¿Cuánto tiempo hay que esperar?”'
    ),
  },

  // ===== 구역 B · 커트 상담 (문 2) — 문제 4~6 =====
  {
    id: 'salon-B1', n: 4, zone: 'B', qi: 1, game: 'type',
    ko: '끝만 다듬어 주세요',
    say: '끝만 다듬어 주세요',
    meaning: R('끝만 다듬어 주세요', 'Please just trim the ends', '毛先だけ整えてください', '请只修一下发尾', 'Hãy chỉ tỉa gọn phần đuôi tóc thôi', 'Tolong rapikan bagian ujungnya saja', 'Solo recórteme las puntas, por favor'),
    accept: ['끝만 다듬어 주세요'],
    chips: ['끝', '만', '다', '듬', '어', '주', '세', '요'],
    hint: R(
      '끝 = ends · 다듬다 = to trim · 주세요 = please → "끝만 다듬어 주세요"',
      'Romanization: kkeut-man da-deum-eo ju-se-yo · 끝 = the ends · 만 = only · 다듬다 = to trim/neaten · 주세요 = please → "Please just trim the ends"',
      '끝＝毛先・다듬다＝整える・주세요＝ください →「毛先だけ整えてください」',
      '끝＝发尾 · 다듬다＝修整 · 주세요＝请 → “请只修一下发尾”',
      '끝 = phần đuôi · 다듬다 = tỉa gọn · 주세요 = hãy → “Hãy chỉ tỉa gọn phần đuôi tóc thôi”',
      '끝 = ujung · 다듬다 = merapikan · 주세요 = tolong → “Tolong rapikan bagian ujungnya saja”',
      '끝 = las puntas · 다듬다 = recortar/arreglar · 주세요 = por favor → “Solo recórteme las puntas, por favor”'
    ),
    hint2: R(
      '정답은 "끝만 다듬어 주세요" — 길이를 많이 줄이지 않고 끝만 정리해 달라는 말이에요',
      'The answer is "끝만 다듬어 주세요" — asking to tidy only the ends without cutting much length',
      '正解は「끝만 다듬어 주세요」— 長さは大きく変えず毛先だけ整えてほしいときの言葉',
      '答案是“끝만 다듬어 주세요”——不想剪短很多，只修一下发尾时说的话',
      'Đáp án là “끝만 다듬어 주세요” — muốn tỉa gọn phần đuôi mà không cắt ngắn nhiều',
      'Jawabannya “끝만 다듬어 주세요” — minta rapikan ujungnya saja tanpa memotong banyak',
      'La respuesta es “끝만 다듬어 주세요” — para arreglar solo las puntas sin acortar mucho'
    ),
  },
  {
    id: 'salon-B2', n: 5, zone: 'B', qi: 2, game: 'blank',
    show: '앞머리는 [ ___ ]만 잘라 주세요',
    ko: '앞머리는 조금만 잘라 주세요',
    say: '앞머리는 조금만 잘라 주세요',
    meaning: R('앞머리는 조금만 잘라 주세요', 'Please cut just a little off my bangs', '前髪は少しだけ切ってください', '刘海请只剪一点点', 'Tóc mái hãy cắt một chút thôi', 'Tolong potong poninya sedikit saja', 'Córteme el flequillo solo un poquito, por favor'),
    options: [
      { ko: '조금', tr: R('조금 — a little', 'a little', '조금（少し）', '조금（一点）', '조금 (một chút)', '조금 (sedikit)', '조금 (un poco)'), correct: true },
      { ko: '많이', tr: R('많이 — a lot', 'a lot', '많이（たくさん）', '많이（很多）', '많이 (nhiều)', '많이 (banyak)', '많이 (mucho)') },
      { ko: '전혀', tr: R('전혀 — not at all', 'not at all', '전혀（全然）', '전혀（完全不）', '전혀 (hoàn toàn không)', '전혀 (sama sekali tidak)', '전혀 (para nada)') },
    ],
    hint: R(
      '앞머리 = bangs · 조금만 = just a little · 잘라 주세요 = please cut → "앞머리는 조금만 잘라 주세요"',
      'Romanization: ap-meo-ri-neun jo-geum-man jal-la ju-se-yo · 앞머리 = bangs · 조금 = a little · 만 = only · 자르다 = to cut → "Please cut just a little off my bangs"',
      '앞머리＝前髪・조금＝少し・만＝だけ・잘라 주세요＝切ってください →「前髪は少しだけ切ってください」',
      '앞머리＝刘海 · 조금＝一点 · 만＝只 · 잘라 주세요＝请剪 → “刘海请只剪一点点”',
      '앞머리 = tóc mái · 조금 = một chút · 만 = thôi · 잘라 주세요 = hãy cắt → “Tóc mái hãy cắt một chút thôi”',
      '앞머리 = poni · 조금 = sedikit · 만 = saja · 잘라 주세요 = tolong potong → “Tolong potong poninya sedikit saja”',
      '앞머리 = flequillo · 조금 = un poco · 만 = solo · 잘라 주세요 = córteme → “Córteme el flequillo solo un poquito”'
    ),
  },
  {
    id: 'salon-B3', n: 6, zone: 'B', qi: 3, game: 'order',
    ko: '숱을 좀 쳐 주세요',
    say: '숱을 좀 쳐 주세요',
    tiles: ['숱을', '좀', '쳐', '주세요'],
    meaning: R('숱을 좀 쳐 주세요', 'Please thin out my hair a little', '毛量を少し減らしてください', '请帮我把头发打薄一点', 'Hãy tỉa mỏng tóc giúp tôi một chút', 'Tolong tipiskan rambut saya sedikit', 'Acláreme un poco el cabello, por favor'),
    hint: R(
      '숱 = 머리카락 양 · 쳐 주세요 = (가위로) 숱을 정리해 주세요 → "숱을 좀 쳐 주세요"',
      'Romanization: su-chi-reul jom chyeo ju-se-yo · 숱 = hair volume/thickness · 좀 = a little · 치다 = to thin out (hair) → "Please thin out my hair a little"',
      '숱＝髪の量・좀＝少し・쳐 주세요＝すいてください →「毛量を少し減らしてください」',
      '숱＝发量 · 좀＝一点 · 쳐 주세요＝请打薄 → “请帮我把头发打薄一点”',
      '숱 = độ dày tóc · 좀 = một chút · 쳐 주세요 = hãy tỉa mỏng → “Hãy tỉa mỏng tóc giúp tôi một chút”',
      '숱 = ketebalan rambut · 좀 = sedikit · 쳐 주세요 = tolong tipiskan → “Tolong tipiskan rambut saya sedikit”',
      '숱 = volumen del cabello · 좀 = un poco · 쳐 주세요 = acláreme → “Acláreme un poco el cabello, por favor”'
    ),
  },

  // ===== 구역 C · 샴푸실 (문 3) — 문제 7~9 =====
  {
    id: 'salon-C1', n: 7, zone: 'C', qi: 1, game: 'meaning',
    ko: '물 온도를 조금 낮춰 주세요',
    say: '물 온도를 조금 낮춰 주세요',
    meaning: R('물 온도를 조금 낮춰 주세요', 'Please lower the water temperature a little', 'お湯の温度を少し下げてください', '请把水温稍微调低一点', 'Làm ơn hạ nhiệt độ nước xuống một chút', 'Tolong turunkan suhu airnya sedikit', 'Bájenme un poco la temperatura del agua, por favor'),
    options: [
      { tr: R('물 온도를 조금 낮춰 주세요', 'Please lower the water temperature a little', 'お湯の温度を少し下げてください', '请把水温稍微调低一点', 'Làm ơn hạ nhiệt độ nước xuống một chút', 'Tolong turunkan suhu airnya sedikit', 'Bájenme un poco la temperatura del agua, por favor'), correct: true },
      { tr: R('물 온도를 조금 높여 주세요', 'Please raise the water temperature a little', 'お湯の温度を少し上げてください', '请把水温稍微调高一点', 'Làm ơn tăng nhiệt độ nước lên một chút', 'Tolong naikkan suhu airnya sedikit', 'Súbanme un poco la temperatura del agua, por favor') },
      { tr: R('샴푸를 조금만 써 주세요', 'Please use just a little shampoo', 'シャンプーを少しだけ使ってください', '请只用一点洗发水', 'Hãy dùng một chút dầu gội thôi', 'Tolong pakai sampo sedikit saja', 'Use solo un poquito de champú, por favor') },
    ],
    hint: R(
      '물 온도 = water temperature · 낮추다 = lower · 높이다 = raise → "물 온도를 조금 낮춰 주세요"',
      'Romanization: mul on-do-reul jo-geum nat-chwo ju-se-yo · 물 = water · 온도 = temperature · 낮추다 = to lower · 높이다 = to raise · 조금 = a little → \"Please lower the water temperature a little\"',
      '물＝水・온도＝温度・낮추다＝下げる・높이다＝上げる →「お湯の温度を少し下げてください」',
      '물＝水 · 온도＝温度 · 낮추다＝调低 · 높이다＝调高 →“请把水温稍微调低一点”',
      '물 = nước · 온도 = nhiệt độ · 낮추다 = hạ xuống · 높이다 = tăng lên → “Làm ơn hạ nhiệt độ nước xuống một chút”',
      '물 = air · 온도 = suhu · 낮추다 = menurunkan · 높이다 = menaikkan → “Tolong turunkan suhu airnya sedikit”',
      '물 = agua · 온도 = temperatura · 낮추다 = bajar · 높이다 = subir → “Bájenme un poco la temperatura del agua, por favor”'
    ),
  },
  {
    id: 'salon-C2', n: 8, zone: 'C', qi: 2, game: 'listen',
    ko: '두피 마사지도 해 주세요',
    say: '두피 마사지도 해 주세요',
    meaning: R('두피 마사지도 해 주세요', 'Please give me a scalp massage too', '頭皮マッサージもしてください', '也请帮我做一下头皮按摩', 'Hãy mát-xa da đầu giúp tôi nữa', 'Tolong pijat kulit kepala juga', 'Hágame también un masaje en el cuero cabelludo'),
    options: [
      { ko: '두피 마사지도 해 주세요', tr: R('두피 마사지도 해 주세요 — scalp massage', 'scalp massage', '두피 마사지도 해 주세요（頭皮マッサージも）', '두피 마사지도 해 주세요（头皮按摩也）', '두피 마사지도 해 주세요 (mát-xa da đầu)', '두피 마사지도 해 주세요 (pijat kulit kepala)', '두피 마사지도 해 주세요 (masaje del cuero cabelludo)'), correct: true },
      { ko: '어깨 마사지도 해 주세요', tr: R('어깨 마사지도 해 주세요 — shoulder massage', 'shoulder massage', '어깨 마사지도 해 주세요（肩マッサージも）', '어깨 마사지도 해 주세요（肩膀按摩也）', '어깨 마사지도 해 주세요 (mát-xa vai)', '어깨 마사지도 해 주세요 (pijat bahu)', '어깨 마사지도 해 주세요 (masaje de hombros)') },
      { ko: '목 마사지도 해 주세요', tr: R('목 마사지도 해 주세요 — neck massage', 'neck massage', '목 마사지도 해 주세요（首マッサージも）', '목 마사지도 해 주세요（脖子按摩也）', '목 마사지도 해 주세요 (mát-xa cổ)', '목 마사지도 해 주세요 (pijat leher)', '목 마사지도 해 주세요 (masaje de cuello)') },
    ],
    hint: R(
      '두피 = scalp (머리 피부) · 마사지 = massage · 도 = also/too → "두피 마사지도 해 주세요"',
      'Romanization: du-pi ma-sa-ji-do hae ju-se-yo · 두피 = scalp · 마사지 = massage · 어깨 = shoulder · 목 = neck · 도 = also/too → \"Please give me a scalp massage too\"',
      '두피＝頭皮・마사지＝マッサージ・도＝も →「頭皮マッサージもしてください」',
      '두피＝头皮 · 마사지＝按摩 · 도＝也 → “也请帮我做一下头皮按摩”',
      '두피 = da đầu · 마사지 = mát-xa · 어깨 = vai · 목 = cổ · 도 = cũng → “Hãy mát-xa da đầu giúp tôi nữa”',
      '두피 = kulit kepala · 마사지 = pijat · 어깨 = bahu · 목 = leher · 도 = juga → “Tolong pijat kulit kepala juga”',
      '두피 = cuero cabelludo · 마사지 = masaje · 어깨 = hombros · 목 = cuello · 도 = también → “Hágame también un masaje en el cuero cabelludo”'
    ),
  },
  {
    id: 'salon-C3', n: 9, zone: 'C', qi: 3, game: 'blank',
    show: '수건이 다 젖었어요. 하나 [ ___ ] 주세요',
    note: R('상황: 샴푸가 끝나고 수건이 하나 더 필요해요 (가운도 하나 받고 싶어요)', 'Situation: The shampoo is done and you need one more towel (you want a gown too)', '状況：シャンプーが終わり、タオルがもう一枚必要（ガウンも一枚ほしい）', '情况：洗完头了，还需要一条毛巾（也想再要一件浴袍）', 'Tình huống: Gội xong rồi, bạn cần thêm một cái khăn (và muốn một cái áo choàng nữa)', 'Situasi: Keramas sudah selesai dan kamu butuh satu handuk lagi (juga ingin gaun mandi)', 'Situación: terminó el lavado y necesitas una toalla más (y también una bata)'),
    ko: '수건이 다 젖었어요. 하나 더 주세요',
    say: '수건이 다 젖었어요. 하나 더 주세요',
    meaning: R('수건이 다 젖었어요. 하나 더 주세요', 'My towel is all wet. Please give me one more', 'タオルがびしょびしょです。もう一枚ください', '毛巾全湿了，请再给我一条', 'Khăn ướt hết rồi. Cho tôi thêm một cái nữa', 'Handuknya basah semua. Tolong beri satu lagi', 'La toalla está toda mojada. Deme una más, por favor'),
    options: [
      { ko: '더', tr: R('더 — one more / more', 'one more / more', '더（もっと・もう一つ）', '더（再·更）', '더 (thêm)', '더 (lagi)', '더 (más)'), correct: true },
      { ko: '덜', tr: R('덜 — less', 'less', '덜（少なめ）', '덜（少一些）', '덜 (ít hơn)', '덜 (kurang)', '덜 (menos)') },
      { ko: '안', tr: R('안 — not', 'not', '안（〜しない）', '안（不）', '안 (không)', '안 (tidak)', '안 (no)') },
    ],
    hint: R(
      '수건이 다 젖었어요 = the towel is all wet (수건이 필요해요) · 하나 더 주세요 = one more · 덜 = less · 안 = not → "수건이 다 젖었어요. 하나 더 주세요"',
      'Romanization: su-geon-i da jeot-eot-eo-yo. ha-na deo ju-se-yo · 수건 = towel · 다 젖었어요 = is all wet · 하나 = one · 더 = more · 덜 = less · 안 = not · 가운 = gown → "My towel is all wet. Please give me one more"',
      '수건＝タオル・다 젖었어요＝びしょびしょです・하나 더＝もう一つ・덜＝少なめ →「タオルがびしょびしょです。もう一枚ください」',
      '수건＝毛巾 · 다 젖었어요＝全湿了 · 하나 더＝再一条 · 덜＝少一些 → “毛巾全湿了，请再给我一条”',
      '수건 = khăn · 다 젖었어요 = ướt hết rồi · 하나 더 = thêm một cái · 덜 = ít hơn → “Khăn ướt hết rồi. Cho tôi thêm một cái nữa”',
      '수건 = handuk · 다 젖었어요 = basah semua · 하나 더 = satu lagi · 덜 = kurang → “Handuknya basah semua. Tolong beri satu lagi”',
      '수건 = toalla · 다 젖었어요 = está toda mojada · 하나 더 = una más · 덜 = menos → “La toalla está toda mojada. Deme una más, por favor”'
    ),
  },

  // ===== 구역 D · 염색 · 파마 (문 4) — 문제 10~12 =====
  {
    id: 'salon-D1', n: 10, zone: 'D', qi: 1, game: 'order',
    ko: '밝은 갈색으로 염색해 주세요',
    say: '밝은 갈색으로 염색해 주세요',
    tiles: ['밝은', '갈색으로', '염색해', '주세요'],
    meaning: R('밝은 갈색으로 염색해 주세요', 'Please dye my hair light brown', '明るい茶色に染めてください', '请帮我染成浅棕色', 'Hãy nhuộm màu nâu sáng giúp tôi', 'Tolong cat rambut saya cokelat muda', 'Tíñame el pelo de castaño claro, por favor'),
    hint: R(
      '밝은 = light/bright · 갈색 = brown · -(으)로 = to (color) · 염색하다 = dye → "밝은 갈색으로 염색해 주세요"',
      'Romanization: bal-geun gal-saek-eu-ro yeom-saek-hae ju-se-yo · 밝다 = to be bright → 밝은 = light · 갈색 = brown · -으로 = into (a color) · 염색하다 = to dye',
      '밝은＝明るい・갈색＝茶色・-으로＝〜に・염색하다＝染める →「明るい茶色に染めてください」',
      '밝은＝浅·亮 · 갈색＝棕色 · -으로＝染成… · 염색하다＝染发 → “请帮我染成浅棕色”',
      '밝은 = sáng · 갈색 = màu nâu · -으로 = thành màu · 염색하다 = nhuộm → “Hãy nhuộm màu nâu sáng giúp tôi”',
      '밝은 = terang/muda · 갈색 = cokelat · -으로 = menjadi · 염색하다 = mengecat rambut → “Tolong cat rambut saya cokelat muda”',
      '밝은 = claro · 갈색 = castaño/marrón · -으로 = de color · 염색하다 = teñir → “Tíñame el pelo de castaño claro, por favor”'
    ),
  },
  {
    id: 'salon-D2', n: 11, zone: 'D', qi: 2, game: 'type',
    ko: '컬을 크게 말아 주세요',
    say: '컬을 크게 말아 주세요',
    meaning: R('컬을 크게 말아 주세요', 'Please make the curls big and loose', 'カールは大きめに巻いてください', '请把卷度卷大一点', 'Hãy uốn lọn to và lỏng giúp tôi', 'Tolong keriting rambut saya yang besar', 'Hágame los rizos grandes y sueltos, por favor'),
    accept: ['컬을 크게 말아 주세요'],
    chips: ['컬', '을', '크', '게', '말', '아', '주', '세', '요'],
    hint: R(
      '컬 = curl · 크게 = big/large · 말다 = to roll/curl · 작게 = small → "컬을 크게 말아 주세요"',
      'Romanization: keol-eul keu-ge mal-a ju-se-yo · 컬 = curl · 크게 = big · 말다 = to roll up · 작게 = small → "Please make the curls big and loose"',
      '컬＝カール・크게＝大きく・말다＝巻く・작게＝小さく →「カールは大きめに巻いてください」',
      '컬＝卷发 · 크게＝大 · 말다＝卷 · 작게＝小 → “请把卷度卷大一点”',
      '컬 = lọn tóc · 크게 = to/lớn · 말다 = uốn/cuộn · 작게 = nhỏ → “Hãy uốn lọn to và lỏng giúp tôi”',
      '컬 = keriting · 크게 = besar · 말다 = menggulung · 작게 = kecil → “Tolong keriting rambut saya yang besar”',
      '컬 = rizo · 크게 = grande · 말다 = enrollar · 작게 = pequeño → “Hágame los rizos grandes y sueltos, por favor”'
    ),
    hint2: R(
      '정답은 "컬을 크게 말아 주세요" — 굵고 자연스러운 큰 웨이브를 원할 때 쓰는 말이에요',
      'The answer is "컬을 크게 말아 주세요" — used when you want big, loose waves',
      '正解は「컬을 크게 말아 주세요」— 大きめのゆるいウェーブにしたいときの言葉',
      '答案是“컬을 크게 말아 주세요”——想要大而自然的卷度时说的话',
      'Đáp án là “컬을 크게 말아 주세요” — khi muốn những lọn xoăn to và tự nhiên',
      'Jawabannya “컬을 크게 말아 주세요” — untuk meminta keriting besar yang longgar',
      'La respuesta es “컬을 크게 말아 주세요” — para pedir ondas grandes y sueltas'
    ),
  },
  {
    id: 'salon-D3', n: 12, zone: 'D', qi: 3, game: 'meaning',
    ko: '열처리까지 얼마나 걸려요?',
    say: '열처리까지 얼마나 걸려요?',
    meaning: R('열처리까지 얼마나 걸려요?', 'How long does the heat treatment take?', '熱処理までどのくらいかかりますか？', '热处理要等多久？', 'Đến bước xử lý nhiệt mất bao lâu?', 'Berapa lama sampai proses pemanasan?', '¿Cuánto tarda el tratamiento de calor?'),
    options: [
      { tr: R('열처리까지 얼마나 걸려요?', 'How long does the heat treatment take?', '熱処理までどのくらいかかりますか？', '热处理要等多久？', 'Đến bước xử lý nhiệt mất bao lâu?', 'Berapa lama sampai proses pemanasan?', '¿Cuánto tarda el tratamiento de calor?'), correct: true },
      { tr: R('열처리 비용이 얼마예요?', 'How much does the heat treatment cost?', '熱処理の費用はいくらですか？', '热处理多少钱？', 'Chi phí xử lý nhiệt là bao nhiêu?', 'Berapa biaya proses pemanasannya?', '¿Cuánto cuesta el tratamiento de calor?') },
      { tr: R('열처리는 언제 오면 돼요?', 'When should I come for the heat treatment?', '熱処理はいつ来ればいいですか？', '热处理什么时候来？', 'Khi nào tôi cần đến xử lý nhiệt?', 'Kapan saya harus datang untuk pemanasan?', '¿Cuándo tengo que venir para el tratamiento de calor?') },
    ],
    hint: R(
      '열처리 = heat treatment · 얼마나 걸려요? = how long does it take? · 비용이 얼마예요? = how much? → "열처리까지 얼마나 걸려요?"',
      'Romanization: yeol-cheo-ri-kka-ji eol-ma-na geol-lyeo-yo? · 열 = heat · 처리 = treatment/process · 까지 = until · 비용 = cost · 언제 = when → "How long does the heat treatment take?"',
      '열＝熱・처리＝処理・까지＝〜まで・얼마나 걸려요?＝どのくらいかかる？ →「熱処理までどのくらいかかりますか？」',
      '열＝热 · 처리＝处理 · 까지＝到…为止 · 얼마나 걸려요?＝要多久？→“热处理要等多久？”',
      '열처리 = xử lý nhiệt · 얼마나 걸려요? = mất bao lâu? · 비용 = chi phí · 언제 = khi nào → “Đến bước xử lý nhiệt mất bao lâu?”',
      '열처리 = proses pemanasan · 얼마나 걸려요? = berapa lama? · 비용 = biaya · 언제 = kapan → “Berapa lama sampai proses pemanasan?”',
      '열처리 = tratamiento de calor · 얼마나 걸려요? = ¿cuánto tarda? · 비용 = coste · 언제 = cuándo → “¿Cuánto tarda el tratamiento de calor?”'
    ),
  },

  // ===== 구역 E · 드라이 · 계산 (문 5 · EXIT) — 문제 13~15 =====
  {
    id: 'salon-E1', n: 13, zone: 'E', qi: 1, game: 'order',
    ko: '머리를 안쪽으로 말아 주세요',
    say: '머리를 안쪽으로 말아 주세요',
    tiles: ['머리를', '안쪽으로', '말아', '주세요'],
    meaning: R('머리를 안쪽으로 말아 주세요', 'Please blow-dry it inward', '髪を内側に巻いてください', '请把头发往里卷着吹', 'Hãy sấy tóc cụp vào trong giúp tôi', 'Tolong keringkan rambutnya melengkung ke dalam', 'Séquenme el pelo hacia adentro, por favor'),
    hint: R(
      '머리 = hair · 안쪽 = inside · -(으)로 = toward · 말다 = to roll → "머리를 안쪽으로 말아 주세요"',
      'Romanization: meo-ri-reul an-jjok-eu-ro mal-a ju-se-yo · 머리 = hair · 안쪽 = the inside · -으로 = toward · 말다 = to roll/curl · 바깥쪽 = outside → "Please blow-dry it inward"',
      '머리＝髪・안쪽＝内側・-으로＝〜へ・말다＝巻く →「髪を内側に巻いてください」',
      '머리＝头发 · 안쪽＝里面 · -으로＝向… · 말다＝卷 → “请把头发往里卷着吹”',
      '머리 = tóc · 안쪽 = phía trong · -으로 = về phía · 말다 = cuộn → “Hãy sấy tóc cụp vào trong giúp tôi”',
      '머리 = rambut · 안쪽 = bagian dalam · -으로 = ke arah · 말다 = menggulung → “Tolong keringkan rambutnya melengkung ke dalam”',
      '머리 = pelo · 안쪽 = hacia dentro · -으로 = hacia · 말다 = rizar/enrollar → “Séquenme el pelo hacia adentro, por favor”'
    ),
  },
  {
    id: 'salon-E2', n: 14, zone: 'E', qi: 2, game: 'listen',
    ko: '에센스를 조금만 발라 주세요',
    say: '에센스를 조금만 발라 주세요',
    meaning: R('에센스를 조금만 발라 주세요', 'Please apply just a little hair essence', 'エッセンスは少しだけつけてください', '请只抹一点点护发精华', 'Hãy thoa một chút tinh chất dưỡng tóc thôi', 'Tolong oleskan essence rambutnya sedikit saja', 'Aplíquenme solo un poquito de esencia, por favor'),
    options: [
      { ko: '에센스를 조금만 발라 주세요', tr: R('에센스를 조금만 발라 주세요 — a little essence', 'a little essence', '에센스를 조금만 발라 주세요（エッセンスを少しだけ）', '에센스를 조금만 발라 주세요（只抹一点精华）', '에센스를 조금만 발라 주세요 (một chút tinh chất)', '에센스를 조금만 발라 주세요 (sedikit essence)', '에센스를 조금만 발라 주세요 (un poquito de esencia)'), correct: true },
      { ko: '에센스를 많이 발라 주세요', tr: R('에센스를 많이 발라 주세요 — a lot of essence', 'a lot of essence', '에센스를 많이 발라 주세요（エッセンスをたくさん）', '에센스를 많이 발라 주세요（抹很多精华）', '에센스를 많이 발라 주세요 (nhiều tinh chất)', '에센스를 많이 발라 주세요 (banyak essence)', '에센스를 많이 발라 주세요 (mucha esencia)') },
      { ko: '헤어 스프레이를 조금만 뿌려 주세요', tr: R('헤어 스프레이를 조금만 뿌려 주세요 — a little hairspray', 'a little hairspray', '헤어 스프레이를 조금만 뿌려 주세요（スプレーを少しだけ）', '헤어 스프레이를 조금만 뿌려 주세요（只喷一点发胶）', '헤어 스프레이를 조금만 뿌려 주세요 (một chút xịt tóc)', '헤어 스프레이를 조금만 뿌려 주세요 (sedikit hairspray)', '헤어 스프레이를 조금만 뿌려 주세요 (un poquito de laca)') },
    ],
    hint: R(
      '에센스 = hair essence · 바르다 = to apply · 조금만 = just a little · 뿌리다 = to spray → "에센스를 조금만 발라 주세요"',
      'Romanization: e-sen-seu-reul jo-geum-man bal-la ju-se-yo · 에센스 = (hair) essence · 바르다 = to apply (cream/oil) · 뿌리다 = to spray · 헤어 스프레이 = hairspray (hold) → \"Please apply just a little hair essence\"',
      '에센스＝ヘアエッセンス・바르다＝塗る・조금만＝少しだけ・뿌리다＝スプレーする →「エッセンスは少しだけつけてください」',
      '에센스＝护发精华 · 바르다＝涂抹 · 조금만＝只一点点 · 뿌리다＝喷 → “请只抹一点点护发精华”',
      '에센스 = tinh chất dưỡng tóc · 바르다 = thoa · 조금만 = chỉ một chút · 뿌리다 = xịt → “Hãy thoa một chút tinh chất dưỡng tóc thôi”',
      '에센스 = essence rambut · 바르다 = mengoleskan · 조금만 = sedikit saja · 뿌리다 = menyemprot → “Tolong oleskan essence rambutnya sedikit saja”',
      '에센스 = esencia capilar · 바르다 = aplicar · 조금만 = solo un poquito · 뿌리다 = rociar → “Aplíquenme solo un poquito de esencia, por favor”'
    ),
  },
  {
    id: 'salon-E3', n: 15, zone: 'E', qi: 3, game: 'type',
    ko: '포인트 적립해 주세요',
    say: '포인트 적립해 주세요',
    meaning: R('포인트 적립해 주세요', 'Please save my reward points', 'ポイントを貯めてください', '请帮我积分', 'Hãy tích điểm cho tôi', 'Tolong tambahkan poin saya', 'Acumúlenme los puntos, por favor'),
    accept: ['포인트 적립해 주세요'],
    chips: ['포', '인', '트', '적', '립', '해', '주', '세', '요'],
    hint: R(
      '포인트 = points · 적립하다 = to save/accumulate · 카드로 결제할게요 = pay by card · 영수증 주세요 = receipt → "포인트 적립해 주세요"',
      'Romanization: po-in-teu jeok-rip-hae ju-se-yo · 포인트 = (reward) points · 적립하다 = to accumulate/save · 결제하다 = to pay · 영수증 = receipt → "Please save my reward points"',
      '포인트＝ポイント・적립하다＝貯める・결제하다＝決済する・영수증＝レシート →「ポイントを貯めてください」',
      '포인트＝积分 · 적립하다＝累积 · 결제하다＝结账 · 영수증＝收据 → “请帮我积分”',
      '포인트 = điểm thưởng · 적립하다 = tích lũy · 결제하다 = thanh toán · 영수증 = hóa đơn → “Hãy tích điểm cho tôi”',
      '포인트 = poin · 적립하다 = mengumpulkan · 결제하다 = membayar · 영수증 = struk → “Tolong tambahkan poin saya”',
      '포인트 = puntos · 적립하다 = acumular · 결제하다 = pagar · 영수증 = recibo → “Acumúlenme los puntos, por favor”'
    ),
    hint2: R(
      '정답은 "포인트 적립해 주세요" — 계산할 때 포인트를 쌓아 달라고 할 때 쓰는 말이에요',
      'The answer is "포인트 적립해 주세요" — ask to save your reward points at checkout',
      '正解は「포인트 적립해 주세요」— 会計のときポイントを貯めてほしいときの言葉',
      '答案是“포인트 적립해 주세요”——结账时请对方帮忙积分说的话',
      'Đáp án là “포인트 적립해 주세요” — nói khi thanh toán để được tích điểm',
      'Jawabannya “포인트 적립해 주세요” — untuk meminta poin saat membayar',
      'La respuesta es “포인트 적립해 주세요” — para pedir que acumulen tus puntos al pagar'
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
