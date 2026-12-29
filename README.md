# ☕🏪🏥🚇 말문클릭 3D 한국어 타운 — 4개 장소 3D 탈출 (카페 · 편의점 · 병원 · 지하철)

**말하고, 3D 아바타가 따라 하는 한국어 방탈출.** ☕ 카페 · 🏪 편의점 · 🏥 병원 · 🚇 지하철 4개 장소의 3D 공간에서 행동 미션으로 스탬프를 모아 출구 `EXIT` 문을 열고 탈출하는 한국어 학습 게임입니다.

- 라이브: **https://henry88587113-tech.github.io/malmun-3d-town/**
- 운영 비용: **0원** (GitHub Pages 정적 배포 · 외부 CDN 없음 · Three.js/SheetJS 로컬 번들)
- 기존 4대 사이트·`battlelingo-app`·`playon-3d`와 **완전히 독립된 저장소**입니다.

---

## 🎡 한글 소리 룰렛 → 왕초보 「📚 오늘의 10일 한글 코스」 교육 모드 (2026-12-29 roulettecourse1 · SW `malmun3d-v54-2026-12-29-roulettecourse1`)

- `games/hangul-roulette.html` 만 korean-click-flow 와 동기화(같은 파일·같은 출처 오버레이) — 3D 홈 입문자 코너 · `#/more` · 🕹️ PC방 오버레이 그대로
- **📚 오늘의 10일 한글 코스** — 모음 10개 = 10일(`Day 1 ㅏ 가~하` … `Day 10 ㅣ 기~히`) · 상단 큰 `[📚 오늘의 코스 (Day 1 · 가~하)]` 버튼이 140칸 중 아직 도장 안 찍힌 가장 앞 모음 줄을 오늘의 Day 로 자동 추천
- 코스 화면: 14자음을 ㄱ→ㅎ 순서로 크게 · `[🔊 듣기]` → `[🎤 따라하기]`(마이크 미지원은 `[✅ 알겠어요]`) → `[다음 ›]` 1탭 진행 · 한 글자 성공마다 도장 자동 지급 · 하루 완주 시 `Day N 완료! 🎉` 축하 배너 + 다음 날 이어하기
- 하루 완주 → `HANGUL_ROULETTE_COMPLETE {mode:'course', day, total:14}` → 통합 학생 이력(student_history · site `malmun` · game `hangul_roulette`) 자동 합산
- 수리: ⭐ 140칸 도장 팝업 진행바↔문구 겹침(헤더 `.bhead` 클래스 충돌 → `.bghead`) · 상단 언어 버튼 국기 이모지 제거(`KO`/`EN` 알약) · EN 모드 한글 누출 0 · 기존 자유 돌리기·소리 퀴즈·따라하기·140칸 도장 그대로

---

## ☕ 카페 실기기 피드백 5가지 수리 (2026-12-29 cafefix1 · SW `malmun3d-v53-2026-12-29-cafefix1`)

- **① 착석해도 화면이 가리지 않는다** — 앉으면 의자 정면(테이블 방향) 뒤에서 어깨 너머로 보이게 카메라가 부드럽게 돌고(`frameSeated`), 목표가 아바타를 그대로 따라가며, 벽 밖으로 나가려 하면 각도/거리(ray)를 줄여 실내에서만 본다. 카페 좌석 16곳 모두 착석 화면 확인
- **② 말이 통하는 규칙 파서** — “커피 가져와 · 가져오라 · 가지러 가 · 받아와 · 주문해 · 한 잔 · 아메리카노 · 라떼 한 잔” → 바로 카운터로 가서 주문·수령, “자리에 앉아 · 앉아 · 일어나 · 테이블로 가 · 카운터로 가 · 커피 놓아” 모두 즉시 동작. 못 알아들은 말은 규칙 파서가 0ms에 **구제 칩 2~3개**([☕ 카운터로 가서 커피 주문하기] · [🙋 주문해] · [🪑 빈 자리에 앉기])를 즉시 띄운다
- **③ 초보자 1줄 안내 바 + 1탭 큰 버튼** — `① 카운터에 가서 커피를 주문하세요! [☕ 주문하러 가기]` → `② 주문한 커피를 받아 들고 빈 자리로 가세요! [🪑 빈 자리에 앉기]` → `③ 자리에 앉아 커피를 놓고 감사 인사하세요! [🙏 감사 인사하기]` → 미션 도우미 [👉 도와줘]. 카페 초보 미션 순서도 이 동선대로 고정(order → sit → thank → greet → …). 첫 3단계 안내 카드(`?` 다시 보기)도 카페 동선에 맞게 다듬음
- **④ 주문 후에만 커피잔이 생긴다** — 시작 시 테이블 위 기본 커피잔·접시 제거(빈 테이블), 주문하면 아바타 오른손에 커피컵(`setCarry` — 걷기·서기·앉기 중에도 손에 유지) → 앉으면 그 테이블(또는 창가 바 선반) 위에 받침접시·손잡이·김·반짝임까지 있는 커피잔이 놓인다(`addCoffeeCup`). 커피 없이 앉으면 컵은 생기지 않는다
- 7개국어 안내 문구(`cafeGuide.*`) · `?v=20261229-cafefix1` · 데스크톱 패널 위치 보정 · 기존 기능(토크 테이블·룰렛·싹 정리·BGM·통합 이력) 유지

---

## 🎵 배경음악(BGM)·덕킹 + 👆 클릭하세요 가림 제거 + 💬 동적 보기 (2026-12-28 bgm1 · SW `malmun3d-v48-2026-12-28-bgm1`)

- **₩0 Web Audio 절차적 BGM** `js/core/bgm.js` — 외부 음원 파일 0KB · 마림바/칼림바 + 패드 루프 두 가지 분위기(`bright` 카페·마을·싹 정리 / `mystery` 방탈출 3D)
- **자동 오디오 덕킹**: 평소 14% → 성우 TTS·듣기 재생 중 3.5% → 마이크 음성 인식 중 0% (에코·오인식 방지) → 끝나면 부드럽게 복귀 (`setTargetAtTime`)
- **상단 바 🎵 / 🔇 토글**(`localStorage mm3d_bgm_v1`) · 모바일 자동재생 제한 → 첫 터치/클릭/키 입력 때 페이드인 · 효과음(정답·문 열림·팡파레, 오답은 부드러운 ‘톡’)
- **`👆 클릭하세요` 중앙 가림 제거**: 3D 화면 가운데 크게 뜨던 버튼 → **스테이지 모서리의 작은 칩**(모바일 왼쪽 위 · 데스크톱 패널 오른쪽 아래) · 3초 뒤 자동 페이드아웃(탭하면 즉시) · `토크 테이블` 3D 라벨도 작고 높게 축소
- **`#/speak` ‘이렇게 말해 봐요’ 보기 3개가 매 턴 바뀐다**: `/api/tutor` `chips` 우선 → AI 직전 문장 주제 키워드(15개 주제) 스마트 폴백 · 방금 내가 한 말·직전 3개 반복 0 (`js/core/speak-suggest.js`)
- 감사 `tests/bgm-suggest-audit.mjs`

