// 말문클릭 3D 한국어 타운 — 💇 미용실 3D 미로형 방탈출 데이터 (미로 · 5개 문 · 5종 미니게임 · 7개국어)
// · 미로: 8 × 6 칸(칸 2m = 16m × 12m) · 구역 5개(A 입구 리셉션 → B 샴푸실 → C 커트 존 → D 드라이/스타일링 → E 계산대/EXIT)
// · 문 5개가 구역 경계를 막고 있음: 문 1~4는 내부 경계(잠김), 문 5는 동쪽 벽 EXIT 문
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
  'salon.battle': R('⚔️ 배틀 모드 · 문당 20초', '⚔️ Battle mode · 20s per door', '⚔️ バトルモード・ドアごと20秒', '⚔️ 对战模式 · 每扇门20秒', '⚔️ Chế độ đấu · 20 giây mỗi cửa', '⚔️ Mode duel · 20 dtk per pintu', '⚔️ Modo batalla · 20 s por puerta'),
  'salon.solo': R('🌱 혼자 연습 모드', '🌱 Solo practice', '🌱 ひとり練習モード', '🌱 单人练习模式', '🌱 Luyện tập một mình', '🌱 Latihan sendiri', '🌱 Práctica en solitario'),
  'salon.soloShort': R('🌱 연습', '🌱 Solo', '🌱 練習', '🌱 练习', '🌱 Luyện', '🌱 Latihan', '🌱 Práctica'),
  'salon.battleShort': R('⚔️ 배틀', '⚔️ Battle', '⚔️ バトル', '⚔️ 对战', '⚔️ Đấu', '⚔️ Duel', '⚔️ Batalla'),
  'salon.distTop': R('🧭 {n}번 문({zone})까지 {dist}m', '🧭 Door {n} ({zone}) · {dist}m', '🧭 {n}番ドア（{zone}）まで {dist}m', '🧭 距{n}号门（{zone}）{dist}m', '🧭 Cửa {n} ({zone}) · {dist}m', '🧭 Pintu {n} ({zone}) · {dist}m', '🧭 Puerta {n} ({zone}) · {dist}m'),
  'salon.arrivedTop': R('🚪 {n}번 문 도착! 문제를 풀어 주세요', '🚪 Door {n} reached! Solve the quiz', '🚪 {n}番ドアに到着！問題を解こう', '🚪 到达{n}号门！请答题', '🚪 Đã đến cửa {n}! Hãy giải câu đố', '🚪 Sampai di pintu {n}! Jawab soalnya', '🚪 ¡Llegaste a la puerta {n}! Resuelve el reto'),
  'salon.nextZoneExit': R('EXIT 밖', 'Outside EXIT', 'EXITの外', 'EXIT 外面', 'Ngoài EXIT', 'Luar EXIT', 'Fuera del EXIT'),
  'salon.buffAuto': R('🚶 자동 안내', '🚶 Auto-guided', '🚶 自動案内', '🚶 自动引导', '🚶 Dẫn đường tự động', '🚶 Pemandu otomatis', '🚶 Guía automática'),
  'salon.timerLeft': R('⏰ {s}초', '⏰ {s}s', '⏰ {s}秒', '⏰ {s}秒', '⏰ {s} giây', '⏰ {s} dtk', '⏰ {s} s'),
  'salon.hintOn': R('⏰ 20초 경과 · 힌트 ON', '⏰ 20s passed · hint ON', '⏰ 20秒経過・ヒントON', '⏰ 过了20秒 · 提示 ON', '⏰ Quá 20 giây · bật gợi ý', '⏰ Lewat 20 dtk · petunjuk ON', '⏰ Pasaron 20 s · pista ON'),
  'salon.timeout': R('⏰ 시간 초과! 0점 · 다음 문으로', '⏰ Time up! 0 pts · next door', '⏰ 時間切れ！0点・次のドアへ', '⏰ 超时！0分 · 下一扇门', '⏰ Hết giờ! 0 điểm · cửa tiếp theo', '⏰ Waktu habis! 0 poin · pintu berikutnya', '⏰ ¡Tiempo agotado! 0 pts · siguiente puerta'),

  // 구역
  'zone.A': R('입구 리셉션', 'Entrance Reception', '入口受付', '入口接待处', 'Lễ tân cửa vào', 'Resepsionis Masuk', 'Recepción de entrada'),
  'zone.B': R('샴푸실', 'Shampoo Room', 'シャンプー室', '洗头区', 'Phòng gội đầu', 'Ruang Keramas', 'Sala de lavado'),
  'zone.C': R('커트 존', 'Cut Zone', 'カットゾーン', '剪发区', 'Khu cắt tóc', 'Area Potong', 'Zona de corte'),
  'zone.D': R('드라이 · 스타일링 존', 'Dry & Styling Zone', 'ドライ・スタイリングゾーン', '吹风造型区', 'Khu sấy & tạo kiểu', 'Area Pengeringan & Styling', 'Zona de secado y peinado'),
  'zone.E': R('계산대 · EXIT', 'Counter · EXIT', '会計・EXIT', '收银台 · EXIT', 'Thu ngân · EXIT', 'Kasir · EXIT', 'Caja · EXIT'),

  'door.n': R('{n}번 문', 'Door {n}', '{n}番ドア', '{n}号门', 'Cửa {n}', 'Pintu {n}', 'Puerta {n}'),

  // 미니게임 종류
  'game.meaning': R('뜻 고르기', 'Meaning', '意味を選ぶ', '选择意思', 'Chọn nghĩa', 'Pilih arti', 'Elegir significado'),
  'game.blank': R('빈칸 채우기', 'Fill the blank', '空欄うめ', '填空', 'Điền vào chỗ trống', 'Isi rumpang', 'Completar el espacio'),
  'game.order': R('문장 나열', 'Sentence order', '文の並べ替え', '句子排序', 'Sắp xếp câu', 'Susun kalimat', 'Ordenar la frase'),
  'game.listen': R('듣기 고르기', 'Listening', '聞いて選ぶ', '听音选择', 'Nghe chọn đáp án', 'Dengar lalu pilih', 'Escuchar y elegir'),
  'game.type': R('타이핑', 'Typing', 'タイピング', '打字', 'Gõ chữ', 'Mengetik', 'Escribir'),

  // 이동 안내 카드
  'guide.title': R('다음 목표: {n}번 문 · {zone}', 'Next goal: Door {n} · {zone}', '次の目標：{n}番ドア・{zone}', '下一目标：{n}号门 · {zone}', 'Mục tiêu tiếp theo: Cửa {n} · {zone}', 'Tujuan berikutnya: Pintu {n} · {zone}', 'Siguiente meta: Puerta {n} · {zone}'),
  'guide.sub': R('바닥 화살표를 따라 미로를 지나가요. 문 앞에서 문제를 풀면 문이 열려요!', 'Follow the floor arrows through the maze. Solve the quiz at the door to open it!', '床の矢印に沿って迷路を進み、ドアの前で問題を解くとドアが開きます！', '沿着地面箭头穿过迷宫，在门前答题就能开门！', 'Đi theo mũi tên trên sàn qua mê cung. Giải câu đố ở cửa để mở cửa!', 'Ikuti panah di lantai melewati labirin. Jawab soal di pintu untuk membukanya!', 'Sigue las flechas del suelo por el laberinto. ¡Resuelve el reto en la puerta para abrirla!'),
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
  'log.arrive': R('문 {n} 도착 · {game}', 'Door {n} reached · {game}', '{n}番ドアに到着・{game}', '到达{n}号门 · {game}', 'Đến cửa {n} · {game}', 'Sampai di pintu {n} · {game}', 'Llegaste a la puerta {n} · {game}'),
  'log.hint': R('문 {n} 힌트 사용', 'Door {n}: hint used', '{n}番ドア：ヒント使用', '{n}号门：使用提示', 'Cửa {n}: dùng gợi ý', 'Pintu {n}: pakai petunjuk', 'Puerta {n}: pista usada'),
  'log.pass': R('문 {n} 통과! +{pts}점', 'Door {n} cleared! +{pts} pts', '{n}番ドア突破！+{pts}点', '{n}号门通过！+{pts}分', 'Qua cửa {n}! +{pts} điểm', 'Lolos pintu {n}! +{pts} poin', '¡Puerta {n} superada! +{pts} pts'),
  'log.review': R('문 {n} 정답 공개로 통과 +{pts}점 · 🔄 나중에 복습', 'Door {n} passed with answer reveal +{pts} pts · 🔄 Review later', '{n}番ドア 正解公開で突破 +{pts}点・🔄 あとで復習', '{n}号门 看答案通过 +{pts}分 · 🔄 以后复习', 'Qua cửa {n} nhờ xem đáp án +{pts} điểm · 🔄 Ôn lại sau', 'Lolos pintu {n} dengan jawaban +{pts} poin · 🔄 Tinjau nanti', 'Puerta {n} superada con respuesta +{pts} pts · 🔄 Repasar después'),
  'log.timeout': R('문 {n} 시간 초과 · 0점 → 다음 문', 'Door {n} time up · 0 pts → next door', '{n}番ドア 時間切れ・0点 → 次のドア', '{n}号门 超时 · 0分 → 下一扇门', 'Cửa {n} hết giờ · 0 điểm → cửa tiếp theo', 'Pintu {n} waktu habis · 0 poin → pintu berikutnya', 'Puerta {n} tiempo agotado · 0 pts → siguiente puerta'),
  'log.timeHint': R('문 {n} 20초 경과 → 힌트 ON', 'Door {n}: 20s passed → hint ON', '{n}番ドア 20秒経過 → ヒントON', '{n}号门 过了20秒 → 提示 ON', 'Cửa {n} quá 20 giây → bật gợi ý', 'Pintu {n} lewat 20 dtk → petunjuk ON', 'Puerta {n}: pasaron 20 s → pista ON'),
  'log.open': R('문 {n} 열림! 🟢', 'Door {n} opened! 🟢', '{n}番ドアが開きました！🟢', '{n}号门已打开！🟢', 'Cửa {n} đã mở! 🟢', 'Pintu {n} terbuka! 🟢', '¡Puerta {n} abierta! 🟢'),
  'log.autoOn': R('🚶 자동 이동 ON — 다음 문까지 자동으로 걸어가요', '🚶 Auto move ON — walking to the next door', '🚶 自動移動ON — 次のドアまで自動で歩きます', '🚶 自动移动ON — 自动走到下一扇门', '🚶 Tự động đi ON — tự đi đến cửa tiếp theo', '🚶 Jalan otomatis ON — berjalan ke pintu berikutnya', '🚶 Avance automático ON — camina hasta la siguiente puerta'),
  'log.autoOff': R('🚶 자동 이동 OFF', '🚶 Auto move OFF', '🚶 自動移動OFF', '🚶 自动移动OFF', '🚶 Tự động đi OFF', '🚶 Jalan otomatis OFF', '🚶 Avance automático OFF'),
  'log.autoArrive': R('자동 안내 도착 — 문제는 직접 풀어요!', 'Auto-guided arrival — you solve the quiz!', '自動案内で到着 — 問題は自分で解こう！', '自动引导到达 — 题目要自己答哦！', 'Đã tự động đến — bạn tự giải câu đố nhé!', 'Tiba dengan pemandu otomatis — jawab sendiri ya!', '¡Llegada guiada — el reto lo resuelves tú!'),
  'log.autoBadge': R('🚶 자동 안내 완주', '🚶 Auto-guided clear', '🚶 自動案内で完走', '🚶 自动引导通关', '🚶 Hoàn thành có dẫn đường', '🚶 Tuntas dengan pemandu', '🚶 Completado con guía'),
  'log.demo': R('▶ AI 관전 데모 시작', '▶ AI demo started', '▶ AI観戦デモ開始', '▶ AI观战演示开始', '▶ Bắt đầu demo AI', '▶ Demo AI dimulai', '▶ Demo de IA iniciado'),
  'log.done': R('🏆 EXIT 탈출 성공! {score}점 · {time}', '🏆 EXIT escape complete! {score} pts · {time}', '🏆 EXIT脱出成功！{score}点・{time}', '🏆 EXIT 逃脱成功！{score}分 · {time}', '🏆 Thoát EXIT thành công! {score} điểm · {time}', '🏆 Berhasil kabur lewat EXIT! {score} poin · {time}', '¡🏆 Escape por el EXIT completado! {score} pts · {time}'),

  // 완료 화면
  'done.title': R('🏆 EXIT 탈출 성공!', '🏆 EXIT escape complete!', '🏆 EXIT脱出成功！', '🏆 EXIT 逃脱成功！', '🏆 Thoát EXIT thành công!', '🏆 Berhasil kabur lewat EXIT!', '¡🏆 Escape por el EXIT completado!'),
  'done.sub': R('미용실 미로 5개 문을 모두 통과했어요!', 'You cleared all 5 doors of the salon maze!', '美容室の迷路5つのドアを全部クリアしました！', '美发店迷宫的5扇门全部通过！', 'Bạn đã qua cả 5 cửa của mê cung tiệm tóc!', 'Kamu melewati semua 5 pintu labirin salon!', '¡Superaste las 5 puertas del laberinto del salón!'),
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
  'b.door': R('DOOR {n}/5', 'DOOR {n}/5', 'DOOR {n}/5', 'DOOR {n}/5', 'DOOR {n}/5', 'DOOR {n}/5', 'DOOR {n}/5'),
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
  'b.winSub': R('5개 문 모두 통과 · {score}점 · {time}', 'All 5 doors cleared · {score} pts · {time}', '5つのドアすべて突破・{score}点・{time}', '5扇门全部通过 · {score}分 · {time}', 'Qua cả 5 cửa · {score} điểm · {time}', 'Semua 5 pintu lolos · {score} poin · {time}', 'Las 5 puertas superadas · {score} pts · {time}'),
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
export const ZONE_EMOJI = { A: '🛎️', B: '🫧', C: '✂️', D: '💨', E: '💳' };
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
export const DOORS = [
  { n: 1, id: 'door1', game: 'meaning', zone: 'B', cellA: [1, 1], cellB: [2, 1], axis: 'v', x: -4, z: -3, swing: 1 },
  { n: 2, id: 'door2', game: 'blank', zone: 'C', cellA: [4, 0], cellB: [5, 0], axis: 'v', x: 2, z: -5, swing: 1 },
  { n: 3, id: 'door3', game: 'order', zone: 'D', cellA: [5, 2], cellB: [4, 2], axis: 'v', x: 2, z: -1, swing: -1 },
  { n: 4, id: 'door4', game: 'listen', zone: 'E', cellA: [4, 4], cellB: [5, 4], axis: 'v', x: 2, z: 3, swing: 1 },
  { n: 5, id: 'door5', game: 'type', zone: 'EXIT', cellA: [7, 4], cellB: null, axis: 'exit', x: 8, z: 3, swing: 1 },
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

// ---------- 문 1개당 미니게임 5종 ----------
// · 정답은 언제나 1개 (answer/accept 로만 판정) · options 는 렌더 시 섞음
export const QUIZZES = [
  {
    n: 1, game: 'meaning',
    ko: '머리를 자르러 왔어요',
    say: '머리를 자르러 왔어요',
    meaning: R('머리를 자르러 왔어요', 'I came to get a haircut', '髪を切りに来ました', '我来剪头发', 'Tôi đến để cắt tóc', 'Saya datang untuk potong rambut', 'Vine a cortarme el pelo'),
    options: [
      { tr: R('머리를 자르러 왔어요', 'I came to get a haircut', '髪を切りに来ました', '我来剪头发', 'Tôi đến để cắt tóc', 'Saya datang untuk potong rambut', 'Vine a cortarme el pelo'), correct: true },
      { tr: R('머리를 감으러 왔어요', 'I came to wash my hair', '髪を洗いに来ました', '我来洗头', 'Tôi đến để gội đầu', 'Saya datang untuk keramas', 'Vine a lavarme el pelo') },
      { tr: R('머리를 말리러 왔어요', 'I came to dry my hair', '髪を乾かしに来ました', '我来吹头发', 'Tôi đến để sấy tóc', 'Saya datang untuk mengeringkan rambut', 'Vine a secarme el pelo') },
    ],
    hint: R('머리 = hair · 자르다 = cut → "머리를 자르러 왔어요"', '머리 = hair · 자르다 = to cut · -(으)러 왔어요 = "came to…" → "I came to get a haircut"', '머리＝髪・자르다＝切る・-(으)러 왔어요＝〜しに来ました', '머리＝头发 · 자르다＝剪 · -(으)러 왔어요＝为了…来 → “我来剪头发”', '머리 = tóc · 자르다 = cắt · -(으)러 왔어요 = đến để… → “Tôi đến để cắt tóc”', '머리 = rambut · 자르다 = potong · -(으)러 왔어요 = datang untuk… → “Saya datang untuk potong rambut”', '머리 = pelo · 자르다 = cortar · -(으)러 왔어요 = vine a… → “Vine a cortarme el pelo”'),
  },
  {
    n: 2, game: 'blank',
    show: '머리를 [ ___ ] 주세요',
    ko: '머리를 감아 주세요',
    say: '머리를 감아 주세요',
    meaning: R('머리를 감아 주세요', 'Please wash my hair', '髪を洗ってください', '请帮我洗头', 'Hãy gội đầu cho tôi', 'Tolong keramas rambut saya', 'Lávenme el pelo, por favor'),
    options: [
      { ko: '감아', tr: R('감아 (물로 씻어요 🫧)', '감아 — wash (with water)', '감아（水で洗う）', '감아（用水洗）', '감아 (gội bằng nước)', '감아 (cuci dengan air)', '감아 (lavar con agua)'), correct: true },
      { ko: '잘라', tr: R('잘라 (가위로 잘라요 ✂️)', '잘라 — cut (with scissors)', '잘라（はさみで切る）', '잘라（用剪刀剪）', '잘라 (cắt bằng kéo)', '잘라 (potong dengan gunting)', '잘라 (cortar con tijeras)') },
      { ko: '먹어', tr: R('먹어 (음식을 먹어요 🍽️)', '먹어 — eat (food)', '먹어（食べる）', '먹어（吃东西）', '먹어 (ăn)', '먹어 (makan)', '먹어 (comer)') },
    ],
    hint: R('여기는 샴푸실이에요! 머리를 물로 씻을 때 쓰는 말은 "감아"예요', 'This is the shampoo room! The word for washing with water is 감아 (wash)', 'ここはシャンプー室！水で洗うときの言葉は「감아」', '这里是洗头区！用水洗头用“감아”', 'Đây là phòng gội đầu! Từ để gội bằng nước là 감아', 'Ini ruang keramas! Kata untuk mencuci dengan air adalah 감아', '¡Es la sala de lavado! La palabra para lavar con agua es 감아'),
  },
  {
    n: 3, game: 'order',
    ko: '짧게 잘라 주세요',
    say: '짧게 잘라 주세요',
    tiles: ['짧게', '잘라', '주세요'],
    meaning: R('짧게 잘라 주세요', 'Please cut it short', '短く切ってください', '请剪短一点', 'Hãy cắt ngắn cho tôi', 'Tolong potong pendek', 'Córtenlo corto, por favor'),
    hint: R('얼마나? → 동작 → 주세요 순서! 첫 블록은 "짧게"예요', 'How short? → action → please. Start with 짧게 and end with 주세요', 'どのくらい？→ 動作 → ください の順。最初は「짧게」', '多短？→ 动作 → 请 的顺序！第一块是“짧게”', 'Ngắn thế nào? → động tác → hãy. Khối đầu là 짧게', 'Seberapa pendek? → aksi → tolong. Balok pertama 짧게', '¿Qué tan corto? → acción → por favor. El primer bloque es 짧게'),
  },
  {
    n: 4, game: 'listen',
    ko: '머리를 말려 주세요',
    say: '머리를 말려 주세요',
    meaning: R('머리를 말려 주세요', 'Please dry my hair', '髪を乾かしてください', '请帮我吹干头发', 'Hãy sấy tóc cho tôi', 'Tolong keringkan rambut saya', 'Séquenme el pelo, por favor'),
    options: [
      { ko: '머리를 말려 주세요', tr: R('머리를 말려 주세요 (드라이)', '머리를 말려 주세요 — dry my hair', '머리를 말려 주세요（ドライ）', '머리를 말려 주세요（吹干）', '머리를 말려 주세요 (sấy khô)', '머리를 말려 주세요 (keringkan)', '머리를 말려 주세요 (secar)'), correct: true },
      { ko: '머리를 감아 주세요', tr: R('머리를 감아 주세요 (샴푸)', '머리를 감아 주세요 — wash my hair', '머리를 감아 주세요（シャンプー）', '머리를 감아 주세요（洗头）', '머리를 감아 주세요 (gội đầu)', '머리를 감아 주세요 (keramas)', '머리를 감아 주세요 (lavar)') },
      { ko: '머리를 잘라 주세요', tr: R('머리를 잘라 주세요 (커트)', '머리를 잘라 주세요 — cut my hair', '머리를 잘라 주세요（カット）', '머리를 잘라 주세요（剪发）', '머리를 잘라 주세요 (cắt tóc)', '머리를 잘라 주세요 (potong)', '머리를 잘라 주세요 (cortar)') },
    ],
    hint: R('"말려"는 드라이기로 머리를 마르게 하는 거예요 (dry)', '말려 means to dry with a hair dryer', '「말려」はドライヤーで乾かすこと', '“말려”是用吹风机吹干', '“말려” là sấy khô bằng máy sấy', '“말려” berarti mengeringkan dengan pengering rambut', '“말려” es secar con el secador'),
  },
  {
    n: 5, game: 'type',
    ko: '얼마예요?',
    say: '얼마예요?',
    meaning: R('얼마예요?', 'How much is it?', 'いくらですか？', '多少钱？', 'Bao nhiêu tiền?', 'Berapa harganya?', '¿Cuánto cuesta?'),
    accept: ['얼마예요', '얼마에요'],
    chips: ['얼', '마', '예', '요'],
    hint: R('첫 글자는 "얼", 마지막은 "요?"예요 → 얼마예요?', 'Starts with 얼 and ends with 요? → 얼마예요?', '最初は「얼」、最後は「요？」→ 얼마예요?', '第一个字是“얼”，最后是“요?” → 얼마예요?', 'Bắt đầu bằng 얼, kết thúc bằng 요? → 얼마예요?', 'Mulai dengan 얼, diakhiri 요? → 얼마예요?', 'Empieza con 얼 y termina en 요? → 얼마예요?'),
    hint2: R('정답은 "얼마예요?" — 가격을 물어볼 때 쓰는 말이에요', 'The answer is "얼마예요?" — used to ask the price', '正解は「얼마예요?」— 値段を聞くときの言葉', '答案是“얼마예요?”——问价格时说的话', 'Đáp án là “얼마예요?” — câu hỏi giá tiền', 'Jawabannya “얼마예요?” — untuk menanyakan harga', 'La respuesta es “얼마예요?” — para preguntar el precio'),
  },
];

export function quizForDoor(n) { return QUIZZES.find((q) => q.n === n) || null; }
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
