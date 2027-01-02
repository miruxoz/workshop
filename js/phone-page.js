/* =========================================================
   📱 쿄헤이 폰 (phone.html)
   · 단톡 출력 붙여넣기 → 미리보기 → kyonya/kyonya-line.js 에 저장 (블로그가 읽어요)
   · 토큰은 🗂 보관함 설정(vault.cfg)에 있는 것만 써요
   ========================================================= */
(() => {
  const $ = id => document.getElementById(id);
  const FILE = 'kyonya/kyonya-line.js';
  const HEAD = '/* 📱 쿄헤이 폰 단톡 — 작업대 「📱 쿄헤이 폰」이 자동으로 새로 써요 (직접 안 고쳐도 돼요) */\nwindow.KY = window.KY || {};\nKY.LINE = ';
  const OOC_T = `[OOC] 블루윙스 단톡 출력
지금까지의 로그 이후 시점, 블루윙스 LINE 단체방 대화를 아래 형식 그대로 출력. 아래 형식의 시간은 예시임.

형식 (첫 줄은 반드시 「블루윙스 단톡」):
블루윙스 단톡
날짜: 2014년 ○월 ○일 (요일)
---
[21:15] 이름 | 「일본어 원문」
(한국어 번역)

이름 | 「같은 분에 이어서 보낸 메시지는 시간 없이」
(한국어 번역)

[21:16] 이름 | (사진: 무엇이 찍혔는지)

[21:18] 이름 | (스티커: 어떤 스티커인지)

※ 시스템 메시지
---

규칙:
- 이번 응답은 위 형식의 코드블록 하나만 출력. HUD·상태창·레포트·인터뷰·후기 등 채팅 밖의 내용은 앞뒤 어디에도 출력 금지
- 멤버: 쿄헤이, 레이, 이쿠토, 타케루, 료, 키타가와(매니저 · 소심하고 소시민적, 쿄헤이한테 자주 놀림받음)
- 멤버 전원이 꼭 말할 필요는 없음. 대화 흐름상 자연스러운 사람만 등장
- 한 사람이 메시지를 연달아 여러 개 보내도 됨 (실제 LINE처럼 짧게 끊어 보내기)
- 세이는 이 방에 없음. 세이의 대사·행동·생각은 쓰지 않음 (선수들이 세이 이야기를 하는 건 OK)
- 호칭·말투는 유저노트 규칙을 따를 것. 쿄헤이는 단톡에서도 본심을 숨기고 평소처럼 능청스럽게 굴 것
- 이모지·카오모지: 료와 이쿠토는 절대 쓰지 않음 (글자만). 레이는 카오모지를 자주 씀. 쿄헤이는 카오모지, 이모지 둘 다 자주 씀. 나머지는 자유
- 일본어 원문에 한국어를 섞지 말고, 번역은 자연스러운 한국어 구어로
- 메시지 사이는 빈 줄 하나. 시각은 [시:분]으로 메시지 맨 앞에 붙이되, 직전 메시지와 분이 바뀔 때만 붙이고 같은 분 안의 메시지는 시간 없이 씀. 시각은 앞으로만 흐르고, 실제 LINE처럼 대화 속도에 맞게 자연스럽게 (빠른 대화는 1분에 여러 개, 답이 늦으면 몇 분~몇 시간 비어도 됨).
- 서술문 없이 채팅만. 분량 제한 없이 최대한 길게, 대화가 자연스럽게 끝날 때까지. 같은 농담이나 반응 반복 금지
- 각자 말투·성격 유지, 2014년 일본 폰 느낌
- HTML·마크다운 서식 없이 일반 텍스트로, 전체를 코드블록 하나에 넣어 출력
- 다음 표현 사용 금지: 4차원, 순한 4차원, 궤적 계산, 필드 디렉터, 빙썅`;

  /* 💌 갠톡 (쿄헤이 ↔ 한 사람) · 【상대】 = 복사할 때 고른 캐릭터 이름으로 바뀌어요 */
  const OOC_DM = `[OOC] 쿄헤이 갠톡 출력
지금까지의 로그 이후 시점, 쿄헤이와 【상대】의 LINE 1:1 대화를 아래 형식 그대로 출력. 아래 형식의 시간은 예시임.

형식 (첫 줄은 반드시 「【상대】 갠톡」):
【상대】 갠톡
날짜: 2014년 ○월 ○일 (요일)
---
[21:15] 이름 | 「일본어 원문」
(한국어 번역)

이름 | 「같은 분에 이어서 보낸 메시지는 시간 없이」
(한국어 번역)

[21:16] 이름 | (사진: 무엇이 찍혔는지)

[21:18] 이름 | (스티커: 어떤 스티커인지)
---

규칙:
- 이번 응답은 위 형식의 코드블록 하나만 출력. HUD·상태창·레포트·인터뷰·후기 등 채팅 밖의 내용은 앞뒤 어디에도 출력 금지
- 대화하는 사람: 쿄헤이, 【상대】 (둘만. 다른 사람은 등장하지 않음)【설명】
- 누가 먼저 보내도 됨. 2014년 그 시점에 두 사람이 실제로 주고받을 법한 용건·잡담으로 자연스럽게 시작
- 한 사람이 메시지를 연달아 여러 개 보내도 됨 (실제 LINE처럼 짧게 끊어 보내기)
- 세이는 이 방에 없음. 세이의 대사·행동·생각은 쓰지 않음 (두 사람이 세이 이야기를 하는 건 OK)
- 호칭·말투는 유저노트 규칙을 따를 것. 쿄헤이는 갠톡에서도 본심을 쉽게 드러내지 않고, 상대와의 관계에 맞는 평소 태도를 유지할 것
- 이모지·카오모지: 료와 이쿠토는 절대 쓰지 않음 (글자만). 레이는 카오모지를 자주 씀. 쿄헤이는 카오모지, 이모지 둘 다 자주 씀. 나머지는 자유
- 일본어 원문에 한국어를 섞지 말고, 번역은 자연스러운 한국어 구어로
- 메시지 사이는 빈 줄 하나. 시각은 [시:분]으로 메시지 맨 앞에 붙이되, 직전 메시지와 분이 바뀔 때만 붙이고 같은 분 안의 메시지는 시간 없이 씀. 시각은 앞으로만 흐름
- 서술문 없이 채팅만. 대화가 자연스럽게 끝날 때까지. 같은 농담이나 반응 반복 금지
- 각자 말투·성격 유지, 2014년 일본 폰 느낌
- HTML·마크다운 서식 없이 일반 텍스트로, 전체를 코드블록 하나에 넣어 출력
- 다음 표현 사용 금지: 4차원, 순한 4차원, 궤적 계산, 필드 디렉터, 빙썅`;
  // 방 멤버 줄에 괄호로 적어 둔 그 사람 설명 (예: 키타가와(매니저 · 소심)) → OOC 에 같이
  const descOf = n => { let d = ''; Object.values(rooms()).some(R => { const m = String(R.who || '').match(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[(（]([^)）]*)[)）]')); if (m) { d = m[1].trim(); return true; } }); return d; };
  const oocDm = n => { const d = descOf(n); return OOC_DM.replace(/【상대】/g, n).replace('【설명】', d ? `\n- ${n}: ${d}` : ''); };

  /* 방에 맞춰 OOC 채우기 (첫 줄 이름 · 멤버 줄) */
  const ooc = r => { const R = rooms()[r] || {}, t = R.title || '블루윙스 단톡';
    return OOC_T.replace(/블루윙스 단톡/g, t).replace(/블루윙스 LINE 단체방/, t.replace(/\s*단톡$/, '') + ' LINE 단체방').replace(/- 멤버: .*/, '- 멤버: ' + (R.who || '')); };

  let LIST = [], SET = { av: {}, rooms: {} }, SHA = '', cur = null;
  const rooms = () => (SET.rooms && Object.keys(SET.rooms).length ? SET.rooms : KyPhone.defaults.rooms);
  const p2 = n => String(n).padStart(2, '0');
  const dk = d => `${d[0]}-${p2(d[1])}-${p2(d[2])}`;
  const YK = '日月火水木金土';
  const nice = k => { const [y, m, d] = k.split('-').map(Number); return `${y}.${m}.${d} (${YK[new Date(y, m - 1, d).getDay()]})`; };
  const state = (id, t, bad) => { const e = $(id); e.textContent = t; e.classList.toggle('err', !!bad); };

  /* ---------- 깃허브 ---------- */
  const tgt = () => { const cfg = store.json('vault.cfg', null) || {}; const r = (typeof Repo !== 'undefined' && Repo.info()) || (cfg.owner ? { owner: cfg.owner, repo: 'workshop' } : null); return { r, tok: cfg.token || '' }; };
  const enc = str => { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  const dec = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));
  async function api(opts = {}) {
    const { r, tok } = tgt();
    if (!r) throw new Error('저장소를 못 찾았어요');
    const h = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    if (tok) h.Authorization = `Bearer ${tok}`;
    return fetch(`https://api.github.com/repos/${r.owner}/${r.repo}/contents/${FILE}` + (opts.method ? '' : `?t=${Date.now()}`), { ...opts, headers: h, cache: 'no-store' });
  }
  const fromText = t => { const out = { list: [], set: { av: {}, rooms: {} } };
    String(t).split('\n').forEach(l => { let m;
      if ((m = l.match(/^KY\.LINE\s*=\s*(\[.*\]);?\s*$/))) out.list = JSON.parse(m[1]);
      else if ((m = l.match(/^KY\.LINE_SET\s*=\s*(\{.*\});?\s*$/))) out.set = Object.assign(out.set, JSON.parse(m[1])); });
    return out; };
  const take = o => { LIST = o.list; SET = o.set; window.KY = window.KY || {}; KY.LINE_SET = SET; return LIST; };
  async function pull() {
    try {
      const res = await api();
      if (res.ok) { const j = await res.json(); SHA = j.sha; return take(fromText(dec(j.content))); }
      if (res.status === 404) { SHA = ''; return take({ list: [], set: { av: {}, rooms: {} } }); }
    } catch (e) {}
    const r2 = await fetch(FILE + '?t=' + Date.now(), { cache: 'no-store' });   // 깃허브 API가 안 되면 사이트 파일로
    SHA = '';
    return take(r2.ok ? fromText(await r2.text()) : { list: [], set: { av: {}, rooms: {} } });
  }
  async function push(list, msg, set = SET) {
    const { tok } = tgt();
    if (!tok) throw new Error('🗂 보관함에서 깃허브 토큰을 먼저 설정해 주세요');
    const fresh = await api(); if (fresh.ok) SHA = (await fresh.json()).sha;
    const body = HEAD + JSON.stringify(list.map(({ id, room, d, txt }) => ({ id, room, d, txt }))) + ';\nKY.LINE_SET = ' + JSON.stringify(set) + ';\n';
    const put = await api({ method: 'PUT', body: JSON.stringify({ message: msg, content: enc(body), ...(SHA ? { sha: SHA } : {}) }) });
    if (!put.ok) throw new Error(`저장 실패 (${put.status})`);
    SHA = (await put.json()).content.sha;
  }

  /* ---------- 미리보기 ---------- */
  const prevScr = $('phScr');
  function preview(day) {
    const list = cur ? LIST.filter(x => x.id !== cur.id).concat([cur]) : LIST;
    window.KY = window.KY || {}; KY.LINE_SET = SET;
    KyPhone.mount(prevScr, list.map(x => ({ ...x })), day ? { day, inline: true } : { start: 'home', inline: true });
  }
  function check() {
    const t = $('phIn').value.trim(), sum = $('phSum');
    if (!t) { cur = null; sum.className = 'ph-sum'; sum.textContent = '붙여 넣으면 여기에 날짜 · 메시지 수가 나와요'; preview(); return; }
    const p = KyPhone.parse(t);
    if (!p.date) { cur = null; sum.className = 'ph-sum bad'; sum.innerHTML = '⚠ <b>날짜: 2014년 ○월 ○일</b> 줄을 못 찾았어요'; preview(); return; }
    const d = dk(p.date), who = [...new Set(p.msgs.filter(m => m.who).map(m => m.who))];
    const first = (t.split('\n').find(l => l.trim()) || '').trim(), R = rooms();
    const byTitle = Object.keys(R).find(k => R[k].title && R[k].title === first);   // 첫 줄 이름으로 방 찾기
    if (byTitle && $('phRoom').value !== byTitle) $('phRoom').value = byTitle;
    // 💌 첫 줄 「이름 갠톡」 = 쿄헤이 ↔ 그 사람 1:1 방 (dm:이름)
    const dmM = !byTitle && first.match(/^(.+?)\s*갠톡$/), dm = dmM ? dmM[1].replace(/^쿄헤이\s*[↔&와과,·]?\s*/, '').trim() : '';
    const room = dm ? 'dm:' + dm : ($('phRoom').value && !/^dm:/.test($('phRoom').value) ? $('phRoom').value : 'bw');
    $('phRoom').querySelectorAll('option[data-dm]').forEach(o => o.remove());
    if (dm) { const o = document.createElement('option'); o.value = room; o.dataset.dm = 1; o.textContent = `💌 ${dm} 갠톡`; $('phRoom').appendChild(o); $('phRoom').value = room; }
    else if ($('phRoom').value !== room) $('phRoom').value = room;
    const n = k => p.msgs.filter(m => m.k === k).length;
    cur = { id: room + '-' + d.replace(/-/g, ''), room, d, txt: t };
    const dup = LIST.some(x => x.id === cur.id);
    sum.className = 'ph-sum' + (p.msgs.length ? '' : ' bad');
    sum.innerHTML = `${dm ? '💌' : '💬'} <b>${esc(dm ? dm + ' 갠톡' : (R[room] || {}).name || room)}</b> · 📅 <b>${nice(d)}</b> · 💬 메시지 ${n('t')}개${n('ph') ? ` · 📷 사진 ${n('ph')}` : ''}${n('stk') ? ` · 🧸 스티커 ${n('stk')}` : ''}${n('sys') ? ` · ※ ${n('sys')}` : ''}<br>👥 ${who.map(esc).join(', ') || '(아무도 없음)'}${dup ? '<br>🔁 이 방에 이 날짜 단톡이 이미 있어요 — 저장하면 바꿔요' : ''}`;
    preview(d);
  }
  let tm; $('phIn').addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(check, 250); });

  /* ---------- 목록 ---------- */
  function render() {
    const L = [...LIST].sort((a, b) => a.d < b.d ? 1 : -1);
    $('phList').innerHTML = L.length ? L.map(x => {
      const p = KyPhone.parse(x.txt), last = p.msgs.filter(m => m.k === 't').pop();
      return `<div class="ph-it" data-id="${esc(x.id)}"><span class="d">${nice(x.d)}</span><span class="d" style="font-size:10.5px;color:var(--ink-soft)">${esc(/^dm:/.test(x.room) ? '💌 ' + x.room.slice(3) + ' 갠톡' : (rooms()[x.room] || {}).name || x.room)}</span><span class="s">💬 ${p.msgs.length} · ${esc(last ? last.x : '')}</span>
        <button class="btn white mini" data-act="see">👀 보기</button><button class="btn white mini" data-act="edit">✏ 고치기</button><button class="btn white mini" data-act="del">🗑</button></div>`;
    }).join('') : '<div class="ph-empty">아직 저장된 단톡이 없어요</div>';
  }
  $('phList').onclick = async e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const id = b.closest('[data-id]').dataset.id, it = LIST.find(x => x.id === id); if (!it) return;
    if (b.dataset.act === 'see') { KyPhone.mount(prevScr, LIST.map(x => ({ ...x })), { day: it.d, inline: true }); return; }
    if (b.dataset.act === 'edit') { $('phIn').value = it.txt; check(); $('phIn').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (!confirm(`${nice(it.d)} 단톡을 지울까요? (블로그에서도 사라져요)`)) return;
    try {
      state('phListState', '지우는 중…');
      LIST = await pull(); LIST = LIST.filter(x => x.id !== id);
      await push(LIST, `📱 쿄헤이 폰: ${it.d} 단톡 지움`);
      render(); preview(); state('phListState', '🗑 지웠어요 · 1~2분 뒤 블로그 반영');
    } catch (er) { state('phListState', '⚠ ' + er.message, true); }
  };

  /* ---------- 저장 ---------- */
  $('phSave').onclick = async () => {
    check();
    if (!cur) { toast('먼저 단톡을 붙여 넣어 주세요'); return; }
    const btn = $('phSave'); btn.disabled = true;
    try {
      state('phState', '저장하는 중…');
      LIST = await pull();
      if (LIST.some(x => x.id === cur.id) && !confirm(`${nice(cur.d)} ${/^dm:/.test(cur.room) ? cur.room.slice(3) + ' 갠톡' : '단톡'}이 이미 있어요. 새 걸로 바꿀까요?`)) { state('phState', ''); return; }
      LIST = LIST.filter(x => x.id !== cur.id).concat([{ ...cur }]);
      await push(LIST, `📱 쿄헤이 폰: ${cur.d} 단톡 저장`);
      render(); state('phState', '💾 저장했어요 ♡ 1~2분 뒤 블로그에 나와요'); toast('📱 쿄헤이 폰에 저장했어요');
    } catch (er) { state('phState', '⚠ ' + er.message, true); }
    finally { btn.disabled = false; }
  };
  $('phClear').onclick = () => { $('phIn').value = ''; check(); state('phState', ''); };
  $('phOoc').onclick = async () => { await copyText(ooc($('phOocRoom').value)); toast('📋 단톡 OOC 복사했어요'); };
  $('phDm').onclick = async () => { const n = $('phDmWho').value; if (!n) return toast('갠톡할 캐릭터를 골라 주세요'); toast(await copyText(oocDm(n)) ? `💌 ${n} 갠톡 OOC 복사했어요` : '⚠️ 복사 실패'); };
  $('phRoom').onchange = check;

  /* ---------- ⚙ 폰 설정 (프사 · 방) ---------- */
  const avOf = n => (SET.av || {})[n] || '';
  const people = () => { const s = new Set(Object.keys(KyPhone.defaults.av)); Object.keys(SET.av || {}).forEach(n => s.add(n));
    Object.keys(rooms()).forEach(r => String(rooms()[r].who || '').replace(/[(（][^)）]*[)）]/g, '').split(/[,，、]/).map(x => x.trim()).filter(Boolean).forEach(n => s.add(n))); return [...s]; };
  const LOCAL = {};   // 방금 올린 사진 (깃허브 페이지에 뜨기 전까지 미리보기용)
  const pv = n => { if (LOCAL[n]) return `<img src="${LOCAL[n]}" alt="">`; return KyPhone.avMark(avOf(n) || KyPhone.defaults.av[n] || n.charAt(0)); };
  function drawSet() {
    $('phAvs').innerHTML = people().map(n => `<div class="ph-av" data-n="${esc(n)}"><span class="pv">${pv(n)}</span><b title="${esc(n)}">${esc(n)}</b><button class="btn white mini" data-pick title="갤러리에서 고르고 자르기">🖼 사진</button><button class="btn white mini" data-duser title="기본 프사 (👤)">👤</button><input class="tx" value="${esc(avOf(n))}" placeholder="또는 그림 주소"></div>`).join('');
    const R = rooms();
    $('phRooms').innerHTML = Object.keys(R).map(k => `<div class="ph-rm" data-r="${esc(k)}">
      <span>LINE 방 이름</span><input class="tx" data-f="name" value="${esc(R[k].name || '')}" placeholder="예: ブルーウィングス">
      <span>OOC 첫 줄</span><input class="tx" data-f="title" value="${esc(R[k].title || '')}" placeholder="예: 블루윙스 단톡">
      <span>멤버</span><textarea class="tx" data-f="who" placeholder="쉼표로 · 괄호 안은 성격 설명 (OOC에 그대로)">${esc(R[k].who || '')}</textarea>
      <div class="rf"><span>방 코드: ${esc(k)}${LIST.some(x => x.room === k) ? ` · 단톡 ${LIST.filter(x => x.room === k).length}개` : ''}</span>${k === 'bw' ? '' : '<button class="btn white mini" data-del>🗑 방 지우기</button>'}</div></div>`).join('');
    const opts = Object.keys(R).map(k => `<option value="${esc(k)}">${esc(R[k].title || R[k].name || k)}</option>`).join('');
    ['phOocRoom', 'phRoom'].forEach(id => { const v = $(id).value; $(id).innerHTML = opts; if (v && R[v]) $(id).value = v; });
    const dv = $('phDmWho').value, ps = people().filter(n => !/^(쿄헤이|세이|나|user)$/.test(n));   // 갠톡 상대 (쿄헤이 · 세이 빼고)
    $('phDmWho').innerHTML = '<option value="">💌 갠톡할 캐릭터 고르기</option>' + ps.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('');
    if (dv && ps.includes(dv)) $('phDmWho').value = dv;
  }
  function readSet() {
    const av = {}; document.querySelectorAll('#phAvs .ph-av').forEach(el => { const u = el.querySelector('input').value.trim(); if (u) av[el.dataset.n] = u; });
    const rs = {}; document.querySelectorAll('#phRooms .ph-rm').forEach(el => { const o = {}; el.querySelectorAll('[data-f]').forEach(i => o[i.dataset.f] = i.value.trim()); rs[el.dataset.r] = o; });
    return { av, rooms: rs };
  }
  $('phAvs').addEventListener('input', e => { const it = e.target.closest('.ph-av'); if (!it) return; const u = e.target.value.trim(), n = it.dataset.n; delete LOCAL[n];
    it.querySelector('.pv').innerHTML = KyPhone.avMark(/^https?:/.test(u) || u === 'user' ? u : (KyPhone.defaults.av[n] || n.charAt(0))); });
  /* ---------- 🖼 갤러리에서 고르기 → ✂ 자르기 → 저장소 kyonya/av/ 에 올리기 ---------- */
  const fileIn = document.createElement('input'); fileIn.type = 'file'; fileIn.accept = 'image/*'; fileIn.hidden = true; document.body.appendChild(fileIn);
  let pickFor = '';
  $('phAvs').addEventListener('click', e => { const du = e.target.closest('[data-duser]'); if (du) { const row = du.closest('.ph-av'), n = row.dataset.n; delete LOCAL[n]; row.querySelector('input').value = 'user'; row.querySelector('.pv').innerHTML = KyPhone.avMark('user'); toast('👤 기본 프사로 바꿨어요 · 💾 설정 저장을 눌러 주세요'); return; } });
  $('phAvs').addEventListener('click', e => { const b = e.target.closest('[data-pick], .pv'); if (!b) return; pickFor = b.closest('.ph-av').dataset.n; fileIn.value = ''; fileIn.click(); });
  fileIn.onchange = () => { const f = fileIn.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => crop(rd.result, pickFor); rd.readAsDataURL(f); };
  function crop(src, who) {
    const img = new Image();
    img.onload = () => {
      const V = 260, ov = document.createElement('div'); ov.className = 'ph-crop';
      ov.innerHTML = `<div class="ph-cbox"><div class="ph-ct">✂ ${esc(who)} 프사 자르기 <small>끌어서 옮기고 · 막대로 확대</small></div>
        <div class="ph-cv"><canvas width="${V * 2}" height="${V * 2}"></canvas><i class="ph-cm"></i></div>
        <input type="range" class="ph-cz" min="1" max="4" step="0.01" value="1">
        <div class="ph-cf"><button class="btn white" data-x>그만두기</button><button class="btn pink" data-ok>✔ 이걸로</button></div></div>`;
      document.body.appendChild(ov);
      const cv = ov.querySelector('canvas'), g = cv.getContext('2d'), z = ov.querySelector('.ph-cz');
      const base = Math.max(V / img.width, V / img.height);   // 짧은 쪽이 꽉 차게
      let sc = base, x = (V - img.width * sc) / 2, y = (V - img.height * sc) / 2;
      const clamp = () => { x = Math.min(0, Math.max(V - img.width * sc, x)); y = Math.min(0, Math.max(V - img.height * sc, y)); };
      const draw = () => { clamp(); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, V, V); g.drawImage(img, x, y, img.width * sc, img.height * sc); };
      draw();
      z.oninput = () => { const ns = base * +z.value, cx = V / 2; x = cx - (cx - x) * ns / sc; y = cx - (cx - y) * ns / sc; sc = ns; draw(); };
      let drag = null;
      cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, x, y]; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener('pointermove', e => { if (!drag) return; x = drag[2] + e.clientX - drag[0]; y = drag[3] + e.clientY - drag[1]; draw(); });
      cv.addEventListener('pointerup', () => drag = null);
      cv.addEventListener('wheel', e => { e.preventDefault(); z.value = Math.min(4, Math.max(1, +z.value - e.deltaY * 0.002)); z.oninput(); }, { passive: false });
      const done = () => ov.remove();
      ov.querySelector('[data-x]').onclick = done;
      ov.addEventListener('mousedown', e => { if (e.target === ov) done(); });
      ov.querySelector('[data-ok]').onclick = async () => {
        const out = document.createElement('canvas'), O = 200; out.width = out.height = O;
        const k = O / V, og = out.getContext('2d'); og.fillStyle = '#fff'; og.fillRect(0, 0, O, O);
        og.imageSmoothingQuality = 'high'; og.drawImage(img, x * k, y * k, img.width * sc * k, img.height * sc * k);
        const data = out.toDataURL('image/jpeg', 0.9); done();
        LOCAL[who] = data;
        const row = [...document.querySelectorAll('#phAvs .ph-av')].find(r => r.dataset.n === who);
        if (row) row.querySelector('.pv').innerHTML = `<img src="${data}" alt="">`;
        await upload(who, data);
      };
    };
    img.onerror = () => toast('⚠ 사진을 못 열었어요');
    img.src = src;
  }
  async function upload(who, data) {
    const { r, tok } = tgt();
    if (!tok || !r) { toast('🗂 보관함에서 깃허브 토큰을 먼저 설정해 주세요'); return; }
    const path = `kyonya/av/${Date.now().toString(36)}.jpg`;
    try {
      state('phSetState', '🖼 사진 올리는 중…');
      const res = await fetch(`https://api.github.com/repos/${r.owner}/${r.repo}/contents/${path}`, { method: 'PUT', cache: 'no-store',
        headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', Authorization: `Bearer ${tok}` },
        body: JSON.stringify({ message: `📱 쿄헤이 폰: ${who} 프사`, content: data.split(',')[1] }) });
      if (!res.ok) throw new Error(`사진 올리기 실패 (${res.status})`);
      const url = `https://${r.owner}.github.io/${r.repo}/${path}`;
      const row = [...document.querySelectorAll('#phAvs .ph-av')].find(x => x.dataset.n === who);
      if (row) row.querySelector('input').value = url;
      $('phSetSave').click();   // 설정도 바로 저장
    } catch (er) { state('phSetState', '⚠ ' + er.message, true); }
  }
  $('phAvAdd').onclick = () => { const n = $('phAvNew').value.trim(); if (!n) return; SET = readSet(); if (!(n in SET.av)) SET.av[n] = ''; $('phAvNew').value = '';
    drawSet(); const row = [...document.querySelectorAll('#phAvs .ph-av')].find(x => x.dataset.n === n); if (row) row.querySelector('input').focus(); };
  $('phRoomAdd').onclick = () => { SET = readSet(); let k = 'r' + Date.now().toString(36).slice(-4); SET.rooms[k] = { name: '', title: '', who: '' }; drawSet(); };
  $('phRooms').onclick = e => { const b = e.target.closest('[data-del]'); if (!b) return; const k = b.closest('[data-r]').dataset.r;
    if (LIST.some(x => x.room === k) && !confirm('이 방에 저장된 단톡이 있어요. 방을 지우면 블로그에서 그 단톡이 방 코드 이름으로 보여요. 지울까요?')) return;
    SET = readSet(); delete SET.rooms[k]; drawSet(); };
  $('phSetSave').onclick = async () => {
    const mine = readSet(), btn = $('phSetSave'); btn.disabled = true;
    try { state('phSetState', '저장하는 중…'); await pull(); SET = mine; KY.LINE_SET = SET; await push(LIST, '📱 쿄헤이 폰: 설정 저장', SET);
      drawSet(); render(); check(); state('phSetState', '💾 저장했어요 · 1~2분 뒤 블로그 반영'); toast('⚙ 폰 설정을 저장했어요'); }
    catch (er) { state('phSetState', '⚠ ' + er.message, true); } finally { btn.disabled = false; } };

  /* ---------- 시작 ---------- */
  (async () => {
    preview();
    try { state('phListState', '불러오는 중…'); LIST = await pull(); state('phListState', SHA ? '☁ 깃허브와 같아요' : '📄 사이트 파일에서 읽음'); }
    catch (e) { state('phListState', '⚠ ' + e.message, true); }
    if (!Object.keys(SET.rooms || {}).length) SET.rooms = JSON.parse(JSON.stringify(KyPhone.defaults.rooms));
    drawSet(); render(); check();
  })();
})();
