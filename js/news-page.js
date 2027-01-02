/* =========================================================
   📰 뉴스 페이지 (news.html)
   ---------------------------------------------------------
   · 붙여넣은 기사 → 미리보기 (kyonya/kyonya-news.js 와 같은 모양)
   · 📒 기사 장부: 분야·제목·신문사·날짜·401ch 스레 제목
       localStorage 'news.ledger'  +  보관함 news/ledger.json (비공개 깃허브)
   · 💌 OOC: 분야 + 최근 기사 3개 자동 채우기
   · 📺 401ch로 넘기기: localStorage '2ch.handoff' 에 담고 2ch.html 로
   ========================================================= */
(() => {
  const $ = id => document.getElementById(id);
  const LKEY = 'news.ledger', VPATH = 'news/ledger.json';
  const CATS = [['スポーツ', '스포츠', 'sp'], ['エンター', '연예', 'en'], ['生活', '생활', 'lf']];
  const catOf = c => CATS.find(x => x[0] === c);
  const keyOf = t => String(t || '').replace(/^【[^】]*】/, '').replace(/\s+/g, '').toLowerCase();
  const bare = t => String(t || '').replace(/^【[^】]*】\s*/, '').trim();   // 말머리 뺀 제목

  /* ---------- 장부 { arts: { key: {cat,title,ko,paper,date,ch,updated,del} } } ---------- */
  let L = store.json(LKEY, null) || { arts: {} };
  const live = () => Object.entries(L.arts).filter(([, a]) => !a.del).sort((a, b) => sortKey(b[1]) - sortKey(a[1]));
  function sortKey(a) {   // 이야기 속 날짜 순 (없으면 기록한 순)
    const m = String(a.date || '').match(/(\d{4})\/(\d{1,2})\/(\d{1,2})\D*(\d{1,2})?:?(\d{2})?/);
    return m ? +new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : (a.updated || 0) / 1e3;
  }
  function merge(a, b) {
    const out = { arts: { ...((a && a.arts) || {}) } };
    Object.entries((b && b.arts) || {}).forEach(([k, t]) => { const o = out.arts[k]; if (!o || (t.updated || 0) >= (o.updated || 0)) out.arts[k] = t; });
    return out;
  }
  const saveLocal = () => store.setJson(LKEY, L);

  /* ---------- 보관함 동기화 (2ch 장부와 같은 방식) ---------- */
  let syncT = null, syncing = false;
  const syncMsg = m => { $('nlSync').textContent = m; };
  const hasVault = () => typeof Vault !== 'undefined' && Vault.configured();
  function queueSync() {
    if (!hasVault()) { syncMsg('💾 보관함 연결 안 됨 (이 브라우저에만 저장)'); return; }
    syncMsg('⏳ 보관함에 저장 대기…'); clearTimeout(syncT); syncT = setTimeout(push, 1500);
  }
  async function push() {
    if (syncing) { queueSync(); return; }
    syncing = true; syncMsg('⏳ 보관함에 저장 중…');
    try {
      const next = await Vault.update(VPATH, cur => merge(cur, L), '📰 뉴스 장부', { arts: {} });
      L = merge(L, next); saveLocal(); renderLedger();
      syncMsg('☁ 보관함 저장됨 ' + fmt.dateTime(Date.now()).slice(11));
    } catch (e) { syncMsg('⚠️ 보관함 저장 실패: ' + e.message); }
    syncing = false;
  }
  async function pull() {
    if (!hasVault()) { syncMsg('💾 보관함 연결 안 됨 (이 브라우저에만 저장)'); return; }
    syncMsg('⏳ 보관함에서 불러오는 중…');
    try {
      const r = await Vault.getJson(VPATH);
      if (r) L = merge(L, r.data);
      saveLocal(); renderLedger(); fillOoc(oocCat);
      syncMsg('☁ 보관함과 맞춤 ' + fmt.dateTime(Date.now()).slice(11));
      if (!r || JSON.stringify(r.data) !== JSON.stringify(L)) queueSync();
    } catch (e) { syncMsg('⚠️ 불러오기 실패: ' + e.message); }
  }

  /* ---------- 붙여넣기 → 미리보기 / 장부 ---------- */
  const inEl = $('nwIn');
  const arts = () => Kyn.parse(inEl.value);
  let pickNo = 0;
  const done = {};
  function preview() {
    store.set('news.input', inEl.value);
    const a = arts();
    if (pickNo >= a.length) pickNo = 0;
    $('nwPrev').innerHTML = a.length ? '<div class="kyn-wrap">' + Kyn.render(a) + '</div>' : '<div class="empty">왼쪽에 기사를 붙여넣어 주세요 (｀・ω・´)</div>';
    $('nwPick').innerHTML = a.length < 2 ? '' :
      `<div class="nw-help">📑 기사가 <b>${a.length}개</b>예요 · 블로그엔 <b>기사마다 글 하나씩</b> 올려 주세요 (고른 기사만 복사돼요)</div>` +
      a.map((x, i) => `<label class="nw-pk${i === pickNo ? ' on' : ''}"><input type="radio" name="nwpk" value="${i}"${i === pickNo ? ' checked' : ''}> ${esc(x.title)}${done[keyOf(x.title)] ? ' <b>✓</b>' : ''}</label>`).join('');
    return a;
  }
  function record(say) {
    const a = arts();
    if (!a.length) { if (say) toast('[제목]이 있는 기사가 없어요'); return; }
    const msg = a.map(x => {
      const k = keyOf(x.title), o = L.arts[k] && !L.arts[k].del;
      L.arts[k] = { cat: x.cat, title: x.title, ko: x.ko, paper: x.paper, date: x.date, ch: x.ch, updated: Date.now() };
      const c = catOf(x.cat);
      return `${o ? '🔁 갱신' : '🆕 새로 기록'} · ${c ? c[1] : '분야 없음'} · 「${esc(x.title)}」`;
    });
    saveLocal(); queueSync(); renderLedger(); fillOoc(oocCat);
    $('nwGot').innerHTML = '📒 ' + msg.join('<br>📒 ');
    if (say) toast('📒 장부에 기록했어요!');
  }
  function pickOut() {
    const raw = inEl.value; if (!/\[뉴스\]/.test(raw)) return 0;
    const segs = Kyn.extract(raw); if (!segs.length) return 0;
    const out = segs.join('\n\n');
    const clean = raw.replace(/\r/g, '').split('\n').filter(l => !/^\s*```/.test(l)).join('\n').trim();
    if (out.trim() !== clean) { inEl.value = out; return segs.length; }
    return 0;
  }
  let pT;
  inEl.addEventListener('input', () => { clearTimeout(pT); pT = setTimeout(preview, 250); });
  inEl.addEventListener('paste', () => setTimeout(() => {
    const n = pickOut(); preview(); record(false);
    toast(n ? `✂ 로그에서 뉴스 답변 ${n}개만 골라내서 장부에 기록했어요!` : '📒 장부에 기록했어요!');
  }, 30));
  $('nwRec').addEventListener('click', () => { pickOut(); preview(); record(true); });
  $('nwClear').addEventListener('click', () => { inEl.value = ''; $('nwGot').innerHTML = ''; preview(); });
  $('nwPick').addEventListener('change', e => { if (e.target.name === 'nwpk') { pickNo = +e.target.value; preview(); } });

  const picked = () => arts()[pickNo];
  $('nwPost').addEventListener('click', async () => {
    const all = arts(), x = picked();
    if (!x) return toast('아직 기사가 없어요');
    const ok = await copyText(Kyn.toText(x));   // 📮 블로그 일반 편집기에 그냥 붙여넣기
    if (ok) { done[keyOf(x.title)] = 1; preview(); }
    toast(ok ? (all.length > 1 ? `📋 「${x.title}」만 게시용 복사했어요!` : '📋 복사 완료! 티스토리 일반 편집기에 그냥 붙여넣으면 돼요 ♪') : '복사 실패…');
  });
  const postTitle = x => { const m = String(x.date || '').match(/\d{4}\/(\d{1,2})\/(\d{1,2})/); return (m ? `{${+m[1]}/${+m[2]}} ` : '') + x.title; };
  $('nwTitle').addEventListener('click', async () => {
    const x = picked(); if (!x) return toast('아직 기사가 없어요');
    const t = postTitle(x); toast(await copyText(t) ? '📋 ' + t : '복사 실패…');
  });
  if ($('nwQueue')) $('nwQueue').addEventListener('click', async () => {   // 📮 발행 대기함
    const x = picked(); if (!x) return toast('아직 기사가 없어요');
    if (typeof PQ === 'undefined') return toast('대기함을 못 불러왔어요');
    const m = String(x.date || '').match(/\d{4}\D+(\d{1,2})\D+(\d{1,2})/);
    await PQ.quick({ ty: 'news', t: postTitle(x), c: Kyn.toText(x), d: m ? [+m[1], +m[2]] : null });
  });
  function to2ch(x) {
    store.setJson('2ch.handoff', { news: bare(x.title), thread: x.ch || '', fresh: true, at: Date.now() });
    location.href = '2ch.html';
  }
  $('nwTo2ch').addEventListener('click', () => { const x = picked(); if (!x) return toast('아직 기사가 없어요'); to2ch(x); });

  /* ---------- 📒 장부 화면 ---------- */
  let tab = store.get('news.tab', 'all');
  function renderLedger() {
    const all = live();
    const tabs = [['all', '📰 전체']].concat(CATS.map(c => [c[0], c[1]]));
    if (!tabs.some(t => t[0] === tab)) tab = 'all';
    $('nlTabs').innerHTML = tabs.map(([id, lb]) => `<span class="lg-tab${id === tab ? ' on' : ''}" data-tab="${id}">${esc(lb)} <small>${all.filter(([, a]) => id === 'all' || a.cat === id).length || ''}</small></span>`).join('');
    const rows = all.filter(([, a]) => tab === 'all' || a.cat === tab);
    $('nlList').innerHTML = rows.length ? rows.map(([k, a]) => {
      const c = catOf(a.cat);
      return `<li class="nl-it" data-k="${esc(k)}"><div class="nl-main">
          <div class="nl-top"><span class="nl-cat ${c ? c[2] : ''}">${esc(c ? c[1] : a.cat || '?')}</span><span>${esc(a.date || '')}</span><span>${esc(a.paper || '')}</span></div>
          <div class="nl-title" title="${esc(a.ko || '')}">${esc(a.title)}</div>
          ${a.ch ? `<div class="nl-ch">📺 ${esc(a.ch)}</div>` : ''}
        </div><div class="nl-btns">
          <button class="btn mini white" data-act="2ch">📺 401ch로</button>
          <button class="btn mini white" data-act="del">🗑 지우기</button>
        </div></li>`;
    }).join('') : '<li class="empty">아직 기록된 기사가 없어요</li>';
  }
  $('nlTabs').addEventListener('click', e => { const t = e.target.closest('[data-tab]'); if (!t) return; tab = t.dataset.tab; store.set('news.tab', tab); renderLedger(); });
  $('nlList').addEventListener('click', async e => {
    const b = e.target.closest('[data-act]'), li = e.target.closest('[data-k]'); if (!b || !li) return;
    const k = li.dataset.k, a = L.arts[k];
    if (b.dataset.act === '2ch') to2ch(a);
    if (b.dataset.act === 'del') {
      if (!(await Modal.confirm(`「${esc(a.title)}」을(를) 장부에서 지울까요?`, { ok: '지우기', cancel: '그만' }))) return;
      L.arts[k] = { ...a, del: true, updated: Date.now() }; saveLocal(); queueSync(); renderLedger(); fillOoc(oocCat);
    }
  });

  /* ---------- 💌 OOC ---------- */
  let oocCat = store.get('news.oocCat', '');
  function fillOoc(cat) {
    oocCat = cat || ''; store.set('news.oocCat', oocCat);
    $('oocCats').innerHTML = [['', '🎲 AI한테 맡기기']].concat(CATS.map(c => [c[0], c[1] + ' ' + c[0]]))
      .map(([v, lb]) => `<button class="btn mini white${v === oocCat ? ' on' : ''}" data-cat="${v}">${esc(lb)}</button>`).join('');
    const recent = live().filter(([, a]) => !oocCat || a.cat === oocCat).slice(0, 3).map(([, a]) => bare(a.title)).join(' / ');
    $('oocOut').value = (window.NEWS_OOC || '').replace('{cat}', oocCat).replace('{last}', recent);
  }
  $('oocCats').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) fillOoc(b.dataset.cat); });
  $('oocCopy').addEventListener('click', async () => toast(await copyText($('oocOut').value) ? '📋 OOC 복사했어요 ♡' : '복사 실패…'));

  /* ---------- 시작 ---------- */
  inEl.value = store.get('news.input', '');
  preview(); renderLedger(); fillOoc(oocCat); pull();
})();
