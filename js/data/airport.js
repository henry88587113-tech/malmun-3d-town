// 말문클릭 3D 한국어 타운 — ✈️ 인천공항 3D 미로형 방탈출 데이터 (미로 · 5개 구역 × 3문제 = 15문제 · 5종 미니게임 · 7개국어)
// · 미로: 8 × 6 칸(칸 2m = 16m × 12m) · 구역 5개(A 체크인·수하물 위탁 → B 보안 검색대 → C 출국심사·면세점 → D 탑승구·게이트 안내 → E 기내·입국/수하물 찾기)
// · 문 5개가 구역 경계를 막고 있음: 문 1~4는 내부 경계(잠김), 문 5는 동쪽 벽 도착 출구(EXIT) 문 · 문마다 (그 문 앞 구역의) 3문제를 풀면 문이 열림
// · 훈련 모드 ? 없음 / 배틀 모드 ?mode=battle · ?tournament=1
import { getLang } from '../core/i18n.js';

// ---------- 7개국어 (KO · EN · JA · ZH · VI · ID · ES) ----------
export const LANG_IDX = { ko: 0, en: 1, ja: 2, zh: 3, vi: 4, id: 5, es: 6 };
const R = (ko, en, ja, zh, vi, id, es) => [ko, en, ja, zh, vi, id, es];

