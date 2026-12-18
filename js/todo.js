/* =========================================================
   📝 할일노트 (todo.html)
   ---------------------------------------------------------
   · 원본: 작업대 저장소 data/todos.json (클로드 코드도 이 파일을 직접 고쳐요)
   · 읽기: 깃허브 API(바로 반영) → 안 되면 사이트의 data/todos.json
   · 쓰기: 🗂 보관함에 넣어 둔 토큰(vault.cfg)으로 깃허브에 저장 · 고치고 2초 뒤 저절로
   · 토큰이 없으면 이 브라우저에만 저장해 뒀다가, 토큰이 생기면 올려요
   · 둘이 동시에 고쳤으면(폰 ↔ 클로드 코드) 할 일마다 더 최근에 고친 쪽으로 합쳐요
   ========================================================= */
(() => {
  const FILE = 'data/todos.json', KEY = 'todo.data';
  const SEC = [
    { v: 'blog', label: '🎀 블로그' },
    { v: 'log',  label: '📜 로그·ㅇㅇㄷ' },
    { v: 'site', label: '🛠 작업대' },
    { v: 'etc',  label: '🍬 기타' },
  ];
  const PRI = [
    { v: 1, label: '⭐ 먼저' },
    { v: 2, label: '🔜 다음' },
    { v: 3, label: '🕐 나중' },
  ];
  const secLabel = v => (SEC.find(s => s.v === v) || { label: v || '기타' }).label;
  const $ = id => document.getElementById(id);

  /* ---------- 데이터 ---------- */
  // D = { note, items:[], sha, dirty, del:[지운 id] }
  let D = store.json(KEY, null) || { note: '', items: [], sha: '', dirty: false, del: [] };
  D.del = D.del || [];
  const save = () => store.setJson(KEY, D);
  const now = () => Date.now();
  const uid = () => 'td' + now().toString(36) + Math.random().toString(36).slice(2, 6);
  const stamp = it => it.up || it.doneAt || it.at || 0;

  const filt = { sec: store.get('todo.sec', 'all'), q: '', done: store.get('todo.done', '') === '1' };
  const fold = store.json('todo.fold', {});

  /* ---------- 깃허브 ---------- */
  const tgt = () => { const cfg = store.json('vault.cfg', null) || {}; const r = (typeof Repo !== 'undefined' && Repo.info()) || (cfg.owner ? { owner: cfg.owner, repo: 'workshop' } : null); return { r, tok: cfg.token || '' }; };
  const enc = str => { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  const dec = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));
  async function api(opts = {}) {
    const { r, tok } = tgt();
    if (!r) throw new Error('저장소를 못 찾았어요');
    const h = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    if (tok) h.Authorization = `Bearer ${tok}`;
    return fetch(`https://api.github.com/repos/${r.owner}/${r.repo}/contents/${FILE}` + (opts.method ? '' : `?t=${now()}`), { ...opts, headers: h, cache: 'no-store' });
  }
  async function pull() {
    try {
      const res = await api();
      if (res.ok) { const j = await res.json(); return { data: JSON.parse(dec(j.content)), sha: j.sha }; }
      if (res.status === 404) return { data: { items: [] }, sha: '' };
    } catch (e) {}
    const r2 = await fetch(FILE + '?t=' + now(), { cache: 'no-store' });   // 깃허브 API가 안 되면 사이트 파일로
    if (!r2.ok) throw new Error('할일노트 파일을 못 읽었어요');
    return { data: await r2.json(), sha: '' };
  }
  // 할 일마다 더 최근에 고친 쪽 · 내가 지운 건 저쪽에서도 지우기
  function merge(remote) {
    const map = new Map((remote.items || []).map(x => [x.id, x]));
    D.items.forEach(x => { const o = map.get(x.id); if (!o || stamp(x) >= stamp(o)) map.set(x.id, x); });
    D.del.forEach(id => map.delete(id));
    D.items = [...map.values()];
    if (remote.note && !D.note) D.note = remote.note;
  }
  const fileText = () => JSON.stringify({ note: D.note || '', items: D.items }, null, 0)
    .replace('{"note"', '{\n"note"').replace(',"items":[', ',\n"items": [\n').replace(/},{"id"/g, '},\n{"id"').replace(/}]}$/, '}\n]\n}\n');

  let busy = false, again = false, timer = 0;
  function state(msg, err) { const s = $('tdState'); s.textContent = msg; s.classList.toggle('err', !!err); }
  async function push() {
    if (busy) { again = true; return; }
    const { tok } = tgt();
    if (!tok) { state('💾 이 브라우저에만 저장 · 🗂 보관함에 토큰을 넣으면 깃허브에 올라가요', true); return; }
    busy = true; state('☁ 저장 중…');
    try {
      for (let tryN = 0; tryN < 3; tryN++) {
        const res = await api({ method: 'PUT', body: JSON.stringify({ message: `📝 할일노트 (${D.items.filter(x => !x.done).length}개 남음)`, content: enc(fileText()), ...(D.sha ? { sha: D.sha } : {}) }) });
        if (res.ok) { D.sha = (await res.json()).content.sha; D.dirty = false; D.del = []; save(); state('☁ 깃허브에 저장됨 ♡'); break; }
        if (res.status === 409 || res.status === 422) { const p = await pull(); merge(p.data); D.sha = p.sha; continue; }   // 저쪽이 먼저 고침 → 합치고 다시
        throw new Error(`저장 실패 (${res.status}) · 토큰에 작업대 저장소 쓰기 권한이 있는지 확인`);
      }
    } catch (e) { state('⚠ ' + e.message, true); }
    busy = false;
    if (again) { again = false; push(); }
  }
  function changed() { D.dirty = true; save(); render(); state('✏ 고침 · 곧 저장해요'); clearTimeout(timer); timer = setTimeout(push, 2000); }

  async function load(quiet) {
    if (!quiet) state('불러오는 중…');
    try {
      const p = await pull();
      if (D.dirty) merge(p.data);            // 못 올린 게 있으면 합쳐서
      else { D.items = p.data.items || []; D.note = p.data.note || ''; D.del = []; }
      D.sha = p.sha; save(); render();
      if (D.dirty) push(); else state(p.sha ? '☁ 깃허브와 같아요 ♡' : '📄 사이트 파일에서 읽음 (몇 분 늦을 수 있어요)');
    } catch (e) { render(); state('⚠ ' + e.message + ' · 이 브라우저에 있던 걸 보여 줘요', true); }
  }

  /* ---------- 그리기 ---------- */
  function visible() {
    const q = filt.q.trim().toLowerCase();
    return D.items.filter(x => (filt.sec === 'all' || x.sec === filt.sec) &&
      (!q || [x.text, x.why, x.cl].join(' ').toLowerCase().includes(q)));
  }
  function render() {
    const all = D.items, open = all.filter(x => !x.done);
    $('tdSum').innerHTML = [['남은 일', open.length], ['⭐ 먼저', open.filter(x => +x.pri === 1).length], ['💻 코드', open.filter(x => x.code).length], ['✅ 끝냄', all.length - open.length]]
      .map(([k, n]) => `<span><b>${n}</b>${k}</span>`).join('');
    $('tdSec').innerHTML = [{ v: 'all', label: '전체' }, ...SEC].map(s => {
      const n = open.filter(x => s.v === 'all' || x.sec === s.v).length;
      return `<button data-sec="${s.v}" class="${filt.sec === s.v ? 'on' : ''}">${s.label} ${n}</button>`;
    }).join('');

    const list = visible().sort((a, b) => (+a.pri || 3) - (+b.pri || 3) || (a.ord || 0) - (b.ord || 0) || stamp(b) - stamp(a));
    const groups = PRI.map(p => ({ id: 'p' + p.v, name: p.label, items: list.filter(x => !x.done && (+x.pri || 3) === p.v) }));
    if (filt.done) groups.push({ id: 'done', name: '✅ 끝낸 것', items: list.filter(x => x.done).sort((a, b) => stamp(b) - stamp(a)) });
    $('tdGroups').innerHTML = groups.map(g => `
      <section class="win td-group${fold[g.id] ? ' fold' : ''}" data-g="${g.id}">
        <div class="win-t${g.id === 'p1' ? ' pink' : ''}"><span>${g.name}<small>${g.items.length}개 · 눌러서 접기</small></span></div>
        <div class="win-b"><div class="td-list">${g.items.length ? g.items.map(card).join('') : '<div class="td-empty">비어 있어요 ♡</div>'}</div></div>
      </section>`).join('');
    $('tdGroups').querySelectorAll('.td-why').forEach(el => { if (el.scrollHeight > 90) el.classList.add('long'); });
  }
  const md = ms => { if (!ms || ms < 1e11) return ''; const d = new Date(ms); return `${d.getMonth() + 1}/${d.getDate()}`; };
  function card(x) {
    return `<div class="td-card${x.done ? ' done' : ''}" data-id="${esc(x.id)}" data-pri="${+x.pri || 3}">
      <input type="checkbox" class="td-ck" ${x.done ? 'checked' : ''} aria-label="끝냈어요">
      <div class="td-head"><div class="td-name">${esc(x.text)}</div>
        <div class="td-btns"><button data-act="edit" title="고치기">✎</button><button data-act="del" title="지우기">✕</button></div></div>
      <div class="td-tags"><i class="s-${esc(x.sec || 'etc')}">${secLabel(x.sec)}</i>${x.code ? '<i class="cd">💻 코드</i>' : ''}${md(x.at) ? `<i class="dt">${md(x.at)} 적음</i>` : ''}${x.done && md(x.doneAt) ? `<i class="dt">· ${md(x.doneAt)} 끝</i>` : ''}</div>
      ${x.why ? `<div class="td-why">${esc(x.why)}</div>` : ''}
      ${x.cl ? `<div class="td-cl">${esc(x.cl)}</div>` : ''}
    </div>`;
  }

  /* ---------- 고치기 · 추가 ---------- */
  async function edit(x) {
    const isNew = !x;
    x = x || { id: uid(), text: '', why: '', cl: '', sec: filt.sec !== 'all' ? filt.sec : 'blog', pri: 2, code: false, done: false, at: now(), ord: 999 };
    const v = await Modal.open({
      title: isNew ? '＋ 할 일 추가' : '✎ 할 일 고치기',
      html: `<div class="td-form">
        <span>할 일</span><input class="tx" name="text" value="${esc(x.text)}" placeholder="한 줄로">
        <span>분류</span><select class="tx" name="sec">${SEC.map(s => `<option value="${s.v}"${x.sec === s.v ? ' selected' : ''}>${s.label}</option>`).join('')}</select>
        <span>순서</span><div class="rd">${PRI.map(p => `<label><input type="radio" name="pri" value="${p.v}"${(+x.pri || 3) === p.v ? ' checked' : ''}> ${p.label}</label>`).join('')}</div>
        <span>코드</span><div class="rd"><label><input type="radio" name="code" value="1"${x.code ? ' checked' : ''}> 💻 코드 작업 필요</label><label><input type="radio" name="code" value="0"${x.code ? '' : ' checked'}> 필요 없음</label></div>
        <span class="full">설명 (왜 · 무엇을)</span><textarea class="tx full" name="why" placeholder="자세한 설명">${esc(x.why || '')}</textarea>
        <span class="full">📌 진행 메모 (어디까지 했는지 · 결정한 것)</span><textarea class="tx full" name="cl" placeholder="예) 12/18 시안 완성 → 고르면 만들기">${esc(x.cl || '')}</textarea>
      </div>`,
      buttons: [{ label: '취소', value: null, cls: 'white' }, { label: isNew ? '추가 ♡' : '저장 ♡', value: 'form', cls: 'pink', primary: true }],
      focus: '[name="text"]'
    });
    if (!v) return;
    const code = v.code === '1';
    if (!String(v.text || '').trim()) { toast('할 일을 한 줄 적어 주세요'); return; }
    Object.assign(x, { text: v.text.trim(), sec: v.sec, pri: +v.pri || 3, code, why: (v.why || '').trim(), cl: (v.cl || '').trim(), up: now() });
    if (isNew) D.items.push(x);
    changed();
  }

  /* ---------- 이벤트 ---------- */
  const byId = id => D.items.find(x => x.id === id);
  $('tdGroups').addEventListener('click', async e => {
    const head = e.target.closest('.td-group > .win-t');
    if (head) { const g = head.parentElement; g.classList.toggle('fold'); fold[g.dataset.g] = g.classList.contains('fold'); store.setJson('todo.fold', fold); return; }
    const cardEl = e.target.closest('.td-card'); if (!cardEl) return;
    const x = byId(cardEl.dataset.id); if (!x) return;
    if (e.target.classList.contains('td-ck')) { x.done = e.target.checked; x.doneAt = x.done ? now() : undefined; x.up = now(); changed(); if (x.done) toast('수고했어요 ♡'); return; }
    if (e.target.closest('.td-why.long')) { e.target.closest('.td-why').classList.remove('long'); return; }
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'edit') edit(x);
    if (act === 'del' && await Modal.confirm(`「${esc(x.text)}」 지울까요?<br><small>끝낸 거면 지우지 말고 체크만 해도 돼요</small>`, { ok: '지우기' })) {
      D.items = D.items.filter(y => y !== x); D.del.push(x.id); changed();
    }
  });
  $('tdSec').addEventListener('click', e => { const b = e.target.closest('[data-sec]'); if (!b) return; filt.sec = b.dataset.sec; store.set('todo.sec', filt.sec); render(); });
  $('tdSearch').addEventListener('input', e => { filt.q = e.target.value; render(); });
  $('tdShowDone').checked = filt.done;
  $('tdShowDone').addEventListener('change', e => { filt.done = e.target.checked; store.set('todo.done', filt.done ? '1' : ''); render(); });
  $('tdAdd').addEventListener('click', () => edit(null));
  $('tdReload').addEventListener('click', () => load());
  $('tdSave').addEventListener('click', () => { clearTimeout(timer); D.dirty = true; save(); push(); });
  window.addEventListener('beforeunload', e => { if (D.dirty) { e.preventDefault(); e.returnValue = ''; } });

  render();
  load();
})();
