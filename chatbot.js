/* 클라우드 주차 상담 챗봇 — 서버 없이 브라우저에서 동작
   답변은 아이디스 클라우드 주차 관제 페이지에 적힌 사실만 사용(message_ledger.json 기준). 모르는 질문은 지어내지 않고 기술상담으로 연결 */
(function () {
  var KB = [
    { who: "입주민", k: ["방문", "손님", "등록", "미리", "방문차", "방문차량"], q: "손님 차를 미리 등록하려면?", a: "입주민 앱(IDIS클라우드주차-입주민)에서 손님이 오는 날짜와 차 번호를 입력하면 돼요. 등록한 차는 그날 도착하면 번호를 읽고 차단기가 열립니다.", src: "입주민 앱 · 방문차량 등록" },
    { who: "입주민", k: ["앱", "다운", "설치", "무료", "요금", "돈", "비용"], q: "입주민 앱은 유료인가요?", a: "입주민 앱은 무료로 내려받을 수 있어요. 앱스토어와 구글 플레이에서 ‘IDIS클라우드주차-입주민’을 찾으면 됩니다.", src: "입주민 앱 무료" },
    { who: "입주민", k: ["앱없", "앱 없", "어르신", "모르", "호출", "보안실", "경비"], q: "앱이 없는 손님은 어떻게 들어오나요?", a: "입구에서 보안실을 호출하면 영상으로 확인한 뒤 열어 줘요. 들어온 뒤에 세대에서 앱으로 등록해 두면 됩니다.", src: "보안실 호출 · 영상 확인" },
    { who: "입주민", k: ["중복", "또", "두번", "다시 등록", "같은 차"], q: "같은 차를 또 등록할 수 있나요?", a: "같은 차 번호는 중복으로 등록할 수 없어요.", src: "중복 등록 불가" },
    { who: "입주민", k: ["차단기", "열기", "열어", "원격", "버튼", "유예", "30초"], q: "앱으로 차단기를 열 수 있나요?", a: "관리사무소가 허용한 경우에만 앱으로 차단기를 열 수 있어요. 한 번 열면 30초 동안 유예 시간이 있습니다.", src: "관리자 허용 시 · 30초 유예" },
    { who: "공통", k: ["인식", "정확", "인식률", "속도", "빠르", "몇초", "1초"], q: "번호 인식은 얼마나 정확하고 빠른가요?", a: "엣지 AI 카메라가 번호를 1초 이내에 읽고, 번호 인식률은 99% 이상이에요.", src: "인식률 99% 이상 · 1초 이내" },
    { who: "공통", k: ["전기차", "충전", "법인", "외교", "국방", "번호판", "파란"], q: "전기차 번호판도 인식하나요?", a: "전기차 · 법인 · 외교 · 국방 번호판도 인식해요. 충전구역 관리에 활용할 수 있습니다.", src: "특수 번호판 인식" },
    { who: "관리사무소", k: ["외부", "무단", "미등록", "기록", "누가", "언제"], q: "외부 차량은 어떻게 관리하나요?", a: "입출차가 기록되고, 등록하지 않은 차는 미등록 차량으로 표시돼요. 관리사무소가 확인한 뒤 열 수 있습니다.", src: "입출차 기록 · 미등록 표시" },
    { who: "관리사무소", k: ["정기권", "입주차량", "세대", "관리자", "웹", "일괄"], q: "입주 차량 · 정기권은 어디서 관리하나요?", a: "관리자 웹에서 세대별 차량과 정기권을 관리해요. 입주 차량은 관리사무소에서 일괄 등록할 수 있습니다.", src: "관리자 웹" },
    { who: "관리사무소", k: ["고장", "장애", "안열", "안 열", "오류", "a/s", "as", "수리"], q: "고장이 나면 어떻게 하나요?", a: "장애가 생기면 원격으로 1차 대응을 해요. 자세한 유지보수 조건은 기술상담에서 안내받으세요.", src: "원격 1차 대응" },
    { who: "관리사무소", k: ["인터넷", "네트워크", "회선", "속도", "mbps", "설치 조건", "준비"], q: "설치하려면 무엇이 필요하나요?", a: "500Mbps 이상 인터넷 연결이 필요해요. 단지 현장 조건은 기술상담에서 함께 확인합니다.", src: "500Mbps 이상 인터넷" },
    { who: "관리사무소", k: ["가격", "견적", "얼마", "도입 비용", "비용", "상담", "문의", "전화"], q: "도입 비용 · 견적은요?", a: "가격은 단지 조건에 따라 달라서 여기서 안내하지 않아요. 기술상담 1644-6440으로 문의해 주세요.", src: "기술상담 연결" }
  ];
  var css = '#cpsbot-btn{position:fixed;right:22px;bottom:22px;z-index:9999;background:#00A2B9;color:#fff;border:0;border-radius:999px;padding:16px 22px;font:700 16px Pretendard,sans-serif;box-shadow:0 10px 28px rgba(0,80,95,.35);cursor:pointer}' +
    '#cpsbot{position:fixed;right:22px;bottom:88px;z-index:9999;width:min(380px,calc(100vw - 32px));height:min(560px,calc(100vh - 120px));background:#fff;border-radius:20px;box-shadow:0 20px 60px rgba(0,30,40,.28);display:none;flex-direction:column;overflow:hidden;font-family:Pretendard,sans-serif;word-break:keep-all}' +
    '#cpsbot.on{display:flex}#cpsbot header{background:#0F1B20;color:#fff;padding:16px 18px}#cpsbot header b{font-size:17px}#cpsbot header p{font-size:12.5px;color:#8ee2ec;margin:4px 0 0}' +
    '#cpsbot .tabs{display:flex;gap:6px;padding:10px 12px;border-bottom:1px solid #e6eef0}#cpsbot .tabs button{flex:1;border:1.5px solid #cfe3e6;background:#fff;border-radius:999px;padding:7px 0;font:600 13.5px Pretendard;cursor:pointer;color:#33494e}#cpsbot .tabs button.on{background:#00A2B9;border-color:#00A2B9;color:#fff}' +
    '#cpsbot .log{flex:1;overflow:auto;padding:14px;background:#F4FAFB}#cpsbot .m{max-width:85%;padding:11px 14px;border-radius:16px;margin:6px 0;font-size:15px;line-height:1.55}#cpsbot .bot{background:#fff;border:1px solid #e1ecee;border-top-left-radius:4px}#cpsbot .me{background:#00A2B9;color:#fff;margin-left:auto;border-top-right-radius:4px}' +
    '#cpsbot .src{display:block;font-size:11.5px;color:#00808f;margin-top:6px;font-weight:600}#cpsbot .chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 2px}#cpsbot .chips button{border:1px solid #bfe3e8;background:#fff;color:#00808f;border-radius:999px;padding:6px 11px;font:600 13px Pretendard;cursor:pointer}' +
    '#cpsbot form{display:flex;gap:8px;padding:10px;border-top:1px solid #e6eef0}#cpsbot input{flex:1;border:1.5px solid #cfe3e6;border-radius:12px;padding:11px 12px;font:15px Pretendard;outline:none}#cpsbot input:focus{border-color:#00A2B9}#cpsbot form button{background:#00A2B9;color:#fff;border:0;border-radius:12px;padding:0 16px;font:700 15px Pretendard;cursor:pointer}' +
    '#cpsbot .note{font-size:11px;color:#8aa0a5;text-align:center;padding:0 10px 8px}';
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var btn = document.createElement("button"); btn.id = "cpsbot-btn"; btn.type = "button"; btn.textContent = "💬 주차 상담 챗봇"; btn.setAttribute("aria-controls", "cpsbot");
  var box = document.createElement("section"); box.id = "cpsbot"; box.setAttribute("aria-label", "클라우드 주차 상담 챗봇");
  box.innerHTML = '<header><b>클라우드 주차 상담</b><p>아이디스 공식 페이지 내용으로만 답해요</p></header>' +
    '<div class="tabs" role="tablist"><button type="button" data-w="입주민" class="on">입주민</button><button type="button" data-w="관리사무소">관리사무소</button></div>' +
    '<div class="log" aria-live="polite"></div><form><input placeholder="예) 앱 없는 손님은요?" aria-label="질문 입력"><button>보내기</button></form><p class="note">포트폴리오용 데모 · 제작 오동욱 · 실제 상담은 1644-6440</p>';
  document.body.appendChild(btn); document.body.appendChild(box);
  var log = box.querySelector(".log"), inp = box.querySelector("input"), who = "입주민";
  function add(html, cls) { var d = document.createElement("div"); d.className = "m " + cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function chips() {
    var list = KB.filter(function (x) { return x.who === who || x.who === "공통"; }).slice(0, 5);
    var d = add("이런 걸 많이 물어봐요", "bot"); var c = document.createElement("div"); c.className = "chips";
    list.forEach(function (x) { var b = document.createElement("button"); b.type = "button"; b.textContent = x.q; b.onclick = function () { ask(x.q); }; c.appendChild(b); });
    d.appendChild(c);
  }
  function score(q, x) { var s = 0, t = q.toLowerCase().replace(/\s+/g, ""); x.k.forEach(function (k) { if (t.indexOf(k.replace(/\s+/g, "")) > -1) s += k.length > 1 ? 2 : 1; }); if (x.who === who) s += .5; return s; }
  function ask(q) {
    add(esc(q), "me");
    var best = null, bs = 0; KB.forEach(function (x) { var s = score(q, x); if (s > bs) { bs = s; best = x; } });
    setTimeout(function () {
      if (best && bs >= 2) add(esc(best.a) + '<span class="src">근거 · 아이디스 클라우드 주차 관제 페이지 — ' + esc(best.src) + "</span>", "bot");
      else add("그 내용은 공식 페이지에서 확인되지 않아 정확히 답할 수 없어요. 기술상담 <b>1644-6440</b>으로 문의해 주세요.", "bot");
    }, 350);
  }
  box.querySelector("form").onsubmit = function (e) { e.preventDefault(); var v = inp.value.trim(); if (v) { ask(v); inp.value = ""; } };
  box.querySelectorAll(".tabs button").forEach(function (b) { b.onclick = function () { box.querySelectorAll(".tabs button").forEach(function (o) { o.classList.remove("on"); }); b.classList.add("on"); who = b.dataset.w; log.innerHTML = ""; add(who === "입주민" ? "안녕하세요! 손님 차 등록, 앱 사용법을 알려 드려요." : "도입 검토 중이신가요? 기능 · 설치 조건을 알려 드려요.", "bot"); chips(); }; });
  btn.onclick = function () { box.classList.toggle("on"); if (box.classList.contains("on") && !log.children.length) { add("안녕하세요! 손님 차 등록, 앱 사용법을 알려 드려요.", "bot"); chips(); } if (box.classList.contains("on")) inp.focus(); };
  window.__cpsbotAsk = ask;
})();