export const AIRPORT_I18N = {
  // 상단 · 공통
  'air.title': R('인천공항 3D 탈출', 'Incheon Airport 3D Escape', '仁川空港3D脱出', '仁川机场 3D 逃脱', 'Thoát hiểm Sân bay Incheon 3D', 'Escape Bandara Incheon 3D', 'Escape 3D del Aeropuerto de Incheon'),
  'air.broadcastOpen': R('📺 중계화면 열기', '📺 Open broadcast', '📺 中継画面を開く', '📺 打开直播画面', '📺 Mở màn hình truyền hình', '📺 Buka siaran', '📺 Abrir transmisión'),
  'air.progressDoor': R('문 {n}/5', 'Door {n}/5', 'ドア {n}/5', '门 {n}/5', 'Cửa {n}/5', 'Pintu {n}/5', 'Puerta {n}/5'),
  'air.qProgress': R('문제 {n}/15', 'Question {n}/15', '問題 {n}/15', '第 {n}/15 题', 'Câu {n}/15', 'Soal {n}/15', 'Pregunta {n}/15'),
  'air.zoneQ': R('구역 {z}/5 · 문제 {q}/3', 'Zone {z}/5 · Question {q}/3', 'エリア {z}/5・問題 {q}/3', '区域 {z}/5 · 第 {q}/3 题', 'Khu {z}/5 · Câu {q}/3', 'Area {z}/5 · Soal {q}/3', 'Zona {z}/5 · Pregunta {q}/3'),
  'air.battle': R('⚔️ 배틀 모드 · 문제당 20초', '⚔️ Battle mode · 20s per question', '⚔️ バトルモード・問題ごと20秒', '⚔️ 对战模式 · 每题20秒', '⚔️ Chế độ đấu · 20 giây mỗi câu', '⚔️ Mode duel · 20 dtk per soal', '⚔️ Modo batalla · 20 s por pregunta'),
  'air.solo': R('🌱 혼자 연습 모드', '🌱 Solo practice', '🌱 ひとり練習モード', '🌱 单人练习模式', '🌱 Luyện tập một mình', '🌱 Latihan sendiri', '🌱 Práctica en solitario'),
  'air.soloShort': R('🌱 연습', '🌱 Solo', '🌱 練習', '🌱 练习', '🌱 Luyện', '🌱 Latihan', '🌱 Práctica'),
  'air.battleShort': R('⚔️ 배틀', '⚔️ Battle', '⚔️ バトル', '⚔️ 对战', '⚔️ Đấu', '⚔️ Duel', '⚔️ Batalla'),
  'air.distTop': R('🧭 {n}번 게이트({zone})까지 {dist}m', '🧭 Gate {n} ({zone}) · {dist}m', '🧭 {n}番ゲート（{zone}）まで {dist}m', '🧭 距{n}号门（{zone}）{dist}m', '🧭 Cổng {n} ({zone}) · {dist}m', '🧭 Gerbang {n} ({zone}) · {dist}m', '🧭 Puerta {n} ({zone}) · {dist}m'),
  'air.arrivedTop': R('🚪 {n}번 게이트 도착! · 구역 {z}/5 · 문제 {q}/3', '🚪 Gate {n} reached! · Zone {z}/5 · Q {q}/3', '🚪 {n}番ゲートに到着！・エリア {z}/5・問題 {q}/3', '🚪 到达{n}号门！· 区域 {z}/5 · 第 {q}/3 题', '🚪 Đã đến cổng {n}! · Khu {z}/5 · Câu {q}/3', '🚪 Sampai di gerbang {n}! · Area {z}/5 · Soal {q}/3', '🚪 ¡Llegaste a la puerta {n}! · Zona {z}/5 · Pregunta {q}/3'),
  'air.nextZoneExit': R('도착 출구 밖', 'Outside arrivals exit', '到着出口の外', '到达出口外', 'Ngoài lối ra đến', 'Luar pintu keluar kedatangan', 'Fuera de la salida de llegadas'),
  'air.buffAuto': R('🚶 자동 안내', '🚶 Auto-guided', '🚶 自動案内', '🚶 自动引导', '🚶 Dẫn đường tự động', '🚶 Pemandu otomatis', '🚶 Guía automática'),
  'air.timerLeft': R('⏰ {s}초', '⏰ {s}s', '⏰ {s}秒', '⏰ {s}秒', '⏰ {s} giây', '⏰ {s} dtk', '⏰ {s} s'),
  'air.hintOn': R('⏰ 20초 경과 · 힌트 ON', '⏰ 20s passed · hint ON', '⏰ 20秒経過・ヒントON', '⏰ 过了20秒 · 提示 ON', '⏰ Quá 20 giây · bật gợi ý', '⏰ Lewat 20 dtk · petunjuk ON', '⏰ Pasaron 20 s · pista ON'),
  'air.timeout': R('⏰ 시간 초과! 0점 · 다음 문제로', '⏰ Time up! 0 pts · next question', '⏰ 時間切れ！0点・次の問題へ', '⏰ 超时！0分 · 下一题', '⏰ Hết giờ! 0 điểm · câu tiếp theo', '⏰ Waktu habis! 0 poin · soal berikutnya', '⏰ ¡Tiempo agotado! 0 pts · siguiente pregunta'),

  // 구역
  'zone.A': R('체크인 · 수하물 위탁', 'Check-in & Baggage', 'チェックイン・荷物預け', '值机 · 行李托运', 'Check-in · Gửi hành lý', 'Check-in & Bagasi', 'Facturación y equipaje'),
  'zone.B': R('보안 검색대', 'Security Check', '保安検査場', '安全检查', 'Kiểm tra an ninh', 'Pemeriksaan Keamanan', 'Control de seguridad'),
  'zone.C': R('출국심사 · 면세점', 'Immigration & Duty-Free', '出国審査・免税店', '出境审查 · 免税店', 'Xuất cảnh · Miễn thuế', 'Imigrasi & Bebas Pajak', 'Control de salida y duty-free'),
  'zone.D': R('탑승구 · 게이트 안내', 'Boarding Gate', '搭乗口・ゲート案内', '登机口 · 登机指引', 'Cổng lên máy bay', 'Gerbang Boarding', 'Puerta de embarque'),
  'zone.E': R('기내 · 입국·수하물 찾기', 'In-flight & Baggage Claim', '機内・入国・手荷物受取', '机内 · 入境·行李提取', 'Trên máy bay · Nhập cảnh & Nhận hành lý', 'Di Pesawat & Pengambilan Bagasi', 'A bordo y recogida de equipaje'),

  'door.n': R('{n}번 문', 'Door {n}', '{n}番ドア', '{n}号门', 'Cửa {n}', 'Pintu {n}', 'Puerta {n}'),

  // 미니게임 종류
  'game.meaning': R('객관식 · 뜻 고르기', 'Multiple choice', '選択式・意味を選ぶ', '选择意思（选择题）', 'Trắc nghiệm · Chọn nghĩa', 'Pilihan ganda · Arti', 'Opción múltiple · Significado'),
  'game.blank': R('빈칸 채우기', 'Fill the blank', '空欄うめ', '填空', 'Điền vào chỗ trống', 'Isi rumpang', 'Completar el espacio'),
  'game.order': R('문장 나열', 'Sentence order', '文の並べ替え', '句子排序', 'Sắp xếp câu', 'Susun kalimat', 'Ordenar la frase'),
  'game.listen': R('듣기 · 말하기 선택', 'Listen & choose', '聞いて選ぶ（音声）', '听音选择', 'Nghe · Chọn cách nói', 'Dengar · Pilih', 'Escuchar · Elegir'),
  'game.type': R('타이핑', 'Typing', 'タイピング', '打字', 'Gõ chữ', 'Mengetik', 'Escribir'),

  // 이동 안내 카드
  'guide.title': R('다음 목표: {n}번 게이트 · {zone}', 'Next goal: Gate {n} · {zone}', '次の目標：{n}番ゲート・{zone}', '下一目标：{n}号门 · {zone}', 'Mục tiêu tiếp theo: Cổng {n} · {zone}', 'Tujuan berikutnya: Gerbang {n} · {zone}', 'Siguiente meta: Puerta {n} · {zone}'),
  'guide.sub': R('바닥 화살표를 따라 인천공항 3D 미로를 지나가요. 게이트·검색대 앞에서 3문제를 풀면 문이 열려요!', 'Follow the floor arrows through the Incheon Airport 3D maze. Solve 3 questions at each gate to open it!', '床の矢印に沿って仁川空港3D迷路を進み、ゲートの前で3問解くとドアが開きます！', '沿着地面箭头穿过仁川机场3D迷宫，在登机口/检查台前答对3题就能开门！', 'Đi theo mũi tên trên sàn qua mê cung Sân bay Incheon 3D. Giải 3 câu ở mỗi cổng để mở cửa!', 'Ikuti panah di lantai melewati labirin Bandara Incheon 3D. Jawab 3 soal di setiap gerbang untuk membukanya!', 'Sigue las flechas del suelo por el laberinto 3D del Aeropuerto de Incheon. ¡Resuelve 3 preguntas en cada puerta para abrirla!'),
  'guide.go': R('🧭 바로 안내 (걸어가기)', '🧭 Guide me (walk)', '🧭 案内する（歩く）', '🧭 带我去（走路）', '🧭 Dẫn đường (đi bộ)', '🧭 Antar saya (jalan)', '🧭 Guiarme (caminar)'),
  'guide.auto': R('🚶 자동 이동', '🚶 Auto move', '🚶 自動移動', '🚶 自动移动', '🚶 Tự động đi', '🚶 Jalan otomatis', '🚶 Avance automático'),
  'guide.autoOn': R('🚶 자동 이동 ON', '🚶 Auto move ON', '🚶 自動移動 ON', '🚶 自动移动 ON', '🚶 Tự động đi ON', '🚶 Jalan otomatis ON', '🚶 Avance automático ON'),
  'guide.autoOff': R('🚶 자동 이동 OFF', '🚶 Auto move OFF', '🚶 自動移動 OFF', '🚶 自动移动 OFF', '🚶 Tự động đi OFF', '🚶 Jalan otomatis OFF', '🚶 Avance automático OFF'),
  'guide.autoTip': R('벽을 피해 다음 게이트까지 자동으로 걸어가요 · 문제는 내가 직접 풀어요!', 'Walks to the next gate without crossing walls · you solve the quiz yourself!', '壁を避けて次のゲートまで自動で歩きます・問題は自分で解きます！', '自动绕开墙壁走到下一扇门 · 题目由你自己来答！', 'Tự đi đến cổng tiếp theo mà không xuyên tường · bạn tự giải câu đố nhé!', 'Berjalan ke gerbang berikutnya tanpa menembus dinding · kamu sendiri yang menjawab soal!', 'Camina hasta la siguiente puerta sin atravesar paredes · ¡el reto lo resuelves tú!'),
  'guide.arrivedBanner': R('🚪 게이트 앞 도착! 문제를 풀고 문을 여세요', '🚪 At the gate! Solve the quiz to open it', '🚪 ゲートの前に到着！問題を解いて開けよう', '🚪 到达门前！答题开门', '🚪 Đã đến cổng! Giải câu đố để mở', '🚪 Di depan gerbang! Jawab soal untuk membuka', '🚪 ¡En la puerta! Resuelve para abrir'),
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
  'quiz.doorOpened': R('문이 열렸어요! 다음 게이트로 가요 →', 'The door is open! On to the next gate →', 'ドアが開きました！次のゲートへ →', '门开了！去下一扇门 →', 'Cửa đã mở! Đi tới cổng tiếp theo →', 'Pintu terbuka! Lanjut ke gerbang berikutnya →', '¡Puerta abierta! Vamos a la siguiente →'),
  'quiz.answerIs': R('정답: {ans}', 'Answer: {ans}', '正解：{ans}', '正确答案：{ans}', 'Đáp án: {ans}', 'Jawaban: {ans}', 'Respuesta: {ans}'),
  'quiz.tryAgain': R('다시 골라 보세요', 'Try again', 'もう一度選ぼう', '再选一次', 'Chọn lại nhé', 'Coba pilih lagi', 'Elige otra vez'),
  'quiz.orderDone': R('문장 완성! {s}', 'Sentence complete! {s}', '文が完成！{s}', '组成句子！{s}', 'Hoàn thành câu! {s}', 'Kalimat lengkap! {s}', '¡Frase completa! {s}'),
  'quiz.doorOf': R('문 {n}/5', 'Door {n}/5', 'ドア {n}/5', '门 {n}/5', 'Cửa {n}/5', 'Pintu {n}/5', 'Puerta {n}/5'),

  // 이벤트 로그
  'log.start': R('인천공항 3D 입장! 1번 게이트에 도전', 'Entered Incheon Airport 3D! Gate 1 challenge', '仁川空港3Dに入場！1番ゲートに挑戦', '进入仁川机场3D！挑战1号门', 'Đã vào Sân bay Incheon 3D! Thử thách cổng 1', 'Masuk Bandara Incheon 3D! Tantangan gerbang 1', '¡Entraste al Aeropuerto de Incheon 3D! Reto de la puerta 1'),
  'log.arrive': R('게이트 {n} 도착 · {zone} · 문제 {q}/15 시작', 'Gate {n} reached · {zone} · starting Q {q}/15', '{n}番ゲートに到着・{zone}・問題 {q}/15 開始', '到达{n}号门 · {zone} · 第 {q}/15 题开始', 'Đến cổng {n} · {zone} · bắt đầu câu {q}/15', 'Sampai di gerbang {n} · {zone} · mulai soal {q}/15', 'Llegaste a la puerta {n} · {zone} · empieza la pregunta {q}/15'),
  'log.hint': R('문제 {n}/15 힌트 사용', 'Q {n}/15: hint used', '問題 {n}/15 ヒント使用', '第 {n}/15 题：使用提示', 'Câu {n}/15: dùng gợi ý', 'Soal {n}/15: pakai petunjuk', 'Pregunta {n}/15: pista usada'),
  'log.pass': R('문제 {n}/15 통과! +{pts}점', 'Q {n}/15 cleared! +{pts} pts', '問題 {n}/15 突破！+{pts}点', '第 {n}/15 题通过！+{pts}分', 'Qua câu {n}/15! +{pts} điểm', 'Lolos soal {n}/15! +{pts} poin', '¡Pregunta {n}/15 superada! +{pts} pts'),
  'log.review': R('문제 {n}/15 정답 공개로 통과 +{pts}점 · 🔄 나중에 복습', 'Q {n}/15 passed with answer reveal +{pts} pts · 🔄 Review later', '問題 {n}/15 正解公開で突破 +{pts}点・🔄 あとで復習', '第 {n}/15 题看答案通过 +{pts}分 · 🔄 以后复习', 'Qua câu {n}/15 nhờ xem đáp án +{pts} điểm · 🔄 Ôn lại sau', 'Lolos soal {n}/15 dengan jawaban +{pts} poin · 🔄 Tinjau nanti', 'Pregunta {n}/15 superada con respuesta +{pts} pts · 🔄 Repasar después'),
  'log.timeout': R('문제 {n}/15 시간 초과 · 0점 → 다음 문제', 'Q {n}/15 time up · 0 pts → next question', '問題 {n}/15 時間切れ・0点 → 次の問題', '第 {n}/15 题超时 · 0分 → 下一题', 'Câu {n}/15 hết giờ · 0 điểm → câu tiếp theo', 'Soal {n}/15 waktu habis · 0 poin → soal berikutnya', 'Pregunta {n}/15 tiempo agotado · 0 pts → siguiente pregunta'),
  'log.timeHint': R('문제 {n}/15 20초 경과 → 힌트 ON', 'Q {n}/15: 20s passed → hint ON', '問題 {n}/15 20秒経過 → ヒントON', '第 {n}/15 题过了20秒 → 提示 ON', 'Câu {n}/15 quá 20 giây → bật gợi ý', 'Soal {n}/15 lewat 20 dtk → petunjuk ON', 'Pregunta {n}/15: pasaron 20 s → pista ON'),
  'log.open': R('게이트 {n} 열림! 🟢', 'Gate {n} opened! 🟢', '{n}番ゲートが開きました！🟢', '{n}号门已打开！🟢', 'Cổng {n} đã mở! 🟢', 'Gerbang {n} terbuka! 🟢', '¡Puerta {n} abierta! 🟢'),
  'log.qOpen': R('구역 {z}/5 마지막 문제 통과 → 게이트 {n} 열림! 🟢', 'Zone {z}/5 final question cleared → Gate {n} opens! 🟢', 'エリア {z}/5 最後の問題突破 → {n}番ゲートが開く！🟢', '区域 {z}/5 最后一题通过 → {n}号门打开！🟢', 'Câu cuối khu {z}/5 xong → cổng {n} mở! 🟢', 'Soal terakhir area {z}/5 lolos → gerbang {n} terbuka! 🟢', '¡Última pregunta de la zona {z}/5 superada → puerta {n} abierta! 🟢'),
  'log.autoOn': R('🚶 자동 이동 ON — 다음 게이트까지 자동으로 걸어가요', '🚶 Auto move ON — walking to the next gate', '🚶 自動移動ON — 次のゲートまで自動で歩きます', '🚶 自动移动ON — 自动走到下一扇门', '🚶 Tự động đi ON — tự đi đến cổng tiếp theo', '🚶 Jalan otomatis ON — berjalan ke gerbang berikutnya', '🚶 Avance automático ON — camina hasta la siguiente puerta'),
  'log.autoOff': R('🚶 자동 이동 OFF', '🚶 Auto move OFF', '🚶 自動移動OFF', '🚶 自动移动OFF', '🚶 Tự động đi OFF', '🚶 Jalan otomatis OFF', '🚶 Avance automático OFF'),
  'log.autoArrive': R('자동 안내 도착 — 문제는 직접 풀어요!', 'Auto-guided arrival — you solve the quiz!', '自動案内で到着 — 問題は自分で解こう！', '自动引导到达 — 题目要自己答哦！', 'Đã tự động đến — bạn tự giải câu đố nhé!', 'Tiba dengan pemandu otomatis — jawab sendiri ya!', '¡Llegada guiada — el reto lo resuelves tú!'),
  'log.autoBadge': R('🚶 자동 안내 완주', '🚶 Auto-guided clear', '🚶 自動案内で完走', '🚶 自动引导通关', '🚶 Hoàn thành có dẫn đường', '🚶 Tuntas dengan pemandu', '🚶 Completado con guía'),
  'log.demo': R('▶ AI 관전 데모 시작', '▶ AI demo started', '▶ AI観戦デモ開始', '▶ AI观战演示开始', '▶ Bắt đầu demo AI', '▶ Demo AI dimulai', '▶ Demo de IA iniciado'),
  'log.done': R('🏆 도착 출구 탈출 성공! {score}점 · {time}', '🏆 Arrivals exit escape complete! {score} pts · {time}', '🏆 到着出口脱出成功！{score}点・{time}', '🏆 到达出口逃脱成功！{score}分 · {time}', '🏆 Thoát lối ra đến thành công! {score} điểm · {time}', '🏆 Berhasil kabur lewat pintu kedatangan! {score} poin · {time}', '¡🏆 Escape por la salida de llegadas completado! {score} pts · {time}'),

  // 완료 화면
  'done.title': R('🏆 인천공항 탈출 성공!', '🏆 Incheon Airport escape complete!', '🏆 仁川空港脱出成功！', '🏆 仁川机场逃脱成功！', '🏆 Thoát Sân bay Incheon thành công!', '🏆 Berhasil kabur dari Bandara Incheon!', '¡🏆 Escape del Aeropuerto de Incheon completado!'),
  'done.sub': R('체크인 → 보안 검색대 → 출국심사·면세점 → 탑승구 → 수하물 찾기, 5개 구역 · 15문제를 모두 통과했어요!', 'You cleared all 5 zones and 15 questions: Check-in → Security → Immigration & Duty-Free → Boarding Gate → Baggage Claim!', 'チェックイン→保安検査場→出国審査・免税店→搭乗口→手荷物受取、5エリア・15問を全部クリアしました！', '值机 → 安全检查 → 出境审查·免税店 → 登机口 → 行李提取，5个区域 · 15题全部通过！', 'Bạn đã vượt qua cả 5 khu và 15 câu: Check-in → Kiểm tra an ninh → Xuất cảnh · Miễn thuế → Cổng lên máy bay → Nhận hành lý!', 'Kamu melewati semua 5 area dan 15 soal: Check-in → Pemeriksaan Keamanan → Imigrasi · Bebas Pajak → Gerbang Boarding → Pengambilan Bagasi!', '¡Superaste las 5 zonas y las 15 preguntas: Facturación → Control de seguridad → Salida y duty-free → Puerta de embarque → Recogida de equipaje!'),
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
  'done.cert': R('🎓 말문클릭 3D 한국어 타운 · 수료 인증서', '🎓 Malmunclick 3D Korean Town · Certificate of Completion', '🎓 マルムンクリック 3D韓国語タウン・修了証', '🎓 马尔门点击 3D 韩语小镇 · 结业证书', '🎓 Thị trấn tiếng Hàn 3D Malmunclick · Chứng nhận hoàn thành', '🎓 Kota Bahasa Korea 3D Malmunclick · Sertifikat Kelulusan', '🎓 Pueblo de Coreano 3D Malmunclick · Certificado de finalización'),
  'done.speak': R('🗣️ AI 1분 대화', '🗣️ 1-min AI talk', '🗣️ AIと1分間話す', '🗣️ 和AI聊1分钟', '🗣️ Nói chuyện 1 phút với AI', '🗣️ Obrolan AI 1 menit', '🗣️ Charla de 1 min con IA'),
  'done.next': R('🏛️ 다음 미션: TOPIK 3D →', '🏛️ Next mission: TOPIK 3D →', '🏛️ 次のミッション：TOPIK 3D →', '🏛️ 下一任务：TOPIK 3D →', '🏛️ Nhiệm vụ tiếp theo: TOPIK 3D →', '🏛️ Misi berikutnya: TOPIK 3D →', '🏛️ Siguiente misión: TOPIK 3D →'),

  // 중계화면
  'b.title': R('✈️ 인천공항 3D 탈출', '✈️ Incheon Airport 3D Escape', '✈️ 仁川空港3D脱出', '✈️ 仁川机场 3D 逃脱', '✈️ Thoát hiểm Sân bay Incheon 3D', '✈️ Escape Bandara Incheon 3D', '✈️ Escape 3D del Aeropuerto de Incheon'),
  'b.live': R('LIVE', 'LIVE', 'LIVE', 'LIVE', 'LIVE', 'LIVE', 'LIVE'),
  'b.door': R('QUESTION {n}/15', 'QUESTION {n}/15', 'QUESTION {n}/15', 'QUESTION {n}/15', 'QUESTION {n}/15', 'QUESTION {n}/15', 'QUESTION {n}/15'),
  'b.doorDone': R('도착 출구 탈출!', 'ARRIVALS ESCAPED!', '到着出口脱出！', '到达出口逃脱！', 'Thoát lối ra đến!', 'Kabur lewat kedatangan!', '¡Salida de llegadas!'),
  'b.score': R('점수', 'SCORE', 'スコア', '得分', 'ĐIỂM', 'SKOR', 'PUNTOS'),
  'b.time': R('경과 시간', 'ELAPSED', '経過時間', '用时', 'THỜI GIAN', 'WAKTU', 'TIEMPO'),
  'b.progress': R('진행률', 'PROGRESS', '進行率', '进度', 'TIẾN ĐỘ', 'KEMAJUAN', 'PROGRESO'),
  'b.auto': R('🚶 자동 안내', '🚶 AUTO-GUIDED', '🚶 自動案内', '🚶 自动引导', '🚶 DẪN ĐƯỜNG TỰ ĐỘNG', '🚶 PEMANDU OTOMATIS', '🚶 GUÍA AUTOMÁTICA'),
  'b.manual': R('✋ 수동', '✋ MANUAL', '✋ 手動', '✋ 手动', '✋ THỦ CÔNG', '✋ MANUAL', '✋ MANUAL'),
  'b.events': R('📜 실시간 이벤트', '📜 LIVE EVENTS', '📜 リアルタイムイベント', '📜 实时事件', '📜 SỰ KIỆN TRỰC TIẾP', '📜 ACARA LANGSUNG', '📜 EVENTOS EN VIVO'),
  'b.waiting': R('플레이 화면을 기다리는 중…', 'Waiting for the player screen…', 'プレイ画面を待っています…', '正在等待游戏画面…', 'Đang chờ màn hình chơi…', 'Menunggu layar pemain…', 'Esperando la pantalla del jugador…'),
  'b.waitingSub': R('#/airport 에서 플레이를 시작하거나 ▶ AI 관전 데모를 눌러 보세요', 'Start playing at #/airport, or press ▶ AI demo', '#/airport でプレイを始めるか、▶ AI観戦デモを押してください', '在 #/airport 开始游戏，或点击 ▶ AI 观战演示', 'Bắt đầu chơi ở #/airport hoặc bấm ▶ Demo AI', 'Mulai bermain di #/airport atau tekan ▶ Demo AI', 'Empieza a jugar en #/airport o pulsa ▶ Demo IA'),
  'b.connected': R('🟢 실시간 연결됨', '🟢 Live connected', '🟢 リアルタイム接続中', '🟢 实时已连接', '🟢 Đã kết nối trực tiếp', '🟢 Terhubung langsung', '🟢 Conectado en vivo'),
  'b.standalone': R('⚪ 대기 중', '⚪ Standby', '⚪ 待機中', '⚪ 待机中', '⚪ Đang chờ', '⚪ Siaga', '⚪ En espera'),
  'b.demo': R('▶ AI 관전 데모', '▶ AI demo', '▶ AI観戦デモ', '▶ AI观战演示', '▶ Demo xem AI', '▶ Demo AI', '▶ Demo IA'),
  'b.demoStop': R('⏹ 데모 정지', '⏹ Stop demo', '⏹ デモ停止', '⏹ 停止演示', '⏹ Dừng demo', '⏹ Hentikan demo', '⏹ Detener demo'),
  'b.openPlayer': R('🎮 플레이 화면 열기', '🎮 Open player', '🎮 プレイ画面を開く', '🎮 打开游戏画面', '🎮 Mở màn hình chơi', '🎮 Buka layar pemain', '🎮 Abrir pantalla de juego'),
  'b.win': R('공항 탈출 성공!', 'AIRPORT ESCAPE SUCCESS!', '空港脱出成功！', '机场逃脱成功！', 'THOÁT SÂN BAY THÀNH CÔNG!', 'BERHASIL KABUR DARI BANDARA!', '¡ESCAPE DEL AEROPUERTO LOGRADO!'),
  'b.winSub': R('5개 구역 · 15문제 모두 통과 · {score}점 · {time}', 'All 5 zones · 15 questions cleared · {score} pts · {time}', '5エリア・15問すべて突破・{score}点・{time}', '5个区域 · 15题全部通过 · {score}分 · {time}', 'Cả 5 khu · 15 câu đều qua · {score} điểm · {time}', 'Semua 5 area · 15 soal lolos · {score} poin · {time}', 'Las 5 zonas · 15 preguntas superadas · {score} pts · {time}'),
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
  const row = AIRPORT_I18N[key];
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
export const ZONE_EMOJI = { A: '🧳', B: '🛂', C: '🛍️', D: '🛫', E: '🛬' };
export const Q_PER_ZONE = 3;
export const Q_TOTAL = 15;
export const START_CELL = [0, 5];

// 열린 칸 경계 (문이 없는 통로) — 각 구역 안의 미로 복도 (막다른 길 · 우회로 포함)
export const OPEN_EDGES = [
  // A 체크인·수하물 위탁 (cols 0-1 × rows 0-5)
  [0, 5, 1, 5], [1, 5, 1, 4], [1, 4, 0, 4], [0, 4, 0, 3], [0, 3, 1, 3], [1, 3, 1, 2],
  [1, 2, 1, 1], [1, 2, 0, 2], [0, 2, 0, 1], [0, 1, 0, 0], [0, 1, 1, 1], [1, 1, 1, 0],
  // B 보안 검색대 (cols 2-4 × rows 0-1)
  [2, 1, 3, 1], [3, 1, 4, 1], [4, 1, 4, 0], [3, 1, 3, 0], [3, 0, 4, 0], [2, 1, 2, 0],
  // C 출국심사·면세점 (cols 5-7 × rows 0-2)
  [5, 0, 6, 0], [6, 0, 7, 0], [6, 0, 6, 1], [6, 1, 5, 1], [5, 1, 5, 2], [6, 1, 7, 1],
  [7, 1, 7, 2], [7, 2, 6, 2], [6, 2, 5, 2],
  // D 탑승구·게이트 안내 (cols 2-4 × rows 2-5)
  [4, 2, 3, 2], [3, 2, 2, 2], [3, 2, 3, 3], [3, 3, 2, 3], [2, 3, 2, 4], [2, 4, 2, 5],
  [2, 4, 3, 4], [3, 4, 4, 4], [3, 4, 3, 5], [3, 5, 4, 5], [4, 5, 4, 4], [4, 2, 4, 3], [4, 3, 4, 4],
  // E 기내·입국/수하물 찾기 (cols 5-7 × rows 3-5)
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
// axis 'v' = x가 일정한 세로 벽(문이 z 방향으로 열림) · axis 'exit' = 동쪽 외벽 도착 출구 문
// 문 n의 zone = 그 문 앞에 서 있는 칸(cellA)의 구역 → 문 1은 A(체크인), 문 2는 B(보안 검색대), … 문 5는 E(수하물 찾기)의 문제 3개를 묻는다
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
  const OT = MAZE.OUTER_T;
  boxes.push({ x1: -8.2 - OT, x2: -7.9, z1: -6.2, z2: 6.2, kind: 'outer' });
  boxes.push({ x1: -8.2, x2: 8.2, z1: -6.2 - OT, z2: -5.9, kind: 'outer' });
  boxes.push({ x1: -8.2, x2: 8.2, z1: 5.9, z2: 6.2 + OT, kind: 'outer' });
  boxes.push({ x1: 7.9, x2: 8.2 + OT, z1: -6.2, z2: 2.42, kind: 'outer' });
  boxes.push({ x1: 7.9, x2: 8.2 + OT, z1: 3.58, z2: 6.2, kind: 'outer' });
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
// · n = 전체 문제 번호 1~15 · zone = 구역(A~E) · qi = 그 구역 안 문제 번호 1~3 · id = 'airport-A1' … 'airport-E3'
// · meaning·hint·note 등 모든 문장은 7개국어 R(ko,en,ja,zh,vi,id,es) · EN 힌트에는 로마자 발음(romanization) 포함
export const QUESTIONS = [
  // ===== 구역 A · 체크인 · 수하물 위탁 (게이트 1) — 문제 1~3 (meaning · blank · listen) =====
  {
    id: 'airport-A1', n: 1, zone: 'A', qi: 1, game: 'meaning',
    ko: '창가 좌석으로 주세요',
    say: '창가 좌석으로 주세요',
    meaning: R('창가 좌석으로 주세요', 'A window seat, please', '窓側の席でお願いします', '请给我靠窗的座位', 'Cho tôi ghế cạnh cửa sổ', 'Tolong kursi dekat jendela', 'Un asiento de ventana, por favor'),
    options: [
      { tr: R('창가 좌석으로 주세요', 'A window seat, please', '窓側の席でお願いします', '请给我靠窗的座位', 'Cho tôi ghế cạnh cửa sổ', 'Tolong kursi dekat jendela', 'Un asiento de ventana, por favor'), correct: true },
      { tr: R('복도 좌석으로 주세요', 'An aisle seat, please', '通路側の席でお願いします', '请给我靠过道的座位', 'Cho tôi ghế cạnh lối đi', 'Tolong kursi dekat lorong', 'Un asiento de pasillo, por favor') },
      { tr: R('창문을 열어 주세요', 'Please open the window', '窓を開けてください', '请打开窗户', 'Làm ơn mở cửa sổ', 'Tolong buka jendelanya', 'Abra la ventana, por favor') },
    ],
    hint: R(
      '창가 = by the window · 좌석 = seat · -으로 주세요 = please give me … → "창가 좌석으로 주세요"',
      'Romanization: chang-ga jwa-seok-eu-ro ju-se-yo · 창가 = by the window · 좌석 = seat · 복도 = aisle · -으로 주세요 = please give me… → "A window seat, please"',
      '창가＝窓側・좌석＝席・-으로 주세요＝〜でお願いします →「窓側の席でお願いします」',
      '창가＝窗边 · 좌석＝座位 · -으로 주세요＝请给我… → “请给我靠窗的座位”',
      '창가 = cạnh cửa sổ · 좌석 = ghế · -으로 주세요 = xin cho tôi… → “Cho tôi ghế cạnh cửa sổ”',
      '창가 = dekat jendela · 좌석 = kursi · -으로 주세요 = tolong beri saya… → “Tolong kursi dekat jendela”',
      '창가 = junto a la ventana · 좌석 = asiento · -으로 주세요 = deme…, por favor → “Un asiento de ventana, por favor”'
    ),
  },
  {
    id: 'airport-A2', n: 2, zone: 'A', qi: 2, game: 'blank',
    show: '큰 가방 두 개를 비행기에 [ ___ ] 싶어요',
    note: R('상황: 체크인 카운터에서 큰 가방 두 개를 보내고 싶어요', 'Situation: At the check-in counter, you want to check in two big bags', '状況：チェックインカウンターで大きい荷物を2つ預けたい', '情况：在值机柜台，想把两个大行李箱托运', 'Tình huống: Ở quầy check-in, bạn muốn gửi hai chiếc vali lớn', 'Situasi: Di konter check-in, kamu ingin menitipkan dua koper besar', 'Situación: En el mostrador de facturación, quieres facturar dos maletas grandes'),
    ko: '큰 가방 두 개를 비행기에 부치고 싶어요',
    say: '큰 가방 두 개를 비행기에 부치고 싶어요',
    meaning: R('큰 가방 두 개를 비행기에 부치고 싶어요', "I'd like to check in two big bags on the plane", '大きい荷物を2つ飛行機に預けたいです', '我想把两个大行李箱托运上飞机', 'Tôi muốn gửi hai chiếc vali lớn lên máy bay', 'Saya ingin menitipkan dua koper besar ke pesawat', 'Quiero facturar dos maletas grandes en el avión'),
    options: [
      { ko: '부치고', tr: R('부치고 — 부치다 = 짐을 맡기다 (check in)', 'bu-chi-go — to check in (send baggage)', '부치고（預ける）', '부치고（托运、寄）', '부치고 (gửi, ký gửi)', '부치고 (menitipkan)', '부치고 (facturar, despachar)'), correct: true },
      { ko: '들고', tr: R('들고 — 들다 = 손에 가지다 (carry)', 'deul-go — to carry in hand', '들고（持って）', '들고（拿、提）', '들고 (cầm, mang)', '들고 (membawa)', '들고 (llevar en la mano)') },
      { ko: '찾고', tr: R('찾고 — 찾다 = 찾아가다 (find/claim)', 'chat-go — to find / pick up', '찾고（探す・受け取る）', '찾고（寻找、领取）', '찾고 (tìm, nhận)', '찾고 (mencari, mengambil)', '찾고 (buscar, recoger)') },
    ],
    hint: R(
      '큰 가방 = big bag · 비행기에 = on the plane · 부치다 = to check in (baggage) · 들다 = to carry · 찾다 = to find → "큰 가방 두 개를 비행기에 부치고 싶어요"',
      'Romanization: keun ga-bang du gae-reul bi-haeng-gi-e bu-chi-go sip-eo-yo · 큰 가방 = big bag · 비행기에 = on the plane · 부치다 = to check in (baggage) · 들다 = to carry in hand · 찾다 = to find → "I would like to check in two big bags on the plane"',
      '가방＝荷物・비행기에 부치다＝飛行機に預ける・들다＝持つ・찾다＝探す →「大きい荷物を2つ飛行機に預けたいです」',
      '가방＝包 · 비행기에 부치다＝托运上飞机 · 들다＝拿 · 찾다＝找 → “我想把两个大行李箱托运上飞机”',
      '가방 = túi · 비행기에 부치다 = gửi lên máy bay · 들다 = cầm · 찾다 = tìm → “Tôi muốn gửi hai chiếc vali lớn lên máy bay”',
      '가방 = koper · 비행기에 부치다 = menitipkan ke pesawat · 들다 = membawa · 찾다 = mencari → “Saya ingin menitipkan dua koper besar ke pesawat”',
      '가방 = maleta · 비행기에 부치다 = facturar en el avión · 들다 = llevar en la mano · 찾다 = buscar → “Quiero facturar dos maletas grandes en el avión”'
    ),
  },
  {
    id: 'airport-A3', n: 3, zone: 'A', qi: 3, game: 'listen',
    ko: '이 가방도 부칠 수 있어요?',
    say: '이 가방도 부칠 수 있어요?',
    meaning: R('이 가방도 부칠 수 있어요?', 'Can I check this bag too?', 'この荷物も預けられますか？', '这个包也可以托运吗？', 'Cái túi này cũng gửi được không?', 'Apakah tas ini juga bisa dititipkan?', '¿Puedo facturar también esta maleta?'),
    options: [
      { ko: '이 가방도 부칠 수 있어요?', tr: R('이 가방도 부칠 수 있어요? — check this bag too', 'Can I check this bag too?', '이 가방도 부칠 수 있어요?（この荷物も預けられる？）', '이 가방도 부칠 수 있어요?（这个包也能托运吗？）', '이 가방도 부칠 수 있어요? (cái túi này cũng gửi được?)', '이 가방도 부칠 수 있어요? (tas ini juga bisa dititipkan?)', '이 가방도 부칠 수 있어요? (¿también puedo facturar esta maleta?)'), correct: true },
      { ko: '이 가방은 들고 타도 돼요?', tr: R('이 가방은 들고 타도 돼요? — Can I carry this bag on board?', 'Can I carry this bag on board?', '이 가방은 들고 타도 돼요?（この荷物は機内に持ち込める？）', '이 가방은 들고 타도 돼요?（这个包可以带上飞机吗？）', '이 가방은 들고 타도 돼요? (cái túi này mang lên máy bay được không?)', '이 가방은 들고 타도 돼요? (tas ini boleh dibawa ke kabin?)', '이 가방은 들고 타도 돼요? (¿puedo llevar esta maleta a bordo?)') },
      { ko: '가방이 어디에서 나와요?', tr: R('가방이 어디에서 나와요? — Where does the baggage come out?', 'Where does the baggage come out?', '가방이 어디에서 나와요?（荷物はどこに出てくる？）', '가방이 어디에서 나와요?（行李从哪里出来？）', '가방이 어디에서 나와요? (hành lý ra ở đâu?)', '가방이 어디에서 나와요? (bagasi keluar di mana?)', '가방이 어디에서 나와요? (¿por dónde sale el equipaje?)') },
    ],
    hint: R(
      '이 가방 = this bag · 도 = also/too · 부치다 = to check in · -을 수 있어요? = can I…? → "이 가방도 부칠 수 있어요?"',
      'Romanization: i ga-bang-do bu-chil su iss-eo-yo? · 이 가방 = this bag · 도 = also · 부치다 = to check in · -(으)ㄹ 수 있어요? = can I…? → "Can I check this bag too?"',
      '이 가방＝この荷物・도＝も・부치다＝預ける・-을 수 있어요?＝できますか →「この荷物も預けられますか？」',
      '이 가방＝这个包 · 도＝也 · 부치다＝托运 · -을 수 있어요?＝可以…吗 → “这个包也可以托运吗？”',
      '이 가방 = cái túi này · 도 = cũng · 부치다 = gửi · -을 수 있어요? = có thể…? → “Cái túi này cũng gửi được không?”',
      '이 가방 = tas ini · 도 = juga · 부치다 = menitipkan · -을 수 있어요? = bisakah…? → “Apakah tas ini juga bisa dititipkan?”',
      '이 가방 = esta maleta · 도 = también · 부치다 = facturar · -을 수 있어요? = ¿puedo…? → “¿Puedo facturar también esta maleta?”'
    ),
  },

  // ===== 구역 B · 보안 검색대 (게이트 2) — 문제 4~6 (order · type · meaning) =====
  {
    id: 'airport-B1', n: 4, zone: 'B', qi: 1, game: 'order',
    ko: '액체류는 가방에서 꺼내 주세요',
    say: '액체류는 가방에서 꺼내 주세요',
    tiles: ['액체류는', '가방에서', '꺼내', '주세요'],
    meaning: R('액체류는 가방에서 꺼내 주세요', 'Please take liquids out of your bag', '液体物はカバンから取り出してください', '请把液体物品从包里拿出来', 'Hãy lấy các chất lỏng ra khỏi túi', 'Tolong keluarkan cairan dari tas', 'Saque los líquidos de la maleta, por favor'),
    hint: R(
      '액체류 = liquids · 가방 = bag · 에서 = from · 꺼내다 = to take out · 주세요 = please → "액체류는 가방에서 꺼내 주세요"',
      'Romanization: aek-che-ryu-neun ga-bang-e-seo kkeo-nae ju-se-yo · 액체류 = liquids · 가방 = bag · 에서 = from · 꺼내다 = to take out → "Please take liquids out of your bag"',
      '액체류＝液体物・가방＝カバン・꺼내다＝取り出す →「液体物はカバンから取り出してください」',
      '액체류＝液体物品 · 가방＝包 · 꺼내다＝拿出来 → “请把液体物品从包里拿出来”',
      '액체류 = chất lỏng · 가방 = túi · 꺼내다 = lấy ra → “Hãy lấy các chất lỏng ra khỏi túi”',
      '액체류 = cairan · 가방 = tas · 꺼내다 = mengeluarkan → “Tolong keluarkan cairan dari tas”',
      '액체류 = líquidos · 가방 = maleta · 꺼내다 = sacar → “Saque los líquidos de la maleta, por favor”'
    ),
  },
  {
    id: 'airport-B2', n: 5, zone: 'B', qi: 2, game: 'type',
    ko: '노트북을 꺼내 주세요',
    say: '노트북을 꺼내 주세요',
    meaning: R('노트북을 꺼내 주세요', 'Please take out your laptop', 'ノートパソコンを取り出してください', '请把笔记本电脑拿出来', 'Hãy lấy máy tính xách tay ra', 'Tolong keluarkan laptop Anda', 'Saque el portátil, por favor'),
    accept: ['노트북을 꺼내 주세요'],
    chips: ['노', '트', '북', '을', '꺼', '내', '주', '세', '요'],
    hint: R(
      '노트북 = laptop · 꺼내다 = to take out · 주세요 = please → "노트북을 꺼내 주세요"',
      'Romanization: no-teu-buk-eul kkeo-nae ju-se-yo · 노트북 = laptop · 꺼내다 = to take out · 주세요 = please → "Please take out your laptop"',
      '노트북＝ノートパソコン・꺼내다＝取り出す →「ノートパソコンを取り出してください」',
      '노트북＝笔记本电脑 · 꺼내다＝拿出来 → “请把笔记本电脑拿出来”',
      '노트북 = máy tính xách tay · 꺼내다 = lấy ra → “Hãy lấy máy tính xách tay ra”',
      '노트북 = laptop · 꺼내다 = mengeluarkan → “Tolong keluarkan laptop Anda”',
      '노트북 = portátil · 꺼내다 = sacar → “Saque el portátil, por favor”'
    ),
    hint2: R(
      '정답은 "노트북을 꺼내 주세요" — 보안 검색대에서 노트북을 따로 꺼낼 때 쓰는 말이에요',
      'The answer is "no-teu-buk-eul kkeo-nae ju-se-yo" — what you say or hear when taking a laptop out at security',
      '正解は「노트북을 꺼내 주세요」— 保安検査場でノートパソコンを別に出すときの言葉',
      '答案是“노트북을 꺼내 주세요”——在安检处把笔记本电脑单独拿出来时说的话',
      'Đáp án là “노트북을 꺼내 주세요” — câu dùng khi lấy máy tính xách tay ra ở chỗ kiểm tra an ninh',
      'Jawabannya “노트북을 꺼내 주세요” — kalimat saat mengeluarkan laptop di pemeriksaan keamanan',
      'La respuesta es “노트북을 꺼내 주세요” — lo que se dice al sacar el portátil en el control de seguridad'
    ),
  },
  {
    id: 'airport-B3', n: 6, zone: 'B', qi: 3, game: 'meaning',
    ko: '통과하셔도 됩니다',
    say: '통과하셔도 됩니다',
    meaning: R('통과하셔도 됩니다', 'You may go through now', '通ってもいいですよ', '可以通过了', 'Bạn có thể đi qua rồi', 'Anda boleh lewat sekarang', 'Puede pasar ahora'),
    options: [
      { tr: R('통과하셔도 됩니다', 'You may go through now', '通ってもいいですよ', '可以通过了', 'Bạn có thể đi qua rồi', 'Anda boleh lewat sekarang', 'Puede pasar ahora'), correct: true },
      { tr: R('잠시만 기다려 주세요', 'Please wait a moment', '少々お待ちください', '请稍等一下', 'Xin chờ một chút', 'Mohon tunggu sebentar', 'Espere un momento, por favor') },
      { tr: R('다시 한번 해 주세요', 'Please do it one more time', 'もう一度お願いします', '请再做一次', 'Làm ơn làm lại một lần nữa', 'Tolong lakukan sekali lagi', 'Hágalo una vez más, por favor') },
    ],
    hint: R(
      '통과하다 = to pass/go through · -하셔도 됩니다 = you may … (polite) · 기다리다 = to wait → "통과하셔도 됩니다"',
      'Romanization: tong-gwa-ha-syeo-do doem-ni-da · 통과하다 = to pass through · -(하)셔도 됩니다 = you may… (polite) · 잠시만 기다려 주세요 = please wait a moment → "You may go through now"',
      '통과하다＝通る・-하셔도 됩니다＝〜してもいいですよ・기다리다＝待つ →「通ってもいいですよ」',
      '통과하다＝通过 · -하셔도 됩니다＝可以…（礼貌） · 기다리다＝等待 → “可以通过了”',
      '통과하다 = đi qua · -하셔도 됩니다 = bạn có thể… (lịch sự) · 기다리다 = chờ → “Bạn có thể đi qua rồi”',
      '통과하다 = melewati · -하셔도 됩니다 = Anda boleh… (sopan) · 기다리다 = menunggu → “Anda boleh lewat sekarang”',
      '통과하다 = pasar · -하셔도 됩니다 = puede… (cortés) · 기다리다 = esperar → “Puede pasar ahora”'
    ),
  },

  // ===== 구역 C · 출국심사 · 면세점 (게이트 3) — 문제 7~9 (blank · listen · order) =====
  {
    id: 'airport-C1', n: 7, zone: 'C', qi: 1, game: 'blank',
    show: '면세점은 출국심사를 [ ___ ] 왼쪽에 있어요',
    note: R('상황: 출국심사를 마치고 면세점 위치를 묻고 싶어요', 'Situation: After immigration, you want to ask where the duty-free shop is', '状況：出国審査のあと、免税店の場所を聞きたい', '情况：办完出境审查后，想问免税店在哪里', 'Tình huống: Sau khi làm thủ tục xuất cảnh, bạn muốn hỏi chỗ miễn thuế ở đâu', 'Situasi: Setelah imigrasi, kamu ingin bertanya di mana toko bebas pajak', 'Situación: Después del control de salida, quieres preguntar dónde está la tienda duty-free'),
    ko: '면세점은 출국심사를 지나면 왼쪽에 있어요',
    say: '면세점은 출국심사를 지나면 왼쪽에 있어요',
    meaning: R('면세점은 출국심사를 지나면 왼쪽에 있어요', 'The duty-free shop is on the left after immigration', '免税店は出国審査を過ぎると左側にあります', '免税店在出境审查之后的左边', 'Cửa hàng miễn thuế ở bên trái sau khi qua xuất cảnh', 'Toko bebas pajak ada di sebelah kiri setelah imigrasi', 'La tienda duty-free está a la izquierda después del control de salida'),
    options: [
      { ko: '지나면', tr: R('지나면 — 지나다 = 통과하다 (after passing)', 'ji-na-myeon — after passing (to pass by)', '지나면（過ぎると）', '지나면（经过之后）', '지나면 (sau khi đi qua)', '지나면 (setelah melewati)', '지나면 (después de pasar)'), correct: true },
      { ko: '타면', tr: R('타면 — 타다 = 타고 가다 (if you ride)', 'ta-myeon — if you ride (to board)', '타면（乗ると）', '타면（乘坐的话）', '타면 (nếu đi, ngồi)', '타면 (jika naik)', '타면 (si tomas)') },
      { ko: '넣으면', tr: R('넣으면 — 넣다 = 안에 두다 (if you put in)', 'neo-eu-myeon — if you put in', '넣으면（入れると）', '넣으면（放进去的话）', '넣으면 (nếu cho vào)', '넣으면 (jika memasukkan)', '넣으면 (si metes)') },
    ],
    hint: R(
      '면세점 = duty-free shop · 출국심사 = immigration/departure check · 지나다 = to pass · 왼쪽 = left → "면세점은 출국심사를 지나면 왼쪽에 있어요"',
      'Romanization: myeon-se-jeom-eun chul-guk-sim-sa-reul ji-na-myeon woen-jjok-e iss-eo-yo · 면세점 = duty-free shop · 출국심사 = immigration · 지나면 = after passing · 왼쪽 = left → "The duty-free shop is on the left after immigration"',
      '면세점＝免税店・출국심사＝出国審査・지나면＝過ぎると・왼쪽＝左 →「免税店は出国審査を過ぎると左側にあります」',
      '면세점＝免税店 · 출국심사＝出境审查 · 지나면＝经过之后 · 왼쪽＝左边 → “免税店在出境审查之后的左边”',
      '면세점 = cửa hàng miễn thuế · 출국심사 = xuất cảnh · 지나면 = sau khi qua · 왼쪽 = bên trái → “Cửa hàng miễn thuế ở bên trái sau khi qua xuất cảnh”',
      '면세점 = toko bebas pajak · 출국심사 = imigrasi · 지나면 = setelah melewati · 왼쪽 = kiri → “Toko bebas pajak ada di sebelah kiri setelah imigrasi”',
      '면세점 = tienda duty-free · 출국심사 = control de salida · 지나면 = después de pasar · 왼쪽 = izquierda → “La tienda duty-free está a la izquierda después del control de salida”'
    ),
  },
  {
    id: 'airport-C2', n: 8, zone: 'C', qi: 2, game: 'listen',
    ko: '관광하러 왔어요',
    say: '관광하러 왔어요',
    meaning: R('관광하러 왔어요', "I'm here for sightseeing", '観光に来ました', '我是来旅游的', 'Tôi đến để du lịch', 'Saya datang untuk berwisata', 'Vine de turismo'),
    options: [
      { ko: '관광하러 왔어요', tr: R('관광하러 왔어요 — here for sightseeing', "I'm here for sightseeing", '관광하러 왔어요（観光に来ました）', '관광하러 왔어요（来旅游）', '관광하러 왔어요 (đến để du lịch)', '관광하러 왔어요 (datang untuk berwisata)', '관광하러 왔어요 (vine de turismo)'), correct: true },
      { ko: '출장을 왔어요', tr: R('출장을 왔어요 — here on a business trip', 'I am here on a business trip', '출장을 왔어요（出張に来ました）', '출장을 왔어요（来出差）', '출장을 왔어요 (đến công tác)', '출장을 왔어요 (datang dinas)', '출장을 왔어요 (vine de viaje de negocios)') },
      { ko: '친구를 만나러 왔어요', tr: R('친구를 만나러 왔어요 — here to meet a friend', 'I am here to meet a friend', '친구를 만나러 왔어요（友達に会いに来ました）', '친구를 만나러 왔어요（来见朋友）', '친구를 만나러 왔어요 (đến gặp bạn)', '친구를 만나러 왔어요 (datang menemui teman)', '친구를 만나러 왔어요 (vine a ver a un amigo)') },
    ],
    hint: R(
      '관광 = sightseeing · -하러 왔어요 = I came to … · 출장 = business trip · 친구 = friend → "관광하러 왔어요"',
      'Romanization: gwan-gwang-ha-reo wass-eo-yo · 관광 = sightseeing · -(하)러 왔어요 = I came to… · 출장 = business trip · 친구 = friend → "I\'m here for sightseeing"',
      '관광＝観光・-하러 왔어요＝〜しに来ました・출장＝出張 →「観光に来ました」',
      '관광＝观光、旅游 · -하러 왔어요＝来… · 출장＝出差 → “我是来旅游的”',
      '관광 = du lịch · -하러 왔어요 = đến để… · 출장 = công tác → “Tôi đến để du lịch”',
      '관광 = wisata · -하러 왔어요 = datang untuk… · 출장 = dinas → “Saya datang untuk berwisata”',
      '관광 = turismo · -하러 왔어요 = vine a… · 출장 = viaje de negocios → “Vine de turismo”'
    ),
  },
  {
    id: 'airport-C3', n: 9, zone: 'C', qi: 3, game: 'order',
    ko: '출국장은 어디에 있어요',
    say: '출국장은 어디에 있어요',
    tiles: ['출국장은', '어디에', '있어요'],
    meaning: R('출국장은 어디에 있어요', 'Where is the departure hall?', '出国ロビーはどこにありますか？', '出境大厅在哪里？', 'Sảnh xuất cảnh ở đâu?', 'Di mana ruang keberangkatan?', '¿Dónde está la zona de salida?'),
    hint: R(
      '출국장 = departure hall · 어디에 = where · 있어요? = is it? → "출국장은 어디에 있어요?"',
      'Romanization: chul-guk-jang-eun eo-di-e iss-eo-yo? · 출국장 = departure hall · 어디에 = where · 있어요? = is there/is it? → "Where is the departure hall?"',
      '출국장＝出国ロビー・어디에＝どこに・있어요?＝ありますか →「出国ロビーはどこにありますか？」',
      '출국장＝出境大厅 · 어디에＝在哪里 · 있어요?＝有吗 → “出境大厅在哪里？”',
      '출국장 = sảnh xuất cảnh · 어디에 = ở đâu · 있어요? = có không? → “Sảnh xuất cảnh ở đâu?”',
      '출국장 = ruang keberangkatan · 어디에 = di mana · 있어요? = ada? → “Di mana ruang keberangkatan?”',
      '출국장 = zona de salida · 어디에 = dónde · 있어요? = ¿está? → “¿Dónde está la zona de salida?”'
    ),
  },

  // ===== 구역 D · 탑승구 · 게이트 안내 (게이트 4) — 문제 10~12 (type · blank · meaning) =====
  {
    id: 'airport-D1', n: 10, zone: 'D', qi: 1, game: 'type',
    ko: '게이트가 몇 번이에요',
    say: '게이트가 몇 번이에요',
    meaning: R('게이트가 몇 번이에요', 'What is the gate number?', 'ゲートは何番ですか？', '登机口是几号？', 'Cổng là số mấy?', 'Gerbangnya nomor berapa?', '¿Qué número de puerta es?'),
    accept: ['게이트가 몇 번이에요'],
    chips: ['게', '이', '트', '가', '몇', '번', '이', '에', '요'],
    hint: R(
      '게이트 = gate · 몇 번 = what number · 이에요? = is it? → "게이트가 몇 번이에요?"',
      'Romanization: ge-i-teu-ga myeot beon-i-e-yo? · 게이트 = gate · 몇 번 = what number · 이에요? = is it? → "What is the gate number?"',
      '게이트＝ゲート・몇 번＝何番 →「ゲートは何番ですか？」',
      '게이트＝登机口 · 몇 번＝几号 → “登机口是几号？”',
      '게이트 = cổng · 몇 번 = số mấy → “Cổng là số mấy?”',
      '게이트 = gerbang · 몇 번 = nomor berapa → “Gerbangnya nomor berapa?”',
      '게이트 = puerta · 몇 번 = qué número → “¿Qué número de puerta es?”'
    ),
    hint2: R(
      '정답은 "게이트가 몇 번이에요?" — 탑승구 번호를 물을 때 쓰는 말이에요',
      'The answer is "ge-i-teu-ga myeot beon-i-e-yo?" — how you ask for the gate number',
      '正解は「게이트가 몇 번이에요?」— 搭乗口の番号を聞くときの言葉',
      '答案是“게이트가 몇 번이에요?”——询问登机口号码时说的话',
      'Đáp án là “게이트가 몇 번이에요?” — câu hỏi số cổng',
      'Jawabannya “게이트가 몇 번이에요?” — cara menanyakan nomor gerbang',
      'La respuesta es “게이트가 몇 번이에요?” — cómo preguntar el número de puerta'
    ),
  },
  {
    id: 'airport-D2', n: 11, zone: 'D', qi: 2, game: 'blank',
    show: '탑승은 [ ___ ] 시작해요?',
    note: R('상황: 게이트에서 탑승 시작 시간을 묻고 싶어요', 'Situation: At the gate, you want to ask what time boarding starts', '状況：ゲートで搭乗開始の時間を聞きたい', '情况：在登机口想问几点开始登机', 'Tình huống: Ở cổng, bạn muốn hỏi mấy giờ bắt đầu lên máy bay', 'Situasi: Di gerbang, kamu ingin bertanya jam berapa boarding dimulai', 'Situación: En la puerta quieres preguntar a qué hora empieza el embarque'),
    ko: '탑승은 몇 시에 시작해요?',
    say: '탑승은 몇 시에 시작해요?',
    meaning: R('탑승은 몇 시에 시작해요?', 'What time does boarding start?', '搭乗は何時に始まりますか？', '几点开始登机？', 'Mấy giờ bắt đầu lên máy bay?', 'Jam berapa boarding dimulai?', '¿A qué hora empieza el embarque?'),
    options: [
      { ko: '몇 시에', tr: R('몇 시에 — what time (몇 시 = what time)', 'myeot si-e — at what time', '몇 시에（何時に）', '몇 시에（几点）', '몇 시에 (mấy giờ)', '몇 시에 (jam berapa)', '몇 시에 (a qué hora)'), correct: true },
      { ko: '몇 개', tr: R('몇 개 — how many (몇 개 = how many items)', 'myeot gae — how many', '몇 개（いくつ）', '몇 개（几个）', '몇 개 (mấy cái)', '몇 개 (berapa buah)', '몇 개 (cuántos)') },
      { ko: '어느', tr: R('어느 — which (뒤에 명사가 와야 해요: 어느 곳)', 'eo-neu — which (must be followed by a noun, e.g. which place)', '어느（どの — 名詞の前に付く言葉）', '어느（哪个 — 后面必须接名词）', '어느 (nào — phải đi cùng danh từ)', '어느 (yang mana — harus diikuti kata benda)', '어느 (cuál — debe ir antes de un sustantivo)') },
    ],
    hint: R(
      '탑승 = boarding · 몇 시에 = what time · 몇 개 = how many items · 어느 = which (뒤에 명사가 와야 해요) · 시작해요? = does it start? → "탑승은 몇 시에 시작해요?"',
      'Romanization: tap-seung-eun myeot si-e si-jak-hae-yo? · 탑승 = boarding · 몇 시에 = at what time · 몇 개 = how many items · 어느 = which (needs a noun after it) · 시작해요? = does it start? → "What time does boarding start?"',
      '탑승＝搭乗・몇 시에＝何時に・몇 개＝いくつ・어느＝どの（名詞の前）・시작해요?＝始まりますか →「搭乗は何時に始まりますか？」',
      '탑승＝登机 · 몇 시에＝几点 · 몇 개＝几个 · 어느＝哪个（要接名词）· 시작해요?＝开始吗 → “几点开始登机？”',
      '탑승 = lên máy bay · 몇 시에 = mấy giờ · 몇 개 = mấy cái · 어느 = nào (cần danh từ đi kèm) · 시작해요? = bắt đầu? → “Mấy giờ bắt đầu lên máy bay?”',
      '탑승 = boarding · 몇 시에 = jam berapa · 몇 개 = berapa buah · 어느 = yang mana (harus diikuti kata benda) · 시작해요? = mulai? → “Jam berapa boarding dimulai?”',
      '탑승 = embarque · 몇 시에 = a qué hora · 몇 개 = cuántos · 어느 = cuál (necesita un sustantivo) · 시작해요? = ¿empieza? → “¿A qué hora empieza el embarque?”'
    ),
  },
  {
    id: 'airport-D3', n: 12, zone: 'D', qi: 3, game: 'meaning',
    ko: '게이트가 15번으로 바뀌었어요',
    say: '게이트가 15번으로 바뀌었어요',
    meaning: R('게이트가 15번으로 바뀌었어요', 'The gate has changed to number 15', 'ゲートが15番に変わりました', '登机口改到15号了', 'Cổng đã đổi sang số 15', 'Gerbang berubah menjadi nomor 15', 'La puerta cambió al número 15'),
    options: [
      { tr: R('게이트가 15번으로 바뀌었어요', 'The gate has changed to number 15', 'ゲートが15番に変わりました', '登机口改到15号了', 'Cổng đã đổi sang số 15', 'Gerbang berubah menjadi nomor 15', 'La puerta cambió al número 15'), correct: true },
      { tr: R('비행기가 연착되었어요', 'The flight is delayed', '飛行機が遅れています', '飞机延误了', 'Chuyến bay bị hoãn', 'Pesawatnya tertunda', 'El vuelo está retrasado') },
      { tr: R('탑승이 시작되었어요', 'Boarding has started', '搭乗が始まりました', '开始登机了', 'Đã bắt đầu lên máy bay', 'Boarding sudah dimulai', 'El embarque ha comenzado') },
    ],
    hint: R(
      '게이트 = gate · 15번 = number 15 · -으로 바뀌다 = to change to · 연착 = delay → "게이트가 15번으로 바뀌었어요"',
      'Romanization: ge-i-teu-ga si-bo-beon-eu-ro ba-kkwi-eoss-eo-yo · 게이트 = gate · 15번 = number 15 · 바뀌다 = to change · 연착 = delay → "The gate has changed to number 15"',
      '게이트＝ゲート・15번＝15番・바뀌다＝変わる・연착＝遅延 →「ゲートが15番に変わりました」',
      '게이트＝登机口 · 15번＝15号 · 바뀌다＝改变 · 연착＝延误 → “登机口改到15号了”',
      '게이트 = cổng · 15번 = số 15 · 바뀌다 = đổi · 연착 = hoãn → “Cổng đã đổi sang số 15”',
      '게이트 = gerbang · 15번 = nomor 15 · 바뀌다 = berubah · 연착 = tertunda → “Gerbang berubah menjadi nomor 15”',
      '게이트 = puerta · 15번 = número 15 · 바뀌다 = cambiar · 연착 = retraso → “La puerta cambió al número 15”'
    ),
  },

  // ===== 구역 E · 기내 · 입국/수하물 찾기 (게이트 5 · 도착 출구) — 문제 13~15 (order · listen · type) =====
  {
    id: 'airport-E1', n: 13, zone: 'E', qi: 1, game: 'order',
    ko: '수하물 찾는 곳이 어디예요',
    say: '수하물 찾는 곳이 어디예요',
    tiles: ['수하물', '찾는', '곳이', '어디예요'],
    meaning: R('수하물 찾는 곳이 어디예요', 'Where is the baggage claim?', '手荷物受取所はどこですか？', '行李提取处在哪里？', 'Nơi nhận hành lý ở đâu?', 'Di mana tempat pengambilan bagasi?', '¿Dónde está la recogida de equipaje?'),
    hint: R(
      '수하물 = baggage · 찾는 곳 = place to pick up (claim) · 어디예요? = where is it? → "수하물 찾는 곳이 어디예요?"',
      'Romanization: su-ha-mul chann-neun gos-i eo-di-ye-yo? · 수하물 = baggage · 찾다 = to find/claim · 찾는 곳 = claim area · 어디예요? = where? → "Where is the baggage claim?"',
      '수하물＝手荷物・찾는 곳＝受け取る場所・어디예요?＝どこですか →「手荷物受取所はどこですか？」',
      '수하물＝行李 · 찾는 곳＝领取处 · 어디예요?＝在哪里 → “行李提取处在哪里？”',
      '수하물 = hành lý · 찾는 곳 = nơi nhận · 어디예요? = ở đâu? → “Nơi nhận hành lý ở đâu?”',
      '수하물 = bagasi · 찾는 곳 = tempat pengambilan · 어디예요? = di mana? → “Di mana tempat pengambilan bagasi?”',
      '수하물 = equipaje · 찾는 곳 = lugar de recogida · 어디예요? = ¿dónde está? → “¿Dónde está la recogida de equipaje?”'
    ),
  },
  {
    id: 'airport-E2', n: 14, zone: 'E', qi: 2, game: 'listen',
    ko: '물 한 잔 더 주세요',
    say: '물 한 잔 더 주세요',
    meaning: R('물 한 잔 더 주세요', 'One more glass of water, please', '水をもう一杯ください', '请再给我一杯水', 'Cho tôi thêm một cốc nước nữa', 'Tolong tambah satu gelas air lagi', 'Un vaso de agua más, por favor'),
    options: [
      { ko: '물 한 잔 더 주세요', tr: R('물 한 잔 더 주세요 — one more glass of water', 'One more glass of water, please', '물 한 잔 더 주세요（水をもう一杯）', '물 한 잔 더 주세요（再来一杯水）', '물 한 잔 더 주세요 (thêm một cốc nước)', '물 한 잔 더 주세요 (satu gelas air lagi)', '물 한 잔 더 주세요 (un vaso de agua más)'), correct: true },
      { ko: '담요 좀 주세요', tr: R('담요 좀 주세요 — a blanket, please', 'A blanket, please', '담요 좀 주세요（毛布をください）', '담요 좀 주세요（请给我一条毯子）', '담요 좀 주세요 (cho tôi cái chăn)', '담요 좀 주세요 (tolong selimut)', '담요 좀 주세요 (una manta, por favor)') },
      { ko: '화장실이 어디예요?', tr: R('화장실이 어디예요? — where is the restroom?', 'Where is the restroom?', '화장실이 어디예요?（トイレはどこ？）', '화장실이 어디예요?（洗手间在哪里？）', '화장실이 어디예요? (nhà vệ sinh ở đâu?)', '화장실이 어디예요? (di mana toilet?)', '화장실이 어디예요? (¿dónde está el baño?)') },
    ],
    hint: R(
      '물 = water · 한 잔 = one glass/cup · 더 = more · 주세요 = please → "물 한 잔 더 주세요"',
      'Romanization: mul han jan deo ju-se-yo · 물 = water · 한 잔 = one glass · 더 = more · 담요 = blanket · 화장실 = restroom → "One more glass of water, please"',
      '물＝水・한 잔＝一杯・더＝もっと →「水をもう一杯ください」',
      '물＝水 · 한 잔＝一杯 · 더＝再 → “请再给我一杯水”',
      '물 = nước · 한 잔 = một cốc · 더 = thêm → “Cho tôi thêm một cốc nước nữa”',
      '물 = air · 한 잔 = satu gelas · 더 = lagi → “Tolong tambah satu gelas air lagi”',
      '물 = agua · 한 잔 = un vaso · 더 = más → “Un vaso de agua más, por favor”'
    ),
  },
  {
    id: 'airport-E3', n: 15, zone: 'E', qi: 3, game: 'type',
    ko: '입국장이 어디예요',
    say: '입국장이 어디예요',
    meaning: R('입국장이 어디예요', 'Where is the arrivals hall?', '入国ロビーはどこですか？', '入境大厅在哪里？', 'Sảnh nhập cảnh ở đâu?', 'Di mana ruang kedatangan?', '¿Dónde está la zona de llegadas?'),
    accept: ['입국장이 어디예요'],
    chips: ['입', '국', '장', '이', '어', '디', '예', '요'],
    hint: R(
      '입국장 = arrivals hall · 어디예요? = where is it? → "입국장이 어디예요?"',
      'Romanization: ip-guk-jang-i eo-di-ye-yo? · 입국장 = arrivals hall · 어디예요? = where is it? → "Where is the arrivals hall?"',
      '입국장＝入国ロビー・어디예요?＝どこですか →「入国ロビーはどこですか？」',
      '입국장＝入境大厅 · 어디예요?＝在哪里 → “入境大厅在哪里？”',
      '입국장 = sảnh nhập cảnh · 어디예요? = ở đâu? → “Sảnh nhập cảnh ở đâu?”',
      '입국장 = ruang kedatangan · 어디예요? = di mana? → “Di mana ruang kedatangan?”',
      '입국장 = zona de llegadas · 어디예요? = ¿dónde está? → “¿Dónde está la zona de llegadas?”'
    ),
    hint2: R(
      '정답은 "입국장이 어디예요?" — 공항에 도착해서 입국장 위치를 물을 때 쓰는 말이에요',
      'The answer is "ip-guk-jang-i eo-di-ye-yo?" — how you ask where the arrivals hall is after landing',
      '正解は「입국장이 어디예요?」— 空港に着いて入国ロビーの場所を聞くときの言葉',
      '答案是“입국장이 어디예요?”——到达机场后询问入境大厅位置时说的话',
      'Đáp án là “입국장이 어디예요?” — câu hỏi chỗ sảnh nhập cảnh khi đến sân bay',
      'Jawabannya “입국장이 어디예요?” — cara bertanya ruang kedatangan setelah mendarat',
      'La respuesta es “입국장이 어디예요?” — cómo preguntar dónde está la zona de llegadas'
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
