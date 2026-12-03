// g-log 발표 자료 (단순한 흰 바탕 디자인)
// 실행: NODE_PATH=<pptxgenjs가 설치된 node_modules> node build2.js g-log-presentation.pptx
const pptxgen = require("pptxgenjs");
const { applyTheme } = require("C:/Users/lsh60/.claude/skills/synced/e963d06b-f13e-4509-b184-7d7bf8e3d8fa_3b7b045e-34bd-4cfe-bbad-79cd32e87925/pptx/scripts/apply_theme.js");

const OUT = process.argv[2] || "g-log-presentation.pptx";
const HEX = { ink: "111111", gray: "6B7280", line: "E5E7EB", accent: "0E7C66", faint: "9CA3AF", white: "FFFFFF", soft: "F5F5F5" };
const THEME = {
  name: "g-log simple",
  headFontFace: "Malgun Gothic",
  bodyFontFace: "Malgun Gothic",
  colors: {
    dk1: HEX.ink, lt1: HEX.white, dk2: HEX.gray, lt2: HEX.soft,
    accent1: HEX.accent, accent2: HEX.line, accent3: HEX.faint, accent4: "374151", accent5: "D1D5DB", accent6: "F3F4F6",
    hlink: HEX.accent, folHlink: HEX.gray,
  },
};
const MONO = "Consolas";

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.title = "g-log";
  const C = pres.SchemeColor;
  const INK = C.text1, GRAY = C.text2, BG = C.background1, AC = C.accent1, LINE = C.accent2, FAINT = C.accent3;
  const LM = 0.8, RW = 11.73; // 왼쪽 여백, 본문 폭

  pres.defineSlideMaster({
    title: "COVER",
    background: { color: BG },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: LM, y: 2.3, w: RW, h: 1.4, fontSize: 72, bold: true, color: INK, align: "left", valign: "bottom", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: LM, y: 3.85, w: RW, h: 0.6, fontSize: 22, color: GRAY, align: "left", valign: "top", margin: 0 }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "CONTENT",
    background: { color: BG },
    margin: [0.6, 0.8, 0.6, 0.8],
    objects: [
      { placeholder: { options: { name: "kicker", type: "body", x: LM, y: 0.6, w: 5.5, h: 0.3, fontSize: 12, color: FAINT, align: "left", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "title", type: "title", x: LM, y: 0.95, w: RW, h: 0.7, fontSize: 28, bold: true, color: INK, align: "left", valign: "top", margin: 0 }, text: "" } },
    ],
    slideNumber: { x: 12.03, y: 6.95, w: 0.5, h: 0.25, fontSize: 10, color: FAINT, align: "right" },
  });

  // 발표 섹션: 목차와 위쪽 진행 표시가 같은 목록을 쓴다
  const SECTIONS = [
    ["01", "프로젝트 소개", "기획 · 주요 기능"],
    ["02", "시스템 구성", "비교 · 기술 스택 · 서버 구성 · 리버스 프록시 · 외부 공개 · 컨테이너 · 자동 배포"],
    ["03", "로그인과 데이터", "카카오 OAuth 2.0 · JWT · DB 구조 · TypeORM"],
    ["04", "정리", "핵심 정리 · 질의응답"],
  ];
  let section = "", secIdx = -1;
  const sec = (i) => { secIdx = i; section = SECTIONS[i][0] + " " + SECTIONS[i][1]; pres.addSection({ title: section }); };
  const content = (topic, title, notes) => {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
    const kicker = SECTIONS[secIdx][0] + "  " + SECTIONS[secIdx][1] + (topic && topic !== SECTIONS[secIdx][1] ? "  ·  " + topic : "");
    s.addText(kicker, { placeholder: "kicker" });
    s.addText(title, { placeholder: "title" });
    // 위쪽 오른쪽 섹션 진행 표시 (현재 섹션만 진하게)
    s.addText(SECTIONS.map((sc, i) => ({ text: sc[1], options: { bold: i === secIdx, color: i === secIdx ? INK : FAINT, breakLine: false } }))
      .flatMap((r, i) => (i ? [{ text: "    ", options: {} }, r] : [r])),
      { x: 6.4, y: 0.6, w: LM + RW - 6.4, h: 0.3, fontSize: 11, align: "right", margin: 0, isTextBox: true });
    if (notes) s.addNotes(notes);
    return s;
  };
  const txt = (s, text, x, y, w, h, o = {}) =>
    s.addText(text, { x, y, w, h, isTextBox: true, margin: 0, fontSize: o.size ?? 16, color: o.color ?? INK, bold: o.bold, align: o.align ?? "left", valign: o.valign ?? "top", fontFace: o.font, lineSpacingMultiple: o.lsm });
  const hline = (s, x, y, w, color) => s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color: color ?? LINE, width: 1 } });
  // 벡터 화살표: (x,y)에서 (w,h)만큼. 음수는 뒤집기로 처리
  const arrow = (s, x, y, w, h, o = {}) =>
    s.addShape(pres.shapes.LINE, { x: w < 0 ? x + w : x, y: h < 0 ? y + h : y, w: Math.abs(w), h: Math.abs(h), flipH: w < 0, flipV: h < 0,
      line: { color: o.color ?? FAINT, width: o.width ?? 1.25, endArrowType: o.noHead ? undefined : "triangle", dashType: o.dash } });
  // 테두리만 있는 상자
  const frame = (s, x, y, w, h, title, sub, o = {}) => {
    s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: BG }, line: { color: o.strong ? INK : LINE, width: o.strong ? 1.25 : 1 } });
    if (title) txt(s, title, x + 0.2, sub ? y + 0.16 : y, w - 0.4, sub ? 0.36 : h, { size: o.size ?? 15, bold: true, valign: sub ? "top" : "middle", align: o.align });
    if (sub) txt(s, sub, x + 0.2, y + 0.55, w - 0.4, h - 0.6, { size: o.subSize ?? 12, color: GRAY, font: o.subFont });
  };
  // 가는 선으로 나눈 행 목록: rows = [[왼쪽, 오른쪽], ...]
  const rowsList = (s, rows, x, y, w, rh, o = {}) => {
    rows.forEach((r, i) => {
      const yy = y + i * rh;
      hline(s, x, yy, w);
      txt(s, r[0], x, yy, o.lw ?? 2.2, rh, { size: o.lsize ?? 15, bold: o.lbold ?? true, color: o.lcolor ?? INK, valign: "middle", font: o.lfont });
      txt(s, r[1], x + (o.lw ?? 2.2), yy, w - (o.lw ?? 2.2), rh, { size: o.rsize ?? 15, color: o.rcolor ?? GRAY, valign: "middle", bold: o.rbold });
    });
    hline(s, x, y + rows.length * rh, w);
  };
  const flowRow = (s, items, y, h, o = {}) => {
    const n = items.length, gap = o.gap ?? 0.55, w = (RW - gap * (n - 1)) / n;
    items.forEach((it, i) => {
      const x = LM + i * (w + gap);
      frame(s, x, y, w, h, it[0], it[1], { strong: o.strongIdx === i, subSize: 12 });
      if (i < n - 1) arrow(s, x + w + 0.1, y + h / 2, gap - 0.2, 0);
    });
  };

  // ── 1. 표지 ──
  sec(0);
  {
    const s = pres.addSlide({ masterName: "COVER", sectionTitle: section });
    s.addText("g-log", { placeholder: "title" });
    s.addText("화분 센서로 토양 수분을 기록하고 알려 주는 실내 식물 관리 서비스", { placeholder: "body" });
    hline(s, LM, 6.3, RW);
    txt(s, "기획 · 기능 · 서버 구성", LM, 6.45, 6, 0.35, { size: 13, color: GRAY });
    txt(s, "pajama-parties · 2026. 12.", 6.53, 6.45, 6, 0.35, { size: 13, color: GRAY, align: "right" });
    s.addNotes("g-log 발표를 시작합니다. 기획과 기능을 먼저 소개하고, 다른 팀과 다르게 구성한 서버를 이유와 함께 설명하겠습니다.");
  }

  // ── 목차 ──
  {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
    s.addText("목차", { placeholder: "title" });
    s.addNotes("발표는 프로젝트 소개, 시스템 구성, 로그인과 데이터, 정리 순서로 진행합니다. 시스템 구성에서는 일반적인 Apache와 PHP 구성과 무엇이 다른지, 왜 그렇게 했는지를 중심으로 설명합니다.");
    const rh = 1.1, y0 = 2.0;
    SECTIONS.forEach((sc, i) => {
      const y = y0 + i * rh;
      hline(s, LM, y, RW, i === 0 ? INK : LINE);
      txt(s, sc[0], LM, y, 1.0, rh, { size: 28, bold: true, color: AC, font: "Arial", valign: "middle" });
      txt(s, sc[1], LM + 1.1, y, 3.4, rh, { size: 22, bold: true, valign: "middle" });
      txt(s, sc[2], LM + 4.6, y, RW - 4.6, rh, { size: 14, color: GRAY, valign: "middle" });
    });
    hline(s, LM, y0 + SECTIONS.length * rh, RW);
  }

  // ── 2. 기획 ──
  {
    const s = content("기획", "물 줄 때를 감이 아니라 기록으로 정한다",
      "화분에 꽂은 센서가 토양 수분을 주기적으로 서버에 보냅니다. 사용자는 대시보드에서 수분 변화를 보고, 건조나 과습, 센서 연결 끊김처럼 확인이 필요한 상황이 생기면 알림을 받습니다. 사용자가 화분을 들여다보지 않아도 물을 줘야 할 때와 센서에 문제가 생긴 때를 놓치지 않게 하는 것이 목표입니다.");
    rowsList(s, [
      ["누가", "실내에서 화분을 키우는 사람"],
      ["무엇을", "토양 수분을 계속 기록하고, 건조 · 과습 · 센서 연결 끊김을 알려 준다"],
      ["목표", "화분을 들여다보지 않아도 물 줄 때를 놓치지 않게 한다"],
    ], LM, 2.1, RW, 0.75);
    flowRow(s, [["화분 센서", "ESP32가 수분 측정"], ["g-log 서버", "기록 · 상태 판정"], ["대시보드", "수분 변화 그래프"], ["알림", "건조 · 과습 · 끊김"]], 5.0, 1.1);
  }

  // ── 3. 주요 기능 ──
  {
    const s = content("주요 기능", "사용자 화면 6개와 운영자 어드민",
      "사용자 화면은 대시보드, 내 식물, 알림함, 조언 기록, 커뮤니티, 계정의 여섯 메뉴입니다. 운영자는 별도 주소의 어드민에서 회원과 글, 센서를 관리합니다.");
    const feats = [
      ["대시보드", "화분별 현재 수분과 24시간 · 7일 변화"],
      ["화분 관리", "화분 추가, 센서 연결, 건조 · 과습 기준"],
      ["알림함", "건조 · 과습 · 끊김 · 새 조언 알림"],
      ["조언 기록", "수분 변화와 작물 · 흙을 근거로 한 조언"],
      ["커뮤니티", "질문 · 기록 공유, 화분 그래프 첨부"],
      ["계정", "카카오 · 이메일 로그인, 탈퇴"],
    ];
    const cw = 2.75, gx = 0.35;
    feats.forEach((f, i) => {
      const x = LM + (i % 3) * (cw + gx), y = 2.1 + Math.floor(i / 3) * 2.0;
      hline(s, x, y, cw, INK);
      txt(s, f[0], x, y + 0.2, cw, 0.4, { size: 18, bold: true });
      txt(s, f[1], x, y + 0.7, cw, 0.8, { size: 13, color: GRAY, lsm: 1.15 });
    });
    const ax = LM + 3 * (cw + gx) + 0.25, aw = LM + RW - ax;
    hline(s, ax, 2.1, aw, AC);
    txt(s, "운영자 어드민", ax, 2.3, aw, 0.4, { size: 18, bold: true, color: AC });
    txt(s, ["회원 정지 · 해제", "공지사항", "글 · 댓글 숨김", "센서 인증 키 폐기", "센서 실시간 보기"].join("\n"), ax, 2.85, aw, 2.6, { size: 14, color: GRAY, lsm: 1.6 });
  }

  // ── 4. 비교 ──
  sec(1);
  {
    const s = content("한눈에 비교", "Apache + PHP 한 대와 무엇이 다른가",
      "다른 팀은 서버 PC 한 대에 Apache, PHP, MySQL을 설치하고 PHP 파일 하나가 화면과 DB를 함께 처리합니다. g-log는 과제 요구사항이 아닌데도 실제 서비스처럼 구성했습니다. 이어지는 슬라이드에서 항목마다 이유를 설명합니다.");
    const rows = [
      ["서버", "과제용 PC, 학교 서버", "직접 운영하는 Jetson, 24시간"],
      ["서버 프로그램", "PHP 파일이 화면과 DB를 함께 처리", "화면은 PHP, 데이터는 API 서버"],
      ["외부 공개", "포트포워딩, 공인 IP로 접속", "도메인 + Cloudflare Tunnel (HTTPS)"],
      ["설치", "서버에 직접 설치", "Docker 컨테이너"],
      ["배포", "파일을 서버에 복사", "merge하면 자동 배포"],
      ["로그인", "이메일 + PHP 세션", "카카오 OAuth 2.0 + JWT"],
      ["DB 접근", "SQL 문자열 직접 작성", "TypeORM + 마이그레이션"],
      ["데이터 입력", "사용자가 화면에서 입력", "ESP32 센서가 API로 전송"],
    ];
    const none = { type: "none" }, hair = { type: "solid", pt: 0.75, color: HEX.line }, dark = { type: "solid", pt: 1, color: HEX.ink };
    const cell = (t, o = {}, b = hair) => ({ text: t, options: { ...o, border: [none, none, b, none] } });
    const data = [[cell("", {}, dark), cell("일반적인 구성", { color: GRAY }, dark), cell("g-log", { color: AC, bold: true }, dark)]]
      .concat(rows.map((r) => [cell(r[0], { bold: true }), cell(r[1], { color: GRAY }), cell(r[2], { bold: true })]));
    s.addTable(data, { x: LM, y: 2.0, w: RW, colW: [2.4, 4.4, 4.93], rowH: 0.5, fontSize: 15, fontFace: "Malgun Gothic", color: INK, valign: "middle", margin: [0, 0.05, 0, 0] });
  }

  // ── 5. 기술 스택 ──
  {
    const s = content("기술 스택", "역할마다 맞는 도구를 골랐다",
      "화면은 수업에서 배운 PHP를 그대로 쓰고, 데이터 처리와 인증은 Node.js의 NestJS로 만들었습니다. 인프라는 Docker와 Cloudflare, 배포는 GitHub Actions입니다.");
    const groups = [
      ["화면", "PHP 8.3 (PHP-FPM)\nnginx 1.27\nTypeScript · Tailwind CSS 4"],
      ["API · 인증", "Node.js 24 · NestJS 12\nJWT · Zod 검증\n카카오 OAuth 2.0"],
      ["데이터", "PostgreSQL 17\nTypeORM 1\n마이그레이션"],
      ["인프라", "Docker Compose\nCloudflare Tunnel\nJetson (Ubuntu 18.04, arm64)"],
      ["배포 · 문서", "GitHub Actions\nself-hosted runner\nOpenAPI · Swagger UI"],
      ["기기", "ESP32 (PlatformIO)\n토양 수분 모듈 E358\n센서 시뮬레이터 (Electron)"],
    ];
    const cw = 3.6, gx = 0.465;
    groups.forEach((g, i) => {
      const x = LM + (i % 3) * (cw + gx), y = 2.1 + Math.floor(i / 3) * 2.3;
      hline(s, x, y, cw, INK);
      txt(s, g[0], x, y + 0.2, cw, 0.35, { size: 13, color: AC, bold: true });
      txt(s, g[1], x, y + 0.65, cw, 1.4, { size: 16, lsm: 1.35 });
    });
  }

  // ── 6. 역할별 서버 ──
  {
    const s = content("서버 구성", "PHP는 화면만, 데이터는 API가 처리한다",
      "일반 구성에서는 PHP 파일 하나가 HTML을 그리면서 DB에도 접속합니다. g-log는 화면, API, 인증, DB를 나눴습니다. 데이터 처리를 API로 분리해서 사용자 화면, ESP32 센서, 어드민이 같은 API를 쓰고, 로그인은 auth 서버 한 곳에서만 처리합니다. 이 서버들은 모두 팀이 직접 운영하는 Jetson 장비 한 대에서 24시간 실행됩니다. 센서가 사용자가 보지 않을 때도 값을 보내기 때문에 서버는 항상 켜져 있어야 합니다.");
    const c1 = LM, c2 = 4.95, c3 = 9.4, w1 = 3.3, w2 = 3.6;
    [["화면 · 기기", c1], ["API · 인증", c2], ["DB", c3]].forEach(([t, x]) => txt(s, t, x, 2.0, 3, 0.3, { size: 12, color: FAINT }));
    const ys = [2.45, 3.75, 5.05], h = 0.95;
    frame(s, c1, ys[0], w1, h, "서비스 WEB", "PHP 8.3 + nginx");
    frame(s, c1, ys[1], w1, h, "ESP32 센서", "측정값 전송");
    frame(s, c1, ys[2], w1, h, "어드민 WEB", "PHP 8.3 + nginx");
    frame(s, c2, ys[0], w2, h, "서비스 API", "NestJS · 3001", { subFont: undefined });
    frame(s, c2, ys[1], w2, h, "auth 서버", "로그인 · 토큰 발급 · 3000");
    frame(s, c2, ys[2], w2, h, "어드민 API", "NestJS · 3002");
    frame(s, c3, ys[0], LM + RW - c3, ys[2] + h - ys[0], "PostgreSQL 17", "auth 스키마 · 계정과 토큰\n\nservice 스키마 · 화분, 센서, 알림, 커뮤니티", { strong: true, subSize: 13 });
    arrow(s, c1 + w1 + 0.08, ys[0] + h / 2, c2 - c1 - w1 - 0.16, 0);
    arrow(s, c1 + w1 + 0.08, ys[1] + h / 2, c2 - c1 - w1 - 0.16, ys[0] - ys[1]);
    arrow(s, c1 + w1 + 0.08, ys[2] + h / 2, c2 - c1 - w1 - 0.16, 0);
    ys.forEach((y) => arrow(s, c2 + w2 + 0.08, y + h / 2, c3 - c2 - w2 - 0.16, 0));
    txt(s, "모든 서버는 팀이 직접 운영하는 Jetson 장비 한 대에서 24시간 돌아간다", LM, 6.3, RW, 0.35, { size: 13, color: GRAY });
  }

  // ── 7. 리버스 프록시 ──
  {
    const s = content("리버스 프록시", "브라우저는 nginx 한 곳에만 접속한다",
      "리버스 프록시는 요청을 대신 받아 뒤의 서버로 넘겨 주는 서버입니다. 브라우저 입장에서는 주소가 하나라서 auth 서버가 발급한 로그인 쿠키가 모든 요청에 실리고, CORS 설정이 필요 없습니다. auth 서버, API, DB의 포트는 서버 내부에만 열려 있어 밖에서 접속할 수 없습니다.");
    frame(s, LM, 3.25, 2.0, 1.0, "브라우저", null, { align: "center" });
    arrow(s, LM + 2.1, 3.75, 0.8, 0);
    frame(s, 3.8, 3.25, 2.0, 1.0, "nginx", null, { align: "center", strong: true });
    const routes = [["/api/auth/*  /api/me  /auth/*", "auth 서버"], ["그 밖의 /api/*", "서비스 API"], ["css · js · 이미지", "nginx가 바로 응답"], ["나머지 주소", "PHP (index.php)"]];
    const rx = 6.6, rh = 0.8, ry = 2.15;
    routes.forEach((r, i) => {
      const y = ry + i * rh;
      arrow(s, 5.9, 3.75, rx - 6.0, y + rh / 2 - 3.75);
    });
    rowsList(s, routes, rx, ry, LM + RW - rx, rh, { lw: 3.3, lsize: 13, lbold: false, lcolor: GRAY, lfont: MONO, rsize: 15, rcolor: INK, rbold: true });
    txt(s, "주소가 하나라서 로그인 쿠키를 모든 서버가 함께 쓰고, 내부 서버는 밖에서 접속할 수 없다", LM, 5.75, RW, 0.4, { size: 15, color: INK });
  }

  // ── 8. 외부 공개 ──
  {
    const s = content("외부 공개", "웹 포트를 열지 않고 Cloudflare Tunnel로 공개한다",
      "일반 구성은 공유기 80번 포트를 열고 공인 IP로 접속합니다. g-log는 서버의 cloudflared가 Cloudflare 쪽으로 먼저 연결을 맺어 두고 그 연결로 요청을 받습니다. 그래서 공유기에 웹 포트를 열지 않아도 되고, Cloudflare가 정식 인증서로 HTTPS를 처리하며, 서버의 공인 IP가 드러나지 않습니다. 포트포워딩은 SSH 같은 관리용 접속과 IP 직접 접속에만 씁니다.");
    flowRow(s, [["브라우저", "parjama-parties.online"], ["Cloudflare", "HTTPS 처리"], ["cloudflared", "서버에서 먼저 연결"], ["web 컨테이너", "127.0.0.1:8080"]], 2.1, 1.1, { strongIdx: 1 });
    txt(s, "Tunnel을 쓰는 이유", LM, 3.8, 5.5, 0.35, { size: 13, color: AC, bold: true });
    txt(s, "공유기에 웹 포트를 열지 않아도 된다\n정식 인증서로 HTTPS가 적용된다\n서버의 공인 IP가 드러나지 않는다", LM, 4.3, 5.5, 1.8, { size: 16, lsm: 1.5 });
    const px = 7.2, pw = LM + RW - px;
    txt(s, "포트포워딩은 관리 · IP 직접 접속에만", px, 3.8, pw, 0.35, { size: 13, color: AC, bold: true });
    rowsList(s, [["80 → 80", "IP 직접 접속"], ["8094 → 9000", "Nginx UI"], ["8095 → 22", "SSH 원격 접속"]], px, 4.3, pw, 0.6, { lw: 2.2, lsize: 14, lbold: false, lfont: MONO, rsize: 15, rcolor: INK });
  }

  // ── 9. 컨테이너 ──
  {
    const s = content("컨테이너", "명령 하나로 DB부터 화면까지 실행된다",
      "모든 서버를 Docker 컨테이너로 실행하고 구성은 docker-compose.yml 한 파일에 적었습니다. 팀원의 Windows PC와 운영 서버에서 같은 버전이 같은 설정으로 실행되고, 운영 서버의 Ubuntu 18.04에 최신 프로그램을 직접 설치하기 어려운 문제도 피합니다. DB가 준비되면 마이그레이션, 그다음 서버 순서로 시작하고, 데이터는 볼륨에 남습니다.");
    hline(s, LM, 2.05, RW, INK);
    txt(s, "$ docker compose up -d --build --wait", LM, 2.25, RW, 0.7, { size: 26, font: MONO, valign: "middle" });
    hline(s, LM, 3.15, RW);
    flowRow(s, [["postgres", "DB 준비 확인"], ["migrate", "테이블 생성 · 변경"], ["auth · api", "응답 확인"], ["web (nginx)", "외부 요청 받음"]], 3.55, 1.05);
    const why = [["같은 환경", "팀원 PC와 운영 서버에서\n같은 버전 · 같은 설정"], ["오래된 서버 OS", "Ubuntu 18.04에 설치하기 어려운\n최신 버전도 그대로 실행"], ["데이터 유지", "DB와 사진은 볼륨에 저장해\n컨테이너를 다시 만들어도 남음"]];
    const cw = 3.6, gx = 0.465;
    why.forEach((w, i) => {
      const x = LM + i * (cw + gx);
      txt(s, w[0], x, 5.1, cw, 0.4, { size: 16, bold: true });
      txt(s, w[1], x, 5.55, cw, 0.8, { size: 13, color: GRAY, lsm: 1.2 });
    });
  }

  // ── 10. 자동 배포 ──
  {
    const s = content("자동 배포", "main에 merge하면 서버가 스스로 배포한다",
      "작업 브랜치에서 dev로 PR을 보내면 CI가 테스트와 빌드를 검사하고, dev를 main에 merge하면 서버 안의 self-hosted runner가 코드를 받아 스택을 다시 빌드합니다. 운영 서버가 내부망이라 GitHub가 서버에 접속할 수 없기 때문에, 서버 안의 runner가 GitHub에서 작업을 받아 옵니다.");
    const steps = [["작업 브랜치", "기능 하나를 개발"], ["dev로 PR", "CI가 테스트 · 빌드 검사"], ["main에 merge", "dev를 거친 코드만 배포"], ["서버 안의 runner", "빌드 · 재시작 · 응답 확인"]];
    const n = 4, gap = 0.45, w = (RW - gap * (n - 1)) / n;
    steps.forEach((st, i) => {
      const x = LM + i * (w + gap);
      txt(s, String(i + 1), x, 2.1, 1, 0.8, { size: 40, bold: true, color: i === 3 ? AC : FAINT, font: "Arial" });
      hline(s, x, 3.05, w, i === 3 ? AC : INK);
      txt(s, st[0], x, 3.25, w, 0.4, { size: 18, bold: true });
      txt(s, st[1], x, 3.75, w, 0.6, { size: 13, color: GRAY });
    });
    txt(s, "서버가 내부망에 있어 GitHub가 접속할 수 없으므로, 서버 안의 runner가 배포 작업을 받아 온다", LM, 4.9, RW, 0.4, { size: 15 });
  }

  // ── 11. OAuth ──
  sec(2);
  {
    const s = content("카카오 OAuth 2.0", "비밀번호를 받지 않고 카카오에서 로그인한다",
      "OAuth 2.0 인가 코드 방식입니다. 사용자는 카카오에서 로그인하고, 카카오는 일회용 인가 코드만 auth 서버로 돌려보냅니다. auth 서버가 그 코드를 토큰으로 바꿔 사용자 정보를 받습니다. 카카오 비밀번호는 g-log 서버로 오지 않습니다. 쓰는 이유는 가입 편의성, 보안, 그리고 표준 인증 방식을 직접 구현해 보는 학습입니다.");
    const cols = [["브라우저", LM], ["auth 서버", 3.7], ["카카오", 6.6]];
    const cw = 2.3;
    cols.forEach(([t, x]) => {
      txt(s, t, x, 2.05, cw, 0.4, { size: 15, bold: true, align: "center" });
      hline(s, x, 2.5, cw, INK);
      s.addShape(pres.shapes.LINE, { x: x + cw / 2, y: 2.5, w: 0, h: 3.9, line: { color: HEX.line, width: 1, dashType: "dash" } });
    });
    const cx = cols.map((c) => c[1] + cw / 2);
    [[0, 1, 3.0, "1  카카오 로그인 클릭"], [1, 2, 3.7, "2  카카오 로그인 화면으로"], [2, 1, 4.4, "3  일회용 인가 코드 전달"], [1, 2, 5.1, "4  코드로 토큰 · 사용자 정보 받기"], [1, 0, 5.8, "5  로그인 완료 (JWT 쿠키)"]].forEach(([a, b, y, t]) => {
      arrow(s, cx[a], y, cx[b] - cx[a], 0, { color: AC });
      txt(s, t, Math.min(cx[a], cx[b]) + 0.1, y - 0.36, 3.4, 0.32, { size: 12 });
    });
    const rx = 9.6, rw = LM + RW - rx;
    txt(s, "쓰는 이유", rx, 2.05, rw, 0.4, { size: 13, color: AC, bold: true });
    [["가입 편의성", "새 비밀번호 없이 바로 가입"], ["보안", "비밀번호를 받지도 저장하지도 않음"], ["학습", "표준 인증 방식을 직접 구현"]].forEach((r, i) => {
      const y = 2.6 + i * 1.2;
      hline(s, rx, y, rw);
      txt(s, r[0], rx, y + 0.15, rw, 0.4, { size: 17, bold: true });
      txt(s, r[1], rx, y + 0.6, rw, 0.4, { size: 13, color: GRAY });
    });
  }

  // ── 12. JWT ──
  {
    const s = content("JWT", "서버가 여러 개라서 세션 대신 토큰을 쓴다",
      "PHP 세션은 세션을 만든 서버만 로그인 상태를 압니다. g-log는 서버가 여러 개이므로 auth 서버가 서명한 토큰(JWT)을 발급하고, 서비스 API와 어드민 API는 같은 비밀키로 서명만 확인합니다. 토큰은 HttpOnly 쿠키라서 브라우저 스크립트가 읽을 수 없고, refresh 토큰은 한 번 쓰면 바뀌며 재사용되면 로그인 전체를 끊습니다.");
    const half = (RW - 0.6) / 2;
    hline(s, LM, 2.05, half, LINE);
    txt(s, "일반 PHP · 세션", LM, 2.25, half, 0.4, { size: 15, bold: true, color: GRAY });
    txt(s, "로그인 상태를 세션을 만든 서버만 안다.\n서버가 늘어나면 세션을 공유해야 한다.", LM, 2.8, half, 1.0, { size: 15, color: GRAY, lsm: 1.4 });
    const jx = LM + half + 0.6;
    hline(s, jx, 2.05, half, AC);
    txt(s, "g-log · JWT", jx, 2.25, half, 0.4, { size: 15, bold: true, color: AC });
    txt(s, "auth 서버가 서명해서 발급하고,\n서비스 API와 어드민 API는 서명만 확인한다.", jx, 2.8, half, 1.0, { size: 15, lsm: 1.4 });
    const facts = [["15분", "access 토큰"], ["14일", "refresh 토큰"], ["HttpOnly", "스크립트가 토큰을 못 읽음"], ["1회용", "refresh 재사용 시 로그인 차단"]];
    const fw = RW / 4;
    hline(s, LM, 4.6, RW);
    facts.forEach((f, i) => {
      const x = LM + i * fw;
      txt(s, f[0], x, 4.85, fw - 0.2, 0.75, { size: 32, bold: true, font: /^[0-9]/.test(f[0]) ? "Arial" : undefined });
      txt(s, f[1], x, 5.65, fw - 0.2, 0.4, { size: 13, color: GRAY });
    });
  }

  // ── 13. DB ──
  {
    const s = content("DB 구조", "DB 하나를 auth와 service 두 스키마로 나눴다",
      "PostgreSQL 하나에 계정과 토큰을 담는 auth 스키마, 화분과 센서와 알림을 담는 service 스키마를 둡니다. 두 스키마 사이에도 실제 외래 키가 있어서, 회원 가입처럼 계정과 프로필을 함께 만드는 작업을 트랜잭션 하나로 묶습니다. 전체 20개 테이블 중 핵심 9개만 보였습니다.");
    const tbl = (x, y, w, name, cols, hl) => {
      const h = 0.42 + cols.length * 0.27 + 0.12;
      s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: BG }, line: { color: hl ? AC : HEX.line, width: hl ? 1.5 : 1 } });
      txt(s, name, x + 0.15, y + 0.06, w - 0.3, 0.32, { size: 12.5, bold: true, font: MONO, valign: "middle" });
      hline(s, x, y + 0.42, w);
      txt(s, cols.join("\n"), x + 0.15, y + 0.5, w - 0.3, cols.length * 0.27, { size: 10.5, font: MONO, color: GRAY });
    };
    txt(s, "auth 스키마", LM, 1.95, 3.6, 0.3, { size: 12, color: FAINT });
    txt(s, "service 스키마", 5.2, 1.95, 6, 0.3, { size: 12, color: FAINT });
    const aw = 3.55;
    tbl(LM, 2.35, aw, "users", ["id · email · role · status"], true);
    tbl(LM, 3.3, aw, "oauth_accounts", ["user_id · provider"]);
    tbl(LM, 4.25, aw, "refresh_tokens", ["user_id · expires_at · used_at"]);
    tbl(LM, 5.2, aw, "device_credentials", ["device_id → service.devices"], true);
    const s1 = 5.2, s2 = 9.05, sw = 3.48;
    tbl(s1, 2.35, sw, "user_profiles", ["user_id → auth.users", "nickname"], true);
    tbl(s1, 3.65, sw, "plants", ["user_id · name", "dry / wet 기준"]);
    tbl(s1, 4.95, sw, "devices", ["serial_number · plant_id", "last_seen_at"], true);
    tbl(s2, 2.35, sw, "notifications", ["user_id · plant_id", "tone · is_read"]);
    tbl(s2, 4.95, sw, "sensor_readings", ["device_id · plant_id", "moisture_percent"]);
    arrow(s, s1, 2.65, -(s1 - LM - aw), 0, { color: AC, width: 2 });
    arrow(s, LM + aw, 5.55, s1 - LM - aw, -0.2, { color: AC, width: 2 });
    arrow(s, s1 + sw / 2, 3.35, 0, 0.3, { noHead: true });
    arrow(s, s1 + sw / 2, 4.65, 0, 0.3, { noHead: true });
    arrow(s, s1 + sw, 2.8, s2 - s1 - sw, 0, { noHead: true });
    arrow(s, s1 + sw, 5.4, s2 - s1 - sw, 0, { noHead: true });
    txt(s, "초록 선: 스키마를 넘는 외래 키", LM, 6.35, RW, 0.3, { size: 12, color: AC });
  }

  // ── 14. TypeORM ──
  {
    const s = content("TypeORM", "테이블을 클래스로 정의하고 세 서버가 공유한다",
      "TypeORM은 DB 테이블을 TypeScript 클래스로 정의하는 ORM입니다. 테이블 정의를 g-log_entities 저장소 한 곳에 두고 auth 서버, 서비스 API, 어드민 API가 서브모듈로 가져다 씁니다. 컬럼 이름 오타는 빌드에서 걸리고, 테이블 변경은 마이그레이션 파일로 남아 배포할 때 자동 실행됩니다. 값은 매개변수로 넘겨 SQL 인젝션을 막고, 복잡한 집계 쿼리만 SQL로 직접 작성합니다.");
    const code = [
      "@Entity({ schema: 'service', name: 'plants' })",
      "export class Plant {",
      "  @PrimaryGeneratedColumn()",
      "  id: number;",
      "",
      "  @Column()",
      "  name: string;",
      "",
      "  @ManyToOne(() => UserProfile)",
      "  user: UserProfile;",
      "}",
    ].join("\n");
    hline(s, LM, 2.05, 5.7, INK);
    txt(s, code, LM, 2.3, 5.7, 3.4, { size: 13, font: MONO, color: "374151" });
    txt(s, "Entity 예시 (요약)", LM, 5.85, 5.7, 0.3, { size: 11, color: FAINT });
    const rx = 7.1, rw = LM + RW - rx;
    [["세 서버가 같은 정의를 공유", "auth · 서비스 API · 어드민 API가 서브모듈로 사용"], ["실행 전에 오류 발견", "컬럼 이름 오타는 빌드에서 걸림"], ["마이그레이션으로 이력 관리", "팀원 PC와 운영 DB의 구조가 늘 같음"], ["SQL 인젝션 방지", "값을 SQL에 이어 붙이지 않고 매개변수로 전달"]].forEach((r, i) => {
      const y = 2.05 + i * 1.0;
      hline(s, rx, y, rw, i === 0 ? INK : LINE);
      txt(s, r[0], rx, y + 0.15, rw, 0.4, { size: 16, bold: true });
      txt(s, r[1], rx, y + 0.55, rw, 0.35, { size: 13, color: GRAY });
    });
  }

  // ── 15. 정리 ──
  sec(3);
  {
    const s = content("핵심 정리", "g-log 서버 구성의 핵심",
      "정리하면, g-log는 과제를 실제 서비스처럼 운영하고, 역할마다 서버를 나눴으며, 모든 구성을 코드로 남겨 같은 명령으로 재현할 수 있게 했습니다. 감사합니다.");
    ["과제를 실제 서비스처럼 24시간 운영한다", "역할마다 서버를 나누고, 로그인은 auth 서버 한 곳에서 처리한다", "모든 구성을 코드로 남겨, 명령 하나로 똑같이 재현한다"].forEach((t, i) => {
      const y = 2.2 + i * 1.1;
      hline(s, LM, y, RW, i === 0 ? INK : LINE);
      txt(s, String(i + 1), LM, y + 0.2, 0.6, 0.6, { size: 24, bold: true, color: AC, font: "Arial" });
      txt(s, t, LM + 0.7, y + 0.2, RW - 0.7, 0.6, { size: 22, valign: "middle" });
    });
  }

  // ── 질의응답 ──
  {
    const s = pres.addSlide({ masterName: "COVER", sectionTitle: section });
    s.addText("감사합니다", { placeholder: "title" });
    s.addText("질문 받겠습니다", { placeholder: "body" });
    hline(s, LM, 6.3, RW);
    txt(s, "서비스  parjama-parties.online", LM, 6.45, 6, 0.35, { size: 13, color: GRAY });
    txt(s, "API 문서  pajama-parties.github.io/g-log_info", 6.53, 6.45, 6, 0.35, { size: 13, color: GRAY, align: "right" });
    s.addNotes("발표를 마치겠습니다. 질문 받겠습니다.");
  }

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
