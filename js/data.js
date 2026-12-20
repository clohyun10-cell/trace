/**
 * D-TRACE // 유출된 리허설 영상의 비밀 데이터셋
 * 고등학생 심화 추리: 해시 무결성 + 공용 PC 잔류 세션(IP 교차 검증) + 폴더 권한 상속
 */

window.TRACE_DATA = {
  teamName: "D-TRACE",

  steps: [
    { id: "start", num: 1, title: "시작", short: "시작" },
    { id: "case", num: 2, title: "사건 소개", short: "사건 소개" },
    { id: "suspects", num: 3, title: "용의자 확인", short: "용의자" },
    { id: "evidence", num: 4, title: "증거 분석", short: "증거 분석" },
    { id: "quiz", num: 5, title: "최종 추리", short: "최종 추리" },
    { id: "result", num: 6, title: "결과 및 해설", short: "결과·해설" }
  ],

  caseInfo: {
    id: "CASE #2026-FES-04",
    title: "유출된 리허설 영상의 비밀",
    incidentTime: "공연 전날 15:30 ~ 16:54",
    leakChannel: "학생 단체 채팅방",
    focusPoint: "해시 · 접속 IP · 세션 · 권한 상속 교차 분석",
    recommendedSeconds: 300,
    backgroundParagraphs: [
      "축제 공연 하루 전, 비공개 리허설 영상이 학생 단체 채팅방에 유출되었다.",
      "공유 폴더에 접근한 3명 모두 자신의 계정으로 권한을 바꾼 적이 없다고 주장한다.",
      "로그의 계정명만 믿지 말고 IP·세션·대화 기록을 교차 분석해 진실을 밝혀내자."
    ],
    objectives: [
      "파일 해시로 편집 이후 변조 여부 검증",
      "접속 IP와 행적을 대조해 실제 설정 변경자 특정",
      "비공개 영상까지 외부에 공개된 기술적 원인 규명"
    ]
  },

  suspects: [
    {
      code: "A",
      id: "mudae",
      account: "stage_han",
      name: "한무대",
      role: "공연 기획 담당",
      color: "#38bdf8",
      traits: [
        "공유 폴더 생성 · 영상 업로드 담당",
        "동아리실 공용 PC(10.20.1.12) 사용"
      ],
      statement:
        "\"16:25에 동아리실 PC로 영상을 올리고 팀원 전용으로 확인했어요. 16:28에 강당으로 나가서 그 뒤엔 PC를 안 만졌어요.\""
    },
    {
      code: "B",
      id: "yeongsang",
      account: "edit_yoo",
      name: "유영상",
      role: "영상 편집 담당",
      color: "#a78bfa",
      traits: [
        "리허설 영상 최종 편집 · 저장 담당",
        "개인 노트북(Wi-Fi · 10.20.4.55) 사용"
      ],
      statement:
        "\"16:20에 편집을 마쳤고 16:35에 재생만 확인했어요. 바로 방송실 음향 세팅에 들어가서 폴더 설정은 건드리지 않았어요.\""
    },
    {
      code: "C",
      id: "bomin",
      account: "promo_hong",
      name: "홍보민",
      role: "축제 홍보 담당",
      color: "#fb923c",
      traits: [
        "축제 포스터 업로드 · 단톡 링크 배포",
        "개인 태블릿(Wi-Fi · 10.20.4.89) 주로 사용"
      ],
      statement:
        "\"포스터 링크를 공유하긴 했지만 제 계정(promo_hong)으론 권한을 바꾼 적이 없어요. 영상 파일은 열지도 않았고요.\""
    }
  ],

  evidences: [
    {
      id: "ev_1",
      num: 1,
      type: "file_history",
      badge: "증거 1",
      categoryLabel: "파일 · 해시",
      title: "영상 파일 수정 · 해시 기록",
      target: "festival_rehearsal.mp4",
      fileName: "festival_rehearsal.mp4",
      fileHash: "유출본 SHA-256: 9f1b...e820 (16:20 최종본과 100% 일치)",
      records: [
        { time: "15:30", event: "원본 영상 등록", meta: "stage_han · 7c4a...943d", severity: "normal" },
        { time: "16:10", event: "1차 편집본 저장", meta: "edit_yoo · 4b2e...11a9", severity: "normal" },
        { time: "16:20", event: "최종본 수정 완료", meta: "edit_yoo · 9f1b...e820", severity: "info" },
        { time: "16:20 이후", event: "추가 수정·재저장 없음", meta: "유출본과 해시 동일", severity: "clear" }
      ],
      memo: "유출본 해시가 16:20 최종본과 같습니다. 편집 과정의 변조나 재저장이 있었는지 판단해 보세요."
    },
    {
      id: "ev_2",
      num: 2,
      type: "folder_log",
      badge: "증거 2",
      categoryLabel: "활동 로그 · IP",
      title: "공유 폴더 접속 · 활동 로그",
      target: "/2026_축제_공유폴더/",
      records: [
        { time: "16:25", event: "festival_rehearsal.mp4 업로드", user: "stage_han · 10.20.1.12 (공용PC)", severity: "normal" },
        { time: "16:35", event: "festival_rehearsal.mp4 미리보기", user: "edit_yoo · 10.20.4.55 (노트북)", severity: "normal" },
        { time: "16:40", event: "promo_poster.png 업로드", user: "promo_hong · 10.20.4.89 (태블릿)", severity: "normal" },
        { time: "16:45", event: "폴더 공유 설정 변경", user: "stage_han · 10.20.1.12 (공용PC)", severity: "warn" },
        { time: "16:50", event: "외부 익명 링크 다운로드", user: "Guest · 211.45.xx.19 (외부망)", severity: "danger" }
      ],
      memo: "16:45 설정 변경의 '계정명'만 보지 말고, 접속 IP(10.20.1.12 · 공용PC)를 다른 증거와 대조하세요."
    },
    {
      id: "ev_3",
      num: 3,
      type: "chat_log",
      badge: "증거 3",
      categoryLabel: "메신저 대화",
      title: "준비팀 메신저 대화 기록",
      target: "축제 준비팀 채팅방",
      roomName: "축제 준비팀 채팅방",
      messages: [
        {
          senderCode: "A",
          senderName: "한무대",
          time: "16:28",
          color: "#38bdf8",
          text: "공용 PC에 영상 올려뒀어! 급해서 로그아웃했나 기억이 안 나네;; 일단 강당 무대 점검 간다!"
        },
        {
          senderCode: "B",
          senderName: "유영상",
          time: "16:37",
          color: "#a78bfa",
          text: "재생 확인 끝! 나도 방송실 음향 세팅 들어가서 17시까지 자리 비울게."
        },
        {
          senderCode: "C",
          senderName: "홍보민",
          time: "16:43",
          color: "#fb923c",
          text: "태블릿에선 포스터 공유 링크 복사가 안 먹히네;; 잠깐 동아리실 공용 PC 켜서 링크만 따야겠다!"
        },
        {
          senderCode: "C",
          senderName: "홍보민",
          time: "16:46",
          color: "#fb923c",
          text: "오 공용 PC에 폴더가 이미 열려있네! 링크 공유 켜서 단톡방에 바로 올렸어~"
        },
        {
          senderCode: "A",
          senderName: "한무대",
          time: "16:54",
          color: "#38bdf8",
          text: "잠깐!! 단톡방에 비공개 리허설 영상까지 열린대! 도대체 누가 설정 바꾼 거야?!"
        }
      ],
      memo: "16:28~16:46 사이 누가 동아리실 공용 PC 앞에 있었는지 시간순으로 정리해 보세요."
    },
    {
      id: "ev_4",
      num: 4,
      type: "permission_log",
      badge: "증거 4",
      categoryLabel: "권한 감사 로그",
      title: "클라우드 권한 감사 로그",
      target: "16:45:12 설정 변경 상세",
      items: [
        { label: "변경 시각", value: "16:45:12", severity: "normal" },
        { label: "로그인 세션", value: "stage_han (16:25 로그인 유지 중)", severity: "info" },
        { label: "접속 IP", value: "10.20.1.12 (동아리실 공용 PC)", severity: "warn" },
        { label: "적용 대상", value: "/2026_축제_공유폴더/ (상위 폴더 전체)", severity: "warn" },
        { label: "변경 권한", value: "팀원 전용 → 링크 보유자 누구나 열람·다운로드", severity: "danger" }
      ],
      folderTree: {
        folderName: "/2026_축제_공유폴더/",
        permissionTag: "링크 공개 적용",
        files: [
          { name: "promo_poster.png", note: "홍보 포스터 · 공개됨", highlight: false },
          { name: "festival_rehearsal.mp4", note: "비공개 영상 · 상위 권한 일괄 적용", highlight: true }
        ]
      },
      memo: "16:25부터 유지된 로그인 세션과 상위 폴더 권한이 하위 파일에 미치는 영향을 함께 확인하세요."
    }
  ],

  hints: [
    {
      step: 1,
      title: "힌트 1 · 계정명 함정 주의",
      text: "로그에 찍힌 계정(stage_han)과 실제 16:45에 공용 PC(10.20.1.12)를 조작한 인물이 같은지 대조해 보세요."
    },
    {
      step: 2,
      title: "힌트 2 · 공용 PC 행적 추적",
      text: "한무대는 16:28에 로그아웃 없이 강당으로 이동했고, 16:43~16:46에 공용 PC를 쓴 인물은 대화 기록에 나옵니다."
    },
    {
      step: 3,
      title: "힌트 3 · 권한 상속 확인",
      text: "증거 4에서 단일 포스터 파일이 아니라 상위 폴더 전체에 링크 공개가 적용되면서 하위 영상까지 공개되었습니다."
    }
  ],

  reportQuestions: [
    {
      id: "q1",
      shortTitle: "Q1. 실제 변경자",
      label: "Q1. 16:45에 실제로 공유 설정을 변경한 인물은 누구인가요?",
      options: [
        { value: "mudae", label: "A. 한무대 (공연 기획)" },
        { value: "yeongsang", label: "B. 유영상 (영상 편집)" },
        { value: "bomin", label: "C. 홍보민 (축제 홍보)" }
      ],
      answer: "bomin",
      explanation: "로그 계정은 stage_han이지만, 공용 PC(10.20.1.12)에 남은 세션으로 16:45에 설정을 바꾼 실제 인물은 홍보민(C)입니다."
    },
    {
      id: "q2",
      shortTitle: "Q2. 유출 원인",
      label: "Q2. 비공개 영상이 'stage_han' 기록과 함께 외부에 공개된 원인은?",
      options: [
        { value: "edit_leak", label: "유영상이 편집본을 외부에 유출하며 한무대 계정을 도용함" },
        { value: "session_perm", label: "공용 PC에 한무대 세션이 남은 상태에서 홍보민이 상위 폴더 전체를 링크 공개로 변경함" },
        { value: "external_hack", label: "외부 해커가 10.20.1.12로 침입해 영상 해시를 변조한 뒤 다운로드함" },
        { value: "intentional", label: "한무대가 홍보를 돕기 위해 고의로 폴더 전체를 외부에 공개함" }
      ],
      answer: "session_perm",
      explanation: "공용 PC 미로그아웃(세션 잔류)과 상위 폴더 전체 권한 변경(권한 상속)이 겹치며 비공개 영상까지 공개되었습니다."
    },
    {
      id: "q3",
      shortTitle: "Q3. 교차 검증",
      label: "Q3. 로그의 계정명과 실제 설정 변경자가 다름을 밝혀내기 위해 반드시 교차 검증해야 할 증거 조합은?",
      options: [
        { value: "ev1_ev4", label: "증거 1 (파일 해시) + 증거 4 (권한 감사 로그)" },
        { value: "ev2_ev3", label: "증거 2 (활동 로그 · IP) + 증거 3 (메신저 대화)" },
        { value: "ev1_ev2", label: "증거 1 (파일 해시) + 증거 2 (활동 로그 · IP)" },
        { value: "ev1_ev3", label: "증거 1 (파일 해시) + 증거 3 (메신저 대화)" }
      ],
      answer: "ev2_ev3",
      explanation: "증거 2의 접속 IP(10.20.1.12 · 공용PC)와 증거 3의 16:28·16:43·16:46 행적을 교차해야 실제 조작자가 홍보민임이 입증됩니다."
    }
  ],

  resultExplanation: {
    keyQuote: "로그엔 한무대 계정이 남았지만, 실제로 공용 PC에서 상위 폴더 권한을 바꾼 사람은 홍보민이었다.",
    narrativeSteps: [
      "유영상(B)의 편집은 16:20에 끝났으며 유출본 해시와 일치해 파일 변조는 없었다.",
      "한무대(A)가 16:28에 공용 PC(10.20.1.12)에서 로그아웃하지 않고 나간 뒤, 16:43에 홍보민(C)이 그 PC를 사용했다.",
      "홍보민이 열려 있던 stage_han 세션으로 상위 폴더 전체를 링크 공개로 바꾸면서 하위 리허설 영상까지 자동 공개되었다."
    ],
    cautionPoints: [
      {
        tag: "기록으로 확인된 사실",
        type: "cyan",
        text: "공용 PC 잔류 세션(stage_han)과 상위 폴더 권한 변경이 겹쳐 외부 링크 다운로드가 발생했다."
      },
      {
        tag: "확인되지 않은 추측 (단정 금지)",
        type: "warn",
        text: "한무대나 홍보민 모두 비공개 영상을 고의로 유출했다는 증거는 없으며, 보안 수칙 미준수와 설정 실수였다."
      }
    ]
  },

  fullTimeline: [
    { time: "16:20", actor: "유영상(B)", tag: "편집 완료", type: "clear", desc: "최종본 해시(9f1b...e820) 확정. 이후 변조 없음." },
    { time: "16:28", actor: "한무대(A)", tag: "세션 잔류", type: "warn", desc: "공용 PC(10.20.1.12)에 영상 업로드 후 미로그아웃." },
    { time: "16:45", actor: "홍보민(C)", tag: "권한 설정 실수", type: "warn", desc: "공용 PC 잔류 세션으로 상위 폴더 전체를 링크 공개로 변경." },
    { time: "16:50", actor: "외부 사용자", tag: "외부 다운로드", type: "danger", desc: "권한 상속된 영상에 외부 IP로 익명 접속·다운로드." },
    { time: "16:54", actor: "한무대(A)", tag: "유출 인지", type: "normal", desc: "단톡방에 리허설 영상이 열린 사실을 뒤늦게 발견." }
  ],

  securityLesson:
    "공용 PC 사용 후엔 반드시 로그아웃하고, 비공개·홍보 파일은 폴더를 분리해 공유 범위를 확인하세요.",

  // 핵심 정보 개념 사전 (정의 · 사례 · 적용 간결화)
  infoConcepts: [
    {
      id: "digital_forensics",
      num: "01",
      title: "디지털 포렌식",
      enTitle: "Digital Forensics",
      color: "#22d3ee",
      definition: "디지털 기기의 흔적을 변조 없이 수집·분석해 사실을 규명하는 기술",
      realCases: [
        "삭제 파일 복구 및 해시값으로 위변조 검증",
        "해킹·정보 유출 사고의 침입 경로 추적"
      ],
      caseApplication: "해시·IP·세션·권한 로그를 분석해 사실과 의도를 구분함"
    },
    {
      id: "log_records",
      num: "02",
      title: "로그 기록",
      enTitle: "Log Records",
      color: "#fb923c",
      definition: "시스템이 접속·수정·권한 변경을 시간순으로 자동 저장한 데이터",
      realCases: [
        "해외 IP 등 비정상 로그인 자동 감지 알림",
        "클라우드 공유 권한 변경 시각·계정·IP 추적"
      ],
      caseApplication: "16:25 세션 유지·16:45 IP 로그·16:50 외부 접속 추적"
    },
    {
      id: "data_analysis",
      num: "03",
      title: "데이터 분석",
      enTitle: "Data Analysis",
      color: "#22c55e",
      definition: "여러 기록을 시간·IP·행적 기준으로 교차 비교해 원인을 찾는 과정",
      realCases: [
        "결제 시각·위치·금액 결합으로 이상 거래 차단",
        "여러 기기·앱 기록을 하나의 타임라인으로 통합"
      ],
      caseApplication: "공용 PC IP 로그와 메신저 행적을 교차해 실제 변경자 특정"
    }
  ]
};
