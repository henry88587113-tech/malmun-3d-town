// 말문클릭 3D 한국어 타운 — 🏛️ TOPIK 실전 시험장 3D 데이터 (3구역 · 15문제 = 듣기 5 + 읽기·빈칸 10 · 7개국어)
// · 실제 문제: /workspace/korean-click-flow/src/data/koreanTopikQuestions.js 의 TOPIK I·II 71문항 중 30문항을 그대로 가져와(srcId 보존)
//   시험장용으로 7개국어 번역·힌트·해설·듣기 지문만 깨끗하게 보강했습니다. (가짜 랜덤 문제 0)
// · 3개 구역: A 입구·수험표 확인(🎫 급수 선택) → B 듣기 구역(🎧 5문항) → C 읽기·빈칸 구역(📝 10문항: 읽기 데스크 1·2) → 합격증 발급 데스크(🎓 결과)
// · 8×6 칸(칸 2m = 16m × 12m) 밝은 시험장 홀 · 게이트 2개(입장 게이트·읽기 구역 게이트) · 문 앞 도착 판정
// · 훈련 모드(기본) / 배틀 모드 ?mode=battle · ?tournament=1 (자동 이동 금지 · 문제당 20초)
import { getLang } from '../core/i18n.js';

// ---------- 7개국어 (KO · EN · JA · ZH · VI · ID · ES) ----------
export const LANG_IDX = { ko: 0, en: 1, ja: 2, zh: 3, vi: 4, id: 5, es: 6 };
const R = (ko, en, ja, zh, vi, id, es) => [ko, en, ja, zh, vi, id, es];

