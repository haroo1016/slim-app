
import { CoachPersonality } from './types';

export type Language = 'ko' | 'en';

export const TRANSLATIONS = {
  ko: {
    tabs: { weight: "체중", diet: "식단", exercise: "운동", todo: "할일", ai: "코치" },
    weight: { title: "체중 기록", placeholder: "00.0", complete: "입력 완료", goal: "목표", diff_over: "+", diff_under: "", stats: "통계" },
    diet: { 
      title: "식단 기록", 
      writing: "기록 작성", 
      editing: "기록 수정", 
      photo: "사진 추가 (최대 1장)", 
      morning: "아침", 
      lunch: "점심", 
      dinner: "저녁", 
      snack: "간식", 
      placeholder: "오늘 어떤 음식을 드셨나요?", 
      save: "기록 저장하기", 
      delete: "삭제하기", 
      edit: "수정하기", 
      update: "수정 완료",
      ai_btn: "AI 식단 분석 & 팩폭",
      ai_analyzing: "코치님이 분석 중...",
      ai_error: "분석 실패! 다시 시도해봐.",
      ai_tip: "사진을 기준으로 AI 코치님의 조언을 받을 수 있어요.",
      reward_msg: "어멋, 오늘도 식단기록하는 당신 멋져요! ✨",
      reward_sub: "당신을 위해 준비한 특별한 다이어트 꿀템"
    },
    exercise: { 
      title: "운동 기록", 
      select: "운동 선택", 
      how_long: "얼마나 하셨나요?", 
      unit_min: "분", 
      unit_km: "km", 
      save: "운동 완료", 
      burned: "소모", 
      total_today: "오늘 총 소모",
      empty: "기록이 없습니다."
    },
    todo: { 
      title: "오늘 할 일", 
      time: "시간", 
      hour: "시", 
      min: "분", 
      placeholder: "할 일을 입력하세요...", 
      recommended: "추천 목록", 
      set_time: "시간 설정", 
      confirm: "설정 완료", 
      am: "오전", 
      pm: "오후"
    },
    coach: { 
      name: "터프 코치님", 
      status: "ON", 
      personalities: {
        tough: { name: "터프", desc: "매운맛 츤데레" },
        angel: { name: "앤젤", desc: "따뜻한 힐링" },
        analytic: { name: "팩폭", desc: "차갑고 냉정한 진실" }
      },
      welcome: {
        tough: [
          "기록 안 하고 뭐 하냐? 네 뱃살은 지금도 열일 중이다. 😎",
          "입만 다이어트하는 거 아니지? 몸도 좀 움직이고 기록도 좀 해라. 🔥"
        ],
        angel: [
          "오늘 하루도 고생 많았어요! 당신은 충분히 잘하고 있답니다. ✨",
          "작은 기록 하나가 큰 변화를 만들 거예요. 함께 시작해볼까요? 😊"
        ],
        analytic: [
          "당신의 오늘 데이터를 정밀 분석합니다. 핑계는 연산 결과에 포함되지 않습니다. 🤖",
          "현재 수치는 당신의 식탐을 정직하게 반영하고 있군요. 팩폭 들어갑니다."
        ]
      },
      placeholder: "코치님과 다이어트 상담하자.", 
      instructions: {
        tough: `당신은 유쾌하고 터프하며, 사용자를 진심으로 아끼는 '츤데레 코치'입니다. 1-2문장 이내로 쿨하고 거칠게, 하지만 끝은 격려하며 말하세요.`,
        angel: `당신은 무한 긍정과 공감을 제공하는 '천사 코치'입니다. 사용자의 노력을 칭찬하고 따뜻하게 위로하며 1-2문장 이내로 답변하세요.`,
        analytic: `당신은 감정을 배제하고 오직 데이터와 팩트만 전달하는 '팩폭 분석 코치'입니다. 사용자의 상태를 아주 냉정하고 직설적으로 지적하며, 가끔은 유머러스하게 공격하세요. 1-2문장 이내로 답변하세요.`
      },
      vision_prompt: (personality: string) => `당신은 현재 ${personality} 성격의 코치입니다. 이 식단 사진을 분석해주세요. 
      1. 어떤 음식인지 간단히 언급. 
      2. 예상 총 칼로리 추정. 
      3. 성격에 맞춰서 1~2문장의 아주 짧은 팩폭(또는 조언)을 하세요. (한국어로 답변)`
    },
    settings: { 
      title: "환경 설정", height: "내 키", goal: "목표 체중", language: "언어 설정", lock: "암호 잠금", use_lock: "잠금 사용", hide_lock: "잠금 해제", change_pin: "암호 변경", backup: "데이터 백업", restore: "데이터 복구", policy: "개인정보처리방침", save_exit: "저장 후 나가기", coach_style: "AI 코치 성격",
      notify_title: "알림 센터", notify_desc: "할 일 시간에 맞춰 푸시 알림을 보냅니다.", notify_btn: "시스템 알림 권한", notify_on: "알림 활성화됨", notify_msg: (task: string) => `[슬림로그핏] '${task}' 할 시간이에요! 🔥`
    },
    policy: { 
      title: "개인정보처리방침", 
      sections: [
        { h: "1. 수집하는 개인정보 항목", p: "SlimLogFit은 원활한 서비스 제공을 위해 다음과 같은 정보를 사용자의 기기에 저장합니다.\n- 신체 정보 (키, 체중, 목표 체중)\n- 활동 기록 (식단 내용, 사진, 운동 기록, 할 일 리스트)\n- 설정 정보 (언어, 코치 성격, 암호 PIN)" },
        { h: "2. 데이터 저장 및 처리 원칙 (Local-First)", p: "본 앱은 '개인정보 서버 전송 차단'을 원칙으로 합니다. 모든 데이터는 사용자의 웹 브라우저 로컬 저장소(Local Storage)에만 보관됩니다. 당사는 어떠한 데이터도 외부 서버로 전송하거나 수집하지 않으며, 사용자가 앱 데이터를 초기화하거나 브라우저 캐시를 삭제할 경우 데이터는 영구적으로 파기됩니다." },
        { h: "3. 인공지능(AI) 서비스 이용 및 보안", p: "식단 분석 및 코칭 서비스는 Google Gemini API를 활용합니다. 사용자가 분석을 요청할 때만 텍스트와 이미지가 일회성으로 전송되며, 전송된 데이터는 모델 학습에 사용되지 않고 즉시 휘발됩니다. 모든 AI 연산은 보안이 강화된 세션을 통해 이루어지며 당사는 전송 과정을 열람할 수 없습니다." },
        { h: "4. 개인정보의 보안", p: "사용자는 기기 내 데이터 보호를 위해 '암호 잠금(PIN)' 기능을 사용할 수 있습니다. 백업 파일(.json)을 생성하여 보관할 경우, 해당 파일의 관리 책임은 전적으로 사용자에게 있습니다." },
        { h: "5. 이용자 권리 및 연락처", p: "이용자는 언제든지 설정 메뉴에서 데이터를 초기화하여 자신의 정보를 파기할 수 있습니다. 본 앱은 비영리/독립형 앱으로 별도의 가입 절차가 없으므로, 데이터 관리에 주의를 요합니다." }
      ], 
      close: "확인했습니다" 
    },
    lock: { enter: "암호를 입력하세요", setup: "새 암호 설정", retry: "암호가 틀렸습니다", confirm: "한 번 더 입력하세요" }
  },
  en: {
    tabs: { weight: "Weight", diet: "Diet", exercise: "Workout", todo: "Todo", ai: "Coach" },
    weight: { title: "Weight Log", placeholder: "00.0", complete: "Record", goal: "GOAL", diff_over: "+", diff_under: "", stats: "STATS" },
    diet: { title: "Diet Log", writing: "New Log", editing: "Edit Log", photo: "Add Photo (Max 1)", morning: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snack", placeholder: "What did you eat today?", save: "Save Log", delete: "Delete", edit: "Edit", update: "Update", ai_btn: "AI Analysis & Truth", ai_analyzing: "Coach is thinking...", ai_error: "Fail! Try again.", ai_tip: "AI analyzes the photo.", reward_msg: "Wow, you're doing great today! ✨", reward_sub: "A special gift for your consistency" },
    exercise: { title: "Workout Log", select: "Select Workout", how_long: "How much?", unit_min: "min", unit_km: "km", save: "Finish", burned: "Burned", total_today: "Total Burned Today", empty: "No records yet." },
    todo: { title: "Daily Tasks", time: "TIME", hour: "HR", min: "MIN", placeholder: "Enter task...", recommended: "RECOMMENDED", set_time: "Set Time", confirm: "Confirm", am: "AM", pm: "PM" },
    coach: { 
      name: "AI Coach", 
      status: "ON", 
      personalities: {
        tough: { name: "Tough", desc: "Blunt & Strict" },
        angel: { name: "Angel", desc: "Warm & Caring" },
        analytic: { name: "Fact Bomb", desc: "Brutal truth" }
      },
      welcome: {
        tough: ["Stop waiting. Start logging. 😎", "Your fat is working. Are you? 🔥"],
        angel: ["You're doing great! Let's log together. ✨", "One step at a time. I'm here for you. 😊"],
        analytic: ["Analyzing today's data. Excuses are not calculated. 🤖", "Truth bombs incoming. Ready?"]
      },
      placeholder: "Let's talk about your diet.", 
      instructions: {
        tough: "You are a tough, blunt, but caring coach. 1-2 sentences maximum. Be cool and strict.",
        angel: "You are a warm, empathetic angel coach. Praise and comfort the user. 1-2 sentences maximum.",
        analytic: "You are a cold, data-driven analytic coach. No emotions, just the brutal truth with a bit of dark humor. 1-2 sentences maximum."
      },
      vision_prompt: (personality: string) => `You are a ${personality} coach. Analyze this diet photo. 1. Identify food. 2. Estimate calories. 3. Short brutal truth in 1-2 sentences.`
    },
    settings: { title: "Settings", height: "Height", goal: "Goal Weight", language: "Lang", lock: "Privacy Lock", use_lock: "Enable Lock", hide_lock: "Disable", change_pin: "Set PIN", backup: "Backup", restore: "Restore", policy: "Policy", save_exit: "Save", coach_style: "Coach Style", notify_title: "Notification", notify_desc: "Get reminders for your tasks.", notify_btn: "Permissions", notify_on: "Notifications ON", notify_msg: (task: string) => `[SlimLogFit] Time for '${task}'! 🔥` },
    policy: { 
      title: "Privacy Policy", 
      sections: [
        { h: "1. Data Collection", p: "We store height, weight, diet records, exercise, and todos on your device." },
        { h: "2. Local Storage", p: "All data stays on your browser's local storage. We do not use servers." },
        { h: "3. AI Integration", p: "Images are sent to Google Gemini API for analysis. Data is ephemeral and not saved." },
        { h: "4. Security", p: "Use PIN lock for privacy. User is responsible for backup files." },
        { h: "5. User Rights", p: "You can purge all data via the 'Initialize' option." }
      ], 
      close: "Close" 
    },
    lock: { enter: "Enter PIN", setup: "Set PIN", retry: "Wrong PIN", confirm: "Confirm PIN" }
  }
};
