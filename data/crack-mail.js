/* =========================================================
   📮 크랙 로그 우편 (아이폰 사파리 북마크용) — 크랙 로그 백업 v6 바탕
   ---------------------------------------------------------
   · 크랙 채팅방에서 북마크 「📮 로그 우편」을 누르면 이 파일을 불러와요
   · ▶ 시작 → 위로 올라가며 지난 STOP 문장 다음부터 모아요
   · 📮 우편함으로 보내기 → 작업대 우편함(inbox.html) 탭이 열리고 로그를 넘겨줘요
     → 우편함이 깃허브 보관함에 저장 (토큰은 작업대에만 있어요, 이 파일엔 없어요)
   · 다음 STOP 문장은 이 브라우저(크랙 쪽)에 기억해 둬요
   ========================================================= */
(async () => {
  // ▼ 지난 백업 때 받은 '다음 STOP 문장'. 처음부터 전부 백업하려면 "" 로 비워두기
  const INBOX = 'https://miruxoz.github.io';
  const INBOX_URL = INBOX + '/workshop/inbox.html';
  const STOP_KEY = 'ky.crack.stop';
  let STOP = localStorage.getItem(STOP_KEY) || '';
  // ▼ 맨 위에서 이 시간(초) 동안 새 메시지가 안 뜨면 '맨 처음'으로 판단. 중간에 멈추면 늘려 주세요
  const MAX_WAIT = 30;
  // ▼ 사진 이름(캐릭터::감정)에 이 단어가 들어가면 그 사진은 빼고 복사해요. 본문 글자는 안 건드려요
  const NSFW_WORDS = ['성기 삽입 정상위', '성기 삽입 후배위', '유혹'];

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* =========================================================
     🎀 조작 패널 만들기
     ========================================================= */
  document.getElementById('crack-backup-panel')?.remove();   // 전에 띄운 패널이 있으면 지우기

  // 폰트는 페이지에 등록 (패널 안에서 쓰려고)
  if (!document.getElementById('crack-backup-fonts')) {
    const f = document.createElement('style');
    f.id = 'crack-backup-fonts';
    f.textContent = `
      @font-face { font-family: "Mona12"; src: url("https://cdn.jsdelivr.net/gh/MonadABXY/mona-font@main/web/Mona12.woff2") format("woff2"); }
      @font-face { font-family: "ThinMulmaru"; src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2607161321@thinmulmaru/thinmulmaru/ThinMulmaru.woff2') format('woff2'); font-weight: 400; font-display: swap; }`;
    document.head.appendChild(f);
  }

  const host = document.createElement('div');
  host.id = 'crack-backup-panel';
  document.body.appendChild(host);
  const root = host.attachShadow({ mode: 'open' });   // 크랙 화면 디자인과 섞이지 않게 분리
  root.innerHTML = `
  <style>
    /* ===== 색·폰트 (여기만 고치면 전체가 바뀌어요) ===== */
    :host { --ink: #333; --line: #333; --pink: #e07fa3; --pink-bg: #fbeef5; --blue: #5b9bd0; --blue-bg: #d9e9f5; --gray: #999; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    .text-emoji { display: inline-block !important; float: none !important; clear: none !important; height: 1.2em; width: auto; vertical-align: middle; margin: 0 2px; }

    .pn { position: fixed; right: 16px; bottom: 16px; z-index: 2147483647; width: 230px;
          font-family: 'ThinMulmaru', sans-serif; font-size: 12px; line-height: 1.6; color: var(--ink);
          background: #fff; border: 3px double var(--line); box-shadow: 4px 4px 0 var(--blue-bg); text-align: center; }
    .tt { display: flex; align-items: center; justify-content: space-between; padding: 3px 4px 3px 8px;
          font-family: 'Mona12', sans-serif; font-size: 12px; letter-spacing: .1em;
          background: repeating-linear-gradient(90deg, var(--pink-bg) 0 6px, #fff 6px 12px);
          border-bottom: 3px double var(--line);
          text-shadow: 1px 0 #fff,-1px 0 #fff,0 1px #fff,0 -1px #fff,1px 1px #fff,-1px -1px #fff,1px -1px #fff,-1px 1px #fff; }
    .tt b { font-weight: 400; }
    .x { font: inherit; font-size: 10px; width: 18px; height: 18px; cursor: pointer; background: #fff; color: var(--ink);
         border: 1px solid var(--line); box-shadow: inset -2px -2px 0 #ccc, inset 2px 2px 0 #fff; }
    .bd { padding: 8px; display: flex; flex-direction: column; gap: 6px; }

    .st { display: flex; align-items: center; justify-content: center; gap: 6px; }
    .dot { width: 7px; height: 7px; background: var(--pink); animation: blink 1s steps(2) infinite; }
    .st.paused .dot { background: var(--gray); animation: none; }
    .st.done .dot { background: var(--blue); animation: none; }
    @keyframes blink { 50% { opacity: .2; } }
    .cnt { font-family: 'Mona12', sans-serif; font-size: 11px; color: var(--gray); }
    .cnt b { font-weight: 400; font-size: 16px; color: var(--pink); margin: 0 2px; }

    .row { display: flex; gap: 6px; }
    button.btn { flex: 1; font: inherit; font-size: 12px; padding: 4px 2px; cursor: pointer; color: var(--ink);
                 background: var(--blue-bg); border: 1px solid var(--line);
                 box-shadow: inset -2px -2px 0 rgba(0,0,0,.15), inset 2px 2px 0 #fff; }
    button.btn:active { box-shadow: inset 2px 2px 0 rgba(0,0,0,.15), inset -2px -2px 0 #fff; transform: translateY(1px); }
    button.pink { background: var(--pink-bg); }
    button.big { font-size: 13px; padding: 6px 2px; }
    button.wiggle { animation: wiggle .6s steps(2) infinite; }
    @keyframes wiggle { 50% { transform: translateY(-2px); } }

    .res { font-size: 11px; padding: 4px; background: var(--pink-bg); border: 1px solid var(--line); }
    .stopbox { text-align: left; border: 1px solid var(--line); }
    .stopbox small { display: block; font-family: 'Mona12', sans-serif; font-size: 10px; padding: 0 6px; background: var(--blue-bg); border-bottom: 1px solid var(--line); }
    .stopbox code { display: block; font-family: inherit; font-size: 11px; padding: 3px 6px; word-break: break-all; }
    [hidden] { display: none !important; }
  </style>

  <div class="pn">
    <div class="tt"><b>♡ ろぐ ゆうびん ♡</b><button class="x" id="close" title="닫기">✕</button></div>
    <div class="bd">
      <div class="st" id="st"><span class="dot"></span><span id="msg">위로 불러오는 중…</span></div>
      <div id="start">
        <div class="stopbox"><small>📌 여기 다음부터 모아요 (지난 STOP 문장)</small><code id="curStop"></code></div>
        <div class="row" style="margin-top:6px">
          <button class="btn big pink" id="go">▶ 시작</button>
          <button class="btn" id="editStop">✎ 바꾸기</button>
        </div>
      </div>
      <div class="cnt" id="cntRow">메시지<b id="n">0</b>개</div>

      <div class="row" id="run">
        <button class="btn" id="pause">⏸ 일시정지</button>
        <button class="btn pink" id="stop">✋ 여기까지</button>
      </div>

      <div id="ask" hidden>
        <div class="res">맨 위인 것 같은데 멈출 문장을 아직 못 찾았어요 (｡•́︿•̀｡)<br><small>크랙이 느리게 불러오는 중일 수도 있어요</small></div>
        <div class="row" style="margin-top:6px">
          <button class="btn pink" id="more">🔄 더 찾기</button>
          <button class="btn" id="enough">✋ 여기까지</button>
        </div>
      </div>

      <div id="done" hidden>
        <div class="bd" style="padding:0">
          <div class="res" id="res"></div>
          <button class="btn big pink" id="sendLog">📮 우편함으로 보내기</button>
          <button class="btn" id="copyLog">📋 로그 복사</button>
          <div class="stopbox"><small>📌 다음 STOP 문장</small><code id="next"></code></div>
          <button class="btn" id="copyStop">📌 STOP 문장 복사</button>
        </div>
      </div>
    </div>
  </div>`;

  const $ = id => root.getElementById(id);
  const ui = {
    status(text, mode) { $('msg').textContent = text; $('st').className = 'st ' + (mode || ''); },
    count(n) { $('n').textContent = n; }
  };

  // 버튼 눌러서 복사 (브라우저가 막지 않는 방식)
  const clip = async text => {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy'); ta.remove(); return ok;
    }
  };
  const flash = (btn, ok) => {
    const old = btn.dataset.label || (btn.dataset.label = btn.textContent);
    btn.classList.remove('wiggle');
    btn.textContent = ok ? '✨ 복사 완료!' : '⚠️ 복사 실패…';
    setTimeout(() => btn.textContent = old, 1500);
  };

  // 조작 상태 (콘솔에서 __stop = true 로 멈추는 것도 계속 가능)
  const ctl = { pause: false, stop: false };
  window.__stop = false;
  $('close').onclick = () => { ctl.stop = true; host.remove(); };
  $('stop').onclick = () => { ctl.stop = true; };
  $('pause').onclick = () => {
    ctl.pause = !ctl.pause;
    $('pause').textContent = ctl.pause ? '▶ 계속' : '⏸ 일시정지';
    ui.status(ctl.pause ? '일시정지 중' : '위로 불러오는 중…', ctl.pause ? 'paused' : '');
  };

  // ▶ 시작 전: STOP 문장 확인 (✎ 로 바꾸거나 비우면 처음부터)
  const showStop = () => $('curStop').textContent = STOP || '(없음 · 처음부터 전부)';
  showStop();
  $('run').hidden = true; $('cntRow').hidden = true;
  ui.status('준비됐어요', 'paused');
  await new Promise(res => {
    $('go').onclick = res;
    $('editStop').onclick = () => {
      const t = prompt('STOP 문장 (이 문장 다음부터 모아요 · 비우면 처음부터)', STOP);
      if (t === null) return;
      STOP = t.trim(); localStorage.setItem(STOP_KEY, STOP); showStop();
    };
  });
  $('start').hidden = true; $('run').hidden = false; $('cntRow').hidden = false;
  ui.status('위로 불러오는 중…');

  // 📮 우편함 탭 열고 로그 넘겨주기 (버튼 누를 때 열어야 사파리가 안 막아요)
  const send = msg => new Promise(res => {
    const w = window.open(INBOX_URL + '#recv=' + encodeURIComponent(location.origin), 'kyInbox');
    if (!w) return res({ ok: false, msg: '새 탭이 막혔어요 (사파리 팝업 차단 확인)' });
    let done = false, sentOnce = false;
    const fin = v => { if (done) return; done = true; removeEventListener('message', on); clearTimeout(t); res(v); };
    const on = e => {
      if (e.origin !== INBOX || !e.data) return;
      if (e.data.type === 'ky-ready' && !sentOnce) { sentOnce = true; w.postMessage(msg, INBOX); }
      if (e.data.type === 'ky-got') fin(e.data);
    };
    addEventListener('message', on);
    const t = setTimeout(() => fin({ ok: false, msg: '우편함 탭이 대답이 없어요' }), 90000);
  });

  try {
    /* =========================================================
       0. 화면(HTML) → '답변 수정' 형식 글자로 바꾸는 도구들
       ========================================================= */
    const SKIP = 'svg, button, style, script, noscript, [data-search-ignore]';   // 통째로 건너뛸 것
    const BLOCK = new Set(['P', 'DIV', 'SECTION', 'ARTICLE', 'FIGURE', 'UL', 'OL', 'TABLE', 'TR']);   // 한 덩어리로 볼 것

    // *지문* 처럼 기호로 감싸기 (앞뒤 공백은 기호 바깥으로)
    const wrap = (s, mark) => {
      const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
      return m[2] ? m[1] + mark + m[2] + mark + m[3] : s;
    };

    // 사진의 진짜 주소 찾기
    const imgSrc = img => {
      let src = img.getAttribute('src') || '';
      if (!src || src.startsWith('data:')) {
        src = img.dataset.src || (img.getAttribute('srcset') || '').split(/\s+/)[0] || img.currentSrc || src;
      }
      try {
        const u = new URL(src, location.href);
        const inner = u.searchParams.get('url');   // /_next/image?url=진짜주소 형태
        return (u.pathname.includes('_next/image') && inner) ? new URL(inner, location.href).href : u.href;
      } catch (e) { return src; }
    };

    // 상태창 코드블록 글자를 줄 단위로
    const codeText = pre => {
      const lines = [...pre.querySelectorAll('span.line')];
      return (lines.length ? lines.map(l => l.textContent).join('\n') : pre.textContent).replace(/\n+$/, '');
    };

    let skippedImg = 0;
    // 요소 하나를 글자로 바꾸기 (안쪽 요소들도 차례로)
    const conv = node => {
      if (node.nodeType === 3) return node.nodeValue;
      if (node.nodeType !== 1 || node.matches(SKIP)) return '';
      const tag = node.tagName;
      const kids = () => [...node.childNodes].map(conv).join('');

      switch (tag) {
        case 'BR':     return '\n';
        case 'IMG': {
          const alt = node.alt || '';
          if (NSFW_WORDS.some(w => alt.includes(w))) { skippedImg++; return ''; }   // NSFW 사진은 빼기
          return `\n\n![${alt}](${imgSrc(node)})\n\n`;
        }
        case 'PRE':    return '\n\n```\n' + codeText(node) + '\n```\n\n';
        case 'CODE':   return wrap(node.textContent, '`');   // 속마음
        case 'EM':
        case 'I':      return wrap(kids(), '*');             // 지문
        case 'STRONG':
        case 'B':      return wrap(kids(), '**');
        case 'DEL':
        case 'S':      return wrap(kids(), '~~');
        case 'HR':     return '\n\n---\n\n';
        case 'LI': {
          const ol = node.parentElement && node.parentElement.tagName === 'OL';
          const n = [...node.parentElement.children].indexOf(node) + 1;
          return '\n' + (ol ? n + '. ' : '- ') + kids().trim() + '\n';
        }
        case 'BLOCKQUOTE':
          return '\n\n' + kids().trim().split('\n').map(l => '> ' + l).join('\n') + '\n\n';
      }
      if (/^H[1-6]$/.test(tag)) return '\n\n' + '#'.repeat(+tag[1]) + ' ' + kids().trim() + '\n\n';

      const s = kids();
      return BLOCK.has(tag) ? '\n\n' + s + '\n\n' : s;
    };

    // 빈 줄·공백 정리 (상태창 코드블록 안쪽은 그대로)
    const tidy = s => s.split(/(```[\s\S]*?```)/).map((part, i) => i % 2 ? part : part
        .replace(/[ \t]+$/gm, '')
        .replace(/^[ \t]+/gm, '')
      ).join('')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    /* =========================================================
       1. 채팅 스크롤 박스 찾기
       ========================================================= */
    const box = [...document.querySelectorAll('*')]
      .filter(el => el.scrollHeight > el.clientHeight + 50 && /(auto|scroll)/.test(getComputedStyle(el).overflowY))
      .sort((a, b) => b.scrollHeight - a.scrollHeight)[0] || document.scrollingElement;

    /* =========================================================
       2. 위로 자동 스크롤 + 메시지 모으기
       크랙은 맨 위에 닿으면 이전 대화를 조금씩 늦게 불러오고,
       아래쪽 옛 메시지는 화면에서 지우기도 해요.
       그래서 올라가면서 보이는 메시지를 그때그때 글자로 바꿔 모아 둬요.
       ========================================================= */
    const norm = t => (t || '').replace(/\s+/g, '');
    const NSTOP = norm(STOP);
    const store = new Map();   // id → { me, plain, md }
    let order = [];            // 위 → 아래 순서의 id

    // 마크다운 기호를 뺀 글자 (STOP 문장 찾기·만들기용) — 화면 배치를 다시 계산하지 않아서 빨라요
    const unmd = md => md
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/```/g, '')
      .replace(/[*`~]/g, '')
      .replace(/^[ \t]*(#{1,6}[ \t]+|>[ \t]?|-[ \t]+|\d+\.[ \t]+|---$)/gm, '')
      .replace(/\n{3,}/g, '\n\n').trim();

    let rev = null;            // 화면 순서가 DOM 순서와 반대인지 (처음 한 번만 확인)
    let pos = new Map();       // id → order 안의 자리 (빨리 찾으려고)
    let hitStop = false;
    const reindex = () => { pos = new Map(); order.forEach((id, i) => pos.set(id, i)); };

    const grab = () => {
      let groups = [...document.querySelectorAll('[data-message-group-id]')];
      if (rev === null && groups.length > 1)
        rev = groups[0].getBoundingClientRect().top > groups[groups.length - 1].getBoundingClientRect().top;
      if (rev) groups.reverse();
      const ids = [], fresh = [];
      groups.forEach((g, k) => {
        const id = g.getAttribute('data-message-group-id') || ('#' + k + ':' + (g.textContent || '').slice(0, 40));
        ids.push(id);
        if (store.has(id)) return;                      // 이미 모은 메시지는 다시 안 바꿔요
        const body = g.querySelector('.wrtn-markdown') || g;
        const sk0 = skippedImg; const md = tidy(conv(body)); const skip = skippedImg - sk0;
        const plain = unmd(md);
        store.set(id, { me: !!g.querySelector('.border-y'), plain, md, skip });
        fresh.push(id);
        if (NSTOP && norm(plain).includes(NSTOP)) hitStop = true;
      });
      if (!fresh.length) return;
      // 새로 본 id 를 순서에 끼워 넣기 (이미 아는 것 바로 앞에)
      const firstKnown = ids.findIndex(id => pos.has(id));
      if (firstKnown < 0) { order = ids.filter(id => fresh.includes(id)).concat(order); reindex(); return; }
      const freshSet = new Set(fresh);
      const before = ids.slice(0, firstKnown).filter(id => freshSet.has(id));
      const after = ids.slice(firstKnown).filter(id => freshSet.has(id));   // 아래쪽에 새로 생긴 것(드물게)
      order.splice(pos.get(ids[firstKnown]), 0, ...before);
      order.push(...after);
      reindex();
    };
    const found = () => hitStop;

    grab();
    let lastN = order.length, lastH = box.scrollHeight, lastFirst = order[0], idleSince = Date.now();
    ui.count(lastN);

    const waitAsk = () => new Promise(res => {
      $('run').hidden = true; $('ask').hidden = false;
      ui.status('멈출 문장을 아직 못 찾았어요', 'paused');
      $('more').onclick = () => { $('ask').hidden = true; $('run').hidden = false; ui.status('위로 불러오는 중…'); res(true); };
      $('enough').onclick = () => { $('ask').hidden = true; res(false); };
    });

    while (true) {
      if (found()) { ui.status('멈출 문장 발견!'); break; }
      if (ctl.stop || window.__stop) { ui.status('여기까지 복사할게요'); break; }

      // 일시정지 중엔 가만히 기다리기 (기다린 시간은 안 셈)
      if (ctl.pause) { await sleep(200); idleSince = Date.now(); continue; }

      const atTop = box.scrollTop <= 5;
      if (atTop) {
        box.scrollTop = 300;     // 맨 위: 살짝 내렸다가
        await sleep(150);
        box.scrollTop = 0;       // 다시 올려서 '이전 대화 불러오기' 깨우기
        box.dispatchEvent(new WheelEvent('wheel', { deltaY: -600, bubbles: true }));
      } else {
        // 메시지가 화면에 다 남아 있으면 → 맨 위로 바로 점프
        // 빈 공간으로 자리만 잡아 두는 화면이면(안 보이는 메시지를 지움) → 건너뛰지 않게 한 화면씩
        let sum = 0; document.querySelectorAll('[data-message-group-id]').forEach(g => sum += g.offsetHeight);
        if (sum > box.scrollHeight * 0.6) box.scrollTop = 0;
        else box.scrollBy(0, -Math.max(600, box.clientHeight * 0.9));
      }
      window.scrollBy(0, -3000);
      await sleep(atTop ? 600 : 120);
      grab();

      const n = order.length, h = box.scrollHeight, first = order[0];
      if (n > lastN || h !== lastH || first !== lastFirst) {
        lastN = n; lastH = h; lastFirst = first; idleSince = Date.now(); ui.count(n);
        ui.status('위로 불러오는 중…');
      } else if (!atTop) {
        idleSince = Date.now();
      } else {
        const left = MAX_WAIT - Math.floor((Date.now() - idleSince) / 1000);
        if (left <= 0) {
          if (NSTOP && !found()) {             // 멈출 문장이 있는데 못 찾았으면 물어보기
            if (await waitAsk()) { idleSince = Date.now(); continue; }
            ui.status('여기까지 복사할게요'); break;
          }
          ui.status('맨 처음까지 불러왔어요'); break;
        }
        if (left <= MAX_WAIT - 3) ui.status(`더 불러올 게 있나 확인 중… ${left}`);
      }
    }
    $('run').hidden = true;

    /* =========================================================
       4. 모아 둔 메시지 (위→아래 순서)
       plain: STOP 문장 찾기용 / md: 실제로 복사할 내용
       ========================================================= */
    ui.status('정리하는 중…');
    await sleep(50);
    grab();   // 마지막으로 한 번 더
    const msgs = order.map(id => store.get(id)).filter(m => m && (m.plain || m.md));
    ui.count(msgs.length);

    if (!msgs.length) throw new Error('메시지를 못 찾았어요. 채팅방 화면이 맞나요?');

    /* =========================================================
       5. 멈출 문장 이후만 남기기
       ========================================================= */
    let rest = msgs, warn = '';
    if (STOP) {
      const i = msgs.findLastIndex(m => norm(m.plain).includes(NSTOP));
      if (i >= 0) rest = msgs.slice(i + 1);
      else warn = '⚠️ 멈출 문장을 못 찾아서 불러온 전체를 담았어요<br>';
    }
    const out = rest.filter(m => m.md);
    skippedImg = out.reduce((a, m) => a + (m.skip || 0), 0);
    const aiCount = out.filter(m => !m.me).length;

    /* =========================================================
       6. 다음 백업 때 쓸 STOP 문장 (내 메시지 포함, 가장 마지막 메시지 기준)
       ========================================================= */
    const last = msgs[msgs.length - 1].plain;
    const lines = last.split('\n').filter(l => l.trim().length >= 10);
    const next = (lines[lines.length - 1] || last).trim().slice(0, 30);
    window.__next = next;
    $('next').textContent = next;
    $('copyStop').onclick = async e => flash(e.currentTarget, await clip(next));
    console.log('📌 다음 백업 때 STOP에 넣을 문장:', next);

    $('done').hidden = false;

    if (!aiCount) {
      ui.status('새로 백업할 내용이 없어요', 'done');
      $('res').innerHTML = warn + '새 메시지가 없어요 (｡•́︿•̀｡)';
      $('copyLog').hidden = true;
      return;
    }

    /* =========================================================
       7. 복사
       ========================================================= */
    // 메시지마다 경계 표시 줄 붙이기
    const text = out.map(m => `♡━━━━ ${m.me ? 'ME' : 'AI'} ━━━━♡\n${m.md}`).join('\n\n');
    window.__log = text;
    const imgCount = (text.match(/!\[[^\]]*\]\(/g) || []).length;
    const lineCount = text.split('\n').length;
    $('res').innerHTML = `${warn}AI 메시지 <b>${aiCount}</b>개 · 사진 <b>${imgCount}</b>장 · <b>${lineCount}</b>줄` +
      (skippedImg ? `<br><small>NSFW 사진 ${skippedImg}장은 뺐어요</small>` : '');
    $('copyLog').onclick = async e => flash(e.currentTarget, await clip(text));

    const resBase = $('res').innerHTML;
    $('sendLog').classList.add('wiggle');
    ui.status('📮 우편함으로 보내 주세요', 'done');
    $('sendLog').onclick = async () => {
      const btn = $('sendLog');
      btn.classList.remove('wiggle'); btn.disabled = true; btn.textContent = '📮 보내는 중…';
      const r = await send({ type: 'ky-log', text, next, ai: aiCount, img: imgCount, lines: lineCount, room: location.pathname, at: Date.now() });
      btn.disabled = false;
      if (r && r.ok) {
        localStorage.setItem(STOP_KEY, next);   // 잘 들어갔을 때만 다음 STOP 기억
        btn.textContent = '✨ 우편함에 넣었어요!';
        ui.status('우편함에 넣었어요 ♪', 'done');
        $('res').innerHTML = resBase + '<br><small>' + (r.msg || '작업대에서 📥 새로 온 로그로 떠요') + '</small>';
      } else {
        btn.textContent = '📮 다시 보내기';
        ui.status('못 보냈어요 (｡•́︿•̀｡)', 'paused');
        $('res').innerHTML = resBase + '<br><small>⚠️ ' + ((r && r.msg) || '못 보냈어요') + ' · 📋 로그 복사로 옮겨 주세요</small>';
        $('copyLog').classList.add('wiggle');
      }
    };
  } catch (err) {
    console.error(err);
    ui.status('⚠️ ' + err.message, 'paused');
    $('run').hidden = true;
  }
})();