export const TOPIK_I18N = {
  // 상단 · 공통
  'topik.title': R('🏛️ TOPIK 실전 시험장 3D', '🏛️ TOPIK Real Exam Hall 3D', '🏛️ TOPIK実戦試験場 3D', '🏛️ TOPIK实战考场 3D', '🏛️ Phòng thi TOPIK thực chiến 3D', '🏛️ Ruang Ujian TOPIK 3D', '🏛️ Sala de examen TOPIK 3D'),
  'topik.broadcastOpen': R('📺 중계화면 열기', '📺 Open broadcast', '📺 中継画面を開く', '📺 打开直播画面', '📺 Mở màn hình truyền hình', '📺 Buka siaran', '📺 Abrir transmisión'),
  'topik.zoneQ': R('구역 {z}/3 · {name} {q}/{total}', 'Zone {z}/3 · {name} {q}/{total}', 'エリア {z}/3・{name} {q}/{total}', '区域 {z}/3 · {name} 第 {q}/{total} 题', 'Khu {z}/3 · {name} {q}/{total}', 'Area {z}/3 · {name} {q}/{total}', 'Zona {z}/3 · {name} {q}/{total}'),
  'topik.battle': R('⚔️ 배틀 모드 · 문제당 20초', '⚔️ Battle mode · 20s per question', '⚔️ バトルモード・問題ごと20秒', '⚔️ 对战模式 · 每题20秒', '⚔️ Chế độ đấu · 20 giây mỗi câu', '⚔️ Mode duel · 20 dtk per soal', '⚔️ Modo batalla · 20 s por pregunta'),
  'topik.battleShort': R('⚔️ 배틀', '⚔️ Battle', '⚔️ バトル', '⚔️ 对战', '⚔️ Đấu', '⚔️ Duel', '⚔️ Batalla'),
  'topik.solo': R('🌱 혼자 연습 모드', '🌱 Solo practice', '🌱 ひとり練習モード', '🌱 单人练习模式', '🌱 Luyện tập một mình', '🌱 Latihan sendiri', '🌱 Práctica en solitario'),
  'topik.soloShort': R('🌱 연습', '🌱 Solo', '🌱 練習', '🌱 练习', '🌱 Luyện', '🌱 Latihan', '🌱 Práctica'),
  'topik.distTop': R('🧭 {name}까지 {dist}m', '🧭 {name} · {dist}m', '🧭 {name}まで {dist}m', '🧭 距{name} {dist}m', '🧭 Đến {name} · {dist}m', '🧭 Ke {name} · {dist}m', '🧭 A {name} · {dist}m'),
  'topik.arrivedTop': R('🎯 {name} 도착! · 구역 {z}/3 · {q}/{total}', '🎯 {name} reached! · Zone {z}/3 · {q}/{total}', '🎯 {name}に到着！・エリア {z}/3・{q}/{total}', '🎯 到达{name}！· 区域 {z}/3 · 第 {q}/{total} 题', '🎯 Đã đến {name}! · Khu {z}/3 · {q}/{total}', '🎯 Sampai di {name}! · Area {z}/3 · {q}/{total}', '🎯 ¡En {name}! · Zona {z}/3 · {q}/{total}'),
  'topik.timerLeft': R('⏰ {s}초', '⏰ {s}s', '⏰ {s}秒', '⏰ {s}秒', '⏰ {s} giây', '⏰ {s} dtk', '⏰ {s} s'),
  'topik.hintOn': R('⏰ 20초 경과 · 힌트 ON', '⏰ 20s passed · hint ON', '⏰ 20秒経過・ヒントON', '⏰ 过了20秒 · 提示 ON', '⏰ Quá 20 giây · bật gợi ý', '⏰ Lewat 20 dtk · petunjuk ON', '⏰ Pasaron 20 s · pista ON'),
  'topik.timeout': R('⏰ 시간 초과! 0점 · 다음 문제로', '⏰ Time up! 0 pts · next question', '⏰ 時間切れ！0点・次の問題へ', '⏰ 超时！0分 · 下一题', '⏰ Hết giờ! 0 điểm · câu tiếp theo', '⏰ Waktu habis! 0 poin · soal berikutnya', '⏰ ¡Tiempo agotado! 0 pts · siguiente pregunta'),

  // 구역
  'zone.A': R('입구 · 수험표 확인', 'Entrance · Ticket Check', '入口・受験票確認', '入口 · 准考证确认', 'Lối vào · Kiểm tra phiếu dự thi', 'Pintu Masuk · Cek Kartu Ujian', 'Entrada · Control de ficha'),
  'zone.B': R('듣기 구역', 'Listening Zone', 'リスニング区域', '听力区', 'Khu nghe', 'Area Mendengarkan', 'Zona de escucha'),
  'zone.C': R('읽기·빈칸 구역', 'Reading & Blank Zone', '読解・穴埋め区域', '阅读·填空区', 'Khu đọc hiểu · Điền trống', 'Area Membaca & Rumpang', 'Zona de lectura y completar'),

  // 체크포인트(장소) · 게이트
  'cp.ticket': R('수험표 데스크', 'Exam Ticket Desk', '受験票デスク', '准考证领取台', 'Bàn phát phiếu dự thi', 'Meja Kartu Ujian', 'Mesa de ficha de examen'),
  'cp.listen': R('듣기 구역 단상', 'Listening Podium', 'リスニング演台', '听力区讲台', 'Bục nghe', 'Podium Mendengarkan', 'Podio de escucha'),
  'cp.read1': R('읽기 데스크 1', 'Reading Desk 1', '読解デスク 1', '阅读桌 1', 'Bàn đọc 1', 'Meja Membaca 1', 'Mesa de lectura 1'),
  'cp.read2': R('읽기 데스크 2', 'Reading Desk 2', '読解デスク 2', '阅读桌 2', 'Bàn đọc 2', 'Meja Membaca 2', 'Mesa de lectura 2'),
  'cp.cert': R('합격증 발급 데스크', 'Result Certificate Desk', '結果証明書デスク', '成绩证明发放台', 'Bàn phát giấy chứng nhận kết quả', 'Meja Sertifikat Hasil', 'Mesa de certificado de resultado'),
  'gate.1': R('입장 게이트', 'Entry Gate', '入場ゲート', '入场闸门', 'Cổng vào', 'Gerbang Masuk', 'Puerta de entrada'),
  'gate.2': R('읽기 구역 게이트', 'Reading Zone Gate', '読解区域ゲート', '阅读区闸门', 'Cổng khu đọc', 'Gerbang Area Membaca', 'Puerta de la zona de lectura'),

  // 이동 안내 카드
  'guide.title': R('다음 목표: {name}', 'Next goal: {name}', '次の目標：{name}', '下一目标：{name}', 'Mục tiêu tiếp theo: {name}', 'Tujuan berikutnya: {name}', 'Siguiente meta: {name}'),
  'guide.sub': R('바닥 화살표를 따라 시험장을 지나가요. 목표에 도착하면 문제가 열려요!', 'Follow the floor arrows through the exam hall. Reach the goal and the questions open!', '床の矢印に沿って試験場を進みます。目標に着くと問題が開きます！', '沿着地面箭头穿过考场，到达目标就会弹出题目！', 'Đi theo mũi tên trên sàn qua phòng thi. Đến nơi là câu hỏi mở ra!', 'Ikuti panah di lantai melewati ruang ujian. Sampai di tujuan, soalnya terbuka!', 'Sigue las flechas del suelo por la sala de examen. ¡Al llegar se abren las preguntas!'),
  'guide.go': R('🧭 바로 안내 (걸어가기)', '🧭 Guide me (walk)', '🧭 案内する（歩く）', '🧭 带我去（走路）', '🧭 Dẫn đường (đi bộ)', '🧭 Antar saya (jalan)', '🧭 Guiarme (caminar)'),
  'guide.auto': R('🚶 자동 이동', '🚶 Auto move', '🚶 自動移動', '🚶 自动移动', '🚶 Tự động đi', '🚶 Jalan otomatis', '🚶 Avance automático'),
  'guide.autoOn': R('🚶 자동 이동 ON', '🚶 Auto move ON', '🚶 自動移動 ON', '🚶 自动移动 ON', '🚶 Tự động đi ON', '🚶 Jalan otomatis ON', '🚶 Avance automático ON'),
  'guide.autoOff': R('🚶 자동 이동 OFF', '🚶 Auto move OFF', '🚶 自動移動 OFF', '🚶 自动移动 OFF', '🚶 Tự động đi OFF', '🚶 Jalan otomatis OFF', '🚶 Avance automático OFF'),
  'guide.autoTip': R('벽과 책상을 피해 다음 장소까지 자동으로 걸어가요 · 문제는 내가 직접 풀어요!', 'Walks to the next stop without hitting walls or desks · you answer every question yourself!', '壁や机を避けて次の場所まで自動で歩きます・問題は自分で解きます！', '自动绕开墙壁和课桌走到下一站 · 题目要自己答哦！', 'Tự đi đến điểm tiếp theo mà không đụng tường hay bàn · bạn tự trả lời câu hỏi nhé!', 'Berjalan ke titik berikutnya tanpa menabrak dinding atau meja · kamu sendiri yang menjawab!', 'Camina hasta el siguiente punto esquivando muros y pupitres · ¡las preguntas las respondes tú!'),
  'guide.arrivedBanner': R('🎯 도착! 이제 문제를 풀어 보세요', '🎯 Arrived! Now solve the questions', '🎯 到着！さあ解きましょう', '🎯 到了！开始答题吧', '🎯 Đã đến! Giờ làm bài nhé', '🎯 Sampai! Sekarang jawab soalnya', '🎯 ¡Llegaste! Ahora responde'),
  'guide.hintChip': R('💡 막히면 화면 아래 힌트를 따라 눌러도 돼요', '💡 Stuck? Follow the hint below and tap to continue', '💡 困ったら下のヒントを押して進めます', '💡 卡住时按下面的提示继续', '💡 Bí quá? Cứ theo gợi ý bên dưới mà bấm tiếp nhé', '💡 Bingung? Ikuti petunjuk di bawah lalu ketuk untuk lanjut', '💡 ¿Atascado? Sigue la pista de abajo y toca para avanzar'),
  'guide.flow': R('시험 흐름', 'Exam flow', '試験の流れ', '考试流程', 'Quy trình thi', 'Alur ujian', 'Flujo del examen'),
  'guide.step1': R('🎫 수험표', '🎫 Ticket', '🎫 受験票', '🎫 准考证', '🎫 Phiếu dự thi', '🎫 Kartu ujian', '🎫 Ficha'),
  'guide.step2': R('🎧 듣기 5', '🎧 Listening 5', '🎧 リスニング 5', '🎧 听力 5', '🎧 Nghe 5', '🎧 Dengar 5', '🎧 Escucha 5'),
  'guide.step3': R('📝 읽기·빈칸 10', '📝 Reading 10', '📝 読解・穴埋め 10', '📝 阅读·填空 10', '📝 Đọc · điền trống 10', '📝 Baca · rumpang 10', '📝 Lectura · completar 10'),
  'guide.step4': R('🎓 결과 확인', '🎓 Result', '🎓 結果確認', '🎓 查看结果', '🎓 Xem kết quả', '🎓 Lihat hasil', '🎓 Ver resultado'),

  // 수험표 (급수 선택)
  'ticket.title': R('🎫 수험표 받기 — 급수를 고르세요', '🎫 Get your exam ticket — choose your level', '🎫 受験票を受け取る — 級を選びましょう', '🎫 领取准考证 — 请选择等级', '🎫 Nhận phiếu dự thi — chọn cấp độ', '🎫 Ambil kartu ujian — pilih level', '🎫 Recoge tu ficha — elige el nivel'),
  'ticket.sub': R('실제 TOPIK I·II 문제은행에서 고른 15문제(듣기 5 + 읽기·빈칸 10)가 출제됩니다.', '15 real TOPIK I·II questions (5 listening + 10 reading/blank) are waiting for you.', '実際のTOPIK I・II問題集から選んだ15問（リスニング5＋読解・穴埋め10）が出題されます。', '从真实 TOPIK I·II 题库中抽取 15 题（听力 5 + 阅读·填空 10）。', '15 câu TOPIK I·II thật (5 nghe + 10 đọc/điền trống) đang chờ bạn.', '15 soal TOPIK I·II asli (5 mendengar + 10 membaca/rumpang) menantimu.', '15 preguntas reales de TOPIK I·II (5 de escucha + 10 de lectura/completar) te esperan.'),
  'ticket.topik1': R('TOPIK I (초급 1~2급)', 'TOPIK I (Beginner · Grades 1–2)', 'TOPIK I（初級 1〜2級）', 'TOPIK I（初级 1~2级）', 'TOPIK I (Sơ cấp · cấp 1–2)', 'TOPIK I (Pemula · level 1–2)', 'TOPIK I (Principiante · niveles 1–2)'),
  'ticket.topik1d': R('초급 어휘·문법 · 듣기 5 + 읽기 10', 'Beginner vocabulary & grammar · 5 listening + 10 reading', '初級語彙・文法・リスニング5＋読解10', '初级词汇·语法 · 听力 5 + 阅读 10', 'Từ vựng · ngữ pháp sơ cấp · nghe 5 + đọc 10', 'Kosakata & tata bahasa pemula · dengar 5 + baca 10', 'Vocabulario y gramática principiante · 5 escucha + 10 lectura'),
  'ticket.topik2': R('TOPIK II (중급 3~6급)', 'TOPIK II (Intermediate–Advanced · Grades 3–6)', 'TOPIK II（中級 3〜6級）', 'TOPIK II（中级 3~6级）', 'TOPIK II (Trung–Cao cấp · cấp 3–6)', 'TOPIK II (Menengah–Mahir · level 3–6)', 'TOPIK II (Intermedio–Avanzado · niveles 3–6)'),
  'ticket.topik2d': R('중·고급 어휘·문법·독해 · 듣기 5 + 읽기 10', 'Intermediate & advanced vocabulary, grammar, reading · 5 listening + 10 reading', '中・上級の語彙・文法・読解・リスニング5＋読解10', '中高级词汇·语法·阅读 · 听力 5 + 阅读 10', 'Từ vựng, ngữ pháp, đọc hiểu trung–cao cấp · nghe 5 + đọc 10', 'Kosakata, tata bahasa, bacaan menengah–mahir · dengar 5 + baca 10', 'Vocabulario, gramática y lectura intermedio–avanzado · 5 escucha + 10 lectura'),
  'ticket.noHurry': R('천천히 골라도 돼요. 문제는 시작한 뒤에 하나씩 풀어요.', 'Take your time. You solve the questions one by one after starting.', 'ゆっくり選んで大丈夫です。問題は始めてから1つずつ解きます。', '慢慢选就好，开始后一题一题答。', 'Cứ từ từ chọn. Bắt đầu xong mới làm từng câu một.', 'Santai saja memilih. Setelah mulai, kamu menjawab satu per satu.', 'Tómate tu tiempo. Empiezas a responder una por una tras elegir.'),
  'ticket.chosen': R('🎫 수험표 발급 완료 · {track}', '🎫 Exam ticket issued · {track}', '🎫 受験票発行完了・{track}', '🎫 准考证已发放 · {track}', '🎫 Đã phát phiếu dự thi · {track}', '🎫 Kartu ujian terbit · {track}', '🎫 Ficha emitida · {track}'),
  'ticket.quick': R('빠른 수험표 받기', 'Quick ticket', 'クイック受験票', '快速领取准考证', 'Nhận phiếu nhanh', 'Kartu ujian cepat', 'Ficha rápida'),

  // 퀴즈
  'quiz.listenPrompt': R('🔊 음성을 듣고 알맞은 답을 고르세요', '🔊 Listen and choose the right answer', '🔊 音声を聞いて正しい答えを選びましょう', '🔊 听录音，选择正确答案', '🔊 Nghe và chọn đáp án đúng', '🔊 Dengarkan dan pilih jawaban yang tepat', '🔊 Escucha y elige la respuesta correcta'),
  'quiz.choicePrompt': R('알맞은 답을 고르세요', 'Choose the right answer', '正しい答えを選びましょう', '请选择正确答案', 'Chọn đáp án đúng', 'Pilih jawaban yang tepat', 'Elige la respuesta correcta'),
  'quiz.passagePrompt': R('글을 읽고 알맞은 답을 고르세요', 'Read the passage and choose the right answer', '文章を読んで正しい答えを選びましょう', '读文章，选择正确答案', 'Đọc đoạn văn và chọn đáp án đúng', 'Baca teks dan pilih jawaban yang tepat', 'Lee el texto y elige la respuesta correcta'),
  'quiz.orderPrompt': R('단어를 순서대로 눌러 문장을 완성하세요', 'Tap the blocks in order to make the sentence', 'ブロックを順に押して文を完成させましょう', '按顺序点击词块组成句子', 'Bấm các khối theo thứ tự để tạo câu', 'Ketuk balok secara berurutan untuk membuat kalimat', 'Toca los bloques en orden para formar la frase'),
  'quiz.listen': R('🔊 듣기', '🔊 Listen', '🔊 聞く', '🔊 听', '🔊 Nghe', '🔊 Dengar', '🔊 Escuchar'),
  'quiz.listenAgain': R('🔊 다시 듣기', '🔊 Play again', '🔊 もう一度聞く', '🔊 再听一次', '🔊 Nghe lại', '🔊 Dengar lagi', '🔊 Escuchar de nuevo'),
  'quiz.listenSlow': R('🐢 0.75x 느리게 듣기', '🐢 0.75x slow', '🐢 0.75倍ゆっくり', '🐢 0.75倍慢速', '🐢 0.75x chậm', '🐢 0.75x pelan', '🐢 0.75x lento'),
  'quiz.listenNormal': R('🔊 1.0x 보통', '🔊 1.0x normal', '🔊 1.0倍ふつう', '🔊 1.0倍正常', '🔊 1.0x bình thường', '🔊 1.0x normal', '🔊 1.0x normal'),
  'quiz.transcript': R('📝 듣기 지문', '📝 Listening script', '📝 リスニング原稿', '📝 听力原文', '📝 Lời thoại nghe', '📝 Transkrip audio', '📝 Transcripción de audio'),
  'quiz.trLabel': R('🔎 문제 해석', '🔎 Translation', '🔎 問題の訳', '🔎 题目翻译', '🔎 Dịch nghĩa', '🔎 Terjemahan', '🔎 Traducción'),
  'quiz.choiceTr': R('🔎 보기 뜻', '🔎 Word meanings', '🔎 選択肢の意味', '🔎 选项含义', '🔎 Nghĩa các lựa chọn', '🔎 Arti pilihan', '🔎 Significado de opciones'),
  'quiz.hint': R('💡 힌트', '💡 Hint', '💡 ヒント', '💡 提示', '💡 Gợi ý', '💡 Petunjuk', '💡 Pista'),
  'quiz.answer': R('정답', 'Answer', '正解', '正确答案', 'Đáp án', 'Jawaban', 'Respuesta'),
  'quiz.why': R('💡 해설', '💡 Explanation', '💡 解説', '💡 解析', '💡 Giải thích', '💡 Penjelasan', '💡 Explicación'),
  'quiz.correct': R('정답! 🎉 다음으로!', 'Correct! 🎉 Next!', '正解！🎉 次へ！', '答对了！🎉 继续！', 'Chính xác! 🎉 Tiếp nhé!', 'Benar! 🎉 Lanjut!', '¡Correcto! 🎉 ¡Sigue!'),
  'quiz.correctNext': R('정답! 🎉 다음 문제로!', 'Correct! 🎉 Next question!', '正解！🎉 次の問題へ！', '答对了！🎉 下一题！', 'Chính xác! 🎉 Câu tiếp theo!', 'Benar! 🎉 Soal berikutnya!', '¡Correcto! 🎉 ¡Siguiente pregunta!'),
  'quiz.wrong1': R('아쉬워요! 힌트를 볼까요?', 'Not quite! Here is a hint', 'おしい！ヒントを見よう', '差一点！看看提示吧', 'Suýt đúng rồi! Xem gợi ý nhé', 'Hampir benar! Lihat petunjuknya', '¡Casi! Mira la pista'),
  'quiz.wrong2': R('괜찮아요! 정답과 해설을 알려 줄게요', 'It is okay! Here is the answer and explanation', '大丈夫！正解と解説を教えるね', '没关系！告诉你正确答案和解析', 'Không sao! Đây là đáp án và giải thích', 'Tidak apa-apa! Ini jawaban dan penjelasannya', '¡No pasa nada! Aquí está la respuesta y la explicación'),
  'quiz.follow': R('👉 정답 확인하고 다음으로', '👉 Follow the answer & continue', '👉 正解を確認して次へ', '👉 看答案并继续', '👉 Xem đáp án và tiếp tục', '👉 Lihat jawaban lalu lanjut', '👉 Ver respuesta y continuar'),
  'quiz.reviewLater': R('🔄 오답노트에 저장', '🔄 Saved to wrong-answer notebook', '🔄 復習ノートに保存', '🔄 存入错题本', '🔄 Đã lưu vào sổ câu sai', '🔄 Disimpan ke buku kesalahan', '🔄 Guardado en el cuaderno de errores'),
  'quiz.answerIs': R('정답: {ans}', 'Answer: {ans}', '正解：{ans}', '正确答案：{ans}', 'Đáp án: {ans}', 'Jawaban: {ans}', 'Respuesta: {ans}'),
  'quiz.tryAgain': R('다시 골라 보세요', 'Try again', 'もう一度選ぼう', '再选一次', 'Chọn lại nhé', 'Coba pilih lagi', 'Elige otra vez'),
  'quiz.passSentence': R('문장 완성! {s}', 'Sentence complete! {s}', '文が完成！{s}', '句子完成！{s}', 'Hoàn thành câu! {s}', 'Kalimat lengkap! {s}', '¡Frase completa! {s}'),
  'quiz.zoneCleared': R('🎉 이 구역 완료! 다음 구역으로 →', '🎉 Zone cleared! On to the next zone →', '🎉 このエリア完了！次のエリアへ →', '🎉 本区域完成！前往下一区域 →', '🎉 Xong khu này! Sang khu tiếp theo →', '🎉 Area selesai! Lanjut area berikutnya →', '🎉 ¡Zona completada! A la siguiente zona →'),
  'quiz.listenAutoNote': R('음성이 자동으로 나와요 · 안 들리면 🔊 버튼을 눌러요', 'Audio plays automatically · tap 🔊 if you missed it', '音声は自動で流れます・聞こえないときは🔊を押してね', '音频会自动播放 · 没听清就按 🔊', 'Âm thanh tự phát · không nghe rõ thì bấm 🔊', 'Audio diputar otomatis · tekan 🔊 jika belum dengar', 'El audio suena solo · pulsa 🔊 si no lo oíste'),

  // 이벤트 로그
  'log.start': R('🏛️ TOPIK 실전 시험장 입장! 수험표를 받아요', 'Entered the TOPIK exam hall! Get your ticket', '🏛️ TOPIK実戦試験場に入場！受験票を受け取ろう', '🏛️ 进入 TOPIK 实战考场！先领准考证', 'Đã vào phòng thi TOPIK! Nhận phiếu dự thi nhé', 'Masuk ruang ujian TOPIK! Ambil kartu ujian', '¡Entraste a la sala de examen TOPIK! Recoge tu ficha'),
  'log.ticket': R('🎫 수험표 발급 · {track}', '🎫 Ticket issued · {track}', '🎫 受験票発行・{track}', '🎫 准考证已发放 · {track}', '🎫 Đã phát phiếu · {track}', '🎫 Kartu ujian terbit · {track}', '🎫 Ficha emitida · {track}'),
  'log.gate': R('🚪 {name} 열림! 다음 구역으로 가요', '🚪 {name} open! On to the next zone', '🚪 {name}が開きました！次のエリアへ', '🚪 {name}已打开！前往下一区域', '🚪 {name} mở rồi! Sang khu kế tiếp', '🚪 {name} terbuka! Lanjut ke area berikutnya', '🚪 ¡{name} abierta! A la siguiente zona'),
  'log.arrive': R('{name} 도착 · 구역 {z}/3 · 문제 {q}/15 시작', '{name} reached · Zone {z}/3 · starting Q {q}/15', '{name}に到着・エリア {z}/3・問題 {q}/15 開始', '到达{name} · 区域 {z}/3 · 第 {q}/15 题开始', 'Đã đến {name} · Khu {z}/3 · bắt đầu câu {q}/15', 'Sampai di {name} · Area {z}/3 · mulai soal {q}/15', 'Llegaste a {name} · Zona {z}/3 · empieza la pregunta {q}/15'),
  'log.hint': R('문제 {n}/15 힌트 사용', 'Q {n}/15: hint used', '問題 {n}/15 ヒント使用', '第 {n}/15 题：使用提示', 'Câu {n}/15: dùng gợi ý', 'Soal {n}/15: pakai petunjuk', 'Pregunta {n}/15: pista usada'),
  'log.pass': R('문제 {n}/15 통과! +{pts}점', 'Q {n}/15 cleared! +{pts} pts', '問題 {n}/15 突破！+{pts}点', '第 {n}/15 题通过！+{pts}分', 'Qua câu {n}/15! +{pts} điểm', 'Lolos soal {n}/15! +{pts} poin', '¡Pregunta {n}/15 superada! +{pts} pts'),
  'log.reveal': R('문제 {n}/15 정답·해설 확인 +{pts}점 · 🔄 오답노트 저장', 'Q {n}/15 passed with answer reveal +{pts} pts · 🔄 saved to notebook', '問題 {n}/15 正解・解説を確認して突破 +{pts}点・🔄 復習ノートへ', '第 {n}/15 题看答案通过 +{pts}分 · 🔄 存入错题本', 'Qua câu {n}/15 nhờ xem đáp án +{pts} điểm · 🔄 lưu sổ câu sai', 'Lolos soal {n}/15 dengan jawaban +{pts} poin · 🔄 simpan ke buku kesalahan', 'Pregunta {n}/15 superada con respuesta +{pts} pts · 🔄 guardado en cuaderno de errores'),
  'log.timeout': R('문제 {n}/15 시간 초과 · 0점 → 다음 문제', 'Q {n}/15 time up · 0 pts → next question', '問題 {n}/15 時間切れ・0点 → 次の問題', '第 {n}/15 题超时 · 0分 → 下一题', 'Câu {n}/15 hết giờ · 0 điểm → câu tiếp theo', 'Soal {n}/15 waktu habis · 0 poin → soal berikutnya', 'Pregunta {n}/15 tiempo agotado · 0 pts → siguiente pregunta'),
  'log.timeHint': R('문제 {n}/15 20초 경과 → 힌트 ON', 'Q {n}/15: 20s passed → hint ON', '問題 {n}/15 20秒経過 → ヒントON', '第 {n}/15 题过了20秒 → 提示 ON', 'Câu {n}/15 quá 20 giây → bật gợi ý', 'Soal {n}/15 lewat 20 dtk → petunjuk ON', 'Pregunta {n}/15: pasaron 20 s → pista ON'),
  'log.autoOn': R('🚶 자동 이동 ON — 다음 장소까지 자동으로 걸어가요', '🚶 Auto move ON — walking to the next stop', '🚶 自動移動ON — 次の場所まで自動で歩きます', '🚶 自动移动ON — 自动走到下一站', '🚶 Tự động đi ON — tự đi đến điểm tiếp theo', '🚶 Jalan otomatis ON — berjalan ke titik berikutnya', '🚶 Avance automático ON — camina hasta el siguiente punto'),
  'log.autoOff': R('🚶 자동 이동 OFF', '🚶 Auto move OFF', '🚶 自動移動OFF', '🚶 自动移动OFF', '🚶 Tự động đi OFF', '🚶 Jalan otomatis OFF', '🚶 Avance automático OFF'),
  'log.autoArrive': R('자동 안내 도착 — 문제는 직접 풀어요!', 'Auto-guided arrival — you solve the questions!', '自動案内で到着 — 問題は自分で解こう！', '自动引导到达 — 题目要自己答哦！', 'Đã tự động đến — bạn tự giải câu hỏi nhé!', 'Tiba dengan pemandu otomatis — jawab sendiri ya!', '¡Llegada guiada — las preguntas las resuelves tú!'),
  'log.autoBadge': R('🚶 자동 안내 완주', '🚶 Auto-guided clear', '🚶 自動案内で完走', '🚶 自动引导通关', '🚶 Hoàn thành có dẫn đường', '🚶 Tuntas dengan pemandu', '🚶 Completado con guía'),
  'log.demo': R('▶ AI 관전 데모 시작', '▶ AI demo started', '▶ AI観戦デモ開始', '▶ AI观战演示开始', '▶ Bắt đầu demo AI', '▶ Demo AI dimulai', '▶ Demo de IA iniciado'),
  'log.done': R('🎓 시험 완료! {score}점 · 예상/모의 {grade} · {time}', '🎓 Exam complete! {score} pts · mock estimate {grade} · {time}', '🎓 試験完了！{score}点・予想/模試 {grade}・{time}', '🎓 考试完成！{score}分 · 预计/模拟 {grade} · {time}', '🎓 Hoàn thành bài thi! {score} điểm · dự đoán {grade} · {time}', '🎓 Ujian selesai! {score} poin · perkiraan {grade} · {time}', '¡🎓 Examen completado! {score} pts · estimación {grade} · {time}'),
  'log.cert': R('🎓 합격증 발급 데스크 도착 · 결과 확인', '🎓 At the result certificate desk · check your result', '🎓 結果証明書デスクに到着・結果確認', '🎓 到达成绩证明发放台 · 查看结果', '🎓 Đã đến bàn chứng nhận kết quả · xem kết quả', '🎓 Sampai di meja sertifikat hasil · lihat hasil', '🎓 En la mesa de certificado · mira tu resultado'),

  // 완료 · 결과(모의 급수)
  'done.title': R('🎓 모의고사 완료!', '🎓 Mock exam complete!', '🎓 模擬試験完了！', '🎓 模拟考试完成！', '🎓 Hoàn thành bài thi thử!', '🎓 Simulasi ujian selesai!', '🎓 ¡Examen de práctica completado!'),
  'done.sub': R('실제 TOPIK I·II 문제 15개(듣기 5 + 읽기·빈칸 10)를 모두 풀었어요!', 'You finished all 15 real TOPIK I·II questions (5 listening + 10 reading/blank)!', '実際のTOPIK I・II問題15問（リスニング5＋読解・穴埋め10）を全部解きました！', '你完成了全部 15 道真实 TOPIK I·II 题目（听力 5 + 阅读·填空 10）！', 'Bạn đã làm xong 15 câu TOPIK I·II thật (5 nghe + 10 đọc/điền trống)!', 'Kamu menyelesaikan 15 soal TOPIK I·II asli (5 mendengar + 10 membaca/rumpang)!', '¡Completaste las 15 preguntas reales de TOPIK I·II (5 de escucha + 10 de lectura/completar)!'),
  'done.gradeLabel': R('예상/모의 급수 · Mock estimate', 'Estimated mock level · Mock estimate', '予想/模試の級・Mock estimate', '预计/模拟等级 · Mock estimate', 'Cấp độ dự đoán · Mock estimate', 'Perkiraan level · Mock estimate', 'Nivel estimado · Mock estimate'),
  'done.gradeNote': R('※ 이 결과는 말문클릭 모의고사 점수 기준 예상/모의 급수이며, 공식 TOPIK 성적이나 자격증이 아닙니다.', '※ This is an estimated mock level based on your MalmunClick practice score — not an official TOPIK score or certificate.', '※ この結果はマルムンクリック模試の点数に基づく予想/模試の級であり、公式TOPIKの成績や資格証ではありません。', '※ 本结果是根据 MalmunClick 模拟考试成绩得出的预计/模拟等级，不是官方 TOPIK 成绩或证书。', '※ Đây là cấp độ ước tính theo điểm bài thi thử MalmunClick, không phải điểm hay chứng chỉ TOPIK chính thức.', '※ Ini adalah perkiraan level berdasarkan skor simulasi MalmunClick — bukan skor atau sertifikat resmi TOPIK.', '※ Este es un nivel estimado según tu puntaje de práctica en MalmunClick; no es una nota ni un certificado oficial de TOPIK.'),
  'done.pct': R('정답률 {p}%', 'Accuracy {p}%', '正答率 {p}%', '正确率 {p}%', 'Độ chính xác {p}%', 'Akurasi {p}%', 'Precisión {p}%'),
  // 2026-12-28 Wave 2: 점수율(점수/만점) · 정답률(첫 시도 정답/문항) · 오답 수를 구분해서 표시
  'done.scorePct': R('점수율 {p}%', 'Score rate {p}%', '得点率 {p}%', '得分率 {p}%', 'Tỷ lệ điểm {p}%', 'Rasio skor {p}%', 'Tasa de puntaje {p}%'),
  'done.scorePctLabel': R('점수율', 'Score rate', '得点率', '得分率', 'Tỷ lệ điểm', 'Rasio skor', 'Tasa de puntaje'),
  'done.accuracy': R('정답률', 'Accuracy', '正答率', '正确率', 'Độ chính xác', 'Akurasi', 'Precisión'),
  'done.wrongCount': R('오답', 'Wrong', '誤答', '错题', 'Câu sai', 'Salah', 'Fallos'),
  'done.time': R('걸린 시간', 'Time', 'かかった時間', '用时', 'Thời gian', 'Waktu', 'Tiempo'),
  'done.score': R('점수', 'Score', 'スコア', '得分', 'Điểm', 'Skor', 'Puntos'),
  'done.correct': R('정답', 'Correct', '正解', '答对', 'Đúng', 'Benar', 'Aciertos'),
  'done.hints': R('힌트 사용', 'Hints used', 'ヒント使用', '使用提示', 'Đã dùng gợi ý', 'Petunjuk dipakai', 'Pistas usadas'),
  'done.autoBadge': R('🚶 자동 안내 완주', '🚶 Auto-guided clear', '🚶 自動案内で完走', '🚶 自动引导通关', '🚶 Hoàn thành có dẫn đường', '🚶 Tuntas dengan pemandu', '🚶 Completado con guía'),
  'done.reviewBadge': R('🔄 오답 {n}개', '🔄 Wrong {n}', '🔄 誤答 {n}問', '🔄 错题 {n} 道', '🔄 Câu sai {n}', '🔄 Salah {n}', '🔄 Fallos {n}'),
  'done.reviewTitle': R('🔄 이번 판 오답 문제', '🔄 Questions missed in this run', '🔄 今回の誤答問題', '🔄 本次错题', '🔄 Câu sai lần này', '🔄 Soal salah kali ini', '🔄 Errores de esta ronda'),
  'done.reviewNote': R('이번 판에서 틀린 문제예요. 정답·해설을 확인하고 오답노트에서 꼭 다시 풀어 봐요!', 'These are the questions you missed in this run. Check the answers and explanations, then try them again in your notebook!', '今回の回で間違えた問題です。正解・解説を確認して、復習ノートでもう一度解いてみましょう！', '这是本次答错的题目。请确认答案和解析，并在错题本里再练一遍！', 'Đây là những câu bạn làm sai trong lượt này. Xem đáp án và giải thích rồi làm lại trong sổ câu sai nhé!', 'Ini soal yang salah di ronde ini. Cek jawaban dan penjelasannya, lalu kerjakan lagi di buku kesalahan!', 'Estas son las preguntas que fallaste en esta ronda. Revisa las respuestas y explicaciones y vuelve a intentarlas en tu cuaderno.'),
  'done.share': R('📤 친구에게 공유하기', '📤 Share with friends', '📤 友だちに共有する', '📤 分享给朋友', '📤 Chia sẻ với bạn bè', '📤 Bagikan ke teman', '📤 Compartir con amigos'),
  'done.reviewBtn': R('📝 틀린 문제 복습', '📝 Review wrong answers', '📝 間違えた問題を復習', '📝 错题复习', '📝 Ôn câu sai', '📝 Tinjau soal salah', '📝 Repasar errores'),
  'done.again': R('🏛️ 다시 도전하기', '🏛️ Try again', '🏛️ もう一度挑戦', '🏛️ 再来一次', '🏛️ Thử lại', '🏛️ Coba lagi', '🏛️ Intentar de nuevo'),
  'done.speak': R('🗣️ AI 1분 대화', '🗣️ 1-min AI talk', '🗣️ AIと1分トーク', '🗣️ AI 1分钟对话', '🗣️ Nói chuyện 1 phút với AI', '🗣️ Ngobrol 1 menit dengan AI', '🗣️ Charla de 1 min con IA'),
  'done.broadcast': R('📺 중계화면 열기', '📺 Open broadcast', '📺 中継画面を開く', '📺 打开直播画面', '📺 Mở màn hình truyền hình', '📺 Buka siaran', '📺 Abrir transmisión'),
  'done.home': R('🏠 홈으로', '🏠 Home', '🏠 ホームへ', '🏠 回首页', '🏠 Về trang chủ', '🏠 Ke beranda', '🏠 Inicio'),
  'done.notebookBtn': R('📝 오답노트 ({n})', '📝 Wrong notebook ({n})', '📝 復習ノート ({n})', '📝 错题本 ({n})', '📝 Sổ câu sai ({n})', '📝 Buku kesalahan ({n})', '📝 Cuaderno de errores ({n})'),
  'done.notebookTitle': R('📝 오답노트 · 틀린 문제 복습', '📝 Wrong-answer notebook · Review', '📝 復習ノート・間違えた問題', '📝 错题本 · 复习错题', '📝 Sổ câu sai · Ôn lại', '📝 Buku kesalahan · Tinjau', '📝 Cuaderno de errores · Repaso'),
  'done.notebookSub': R('틀린 문제는 정답·해설과 함께 이 기기에만 저장돼요. (로그인 없음 · 서버 전송 0)', 'Missed questions are saved with answers and explanations on this device only. (No login · no server)', '間違えた問題は正解・解説と一緒にこの端末だけに保存されます。（ログインなし・送信なし）', '错题会连同答案和解析只保存在本机。（无需登录 · 不上传）', 'Câu sai được lưu cùng đáp án và giải thích chỉ trên thiết bị này. (Không đăng nhập · không gửi máy chủ)', 'Soal yang salah disimpan bersama jawaban dan penjelasan hanya di perangkat ini. (Tanpa login · tanpa server)', 'Las preguntas falladas se guardan con respuesta y explicación solo en este dispositivo. (Sin inicio de sesión · sin servidor)'),
  'done.notebookEmpty': R('아직 저장된 오답이 없어요! 멋져요 🎉', 'No wrong answers saved yet. Awesome! 🎉', 'まだ保存された誤答はありません！すごい🎉', '还没有保存的错题，真棒！🎉', 'Chưa có câu sai nào được lưu. Tuyệt vời! 🎉', 'Belum ada kesalahan tersimpan. Keren! 🎉', 'Todavía no hay errores guardados. ¡Genial! 🎉'),
  'done.notebookClear': R('🗑️ 오답노트 비우기', '🗑️ Clear notebook', '🗑️ 復習ノートを空にする', '🗑️ 清空错题本', '🗑️ Xóa sổ câu sai', '🗑️ Kosongkan buku kesalahan', '🗑️ Vaciar cuaderno'),
  'done.reviewGo': R('📖 말문클릭 웹진으로 복습', '📖 Review in MalmunClick webzine', '📖 マルムンクリック教材で復習', '📖 到 MalmunClick 教材复习', '📖 Ôn trong webzine MalmunClick', '📖 Tinjau di webzine MalmunClick', '📖 Repasar en la webzine de MalmunClick'),
  'done.reviewGame': R('🎯 TOPIK 실전 게임으로 복습', '🎯 Review in TOPIK real game', '🎯 TOPIK実戦ゲームで復習', '🎯 到 TOPIK 实战游戏复习', '🎯 Ôn trong game TOPIK thực chiến', '🎯 Tinjau di game TOPIK', '🎯 Repasar en el juego TOPIK'),
  'done.shareText': R('🏛️ TOPIK 실전 시험장 3D에서 {track} 모의고사를 풀었어요! 예상/모의 급수 {grade} · {score}점 · {time} — 나도 도전해 보세요!', '🏛️ I took the {track} mock exam at TOPIK Real Exam Hall 3D! Mock estimate {grade} · {score} pts · {time} — try it too!', '🏛️ TOPIK実戦試験場 3Dで{track}模試を解きました！予想/模試 {grade}・{score}点・{time} — 挑戦してみてね！', '🏛️ 我在 TOPIK 实战考场 3D 完成了 {track} 模拟考试！预计/模拟 {grade} · {score}分 · {time} — 你也来挑战吧！', '🏛️ Tôi đã làm bài thi thử {track} tại Phòng thi TOPIK 3D! Dự đoán {grade} · {score} điểm · {time} — bạn thử nhé!', '🏛️ Saya mengerjakan simulasi {track} di Ruang Ujian TOPIK 3D! Perkiraan {grade} · {score} poin · {time} — coba juga!', '🏛️ ¡Hice el simulacro {track} en TOPIK Real Exam Hall 3D! Estimación {grade} · {score} pts · {time} — ¡anímate a intentarlo!'),
  'done.shareCopied': R('✅ 공유 링크를 복사했어요! 친구에게 붙여넣어 보내세요', '✅ Share link copied! Paste it and send it to a friend', '✅ 共有リンクをコピーしました！友だちに貼り付けて送ってね', '✅ 已复制分享链接！粘贴发给朋友吧', '✅ Đã sao chép liên kết! Dán gửi cho bạn nhé', '✅ Tautan berbagi disalin! Tempel dan kirim ke teman', '✅ ¡Enlace copiado! Pégalo y mándaselo a un amigo'),

  // 16:9 중계화면
  'b.title': R('🏛️ TOPIK 실전 시험장 3D', '🏛️ TOPIK Real Exam Hall 3D', '🏛️ TOPIK実戦試験場 3D', '🏛️ TOPIK实战考场 3D', '🏛️ Phòng thi TOPIK thực chiến 3D', '🏛️ Ruang Ujian TOPIK 3D', '🏛️ Sala de examen TOPIK 3D'),
  'b.live': R('LIVE', 'LIVE', 'LIVE', 'LIVE', 'LIVE', 'LIVE', 'LIVE'),
  'b.question': R('QUESTION {n}/15', 'QUESTION {n}/15', 'QUESTION {n}/15', 'QUESTION {n}/15', 'QUESTION {n}/15', 'QUESTION {n}/15', 'QUESTION {n}/15'),
  'b.questionDone': R('TOPIK 모의고사 완료!', 'TOPIK MOCK EXAM DONE!', 'TOPIK模試完了！', 'TOPIK 模拟考试完成！', 'Xong bài thi thử TOPIK!', 'Simulasi TOPIK selesai!', '¡Simulacro TOPIK completado!'),
  'b.score': R('점수', 'SCORE', 'スコア', '得分', 'ĐIỂM', 'SKOR', 'PUNTOS'),
  'b.time': R('경과 시간', 'ELAPSED', '経過時間', '用时', 'THỜI GIAN', 'WAKTU', 'TIEMPO'),
  'b.progress': R('진행률', 'PROGRESS', '進行率', '进度', 'TIẾN ĐỘ', 'KEMAJUAN', 'PROGRESO'),
  'b.auto': R('🚶 자동 안내', '🚶 AUTO-GUIDED', '🚶 自動案内', '🚶 自动引导', '🚶 DẪN ĐƯỜNG TỰ ĐỘNG', '🚶 PEMANDU OTOMATIS', '🚶 GUÍA AUTOMÁTICA'),
  'b.manual': R('✋ 수동', '✋ MANUAL', '✋ 手動', '✋ 手动', '✋ THỦ CÔNG', '✋ MANUAL', '✋ MANUAL'),
  'b.events': R('📜 실시간 이벤트', '📜 LIVE EVENTS', '📜 リアルタイムイベント', '📜 实时事件', '📜 SỰ KIỆN TRỰC TIẾP', '📜 ACARA LANGSUNG', '📜 EVENTOS EN VIVO'),
  'b.waiting': R('플레이 화면을 기다리는 중…', 'Waiting for the player screen…', 'プレイ画面を待っています…', '正在等待游戏画面…', 'Đang chờ màn hình chơi…', 'Menunggu layar pemain…', 'Esperando la pantalla del jugador…'),
  'b.waitingSub': R('#/topik 에서 플레이를 시작하거나 ▶ AI 관전 데모를 눌러 보세요', 'Start playing at #/topik, or press ▶ AI demo', '#/topik でプレイを始めるか、▶ AI観戦デモを押してください', '在 #/topik 开始游戏，或点击 ▶ AI 观战演示', 'Bắt đầu chơi ở #/topik hoặc bấm ▶ Demo AI', 'Mulai bermain di #/topik atau tekan ▶ Demo AI', 'Empieza a jugar en #/topik o pulsa ▶ Demo IA'),
  'b.connected': R('🟢 실시간 연결됨', '🟢 Live connected', '🟢 リアルタイム接続中', '🟢 实时已连接', '🟢 Đã kết nối trực tiếp', '🟢 Terhubung langsung', '🟢 Conectado en vivo'),
  'b.standalone': R('⚪ 대기 중', '⚪ Standby', '⚪ 待機中', '⚪ 待机中', '⚪ Đang chờ', '⚪ Siaga', '⚪ En espera'),
  'b.demo': R('▶ AI 관전 데모', '▶ AI demo', '▶ AI観戦デモ', '▶ AI观战演示', '▶ Demo xem AI', '▶ Demo AI', '▶ Demo IA'),
  'b.demoStop': R('⏹ 데모 정지', '⏹ Stop demo', '⏹ デモ停止', '⏹ 停止演示', '⏹ Dừng demo', '⏹ Hentikan demo', '⏹ Detener demo'),
  'b.openPlayer': R('🎮 플레이 화면 열기', '🎮 Open player', '🎮 プレイ画面を開く', '🎮 打开游戏画面', '🎮 Mở màn hình chơi', '🎮 Buka layar pemain', '🎮 Abrir pantalla de juego'),
  'b.win': R('TOPIK 모의고사 완료!', 'TOPIK MOCK EXAM COMPLETE!', 'TOPIK模試完了！', 'TOPIK 模拟考试完成！', 'HOÀN THÀNH BÀI THI THỬ TOPIK!', 'SIMULASI TOPIK SELESAI!', '¡SIMULACRO TOPIK COMPLETADO!'),
  'b.winSub': R('{track} · 예상/모의 {grade} · {score}점 · {time}', '{track} · mock estimate {grade} · {score} pts · {time}', '{track}・予想/模試 {grade}・{score}点・{time}', '{track} · 预计/模拟 {grade} · {score}分 · {time}', '{track} · dự đoán {grade} · {score} điểm · {time}', '{track} · perkiraan {grade} · {score} poin · {time}', '{track} · estimación {grade} · {score} pts · {time}'),
  'b.zone': R('구역', 'ZONE', 'エリア', '区域', 'KHU VỰC', 'AREA', 'ZONA'),
  'b.type': R('유형', 'TYPE', 'タイプ', '题型', 'DẠNG', 'TIPE', 'TIPO'),
  'b.hints': R('💡 힌트 {n}', '💡 Hints {n}', '💡 ヒント {n}', '💡 提示 {n}', '💡 Gợi ý {n}', '💡 Petunjuk {n}', '💡 Pistas {n}'),
  'b.wrongs': R('❌ 오답 {n}', '❌ Misses {n}', '❌ ミス {n}', '❌ 错 {n}', '❌ Sai {n}', '❌ Salah {n}', '❌ Fallos {n}'),
  'b.review': R('🔄 오답노트 {n}', '🔄 Notebook {n}', '🔄 復習ノート {n}', '🔄 错题本 {n}', '🔄 Sổ câu sai {n}', '🔄 Buku kesalahan {n}', '🔄 Cuaderno {n}'),
  'b.rotate': R('📱 가로 화면(16:9)에서 가장 잘 보여요', '📱 Best viewed in landscape (16:9)', '📱 横向き（16:9）で最も見やすいです', '📱 横屏(16:9)观看效果最佳', '📱 Xem đẹp nhất ở màn hình ngang (16:9)', '📱 Paling enak dilihat dalam mode mendatar (16:9)', '📱 Se ve mejor en horizontal (16:9)'),
  'b.demoBadge': R('관전 데모', 'DEMO', '観戦デモ', '观战演示', 'DEMO', 'DEMO', 'DEMO'),
  'b.realBadge': R('실시간 플레이', 'LIVE PLAY', 'リアルタイムプレイ', '实时游戏', 'CHƠI TRỰC TIẾP', 'PERMAINAN LANGSUNG', 'JUEGO EN VIVO'),
  'b.gradeLabel': R('예상/모의 급수', 'MOCK ESTIMATE', '予想/模試の級', '预计/模拟等级', 'CẤP DỰ ĐOÁN', 'PERKIRAAN LEVEL', 'ESTIMACIÓN'),
  'b.gradeMock': R('모의 기준 · Mock estimate', 'Mock estimate', '模試基準・Mock estimate', '模拟 기준 · Mock estimate', 'Chuẩn bài thi thử · Mock estimate', 'Acuan simulasi · Mock estimate', 'Base simulacro · Mock estimate'),
  'b.track': R('급수', 'TRACK', '級', '等级', 'CẤP ĐỘ', 'LEVEL', 'NIVEL'),

  // 시험 유형
  'type.vocab': R('어휘·문법', 'Vocabulary & Grammar', '語彙・文法', '词汇·语法', 'Từ vựng · Ngữ pháp', 'Kosakata & Tata Bahasa', 'Vocabulario y gramática'),
  'type.blank': R('빈칸', 'Fill in the blank', '空欄', '填空', 'Điền trống', 'Isi rumpang', 'Completar'),
  'type.order': R('순서 배열', 'Sentence order', '語順整列', '排序', 'Sắp xếp câu', 'Susun kalimat', 'Ordenar la frase'),
  'type.main': R('중심 생각', 'Main idea', '中心思想', '中心思想', 'Ý chính', 'Gagasan utama', 'Idea principal'),
  'type.match': R('내용 일치', 'True to the text', '内容一致', '内容一致', 'Khớp nội dung', 'Sesuai isi', 'Coincidencia de contenido'),
  'type.listen': R('듣기', 'Listening', 'リスニング', '听力', 'Nghe', 'Mendengarkan', 'Escucha'),

  // 급수 배지 (예상/모의)
  'grade.1': R('1급', 'Grade 1', '1級', '1级', 'Cấp 1', 'Level 1', 'Nivel 1'),
  'grade.2': R('2급', 'Grade 2', '2級', '2级', 'Cấp 2', 'Level 2', 'Nivel 2'),
  'grade.3': R('3급', 'Grade 3', '3級', '3级', 'Cấp 3', 'Level 3', 'Nivel 3'),
  'grade.4': R('4급', 'Grade 4', '4級', '4级', 'Cấp 4', 'Level 4', 'Nivel 4'),
  'grade.5': R('5급', 'Grade 5', '5級', '5级', 'Cấp 5', 'Level 5', 'Nivel 5'),
  'grade.6': R('6급', 'Grade 6', '6級', '6级', 'Cấp 6', 'Level 6', 'Nivel 6'),
  'grade.below1': R('1급 미만 · 준비 단계', 'Below Grade 1 · Getting ready', '1級未満・準備段階', '1级以下 · 准备阶段', 'Dưới cấp 1 · Chuẩn bị', 'Di bawah Level 1 · Persiapan', 'Bajo Nivel 1 · Preparación'),
  'grade.below3': R('3급 미만 · 준비 단계', 'Below Grade 3 · Getting ready', '3級未満・準備段階', '3级以下 · 准备阶段', 'Dưới cấp 3 · Chuẩn bị', 'Di bawah Level 3 · Persiapan', 'Bajo Nivel 3 · Preparación'),
};

