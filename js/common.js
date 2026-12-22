/* =========================================================
   🎀 공통 도구 (모든 페이지에서 같이 써요)
   ========================================================= */

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// 클립보드에 복사 (안 되면 옛날 방식으로 한 번 더 시도)
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove(); return ok;
  }
}

// 화면 아래에 잠깐 뜨는 알림
function toast(msg) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 1800);
}

// 이 브라우저 안에만 저장하기 (localStorage). 저장이 막힌 환경에서도 에러 안 나게
const store = {
  get(key, fallback = '') { try { const v = localStorage.getItem(key); return v === null ? fallback : v; } catch (e) { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, value); return true; } catch (e) { return false; } },
  remove(key) { try { localStorage.removeItem(key); } catch (e) {} },
  json(key, fallback) { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch (e) { return fallback; } },
  setJson(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { toast('⚠️ 저장 공간이 꽉 찼어요!'); return false; } }
};

// 날짜 표시 도우미
const fmt = {
  date(ts) { const d = new Date(ts); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; },
  dateTime(ts) { const d = new Date(ts); return `${fmt.date(ts)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; },
  jpDate(ts) { const d = new Date(ts); return `${d.getFullYear()}年 ${String(d.getMonth() + 1).padStart(2, '0')}月 ${String(d.getDate()).padStart(2, '0')}日`; },
  ago(ts) {
    const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(ts).setHours(0, 0, 0, 0)) / 86400000);
    return days <= 0 ? '오늘' : days === 1 ? '어제' : `${days}일 전`;
  }
};

/* =========================================================
   💌 모달 팝업 (브라우저 기본 팝업 대신 쓰는 사이트 안 팝업)
   Modal.confirm('지울까요?')            → true / false
   Modal.prompt('제목', [{ name, label, value, placeholder, type }]) → { name: 값 } 또는 null
   Modal.choose('제목', [{ value, label }], 현재값) → 고른 value 또는 null
   ========================================================= */
const Modal = (() => {
  function open({ title = '', html = '', buttons = [{ label: 'OK', value: true }], focus }) {
    return new Promise(resolve => {
      const ov = document.createElement('div');
      ov.className = 'md-overlay';
      ov.innerHTML = `
        <div class="md-box" role="dialog" aria-modal="true">${window.MD_DECO || ''}
          <div class="md-t${title ? '' : ' md-t0'}"><span>${esc(title)}</span><button class="md-x" aria-label="닫기">✕</button></div>
          <div class="md-b">${html}</div>
          <div class="md-f">${buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}">${esc(b.label)}</button>`).join('')}</div>
        </div>`;
      document.body.appendChild(ov);
      const box = ov.querySelector('.md-box');
      const close = v => { ov.remove(); document.removeEventListener('keydown', onKey); resolve(v); };
      const onKey = e => {
        if (e.key === 'Escape') close(null);
        if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); const b = buttons.findIndex(x => x.primary); close(collect(b >= 0 ? b : buttons.length - 1)); }
      };
      const collect = i => {
        const b = buttons[i];
        if (!b || b.value === null) return null;
        if (b.value !== 'form') return b.value;
        const out = {};
        box.querySelectorAll('[name]').forEach(el => out[el.name] = el.type === 'radio' ? (el.checked ? el.value : out[el.name]) : el.type === 'checkbox' ? el.checked : el.value);
        return out;
      };
      ov.addEventListener('mousedown', e => { if (e.target === ov) close(null); });
      ov.querySelector('.md-x').onclick = () => close(null);
      ov.querySelectorAll('.md-f button').forEach(btn => btn.onclick = () => close(collect(+btn.dataset.i)));
      document.addEventListener('keydown', onKey);
      setTimeout(() => (box.querySelector(focus || 'input, textarea, select') || box.querySelector('.md-f .btn:last-child'))?.focus(), 30);
    });
  }

  return {
    open,
    alert: (msg, title = '알림') => open({ title, html: `<p class="md-msg">${msg}</p>`, buttons: [{ label: 'OK ♡', value: true, cls: 'pink', primary: true }] }),
    confirm: (msg, { ok = '네 ♡', cancel = '아니요', title = '확인' } = {}) => open({
      title, html: `<p class="md-msg">${msg}</p>`,
      buttons: [{ label: cancel, value: false, cls: 'white' }, { label: ok, value: true, cls: 'pink', primary: true }]
    }).then(v => v === true),
    prompt: (title, fields, { ok = '저장 ♡', msg = '' } = {}) => open({
      title,
      html: (msg ? `<p class="md-msg">${msg}</p>` : '') + fields.map(f => f.type === 'checkbox'
        ? `<label class="md-field" style="display:flex;flex-direction:row;align-items:center;gap:6px;cursor:pointer"><input name="${f.name}" type="checkbox" ${f.value ? 'checked' : ''} style="width:auto;margin:0;accent-color:#e8a0bb"><span style="margin:0">${esc(f.label || '')}</span></label>`
        : `
        <label class="md-field"><span>${esc(f.label || '')}</span>
          ${f.type === 'textarea'
            ? `<textarea class="tx" name="${f.name}" rows="${f.rows || 4}" placeholder="${esc(f.placeholder || '')}">${esc(f.value || '')}</textarea>`
            : `<input class="tx" name="${f.name}" type="${f.type || 'text'}" value="${esc(f.value || '')}" placeholder="${esc(f.placeholder || '')}" autocomplete="off">`}
        </label>`).join(''),
      buttons: [{ label: '취소', value: null, cls: 'white' }, { label: ok, value: 'form', cls: 'pink', primary: true }]
    }),
    choose: (title, options, current, { ok = '선택 ♡', msg = '' } = {}) => open({
      title,
      html: (msg ? `<p class="md-msg">${msg}</p>` : '') + '<div class="md-choices">' + options.map(o => `
        <label class="md-choice"><input type="radio" name="pick" value="${esc(o.value)}" ${o.value === current ? 'checked' : ''}><span>${esc(o.label)}</span></label>`).join('') + '</div>',
      buttons: [{ label: '취소', value: null, cls: 'white' }, { label: ok, value: 'form', cls: 'pink', primary: true }],
      focus: 'input:checked'
    }).then(v => v && v.pick !== undefined ? v.pick : null)
  };
})();

/* ---------- 페이지 번호 버튼 (◀ 1 … 4 5 6 … 20 ▶) ---------- */
function pagerHtml(page, pages) {
  if (pages <= 1) return '';
  return `<button data-page="${page - 1}" ${page === 1 ? 'disabled' : ''}>◀</button>` +
    Array.from({ length: pages }, (_, i) => i + 1)
      .filter(n => n === 1 || n === pages || Math.abs(n - page) <= 2)
      .map((n, i, arr) => (i && n - arr[i - 1] > 1 ? '<button disabled>…</button>' : '') + `<button data-page="${n}" class="${n === page ? 'on' : ''}">${n}</button>`)
      .join('') +
    `<button data-page="${page + 1}" ${page === pages ? 'disabled' : ''}>▶</button>`;
}

/* =========================================================
   🧭 사이트 메뉴 (드롭다운) — 모든 페이지의 <nav class="menu"> 를 이걸로 바꿔요
   · 메뉴 묶음·순서는 아래 SITE_MENU 만 고치면 돼요
   · [주소, 이름, 같이 켜질 주소들] · ['-', '이름'] = 칸 나누는 작은 제목
   ========================================================= */
const SITE_MENU = [
  { name: '작업대', icon: '🧺', items: [['workbench.html', '🧺 작업대'], ['workbench.html#excerpt', '📸 발췌하기'], ['vault.html', '🗂 보관함', ['view.html']], ['fav.html', '⭐ 즐겨찾기'], ['chat-seal.html', '💌 대사 봉인함'], ['phone.html', '📱 쿄헤이 폰'], ['mail-desk.html', '📮 메일 책상'], ['-', '특별 로그 편집실'], ['journal.html', '📔 일지'], ['news.html', '📰 뉴스'], ['2ch.html', '📺 2ch']] },
  { name: '실험실', icon: '🎨', items: [['lab.html', '🎨 실험실'], ['emoji.html', '🖼 이모지'], ['fonts.html', '🔤 폰트'], ['todo.html', '📝 할일노트', ['sketch.html']], ['cal-deco.html', '🎀 캘린더 다꾸'], ['kim-tpl.html', '🎀 기밀문서 틀']] },
  { name: 'ETC', icon: '🎀', items: [['commands.html', '⌨ 명령어'], ['links.html', '🔗 링크']] },
];
(function siteMenu() {
  const nav = document.querySelector('nav.menu');
  if (!nav) return;
  const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const isOn = it => it[0] === here || (it[2] || []).includes(here);
  nav.classList.add('mn');
  nav.innerHTML = SITE_MENU.map((g, gi) => {
    const cur = g.items.find(it => it[0] !== '-' && isOn(it));
    return `<div class="mn-g${cur ? ' on' : ''}">
      <button type="button" class="mn-h" aria-expanded="false" data-g="${gi}">
        <span class="mn-n">${g.icon} ${esc(g.name)}</span>${cur ? `<small class="mn-cur">${esc(cur[1].replace(/^\S+\s/, ''))}</small>` : ''}<i class="mn-ar">▾</i>
      </button>
      <div class="mn-p" role="menu">
        ${g.items.map(it => it[0] === '-' ? `<span class="mn-sep">${esc(it[1])}</span>` : `<a href="${it[0]}" role="menuitem"${isOn(it) ? ' class="on" aria-current="page"' : ''}>${esc(it[1])}</a>`).join('')}
      </div>
    </div>`;
  }).join('');
  const closeAll = except => nav.querySelectorAll('.mn-g.open').forEach(g => { if (g !== except) { g.classList.remove('open'); g.querySelector('.mn-h').setAttribute('aria-expanded', 'false'); } });
  nav.addEventListener('click', e => {
    const h = e.target.closest('.mn-h');
    if (!h) return;
    const g = h.parentElement;
    closeAll(g);
    const open = g.classList.toggle('open');
    h.setAttribute('aria-expanded', open);
  });
  document.addEventListener('click', e => { if (!nav.contains(e.target)) closeAll(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
})();

/* ---------- ⌫ 백스페이스로 페이지가 뒤로 가는 것 막기 ----------
   (몇몇 브라우저는 글 칸 밖에서 백스페이스를 누르면 이전 페이지로 가 버려요) */
document.addEventListener('keydown', e => {
  if (e.key !== 'Backspace' || e.defaultPrevented) return;
  const t = e.target;
  const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !t.readOnly && !t.disabled);
  if (!typing) e.preventDefault();
}, true);

/* =========================================================
   ⬆ TOP 버튼 · 💾 저장 공간 보기 (모든 페이지 왼쪽 아래 · 오른쪽 아래는 메모 위젯 자리라서)
   · 작업대는 전부 이 브라우저(localStorage)에 저장해요 → 보통 5MB쯤이 한계
   · 80%가 넘으면 페이지 열 때 미리 알려 줘요
   ========================================================= */
const Storage = (() => {
  const LIMIT = 5 * 1024 * 1024;   // 글자 수 기준 대략 한계
  const NAMES = [   // [이름 앞부분, 보이는 이름, 지워도 다시 불러와지는지]
    ['wb.drawer', '🗄 서랍 (담아 둔 로그)'], ['lab.snaps', '🎨 실험실 스냅샷'], ['lab.cur', '🎨 실험실 지금 작업 중'], ['lab.orig', '🎨 실험실 원본'],
    ['lab.imgs', '🖼 실험실 이미지 갤러리'], ['lab.stickers', '🎀 실험실 스티커'], ['lab.snips', '✂ 실험실 코드 조각'], ['lab.repo.', '📦 저장소 폴더 목록', 1],
    ['lab.', '🎨 실험실 설정'], ['emoji.list', '🖼 이모지 목록', 1], ['tpl.list', '🧾 틀 목록', 1], ['journal.tpls', '📔 일지 틀 목록', 1],
    ['journal.', '📔 일지 입력칸'], ['2ch.', '📺 2ch'], ['news.', '📰 뉴스'], ['vault.index', '🗂 보관함 목록', 1], ['vault.cfg', '🔑 보관함 연결 (토큰)'],
    ['caldeco.draft', '🎀 캘린더 다꾸 임시 저장'], ['fav.', '⭐ 즐겨찾기 (보관함에도 있어요)'], ['chatseal', '💌 대사 봉인함 (깃허브에도 있어요)'], ['maildesk', '📮 메일 책상'], ['todo.', '📝 할일노트'], ['sketch.', '📒 옛 스케치북'], ['links.', '🔗 링크'], ['fontlib.', '🔤 폰트'], ['lib:', '🔤 폰트 파일', 1],
    ['wb.', '🧺 작업대 입력칸·설정'], ['meta', '📇 작업대 정보'], ['ed.', '✏ 편집 설정'], ['tpl.', '🧾 틀 설정'], ['repo.', '📦 저장소 설정'], ['xp.', '📸 발췌 설정'], ['ky_', '쿄냐통신 미리보기']
  ];
  const label = k => { const n = NAMES.find(x => k === x[0] || k.startsWith(x[0])); return n ? { name: n[1], cache: !!n[2] } : { name: k, cache: false }; };
  function list() {
    const out = []; let total = 0;
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), v = localStorage.getItem(k) || ''; const n = k.length + v.length; total += n; out.push({ k, n, ...label(k) }); } } catch (e) {}
    return { items: out.sort((a, b) => b.n - a.n), total };
  }
  const kb = n => n >= 1024 * 1024 ? (n / 1024 / 1024).toFixed(2) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB';
  function pct() { return Math.round(list().total / LIMIT * 100); }

  async function show() {
    const { items, total } = list(), p = Math.min(100, Math.round(total / LIMIT * 100));
    const drawer = store.json('wb.drawer', []) || [], up = drawer.filter(x => x.done).length;
    const snaps = store.json('lab.snaps', []) || [];
    const rows = items.slice(0, 14).map(x => {
      const w = Math.max(1, Math.round(x.n / Math.max(items[0].n, 1) * 100));
      let act = '';
      if (x.k === 'wb.drawer') act = `<button class="btn mini pink" data-act="drawer" ${up ? '' : 'disabled'}>올린 글 ${up}개 정리</button>`;
      else if (x.k === 'vault.cfg') act = '';
      else act = `<button class="btn mini white" data-del="${esc(x.k)}">${x.cache ? '비우기' : '지우기'}</button>`;
      return `<div class="sg-row"><div class="sg-n">${esc(x.name)}${x.cache ? ' <small>(다시 불러와져요)</small>' : ''}${x.k === 'lab.snaps' && Array.isArray(snaps) ? ` <small>${snaps.length}개</small>` : ''}${x.k === 'wb.drawer' ? ` <small>${drawer.length}개</small>` : ''}</div>
        <div class="sg-bar"><i style="width:${w}%"></i></div><div class="sg-kb">${kb(x.n)}</div><div class="sg-a">${act}</div></div>`;
    }).join('');
    const html = `<div class="sg-top"><b>${kb(total)}</b> / 약 5MB 사용 중 <span class="${p >= 80 ? 'warn' : ''}">(${p}%)</span></div>
      <div class="sg-all"><i style="width:${p}%" class="${p >= 80 ? 'warn' : ''}"></i></div>
      <div class="sg-list">${rows || '<p class="md-msg">저장된 게 없어요</p>'}</div>
      <p class="sg-hint">💡 큰 것부터 위에 있어요 · 「다시 불러와져요」는 지워도 다음에 저절로 다시 받아 와요 · 지우면 페이지를 새로고침해요</p>`;
    const ov = Modal.open({ title: '💾 저장 공간 보기', html, buttons: [{ label: '닫기', value: null, cls: 'white', primary: true }] });
    setTimeout(() => {
      const box = document.querySelector('.md-box'); if (!box) return;
      box.classList.add('sg-box');
      box.addEventListener('click', async e => {
        const d = e.target.closest('[data-del]'), a = e.target.closest('[data-act="drawer"]');
        if (d) {
          const k = d.dataset.del, l = label(k);
          if (!await Modal.confirm(`「${esc(l.name)}」을(를) 지울까요?` + (l.cache ? '<br><small>다음에 열 때 다시 불러와져요</small>' : '<br><small>⚠ 되돌릴 수 없어요</small>'), { ok: '지울래요' })) return show();
          store.remove(k); toast('🧽 지웠어요'); setTimeout(() => location.reload(), 500);
        }
        if (a) {
          if (document.getElementById('drawerClear')) { document.querySelector('.md-overlay .md-x')?.click(); document.getElementById('drawerClear').click(); return; }
          if (!await Modal.confirm(`✓ 올렸어요 표시한 글 ${up}개를 서랍에서 지울까요?<br><small>💾 보관함에 저장한 건 깃허브에 그대로 남아요</small>`, { ok: '정리할래요' })) return show();
          store.setJson('wb.drawer', drawer.filter(x => !x.done)); toast('🧽 정리했어요'); setTimeout(() => location.reload(), 500);
        }
      });
    }, 30);
    return ov;
  }
  return { list, pct, show, kb };
})();

/* ---------- 💾 작업실 한 번에 백업 (위젯 「저장 공간」 칸) ----------
   · 이 브라우저에 저장된 것 전부를 파일 하나(.json)로 받기 / 불러오기
   · 🔑 보관함 토큰(vault.cfg)은 절대 안 넣어요 · 다시 받아 오는 캐시(폰트 파일·저장소 목록 등)도 빼요
   · 불러오기: 「합치기」 = 없는 것만 채우고 목록(id 있는 것)은 둘 다 남기기 / 「덮어쓰기」 = 백업 때 상태로 */
const Backup = (() => {
  const SKIP = ['vault.cfg', 'vault.index', 'lab.repo.', 'lib:', 'emoji.list', 'tpl.list', 'journal.tpls', 'ky_'];
  const skip = k => SKIP.some(x => k === x || k.startsWith(x));
  const isList = v => Array.isArray(v) && v.length > 0 && v.every(x => x && typeof x === 'object' && x.id != null);
  const day = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`; };
  function pack() {
    const keys = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!skip(k)) keys[k] = localStorage.getItem(k); }
    return { app: 'kyonya-workshop', v: 1, at: Date.now(), keys };
  }
  function download() {   // 파일 이름은 영어로 (한글 이름은 브라우저에 따라 깨져요)
    const d = pack(), txt = JSON.stringify(d), n = Object.keys(d.keys).length;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
    a.download = `workshop-backup_${day()}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast(`💾 ${n}가지 · ${Storage.kb(txt.length)} 백업 파일을 받았어요`);
  }
  const pick = () => new Promise(res => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = () => res(i.files[0] || null); i.click();
  });
  async function restore() {
    const f = await pick(); if (!f) return;
    let d; try { d = JSON.parse(await f.text()); } catch (e) { return Modal.alert('⚠️ 백업 파일을 못 읽었어요'); }
    if (!d || d.app !== 'kyonya-workshop' || !d.keys) return Modal.alert('⚠️ 작업실 백업 파일이 아니에요');
    const keys = Object.entries(d.keys).filter(([k]) => !skip(k));
    const when = new Date(d.at).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' });
    const how = await Modal.choose('⬆ 백업 불러오기', [
      { value: 'merge', label: '🤝 합치기 — 지금 것은 그대로 두고, 없는 것만 채워요 (서랍·스티커 같은 목록은 둘 다 남겨요)' },
      { value: 'over', label: '⏪ 덮어쓰기 — 백업했을 때 상태로 되돌려요 (지금 것 중 겹치는 건 바뀌어요)' }
    ], 'merge', { ok: '불러오기', msg: `<b>${esc(when)}</b> 에 만든 백업 · ${keys.length}가지<br><small>🔑 보관함 연결은 그대로 둬요</small>` });
    if (!how) return;
    let n = 0, fail = 0;
    keys.forEach(([k, v]) => {
      try {
        const cur = localStorage.getItem(k);
        if (how === 'over' || cur == null) { if (cur !== v) { localStorage.setItem(k, v); n++; } return; }
        let L, R; try { L = JSON.parse(cur); R = JSON.parse(v); } catch (e) { return; }
        if (isList(L) && isList(R)) {
          const seen = new Set(L.map(x => x.id)), add = R.filter(x => !seen.has(x.id));
          if (add.length) { localStorage.setItem(k, JSON.stringify(L.concat(add))); n++; }
        }
      } catch (e) { fail++; }
    });
    if (fail) await Modal.alert(`⚠️ ${fail}가지는 저장 공간이 모자라서 못 넣었어요<br><small>💽 정리하기로 공간을 비우고 다시 해 주세요</small>`);
    toast(n ? `⬆ ${n}가지를 불러왔어요! 새로고침할게요` : '바뀐 게 없어요 (이미 다 있어요)');
    if (n) setTimeout(() => location.reload(), 900);
  }
  return { pack, download, restore };
})();

(function floatBtns() {
  const st = document.createElement('style');
  st.textContent = `
    .wbf-btns{position:fixed;left:14px;bottom:14px;z-index:900;padding:0;border:0;background:none;display:flex;flex-direction:column;gap:6px}
    .wbf-btns button{width:42px;height:42px;padding:0;font:11px/1.1 var(--title-font,Mona12);background:#fff;border:1px solid var(--line,#333);box-shadow:2px 2px 0 var(--pink-bg,#fbeef5);cursor:pointer;color:#333}
    .wbf-btns button:hover{background:var(--pink-pale,#fff6fa)}
    .wbf-btns button.warn{background:#ffe3ea;border-color:#e07fa3;color:#b4436f}
    .wbf-btns .wbf-top{opacity:0;pointer-events:none;transition:opacity .2s}
    .wbf-btns .wbf-top.on{opacity:1;pointer-events:auto}
    .sg-box{width:min(620px,94vw)!important;max-width:none!important}
    .sg-top{font-size:13px;margin-bottom:6px}.sg-top b{font-size:16px}.sg-top .warn{color:#d3446f}
    .sg-all{height:10px;border:1px solid #333;background:#fff;margin-bottom:12px}.sg-all i{display:block;height:100%;background:#9fd3f0}.sg-all i.warn{background:#f2a0bb}
    .sg-list{display:flex;flex-direction:column;gap:6px;max-height:52vh;overflow:auto}
    .sg-row{display:grid;grid-template-columns:minmax(0,1.6fr) 1fr 58px auto;gap:8px;align-items:center;font-size:12px}
    .sg-n{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sg-n small{color:#999;font-size:10px}
    .sg-bar{height:8px;background:#f3f3f3}.sg-bar i{display:block;height:100%;background:#f2b8cb}
    .sg-kb{text-align:right;font-size:11px;color:#666}
    .sg-hint{font-size:11px;color:#888;margin:10px 0 0}`;
  document.head.appendChild(st);
  const box = document.createElement('div'); box.className = 'wbf-btns';
  box.innerHTML = '<button class="wbf-sg" title="저장 공간 보기">💾<br>저장</button><button class="wbf-top" title="맨 위로">▲<br>TOP</button>';
  document.body.appendChild(box);
  const top = box.querySelector('.wbf-top'), sg = box.querySelector('.wbf-sg');
  const onScroll = () => top.classList.toggle('on', scrollY > 300);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  top.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
  sg.onclick = () => Storage.show();
  const p = Storage.pct();
  if (p >= 80) { sg.classList.add('warn'); sg.innerHTML = `💾<br>${p}%`;
    if (!sessionStorage.getItem('sg.warned')) { sessionStorage.setItem('sg.warned', '1'); setTimeout(() => toast(`⚠️ 저장 공간이 ${p}% 찼어요! 왼쪽 아래 💾에서 정리해 주세요`), 800); } }
})();
