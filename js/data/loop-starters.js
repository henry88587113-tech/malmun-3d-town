// 말문 월드 — 🔁 오늘의 3분 완료 → 🗣️ AI 1분 대화 첫 인사(로컬 폴백)
// · 무료 /api/tutor(AI) 가 바쁘거나 오프라인일 때도, 방금 배운 동사 1개로 자연스러운 첫 질문을 바로 띄웁니다.
// · 60동사 각각의 기본형(dict) + 첫 질문(prompt, 한국어 구어체) — 초1도 바로 답할 수 있는 짧은 질문.
// · AI 가 먼저 말을 거는 멘트: "방금 '먹다' 배우셨죠! 오늘 뭐 드셨어요?" (예시와 같은 결)
export const LOOP_STARTERS = {
  // 1 아침 루틴
  wake_up: { dict: '일어나다', prompt: "방금 '일어나다' 배우셨죠! 보통 몇 시에 일어나요?" },
  wash_up: { dict: '씻다', prompt: "방금 '씻다' 배우셨죠! 오늘 아침에 씻고 뭐 했어요?" },
  brush_teeth: { dict: '이를 닦다', prompt: "방금 '이를 닦다' 배우셨죠! 하루에 몇 번 이를 닦아요?" },
  eat: { dict: '먹다', prompt: "방금 '먹다' 배우셨죠! 오늘 뭐 먹었어요?" },
  drink: { dict: '마시다', prompt: "방금 '마시다' 배우셨죠! 오늘 뭐 마셨어요?" },
  put_on: { dict: '입다', prompt: "방금 '입다' 배우셨죠! 오늘 뭐 입었어요?" },
  // 2 움직임·외출
  run: { dict: '뛰다', prompt: "방금 '뛰다' 배우셨죠! 언제 뛰어요?" },
  walk: { dict: '걷다', prompt: "방금 '걷다' 배우셨죠! 오늘 얼마나 걸었어요?" },
  sit: { dict: '앉다', prompt: "방금 '앉다' 배우셨죠! 지금 어디에 앉아 있어요?" },
  sleep: { dict: '자다', prompt: "방금 '자다' 배우셨죠! 어제 몇 시에 잤어요?" },
  buy: { dict: '사다', prompt: "방금 '사다' 배우셨죠! 오늘 뭐 샀어요?" },
  meet: { dict: '만나다', prompt: "방금 '만나다' 배우셨죠! 오늘 누구를 만나요?" },
  // 3 전화·대화
  call: { dict: '전화 걸다', prompt: "방금 '전화 걸다' 배우셨죠! 오늘 누구에게 전화했어요?" },
  answer: { dict: '전화 받다', prompt: "방금 '전화 받다' 배우셨죠! 전화가 오면 바로 받아요?" },
  speak: { dict: '말하다', prompt: "방금 '말하다' 배우셨죠! 친구에게 제일 많이 하는 말은 뭐예요?" },
  ask: { dict: '물어보다', prompt: "방금 '물어보다' 배우셨죠! 오늘 누구에게 뭐라고 물어봤어요?" },
  read: { dict: '읽다', prompt: "방금 '읽다' 배우셨죠! 요즘 뭐를 읽어요?" },
  laugh: { dict: '웃다', prompt: "방금 '웃다' 배우셨죠! 오늘 뭐가 제일 웃겼어요?" },
  // 4 요리·식사
  cook: { dict: '요리하다', prompt: "방금 '요리하다' 배우셨죠! 오늘 뭐 요리했어요?" },
  cut: { dict: '자르다', prompt: "방금 '자르다' 배우셨죠! 요리할 때 뭐를 잘라요?" },
  stir_fry: { dict: '볶다', prompt: "방금 '볶다' 배우셨죠! 제일 좋아하는 볶음 요리는 뭐예요?" },
  boil: { dict: '끓이다', prompt: "방금 '끓이다' 배우셨죠! 오늘 뭐를 끓였어요?" },
  order: { dict: '주문하다', prompt: "방금 '주문하다' 배우셨죠! 카페에서 보통 뭐라고 주문해요?" },
  pay_bill: { dict: '계산하다', prompt: "방금 '계산하다' 배우셨죠! 보통 카드로 계산해요, 현금으로 계산해요?" },
  // 5 쇼핑·계산
  choose: { dict: '고르다', prompt: "방금 '고르다' 배우셨죠! 오늘 뭐를 골랐어요?" },
  try_clothes: { dict: '입어 보다', prompt: "방금 '입어 보다' 배우셨죠! 옷을 살 때 꼭 입어 봐요?" },
  try_shoes: { dict: '신어 보다', prompt: "방금 '신어 보다' 배우셨죠! 신발을 살 때 몇 개나 신어 봐요?" },
  sell: { dict: '팔다', prompt: "방금 '팔다' 배우셨죠! 내 물건을 한 번 팔아 본 적 있어요?" },
  exchange: { dict: '교환하다', prompt: "방금 '교환하다' 배우셨죠! 물건을 교환해 본 적 있어요?" },
  wrap: { dict: '포장하다', prompt: "방금 '포장하다' 배우셨죠! 선물을 포장해서 줘요?" },
  // 6 학교·공부
  study: { dict: '공부하다', prompt: "방금 '공부하다' 배우셨죠! 오늘 몇 시간 공부했어요?" },
  write: { dict: '쓰다', prompt: "방금 '쓰다' 배우셨죠! 오늘 뭐를 썼어요?" },
  reply: { dict: '대답하다', prompt: "방금 '대답하다' 배우셨죠! 질문을 받으면 바로 대답해요?" },
  memorize: { dict: '외우다', prompt: "방금 '외우다' 배우셨죠! 오늘 뭐를 외웠어요?" },
  present: { dict: '발표하다', prompt: "방금 '발표하다' 배우셨죠! 누구 앞에서 발표해 봤어요?" },
  learn: { dict: '배우다', prompt: "방금 '배우다' 동사를 배웠죠! 요즘 뭐를 배우고 있어요?" },
  // 7 집안일
  clean: { dict: '청소하다', prompt: "방금 '청소하다' 배우셨죠! 오늘 방 청소했어요?" },
  wipe: { dict: '닦다', prompt: "방금 '닦다' 배우셨죠! 오늘 뭐를 닦았어요?" },
  dishes: { dict: '설거지하다', prompt: "방금 '설거지하다' 배우셨죠! 집에서 누가 설거지해요?" },
  laundry: { dict: '빨래하다', prompt: "방금 '빨래하다' 배우셨죠! 빨래는 보통 언제 해요?" },
  throw_away: { dict: '버리다', prompt: "방금 '버리다' 배우셨죠! 오늘 뭐를 버렸어요?" },
  tidy: { dict: '정리하다', prompt: "방금 '정리하다' 배우셨죠! 오늘 뭐를 정리했어요?" },
  // 8 감정·건강
  cry: { dict: '울다', prompt: "방금 '울다' 배우셨죠! 최근에 뭐 보면서 울었어요?" },
  angry: { dict: '화나다', prompt: "방금 '화나다' 배우셨죠! 보통 언제 화나요?" },
  sick: { dict: '아프다', prompt: "방금 '아프다' 배우셨죠! 오늘 몸은 어때요? 아픈 곳은 없어요?" },
  rest: { dict: '쉬다', prompt: "방금 '쉬다' 배우셨죠! 쉴 때 뭐 하면서 쉬어요?" },
  take_medicine: { dict: '약을 먹다', prompt: "방금 '약을 먹다' 배우셨죠! 아플 때 약을 바로 먹는 편이에요?" },
  cough: { dict: '기침하다', prompt: "방금 '기침하다' 배우셨죠! 감기에 걸리면 기침이 나요?" },
  // 9 취미·운동
  sing: { dict: '노래하다', prompt: "방금 '노래하다' 배우셨죠! 노래방에서 제일 좋아하는 노래는 뭐예요?" },
  dance: { dict: '춤추다', prompt: "방금 '춤추다' 배우셨죠! 춤추는 거 좋아해요?" },
  take_photo: { dict: '사진을 찍다', prompt: "방금 '사진을 찍다' 배우셨죠! 오늘 사진 찍었어요?" },
  draw: { dict: '그리다', prompt: "방금 '그리다' 배우셨죠! 오늘 뭐를 그렸어요?" },
  swim: { dict: '수영하다', prompt: "방금 '수영하다' 배우셨죠! 수영할 줄 알아요?" },
  play: { dict: '놀다', prompt: "방금 '놀다' 배우셨죠! 주말에 어디 가서 놀아요?" },
  // 10 교통·약속
  ride: { dict: '타다', prompt: "방금 '타다' 배우셨죠! 오늘 뭐 타고 왔어요?" },
  get_off: { dict: '내리다', prompt: "방금 '내리다' 배우셨죠! 보통 어느 역에서 내려요?" },
  wait: { dict: '기다리다', prompt: "방금 '기다리다' 배우셨죠! 오늘 누구를 기다렸어요?" },
  late: { dict: '늦다', prompt: "방금 '늦다' 배우셨죠! 오늘 늦게 왔어요?" },
  arrive: { dict: '도착하다', prompt: "방금 '도착하다' 배우셨죠! 오늘 몇 시에 도착했어요?" },
  depart: { dict: '출발하다', prompt: "방금 '출발하다' 배우셨죠! 보통 몇 시에 출발해요?" },
};