---

## 🧹 싹 정리 단어 퍼즐 (`#/tidy`) — 2026-12-28 3차 대확장 (tidy3)

- **11방 × 30세트 = 카드 360장** · 🍳 부엌 정리(2세트) · 🏪 편의점 진열(2세트) · 🧳 여행 가방(2세트) · 🏫 학교·교실(2세트) · 🛒 마트 장보기(2세트) · 🏥 병원·약국(2세트) · 🏠 집·생활(2세트) · ☕ 카페·식당(2세트) · 🚌 교통·길찾기(2세트) · 🌈 감정·날씨(2세트) · ⏰ 동사 시제 정리(10세트 · 40동사 × 과거·현재·미래)
- 카드마다 **정답 상자 1개** · 틀리면 7칸 임시 트레이 → 다시 넣으면 구출(+5 XP)
- 카드를 누르면 **성우 음성 MP3** `audio/tidy/{id}.mp3` 360개(edge-tts `ko-KR-SunHiNeural` · ₩0 · 24kbps mono · 약 5.0MB)가 바로 재생 — 실패할 때만 speechSynthesis 대체
- **쉬움 = 카운트업 시계**(⏱ 0:00 · 시간 제한 없음) / **도전 = 60초 카운트다운** + 상단 큰 타이머·진행 바(초록→주황→빨강) + 남은 시간 보너스 XP(1초=1XP) + 0초 `시간 종료!` 카드(도전 다시 하기 / 쉬움으로 연습)
- 상자 4/4 → **짝꿍 문장 보너스**(30초 · 정답 1개) · 12/12 → 반짝 청소 → **복습 3문제** → 요약 + `[다음 세트 도전 →]`
- 11방 탭·10세트까지 **가로 스와이프 스크롤**(선택 탭 자동 중앙 · 좌우 페이드 힌트) · 좌우 패딩 10px로 왼쪽 잘림 0 · 7개국어 화면 · 첫 진입 ‘어떻게 하는지’ 3단계 안내 카드(`tutorial-skip` · HUD `?`)
- 홈 상단 **🧹 싹 정리 단어 퍼즐** 입구 카드 · 감사 `tests/tidy-audit.mjs` · SW `malmun3d-v48-2026-12-28-bgm1`
- 2026-12-27 **tidybig**에서 키운 3열×4행·물건 60px·이름표 13px 위에, 12-28 **tidy3**에서 방 4곳·일상동사 4세트·타이머 개편·11방 스크롤 추가
---

## 🏘️ 장소별 3D 방탈출 (☕ 카페 · 🏪 편의점 · 🏥 병원 · 🚇 지하철 LIVE)

| 장소 | 상태 | 내용 |
|---|---|---|
| ☕ 카페 탈출 | **LIVE** | 실사 카페에서 10개 음성 행동 미션 → 스탬프 10개 → `EXIT` 문 오픈 |
| 🍽️ 식당 미로 탈출 | **LIVE** | 3D 미로 식당 5구역(입구·자리 안내→메뉴·주문→맛·추가 요청→식사·리필→계산·포장) × 3문제 = 15문제 · 미니게임 5종 · 문 5개 → `EXIT` · 16:9 실시간 중계화면 |
| ✈️ 인천공항 3D 탈출 | **LIVE** | 3D 미로 인천공항 5구역(체크인·수하물 위탁→보안 검색대→출국심사·면세점→탑승구·게이트 안내→기내·입국/수하물 찾기) × 3문제 = 15문제 · 미니게임 5종 · 게이트 5개 → 도착 출구 · 16:9 실시간 중계화면 |
| 🏪 편의점 탈출 | **LIVE** | 계산대·진열대·냉장고·전자레인지·ATM·봉투대 3D · 미션 5개(초보/중급) · 문제은행 32문항 |
| 🏥 병원 탈출 | **LIVE** | 접수 데스크·대기 의자·진료실·주사실/검사·약국 창구 3D · 미션 5개(초보/중급) · 문제은행 32문항 |
| 🚇 지하철 탈출 | **LIVE** | 매표소/충전기·노선도·개찰구·승강장 스크린도어 3D · 미션 5개(초보/중급) · 문제은행 32문항 |

---

## 🎮 게임 방법 (초1 · 70세도 OK)

1. **레벨 선택** — 🟢 초보 / 🔵 중급 (딱 2단계)
2. **자유 이동** — `WASD` · 방향키 · 바닥 클릭 · 우하단 방향 패드 · **한국어 음성 명령**("앞으로 걸어가" / "오른쪽으로 가" / "카운터로 가" / "창가로 가" / "출구로 가" / "컵 들어" / "물 마셔" / "앉아" / "일어나" / "멈춰"). 미션 카드·퀴즈가 열려 있어도 언제든 자유롭게 걸을 수 있어요. 🎤 말로 이동 패널의 빠른 명령 버튼은 음성 인식이 안 되는 브라우저의 폴백입니다.
3. **말하기** — 화면에 뜬 한국어를 마이크로 말하면 3D 아바타가 그 동작을 따라 함 (TPR)
   - 마이크가 없거나 거부되면 **[🎤 마이크가 안 되나요? 말 고르기]** 버튼으로 같은 미션 수행
4. **스탬프** — 행동 성공 → 스탬프 +1 · 팡파레 · 이어서 **확인 문제 1개**
5. **탈출** — 목표 스탬프를 모으면 출구 `EXIT` 문이 열리고 `🎉 탈출 성공!` + 학습 리포트

### 📝 문제 풀이만 모드 (`#/quiz`)
- 걷기·3D 이동 없이 10개 문제를 바로 빠르게 풀어 보는 모드 (홈 히어로 버튼 · 상단 메뉴)
- 초보: 숫자·요일·색상·기본 단어 필수 포함 / 중급: 카페 실전 문장 — 보기 순서는 매번 섞여 나와요
- 결과는 관리자 학습 분석·엑셀에도 그대로 쌓입니다

