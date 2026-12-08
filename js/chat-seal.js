/* =========================================================
   💌 쿄냐톡 대사 봉인함 (chat-seal.html)
   ---------------------------------------------------------
   · ㅇㅇㄷ 결과를 붙여 넣으면 내용은 절대 안 보여 주고 숫자만 보여줘요
   · 호감도 단계마다 묶음이 따로 · 「지금 단계」 묶음만 블로그 채팅에 써요
   · 저장: 작업대 저장소 kyonya/kyonya-chat.js (글자를 뒤섞어서 저장 → 저장소를 봐도 못 읽어요)
   · 줄 모양:  [//]: # (키워드|키워드 => 대사 // 대사)
       @인사 = 채팅창 열 때 · @선톡 = 답 없을 때 먼저 · @아침 @낮 @저녁 @밤 @새벽 = 시간대 · * = 아무것도 안 걸릴 때
   ========================================================= */
(() => {
  const $ = id => document.getElementById(id);
  const FILE = 'kyonya/kyonya-chat.js', KEY = 'chatseal';
  const XK = 'kyonya-seal', GUEST = '손님';                    // 손님용 묶음 = 세이 말고 다른 계정으로 로그인했을 때

  /* ---------- 글자 뒤섞기 (블로그 kyonya.js 와 같은 방식) ---------- */
  const enc = obj => {
    const b = new TextEncoder().encode(JSON.stringify(obj));
    let s = ''; b.forEach((c, i) => { s += String.fromCharCode(c ^ XK.charCodeAt(i % XK.length)); });
    return btoa(s);
  };
  const dec = str => {
    const s = atob(str), b = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) ^ XK.charCodeAt(i % XK.length);
    return JSON.parse(new TextDecoder().decode(b));
  };

  /* ---------- 데이터 { cur:'흔들림', st:{ 단계: { re:[[[키워드…],[[대사…]…]]…], tm:{아침:[…]}, def:[[…]], hi:[[…]], at } } } ---------- */
  let D = store.json(KEY, null) || { cur: '', st: {} };
  const save = () => store.setJson(KEY, D);
  const stages = () => Object.keys(D.st).filter(k => k !== GUEST);
  const isGuest = () => document.querySelector('input[name=csWho]:checked').value === 'guest';
  const curStage = () => isGuest() ? GUEST : $('csStage').value.trim();

  // 붙여 넣은 글 → 줄 모으기 (내용은 화면에 안 나와요)
  function parse(text) {
    const out = { re: {}, tm: {}, def: [], hi: [], pk: [], n: 0 };
    String(text || '').replace(/\r/g, '').split('\n').forEach(raw => {
      let l = raw.trim(), m;
      if ((m = l.match(/^\[\/\/\]:\s*#\s*[("'](.*)[)"']\s*$/))) l = m[1].trim();
      else if (!/=>/.test(l)) return;
      const i = l.indexOf('=>'); if (i < 0) return;
      const key = l.slice(0, i).trim(), msgs = l.slice(i + 2).split('//').map(s => s.trim()).filter(Boolean);
      if (!key || !msgs.length) return;
      out.n++;
      if (key === '*') out.def.push(msgs);
      else if (/^@인사/.test(key)) out.hi.push(msgs);
      else if (/^@선톡/.test(key)) out.pk.push(msgs);
      else if (/^@(아침|낮|저녁|밤|새벽)/.test(key)) { const t = key.slice(1, 3).replace(/\s/g, ''); (out.tm[t] = out.tm[t] || []).push(msgs); }
      else {
        const ks = key.split('|').map(s => s.trim()).filter(Boolean).sort().join('|');
        if (ks) (out.re[ks] = out.re[ks] || []).push(msgs);
      }
    });
    return out;
  }
  // 단계에 더하기 / 바꾸기
  function merge(stage, p, replace) {
    const old = replace || !D.st[stage] ? { re: [], tm: {}, def: [], hi: [], pk: [] } : D.st[stage];
    const re = {}; old.re.forEach(([ks, v]) => { re[ks.join('|')] = v.slice(); });
    Object.entries(p.re).forEach(([k, v]) => { re[k] = (re[k] || []).concat(v); });
    const tm = Object.assign({}, old.tm); Object.entries(p.tm).forEach(([k, v]) => { tm[k] = (tm[k] || []).concat(v); });
    D.st[stage] = { re: Object.entries(re).map(([k, v]) => [k.split('|'), v]), tm, def: old.def.concat(p.def), hi: old.hi.concat(p.hi), pk: (old.pk || []).concat(p.pk), at: Date.now() };
    if (!D.cur && stage !== GUEST) D.cur = stage;
    save();
  }
  const count = s => {
    const st = D.st[s]; if (!st) return { re: 0, lines: 0 };
    const lines = st.re.reduce((a, r) => a + r[1].length, 0) + Object.values(st.tm).reduce((a, v) => a + v.length, 0) + st.def.length + st.hi.length + (st.pk || []).length;
    return { re: st.re.length, lines, def: st.def.length, hi: st.hi.length, pk: (st.pk || []).length, tm: Object.values(st.tm).reduce((a, v) => a + v.length, 0) };
  };

  /* ---------- 깃허브 (작업대 저장소) ---------- */
  const b64 = str => { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
  function api(opts = {}) {
    const cfg = store.json('vault.cfg', null) || {}, tok = cfg.token;
    const t = (typeof Repo !== 'undefined' && Repo.info()) || (cfg.owner ? { owner: cfg.owner, repo: 'workshop' } : null);
    if (!tok || !t) throw new Error('깃허브 토큰이 없어요 (🗂 보관함에서 연결)');
    return fetch(`https://api.github.com/repos/${t.owner}/${t.repo}/contents/${FILE}`, { ...opts, cache: 'no-store',
      headers: { Authorization: `Bearer ${tok}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
  }
  const fileText = () => '/* 💌 쿄냐톡 대사 봉인함 — 작업대 「💌 대사 봉인함」이 자동으로 써요 · 내용은 일부러 뒤섞어 뒀어요 (직접 고치지 마세요) */\n' +
    'window.KY = window.KY || {};\nKY.CHAT_SEAL = ' + JSON.stringify({ cur: D.cur, st: Object.fromEntries(Object.entries(D.st).map(([k, v]) => [k, enc(v)])) }) + ';\n';
  async function pull() {
    setSt('☁ 불러오는 중…');
    try {
      const r = await api();
      if (r.status === 404) { setSt(stages().length ? '아직 깃허브엔 없어요 · 💾 저장을 눌러 주세요' : ''); return; }
      if (!r.ok) throw new Error('못 읽었어요 (' + r.status + ')');
      const j = await r.json(), txt = unb64(j.content), m = txt.match(/KY\.CHAT_SEAL\s*=\s*({[\s\S]*});/);
      if (m) { const o = JSON.parse(m[1]); D = { cur: o.cur, st: Object.fromEntries(Object.entries(o.st).map(([k, v]) => [k, dec(v)])) }; save(); }
      setSt('✓ 깃허브랑 맞췄어요', 'ok'); draw();
    } catch (e) { setSt('⚠️ ' + e.message, 'bad'); }
  }
  async function push() {
    setSt('💾 저장 중…');
    try {
      const g = await api(); let sha;
      if (g.ok) sha = (await g.json()).sha; else if (g.status !== 404) throw new Error('못 읽었어요 (' + g.status + ')');
      const r = await api({ method: 'PUT', body: JSON.stringify({ message: `💌 쿄냐톡 대사 (${D.cur})`, content: b64(fileText()), ...(sha ? { sha } : {}) }) });
      if (!r.ok) throw new Error('저장 실패 (' + r.status + ')');
      setSt('✓ 저장했어요 · 블로그엔 1~2분 뒤 반영', 'ok');
    } catch (e) { setSt('⚠️ ' + e.message, 'bad'); }
  }
  const setSt = (t, c) => { $('csSt').textContent = t; $('csSt').className = 'cs-st ' + (c || ''); };

  /* ---------- 화면 ---------- */
  function draw() {
    const ss = stages(), g = count(GUEST);
    $('csGuest').innerHTML = D.st[GUEST]
      ? `<div class="cs-stage"><div class="cs-sn">👥 손님용 <small>세이 말고 다른 계정</small></div><div class="cs-num">✉ 봉인됨 · 반응 <b>${g.re}</b>종 · 대사 <b>${g.lines}</b>줄 <small>(인사 ${g.hi} · 선톡 ${g.pk} · 시간대 ${g.tm} · 아무때나 ${g.def})</small></div><div class="cs-acts"><button class="btn mini white" data-del="${GUEST}">🗑 비우기</button></div></div>`
      : '<div class="empty">👥 손님용 대사가 아직 없어요 · 없으면 예전 기본 대사가 나와요</div>';
    $('csStages').innerHTML = ss.length ? ss.map(s => {
      const c = count(s), on = s === D.cur;
      return `<div class="cs-stage${on ? ' on' : ''}">
        <div class="cs-sn">${on ? '💗 ' : ''}${esc(s)}${on ? ' <small>지금 단계</small>' : ''}</div>
        <div class="cs-num">✉ 봉인됨 · 반응 <b>${c.re}</b>종 · 대사 <b>${c.lines}</b>줄 <small>(인사 ${c.hi} · 선톡 ${c.pk} · 시간대 ${c.tm} · 아무때나 ${c.def})</small></div>
        <div class="cs-acts">${on ? '' : `<button class="btn mini pink" data-cur="${esc(s)}">💗 지금 단계로</button>`}<button class="btn mini white" data-del="${esc(s)}">🗑 비우기</button></div>
      </div>`; }).join('') : '<div class="empty">아직 봉인된 대사가 없어요 ✉</div>';
    $('csStageList').innerHTML = ss.map(s => `<option value="${esc(s)}">`).join('');
    if (!$('csStage').value) $('csStage').value = D.cur || '';
    $('csOoc').value = isGuest() ? OOC_GUEST() : OOC($('csStage').value.trim() || '(지금 호감도 단계)');
    $('csStageRow').hidden = isGuest();
  }
  document.querySelectorAll('input[name=csWho]').forEach(r => r.onchange = draw);
  const onCardClick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.cur) { D.cur = b.dataset.cur; save(); draw(); push(); toast('💗 「' + D.cur + '」 대사로 채팅해요'); }
    if (b.dataset.del) {
      if (!await Modal.confirm(`「${esc(b.dataset.del)}」 단계 대사를 전부 지울까요?<br><small>⚠ 되돌릴 수 없어요 (내용은 끝까지 안 보여요)</small>`, { ok: '지울래요' })) return;
      delete D.st[b.dataset.del]; if (D.cur === b.dataset.del) D.cur = stages()[0] || ''; save(); draw(); push();
    }
  };
  $('csStages').addEventListener('click', onCardClick);
  $('csGuest').addEventListener('click', onCardClick);

  // 붙여넣기 칸 — 글자가 투명해서 안 보이고, 붙이자마자 비워요
  const box = $('csPaste');
  box.addEventListener('paste', e => { e.preventDefault(); take((e.clipboardData || window.clipboardData).getData('text/plain')); });
  box.addEventListener('input', () => { if (box.value) { const v = box.value; box.value = ''; take(v); } });
  async function take(text) {
    box.value = ''; box.blur();
    const stage = curStage();
    if (!stage) { toast('먼저 호감도 단계 이름을 적어 주세요'); $('csStage').focus(); return; }
    const p = parse(text);
    if (!p.n) { Modal.alert('대사 줄을 하나도 못 찾았어요 (｡•́︿•̀｡)<br><small>ㅇㅇㄷ 결과를 「전체 복사」해서 붙여 넣었는지 확인해 주세요</small>'); return; }
    let replace = false;
    if (D.st[stage]) {
      const r = await Modal.open({ title: '💌 봉인하기', html: `<p class="md-msg">「${esc(stage === GUEST ? '👥 손님용' : stage)}」에 이미 대사 ${count(stage).lines}줄이 있어요.</p>`,
        buttons: [{ label: '취소', value: null, cls: 'white' }, { label: '새로 바꾸기', value: 'rep', cls: 'white' }, { label: '➕ 더하기', value: 'add', cls: 'pink', primary: true }] });
      if (!r) return; replace = r === 'rep';
    }
    merge(stage, p, replace); draw();
    toast(`✉ ${p.n}줄 봉인했어요!`);
    push();
  }
  $('csStage').addEventListener('input', draw);
  $('csCopy').onclick = async () => toast(await copyText($('csOoc').value) ? '📋 ㅇㅇㄷ 복사했어요' : '⚠️ 복사 실패');
  $('csPull').onclick = pull;
  $('csPush').onclick = push;

  /* ---------- ㅇㅇㄷ ---------- */
  function OOC(stage) {
    return `[OOC: 쿄냐톡 채팅 대사 뽑기 — 롤플 진행 멈추고 데이터만 출력]
- 상황: 쿄헤이가 세이와 메신저 「쿄냐톡」으로 주고받는 짧은 채팅. 세이가 보낸 말에 쿄헤이가 답장한다.
- 현재 관계·호감도 단계: ${stage}
- 지금까지 롤플에서 나온 관계, 사건, 호칭, 말버릇을 그대로 반영한다. 아직 일어나지 않은 관계 변화나 고백을 앞서 쓰지 않고, 자각 전 감정은 자각한 것처럼 쓰지 않는다.
- 문자 말투: 쿄헤이는 장문을 보낸다. 한 메시지가 2~4문장으로 길고, 이모지를 듬뿍 쓰고, 카오모지(예: (๑•̀ㅂ•́)و✧ (｡•́︿•̀｡) 같은 것)도 자주 섞는다. ㅋㅋ·ㅎㅎ 같은 자음 웃음은 쓰지 않는다.
- 답장이 없어도 먼저 또 보낸다(선톡). @선톡 줄은 상대가 답이 없을 때 이어서 보내는 메시지다.
- 언어: 한국어 메신저 말투.
- 반응 키워드도 직접 정한다: 세이가 보낼 법한 말에 들어 있을 짧은 단어(1~4글자). 여러 개는 | 로 잇는다.
- 출력 형식: 모든 줄을 아래 모양 그대로 쓴다 (화면에 안 보이는 줄).
[//]: # (키워드|키워드 => 대사 // 대사)
  · // 는 메시지를 나눠 보내는 것 (1~4개)
  · 같은 키워드 줄을 여러 번 써도 된다 (그중 랜덤)
  · 키워드 대신 @인사 = 채팅창을 처음 열 때 / @선톡 = 답이 없을 때 먼저 보내는 말 / @아침 @낮 @저녁 @밤 @새벽 = 시간대 / * = 아무 키워드에도 안 걸릴 때
- 분량: 반응 키워드 25종 이상, 줄 60개 이상. @인사 3줄 이상, @선톡 6줄 이상, * 10줄 이상, 시간대마다 2줄 이상.
- 대사 안에 괄호 ( ) 와 큰따옴표 " 는 쓰지 않는다. 한 줄 안에서 줄바꿈하지 않는다.
- 데이터 줄 앞뒤로 제목, 설명, 코드블록을 쓰지 않는다. 맨 마지막 줄에만 「출력되었습니다 ♡」라고 쓴다.
- 다음 표현 사용 금지: 4차원, 순한 4차원, 궤적 계산, 필드 디렉터, 빙썅`;
  }

  function OOC_GUEST() {
    return `[OOC: 쿄냐톡 손님용 채팅 대사 뽑기 — 롤플 진행 멈추고 데이터만 출력]
- 상황: 가짜 포털 「쿄냐통신」 회원이 메신저 「쿄냐톡」으로 쿄헤이에게 말을 건다. 상대는 세이가 아닌 낯선 회원(팬일 수도 있음)이다.
- 쿄헤이는 롤플 속 성격·말투 그대로, 처음 보는 사람을 대하는 거리감으로 답한다. 세이와의 관계나 롤플 속 사적인 일은 드러내지 않는다.
- 문자 말투: 쿄헤이는 장문을 보낸다. 한 메시지가 2~4문장으로 길고, 이모지를 듬뿍 쓰고, 카오모지(예: (๑•̀ㅂ•́)و✧ (｡•́︿•̀｡) 같은 것)도 자주 섞는다. ㅋㅋ·ㅎㅎ 같은 자음 웃음은 쓰지 않는다. 처음 보는 상대라도 이 말투는 그대로, 내용만 거리감 있게.
- 답장이 없어도 먼저 또 보낸다(선톡). @선톡 줄은 상대가 답이 없을 때 이어서 보내는 메시지다.
- 언어: 한국어 메신저 말투.
- 반응 키워드도 직접 정한다: 회원이 보낼 법한 말에 들어 있을 짧은 단어(1~4글자). 여러 개는 | 로 잇는다.
- 출력 형식: 모든 줄을 아래 모양 그대로 쓴다 (화면에 안 보이는 줄).
[//]: # (키워드|키워드 => 대사 // 대사)
  · // 는 메시지를 나눠 보내는 것 (1~4개)
  · 같은 키워드 줄을 여러 번 써도 된다 (그중 랜덤)
  · 키워드 대신 @인사 = 채팅창을 처음 열 때 / @선톡 = 답이 없을 때 먼저 보내는 말 / @아침 @낮 @저녁 @밤 @새벽 = 시간대 / * = 아무 키워드에도 안 걸릴 때
- 분량: 반응 키워드 20종 이상, 줄 45개 이상. @인사 3줄 이상, @선톡 6줄 이상, * 10줄 이상, 시간대마다 2줄 이상.
- 대사 안에 괄호 ( ) 와 큰따옴표 " 는 쓰지 않는다. 한 줄 안에서 줄바꿈하지 않는다.
- 데이터 줄 앞뒤로 제목, 설명, 코드블록을 쓰지 않는다. 맨 마지막 줄에만 「출력되었습니다 ♡」라고 쓴다.
- 다음 표현 사용 금지: 4차원, 순한 4차원, 궤적 계산, 필드 디렉터, 빙썅`;
  }

  draw();
  if (store.json('vault.cfg', null)) pull();
})();