export function pickLang(arr) {
  if (!arr) return '';
  if (typeof arr === 'string') return arr;
  const i = LANG_IDX[getLang()] ?? 1;
  return arr[i] ?? arr[1] ?? arr[0] ?? '';
}
export function st(key, vars) {
  const row = TOPIK_I18N[key];
  let s = row ? pickLang(row) : key;
  if (vars) s = String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}

// ---------- 시험장 홀 기본 정보 ----------
export const MAZE = { COLS: 8, ROWS: 6, CELL: 2, WALL_H: 2.0, WALL_T: 0.2, OUTER_H: 2.95, OUTER_T: 0.3 };
const { COLS, ROWS, CELL } = MAZE;
export const ORIGIN = { x: -8, z: -6 }; // 칸(0,0)의 왼쪽-뒤 모서리

// 구역 배치 (r0 = 앞쪽 z=-6 … r5 = 뒤쪽 z=+6)
//  A 입구·수험표 확인(왼쪽 복도 cols 0-1) · B 듣기 구역(앞쪽 홀 cols 2-7 × rows 0-2) · C 읽기·빈칸 구역(뒤쪽 홀 cols 2-7 × rows 3-5)
export const ZONE_GRID = [
  'AABBBBBB',
  'AABBBBBB',
  'AABBBBBB',
  'AACCCCCC',
  'AACCCCCC',
  'AACCCCCC',
];
export const ZONE_BOUNDS = {
  A: { x1: -8, x2: -4, z1: -6, z2: 6 },
  B: { x1: -4, x2: 8, z1: -6, z2: 0 },
  C: { x1: -4, x2: 8, z1: 0, z2: 6 },
};
export const ZONE_IDS = ['A', 'B', 'C'];
export const ZONE_NO = { A: 1, B: 2, C: 3 };
export const ZONE_EMOJI = { A: '🎫', B: '🎧', C: '📝' };
export const Q_TOTAL = 15;
export const Q_LISTEN = 5;
export const Q_READ = 10;
export const START_CELL = [0, 5];

// 게이트 2개 (구역 경계를 막는 출입문)
//  axis 'v' = x가 일정한 세로 벽(문이 z 방향으로 열림) · axis 'h' = z가 일정한 가로 벽(문이 x 방향으로 열림)
export const GATES = [
  { n: 1, id: 'gate1', nameKey: 'gate.1', axis: 'v', x: -4, z: -3, cellA: [1, 1], cellB: [2, 1], swing: -1 },
  { n: 2, id: 'gate2', nameKey: 'gate.2', axis: 'h', x: 1, z: 0, cellA: [4, 2], cellB: [4, 3], swing: 1 },
];
DOORS_ASSIGN_LABELS();
function DOORS_ASSIGN_LABELS() {
  GATES.forEach((g) => {
    const a = cellCenter(g.cellA[0], g.cellA[1]);
    const b = cellCenter(g.cellB[0], g.cellB[1]);
    if (g.axis === 'v') {
      g.doorX = g.x; g.doorZ = g.z;
      const len = Math.hypot(g.x - a.x, g.z - a.z) || 1;
      g.facing = Math.atan2(g.x - a.x, g.z - a.z);
      g.approach = { x: a.x + ((g.x - a.x) / len) * 0.55, z: a.z + ((g.z - a.z) / len) * 0.55 };
      g.sideB = b;
    } else {
      g.doorX = g.x; g.doorZ = g.z;
      const len = Math.hypot(g.x - a.x, g.z - a.z) || 1;
      g.facing = Math.atan2(g.x - a.x, g.z - a.z);
      g.approach = { x: a.x + ((g.x - a.x) / len) * 0.55, z: a.z + ((g.z - a.z) / len) * 0.55 };
      g.sideB = b;
    }
  });
}
export function gateByN(n) { return GATES.find((g) => g.n === n) || null; }
export const DOOR_OPENING = 1.16; // 게이트 개구부 폭
export const APPROACH_RADIUS = 0.72; // 체크포인트 도착 판정

// ---------- 체크포인트(장소) 5개 ----------
// n:1 수험표 데스크(급수 선택) → n:2 듣기 구역 단상(문제 1~5) → n:3 읽기 데스크 1(문제 6~10) → n:4 읽기 데스크 2(문제 11~15) → n:5 합격증 발급 데스크(결과)
export const CHECKPOINTS = [
  { n: 1, id: 'ticket', kind: 'ticket', nameKey: 'cp.ticket', zone: 'A', cell: [0, 3], approach: { x: -6.9, z: 0.35 }, qFrom: 0, qTo: 0 },
  { n: 2, id: 'listen', kind: 'quiz', nameKey: 'cp.listen', zone: 'B', cell: [4, 1], approach: { x: 1.0, z: -3.15 }, qFrom: 1, qTo: 5 },
  { n: 3, id: 'read1', kind: 'quiz', nameKey: 'cp.read1', zone: 'C', cell: [2, 3], approach: { x: -2.45, z: 1.9 }, qFrom: 6, qTo: 10 },
  { n: 4, id: 'read2', kind: 'quiz', nameKey: 'cp.read2', zone: 'C', cell: [6, 3], approach: { x: 6.2, z: 1.85 }, qFrom: 11, qTo: 15 },
  { n: 5, id: 'cert', kind: 'finish', nameKey: 'cp.cert', zone: 'C', cell: [6, 5], approach: { x: 6.15, z: 5.1 }, qFrom: 0, qTo: 0 },
];
export function checkpointAt(n) { return CHECKPOINTS[n - 1] || null; }
export function checkpointById(id) { return CHECKPOINTS.find((c) => c.id === id) || null; }
export function checkpointName(cp) { return cp ? st(cp.nameKey) : ''; }
export function checkpointForQuestion(qno) {
  return CHECKPOINTS.find((c) => c.kind === 'quiz' && qno >= c.qFrom && qno <= c.qTo) || null;
}

// ---------- 칸 경계 그래프 ----------
// 같은 구역 안의 칸 경계는 모두 열림 · 게이트가 있는 경계는 게이트로 통과 · 구역 사이 나머지 경계는 벽
function ekey(c1, r1, c2, r2) {
  const a = r1 * COLS + c1, b = r2 * COLS + c2;
  return a < b ? `${c1},${r1}|${c2},${r2}` : `${c2},${r2}|${c1},${r1}`;
}
export const GATE_EDGE = new Map();
GATES.forEach((g) => GATE_EDGE.set(ekey(g.cellA[0], g.cellA[1], g.cellB[0], g.cellB[1]), g.n));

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

// 열린 칸 경계 (같은 구역 안) — 코드로 생성
export const OPEN_EDGES = [];
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    if (c + 1 < COLS && ZONE_GRID[r][c] === ZONE_GRID[r][c + 1]) OPEN_EDGES.push([c, r, c + 1, r]);
    if (r + 1 < ROWS && ZONE_GRID[r][c] === ZONE_GRID[r + 1][c]) OPEN_EDGES.push([c, r, c, r + 1]);
  }
}
export const EDGE_OPEN = new Set(OPEN_EDGES.map(([c1, r1, c2, r2]) => ekey(c1, r1, c2, r2)));

// 소품(수험표 데스크·단상 스피커·시험 책상·읽기/합격증 데스크 등)이 차지한 칸 — 세부 충돌 원(js/three/topik.js)과 동일한 배치.
// 길찾기(BFS)가 이 칸의 '중심'을 지나가면 소품에 막혀 끼이므로, 길찾기에서만 피한다(시작·목표 칸은 예외).
//   [4,0] 단상·스피커 / [0,2] 수험표 데스크 / [3,2] 청취석 / [2,4][3,4][4,4][2,5][3,5][4,5] 시험 책상 6개 / [7,5] 합격증 발급 데스크
export const AVOID_CELLS = new Set(['4,0', '0,2', '3,2', '2,4', '3,4', '4,4', '2,5', '3,5', '4,5', '7,5']);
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
// 게이트로 이어지는 칸 쌍 (열렸을 때만 통과 가능)
const GATE_ADJ = new Map();
GATES.forEach((g) => {
  const a = idx(g.cellA[0], g.cellA[1]), b = idx(g.cellB[0], g.cellB[1]);
  GATE_ADJ.set(`${a}|${g.n}`, b);
  GATE_ADJ.set(`${b}|${g.n}`, a);
});

// 열린 게이트 집합(Set 또는 열린 게이트 개수)을 받아 BFS 최단 경로 (칸 목록) 반환
export function findCellPath(fromCell, toCell, openGates) {
  const openSet = openGates instanceof Set ? openGates : new Set(Array.from({ length: Number(openGates) || 0 }, (_, i) => i + 1));
  const start = idx(fromCell[0], fromCell[1]);
  const goal = idx(toCell[0], toCell[1]);
  if (start === goal) return [fromCell.slice(), toCell.slice()];
  const prev = new Map([[start, -1]]);
  const q = [start];
  while (q.length) {
    const cur = q.shift();
    if (cur === goal) break;
    const nbrs = (ADJ.get(cur) || []).slice();
    for (const gn of openSet) {
      const to = GATE_ADJ.get(`${cur}|${gn}`);
      if (to != null) nbrs.push(to);
    }
    for (const nb of nbrs) {
      if (prev.has(nb)) continue;
      if (nb !== goal && nb !== start && AVOID_CELLS.has(`${nb % COLS},${Math.floor(nb / COLS)}`)) continue;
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

// 체크포인트 앞까지 가는 웨이포인트(월드 좌표) — 칸 중심 → 도착 정지점
export function routeToCheckpoint(cp, openGates, fromX, fromZ) {
  if (!cp) return null;
  const fromCell = worldToCell(fromX, fromZ);
  const cellPath = findCellPath(fromCell, cp.cell, openGates);
  if (!cellPath) return null;
  const pts = [];
  for (let i = 1; i < cellPath.length; i++) pts.push(cellCenter(cellPath[i][0], cellPath[i][1]));
  pts.push({ x: cp.approach.x, z: cp.approach.z });
  // 현재 칸에서 바로 도착점이면 칸 중심은 건너뜀
  if (cellPath.length === 2) {
    const c0 = cellCenter(cellPath[0][0], cellPath[0][1]);
    if (Math.hypot(fromX - c0.x, fromZ - c0.z) < 0.45) {
      const p0 = pts[0];
      pts.shift();
      if (!pts.length) pts.push(p0);
    }
  }
  // 마지막 칸 중심이 도착점과 가까우면 중복 생략
  if (pts.length >= 2) {
    const last = pts[pts.length - 1], prev = pts[pts.length - 2];
    if (Math.hypot(last.x - prev.x, last.z - prev.z) < 0.18) pts.splice(pts.length - 2, 1);
  }
  return { cp: cp.n, cellPath, points: pts };
}

// ---------- 벽 계산 (닫힌 칸 경계 + 외벽) ----------
export function computeWalls() {
  const vWalls = [], hWalls = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS - 1; c++) {
      const k = ekey(c, r, c + 1, r);
      if (EDGE_OPEN.has(k) || GATE_EDGE.has(k)) continue;
      const x = ORIGIN.x + CELL * (c + 1);
      const zc = ORIGIN.z + CELL * r + CELL / 2;
      vWalls.push({ x, z: zc, x1: x, x2: x, z1: zc - CELL / 2, z2: zc + CELL / 2, c, r });
    }
  }
  for (let r = 0; r < ROWS - 1; r++) {
    for (let c = 0; c < COLS; c++) {
      const k = ekey(c, r, c, r + 1);
      if (EDGE_OPEN.has(k) || GATE_EDGE.has(k)) continue;
      const z = ORIGIN.z + CELL * (r + 1);
      const xc = ORIGIN.x + CELL * c + CELL / 2;
      hWalls.push({ z, x: xc, x1: xc - CELL / 2, x2: xc + CELL / 2, z1: z, z2: z, c, r });
    }
  }
  return { vWalls, hWalls };
}

// 충돌용 상자 목록 (내부 벽 + 외벽 + 게이트 옆 벽기둥)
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
  boxes.push({ x1: 7.9, x2: 8.2 + OT, z1: -6.2, z2: 6.2, kind: 'outer' });
  // 게이트 옆 벽기둥 (개구부 바깥 스텁)
  GATES.forEach((g) => {
    const half = DOOR_OPENING / 2;
    const stub = (CELL - DOOR_OPENING) / 2;
    if (g.axis === 'v') {
      boxes.push({ x1: g.x - T, x2: g.x + T, z1: g.z - half - stub, z2: g.z - half, kind: 'stub' });
      boxes.push({ x1: g.x - T, x2: g.x + T, z1: g.z + half, z2: g.z + half + stub, kind: 'stub' });
    } else {
      boxes.push({ x1: g.x - half - stub, x2: g.x - half, z1: g.z - T, z2: g.z + T, kind: 'stub' });
      boxes.push({ x1: g.x + half, x2: g.x + half + stub, z1: g.z - T, z2: g.z + T, kind: 'stub' });
    }
  });
  return boxes;
}
export function gateCollisionBox(g) {
  if (g.axis === 'h') return { x1: g.x - DOOR_OPENING / 2, x2: g.x + DOOR_OPENING / 2, z1: g.z - 0.11, z2: g.z + 0.11, kind: 'gate', n: g.n };
  return { x1: g.doorX - 0.11, x2: g.doorX + 0.11, z1: g.doorZ - DOOR_OPENING / 2, z2: g.doorZ + DOOR_OPENING / 2, kind: 'gate', n: g.n };
}

// ---------- 점수 · 시간 · 예상/모의 급수 ----------
// 첫 시도 정답 +100 · 1번 틀림 후 정답 +60 · 2번 틀림(정답·해설 확인 후 계속) +20 · 배틀 시간 초과 0
export const SCORE_RULES = { first: 100, oneWrong: 60, revealed: 20, timeout: 0 };
export const BATTLE_SECONDS = 20;
export const SOFT_HINT_MS = 20000;
export const MAX_SCORE = Q_TOTAL * SCORE_RULES.first; // 1500