### 🏠 통합 사이트
- 상단 **🏠 홈** → [PLAY ON 3D 통합 메인 허브](https://henry88587113-tech.github.io/playon-3d/#/)
- 내부 첫 화면은 **☕ 카페 로비**로 구분 (`#/`)

### 카페 10개 행동 미션
- 🟢 **초보**: 앉아 · 일어나 · 인사해 · 주문해 · 컵 들어 · 물 마셔 · 케이크 먹어 · 기다려 · 계산해 · 고마워
- 🔵 **중급**: 아이스 아메리카노 주문해 · 영수증 요청해 · 자리 옮겨 · 와이파이 물어봐 · 포장해 줘 · 설탕 넣어 · 빨대 가져와 · 진동벨 기다려 · 트레이 정리해 · 안녕히 가세요

---

## 🧠 스마트 출제 엔진 (필수 규칙)

- **한 판에 중복 출제 0건** — 완전 랜덤 셔플(문제·보기·순서 모두)
- **초보 모드 필수 세트** — **숫자 · 요일 · 색상 · 기본 생활 단어**가 무조건 포함
- 관리자 **[🎲 랜덤 점검(초보 20판)]** 버튼으로 위 두 규칙을 즉시 검증 (20/20 통과 시 ✅)
- 직접 추가한 문제도 같은 엔진으로 중복 없이 섞여 출제

---

## ☕ 실사 3D 카페 구성

- 실사 사진 텍스처: **벽돌벽 · 우드 파켓 바닥 · 카페 내부 사진 머럴 · 한국어 메뉴판 · 에스프레소 머신 패널**
- 3D 구조물: 주문 카운터 · 케이크 쇼케이스 · 테이블/의자 · 창가 바 좌석 · 펜던트 조명 · 천장 팬 · 화분
- 생동감: **커피 김 파티클 · 창밖 햇살 빛줄기 · 떠다니는 빛 입자 · 회전 OPEN 사인 · 움직이는 3D 아바타**
- 출구: **EXIT 사인 · 잠금 표시 → 스탬프 완성 시 문이 열리며 초록 불빛**

---

## 📊 전용 관리자 (`#/admin`)

- 상단 **단계별 가이드** 바 (초1·70세용 5단계)
- **샘플 데이터 자동 시드** — 현실적인 예시 학생 **20명**(플레이 48판)이 자동으로 채워지고, `샘플 데이터` 배지로 구분 표시 · **[샘플 초기화] / [샘플 다시 채우기]** 버튼
- **학습효과 분석 대시보드**
  - KPI 7개: 학습자 수 · 총 플레이 · 총 학습 시간 · 평균 정답률 · **음성 발화 정확도** · 완주율 · 평균 스탬프 달성률
  - **🏆 학습 랭킹 그래프 TOP 10** — ⭐ 점수 / ⏱ 학습 시간 / 🎙️ 발화 정확도 탭 전환 막대 그래프(메달)
  - **영역별 정답률 막대** (숫자/요일/색상/기본단어/카페단어/주문/요청/장소/문장)
  - **취약 영역 · 강한 영역** 요약
  - **학생별 리포트**: 게임 시간 · 플레이 수 · 평균 점수 · 스탬프 달성률 · 정답률 · 발화 정확도 · **취약 표현** · 최근 활동
  - **전체 플레이 이력** + 문제별 상세 보기
  - **📥 엑셀(.xlsx) 원클릭 다운로드** — 요약 / 학생별(총점·발화 정확도·취약 표현 포함) / 전체이력 / 문제별상세 / 방목록 5장
- **문제은행**: 영역별 문항 수 · 전체 문항 보기 · 직접 추가 · 랜덤 점검
- **방 관리**: 만든 방 목록 · 입장 · 삭제 · 전체 기록 초기화

---

## 🗺️ 주소 (해시 라우트)

| 주소 | 화면 |
|---|---|
| `#/` | ☕ 카페 로비 (장소별 3D 방탈출 로비) — 히어로에 `🎮 다른 한국어 3D 게임하러 가기 →` 버튼 |
| `#/more` | 🎮 다른 한국어 3D 게임 모음 — `🏙️ 리얼 라이프 3D 마을` · `🐾 AI 동물 헌터 3D` · `🏠 우리 집 · 일상 3D` · `🚗 AI 드라이브 · 내비게이션 3D` (새 게임은 `js/screens/more.js`의 `MORE_GAMES` 배열에 1줄 추가) |
| `#/create` | 방 만들기 (① 장소 → ② 인원수 → ③ 레벨 → ④ 스탬프 목표) |
| `#/quiz` | 📝 문제 풀이만 (3D 이동 없이 10문제) |
| `#/play/<방코드>` | 3D 탈출 플레이 (초대 링크로 친구도 같은 문제 순서) |
| `#/play?theme=conv\|hospital\|subway` | 편의점 · 병원 · 지하철 바로 체험(데모, `&level=inter` 중급) |
| `#/play?level=inter&goal=10` | ☕ 카페 바로 체험(데모) |
| `#/admin` | 학습 분석 · 샘플 데이터 · 랭킹 · 문제은행 · 방 관리 |
| `#/salon` | 💇 미용실 3D 미로형 방탈출 (5구역 × 3문제 = 15문제 · 미니게임 5종) |
| `#/salon-broadcast` | 📺 미용실 미로 16:9 실시간 중계화면 |
| `#/restaurant` | 🍽️ 식당 3D 미로형 방탈출 (5구역 × 3문제 = 15문제 · 미니게임 5종) |
| `#/restaurant-broadcast` | 📺 식당 미로 16:9 실시간 중계화면 |
| `#/airport` | ✈️ 인천공항 3D 미로형 방탈출 (5구역 × 3문제 = 15문제 · 미니게임 5종 · 0.75x 느리게 듣기) |
| `#/airport-broadcast` | 📺 인천공항 3D 16:9 실시간 중계화면 (▶ AI 관전 데모) |
| `#/topik` | 🏛️ TOPIK 실전 시험장 3D — 실제 TOPIK I·II 문제은행 15문제(🎧 듣기 5 + 📝 읽기·빈칸 10) · 🐢 0.75x 느리게 듣기 · 2회 틀림 힌트→해설→오답노트 · 예상/모의 급수 · `?mode=battle` 배틀 20초 · `?from=share` |
| `#/topik-broadcast` | 📺 TOPIK 시험장 16:9 실시간 중계화면 (같은 브라우저 0.1초 연동 + ▶ AI 관전 데모) |
| `#/verbs` | 🎬 제자리 동사 액션 챌린지 (10팩 60동사 × 3시제) |
| `#/twentyq` | ❓ 스무고개 챌린지 — 🙋 혼자 도전 + 🤖 1:1 AI 대결 · 88단어 · 25질문 · 한국어/English · 0원 (질문 한도 10/20 토글 · 정답 카드 단어·예문 0.75x/1.0x 듣기 · 📤 공유 `?from=share`) |

---

## ❓ 스무고개 챌린지 (`#/twentyq`) — 혼자 도전 + 1:1 AI 대결 · 0원

- **질문 블록 1탭 (타이핑 0)** — `음식이에요?` · `동물이에요?` · `커요?` · `빨간색이에요?` · `집에 있어요?` · `먹을 수 있어요?` 등 25종 (한국어 존댓말 / English `Is it …? · Can you …? · Does it …?`) → 성우 TTS로 읽어 주고 → **`네! ✅` / `아니요! ❌`** 단서 카드가 단서 보드에 차곡차곡!
- **🙋 혼자 도전하기 (Solo)** — 질문 한도 10개(또는 20개 토글) 안에 `[💡 정답 맞히기!]` → 4지선다 후보 4개(정답 + 단서에 맞는 후보 + 매력적 오답 3개). 틀리면 **기회 -1** (하트 3개).
- **🤖 1:1 AI 대결 (Duel)** — 같은 숨은 단어로 **나 1번 → AI 똑똑이 친구 1번** 번갈아 질문! 모든 네/아니요 단서는 양쪽에 함께 공개, **먼저 정답 맞히는 쪽 승리** · 오답 시 **5초 잠금** (찍기 방지). *(친구와 실시간 1:1/2:2/3:3 배틀룸은 2차 예정 안내 1줄)*
- **정답 카드** — 🎉 축하 폭죽 + 단어·예문 듣기 **`0.75x` / `1.0x`** + `📤 친구에게 공유하기`(`?from=share`) + 🔁 다시 도전
- **데이터 확장** — `js/data/twentyq.js` 의 `RAW_WORDS` 에 한 줄만 추가 (단어 88개 · 분류 6종: 음식·동물·물건·장소·교통수단·자연 · 속성 25종 · 예문 ko/en). 순수 엔진은 `js/core/twentyq-engine.js`.
- **검수** — `node tests/twentyq-audit.mjs` (단어·속성 완전성 · 분류 속성 1개 · 동일 속성 그룹 ≤3 · 4지선다·AI 질문 선택·AI 시뮬레이션)
- **언어** — 한국어 / English 즉시 전환 (그 밖의 언어는 English — EN 화면 한글 누출 0) · 콘솔/404 0 · 모바일 390×844 / 데스크톱 1280×720 가로 넘침 0 · 모든 버튼 48px+

## 🌐 7개국어 · PWA

- **KO · EN · JA · ZH · VI · ID · ES** 전환 버튼 (화면 전체 즉시 전환)
- `<meta name="google" content="notranslate">` + `translate="no"` + `notranslate` 로 **브라우저 자동번역 봉인**
- **PWA**: `manifest.webmanifest` + `sw.js` + 192/512 아이콘 + `📲 앱 설치` 버튼(iOS·Android·PC 3단계 안내 모달)

---

## 🖼️ 사진 출처 (모두 상업적 이용 가능)

화면 오른쪽 아래 **`ⓘ 사진 출처 · 라이선스`** 버튼(클릭 시 팝업)에 전체 목록이 있습니다.

- 사진: Wikimedia Commons의 **CC0 · CC BY · Public Domain** 자료만 사용 (공공누리 제1유형과 같은 자유 이용 조건)
- 프로그램: Three.js r160 (MIT), SheetJS Community Edition (Apache-2.0)
- 3D 공간·아바타·행동 애니메이션·메뉴판·표지판: **자체 제작**

---

## 📁 폴더 구조

```
index.html
manifest.webmanifest · sw.js
css/style.css
assets/               # 실사 사진 텍스처 · PWA 아이콘
js/
  app.js              # 해시 라우터
  core/               # i18n · store(localStorage) · excel · sfx · tts · pwa · ui
  data/               # places · actions(20행동) · quiz(문제은행·스마트 출제) · move-commands(음성 이동·동작 명령) · sources · i18n-dict
  three/              # engine(렌더러·카메라) · cafe(실사 카페 3D) · avatar(TPR 애니메이션 · 자유 이동)
  screens/            # home · create · quizonly(문제 풀이만) · play · admin · common
  vendor/             # three.module.min.js · xlsx.full.min.js
```

## 🛠️ 로컬 실행

```bash
python3 -m http.server 8890
# 브라우저에서 http://127.0.0.1:8890/ 열기
```

---

## 🎬 제자리 동사 액션 챌린지 (`#/verbs`) — 10팩 60동사 × 3시제 = 180표현 · verbs.json v2 확장형

걷기 0! 3D 아바타가 제자리에서 **재사용 모션 템플릿 + 소품 교체**로 동사를 보여 주고, 7살도 바로 따라 하는 4단계 루프입니다.

1. **👀 보고 👂 들어요** — 0.75x 성우가 동사를 말하며 아바타가 동작 + 소품을 보여 줍니다.
2. **👀 보고 👆 골라요** — 아바타가 소리 없이 동작을 다시 보여 주면, 선택한 시제의 한국어 동사 칩 3개 중 하나를 탭합니다.
3. **🧩 눌러서 순서대로 만들어요** — 섞인 음절 블록(예: 먹·어·요 + 방해 2개)을 탭해 빛나는 칸에 순서대로 놓습니다. 시제를 바꾸면 블록도 즉시 `먹었어요` / `먹을 거예요`로 바뀝니다.
4. **🎤 듣고 따라 말해요** — 0.75x 듣고 마이크로 따라 말합니다. 2번 시도 후에는 `[0.75배속 듣고 넘어가기 ✓]`가 열려 막히지 않습니다.

- **⏪🕒⏩ 시제 스위치**: 상단 큰 3버튼 **`지금 (현재)` · `어제 ⏪ (과거)` · `내일 ⏩ (미래)`** — 단어·로마자·보기·음절 블록·따라 말하기가 전부 선택 시제로 자동 전환되고, 과거는 세피아 톤 + `📅 어제` 배지, 미래는 민트/하늘 톤 + `⏩ 내일` 배지가 붙습니다. (60동사 × 3시제 = 180표현)
- **10팩 구성** (각 6동사): 1 아침 루틴 · 2 움직임·외출 · 3 전화·대화 · 4 요리·식사 · 5 쇼핑·계산 · 6 학교·공부 · 7 집안일 · 8 감정·건강 · 9 취미·운동 · 10 교통·약속.
- **🎁 무료 오픈(결제 없음)**: **1팩은 로그인 없이 100% 무료**. 1팩 완료 화면의 **[🔐 구글 1초 로그인으로 내 도장·기록 저장하기]** 카드나 잠긴 2~10팩 클릭 시 뜨는 안내 모달에서 **무료 구글 로그인(가입) 1번**으로 2~10팩 60동사·180표현이 전부 열리고, 진행도·`shadowAttempts`·`verbStats`가 계정(`malmun_verbs_progress/{uid}`)에 귀속·저장됩니다. (`나중에 하기` 보조 링크 있음 · Firebase Auth 팝업이 막히면 리다이렉트로 자동 전환)
- **진행률 저장**: `localStorage` `mm3d_verbs_progress_v1` — `{ unlocked, completed, verbs, tenseVerbs:{present:{},past:{},future:{}} }`. 선택 시제는 `mm3d_verbs_tense_v1`.
- **학습 통계 브리지**: `kcf.shadow_practice.v1` 의 기존 `shadowAttempts/shadowPassed/lastShadowAt` 3필드는 그대로 두고 `verbStats: { totalCompleted, totalVerbs: 60, packsCompleted, byTense: { present:{done,total}, past:{done,total}, future:{done,total} }, updatedAt }` 를 함께 저장합니다. `classroom-bridge.js`의 교실 스탬프 페이로드에도 `verbStats`가 포함됩니다. (`korean-click-flow` 저장소는 수정하지 않음)
- **동사·팩 추가는 JSON 한 줄** — `js/data/verbs.json`(schemaVersion 2)에 객체 하나를 추가하면 코드 수정 없이 동작합니다. `_docs`에 스키마·템플릿·소품 목록을 정리했고, 새 시제 3형태마다 `syllables`·`breaks`·`blockDistractors`·`roman`을 가집니다.
  - **모션 템플릿 57종**(기존 16 + 신규 41): `HOLD_TO_MOUTH` · `SLEEP_REST` · `RUN_IN_PLACE` · `WALK_IN_PLACE` · `SIT_DOWN` · `STAND_WAVE` · `CALL_PHONE` · `ANSWER_PHONE` · `STUDY_READ` · `HAPPY_LAUGH` · `SPLASH_WASH` · `DRESS_UP` · `PAY_BUY` · `WAVE_HELLO` · `TALK_SPEAK` · `TALK_ASK` + `COOK_STIR` · `CHOP_CUT` · `PAN_FLIP` · `BOIL_POT` · `ORDER_CALL` · `POINT_PICK` · `TRY_ON` · `TRY_SHOE` · `SELL_GIVE` · `SWAP_GIVE` · `PACK_BAG` · `STUDY_DESK` · `WRITE_BOARD` · `RAISE_ANSWER` · `MEMORIZE_TAP` · `PRESENT_TALK` · `LEARN_NOD` · `SWEEP_BROOM` · `WIPE_CLOTH` · `WASH_DISH` · `HANG_LAUNDRY` · `THROW_TRASH` · `TIDY_BOX` · `CRY_SOB` · `ANGRY_STOMP` · `HURT_HOLD` · `REST_FAN` · `TAKE_MED` · `COUGH_COVER` · `SING_MIC` · `DANCE_GROOVE` · `TAKE_PHOTO` · `DRAW_BRUSH` · `SWIM_STROKE` · `PLAY_BALL` · `BOARD_RIDE` · `STEP_DOWN` · `WAIT_PATIENT` · `HURRY_RUN` · `ARRIVE_PHEW` · `DEPART_SIGNAL`
  - **자동 감사 테스트**: `node tests/verbs-audit.mjs` (10팩 60동사 · 180표현 · 중복 0 · 불규칙 활용 전수 · 로마자 · EN 한글 누출 0 · 결제 문구 0 · 모션/소품 존재 검사)
  - 구현 파일: `js/screens/verbs.js`(화면·시제·진행률·무료 로그인 게이트), `js/three/avatar.js`(`TPL_ANIMS`/`TPL_META`/`playTemplate`), `js/core/auth.js`(playon-academy Google 로그인), `js/core/verb-account.js`(Firestore REST 저장), `js/core/classroom-bridge.js`(verbStats 브리지), `css/style.css`의 `vb-*`(동사 UI) · `verb-entry`(홈 카드).

---

## 🎙️ 한영 입트임 · 말하기 훈련 (`#/speak`) — 무료 AI 대화 + 말로 바로 교정 + 말하기 성장 이력

말문 월드 홈의 **`🎙️ 한영 입트임 · 말하기 훈련` NEW 카드**로 들어가는 한국어·영어 말하기 훈련 화면입니다. 운전·산책용 단독 앱 [한영 입트임 (KO·EN Speak)](https://henry88587113-tech.github.io/drive-tikitaka/?from=malmun3d)의 대화 엔진을 말문 월드 안에 그대로 탑재했습니다. (₩0 · 기존 화면·게임 무변경 · 방 만들기 장소 목록에서는 `createHidden` 제외)

- **무료 AI 대화 + 말로 바로 교정**: `younggo-voice-api /api/tutor` (free 트랙 · canonical) — 프롬프트에 *"비난 없이 한 번만 바른 표현으로 교정 + 짧은 1문장 질문 (1~2문장 이내)"* 포함. 응답의 `correction.corrected`(자연스러운 표현)를 교정 카드와 복습 노트에 적립합니다.
- **음성**: 성우 TTS `younggo-voice-api/api/tts` (`neural-tts.js` · ko-KR SunHi / en-US Jenny) → 실패 시 브라우저 `speechSynthesis` 폴백. 마이크는 `SpeechRecognition`(ko-KR/en-US), 안 되면 직접 입력·시작 칩으로 그대로 진행됩니다.
- **연습 언어**: 기본 `🇰🇷 한국어` (비한국어 기기/언어는 자동 `English`), 원탭 `🇰🇷 한국어 / 🇺🇸 English` 전환 (`localStorage` `mm3d_speak_lang_v1`). English UI 한글 누출 0.
- **초보자 기본 속도 0.8x**: 원탭 `0.75x · 0.8x · 1.0x` (`localStorage` `mm3d_speak_rate_v1` · 기본 0.8x).
- **📈 말하기 성장 이력 카드**: `localStorage` `mm3d_speak_history_v1` — **누적 대화 횟수 · 내가 말한 문장 수 · 오늘 말한 수 · 연속 말하기 일수(스트릭)** + **AI가 고쳐 준 표현 복습 노트(최근 20건: 내가 한 말 → 자연스러운 표현 + `🔊 0.75x 다시 듣기`)**. 로그인 없이 기기 저장(개인정보 0).
- **classroom-bridge 연결**: 매 턴 `kcf.shadow_practice.v1.speakStats = { conversations, sentences, streak, lastSpeakAt }` 를 기존 필드(`shadowAttempts/shadowPassed/lastShadowAt/verbStats`) 보존한 채 병합하고, 교실 스탬프에도 `speakStats`를 함께 넘깁니다.
- **바로가기**: 상단·하단 `📚 내 공부 이력 (말문클릭)` → `https://henry88587113-tech.github.io/korean-click-flow/#/my-learning` · `📤 친구에게 공유하기` (`?from=share#/speak`, 공유 배너) · `🚗 운전·산책할 땐 단독 앱 →` ([drive-tikitaka](https://henry88587113-tech.github.io/drive-tikitaka/?from=malmun3d)).
- **자동 감사**: `node tests/speak-audit.mjs` (이력 계산 141건 — 스트릭·오늘 말한 수·노트 20건·프롬프트·응답 파서·i18n 7개국어·EN 한글 누출 0)
- 구현 파일: `js/screens/speak.js`, `js/core/speak-core.js`, `js/core/classroom-bridge.js`(speakStats), `js/data/places.js`, `js/data/i18n-dict.js`, `assets/speak-hero.svg`, `css/style.css`의 `sk-*`, `sw.js` (`malmun3d-v26-2026-12-22-speak1`).

## 🔁 "🔥 오늘의 3분 완료!" → 이어하기 3버튼 학습 루프 (`?v=20261222-loop1` · SW `malmun3d-v31-2026-12-22-loop1`)

완료 화면을 **막다른 축하**에서 **계속 이어지는 듀오링고식 학습 루프**로 바꿨습니다 (쌍둥이 `younggo-3d-escape`와 같은 구조).

- **① 메인 CTA `▶ [현재 구역] X개 더 채우기`** — 동네 지도 순서(카페 → 편의점 → 병원 → 지하철)에서 **첫 번째로 아직 덜 채운 구역**의 남은 동사 수 X를 실시간 표시 (`예: ▶ ☕ 카페 5개 더 채우기`). 누르면 그 구역의 **아직 안 한 동사를 바로 이어서 연습**(가상 구역 팩 · `zone_cafe`). 구역을 다 채우면 자동으로 다음 구역으로 넘어가고, 60/60 이면 `▶ 오늘 3분 더 하기`.
  - 비로그인(1팩 6개만 열림)은 지금 열 수 있는 동사만 먼저 시작 + `🔓 무료 로그인 1번으로 나머지 N개도 이어서 채워요` 안내, 열 수 있는 동사가 없으면 무료 구글 로그인 모달로 연결.
  - 구역 세션을 마치면 `🎉 ☕ 카페 동사 완료!` 화면에서 같은 3버튼 루프가 다시 이어집니다.
- **② `🧩 방금 배운 동사로 문장 만들기 →`** — `korean-click-flow/#/sentence-guide?verbs=<오늘 동사 id>&from=malmun3d` 새 탭 (말문클릭 문장 연결 웹진 · 쿼리 파라미터를 아직 읽지 않아도 기본 문장 가이드로 gracefully 열림). 바로 아래 **실전 빠른 링크** `🍽️ 식당 3D 실전 →`(`#/restaurant`) · `💇 미용실 3D 실전 →`(`#/salon`).
- **③ `🗣️ 오늘 5동사로 AI랑 1분 대화 →`** — `#/speak?verbs=<오늘 동사 id>&from=daily`. `#/speak`가 오늘의 한국어 동사를 받아 **AI가 먼저 그 동사 1~2개로 첫 질문**(예: *"방금 '먹다' 배우셨죠! 오늘 뭐 먹었어요?"*)을 건넵니다 — 무료 `/api/tutor`(free) → 실패/7초 초과 시 `js/data/loop-starters.js`의 **60동사 로컬 첫 질문 폴백**. 오늘 배운 동사 배너(칩 탭 → 발음 듣기) · 이어지는 대화에서도 그 동사들을 자연스럽게 활용하도록 지시.
- **완료 동사 칩 인터랙션**: 칩을 탭하면 성우 TTS(0.8x)로 발음 재생 + 아래에 `이모지 · 단어 · 로마자 · 뜻` 힌트 표시 (48px+ 버튼 · 발음 아이콘 🔊).
- **미니맵 라벨 줄바꿈 수리**: `.vb-map-name`에 `word-break: keep-all; text-wrap: balance` + 최소 높이로 390px 모바일에서 4개 구역 라벨(긴 베트남어 포함)이 고르게 정렬.
- **7개국어**(KO·EN·JA·ZH·VI·ID·ES) — EN 화면 루프 UI 한글 누출 0 · 공유/팩 목록은 아래 보조 버튼으로 분리(계층 명확).
- **자동 감사**: `node tests/loop-audit.mjs` — 현재 구역/continueInfo · 60동사 로컬 스타터 · 오프닝 프롬프트 · i18n 7개국어 · 배선/버전 검사. (기존 `habit-audit`·`speak-audit`·`verbs-audit` 등 전부 통과)
- **QA**: `/workspace/.qa-mm-loop/qa.py` (모바일 390×844 · 데스크톱 1280×720 · KO/EN · tutor 차단 폴백 · 클릭 이동) — 라이브 결과 `downloads/qa-mm-loop/`.
- 구현 파일: `js/core/verbs-habit.js`(currentZone · zoneRemainingIds · continueInfo), `js/data/loop-starters.js`, `js/core/speak-core.js`(parseLoopVerbIds · buildLoopPrompt · buildLoopOpeningAsk), `js/screens/verbs.js`(renderLoopDone · startZoneMission · doneVerbsHtml), `js/screens/speak.js`(오프닝 · 배너), `js/data/i18n-dict.js`, `css/style.css`, `sw.js`.

---

## 🏛️ TOPIK 실전 시험장 3D (`#/topik` · `#/topik-broadcast`) — 2026-12-22

실제 **TOPIK I·II 문제은행**(`/workspace/korean-click-flow/src/data/koreanTopikQuestions.js`의 71문항 중 30문항 = 트랙당 15문항)을 그대로 가져와 3D 시험장 3구역에서 풀고 **예상/모의 급수**를 받는 실전 모의고사.

- **데이터** — `js/data/topik.js`: TOPIK I 15문항(듣기 5 = `t1_v01·03·06·07·09` + 읽기·빈칸 10) · TOPIK II 15문항(듣기 5 = `t2_v01·02·08·b03·b07` + 읽기·빈칸 10). 각 문항은 원문 `srcId` 보존(문제·지문·보기·정답·토큰·해설 원문 일치) + 7개국어 `prompt/audioTr/questionTr/passageTr/options[].tr/hint/why/answerTr` 번역 추가(EN 필드 한글 0). 듣기 문항은 `audio`(한국어 지문) TTS 재생.
- **3구역·5체크포인트** — A 입구·수험표 데스크(🎫 TOPIK I / TOPIK II 선택 → 입장 게이트 1 열림) → B 듣기 구역 단상(🎧 5문항 · 자동 TTS 0.75x + `🐢 0.75x 느리게 듣기` / `🔊 1.0x 보통` · 5문항 후 읽기 게이트 2 열림) → C 읽기·빈칸 구역(📝 읽기 데스크 1 = 6~10번 · 읽기 데스크 2 = 11~15번) → 합격증 발급 데스크(🎓 결과). `AVOID_CELLS`로 BFS 길찾기가 소품(수험표 데스크·단상·시험 책상·합격증 데스크) 칸을 피해 벽·책상 관통 0.
- **점수·2회 틀림 규칙** — 첫 정답 100 · 1회 틀림 뒤 정답 60(힌트 표시) · 2회 틀림 정답·해설 공개 후 `따라 누르기` 20(+말문클릭 웹진 복습 링크 + TOPIK 실전 게임 링크 + 오답노트 `mm3d_topik_wrongbook_v1` 저장) · 시간 초과 0. 만점 1500. 연습 모드 20초 경과 시 소프트 힌트.
- **예상/모의 급수** — `estimateGrade(track, score)`: TOPIK I(≥80% 2급 · ≥50% 1급 · 그 아래 `1급 미만`), TOPIK II(≥90% 6급 · ≥80% 5급 · ≥65% 4급 · ≥50% 3급 · 그 아래 `3급 미만`). 결과는 항상 **"예상/모의 급수 · Mock estimate"**로만 표기하고 "공식 TOPIK 성적이나 자격증이 아닙니다" 안내.
- **완료 화면** — 인증서 카드(모의 급수·정답률·시간·점수·맞힌 수·`🚶 자동 안내 완주` 배지·오답 목록) + `[📤 친구에게 공유하기]`(`?from=share#/topik`) · `[📝 틀린 문제 복습]`(오답노트 모달 · 웹진/TOPIK 게임 링크 · 비우기) · `[🏛️ 다시 도전하기]` · `[🗣️ AI 1분 대화]`(`#/speak`) · `[📺 실시간 중계 보기]`(`#/topik-broadcast`).
- **모드** — 연습(기본 · `[🚶 자동 이동]` 다음 장소까지 자동 · 문제는 직접 · `[자동 안내 완주]` 배지). 배틀 `#/topik?mode=battle`(`?tournament=1` 포함): 자동 이동 버튼 숨김·`setAuto` 차단 · 문제당 20초 타이머 · 시간 초과 시 0점 공개 후 다음 문제. 3D는 밝은 시험장(크림·하늘빛·민트 체크 타일 · 화이트보드·벽시계·스피커 단상·ON AIR 램프·시험 책상 6개·읽기 데스크 2개·합격증 데스크).
- **16:9 중계** (`#/topik-broadcast`) — `BroadcastChannel`(malmun_topik_live_v1) + `localStorage`(mm3d_topik_live_v1) 0.1초 연동. 좌측 탑다운 맵(`js/core/topik-map.js`) · 우측 QUESTION n/15·유형·점수·시간·예상/모의 급수·진행률·힌트/오답/오답노트·실시간 이벤트 · 완주 배너. **`▶ AI 관전 데모`**: TOPIK II가 수험표 → 듣기 5(문제 5에서 1회 힌트) → 읽기 10 → 합격증을 걸어서 통과(1460점 · 예상/모의 6급 · 약 28초). 데모 중에는 실제 플레이 스냅샷을 백그라운드에만 보관하고, 데모 완주 후 실제 플레이가 들어오면 자동 전환.
- **파일** — `js/data/topik.js` · `js/core/topik-live.js` · `js/core/topik-map.js` · `js/three/topik.js` · `js/screens/topik.js` · `js/screens/topik-broadcast.js` · `assets/topik-hero.svg` · `css/style.css`(`.tp-*`, `.sb-grade`) · `js/app.js` · `js/data/places.js` · `js/data/i18n-dict.js` · `sw.js`(v32 `20261222-topik15`).
- **자동 감사** — `node tests/topik-audit.mjs` (1390 checks: 30문항 구조 · 실제 문제은행 원문 대조 · 정답 1개 · 7개국어·EN 한글 0·EN 로마자 힌트 · 경로·게이트 · 급수 경계값 · 오답노트 · 라우트/홈 카드/SW 배선).
- **QA** — `/workspace/.qa-topik15/` (`solo_qa.py` 모바일 KO 67 · `desktop_ko_qa.py` 데스크톱 KO 14 · `en_qa.py` EN 32 · `battle_qa.py` 배틀+홈 카드 24 · `broadcast_qa.py` 중계 32 · `clip_record.py` 실제 플레이 12초 클립) → 결과·스크린샷·클립 `downloads/qa-topik-3d/`.

---

## 🧩 한국어 문장 나열 (`#/scramble` · Lv 1~5+ · 🎤 2회 반복 따라 읽기) — 2026-12-22 `20261222-scramble1`

쌍둥이 `younggo-3d-escape/#/scramble`(영어 문장 나열)의 한국어 버전. 홈 **`🧩 한국어 문장 나열` LIVE + NEW 카드**로 들어가 큰 블록을 순서대로 톡톡 누르면 한국어 문장이 완성되고, 맞히면 **2회 반복 따라 읽기**까지 이어지는 문장 조립 게임입니다. (0원 · 질문·타이핑 0 · 7개국어)

- **데이터** — `js/data/sentence-scramble.json` (schemaVersion 1 · 무한 확장형 · `_docs`에 새 문장·레벨 추가법):
  - **5레벨 × 6문장 = 30문장** — Lv 1 🌱 기초(3블록) → Lv 2 🌿 기본 문장(4블록) → Lv 3 📍 장소·시간 `에/에서` → Lv 4 🎩 높임말·과거/미래 `-아요/-어요 · -았/었 · -(으)ㄹ 거예요` → Lv 5 🚀 실전 확장(5블록 · 연결 어미 `-고 / -아서·어서 / -면`). Lv 6~10은 JSON에 문장을 추가하면 레벨 카드가 자동 생성됩니다.
  - 문장마다 **7개국어 뜻(`tr`)·7개국어 힌트(`hint`)·로마자 발음(`roman`)·조사·어미 배지(`badges`: 은/는·이/가·을/를·에·에서·와/과·높임말·-았/었·-(으)ㄹ 거예요·-고·-아서/어서·-면)·방해 블록(`distractors`)·`verbIds`·웹진 key(`wz: sentence-guide`)**.
  - 한국어 화면의 뜻 프롬프트는 정답 누출을 막기 위해 영어 뜻(`tr[1]`)을, 나머지 언어 화면은 자기 언어 뜻을 보여 줍니다. (`js/core/scramble-core.js` `scrambleMeaning`)
- **핵심 플레이** — 위/옆에 **밝은 Chibi 3D 아바타 무대**(`js/three/avatar.js` · 얼굴 가림 0, 390px 모바일에서 배너는 무대 밖 위) + 큰 블록 빈칸을 톡톡 탭 조립(드래그·타이핑 0 · 48px+).
  - **🔊 듣기 / 🐢 0.75x 천천히 듣기** — 말문클릭 성우 TTS(`younggo-voice-api/api/tts` ko-KR-SunHiNeural · 0원), 실패 시 `speechSynthesis` 폴백.
  - **2회 틀림 규칙** — 1회 틀림 → 힌트 1줄 + 로마자 발음 + 첫 블록 반짝 + 아바타 oops · 2회 틀림 → 정답 공개 + 0.75x 듣기 + `[👉 따라 누르고 다음으로]` + 오답 복습 자동 저장(`mm3d_scramble_progress_v1`).
  - **🎤 2회 반복 따라 읽기** — 조립 성공(또는 정답 따라 누르기 통과) 직후 큰 문장 + `🔊 듣기 / 🐢 0.75x` + `[🎤 따라 읽기]` 2회. 진행 점 `○ ○ → ● ○ → ● ●`, 1회차 성공 → 아바타 happy `"잘했어요! 한 번 더 읽어 보세요! (1 / 2)"`, 2회차 성공 → 폴짝+폭죽 `"🎉 2번 완주! 정말 잘했어요!"` → 0.8초 뒤(또는 `[다음 문장 →]`) 자동 전환. 틀리면 `speechDiff` 색깔 교정 카드 + `"조금만 더! 다시 읽어 보세요!"` · 2회 실패/마이크 미지원 → `[🐢 0.75x 듣고 넘어가기]` 폴백 · 하단 `[이번엔 건너뛰기 →]`. Web Speech `ko-KR` 관대 매칭(받침·띄어쓰기 여유).
  - 문장마다 **🧩 말문클릭 문장 연결 웹진 링크** `korean-click-flow/#/sentence-guide?verbs=<문장 verbIds>&from=malmun3d` (힌트·읽기 카드·완료 화면).
- **🔁 오늘의 3분 완료 → 이어하기** — `#/scramble?verbs=eat,drink,…` (영고 쌍둥이 이름 `?focus=`도 허용). `#/verbs` 완료 화면 **2번 버튼 `🧩 방금 배운 동사로 문장 만들기 →`** 가 앱 안 `#/scramble?verbs=…&from=daily` 로 이동 → 오늘 배운 동사가 들어간 문장만 🎯 배너로 먼저 출제. 모르는 동사뿐이면 조용히 전체 레벨로 폴백 + 안내 토스트. 외부 `말문클릭 문장 연결 웹진` 링크는 루프 안 `vb-loop-guide`로 유지.
- **완료 화면** — 점수·정확도·첫 시도 정답/힌트 통과/정답 확인 칩 · 다시 볼 문장 · `[📤 친구에게 공유하기]`(`?from=share#/scramble`) · `[▶ Lv N 도전하기]` · `📚 내 공부 이력` · `🧩 말문클릭 문장 연결 웹진`.
- **7개국어** — `sc.*` 69키 + `place.scramble*` 7개국어 · EN 화면 UI 한글 누출 0(한국어 블록·배지·힌트 속 예문은 `.sc-ko` 학습 콘텐츠로만 표시) · 결제·유료 문구 0.
- **파일** — `js/data/sentence-scramble.json` · `js/core/scramble-core.js` · `js/screens/scramble.js` · `assets/scramble-hero.svg` · `css/style.css`(`.sc-*`) · `js/app.js`(라우트) · `js/data/places.js`(홈 LIVE+NEW 카드) · `js/screens/home.js` · `js/screens/verbs.js`(2번 버튼) · `js/data/i18n-dict.js` · `js/three/avatar.js`(비니 머리카락 비침 0) · `sw.js` (`malmun3d-v33-2026-12-22-scramble1`).
- **자동 감사** — `node tests/scramble-audit.mjs` (150 PASS: 30문장 구조·블록 규칙·방해 블록·7개국어·로마자·배지 · ?verbs= 랭킹 · 발화 매칭 · 진행도 · i18n EN 누출 0 · 화면 배선 · 홈 카드 · SW v33).
- **QA** — `/workspace/qa-malmun-scramble.mjs` + `downloads/qa-mm-scramble/` (모바일 390×844 · 데스크톱 1280×720 · KO/EN · ?verbs= 포커스 · no-mic 폴백 · 홈 카드 · verbs 완료 2번 버튼 클릭 이동 · 12초 실제 플레이 클립 · LIVE 검증).

---

## ✈️ 인천공항 3D 탈출 (`#/airport` · `#/airport-broadcast`) — 2026-12-23 `20261223-airport15` · SW `malmun3d-v35-2026-12-23-airport15`

- **5개 구역 × 3문제 = 15문제**: 🧳 체크인·수하물 위탁 → 🛂 보안 검색대 → 🛍️ 출국심사·면세점 → 🛫 탑승구·게이트 안내 → 🛬 기내·입국/수하물 찾기 (게이트 5개를 차례로 열면 도착 출구 `EXIT` 탈출)
- **미니게임 5종이 구역마다 골고루**: 객관식 뜻 고르기 · 빈칸 채우기 · 문장 나열 · 듣기(🐢 0.75x 천천히) · 타이핑(글자 칩) · 2회 틀림 → 힌트 → 정답 공개·따라 누르기·복습 목록 · 20초 소프트 힌트
- **3D 공항 소품**: 체크인 카운터 3 · 움직이는 수하물 컨베이어 · 셀프 체크인 키오스크 · 출발/도착 FIDS 전광판 · 금속 탐지 아치 · X-ray 검색기 · 보안 트레이 선반 · 출국심사 부스 2 · 여권 도장 · 면세 진열 선반·향수 진열대 · GATE 15 탑승구 카운터 · 공항 대기 좌석 · 활주로 창가 벽화 · 기내 객실 단면(타원 창·머리 위 선반·좌석) · 움직이는 수하물 찾는 컨베이어 벨트
- **초1·70대 쉬운 모드**: 빛나는 미션 버튼(`sal-btn-glow`) + 바닥 실시간 화살표 + 게이트 앞 황금 링 비콘 · 🚶 자동 이동(문제는 직접) · 배틀 모드(`?mode=battle`)는 자동 이동 숨김·차단
- **7개국어**(KO·EN·JA·ZH·VI·ID·ES · EN UI 한글 누출 0) · 완료 **수료 인증서** + **와디즈 #436288 배너** + `#/speak` AI 1분 대화 · 다음 미션 `#/topik`
- **16:9 실시간 중계** `#/airport-broadcast`: 같은 브라우저 0.1초 연동(BroadcastChannel+localStorage) · ▶ AI 관전 데모(15문제 1460점)
- 감사: `node tests/airport-audit.mjs` · SW v35 `20261223-airport15`