/** 동사 id 목록 → 기본형(dict) 목록 (AI 지시문에 넣을 용도) */
export function loopDictForms(verbs) {
  return (verbs || [])
    .map((v) => (v && LOOP_STARTERS[v.id] ? LOOP_STARTERS[v.id].dict : (v && v.ko) || ''))
    .filter(Boolean);
}

/**
 * AI(/api/tutor) 응답이 없을 때 쓰는 로컬 첫 질문 — 방금 배운 첫 동사로 자연스럽게 말을 겁니다.
 *  · lang 'ko' : "방금 '먹다' 배우셨죠! 오늘 뭐 먹었어요?"
 *  · 그 밖의 언어 : 연습 언어(영어 등)로 짧은 안내 문장
 */
export function loopOpeningLocal(verbs, { lang = 'ko' } = {}) {
  const list = (verbs || []).filter(Boolean);
  const v = list[0];
  if (!v) return '';
  const st = LOOP_STARTERS[v.id];
  if (lang !== 'ko') {
    const mean = (v.mean && (v.mean[lang] || v.mean.en)) || '';
    const dict = st ? st.dict : (v.ko || '');
    return `You just learned ‘${dict}’ (${mean})! Tell me one short sentence with it.`;
  }
  if (st && st.prompt) return st.prompt;
  const m = (v.mean && v.mean.ko) || '';
  return `방금 '${v.ko}' 배우셨죠! 오늘 ${m ? m + ' ' : ''}이야기해 볼까요?`;
}