export function shuffleArr(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function normalizeKoAnswer(s) {
  let v = String(s || '');
  try { v = v.normalize('NFKC'); } catch (_) {}
  return v.replace(/[\s?!.,~。？！]/g, '').trim();
}
export function fmtClock(ms) {
  const s = Math.max(0, Math.round((ms || 0) / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// TOPIK 급수는 시험마다 급수 범위가 다릅니다: TOPIK I = 1~2급 · TOPIK II = 3~6급.
// 이 게임의 결과는 "예상/모의 급수(Mock estimate)"이며 공식 성적이 아닙니다.
export const BROADCAST_GRADE_LABEL = 'mock';
export function estimateGrade(track, score) {
  const s = Math.max(0, Math.min(MAX_SCORE, Number(score) || 0));
  const pct = Math.round((s / MAX_SCORE) * 100);
  const t = track === 'topik2' ? 'topik2' : 'topik1';
  if (t === 'topik1') {
    if (pct >= 80) return { track: t, level: 2, gradeKey: 'grade.2', pct, mock: true };
    if (pct >= 50) return { track: t, level: 1, gradeKey: 'grade.1', pct, mock: true };
    return { track: t, level: 0, gradeKey: 'grade.below1', pct, mock: true };
  }
  if (pct >= 90) return { track: t, level: 6, gradeKey: 'grade.6', pct, mock: true };
  if (pct >= 80) return { track: t, level: 5, gradeKey: 'grade.5', pct, mock: true };
  if (pct >= 65) return { track: t, level: 4, gradeKey: 'grade.4', pct, mock: true };
  if (pct >= 50) return { track: t, level: 3, gradeKey: 'grade.3', pct, mock: true };
  return { track: t, level: 0, gradeKey: 'grade.below3', pct, mock: true };
}
export function gradeBadgeText(track, score) {
  const g = estimateGrade(track, score);
  return { ...g, text: st(g.gradeKey) };
}

// ---------- 오답노트 (localStorage · 이 기기에만) ----------
export const WRONGBOOK_KEY = 'mm3d_topik_wrongbook_v1';
export const LAST_RESULT_KEY = 'mm3d_topik_last_result_v1';
export function loadWrongBook() {
  try {
    const raw = localStorage.getItem(WRONGBOOK_KEY);
    const d = raw ? JSON.parse(raw) : {};
    return d && typeof d === 'object' ? d : {};
  } catch (_) { return {}; }
}
export function saveWrongToBook(q) {
  if (!q) return null;
  const book = loadWrongBook();
  const prev = book[q.id] || { qid: q.id, count: 0 };
  book[q.id] = { qid: q.id, srcId: q.srcId, track: q.track, ts: Date.now(), count: (prev.count || 0) + 1 };
  try { localStorage.setItem(WRONGBOOK_KEY, JSON.stringify(book)); } catch (_) {}
  return book;
}
export function clearWrongBook() { try { localStorage.removeItem(WRONGBOOK_KEY); } catch (_) {} }
export function wrongBookCount() { return Object.keys(loadWrongBook()).length; }

// ---------- 문제은행 (실제 TOPIK I·II 문제 30개 · 2트랙 × 15문제) ----------
// 각 문제: { id, srcId, track, qno(1~15), zone, type(vocab|blank|order|main|match), game(listen|choice|blank|order|passage),
//            prompt[R7], questionKo, questionTr[R7], passage, passageTr[R7], audio, audioTr[R7],
//            options[{ko, tr[R7], correct}], tokens[], answer, hint[R7], why[R7], wz }
// ※ KO 시험 지문·보기·정답은 실제 TOPIK 문제 원문 그대로. 번역·힌트·해설·듣기 지문만 7개국어로 보강.
export const QUESTIONS = [
  // ===================== TOPIK I (초급 1~2급) · 듣기 5 (q1~q5) =====================
  {
    id: 'tp1-01', srcId: 't1_v01', track: 'topik1', qno: 1, zone: 'B', type: 'vocab', game: 'listen',
    prompt: R('🔊 음성을 듣고 알맞은 곳을 고르세요', '🔊 Listen and choose the right place', '🔊 音声を聞いて、合う場所を選びましょう', '🔊 听录音，选择正确的地点', '🔊 Nghe và chọn địa điểm đúng', '🔊 Dengarkan dan pilih tempat yang tepat', '🔊 Escucha y elige el lugar correcto'),
    audio: '물건을 사고 돈을 내는 곳입니다.',
    audioTr: R('물건을 사고 돈을 내는 곳입니다.', 'It is a place where you buy things and pay money.', '物を買ってお金を払う所です。', '这是买东西、付钱的地方。', 'Đây là nơi bạn mua đồ và trả tiền.', 'Ini adalah tempat membeli barang dan membayar.', 'Es un lugar donde compras cosas y pagas.'),
    options: [
      { ko: '가게', tr: R('가게 — 물건을 사고파는 곳', 'store / shop — where you buy things', '店 — 物を売買する所', '商店 — 买卖东西的地方', 'cửa hàng — nơi mua bán', 'toko — tempat jual beli', 'tienda — donde se compra y vende'), correct: true },
      { ko: '병원', tr: R('병원 — 아플 때 가는 곳', 'hospital — where you go when you are sick', '病院 — 病気のときに行く所', '医院 — 生病时去的地方', 'bệnh viện — nơi đến khi bị ốm', 'rumah sakit — tempat saat sakit', 'hospital — donde vas cuando estás enfermo') },
      { ko: '도서관', tr: R('도서관 — 책을 빌리는 곳', 'library — where you borrow books', '図書館 — 本を借りる所', '图书馆 — 借书的地方', 'thư viện — nơi mượn sách', 'perpustakaan — tempat meminjam buku', 'biblioteca — donde prestan libros') },
      { ko: '은행', tr: R('은행 — 돈을 찾는 곳', 'bank — where you take out money', '銀行 — お金をおろす所', '银行 — 取钱的地方', 'ngân hàng — nơi rút tiền', 'bank — tempat menarik uang', 'banco — donde sacas dinero') },
    ],
    hint: R('물건을 사다 = buy · 돈을 내다 = pay · 곳 = place → 가게', 'Romanization: mul-geon-eul sa-go don-eul nae-neun got-im-ni-da · mul-geon = goods · sa-da = buy · don-eul nae-da = pay · got = place → a store / shop', '물건＝物・사다＝買う・돈을 내다＝お金を払う・곳＝場所 → 店', '물건＝物品 · 사다＝买 · 돈을 내다＝付钱 · 곳＝地方 → 商店', 'mul-geon = đồ vật · sa-da = mua · don-eul nae-da = trả tiền · got = nơi → cửa hàng', 'mul-geon = barang · sa-da = membeli · don-eul nae-da = membayar · got = tempat → toko', 'mul-geon = cosas · sa-da = comprar · don-eul nae-da = pagar · got = lugar → tienda'),
    why: R("물건을 파는 곳은 '가게'예요. 병원은 아플 때, 도서관은 책을 빌릴 때, 은행은 돈을 찾을 때 갑니다.", 'The place that sells things is a store. You go to a hospital when sick, a library to borrow books, and a bank to take out money.', '物を売る所は店です。病院は病気のとき、図書館は本を借りるとき、銀行はお金をおろすときに行きます。', '卖东西的地方是商店。医院是生病时去、图书馆是借书时去、银行是取钱时去的地方。', 'Nơi bán đồ là cửa hàng. Bệnh viện khi bị ốm, thư viện khi mượn sách, ngân hàng khi rút tiền.', 'Tempat menjual barang adalah toko. Rumah sakit saat sakit, perpustakaan untuk meminjam buku, bank untuk menarik uang.', 'El lugar que vende cosas es la tienda. Al hospital vas si estás enfermo, a la biblioteca a pedir libros y al banco a sacar dinero.'),
    wz: 'beginner1',
  },
  {
    id: 'tp1-02', srcId: 't1_v03', track: 'topik1', qno: 2, zone: 'B', type: 'vocab', game: 'listen',
    prompt: R('🔊 음성을 듣고 알맞은 곳을 고르세요', '🔊 Listen and choose the right place', '🔊 音声を聞いて、合う場所を選びましょう', '🔊 听录音，选择正确的地点', '🔊 Nghe và chọn địa điểm đúng', '🔊 Dengarkan dan pilih tempat yang tepat', '🔊 Escucha y elige el lugar correcto'),
    audio: '몸이 아플 때 가는 곳을 고르십시오.',
    audioTr: R('몸이 아플 때 가는 곳을 고르십시오.', 'Choose the place you go to when your body hurts.', '体が痛いときに行く所を選びなさい。', '请选择身体不舒服时去的地方。', 'Hãy chọn nơi bạn đến khi thấy trong người không khỏe.', 'Pilihlah tempat yang kamu tuju saat badanmu sakit.', 'Elige el lugar al que vas cuando te duele el cuerpo.'),
    options: [
      { ko: '병원', tr: R('병원 — 아플 때 가는 곳', 'hospital — where you go when sick', '病院 — 病気のときに行く所', '医院 — 生病时去的地方', 'bệnh viện — nơi đến khi bị ốm', 'rumah sakit — tempat saat sakit', 'hospital — donde vas si estás enfermo'), correct: true },
      { ko: '미용실', tr: R('미용실 — 머리를 자르는 곳', 'hair salon — where you cut your hair', '美容室 — 髪を切る所', '美发店 — 理发的地方', 'tiệm tóc — nơi cắt tóc', 'salon — tempat potong rambut', 'peluquería — donde te cortas el pelo') },
      { ko: '운동장', tr: R('운동장 — 운동하는 곳', 'playground / field — where you exercise', '運動場 — 運動する所', '操场 — 运动的地方', 'sân vận động — nơi tập thể dục', 'lapangan — tempat berolahraga', 'campo deportivo — donde haces deporte') },
      { ko: '우체국', tr: R('우체국 — 편지를 보내는 곳', 'post office — where you send letters', '郵便局 — 手紙を送る所', '邮局 — 寄信的地方', 'bưu điện — nơi gửi thư', 'kantor pos — tempat mengirim surat', 'oficina de correos — donde envías cartas') },
    ],
    hint: R('몸이 아프다 = to be sick · 가는 곳 = the place you go → 병원', 'Romanization: mom-i a-peul ttae ga-neun got-eul go-reu-sip-si-o · mom-i a-peu-da = to be sick · ga-neun got = the place you go → hospital', '몸이 아프다＝体が痛い・가는 곳＝行く所 → 病院', '몸이 아프다＝身体不舒服 · 가는 곳＝去的地方 → 医院', 'mom-i a-peu-da = bị ốm · ga-neun got = nơi đến → bệnh viện', 'mom-i a-peu-da = sakit · ga-neun got = tempat yang dituju → rumah sakit', 'mom-i a-peu-da = estar enfermo · ga-neun got = lugar al que vas → hospital'),
    why: R('몸이 아프면 병원에 가서 의사 선생님께 진찰을 받습니다.', 'When you are sick, you go to a hospital and see a doctor.', '体が痛いときは病院に行ってお医者さんに診てもらいます。', '身体不舒服时去医院让医生检查。', 'Khi bị ốm, bạn đến bệnh viện để bác sĩ khám.', 'Saat sakit, kamu pergi ke rumah sakit untuk diperiksa dokter.', 'Cuando estás enfermo, vas al hospital y te atiende un médico.'),
    wz: 'speaking',
  },
  {
    id: 'tp1-03', srcId: 't1_v06', track: 'topik1', qno: 3, zone: 'B', type: 'vocab', game: 'listen',
    prompt: R('🔊 음성을 듣고 알맞은 것을 고르세요', '🔊 Listen and choose the right item', '🔊 音声を聞いて、合うものを選びましょう', '🔊 听录音，选择正确的物品', '🔊 Nghe và chọn đồ vật đúng', '🔊 Dengarkan dan pilih benda yang tepat', '🔊 Escucha y elige el objeto correcto'),
    audio: '지갑 안에 넣고 다니는 것으로 알맞은 것을 고르십시오.',
    audioTr: R('지갑 안에 넣고 다니는 것으로 알맞은 것을 고르십시오.', 'Choose the thing that fits inside a wallet that you carry around.', '財布の中に入れて持ち歩くものとして合うものを選びなさい。', '请选择适合放在钱包里随身携带的东西。', 'Hãy chọn thứ phù hợp để mang theo trong ví.', 'Pilihlah benda yang cocok dibawa di dalam dompet.', 'Elige la cosa que llevas dentro de la cartera.'),
    options: [
      { ko: '돈', tr: R('돈 — 지갑에 넣는 것', 'money — what you keep in a wallet', 'お金 — 財布に入れるもの', '钱 — 放进钱包里的东西', 'tiền — thứ để trong ví', 'uang — yang disimpan di dompet', 'dinero — lo que guardas en la cartera'), correct: true },
      { ko: '우산', tr: R('우산 — 비 올 때 쓰는 것', 'umbrella — used when it rains', '傘 — 雨のときに使うもの', '雨伞 — 下雨时用的', 'ô — dùng khi trời mưa', 'payung — dipakai saat hujan', 'paraguas — se usa cuando llueve') },
      { ko: '책상', tr: R('책상 — 공부하는 가구', 'desk — furniture for studying', '机 — 勉強する家具', '书桌 — 学习用的家具', 'bàn học — đồ nội thất để học', 'meja — perabot untuk belajar', 'escritorio — mueble para estudiar') },
      { ko: '냉장고', tr: R('냉장고 — 음식을 보관하는 가전', 'refrigerator — appliance for keeping food', '冷蔵庫 — 食べ物を保管する家電', '冰箱 — 保存食物的电器', 'tủ lạnh — đồ điện giữ thức ăn', 'kulkas — alat untuk menyimpan makanan', 'nevera — aparato para guardar comida') },
    ],
    hint: R('지갑 = wallet · 돈 = money · 우산 = umbrella · 책상 = desk · 냉장고 = fridge → 돈', 'Romanization: ji-gap an-e neo-go da-ni-neun geos · ji-gap = wallet · an = inside · done = money → money', '지갑＝財布・돈＝お金・우산＝傘・책상＝机・냉장고＝冷蔵庫 → 돈', '지갑＝钱包 · 돈＝钱 · 우산＝雨伞 · 책상＝书桌 · 냉장고＝冰箱 → 돈', 'ji-gap = ví · don = tiền · u-san = ô · chaek-sang = bàn · naeng-jang-go = tủ lạnh → tiền', 'ji-gap = dompet · don = uang · u-san = payung · chaek-sang = meja · naeng-jang-go = kulkas → uang', 'ji-gap = cartera · don = dinero · u-san = paraguas · chaek-sang = escritorio · naeng-jang-go = nevera → dinero'),
    why: R('지갑은 돈이나 카드를 넣고 다니는 물건이에요.', 'A wallet is the thing you carry money or cards in.', '財布はお金やカードを入れて持ち歩く物です。', '钱包是装钱或卡随身携带的东西。', 'Ví là đồ vật đựng tiền hoặc thẻ để mang theo.', 'Dompet adalah benda untuk membawa uang atau kartu.', 'La cartera es donde llevas el dinero o las tarjetas.'),
    wz: 'beginner1',
  },
  {
    id: 'tp1-04', srcId: 't1_v07', track: 'topik1', qno: 4, zone: 'B', type: 'vocab', game: 'listen',
    prompt: R('🔊 음성을 잘 듣고 빈칸에 알맞은 것을 고르세요', '🔊 Listen carefully and choose the right word for the blank', '🔊 音声をよく聞いて、空欄に合うものを選びましょう', '🔊 仔细听录音，选择正确的填空词', '🔊 Nghe kỹ và chọn từ đúng điền vào chỗ trống', '🔊 Dengarkan baik-baik dan pilih kata yang tepat untuk rumpang', '🔊 Escucha con atención y elige la palabra correcta para el hueco'),
    audio: '저는 아침마다 우유를 마셔요.',
    audioTr: R('저는 아침마다 우유를 마셔요.', 'I drink milk every morning.', '私は毎朝牛乳を飲みます。', '我每天早上喝牛奶。', 'Tôi uống sữa mỗi sáng.', 'Saya minum susu setiap pagi.', 'Bebo leche todas las mañanas.'),
    options: [
      { ko: '를', tr: R('를 — 목적어 조사 (받침 없음)', 'reul — object particle (after a vowel)', '를 — 目的語の助詞（パッチムなし）', '를 — 宾格助词（无收音）', '를 — trợ từ tân ngữ (không có batchim)', '를 — partikel objek (tanpa batchim)', '를 — partícula de objeto (sin consonante final)'), correct: true },
      { ko: '가', tr: R('가 — 주어 조사', 'ga — subject particle', '가 — 主語の助詞', '가 — 主格助词', '가 — trợ từ chủ ngữ', '가 — partikel subjek', '가 — partícula de sujeto') },
      { ko: '에', tr: R('에 — 장소·시간 조사', 'e — place / time particle', '에 — 場所・時間の助詞', '에 — 场所·时间助词', '에 — trợ từ nơi chốn / thời gian', '에 — partikel tempat / waktu', '에 — partícula de lugar / tiempo') },
      { ko: '와', tr: R('와 — ∼와 함께·그리고', 'wa — and / with', '와 — 「〜と」（一緒に）', '와 — 和、与', '와 — và / với', '와 — dan / dengan', '와 — y / con') },
    ],
    hint: R('우유(받침 없음) + 목적어 조사 → 를 · 에는 장소, 가는 주어, 와는 「∼과」', 'Romanization: jeo-neun a-chim-ma-da u-yu-reul ma-syeo-yo · u-yu = milk · -reul = object particle after a vowel → I drink milk every morning', '우유＝牛乳（パッチムなし）＋目的語「를」 → 毎朝牛乳を飲みます', '우유＝牛奶（无收音）＋宾格助词「를」 → 每天早上喝牛奶', 'u-yu = sữa (không có batchim) + trợ từ tân ngữ 를 → uống sữa', 'u-yu = susu (tanpa batchim) + partikel objek 를 → minum susu', 'u-yu = leche (sin consonante final) + partícula 를 → beber leche'),
    why: R("'우유'처럼 받침이 없는 명사 뒤에서 목적어를 나타내는 조사는 '를'입니다.", 'After a noun with no final consonant, like milk, the particle that marks the object is -reul.', '「牛乳」のようにパッチムのない名詞の後で目的語を表す助詞は「를」です。', '像“牛奶”这样没有收音的名词后面，表示宾语的助词是“를”。', 'Sau danh từ không có batchim như u-yu, trợ từ đánh dấu tân ngữ là 를.', 'Setelah kata benda tanpa batchim seperti u-yu, partikel penanda objek adalah 를.', 'Tras un sustantivo sin consonante final como u-yu, la partícula que marca el objeto es 를.'),
    wz: 'basics1',
  },
  {
    id: 'tp1-05', srcId: 't1_v09', track: 'topik1', qno: 5, zone: 'B', type: 'vocab', game: 'listen',
    prompt: R('🔊 대화를 듣고 빈칸에 알맞은 것을 고르세요', '🔊 Listen to the dialogue and choose the right word for the blank', '🔊 会話を聞いて、空欄に合うものを選びましょう', '🔊 听对话，选择正确的填空词', '🔊 Nghe đoạn hội thoại và chọn từ đúng điền vào chỗ trống', '🔊 Dengarkan dialog dan pilih kata yang tepat untuk rumpang', '🔊 Escucha el diálogo y elige la palabra correcta para el hueco'),
    audio: '가: 어디에 가요? 나: 도서관에 가요.',
    audioTr: R('가: 어디에 가요? 나: 도서관에 가요.', 'A: Where are you going? B: I am going to the library.', 'A：どこに行きますか？ B：図書館に行きます。', 'A：你去哪里？ B：去图书馆。', 'A: Bạn đi đâu? B: Tôi đi thư viện.', 'A: Kamu pergi ke mana? B: Saya pergi ke perpustakaan.', 'A: ¿A dónde vas? B: Voy a la biblioteca.'),
    options: [
      { ko: '에', tr: R('에 — 장소 + 가다 (∼에 가요)', 'e — place + go (to)', '에 — 場所＋行く（〜に行く）', '에 — 场所＋去（去某地）', '에 — nơi + đi (đi đến)', '에 — tempat + pergi (ke)', '에 — lugar + ir (a)'), correct: true },
      { ko: '를', tr: R('를 — 목적어 조사', 'reul — object particle', '를 — 目的語の助詞', '를 — 宾格助词', '를 — trợ từ tân ngữ', '를 — partikel objek', '를 — partícula de objeto') },
      { ko: '이', tr: R('이 — 주어 조사 (받침 있음)', 'i — subject particle (after a consonant)', '이 — 主語の助詞（パッチムあり）', '이 — 主格助词（有收音）', '이 — trợ từ chủ ngữ (có batchim)', '이 — partikel subjek (dengan batchim)', '이 — partícula de sujeto (con consonante final)') },
      { ko: '와', tr: R('와 — ∼와 함께·그리고', 'wa — and / with', '와 — 「〜と」', '와 — 和、与', '와 — và / với', '와 — dan / dengan', '와 — y / con') },
    ],
    hint: R('장소 + 가다 → 에 (도서관에 가요) · 를는 목적어, 이는 주어, 와는 「∼과」', 'Romanization: do-seo-gwan-e ga-yo · do-seo-gwan = library · -e = to · ga-yo = go → I go to the library', '도서관＝図書館・에＝「〜に」・가요＝行きます → 図書館に行きます', '도서관＝图书馆 · 에＝“到/去” · 가요＝去 → 去图书馆', 'do-seo-gwan = thư viện · 에 = đến · ga-yo = đi → đi đến thư viện', 'do-seo-gwan = perpustakaan · 에 = ke · ga-yo = pergi → pergi ke perpustakaan', 'do-seo-gwan = biblioteca · 에 = a · ga-yo = ir → voy a la biblioteca'),
    why: R("장소를 나타내는 명사 뒤에 '가다'가 오면 '도서관에 가요'처럼 조사 '에'를 씁니다.", 'When a place noun is followed by to go, we use the particle -e, as in: I go to the library.', '場所を表す名詞の後に「行く」が来るときは、「図書館に行きます」のように助詞「에」を使います。', '表示场所的名词后面接“去”时，用助词“에”，如“去图书馆”。', 'Khi danh từ chỉ nơi chốn đứng trước động từ đi, dùng trợ từ 에, như đi thư viện.', 'Saat kata tempat diikuti kata kerja pergi, gunakan partikel 에, seperti pergi ke perpustakaan.', 'Cuando un lugar va seguido del verbo ir, se usa la partícula 에: voy a la biblioteca.'),
    wz: 'listening2',
  },

  // ===================== TOPIK I · 읽기·빈칸 10 (q6~q15) =====================
  {
    id: 'tp1-06', srcId: 't1_v02', track: 'topik1', qno: 6, zone: 'C', type: 'vocab', game: 'choice',
    questionKo: "'길다'의 반대말로 알맞은 것을 고르십시오.",
    questionTr: R("'길다'의 반대말로 알맞은 것을 고르십시오.", "Choose the word that is the opposite of 'long'.", '「長い」の反対語として合うものを選びなさい。', '请选择“长”的反义词。', 'Hãy chọn từ trái nghĩa với “dài”.', 'Pilihlah kata yang berlawanan dengan “panjang”.', 'Elige el antónimo de “largo”.'),
    options: [
      { ko: '짧다', tr: R('짧다 — 길다의 반대말', 'short — opposite of long', '短い — 長いの反対', '短 — 长的反义词', 'ngắn — trái nghĩa với dài', 'pendek — lawan dari panjang', 'corto — opuesto de largo'), correct: true },
      { ko: '좁다', tr: R('좁다 — 넓다의 반대말', 'narrow — opposite of wide', '狭い — 広いの反対', '窄 — 宽的反义词', 'hẹp — trái nghĩa với rộng', 'sempit — lawan dari lebar', 'estrecho — opuesto de ancho') },
      { ko: '얕다', tr: R('얕다 — 깊다의 반대말', 'shallow — opposite of deep', '浅い — 深いの反対', '浅 — 深的反义词', 'nông — trái nghĩa với sâu', 'dangkal — lawan dari dalam', 'poco profundo — opuesto de profundo') },
      { ko: '가볍다', tr: R('가볍다 — 무겁다의 반대말', 'light — opposite of heavy', '軽い — 重いの反対', '轻 — 重的反义词', 'nhẹ — trái nghĩa với nặng', 'ringan — lawan dari berat', 'ligero — opuesto de pesado') },
    ],
    hint: R('반대말 = opposite word · 길다(길) ↔ 짧다(짧) · 좁다↔넓다 · 얕다↔깊다 · 가볍다↔무겁다', 'Romanization: gil-da = long · jjalb-da = short · jop-da = narrow · yat-da = shallow · ga-byeop-da = light → jjalb-da', '길다＝長い・짧다＝短い・좁다＝狭い・얕다＝浅い・가볍다＝軽い → 짧다', '길다＝长 · 짧다＝短 · 좁다＝窄 · 얕다＝浅 · 가볍다＝轻 → 짧다', 'gil-da = dài · jjalb-da = ngắn · jop-da = hẹp · yat-da = nông · ga-byeop-da = nhẹ → ngắn', 'gil-da = panjang · jjalb-da = pendek · jop-da = sempit · yat-da = dangkal · ga-byeop-da = ringan → pendek', 'gil-da = largo · jjalb-da = corto · jop-da = estrecho · yat-da = poco profundo · ga-byeop-da = ligero → corto'),
    why: R('길다의 반대말은 짧다예요. 좁다의 반대는 넓다, 얕다의 반대는 깊다입니다.', 'The opposite of long is short. The opposite of narrow is wide, and the opposite of shallow is deep.', '「長い」の反対語は「短い」です。「狭い」の反対は「広い」、「浅い」の反対は「深い」です。', '“长”的反义词是“短”。“窄”的反义词是“宽”，“浅”的反义词是“深”。', 'Trái nghĩa với dài là ngắn. Trái nghĩa với hẹp là rộng, với nông là sâu.', 'Lawan dari panjang adalah pendek. Lawan dari sempit adalah lebar, lawan dari dangkal adalah dalam.', 'El antónimo de largo es corto. El de estrecho es ancho, y el de poco profundo es profundo.'),
    wz: 'opposites10',
  },
  {
    id: 'tp1-07', srcId: 't1_v05', track: 'topik1', qno: 7, zone: 'C', type: 'vocab', game: 'choice',
    questionKo: "'숙제를 ( )'에 들어갈 말로 알맞은 것을 고르십시오.",
    questionTr: R("'숙제를 ( )'에 들어갈 말로 알맞은 것을 고르십시오.", "Choose the right word to fill in 'homework ( )'.", '「宿題を（　）」に入る言葉として合うものを選びなさい。', '请选择能填入“做作业（ ）”中的词。', 'Hãy chọn từ đúng điền vào “bài tập ( )”.', 'Pilihlah kata yang tepat untuk melengkapi “PR ( )”.', 'Elige la palabra correcta para completar “los deberes ( )”.'),
    options: [
      { ko: '해요', tr: R('해요 — 하다 (do) · 숙제를 해요', 'do — to do · do homework', 'する — 하다（宿題をする）', '做 — 하다（做作业）', 'làm — làm bài tập', 'mengerjakan — mengerjakan PR', 'hacer — hacer los deberes'), correct: true },
      { ko: '와요', tr: R('와요 — 오다 (come)', 'come — to come', '来る — 오다', '来 — 오다', 'đến — đến', 'datang — datang', 'venir — venir') },
      { ko: '사요', tr: R('사요 — 사다 (buy)', 'buy — to buy', '買う — 사다', '买 — 사다', 'mua — mua', 'membeli — membeli', 'comprar — comprar') },
      { ko: '자요', tr: R('자요 — 자다 (sleep)', 'sleep — to sleep', '寝る — 자다', '睡 — 자다', 'ngủ — ngủ', 'tidur — tidur', 'dormir — dormir') },
    ],
    hint: R('숙제 = homework · 숙제는 「하다」 동사를 써요 → 숙제를 해요 · 시험도 「시험을 봐요」', 'Romanization: suk-je-reul hae-yo · suk-je = homework · ha-da = to do → do homework', '숙제＝宿題・하다＝する → 宿題をします', '숙제＝作业 · 하다＝做 → 做作业', 'suk-je = bài tập · ha-da = làm → làm bài tập', 'suk-je = PR · ha-da = mengerjakan → mengerjakan PR', 'suk-je = deberes · ha-da = hacer → hacer los deberes'),
    why: R("숙제는 '하다'를 써서 '숙제를 해요'라고 합니다. 시험도 '시험을 봐요'처럼 동사를 함께 익혀 두세요.", "For homework we use the verb to do: do homework. Also remember that you 'take' an exam in Korean.", '宿題は「する」を使って「宿題をします」と言います。試験も「試験を受けます」のように動詞と一緒に覚えましょう。', '“作业”要搭配“做”：做作业。考试也请和动词一起记：“参加考试”。', 'Với bài tập, ta dùng động từ làm: làm bài tập. Thi cử cũng nên học cùng động từ: thi.', 'Untuk PR kita pakai kata kerja mengerjakan: mengerjakan PR. Ujian pun dipadukan dengan kata kerjanya.', 'Con los deberes se usa el verbo hacer: hacer los deberes. Los exámenes también se estudian junto con su verbo.'),
    wz: 'verb5',
  },
  {
    id: 'tp1-08', srcId: 't1_b01', track: 'topik1', qno: 8, zone: 'C', type: 'blank', game: 'blank',
    questionKo: '빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.',
    questionTr: R('빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.', 'Choose the most appropriate word to fill in the blank.', '空欄に入る言葉として最も合うものを選びなさい。', '请选择最适合填入空格的词。', 'Hãy chọn từ thích hợp nhất điền vào chỗ trống.', 'Pilihlah kata yang paling tepat untuk rumpang.', 'Elige la palabra más adecuada para el hueco.'),
    passage: '가: 이 옷은 얼마예요?\n나: 삼만 원이에요.\n가: 조금 ( ) 다른 옷을 볼게요.',
    passageTr: R('가: 이 옷은 얼마예요? 나: 삼만 원이에요. 가: 조금 ( ) 다른 옷을 볼게요.', 'A: How much are these clothes? B: They are 30,000 won. A: That is a bit ( ), so I will look at other clothes.', 'A：この服はいくらですか？ B：3万ウォンです。 A：少し（　）他の服を見ます。', 'A：这件衣服多少钱？ B：三万韩元。 A：有点（ ），我看看别的衣服吧。', 'A: Bộ đồ này bao nhiêu tiền? B: 30.000 won. A: Hơi ( ), tôi xem đồ khác nhé.', 'A: Berapa harga baju ini? B: 30.000 won. A: Agak ( ), saya lihat baju lain ya.', 'A: ¿Cuánto cuesta esta ropa? B: 30.000 wones. A: Está un poco ( ), voy a ver otra ropa.'),
    options: [
      { ko: '비싸서', tr: R('비싸서 — 값이 비싸기 때문에', 'because it is expensive', '高くて（値段が高いので）', '因为贵', 'vì đắt', 'karena mahal', 'porque es caro') , correct: true },
      { ko: '싸서', tr: R('싸서 — 값이 싸기 때문에', 'because it is cheap', '安くて（値段が安いので）', '因为便宜', 'vì rẻ', 'karena murah', 'porque es barato') },
      { ko: '예뻐서', tr: R('예뻐서 — 예쁘기 때문에', 'because it is pretty', 'きれいで（かわいいので）', '因为漂亮', 'vì đẹp', 'karena cantik', 'porque es bonito') },
      { ko: '비싸요', tr: R('비싸요 — 비싸다 (문장 끝맺음)', 'is expensive — sentence ending, not a reason', '高いです（文末）', '贵（句尾，不表原因）', 'đắt (cuối câu, không nối câu)', 'mahal (akhir kalimat)', 'es caro (final de frase)') },
    ],
    hint: R('값이 부담돼서 다른 옷을 본다 → 이유를 이어 주는 「-아서/어서」 → 비싸서', 'Romanization: bi-ssa-seo · bi-ssa-da = to be expensive · -aseo/-eoseo = because → because it is expensive', '値段が高くて他の服を見る → 理由の「-서」 → 비싸서', '因为贵所以看别的衣服 → 表原因的“-아서/어서” → 비싸서', 'Vì đắt nên xem đồ khác → dùng -아서/어서 để nêu lý do → 비싸서', 'Karena mahal jadi lihat baju lain → pakai -아서/어서 untuk alasan → 비싸서', 'Como es caro, mira otra ropa → se usa -아서/어서 para la causa → 비싸서'),
    why: R("값이 부담이 되어 다른 옷을 보겠다고 했으니 '비싸서'가 알맞습니다. 싸면 다른 옷을 볼 이유가 없지요.", "The speaker wants to see other clothes because the price is a burden, so 'expensive, so…' is right. If it were cheap, there would be no reason to look at other clothes.", '値段が負担になって他の服を見ると言っているので「高くて」が合います。安ければ他の服を見る理由がありません。', '因为觉得价格有负担才要看别的衣服，所以“因为贵”正确。便宜就没理由看别的了。', 'Người nói thấy giá hơi nặng nên muốn xem đồ khác, vì vậy “vì đắt” là đúng. Nếu rẻ thì không có lý do xem đồ khác.', 'Pembicara merasa harganya berat makanya mau lihat baju lain, jadi “karena mahal” yang tepat. Kalau murah, tidak ada alasan lihat baju lain.', 'La persona quiere ver otra ropa porque el precio le pesa, así que “porque es caro” es lo correcto. Si fuera barato, no habría motivo para mirar otra.'),
    wz: 'opposites10',
  },
  {
    id: 'tp1-09', srcId: 't1_b02', track: 'topik1', qno: 9, zone: 'C', type: 'blank', game: 'blank',
    questionKo: '빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.',
    questionTr: R('빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.', 'Choose the most appropriate word to fill in the blank.', '空欄に入る言葉として最も合うものを選びなさい。', '请选择最适合填入空格的词。', 'Hãy chọn từ thích hợp nhất điền vào chỗ trống.', 'Pilihlah kata yang paling tepat untuk rumpang.', 'Elige la palabra más adecuada para el hueco.'),
    passage: '가: 감기에 걸렸어요.\n나: 그럼 오늘은 집에서 ( ) 쉬세요.',
    passageTr: R('가: 감기에 걸렸어요. 나: 그럼 오늘은 집에서 ( ) 쉬세요.', 'A: I caught a cold. B: Then rest ( ) at home today.', 'A：風邪をひきました。 B：では今日は家で（　）休んでください。', 'A：我感冒了。 B：那今天在家（ ）休息吧。', 'A: Tôi bị cảm rồi. B: Vậy hôm nay hãy nghỉ ngơi ( ) ở nhà nhé.', 'A: Saya masuk angin. B: Kalau begitu istirahat ( ) di rumah hari ini.', 'A: Me he resfriado. B: Entonces descansa ( ) en casa hoy.'),
    options: [
      { ko: '푹', tr: R('푹 — 충분히, 마음껏 (푹 쉬세요)', 'well / thoroughly — rest well', 'ゆっくり・しっかり（ゆっくり休んで）', '好好地、充分地（好好休息）', 'nghỉ cho khỏe / thật sâu', 'istirahat dengan cukup', 'bien / a fondo (descansa bien)'), correct: true },
      { ko: '읽어', tr: R('읽어 — 읽다 (read)', 'read — to read', '読んで — 읽다', '读 — 읽다', 'đọc — đọc', 'membaca — membaca', 'lee — leer') },
      { ko: '먹어', tr: R('먹어 — 먹다 (eat)', 'eat — to eat', '食べて — 먹다', '吃 — 먹다', 'ăn — ăn', 'makan — makan', 'come — comer') },
      { ko: '씻어', tr: R('씻어 — 씻다 (wash)', 'wash — to wash', '洗って — 씻다', '洗 — 씻다', 'rửa — rửa', 'cuci — mencuci', 'lava — lavar') },
    ],
    hint: R('몸이 아플 때는 「푹 쉬세요」 (충분히 쉬세요) · 푹 = 충분히, 마음껏', 'Romanization: puk swi-se-yo · puk = fully / deeply · swi-da = to rest → get a good rest', '몸이 아플 때は「푹 쉬세요」（ゆっくり休んで） · 푹＝十分に', '身体不舒服时说“푹 쉬세요”（好好休息）· 푹＝充分地', 'Khi bị ốm hãy nói “puk swi-se-yo” (nghỉ ngơi thật tốt) · puk = thật sâu, thoải mái', 'Saat sakit ucapkan “puk swi-se-yo” (istirahatlah dengan cukup) · puk = benar-benar / sepenuhnya', 'Cuando estás enfermo se dice “puk swi-se-yo” (descansa bien) · puk = a fondo, mucho'),
    why: R("몸이 아플 때 충분히 쉬라는 뜻으로는 '푹 쉬세요'라고 합니다. '푹'은 충분히, 마음껏의 뜻이에요.", "When you tell someone sick to rest well, you say 'rest well'. Here the word means fully or to your heart's content.", '体が痛いとき、しっかり休んでほしいという意味で「푹 쉬세요」と言います。「푹」は十分に、思う存分という意味です。', '身体不舒服时，让对方充分休息就说“푹 쉬세요”。“푹”是充分地、尽情地的意思。', 'Khi khuyên người bệnh nghỉ ngơi đầy đủ, ta nói “puk swi-se-yo”. Từ này có nghĩa là thật sâu, thoải mái.', 'Saat menyuruh orang sakit beristirahat cukup, kita bilang “puk swi-se-yo”. Kata itu berarti benar-benar / sepenuhnya.', 'Cuando le dices a alguien enfermo que descanse bien, dices “puk swi-se-yo”. Esa palabra significa plenamente, a fondo.'),
    wz: 'speaking',
  },
  {
    id: 'tp1-10', srcId: 't1_b03', track: 'topik1', qno: 10, zone: 'C', type: 'blank', game: 'blank',
    questionKo: '빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.',
    questionTr: R('빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.', 'Choose the most appropriate word to fill in the blank.', '空欄に入る言葉として最も合うものを選びなさい。', '请选择最适合填入空格的词。', 'Hãy chọn từ thích hợp nhất điền vào chỗ trống.', 'Pilihlah kata yang paling tepat untuk rumpang.', 'Elige la palabra más adecuada para el hueco.'),
    passage: '봄에는 꽃이 ( ) 사람들이 공원에 많이 갑니다.',
    passageTr: R('봄에는 꽃이 ( ) 사람들이 공원에 많이 갑니다.', 'In spring, because flowers ( ), many people go to the park.', '春には花が（　）人々が公園にたくさん行きます。', '春天花（ ），很多人去公园。', 'Vào mùa xuân, hoa ( ), nhiều người đi công viên.', 'Di musim semi, karena bunga ( ), banyak orang pergi ke taman.', 'En primavera, como las flores ( ), mucha gente va al parque.'),
    options: [
      { ko: '피어서', tr: R('피어서 — 꽃이 피다 (bloom)', 'blooming — flowers open', '咲いて — 花が咲く', '开了 — 花开', 'nở — hoa nở', 'berbunga — bunga mekar', 'florecen — las flores abren'), correct: true },
      { ko: '져서', tr: R('져서 — 꽃이 지다 (fall / wither)', 'falling — flowers wilt', '散って — 花が散る', '谢了 — 花谢', 'tàn — hoa tàn', 'layu — bunga layu', 'marchitan — las flores caen') },
      { ko: '내려서', tr: R('내려서 — 내리다 (come down)', 'coming down', '降りて — 내리다', '下来', 'rơi xuống', 'turun', 'bajando') },
      { ko: '얼어서', tr: R('얼어서 — 얼다 (freeze)', 'freezing', '凍って — 얼다', '结冰', 'đóng băng', 'membeku', 'congelándose') },
    ],
    hint: R('봄 = spring · 꽃이 피다 = flowers bloom · 꽃이 지다 = flowers fall → 피어서', 'Romanization: pi-eo-seo · kkoch-i pi-da = flowers bloom · kkoch-i ji-da = flowers fall → because flowers bloom', '봄＝春・꽃이 피다＝花が咲く・꽃이 지다＝花が散る → 피어서', '봄＝春天 · 꽃이 피다＝花开 · 꽃이 지다＝花谢 → 피어서', 'pi-eo-seo · kkoch-i pi-da = hoa nở · kkoch-i ji-da = hoa tàn → vì hoa nở', 'pi-eo-seo · kkoch-i pi-da = bunga mekar · kkoch-i ji-da = bunga layu → karena bunga mekar', 'pi-eo-seo · kkoch-i pi-da = las flores florecen · kkoch-i ji-da = las flores caen → porque florecen'),
    why: R('봄에 꽃이 피면 사람들이 꽃을 보러 공원에 갑니다. 꽃이 지는 것은 봄이 지나갈 때예요.', 'In spring, when flowers bloom, people go to the park to see them. Flowers fall when spring is passing.', '春に花が咲くと、人々は花を見に公園へ行きます。花が散るのは春が過ぎていくときです。', '春天花开时，人们去公园赏花。花谢是春天过去的时候。', 'Mùa xuân hoa nở thì mọi người đi công viên ngắm hoa. Hoa tàn là khi mùa xuân qua đi.', 'Di musim semi saat bunga mekar, orang pergi ke taman melihat bunga. Bunga layu saat musim semi berakhir.', 'En primavera, cuando florecen las flores, la gente va al parque a verlas. Las flores caen cuando la primavera se acaba.'),
    wz: 'basics1',
  },
  {
    id: 'tp1-11', srcId: 't1_o01', track: 'topik1', qno: 11, zone: 'C', type: 'order', game: 'order',
    questionKo: '단어를 순서에 맞게 배열하여 문장을 완성하십시오.',
    questionTr: R('단어를 순서에 맞게 배열하여 문장을 완성하십시오.', 'Arrange the words in the correct order to complete the sentence.', '単語を正しい順に並べて文を完成させなさい。', '请把词语按正确顺序排列成句子。', 'Hãy sắp xếp các từ theo đúng thứ tự để hoàn thành câu.', 'Susunlah kata-kata dengan urutan yang benar untuk melengkapi kalimat.', 'Ordena las palabras correctamente para completar la frase.'),
    tokens: ['저는', '아침을', '먹고', '학교에', '갑니다'],
    answer: '저는 아침을 먹고 학교에 갑니다',
    answerTr: R('저는 아침을 먹고 학교에 갑니다', 'I eat breakfast and then go to school.', '私は朝ごはんを食べて学校に行きます。', '我吃完早饭去学校。', 'Tôi ăn sáng rồi đi học.', 'Saya makan pagi lalu pergi ke sekolah.', 'Desayuno y luego voy a la escuela.'),
    hint: R('저는(I) → 아침을(breakfast) → 먹고(eat and) → 학교에(to school) → 갑니다(go)', 'Romanization: jeo-neun a-chim-eul meok-go hak-gyo-e gam-ni-da · meok-go = eat and · hak-gyo-e = to school · gam-ni-da = go', '저는＝私は → 아침을＝朝ごはんを → 먹고＝食べて → 학교에＝学校へ → 갑니다＝行きます', '저는＝我 → 아침을＝早饭 → 먹고＝吃完并 → 학교에＝去学校 → 갑니다＝去', 'jeo-neun (tôi) → a-chim-eul (bữa sáng) → meok-go (ăn rồi) → hak-gyo-e (đến trường) → gam-ni-da (đi)', 'jeo-neun (saya) → a-chim-eul (sarapan) → meok-go (makan lalu) → hak-gyo-e (ke sekolah) → gam-ni-da (pergi)', 'jeo-neun (yo) → a-chim-eul (desayuno) → meok-go (como y) → hak-gyo-e (a la escuela) → gam-ni-da (voy)'),
    why: R("'먹다'에 '-고'를 붙여 두 동작을 이으면 '아침을 먹고 학교에 갑니다'가 됩니다.", "Joining the two actions with -go gives: 'I eat breakfast and then go to school'.", '「먹다」に「-고」を付けて二つの動作をつなぐと「아침을 먹고 학교에 갑니다」になります。', '把“吃”加上“-고”连接两个动作，就成了“吃完早饭去学校”。', 'Nối hai hành động bằng -고 sẽ được câu: ăn sáng rồi đi học.', 'Menyambungkan dua tindakan dengan -고 menjadi: makan sarapan lalu pergi ke sekolah.', 'Uniendo las dos acciones con -고 queda: desayuno y voy a la escuela.'),
    wz: 'verb5',
  },
  {
    id: 'tp1-12', srcId: 't1_o03', track: 'topik1', qno: 12, zone: 'C', type: 'order', game: 'order',
    questionKo: '단어를 순서에 맞게 배열하여 문장을 완성하십시오.',
    questionTr: R('단어를 순서에 맞게 배열하여 문장을 완성하십시오.', 'Arrange the words in the correct order to complete the sentence.', '単語を正しい順に並べて文を完成させなさい。', '请把词语按正确顺序排列成句子。', 'Hãy sắp xếp các từ theo đúng thứ tự để hoàn thành câu.', 'Susunlah kata-kata dengan urutan yang benar untuk melengkapi kalimat.', 'Ordena las palabras correctamente para completar la frase.'),
    tokens: ['비가', '와서', '우산을', '가지고', '나갔습니다'],
    answer: '비가 와서 우산을 가지고 나갔습니다',
    answerTr: R('비가 와서 우산을 가지고 나갔습니다', 'Because it rained, I took an umbrella and went out.', '雨が降ったので傘を持って出かけました。', '因为下雨，我带着伞出去了。', 'Vì trời mưa nên tôi mang ô ra ngoài.', 'Karena hujan, saya membawa payung lalu keluar.', 'Como llovió, cogí el paraguas y salí.'),
    hint: R('비가(rain) → 와서(because it comes) → 우산을(umbrella) → 가지고(taking) → 나갔습니다(went out)', 'Romanization: bi-ga wa-seo u-san-eul ga-ji-go na-gat-seum-ni-da · bi-ga wa-seo = because it rains · u-san = umbrella → I went out with an umbrella', '비가＝雨が → 와서＝降るので → 우산을＝傘を → 가지고＝持って → 나갔습니다＝出かけました', '비가＝雨 → 와서＝因为下 → 우산을＝雨伞 → 가지고＝带着 → 나갔습니다＝出去了', 'bi-ga (trời mưa) → wa-seo (vì mưa) → u-san-eul (cái ô) → ga-ji-go (mang theo) → na-gat-seum-ni-da (đi ra)', 'bi-ga (hujan) → wa-seo (karena turun) → u-san-eul (payung) → ga-ji-go (membawa) → na-gat-seum-ni-da (keluar)', 'bi-ga (lluvia) → wa-seo (como llueve) → u-san-eul (paraguas) → ga-ji-go (llevando) → na-gat-seum-ni-da (salí)'),
    why: R("비가 오는 것이 우산을 가지고 나간 이유이므로 '-아서/어서'로 이유를 이어 줍니다.", "The rain is the reason for taking the umbrella, so we connect the reason with -aseo/-eoseo.", '雨が降ることが傘を持って出かけた理由なので、「-아서/어서」で理由をつなぎます。', '下雨是带伞出去的原因，所以用“-아서/어서”连接原因。', 'Trời mưa là lý do mang ô nên nối lý do bằng -aseo/eoseo.', 'Hujan adalah alasan membawa payung, jadi alasannya disambung dengan -aseo/eoseo.', 'La lluvia es la razón de llevar paraguas, así que la causa se une con -aseo/-eoseo.'),
    wz: 'basics1',
  },
  {
    id: 'tp1-13', srcId: 't1_m01', track: 'topik1', qno: 13, zone: 'C', type: 'main', game: 'passage',
    questionKo: '이 글의 중심 생각을 고르십시오.',
    questionTr: R('이 글의 중심 생각을 고르십시오.', 'Choose the main idea of this text.', 'この文章の中心的な考えを選びなさい。', '请选择本文的中心思想。', 'Hãy chọn ý chính của đoạn văn.', 'Pilihlah gagasan utama teks ini.', 'Elige la idea principal del texto.'),
    passage: '한국 사람들은 식사할 때 밥과 국을 함께 먹습니다. 그리고 반찬을 여러 가지 준비합니다. 반찬은 조금씩 여러 종류를 먹기 때문에 영양이 좋습니다.',
    passageTr: R('한국 사람들은 식사할 때 밥과 국을 함께 먹습니다. 그리고 반찬을 여러 가지 준비합니다. 반찬은 조금씩 여러 종류를 먹기 때문에 영양이 좋습니다.', 'Koreans eat rice and soup together at a meal. They also prepare many kinds of side dishes. Because they eat a little of many side dishes, the meal is nutritious.', '韓国の人は食事のとき、ごはんとスープを一緒に食べます。そしておかずをいろいろ用意します。おかずを少しずついろいろな種類食べるので栄養がいいです。', '韩国人吃饭时米饭和汤一起吃，还会准备很多种小菜。小菜每样吃一点、种类多，所以营养好。', 'Người Hàn Quốc ăn cơm và canh cùng nhau. Họ chuẩn bị nhiều loại món phụ. Vì ăn mỗi loại một chút nên dinh dưỡng tốt.', 'Orang Korea makan nasi dan sup bersama. Mereka menyiapkan berbagai macam lauk. Karena makan lauk bervariasi sedikit-sedikit, gizinya baik.', 'Los coreanos comen arroz y sopa juntos. También preparan muchos acompañamientos. Como comen un poco de varios, la comida es nutritiva.'),
    options: [
      { ko: '반찬은 만들기가 아주 어렵습니다.', tr: R('반찬은 만들기가 아주 어렵습니다. — Making side dishes is very hard.', 'Making side dishes is very hard.', 'おかずを作るのはとても難しいです。', '做小菜非常难。', 'Làm món phụ rất khó.', 'Membuat lauk sangat sulit.', 'Preparar acompañamientos es muy difícil.') },
      { ko: '한국 음식은 영양이 좋은 편입니다.', tr: R('한국 음식은 영양이 좋은 편입니다. — Korean food tends to be nutritious.', 'Korean food tends to be nutritious.', '韓国料理は栄養がいい方です。', '韩国菜比较有营养。', 'Món ăn Hàn Quốc khá giàu dinh dưỡng.', 'Makanan Korea cenderung bergizi.', 'La comida coreana tiende a ser nutritiva.'), correct: true },
      { ko: '한국 사람들은 국을 먹지 않습니다.', tr: R('한국 사람들은 국을 먹지 않습니다. — Koreans do not eat soup.', 'Koreans do not eat soup.', '韓国の人はスープを食べません。', '韩国人不吃汤。', 'Người Hàn Quốc không ăn canh.', 'Orang Korea tidak makan sup.', 'Los coreanos no comen sopa.') },
      { ko: '식사할 때 반찬은 한 가지만 먹습니다.', tr: R('식사할 때 반찬은 한 가지만 먹습니다. — They eat only one side dish.', 'They eat only one side dish at a meal.', '食事のときおかずは一種類だけ食べます。', '吃饭时只吃一种小菜。', 'Khi ăn chỉ ăn một loại món phụ.', 'Saat makan hanya makan satu lauk.', 'En la comida solo comen un acompañamiento.') },
    ],
    hint: R('중심 생각 = main idea · 마지막 문장 「여러 종류를 먹기 때문에 영양이 좋습니다」에 주목', 'Romanization: yeong-yang-i jo-seum-ni-da · yeong-yang = nutrition · jo-da = to be good → Korean food is nutritious', '中心思想＝main idea・最後の文「いろいろな種類を食べるので栄養がいい」に注目', '중심 생각＝中心思想 · 注意最后一句“吃多种小菜所以营养好”', 'yeong-yang = dinh dưỡng · jo-da = tốt → món ăn Hàn Quốc giàu dinh dưỡng', 'yeong-yang = gizi · jo-da = baik → makanan Korea bergizi', 'yeong-yang = nutrición · jo-da = ser bueno → la comida coreana es nutritiva'),
    why: R('여러 가지 반찬을 조금씩 먹어서 영양이 좋다는 점이 글의 중심입니다.', 'The main point is that eating many side dishes in small amounts makes the meal nutritious.', 'いろいろなおかずを少しずつ食べるので栄養がいいという点が文章の中心です。', '每样小菜都吃一点、种类多所以营养好，这是文章的中心。', 'Ý chính là ăn nhiều loại món phụ mỗi thứ một chút nên dinh dưỡng tốt.', 'Gagasan utamanya adalah makan banyak lauk sedikit-sedikit membuat gizinya baik.', 'La idea central es que comer muchos acompañamientos en poca cantidad hace que la comida sea nutritiva.'),
    wz: 'basics1',
  },
  {
    id: 'tp1-14', srcId: 't1_m02', track: 'topik1', qno: 14, zone: 'C', type: 'main', game: 'passage',
    questionKo: '이 글의 중심 생각을 고르십시오.',
    questionTr: R('이 글의 중심 생각을 고르십시오.', 'Choose the main idea of this text.', 'この文章の中心的な考えを選びなさい。', '请选择本文的中心思想。', 'Hãy chọn ý chính của đoạn văn.', 'Pilihlah gagasan utama teks ini.', 'Elige la idea principal del texto.'),
    passage: '저는 아침에 일찍 일어나서 하루를 시작합니다. 아침에 시간이 많으면 운동도 하고 책도 읽습니다. 아침 시간을 잘 쓰면 하루가 길게 느껴집니다.',
    passageTr: R('저는 아침에 일찍 일어나서 하루를 시작합니다. 아침에 시간이 많으면 운동도 하고 책도 읽습니다. 아침 시간을 잘 쓰면 하루가 길게 느껴집니다.', 'I wake up early in the morning to start my day. When I have time in the morning, I exercise and read books. When I use my morning well, the day feels longer.', '私は朝早く起きて一日を始めます。朝に時間が多ければ運動もして本も読みます。朝の時間をうまく使うと、一日が長く感じられます。', '我早上早起开始一天。早上时间多的话还会运动、看书。好好利用早上的时间，会觉得一天更长。', 'Tôi dậy sớm vào buổi sáng để bắt đầu ngày mới. Nếu có nhiều thời gian buổi sáng, tôi tập thể dục và đọc sách. Dùng tốt thời gian buổi sáng sẽ thấy ngày dài hơn.', 'Saya bangun pagi untuk memulai hari. Jika punya banyak waktu pagi, saya berolahraga dan membaca buku. Jika waktu pagi digunakan dengan baik, rasanya hari lebih panjang.', 'Me despierto temprano para empezar el día. Si tengo tiempo por la mañana, hago ejercicio y leo libros. Si aprovecho bien la mañana, el día se siente más largo.'),
    options: [
      { ko: '아침에는 운동을 하지 않습니다.', tr: R('아침에는 운동을 하지 않습니다. — They do not exercise in the morning.', 'They do not exercise in the morning.', '朝は運動をしません。', '早上不运动。', 'Buổi sáng không tập thể dục.', 'Pagi hari tidak berolahraga.', 'Por la mañana no hacen ejercicio.') },
      { ko: '책은 저녁에 읽는 것이 좋습니다.', tr: R('책은 저녁에 읽는 것이 좋습니다. — It is good to read books in the evening.', 'It is good to read books in the evening.', '本は夜に読むのがいいです。', '书最好晚上读。', 'Đọc sách vào buổi tối thì tốt.', 'Buku lebih baik dibaca malam hari.', 'Es mejor leer por la noche.') },
      { ko: '아침 시간을 잘 쓰면 하루가 알차게 느껴집니다.', tr: R('아침 시간을 잘 쓰면 하루가 알차게 느껴집니다. — Using the morning well makes the day feel fruitful.', 'Using the morning well makes the day feel fruitful.', '朝の時間をうまく使うと、一日が充実して感じられます。', '好好利用早上时间，会觉得一天很充实。', 'Dùng tốt thời gian sáng sẽ thấy ngày thật đầy đủ.', 'Memanfaatkan waktu pagi dengan baik membuat hari terasa berisi.', 'Aprovechar bien la mañana hace que el día se sienta pleno.'), correct: true },
      { ko: '일찍 일어나면 하루가 짧게 느껴집니다.', tr: R('일찍 일어나면 하루가 짧게 느껴집니다. — Waking early makes the day feel short.', 'Waking early makes the day feel short.', '早く起きると一日が短く感じられます。', '早起会觉得一天很短。', 'Dậy sớm sẽ thấy ngày ngắn hơn.', 'Bangun pagi membuat hari terasa singkat.', 'Madrugar hace que el día se sienta corto.') },
    ],
    hint: R('아침 시간을 잘 쓰면 → 하루가 길게/알차게 느껴진다 · 「아침 시간을 잘 쓰면」이 핵심', 'Romanization: a-chim si-gan-eul jal sseu-myeon ha-ru-ga al-cha-ge neuk-kkyeo-jim-ni-da · a-chim = morning · jal sseu-myeon = if you use well → the day feels fruitful', '朝の時間をうまく使うと → 一日が長く／充実して感じられる', '好好利用早上时间 → 会觉得一天更长／更充实', 'a-chim = buổi sáng · jal sseu-myeon = nếu dùng tốt → ngày thật đầy đủ', 'a-chim = pagi · jal sseu-myeon = jika digunakan dengan baik → hari terasa berisi', 'a-chim = mañana · jal sseu-myeon = si la usas bien → el día se siente pleno'),
    why: R('아침을 어떻게 보내느냐에 따라 하루가 길고 알차게 느껴진다는 것이 중심 생각입니다.', 'The main idea is that how you spend your morning makes the day feel long and fruitful.', '朝をどう過ごすかによって、一日が長く充実して感じられるというのが中心の考えです。', '怎么过早上，决定了一天是否觉得长而充实，这是中心思想。', 'Ý chính là cách bạn dùng buổi sáng quyết định ngày đó có dài và đầy đủ hay không.', 'Gagasan utamanya adalah cara kamu melewati pagi menentukan apakah hari terasa panjang dan berisi.', 'La idea central es que cómo pasas la mañana determina si el día se siente largo y pleno.'),
    wz: 'verb5',
  },
  {
    id: 'tp1-15', srcId: 't1_c02', track: 'topik1', qno: 15, zone: 'C', type: 'match', game: 'passage',
    questionKo: '윗글의 내용과 같은 것을 고르십시오.',
    questionTr: R('윗글의 내용과 같은 것을 고르십시오.', 'Choose the statement that matches the text above.', '上の文章の内容と合っているものを選びなさい。', '请选择与上文内容相符的一项。', 'Hãy chọn ý đúng với nội dung đoạn văn trên.', 'Pilihlah pernyataan yang sesuai dengan teks di atas.', 'Elige la afirmación que coincide con el texto.'),
    passage: '수미 씨는 도서관에서 책을 빌렸습니다. 그 책은 한국 역사에 대한 책이었습니다. 수미 씨는 그 책을 일주일 만에 다 읽었습니다.',
    passageTr: R('수미 씨는 도서관에서 책을 빌렸습니다. 그 책은 한국 역사에 대한 책이었습니다. 수미 씨는 그 책을 일주일 만에 다 읽었습니다.', 'Sumi borrowed a book from the library. It was a book about Korean history. Sumi finished reading it in one week.', 'スミさんは図書館で本を借りました。その本は韓国の歴史についての本でした。スミさんはその本を一週間で全部読みました。', '秀美在图书馆借了书。那是一本关于韩国历史的书。秀美一周内把书全读完了。', 'Sumi mượn sách ở thư viện. Đó là sách về lịch sử Hàn Quốc. Sumi đọc xong trong một tuần.', 'Sumi meminjam buku di perpustakaan. Buku itu tentang sejarah Korea. Sumi selesai membacanya dalam satu minggu.', 'Sumi sacó un libro de la biblioteca. Era un libro sobre la historia de Corea. Sumi lo terminó de leer en una semana.'),
    options: [
      { ko: '수미 씨는 책을 일주일 동안 빌렸습니다.', tr: R('수미 씨는 책을 일주일 동안 빌렸습니다. — Sumi borrowed the book for a week.', 'Sumi borrowed the book for a week.', 'スミさんは本を一週間借りていました。', '秀美把书借了一周。', 'Sumi mượn sách trong một tuần.', 'Sumi meminjam buku selama seminggu.', 'Sumi tuvo el libro prestado una semana.') },
      { ko: '수미 씨가 빌린 책은 한국 역사 책입니다.', tr: R('수미 씨가 빌린 책은 한국 역사 책입니다. — The book Sumi borrowed is about Korean history.', 'The book Sumi borrowed is about Korean history.', 'スミさんが借りた本は韓国の歴史の本です。', '秀美借的书是韩国历史书。', 'Sách Sumi mượn là sách lịch sử Hàn Quốc.', 'Buku yang dipinjam Sumi adalah buku sejarah Korea.', 'El libro que sacó Sumi es de historia de Corea.'), correct: true },
      { ko: '수미 씨는 책을 도서관에서 샀습니다.', tr: R('수미 씨는 책을 도서관에서 샀습니다. — Sumi bought the book at the library.', 'Sumi bought the book at the library.', 'スミさんは本を図書館で買いました。', '秀美在图书馆买了书。', 'Sumi mua sách ở thư viện.', 'Sumi membeli buku di perpustakaan.', 'Sumi compró el libro en la biblioteca.') },
      { ko: '수미 씨는 그 책을 아직 다 읽지 않았습니다.', tr: R('수미 씨는 그 책을 아직 다 읽지 않았습니다. — Sumi has not finished reading the book yet.', 'Sumi has not finished reading the book yet.', 'スミさんはその本をまだ全部読んでいません。', '秀美还没把那本书读完。', 'Sumi vẫn chưa đọc xong sách.', 'Sumi belum selesai membaca bukunya.', 'Sumi todavía no ha terminado el libro.') },
    ],
    hint: R('내용 일치 = same as the text · 「일주일 만에 다 읽었습니다」 = 읽은 기간이지 빌린 기간이 아니에요', 'Romanization: il-ju-il man-e da il-geot-seum-ni-da · il-ju-il = one week · da il-da = read all → finished in a week, not borrowed for a week', '内容一致＝本文と同じ・「一週間で全部読みました」は読んだ期間で、借りた期間ではありません', '내용 일치＝与原文一致 · “一周内读完了”是阅读时间，不是借书时间', 'il-ju-il = một tuần · da il-da = đọc hết → đọc xong trong một tuần, không phải mượn một tuần', 'il-ju-il = satu minggu · da il-da = membaca semua → selesai seminggu, bukan meminjam seminggu', 'il-ju-il = una semana · da il-da = leer todo → terminó en una semana, no lo tuvo prestado una semana'),
    why: R('빌린 책이 한국 역사에 대한 책이었다고 했습니다. 일주일은 책을 다 읽는 데 걸린 시간이에요.', 'The text says the borrowed book was about Korean history. One week is how long it took to finish reading it.', '借りた本が韓国の歴史についての本だったと言っています。一週間は読み終えるのにかかった時間です。', '文章说借的书是关于韩国历史的书。一周是读完书所用的时间。', 'Đoạn văn nói sách mượn là sách về lịch sử Hàn Quốc. Một tuần là thời gian đọc xong.', 'Teks mengatakan buku yang dipinjam adalah buku tentang sejarah Korea. Satu minggu adalah waktu untuk selesai membacanya.', 'El texto dice que el libro era sobre historia de Corea. La semana es el tiempo que tardó en leerlo.'),
    wz: 'basics1',
  },

  // ===================== TOPIK II (중급 3~6급) · 듣기 5 (q1~q5) =====================
  {
    id: 'tp2-01', srcId: 't2_v01', track: 'topik2', qno: 1, zone: 'B', type: 'vocab', game: 'listen',
    prompt: R('🔊 대화를 듣고 빈칸에 알맞은 것을 고르세요', '🔊 Listen to the dialogue and choose the right word for the blank', '🔊 会話を聞いて、空欄に合うものを選びましょう', '🔊 听对话，选择正确的填空词', '🔊 Nghe đoạn hội thoại và chọn từ đúng điền vào chỗ trống', '🔊 Dengarkan dialog dan pilih kata yang tepat untuk rumpang', '🔊 Escucha el diálogo y elige la palabra correcta para el hueco'),
    audio: '가: 이 식당은 주차장이 있습니까? 나: 아니요, 주차장이 없으니까 근처 공영 주차장을 이용하십시오.',
    audioTr: R('가: 이 식당은 주차장이 있습니까? 나: 아니요, 주차장이 없으니까 근처 공영 주차장을 이용하십시오.', 'A: Does this restaurant have a parking lot? B: No, since it has no parking lot, please use the nearby public parking lot.', 'A：この食堂は駐車場がありますか？ B：いいえ、駐車場がないので近くの公営駐車場をご利用ください。', 'A：这家餐厅有停车场吗？ B：没有，因为没有停车场，请使用附近的公营停车场。', 'A: Nhà hàng này có bãi đỗ xe không? B: Không, vì không có bãi đỗ nên hãy dùng bãi đỗ công cộng gần đó.', 'A: Apakah restoran ini punya parkiran? B: Tidak, karena tidak ada parkiran, silakan gunakan parkiran umum di dekat sini.', 'A: ¿Este restaurante tiene aparcamiento? B: No, como no tiene, use el aparcamiento público cercano.'),
    options: [
      { ko: '없으니까', tr: R('없으니까 — 없기 때문에 (이유)', 'because there is none (reason)', 'ないので（理由）', '因为没有（原因）', 'vì không có (lý do)', 'karena tidak ada (alasan)', 'porque no hay (causa)'), correct: true },
      { ko: '있으니까', tr: R('있으니까 — 있기 때문에', 'because there is (reason)', 'あるので（理由）', '因为有（原因）', 'vì có', 'karena ada', 'porque hay') },
      { ko: '없다고', tr: R('없다고 — ∼라고 말하다 (인용)', 'that there is none (quotation)', 'ないと言う（伝聞・引用）', '说没有（引用）', 'rằng không có (trích dẫn)', 'bahwa tidak ada (kutipan)', 'que no hay (cita)') },
      { ko: '없어도', tr: R('없어도 — 없어도 (양보)', 'even if there is none (concession)', 'なくても（譲歩）', '即使没有（让步）', 'dù không có', 'meskipun tidak ada', 'aunque no haya') },
    ],
    hint: R('주차장이 없다 → 그래서 공영 주차장을 이용 → 이유를 나타내는 「-으니까」 → 없으니까', 'Romanization: eop-seu-ni-kka · eop-da = there is none · -seu-ni-kka = because → since there is no parking lot', '駐車場がない → だから公営駐車場を使う → 理由の「-으니까」 → 없으니까', '没有停车场 → 所以用公营停车场 → 表原因的“-으니까” → 없으니까', 'eop-da = không có · -seu-ni-kka = vì → vì không có', 'eop-da = tidak ada · -seu-ni-kka = karena → karena tidak ada', 'eop-da = no hay · -seu-ni-kka = porque → porque no hay'),
    why: R("주차장이 없다는 사실이 '공영 주차장을 이용하라'는 말의 이유가 되므로 '-으니까'를 씁니다.", 'The fact that there is no parking lot is the reason for the instruction to use the public parking lot, so we use -seu-ni-kka.', '駐車場がないという事実が「公営駐車場を利用しなさい」という言葉の理由になるので、「-으니까」を使います。', '没有停车场是“请使用公营停车场”的原因，所以用“-으니까”。', 'Việc không có bãi đỗ là lý do của lời khuyên dùng bãi công cộng nên dùng -seu-ni-kka.', 'Tidak adanya parkiran adalah alasan perintah memakai parkiran umum, jadi dipakai -seu-ni-kka.', 'Que no haya aparcamiento es la razón de la indicación de usar el público, así que se usa -seu-ni-kka.'),
    wz: 'beginner1',
  },
  {
    id: 'tp2-02', srcId: 't2_v02', track: 'topik2', qno: 2, zone: 'B', type: 'vocab', game: 'listen',
    prompt: R('🔊 음성을 듣고 빈칸에 알맞은 것을 고르세요', '🔊 Listen and choose the right word for the blank', '🔊 音声を聞いて、空欄に合うものを選びましょう', '🔊 听录音，选择正确的填空词', '🔊 Nghe và chọn từ đúng điền vào chỗ trống', '🔊 Dengarkan dan pilih kata yang tepat untuk rumpang', '🔊 Escucha y elige la palabra correcta para el hueco'),
    audio: '아무리 바빠도 식사는 거르지 마십시오.',
    audioTr: R('아무리 바빠도 식사는 거르지 마십시오.', 'No matter how busy you are, do not skip meals.', 'どんなに忙しくても食事は抜かないでください。', '不管多忙，都不要不吃饭。', 'Dù bận đến mấy cũng đừng bỏ bữa.', 'Sesibuk apa pun, jangan lewatkan makan.', 'Por muy ocupado que estés, no te saltes las comidas.'),
    options: [
      { ko: '더라도', tr: R('더라도 — 아무리 ∼해도 (양보·가정)', 'even if / no matter how (concession)', 'たとえ〜でも（譲歩・仮定）', '即使、不管怎么（让步·假设）', 'dù có… đi nữa (nhượng bộ)', 'meskipun / betapa pun (konsesi)', 'aunque / por más que (concesión)'), correct: true },
      { ko: '는데도', tr: R('는데도 — ∼하지만 nonetheless', 'although / even though (contrast)', '〜なのに（逆接）', '尽管…却（转折）', 'nhưng mà vẫn (tương phản)', 'padahal / meskipun (kontras)', 'aun cuando (contraste)') },
      { ko: '기 때문에', tr: R('기 때문에 — ∼이기 때문에 (이유)', 'because (reason)', '〜ので（理由）', '因为（原因）', 'vì (lý do)', 'karena (alasan)', 'porque (causa)') },
      { ko: '는 바람에', tr: R('는 바람에 — ∼때문에 (안 좋은 결과의 이유)', 'because of (unexpected bad result)', '〜したせいで（悪い結果の理由）', '因为…（导致不好结果）', 'vì… (hậu quả xấu)', 'akibat… (hasil buruk)', 'debido a (resultado malo)') },
    ],
    hint: R('아무리 + -더라도 = no matter how · 거르다 = skip (a meal) → 바빠도(바쁘더라도) 거르지 마십시오', 'Romanization: a-mu-ri ba-ppeo-do sik-sa-neun geo-reu-ji ma-sip-si-o · a-mu-ri = no matter how · ba-ppeu-da = busy · geo-reu-da = skip → even if you are busy', '아무리＝どんなに・바쁘다＝忙しい・거르다＝抜く → 아무리 바빠도＝どんなに忙しくても', '아무리＝不管多么 · 바쁘다＝忙 · 거르다＝跳过、省掉 → 不管多忙', 'a-mu-ri = dù đến mấy · ba-ppeu-da = bận · geo-reu-da = bỏ qua → dù bận đến mấy', 'a-mu-ri = betapa pun · ba-ppeu-da = sibuk · geo-reu-da = melewatkan → sesibuk apa pun', 'a-mu-ri = por más que · ba-ppeu-da = ocupado · geo-reu-da = saltarse → por muy ocupado que estés'),
    why: R("'아무리'와 함께 쓰여 어떤 조건에서도 뜻이 변하지 않음을 나타낼 때는 '-더라도'를 씁니다.", "Used together with 'no matter how', -deo-ra-do shows that the meaning does not change under any condition.", '「아무리（どんなに）」と一緒に使われて、どんな条件でも意味が変わらないことを表すときは「-더라도」を使います。', '与“아무리（不管多么）”连用，表示在任何条件下意思都不变时，用“-더라도”。', "Dùng cùng 'a-mu-ri' để diễn tả ý không thay đổi dù trong điều kiện nào thì dùng -deo-ra-do.", "Dipakai bersama 'a-mu-ri' untuk menunjukkan arti tidak berubah dalam kondisi apa pun, yaitu -deo-ra-do.", "Junto con 'a-mu-ri' (por más que), se usa -deo-ra-do para mostrar que el significado no cambia bajo ninguna condición."),
    wz: 'verb5',
  },
  {
    id: 'tp2-03', srcId: 't2_v08', track: 'topik2', qno: 3, zone: 'B', type: 'vocab', game: 'listen',
    prompt: R('🔊 대화를 듣고 빈칸에 알맞은 것을 고르세요', '🔊 Listen to the dialogue and choose the right word for the blank', '🔊 会話を聞いて、空欄に合うものを選びましょう', '🔊 听对话，选择正确的填空词', '🔊 Nghe đoạn hội thoại và chọn từ đúng điền vào chỗ trống', '🔊 Dengarkan dialog dan pilih kata yang tepat untuk rumpang', '🔊 Escucha el diálogo y elige la palabra correcta para el hueco'),
    audio: '가: 두 분은 어떻게 아세요? 나: 대학 때 같은 동아리에서 알게 되었어요. 지금까지 20년 넘게 친구로 지냈어요.',
    audioTr: R('가: 두 분은 어떻게 아세요? 나: 대학 때 같은 동아리에서 알게 되었어요. 지금까지 20년 넘게 친구로 지냈어요.', 'A: How do you two know each other? B: We got to know each other in the same club in college. We have been friends for over 20 years.', 'A：お二人はどうやって知り合いましたか？ B：大学のとき同じサークルで知り合いました。今まで20年以上友だちとして付き合っています。', 'A：你们两位是怎么认识的？ B：大学时在同一个社团认识的。到现在已经做了二十多年的朋友。', 'A: Hai người quen nhau thế nào? B: Quen nhau ở cùng câu lạc bộ thời đại học. Đến nay đã là bạn hơn 20 năm.', 'A: Bagaimana kalian berdua saling kenal? B: Kenal di klub yang sama saat kuliah. Sampai sekarang sudah berteman lebih dari 20 tahun.', 'A: ¿Cómo se conocen ustedes dos? B: Nos conocimos en el mismo club de la universidad. Llevamos más de 20 años de amigos.'),
    options: [
      { ko: '알게 되었어요', tr: R('알게 되었어요 — 알다 + 게 되다 (∼하게 되었다)', 'got to know (came to know)', '知り合いました（〜するようになった）', '认识了（变得了解）', 'quen được (trở nên quen)', 'jadi kenal', 'nos conocimos (llegué a conocer)'), correct: true },
      { ko: '헤어졌어요', tr: R('헤어졌어요 — 헤어지다 (break up / part)', 'broke up / parted', '別れました', '分手了', 'chia tay', 'putus / berpisah', 'nos separamos') },
      { ko: '잊어버렸어요', tr: R('잊어버렸어요 — 잊다 (forget)', 'forgot', '忘れました', '忘记了', 'đã quên', 'lupa', 'olvidamos') },
      { ko: '그만두었어요', tr: R('그만두었어요 — 그만두다 (quit)', 'quit / stopped', 'やめました', '退出了、不做了', 'đã bỏ', 'berhenti / keluar', 'lo dejamos') },
    ],
    hint: R('20년 넘게 친구로 지냈다 → 처음에 어떻게 친구가 되었는지 → 알게 되었어요 (알다 + 게 되다)', 'Romanization: al-ge doe-eot-seo-yo · al-da = to know · -ge doe-da = come to → came to know each other', '20年以上友だちとして付き合っている → 最初にどう友だちになったか → 알게 되었어요', '做了二十多年朋友 → 最初怎么成为朋友的 → 알게 되었어요', 'al-da = biết · -ge doe-da = trở nên → quen nhau', 'al-da = tahu · -ge doe-da = menjadi → jadi kenal', 'al-da = saber · -ge doe-da = llegar a → llegaron a conocerse'),
    why: R("20년 넘게 친구로 지냈다는 뒤의 내용과 이어지려면 '알게 되었어요'가 자연스럽습니다.", "To connect with the following statement that they have been friends for over 20 years, 'got to know each other' is the natural choice.", '20年以上友だちとして付き合っているという後の内容につなげるには、「知り合いました」が自然です。', '要接上后面“做了二十多年朋友”的内容，“认识了”最自然。', 'Để nối với nội dung sau là làm bạn hơn 20 năm, “quen được nhau” là tự nhiên nhất.', 'Untuk menyambung pernyataan bahwa mereka berteman lebih dari 20 tahun, “jadi kenal” adalah pilihan alami.', 'Para conectar con que llevan más de 20 años de amigos, lo natural es “nos conocimos”.'),
    wz: 'basics1',
  },
  {
    id: 'tp2-04', srcId: 't2_b03', track: 'topik2', qno: 4, zone: 'B', type: 'blank', game: 'listen',
    prompt: R('🔊 대화를 듣고 빈칸에 알맞은 것을 고르세요', '🔊 Listen to the dialogue and choose the right word for the blank', '🔊 会話を聞いて、空欄に合うものを選びましょう', '🔊 听对话，选择正确的填空词', '🔊 Nghe đoạn hội thoại và chọn từ đúng điền vào chỗ trống', '🔊 Dengarkan dialog dan pilih kata yang tepat untuk rumpang', '🔊 Escucha el diálogo y elige la palabra correcta para el hueco'),
    audio: '가: 미안하지만 창문 좀 닫아 줄 수 있어요? 나: 네, 그럴게요. 그런데 좀 덥지 않아요?',
    audioTr: R('가: 미안하지만 창문 좀 닫아 줄 수 있어요? 나: 네, 그럴게요. 그런데 좀 덥지 않아요?', 'A: Sorry, could you close the window a little? B: Sure, I will. But is it not a bit hot?', 'A：すみませんが、窓を少し閉めてくれますか？ B：はい、そうします。でもちょっと暑くないですか？', 'A：不好意思，能帮我关一下窗户吗？ B：好的，我会关的。不过是不是有点热？', 'A: Xin lỗi, bạn đóng giúp cửa sổ được không? B: Vâng, tôi sẽ làm. Nhưng mà không nóng à?', 'A: Maaf, bisa tolong tutup jendelanya? B: Baik, akan saya lakukan. Tapi tidak panas ya?', 'A: Perdón, ¿puedes cerrar la ventana? B: Sí, lo haré. Pero, ¿no hace calor?'),
    options: [
      { ko: '그럴게요', tr: R('그럴게요 — 그렇게 하겠어요 (부탁 수락)', 'I will do so / sure (accepting a request)', 'そうします（頼みを引き受ける）', '我会那样做的（接受请求）', 'tôi sẽ làm như vậy', 'akan saya lakukan', 'lo haré así (aceptar)'), correct: true },
      { ko: '그랬어요', tr: R('그랬어요 — 그렇게 했다 (과거)', 'did so (past)', 'そうしました（過去）', '那样做了（过去）', 'đã làm như vậy', 'dulu melakukannya', 'lo hice (pasado)') },
      { ko: '그럴까요', tr: R('그럴까요 — 그렇게 할까요? (질문·의지)', 'shall I? (question)', 'そうしましょうか？（質問）', '要那样做吗？（疑问）', 'có nên làm vậy không?', 'haruskah begitu?', '¿lo hago así?') },
      { ko: '그래서요', tr: R('그래서요 — 그래서요? (그래서 어떻다는 건가요)', 'so what? / and so?', 'それで？（それでどうしたの）', '所以呢？', 'thì sao?', 'lalu bagaimana?', '¿y qué?') },
    ],
    hint: R('부탁을 받고 「네」라고 대답 → 앞으로 그렇게 하겠다 → 그럴게요 (그렇게 할게요)', 'Romanization: geu-reol-ge-yo · geu-reo-ke hal-ge-yo = I will do so · accepting a request → sure, I will', '頼まれて「はい」と答える → これからそうする → 그럴게요', '接到请求回答“好” → 接下来会那样做 → 그럴게요', 'Nhận lời nhờ và đáp “vâng” → sẽ làm như vậy → geu-reol-ge-yo', 'Menerima permintaan dan menjawab “ya” → akan melakukannya → geu-reol-ge-yo', 'Recibe una petición y responde “sí” → lo haré → geu-reol-ge-yo'),
    why: R("부탁을 받아들여 '내가 그렇게 하겠다'는 뜻을 나타낼 때는 '그럴게요'라고 합니다.", "When accepting a request and saying 'I will do that', you say 'geu-reol-ge-yo' (I will do so).", '頼みを引き受けて「私がそうします」という意味を表すときは「그럴게요」と言います。', '接受请求、表示“我会那样做”时，说“그럴게요”。', 'Khi nhận lời và thể hiện ý “tôi sẽ làm như vậy”, ta nói geu-reol-ge-yo.', 'Saat menerima permintaan dan menyatakan “saya akan melakukannya”, kita bilang geu-reol-ge-yo.', 'Al aceptar una petición y decir “lo haré”, se dice geu-reol-ge-yo.'),
    wz: 'speaking',
  },
  {
    id: 'tp2-05', srcId: 't2_b07', track: 'topik2', qno: 5, zone: 'B', type: 'blank', game: 'listen',
    prompt: R('🔊 대화를 듣고 빈칸에 알맞은 것을 고르세요', '🔊 Listen to the dialogue and choose the right word for the blank', '🔊 会話を聞いて、空欄に合うものを選びましょう', '🔊 听对话，选择正确的填空词', '🔊 Nghe đoạn hội thoại và chọn từ đúng điền vào chỗ trống', '🔊 Dengarkan dialog dan pilih kata yang tepat untuk rumpang', '🔊 Escucha el diálogo y elige la palabra correcta para el hueco'),
    audio: '가: 이 책은 어때요? 나: 내용은 좋은데 글씨가 작아서 읽기가 조금 불편해요.',
    audioTr: R('가: 이 책은 어때요? 나: 내용은 좋은데 글씨가 작아서 읽기가 조금 불편해요.', 'A: How is this book? B: The content is good, but the print is small, so it is a bit uncomfortable to read.', 'A：この本はどうですか？ B：内容はいいですが、字が小さくて読みにくいです。', 'A：这本书怎么样？ B：内容不错，但字太小，读起来有点不方便。', 'A: Cuốn sách này thế nào? B: Nội dung hay nhưng chữ nhỏ nên đọc hơi bất tiện.', 'A: Bagaimana buku ini? B: Isinya bagus tapi hurufnya kecil jadi agak tidak nyaman dibaca.', 'A: ¿Qué tal este libro? B: El contenido es bueno, pero la letra es pequeña y leerlo resulta algo incómodo.'),
    options: [
      { ko: '작아서', tr: R('작아서 — 작다 (small) + 그래서', 'small, so…', '小さくて（小さいので）', '因为小', 'nhỏ nên…', 'kecil sehingga…', 'pequeña, así que…'), correct: true },
      { ko: '넓어서', tr: R('넓어서 — 넓다 (wide/spacious)', 'wide, so…', '広くて', '因为宽', 'rộng nên…', 'lebar sehingga…', 'ancha, así que…') },
      { ko: '밝아서', tr: R('밝아서 — 밝다 (bright)', 'bright, so…', '明るくて', '因为亮', 'sáng nên…', 'terang sehingga…', 'brillante, así que…') },
      { ko: '짧아서', tr: R('짧아서 — 짧다 (short)', 'short, so…', '短くて', '因为短', 'ngắn nên…', 'pendek sehingga…', 'corta, así que…') },
    ],
    hint: R('읽기가 불편하다 = uncomfortable to read → 글씨가 작아서 (글씨 = printed letters)', 'Romanization: geul-ssi-ga ja-ga-seo · geul-ssi = print / letters · ja-ga-seo = small, so → the print is small, so it is hard to read', '읽기가 불편하다＝読みにくい → 글씨가 작아서', '읽기가 불편하다＝读起来不方便 → 글씨가 작아서', 'geul-ssi = chữ in · ja-ga-seo = nhỏ nên → chữ nhỏ nên khó đọc', 'geul-ssi = huruf · ja-ga-seo = kecil sehingga → hurufnya kecil', 'geul-ssi = letra impresa · ja-ga-seo = pequeña, así que → letra pequeña'),
    why: R('읽기 불편하다는 말과 이어지려면 글씨가 작다는 내용이 알맞습니다.', 'To connect with the statement that it is uncomfortable to read, the idea that the print is small is the right fit.', '読みにくいという言葉につなげるには、字が小さいという内容が合います。', '要接上“读起来不方便”，内容应该是字太小。', 'Để nối với ý đọc bất tiện, nội dung chữ nhỏ là phù hợp.', 'Untuk menyambung dengan pernyataan sulit dibaca, isi tentang huruf yang kecil paling tepat.', 'Para conectar con que es incómodo de leer, lo adecuado es que la letra es pequeña.'),
    wz: 'basics1',
  },

  // ===================== TOPIK II · 읽기·빈칸 10 (q6~q15) =====================
  {
    id: 'tp2-06', srcId: 't2_v05', track: 'topik2', qno: 6, zone: 'C', type: 'vocab', game: 'choice',
    questionKo: "그는 어려운 부탁도 흔쾌히 들어준다. 밑줄 친 '흔쾌히'와 의미가 가장 비슷한 것을 고르십시오.",
    questionTr: R("그는 어려운 부탁도 흔쾌히 들어준다. 밑줄 친 '흔쾌히'와 의미가 가장 비슷한 것을 고르십시오.", "He gladly grants even difficult requests. Choose the word closest in meaning to 'gladly'.", '彼は難しい頼みでも快く引き受ける。下線部「快く」と意味が最も似ているものを選びなさい。', '再难的请求他也爽快地答应。请选择与划线词“爽快地”意思最相近的词。', 'Anh ấy vui vẻ nhận lời cả những yêu cầu khó. Hãy chọn từ gần nghĩa nhất với “vui vẻ”.', 'Dia dengan senang hati mengabulkan permintaan sulit sekalipun. Pilihlah kata yang paling mirip artinya dengan “dengan senang hati”.', 'Él concede gustosamente incluso peticiones difíciles. Elige la palabra más parecida a “gustosamente”.'),
    options: [
      { ko: '기꺼이', tr: R('기꺼이 — 기쁜 마음으로, 좋게', 'gladly / willingly', '喜んで、進んで', '欣然、乐意地', 'sẵn lòng, vui vẻ', 'dengan senang hati', 'gustosamente, de buena gana'), correct: true },
      { ko: '마지못해', tr: R('마지못해 — 하기 싫지만 어쩔 수 없이', 'reluctantly', '仕方なく、いやいや', '不情愿地、勉强地', 'miễn cưỡng', 'terpaksa', 'a regañadientes') },
      { ko: '겨우', tr: R('겨우 — 간신히, 힘들게', 'barely / with difficulty', 'やっと、かろうじて', '好不容易、勉强', 'vất vả lắm mới', 'dengan susah payah', 'apenas, a duras penas') },
      { ko: '간신히', tr: R('간신히 — 힘겹게 겨우', 'barely, narrowly', 'かろうじて', '勉强地、险些', 'chật vật', 'nyaris / dengan susah', 'por poco, con dificultad') },
    ],
    hint: R('흔쾌히 = 기쁘게, 좋은 마음으로 한다 · 반대말은 마지못해(하기 싫지만 어쩔 수 없이) → 기꺼이', 'Romanization: heun-kwae-hi = gladly · gi-kkeo-i = willingly · ma-ji-mot-hae = reluctantly → gi-kkeo-i', '흔쾌히＝快く・기꺼이＝喜んで・마지못해＝仕方なく → 기꺼이', '흔쾌히＝爽快地 · 기꺼이＝欣然 · 마지못해＝不情愿地 → 기꺼이', 'heun-kwae-hi = vui vẻ · gi-kkeo-i = sẵn lòng · ma-ji-mot-hae = miễn cưỡng → gi-kkeo-i', 'heun-kwae-hi = dengan senang hati · gi-kkeo-i = dengan senang hati · ma-ji-mot-hae = terpaksa → gi-kkeo-i', 'heun-kwae-hi = gustosamente · gi-kkeo-i = de buena gana · ma-ji-mot-hae = a regañadientes → gi-kkeo-i'),
    why: R("흔쾌히는 기쁘게, 좋은 마음으로 한다는 뜻이므로 '기꺼이'와 가깝습니다. 마지못해는 하기 싫지만 어쩔 수 없이 한다는 뜻이에요.", "'heun-kwae-hi' means doing something gladly, with a good heart, so 'gi-kkeo-i' is the closest. 'ma-ji-mot-hae' means doing it reluctantly because you have no choice.", '「흔쾌히」は喜んで、いい気持ちでするという意味なので「기꺼이」に近いです。「마지못해」はしたくないが仕方なくするという意味です。', '“흔쾌히”是高兴地、心甘情愿地做的意思，与“기꺼이”最接近。“마지못해”是不愿意但没办法才做的意思。', 'Heun-kwae-hi nghĩa là làm một cách vui vẻ, nên gần với gi-kkeo-i. Ma-ji-mot-hae là làm miễn cưỡng vì không có lựa chọn.', 'Heun-kwae-hi berarti melakukannya dengan senang hati, jadi paling mirip dengan gi-kkeo-i. Ma-ji-mot-hae berarti terpaksa karena tidak ada pilihan.', 'Heun-kwae-hi significa hacer algo gustosamente, así que se acerca a gi-kkeo-i. Ma-ji-mot-hae es hacerlo a regañadientes.'),
    wz: 'verb5',
  },
  {
    id: 'tp2-07', srcId: 't2_v06', track: 'topik2', qno: 7, zone: 'C', type: 'vocab', game: 'choice',
    questionKo: "이번 결정은 신중하게 내려야 한다. 밑줄 친 '신중하게'와 의미가 가장 비슷한 것을 고르십시오.",
    questionTr: R("이번 결정은 신중하게 내려야 한다. 밑줄 친 '신중하게'와 의미가 가장 비슷한 것을 고르십시오.", "This decision must be made carefully. Choose the word closest in meaning to 'carefully'.", '今回の決定は慎重に下さなければならない。下線部「慎重に」と意味が最も似ているものを選びなさい。', '这次决定要慎重地做出。请选择与划线词“慎重地”意思最相近的词。', 'Quyết định lần này phải đưa ra một cách thận trọng. Hãy chọn từ gần nghĩa nhất với “thận trọng”.', 'Keputusan kali ini harus diambil dengan hati-hati. Pilihlah kata yang paling mirip artinya dengan “hati-hati”.', 'Esta decisión debe tomarse con cautela. Elige la palabra más parecida a “con cautela”.'),
    options: [
      { ko: '조심스럽게', tr: R('조심스럽게 — 신중하고 조심하는 태도로', 'carefully / cautiously', '注意深く、慎重に', '小心谨慎地', 'một cách cẩn thận', 'dengan hati-hati', 'con cuidado / cautela'), correct: true },
      { ko: '급하게', tr: R('급하게 — 서둘러서', 'hurriedly', '急いで', '急忙地', 'vội vàng', 'tergesa-gesa', 'con prisa') },
      { ko: '대충', tr: R('대충 — 대강, 적당히', 'roughly / carelessly', '適当に、いい加減に', '随便地、马虎地', 'qua loa', 'asal-asalan', 'a la ligera') },
      { ko: '가볍게', tr: R('가볍게 — 쉽게, 가벼운 마음으로', 'lightly', '軽く', '轻松地、轻率地', 'một cách nhẹ nhàng', 'dengan ringan', 'a la ligera / de forma leve') },
    ],
    hint: R('신중하다 = 충분히 생각하고 조심하다 → 조심스럽게 · 급하게/대충/가볍게는 반대', 'Romanization: sin-jung-ha-da = to be careful and thoughtful · jo-sim-seu-reop-ge = carefully → jo-sim-seu-reop-ge', '신중하다＝慎重に考える・조심스럽게＝注意深く → 조심스럽게', '신중하다＝慎重考虑 · 조심스럽게＝小心地 → 조심스럽게', 'sin-jung-ha-da = thận trọng · jo-sim-seu-reop-ge = cẩn thận → jo-sim-seu-reop-ge', 'sin-jung-ha-da = hati-hati · jo-sim-seu-reop-ge = dengan hati-hati → jo-sim-seu-reop-ge', 'sin-jung-ha-da = cuidadoso · jo-sim-seu-reop-ge = con cuidado → jo-sim-seu-reop-ge'),
    why: R("신중하다는 충분히 생각하고 조심하는 태도를 말하므로 '조심스럽게'와 바꿔 쓸 수 있습니다.", "'sin-jung-ha-da' means thinking enough and being careful, so it can be replaced with 'jo-sim-seu-reop-ge'.", '「신중하다」は十分に考えて注意する態度を言うので、「조심스럽게」と言い換えられます。', '“신중하다”指充分考虑、小心的态度，所以可以换成“조심스럽게”。', 'Sin-jung-ha-da là thái độ suy nghĩ kỹ và cẩn thận nên có thể thay bằng jo-sim-seu-reop-ge.', 'Sin-jung-ha-da berarti berpikir cukup dan hati-hati, jadi bisa diganti dengan jo-sim-seu-reop-ge.', 'Sin-jung-ha-da es la actitud de pensar bien y tener cuidado, así que se puede cambiar por jo-sim-seu-reop-ge.'),
    wz: 'verb5',
  },
  {
    id: 'tp2-08', srcId: 't2_b01', track: 'topik2', qno: 8, zone: 'C', type: 'blank', game: 'blank',
    questionKo: '빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.',
    questionTr: R('빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.', 'Choose the most appropriate phrase to fill in the blank.', '空欄に入る言葉として最も合うものを選びなさい。', '请选择最适合填入空格的短语。', 'Hãy chọn cụm từ thích hợp nhất điền vào chỗ trống.', 'Pilihlah frasa yang paling tepat untuk rumpang.', 'Elige la frase más adecuada para el hueco.'),
    passage: '최근 1인 가구가 늘면서 작은 포장의 식품이 인기를 끌고 있다. 혼자 사는 사람들은 남은 음식을 버리는 일이 잦았는데, 소포장 제품은 ( ) 부담이 적다.',
    passageTr: R('최근 1인 가구가 늘면서 작은 포장의 식품이 인기를 끌고 있다. 혼자 사는 사람들은 남은 음식을 버리는 일이 잦았는데, 소포장 제품은 ( ) 부담이 적다.', 'As single-person households increase, small-packaged food is becoming popular. People living alone often threw away leftover food, but with small packs, because ( ), the burden is small.', '最近一人暮らしが増えて、小さな包装の食品が人気を集めている。一人暮らしの人は残った食べ物を捨てることも多かったが、小包装製品は（　）負担が少ない。', '最近单身家庭增多，小包装食品越来越受欢迎。独居的人常常扔掉吃剩的食物，而小包装产品因为（ ），负担较小。', 'Gần đây hộ một người tăng nên thực phẩm đóng gói nhỏ được ưa chuộng. Người sống một mình hay bỏ đồ ăn thừa, còn sản phẩm đóng gói nhỏ thì vì ( ) nên đỡ gánh nặng hơn.', 'Belakangan ini rumah tangga satu orang bertambah sehingga makanan kemasan kecil populer. Orang yang tinggal sendiri sering membuang sisa makanan, sedangkan produk kemasan kecil karena ( ) beban nya lebih ringan.', 'Últimamente aumentan los hogares unipersonales y los alimentos en paquetes pequeños se popularizan. Quienes viven solos solían tirar comida, pero los packs pequeños, al ( ), suponen menos carga.'),
    options: [
      { ko: '먹는 양이 적어', tr: R('먹는 양이 적어 — 양이 적기 때문에', 'because the amount eaten is small', '食べる量が少なくて', '因为吃的量少', 'vì lượng ăn ít', 'karena porsi makannya sedikit', 'porque la cantidad que se come es pequeña'), correct: true },
      { ko: '보관 기간이 짧아서', tr: R('보관 기간이 짧아서 — 빨리 상해서', 'because the storage period is short', '保管期間が短くて', '因为保存期短', 'vì thời gian bảo quản ngắn', 'karena masa simpannya singkat', 'porque el tiempo de conservación es corto') },
      { ko: '가격이 비싸서', tr: R('가격이 비싸서 — 값이 비싸기 때문에', 'because the price is high', '値段が高くて', '因为价格贵', 'vì giá đắt', 'karena harganya mahal', 'porque el precio es alto') },
      { ko: '종류가 다양해서', tr: R('종류가 다양해서 — 종류가 많아서', 'because there are many kinds', '種類が多くて', '因为种类多', 'vì có nhiều loại', 'karena jenisnya banyak', 'porque hay muchos tipos') },
    ],
    hint: R('남은 음식을 버리는 일이 잦았다 → 양이 적으면 버릴 것도 적다 → 먹는 양이 적어', 'Romanization: meong-neun yang-i jeog-eo · meong-neun yang = the amount you eat · jeog-eo = small, so → the portion is small', '残った食べ物を捨てることが多かった → 量が少なければ捨てる量も少ない → 먹는 양이 적어', '常常扔掉剩饭 → 量少就剩得少 → 먹는 양이 적어', 'meong-neun yang = lượng ăn · jeog-eo = ít nên → lượng ăn ít', 'meong-neun yang = porsi makan · jeog-eo = sedikit sehingga → porsi makan sedikit', 'meong-neun yang = cantidad que se come · jeog-eo = pequeña, así que → la porción es pequeña'),
    why: R('1인 가구는 남은 음식을 버리는 일이 잦았다는 앞의 내용과 이어지므로, 양이 적어 부담이 적다는 흐름이 자연스럽습니다.', 'It connects with the earlier point that single-person households often tossed leftovers, so the flow that the small portion means less waste and less burden is natural.', '一人暮らしは残った食べ物を捨てることが多かったという前の内容につながるので、量が少ないので負担が少ないという流れが自然です。', '前面说独居的人常扔剩饭，所以“量少所以负担小”这个脉络最自然。', 'Nối với nội dung trước là hộ một người hay bỏ đồ thừa, nên ý “lượng ít nên đỡ gánh nặng” là tự nhiên.', 'Bersambung dengan poin sebelumnya bahwa orang yang tinggal sendiri sering membuang sisa makanan, jadi alur “porsi sedikit jadi beban ringan” paling alami.', 'Conecta con el punto anterior de que quienes viven solos tiran sobras, así que el flujo “porción pequeña, menos carga” es natural.'),
    wz: 'basics1',
  },
  {
    id: 'tp2-09', srcId: 't2_b02', track: 'topik2', qno: 9, zone: 'C', type: 'blank', game: 'blank',
    questionKo: '빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.',
    questionTr: R('빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.', 'Choose the most appropriate phrase to fill in the blank.', '空欄に入る言葉として最も合うものを選びなさい。', '请选择最适合填入空格的词。', 'Hãy chọn từ thích hợp nhất điền vào chỗ trống.', 'Pilihlah kata yang paling tepat untuk rumpang.', 'Elige la palabra más adecuada para el hueco.'),
    passage: '이 제품은 값이 저렴한 ( ) 성능도 뛰어납니다.',
    passageTr: R('이 제품은 값이 저렴한 ( ) 성능도 뛰어납니다.', 'This product is cheap in price, ( ) its performance is also excellent.', 'この製品は値段が安い（　）性能も優れています。', '这个产品价格便宜，（ ）性能也很出色。', 'Sản phẩm này giá rẻ, ( ) hiệu năng cũng xuất sắc.', 'Produk ini harganya murah, ( ) performanya juga unggul.', 'Este producto es de precio bajo, ( ) su rendimiento también es excelente.'),
    options: [
      { ko: '데다가', tr: R('데다가 — ∼한 데다가 (게다가, 더하기)', 'on top of that / not only… but also', '〜うえに（それに加えて）', '不仅…而且…', 'hơn nữa, không những… mà còn', 'selain itu, tidak hanya… tetapi juga', 'además de / no solo… sino también'), correct: true },
      { ko: '탓에', tr: R('탓에 — ∼한 탓에 (나쁜 결과의 이유)', 'because of (bad result)', '〜のせいで（悪い結果の理由）', '因为…（导致不好结果）', 'vì… (kết quả xấu)', 'karena… (hasil buruk)', 'por culpa de (resultado malo)') },
      { ko: '대신에', tr: R('대신에 — ∼하는 대신에 (대체)', 'instead of', '〜の代わりに', '代替、反而', 'thay vì', 'sebagai ganti', 'en lugar de') },
      { ko: '바람에', tr: R('바람에 — ∼한 바람에 (뜻밖의 나쁜 결과)', 'because of (unexpected bad result)', '〜したせいで（思いがけない悪い結果）', '因为…（意外不好的结果）', 'vì… (hậu quả xấu bất ngờ)', 'akibat… (hasil buruk tak terduga)', 'debido a (resultado malo inesperado)') },
    ],
    hint: R('값이 싸다 + 성능이 좋다 → 두 장점을 더한다 → 「-ㄴ 데다가」 → 저렴한 데다가', 'Romanization: je-ryeom-han de-da-ga · je-ryeom-ha-da = to be cheap · -de-da-ga = on top of that / moreover → cheap, and on top of that, good performance', '値段が安い＋性能がいい → 二つの長所を加える → 「-ㄴ 데다가」 → 저렴한 데다가', '价格便宜＋性能好 → 两个优点叠加 → “-ㄴ 데다가” → 저렴한 데다가', 'je-ryeom-ha-da = rẻ · -de-da-ga = hơn nữa, cộng thêm → rẻ mà còn tốt', 'je-ryeom-ha-da = murah · -de-da-ga = selain itu, ditambah lagi → murah dan juga bagus', 'je-ryeom-ha-da = barato · -de-da-ga = además → barato y además bueno'),
    why: R("값이 싸다는 것에 성능이 좋다는 것을 더하므로 '-ㄴ 데다가'를 씁니다. '탓에'와 '바람에'는 좋지 않은 결과의 이유를 말할 때 씁니다.", "We add the good performance to the low price, so we use -n de-da-ga. 'tat-e' and 'ba-ram-e' are used for the reason of a bad result.", '値段が安いことに性能がいいことを加えるので「-ㄴ 데다가」を使います。「탓에」と「바람에」はよくない結果の理由を言うときに使います。', '在便宜的基础上再加性能好，所以用“-ㄴ 데다가”。“탓에”和“바람에”用于不好的结果的原因。', 'Ta cộng thêm ý hiệu năng tốt vào giá rẻ nên dùng -n de-da-ga. 탓에 và 바람에 dùng cho lý do của kết quả xấu.', 'Kita menambahkan performa bagus pada harga murah, jadi pakai -n de-da-ga. 탓에 dan 바람에 dipakai untuk sebab hasil buruk.', 'Se suma el buen rendimiento al bajo precio, así que se usa -n de-da-ga. 탓에 y 바람에 se usan para causas de resultados malos.'),
    wz: 'verb5',
  },
  {
    id: 'tp2-10', srcId: 't2_b04', track: 'topik2', qno: 10, zone: 'C', type: 'blank', game: 'blank',
    questionKo: '빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.',
    questionTr: R('빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.', 'Choose the most appropriate phrase to fill in the blank.', '空欄に入る言葉として最も合うものを選びなさい。', '请选择最适合填入空格的短语。', 'Hãy chọn cụm từ thích hợp nhất điền vào chỗ trống.', 'Pilihlah frasa yang paling tepat untuk rumpang.', 'Elige la frase más adecuada para el hueco.'),
    passage: '아이들은 놀이를 통해 세상을 배웁니다. 놀이는 재미있을 뿐만 아니라 ( ) 규칙을 익히는 과정이기도 합니다.',
    passageTr: R('아이들은 놀이를 통해 세상을 배웁니다. 놀이는 재미있을 뿐만 아니라 ( ) 규칙을 익히는 과정이기도 합니다.', 'Children learn about the world through play. Play is not only fun but also ( ) a process of learning rules.', '子どもたちは遊びを通して世の中を学びます。遊びは面白いだけでなく、（　）ルールを覚える過程でもあります。', '孩子们通过玩耍认识世界。玩耍不仅有趣，（ ）也是学习规则的过程。', 'Trẻ em học về thế giới qua trò chơi. Vui chơi không chỉ thú vị mà còn ( ) là quá trình học quy tắc.', 'Anak-anak belajar dunia melalui bermain. Bermain tidak hanya menyenangkan tetapi juga ( ) proses mempelajari aturan.', 'Los niños aprenden del mundo jugando. El juego no solo es divertido, sino que ( ) también es un proceso para aprender las reglas.'),
    options: [
      { ko: '친구와 어울리며', tr: R('친구와 어울리며 — 친구와 함께 어울리면서', 'while mixing with friends', '友だちと交わりながら', '和朋友们相处的同时', 'cùng hòa mình với bạn bè', 'sambil bergaul dengan teman', 'mientras se relacionan con amigos'), correct: true },
      { ko: '혼자서만 지내며', tr: R('혼자서만 지내며 — 혼자만 지내면서', 'while staying all alone', '一人だけで過ごしながら', '一个人独自待着', 'chỉ ở một mình', 'hanya menyendiri', 'mientras está solo'), },
      { ko: '어른의 지시만 받으며', tr: R('어른의 지시만 받으며 — 어른이 시키는 것만 하면서', 'while only following adults instructions', '大人の指示だけを受けて', '只听从大人的指示', 'chỉ nghe chỉ dẫn của người lớn', 'hanya menerima perintah orang dewasa', 'solo obedeciendo órdenes de adultos') },
      { ko: '시험을 준비하며', tr: R('시험을 준비하며 — 시험 공부를 하면서', 'while preparing for exams', '試験の準備をしながら', '准备考试的同时', 'vừa ôn thi', 'sambil menyiapkan ujian', 'mientras prepara exámenes') },
    ],
    hint: R('놀이 → 재미 + 사회성·규칙을 배우는 과정 → 「친구와 어울리며 규칙을 익힌다」', 'Romanization: chin-gu-wa eo-ul-li-myeo · chin-gu = friend · eo-ul-li-da = to mix / get along with → while playing together with friends', '놀이＝遊び・친구와 어울리다＝友だちと交わる → 친구와 어울리며', '놀이＝游戏 · 친구와 어울리다＝和朋友相处 → 친구와 어울리며', 'chin-gu = bạn bè · eo-ul-li-da = hòa mình, giao lưu → cùng bạn bè', 'chin-gu = teman · eo-ul-li-da = bergaul → bergaul dengan teman', 'chin-gu = amigos · eo-ul-li-da = relacionarse → con amigos'),
    why: R("놀이 속에서 자연스럽게 배우는 것을 말하고 있으므로 '친구와 어울리며 규칙을 익힌다'가 알맞습니다.", "It describes learning naturally through play, so 'learning rules while mixing with friends' is the right fit.", '遊びの中で自然に学ぶことを言っているので、「友だちと交わりながらルールを覚える」が合います。', '说的是在玩耍中自然学习，所以“和朋友们相处并学习规则”最合适。', 'Đoạn văn nói về việc học tự nhiên trong trò chơi nên “học quy tắc khi hòa mình với bạn bè” là phù hợp.', 'Teks menyatakan belajar secara alami lewat bermain, jadi “mempelajari aturan sambil bergaul dengan teman” paling tepat.', 'Describe el aprendizaje natural a través del juego, así que “aprender las reglas relacionándose con amigos” es lo adecuado.'),
    wz: 'basics1',
  },
  {
    id: 'tp2-11', srcId: 't2_o02', track: 'topik2', qno: 11, zone: 'C', type: 'order', game: 'order',
    questionKo: '단어를 순서에 맞게 배열하여 문장을 완성하십시오.',
    questionTr: R('단어를 순서에 맞게 배열하여 문장을 완성하십시오.', 'Arrange the words in the correct order to complete the sentence.', '単語を正しい順に並べて文を完成させなさい。', '请把词语按正确顺序排列成句子。', 'Hãy sắp xếp các từ theo đúng thứ tự để hoàn thành câu.', 'Susunlah kata-kata dengan urutan yang benar untuk melengkapi kalimat.', 'Ordena las palabras correctamente para completar la frase.'),
    tokens: ['그는', '실패를', '거듭했지만', '포기하지', '않고', '다시', '도전했다'],
    answer: '그는 실패를 거듭했지만 포기하지 않고 다시 도전했다',
    answerTr: R('그는 실패를 거듭했지만 포기하지 않고 다시 도전했다', 'He failed repeatedly, but he did not give up and tried again.', '彼は失敗を重ねたが、あきらめずに再び挑戦した。', '他屡遭失败，但没有放弃，再次挑战。', 'Anh ấy thất bại nhiều lần nhưng không bỏ cuộc mà thử thách lại.', 'Dia gagal berulang kali tetapi tidak menyerah dan mencoba lagi.', 'Falló repetidas veces, pero no se rindió y lo intentó de nuevo.'),
    hint: R('그는 → 실패를 → 거듭했지만(하지만) → 포기하지 않고(않고) → 다시 → 도전했다', 'Romanization: geu-neun sil-pae-reul geo-deup-haet-ji-man po-gi-ha-ji an-ko da-si do-jeon-haet-da · geo-deup-ha-da = repeat · po-gi-ha-da = give up · do-jeon-ha-da = challenge', '그는＝彼は → 실패를＝失敗を → 거듭했지만＝重ねたが → 포기하지 않고＝あきらめず → 다시＝再び → 도전했다＝挑戦した', '그는＝他 → 실패를＝失败 → 거듭했지만＝反复但 → 포기하지 않고＝不放弃 → 다시＝再次 → 도전했다＝挑战了', 'geu-neun (anh ấy) → sil-pae-reul (thất bại) → geo-deup-haet-ji-man (lặp lại nhưng) → po-gi-ha-ji an-ko (không từ bỏ) → da-si (lần nữa) → do-jeon-haet-da (thử thách)', 'geu-neun (dia) → sil-pae-reul (kegagalan) → geo-deup-haet-ji-man (berulang tapi) → po-gi-ha-ji an-ko (tidak menyerah) → da-si (lagi) → do-jeon-haet-da (mencoba)', 'geu-neun (él) → sil-pae-reul (fracasos) → geo-deup-haet-ji-man (repitió pero) → po-gi-ha-ji an-ko (sin rendirse) → da-si (otra vez) → do-jeon-haet-da (intentó)'),
    why: R("실패를 거듭한 일이 먼저 오고, 그와 반대되는 태도인 '포기하지 않고'가 뒤에 이어집니다.", "The repeated failures come first, followed by the contrasting attitude: not giving up.", '失敗を重ねたことが先に来て、それと反対の態度である「あきらめずに」が後に続きます。', '屡次失败在前，相反的态度“不放弃”在后面。', 'Việc thất bại lặp lại đến trước, thái độ trái ngược là “không từ bỏ” theo sau.', 'Kegagalan berulang datang lebih dulu, lalu sikap yang berlawanan, yaitu tidak menyerah.', 'Primero van los fracasos repetidos y luego la actitud contraria: no rendirse.'),
    wz: 'verb5',
  },
  {
    id: 'tp2-12', srcId: 't2_o05', track: 'topik2', qno: 12, zone: 'C', type: 'order', game: 'order',
    questionKo: '단어를 순서에 맞게 배열하여 문장을 완성하십시오.',
    questionTr: R('단어를 순서에 맞게 배열하여 문장을 완성하십시오.', 'Arrange the words in the correct order to complete the sentence.', '単語を正しい順に並べて文を完成させなさい。', '请把词语按正确顺序排列成句子。', 'Hãy sắp xếp các từ theo đúng thứ tự để hoàn thành câu.', 'Susunlah kata-kata dengan urutan yang benar untuk melengkapi kalimat.', 'Ordena las palabras correctamente para completar la frase.'),
    tokens: ['요즘', '학생들은', '스마트폰으로', '강의를', '듣는', '경우가', '많아졌다'],
    answer: '요즘 학생들은 스마트폰으로 강의를 듣는 경우가 많아졌다',
    answerTr: R('요즘 학생들은 스마트폰으로 강의를 듣는 경우가 많아졌다', 'These days, it has become common for students to take lectures on their smartphones.', '最近、学生たちはスマートフォンで講義を聞くことが多くなった。', '最近学生们用智能手机听课的情况越来越多了。', 'Dạo này nhiều sinh viên nghe bài giảng bằng điện thoại thông minh.', 'Belakangan ini mahasiswa kuliah online', 'Hoy en día es frecuente que los estudiantes escuchen clases en el smartphone.'),
    hint: R('요즘(these days) → 학생들은(students) → 스마트폰으로(with a smartphone) → 강의를(lectures) → 듣는(attending) → 경우가(cases) → 많아졌다(have increased)', 'Romanization: yo-jeum hak-saeng-deul-eun seu-ma-teu-pon-eu-ro gang-ui-reul deut-neun gyeong-u-ga ma-na-jyeot-da · seu-ma-teu-pon = smartphone · gang-ui = lecture → students often take lectures on smartphones', '요즘＝最近 → 학생들은＝学生は → 스마트폰으로＝スマホで → 강의를＝講義を → 듣는＝聞く → 경우가＝ことが → 많아졌다＝多くなった', '요즘＝最近 → 학생들은＝学生们 → 스마트폰으로＝用智能手机 → 강의를＝课程 → 듣는＝听 → 경우가＝情况 → 많아졌다＝变多了', 'yo-jeum (dạo này) → hak-saeng-deul-eun (sinh viên) → seu-ma-teu-pon-eu-ro (bằng điện thoại) → gang-ui-reul (bài giảng) → deut-neun (nghe) → gyeong-u-ga (trường hợp) → ma-na-jyeot-da (nhiều lên)', 'yo-jeum (belakangan ini) → hak-saeng-deul-eun (mahasiswa) → seu-ma-teu-pon-eu-ro (dengan ponsel) → gang-ui-reul (kuliah) → deut-neun (mendengar) → gyeong-u-ga (kasus) → ma-na-jyeot-da (bertambah)', 'yo-jeum (hoy en día) → hak-saeng-deul-eun (los estudiantes) → seu-ma-teu-pon-eu-ro (con el smartphone) → gang-ui-reul (las clases) → deut-neun (escuchar) → gyeong-u-ga (casos) → ma-na-jyeot-da (aumentaron)'),
    why: R("'학생들은' 뒤에 방법(스마트폰으로), 대상(강의를), 동작(듣는)이 차례로 옵니다.", "After 'students', the method (on a smartphone), the object (lectures), and the action (attending) come in that order.", '「学生は」の後に、方法（スマートフォンで）、対象（講義を）、動作（聞く）の順に来ます。', '“学生们”后面依次是方法（用智能手机）、对象（课程）、动作（听）。', 'Sau “sinh viên” lần lượt là cách thức (bằng điện thoại), đối tượng (bài giảng), hành động (nghe).', 'Setelah “mahasiswa” berturut-turut ada cara (dengan ponsel), objek (kuliah), dan tindakan (mendengar).', 'Después de “los estudiantes” vienen el medio (con el smartphone), el objeto (las clases) y la acción (escuchar).'),
    wz: 'verb5',
  },
  {
    id: 'tp2-13', srcId: 't2_m03', track: 'topik2', qno: 13, zone: 'C', type: 'main', game: 'passage',
    questionKo: '이 글의 중심 생각을 고르십시오.',
    questionTr: R('이 글의 중심 생각을 고르십시오.', 'Choose the main idea of this text.', 'この文章の中心的な考えを選びなさい。', '请选择本文的中心思想。', 'Hãy chọn ý chính của đoạn văn.', 'Pilihlah gagasan utama teks ini.', 'Elige la idea principal del texto.'),
    passage: '실수는 누구나 한다. 중요한 것은 실수한 뒤에 어떻게 행동하느냐이다. 실수를 인정하고 고치려는 사람은 같은 실수를 되풀이하지 않는다.',
    passageTr: R('실수는 누구나 한다. 중요한 것은 실수한 뒤에 어떻게 행동하느냐이다. 실수를 인정하고 고치려는 사람은 같은 실수를 되풀이하지 않는다.', 'Everyone makes mistakes. What matters is how you act after a mistake. People who admit their mistakes and try to fix them do not repeat the same mistake.', '誰でも失敗はする。大切なのは、失敗した後にどう行動するかだ。失敗を認めて直そうとする人は同じ失敗を繰り返さない。', '谁都会犯错。重要的是犯错之后如何行动。承认错误并努力改正的人不会重复同样的错误。', 'Ai cũng mắc lỗi. Điều quan trọng là sau khi sai thì hành động thế nào. Người thừa nhận và sửa lỗi sẽ không lặp lại lỗi đó.', 'Semua orang berbuat kesalahan. Yang penting adalah bagaimana bertindak setelah salah. Orang yang mengakui dan mau memperbaiki tidak mengulangi kesalahan yang sama.', 'Todos cometemos errores. Lo importante es cómo actúas después. Quien reconoce el error e intenta corregirlo no repite el mismo error.'),
    options: [
      { ko: '실수는 하지 않는 것이 가장 좋다.', tr: R('실수는 하지 않는 것이 가장 좋다. — It is best never to make a mistake.', 'It is best never to make a mistake.', '失敗しないことが一番いい。', '最好是不犯错。', 'Tốt nhất là không mắc lỗi.', 'Terbaik adalah tidak berbuat salah.', 'Lo mejor es no equivocarse nunca.') },
      { ko: '실수를 인정하고 고치는 태도가 중요하다.', tr: R('실수를 인정하고 고치는 태도가 중요하다. — The attitude of admitting and fixing mistakes is important.', 'The attitude of admitting and fixing mistakes is important.', '失敗を認めて直す態度が大切だ。', '承认并改正错误的态度很重要。', 'Thái độ thừa nhận và sửa lỗi rất quan trọng.', 'Sikap mengakui dan memperbaiki kesalahan itu penting.', 'Es importante la actitud de admitir y corregir los errores.'), correct: true },
      { ko: '실수한 사람은 다시 도전하지 못한다.', tr: R('실수한 사람은 다시 도전하지 못한다. — A person who made a mistake cannot try again.', 'A person who made a mistake cannot try again.', '失敗した人はもう挑戦できない。', '犯过错的人不能再挑战。', 'Người đã sai thì không thể thử lại.', 'Orang yang salah tidak bisa mencoba lagi.', 'Quien se equivocó no puede volver a intentarlo.') },
      { ko: '실수를 감추면 문제가 생기지 않는다.', tr: R('실수를 감추면 문제가 생기지 않는다. — Hiding a mistake causes no problem.', 'Hiding a mistake causes no problem.', '失敗を隠せば問題は起きない。', '隐瞒错误就不会出问题。', 'Che giấu lỗi thì sẽ không có vấn đề.', 'Menyembunyikan kesalahan tidak menimbulkan masalah.', 'Ocultar el error no genera problemas.') },
    ],
    hint: R('핵심 문장: 「중요한 것은 실수한 뒤에 어떻게 행동하느냐이다」 → 인정하고 고치는 태도', 'Romanization: jung-yo-han geos-eun sil-su-han dwi-e eo-tteo-ke haeng-dong-ha-neun-nya-i-da · sil-su = mistake · in-jeong-ha-da = admit → the attitude of admitting and fixing matters', '核心文：「大切なのは、失敗した後にどう行動するか」 → 認めて直す態度', '核心句：“重要的是犯错之后如何行动” → 承认并改正的态度', 'sil-su = lỗi · in-jeong-ha-da = thừa nhận → thái độ thừa nhận và sửa lỗi', 'sil-su = kesalahan · in-jeong-ha-da = mengakui → sikap mengakui dan memperbaiki', 'sil-su = error · in-jeong-ha-da = admitir → actitud de admitir y corregir'),
    why: R('실수 자체보다 실수 뒤의 행동이 중요하다는 것이 글의 중심입니다.', 'The main point is that what you do after a mistake matters more than the mistake itself.', '失敗そのものより、失敗後の行動が大切だというのが文章の中心です。', '比起错误本身，犯错后的行动更重要，这是文章的中心。', 'Ý chính là hành động sau khi sai quan trọng hơn bản thân lỗi lầm.', 'Gagasan utamanya adalah tindakan setelah kesalahan lebih penting daripada kesalahannya sendiri.', 'La idea central es que lo que haces tras el error importa más que el error mismo.'),
    wz: 'verb5',
  },
  {
    id: 'tp2-14', srcId: 't2_m05', track: 'topik2', qno: 14, zone: 'C', type: 'main', game: 'passage',
    questionKo: '이 글의 중심 생각을 고르십시오.',
    questionTr: R('이 글의 중심 생각을 고르십시오.', 'Choose the main idea of this text.', 'この文章の中心的な考えを選びなさい。', '请选择本文的中心思想。', 'Hãy chọn ý chính của đoạn văn.', 'Pilihlah gagasan utama teks ini.', 'Elige la idea principal del texto.'),
    passage: '물을 아끼는 일은 거창하지 않다. 양치할 때 수도꼭지를 잠그는 작은 행동이 하루에 수십 리터의 물을 아낀다. 이런 습관이 모이면 큰 변화를 만든다.',
    passageTr: R('물을 아끼는 일은 거창하지 않다. 양치할 때 수도꼭지를 잠그는 작은 행동이 하루에 수십 리터의 물을 아낀다. 이런 습관이 모이면 큰 변화를 만든다.', 'Saving water is not a grand task. A small action like turning off the tap while brushing your teeth saves tens of liters of water a day. When these habits add up, they create a big change.', '水を節約することは大げさなことではない。歯を磨くときに蛇口を閉める小さな行動が、一日に数十リットルの水を節約する。こうした習慣が集まれば大きな変化を生む。', '节约用水不是多么宏大的事。刷牙时关上水龙头这个小动作，一天就能省下几十升水。这样的习惯积累起来，就会带来大变化。', 'Tiết kiệm nước không phải việc lớn lao. Hành động nhỏ như khóa vòi khi đánh răng tiết kiệm hàng chục lít nước mỗi ngày. Những thói quen này gom lại sẽ tạo thay đổi lớn.', 'Menghemat air bukan hal yang muluk-muluk. Tindakan kecil mematikan keran saat menyikat gigi menghemat puluhan liter air sehari. Kebiasaan ini bila terkumpul menciptakan perubahan besar.', 'Ahorrar agua no es algo grandioso. Un gesto pequeño como cerrar el grifo al cepillarse los dientes ahorra decenas de litros al día. Cuando estos hábitos se acumulan, generan un gran cambio.'),
    options: [
      { ko: '물을 아끼려면 큰 시설을 바꿔야 한다.', tr: R('물을 아끼려면 큰 시설을 바꿔야 한다. — To save water, big facilities must be changed.', 'To save water, big facilities must be changed.', '水を節約するには大きな施設を変えなければならない。', '要节约用水就得更换大型设施。', 'Muốn tiết kiệm nước phải thay đổi cơ sở lớn.', 'Untuk menghemat air harus mengganti fasilitas besar.', 'Para ahorrar agua hay que cambiar grandes instalaciones.') },
      { ko: '작은 습관이 모이면 큰 변화를 만든다.', tr: R('작은 습관이 모이면 큰 변화를 만든다. — Small habits add up to make a big change.', 'Small habits add up to make a big change.', '小さな習慣が集まれば大きな変化を生む。', '小习惯积累起来就会带来大变化。', 'Thói quen nhỏ gom lại sẽ tạo thay đổi lớn.', 'Kebiasaan kecil yang terkumpul menciptakan perubahan besar.', 'Pequeños hábitos acumulados generan un gran cambio.'), correct: true },
      { ko: '양치할 때는 물을 많이 써도 된다.', tr: R('양치할 때는 물을 많이 써도 된다. — It is okay to use a lot of water when brushing teeth.', 'It is okay to use a lot of water when brushing teeth.', '歯磨きのときは水をたくさん使ってもいい。', '刷牙时可以用很多水。', 'Khi đánh răng dùng nhiều nước cũng được.', 'Saat menyikat gigi boleh memakai banyak air.', 'Al cepillarse los dientes se puede usar mucha agua.') },
      { ko: '물을 아끼는 일은 혼자 하기 어렵다.', tr: R('물을 아끼는 일은 혼자 하기 어렵다. — Saving water is hard to do alone.', 'Saving water is hard to do alone.', '水を節約するのは一人では難しい。', '节约用水一个人很难做到。', 'Tiết kiệm nước một mình thì khó làm được.', 'Menghemat air sulit dilakukan sendirian.', 'Ahorrar agua es difícil de hacer uno solo.') },
    ],
    hint: R('작은 행동(수도꼭지 잠그기) → 습관이 모이면 큰 변화 → 「작은 습관이 모이면 큰 변화를 만든다」', 'Romanization: jak-eun seup-gwan-i mo-i-myeon keun byeon-hwa-reul man-deun-da · jak-eun seup-gwan = small habits · mo-i-myeon = when they gather → they make a big change', '小さな行動 → 習慣が集まれば大きな変化 → 「작은 습관이 모이면 큰 변화를 만든다」', '小行动 → 习惯积累成大变化 → “작은 습관이 모이면 큰 변화를 만든다”', 'jak-eun seup-gwan = thói quen nhỏ · mo-i-myeon = gom lại → tạo thay đổi lớn', 'jak-eun seup-gwan = kebiasaan kecil · mo-i-myeon = terkumpul → perubahan besar', 'jak-eun seup-gwan = pequeños hábitos · mo-i-myeon = al acumularse → gran cambio'),
    why: R('작은 행동도 모이면 큰 차이를 만든다는 점을 강조하고 있습니다.', 'It emphasizes that even small actions create a big difference when they add up.', '小さな行動も集まれば大きな違いを生むという点を強調しています。', '强调即使是小行动，积累起来也能带来很大差别。', 'Đoạn văn nhấn mạnh hành động nhỏ gom lại cũng tạo nên khác biệt lớn.', 'Teks menekankan bahwa tindakan kecil pun menciptakan perbedaan besar bila terkumpul.', 'Enfatiza que incluso las acciones pequeñas crean una gran diferencia cuando se acumulan.'),
    wz: 'basics1',
  },
  {
    id: 'tp2-15', srcId: 't2_c04', track: 'topik2', qno: 15, zone: 'C', type: 'match', game: 'passage',
    questionKo: '윗글의 내용과 같은 것을 고르십시오.',
    questionTr: R('윗글의 내용과 같은 것을 고르십시오.', 'Choose the statement that matches the text above.', '上の文章の内容と合っているものを選びなさい。', '请选择与上文内容相符的一项。', 'Hãy chọn ý đúng với nội dung đoạn văn trên.', 'Pilihlah pernyataan yang sesuai dengan teks di atas.', 'Elige la afirmación que coincide con el texto.'),
    passage: '밤에 스마트폰을 오래 보면 잠들기가 어려워진다. 화면의 밝은 빛이 잠을 돕는 호르몬의 분비를 줄이기 때문이다. 잠들기 한 시간 전에는 화면을 보지 않는 것이 좋다.',
    passageTr: R('밤에 스마트폰을 오래 보면 잠들기가 어려워진다. 화면의 밝은 빛이 잠을 돕는 호르몬의 분비를 줄이기 때문이다. 잠들기 한 시간 전에는 화면을 보지 않는 것이 좋다.', 'Looking at a smartphone for a long time at night makes it hard to fall asleep. This is because the bright light from the screen reduces the release of hormones that help sleep. It is good not to look at screens for one hour before sleeping.', '夜にスマートフォンを長く見ると眠りにくくなる。画面の明るい光が睡眠を助けるホルモンの分泌を減らすからだ。寝る一時間前は画面を見ないほうがいい。', '晚上长时间看手机会变得难以入睡。因为屏幕的亮光会减少帮助睡眠的激素分泌。睡前一个小时最好不要看屏幕。', 'Buổi tối nhìn điện thoại lâu sẽ khó ngủ. Vì ánh sáng màn hình làm giảm tiết hormone giúp ngủ. Tốt nhất đừng nhìn màn hình một giờ trước khi ngủ.', 'Malam hari melihat ponsel terlalu lama membuat sulit tidur. Karena cahaya layar mengurangi hormon yang membantu tidur. Sebaiknya jangan melihat layar satu jam sebelum tidur.', 'Mirar el smartphone mucho rato de noche dificulta conciliar el sueño. La luz de la pantalla reduce la secreción de hormonas que ayudan a dormir. Conviene no mirar pantallas una hora antes de acostarse.'),
    options: [
      { ko: '스마트폰을 오래 보는 것은 잠드는 데 도움이 된다.', tr: R('스마트폰을 오래 보는 것은 잠드는 데 도움이 된다. — Looking at a smartphone long helps you sleep.', 'Looking at a smartphone long helps you sleep.', 'スマホを長く見ることは眠るのに役立つ。', '长时间看手机有助于入睡。', 'Nhìn điện thoại lâu giúp dễ ngủ.', 'Melihat ponsel lama membantu tidur.', 'Mirar mucho el móvil ayuda a dormir.') },
      { ko: '잠들기 전에는 화면을 보지 않는 것이 좋다.', tr: R('잠들기 전에는 화면을 보지 않는 것이 좋다. — It is good not to look at screens before sleeping.', 'It is good not to look at screens before sleeping.', '寝る前は画面を見ないほうがいい。', '睡前最好不要看屏幕。', 'Trước khi ngủ không nên nhìn màn hình.', 'Sebelum tidur sebaiknya tidak melihat layar.', 'Antes de dormir es mejor no mirar pantallas.'), correct: true },
      { ko: '밝은 빛은 잠을 돕는 호르몬을 늘린다.', tr: R('밝은 빛은 잠을 돕는 호르몬을 늘린다. — Bright light increases sleep-helping hormones.', 'Bright light increases sleep-helping hormones.', '明るい光は睡眠を助けるホルモンを増やす。', '亮光会增加帮助睡眠的激素。', 'Ánh sáng mạnh làm tăng hormone giúp ngủ.', 'Cahaya terang menambah hormon yang membantu tidur.', 'La luz brillante aumenta las hormonas que ayudan a dormir.') },
      { ko: '잠들기 한 시간 전에는 운동을 해야 한다.', tr: R('잠들기 한 시간 전에는 운동을 해야 한다. — You must exercise one hour before sleeping.', 'You must exercise one hour before sleeping.', '寝る一時間前には運動しなければならない。', '睡前一个小时必须运动。', 'Một giờ trước khi ngủ phải tập thể dục.', 'Satu jam sebelum tidur harus berolahraga.', 'Hay que hacer ejercicio una hora antes de dormir.') },
    ],
    hint: R('밝은 빛 → 호르몬 분비 감소 → 잠들기 어려움 → 「잠들기 한 시간 전에는 화면을 보지 않는 것이 좋다」', 'Romanization: jam-deul-gi han si-gan jeon-e-neun hwa-myeon-eul bo-ji an-neun geos-i jo-ta · hwa-myeon = screen · bo-ji an-da = not look → avoid screens before bed', '明るい光 → ホルモン分泌減少 → 眠りにくい → 「寝る一時間前は画面を見ないほうがいい」', '亮光 → 激素分泌减少 → 难以入睡 → “睡前一个小时不要看屏幕”', 'hwa-myeon = màn hình · bo-ji an-da = không nhìn → tránh màn hình trước khi ngủ', 'hwa-myeon = layar · bo-ji an-da = tidak melihat → hindari layar sebelum tidur', 'hwa-myeon = pantalla · bo-ji an-da = no mirar → evitar pantallas antes de dormir'),
    why: R('밝은 빛이 호르몬 분비를 줄여 잠을 방해하므로, 잠들기 한 시간 전에는 화면을 보지 말라고 했습니다.', 'Bright light reduces hormone release and disturbs sleep, so it says not to look at screens one hour before bed.', '明るい光はホルモンの分泌を減らして眠りを妨げるので、寝る一時間前は画面を見ないほうがいいと言っています。', '亮光减少激素分泌、妨碍睡眠，所以说睡前一小时不要看屏幕。', 'Ánh sáng mạnh làm giảm hormone, gây khó ngủ nên bài nói đừng xem màn hình một giờ trước khi ngủ.', 'Cahaya terang mengurangi hormon dan mengganggu tidur, jadi disarankan tidak melihat layar satu jam sebelum tidur.', 'La luz brillante reduce las hormonas y dificulta el sueño, por eso recomienda no mirar pantallas una hora antes.'),
    wz: 'basics1',
  },
];

// ---------- 트랙(급수) · 문제 조회 ----------
export const TRACKS = [
  { id: 'topik1', nameKey: 'ticket.topik1', descKey: 'ticket.topik1d', emoji: '🌱', accent: '#2563eb' },
  { id: 'topik2', nameKey: 'ticket.topik2', descKey: 'ticket.topik2d', emoji: '🔥', accent: '#7c3aed' },
];
export function normalizeTrack(t) { return t === 'topik2' ? 'topik2' : 'topik1'; }
export function trackLabel(track) { return st(normalizeTrack(track) === 'topik2' ? 'ticket.topik2' : 'ticket.topik1'); }
export function trackShort(track) { return normalizeTrack(track) === 'topik2' ? 'TOPIK II' : 'TOPIK I'; }
export const QUESTIONS_BY_TRACK = {
  topik1: QUESTIONS.filter((q) => q.track === 'topik1').slice().sort((a, b) => a.qno - b.qno),
  topik2: QUESTIONS.filter((q) => q.track === 'topik2').slice().sort((a, b) => a.qno - b.qno),
};
export function questionsForTrack(track) { return QUESTIONS_BY_TRACK[normalizeTrack(track)] || QUESTIONS_BY_TRACK.topik1; }
export function questionFor(track, qno) {
  const list = questionsForTrack(track);
  return list[qno - 1] || null;
}
export function questionById(id) { return QUESTIONS.find((q) => q.id === id) || null; }
export function questionBySrcId(srcId) { return QUESTIONS.find((q) => q.srcId === srcId) || null; }
export function gamePromptKey(q) {
  if (!q) return 'quiz.choicePrompt';
  if (q.game === 'listen') return 'quiz.listenPrompt';
  if (q.game === 'order') return 'quiz.orderPrompt';
  if (q.game === 'passage' || q.game === 'blank') return 'quiz.passagePrompt';
  return 'quiz.choicePrompt';
}
// 게임별 표시용 보기(정답 1개 · 렌더 시 섞음): choice/blank/passage/listen 모두 options[4]
export function optionCorrect(o) { return o && o.correct === true; }
export function questionZoneInfo(qno) {
  const q = Math.max(1, Math.min(Q_TOTAL, Number(qno) || 1));
  if (q <= Q_LISTEN) {
    const cp = checkpointAt(2);
    return { zone: 'B', zno: ZONE_NO.B, cp, qInZone: q, zoneTotal: Q_LISTEN, name: checkpointName(cp) };
  }
  const qi = q - Q_LISTEN;
  const cp = checkpointForQuestion(q);
  return { zone: 'C', zno: ZONE_NO.C, cp, qInZone: qi, zoneTotal: Q_READ, name: checkpointName(cp) };
}
// 말문클릭 복습 링크 (korean-click-flow)
export const KCF_ORIGIN = 'https://henry88587113-tech.github.io/korean-click-flow/';
export function topikGameUrl(track) { return `${KCF_ORIGIN}#/topik-game/${normalizeTrack(track)}`; }
export function answerOf(q) {
  if (!q) return '';
  if (q.type === 'order') return q.answer || '';
  const c = (q.options || []).find((o) => o.correct === true);
  return c ? c.ko : '';
}
export function completedPassage(q) {
  if (!q || !q.passage) return '';
  const a = answerOf(q);
  return String(q.passage).replace(/\(\s*\)/, a);
}

// 브로드캐스트·화면 공용: 체크포인트 표시 이름 (7개국어)
export function checkpointDisplayName(cp) { return cp ? st(cp.nameKey) : ''; }
