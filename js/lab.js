/* =========================================================
   🎨 꾸미기 실험실
   ---------------------------------------------------------
   · 미리보기(iframe) 안의 화면이 곧 원본이에요.
     상자를 고치면 → 화면을 다시 코드로 읽어서 저장해요.
   · "목록"에서 고르는 일괄 바꾸기는 코드 글자를 통째로 바꾼 뒤 다시 그려요.
   · 저장은 전부 이 브라우저(localStorage)에만.
   ========================================================= */
(() => {
  const $ = id => document.getElementById(id);
  const K = { cur: 'lab.cur', imgs: 'lab.imgs', borders: 'lab.borders', hist: 'lab.colorHist', pals: 'lab.palettes', work: 'lab.workPal', snaps: 'lab.snaps', ui: 'lab.ui' };
  const ui = Object.assign({ qkWhere: 'background-color', tab: 'lay', dt: 'color', mode: 'pick', w: 'pc', gMode: 'tile', gSize: 0, gTag: '', sample: 'せい♡観察日記 세이 관찰일지 ABC 123' }, store.json(K.ui, {}) || {});
  const saveUi = () => store.setJson(K.ui, ui);
  // 예전 탭 이름 → 새 탭 (12/21 새 실험실)
  const TAB_OLD = { box: 'lay', list: 'lay', font: 'txt', img: 'deco', border: 'deco', color: 'deco' };
  if (TAB_OLD[ui.tab]) { if (ui.tab === 'img') ui.dt = 'bg'; if (ui.tab === 'color') ui.dt = 'color'; ui.tab = TAB_OLD[ui.tab]; }
  if (!['color', 'bg', 'border', 'sticker'].includes(ui.dt)) ui.dt = 'color';

  /* ---------------- 아이콘 (Lucide) ---------------- */
  const P = {
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',
    redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13"/>',
    pointer: '<path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z"/>',
    type: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/>',
    eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
    phone: '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    dup: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/><path d="M15 12v6"/><path d="M12 15h6"/>',
    max: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
    min: '<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>',
    panel: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M15 3v18"/>',
    more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    move: '<path d="M12 2v20"/><path d="m15 19-3 3-3-3"/><path d="m19 9 3 3-3 3"/><path d="M2 12h20"/><path d="m5 9-3 3 3 3"/><path d="m9 5 3-3 3 3"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
    up: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>', down: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    chev: '<path d="m6 9 6 6 6-6"/>', 'chev-up': '<path d="m18 15-6-6-6 6"/>', 'chev-l': '<path d="m15 18-6-6 6-6"/>', 'chev-r': '<path d="m9 18 6-6-6-6"/>',
    'chevs-up': '<path d="m17 11-5-5-5 5"/><path d="m17 18-5-5-5 5"/>', 'chevs-down': '<path d="m7 6 5 5 5-5"/><path d="m7 13 5 5 5-5"/>',
    target: '<circle cx="12" cy="12" r="3" fill="currentColor"/>',
    center: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="2"/>',
    resize: '<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>',
    round: '<path d="M4 20V10a6 6 0 0 1 6-6h10"/>',
    grip: '<circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    unlock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
    frame: '<rect width="18" height="18" x="3" y="3" rx="2"/><rect width="8" height="8" x="8" y="8" rx="1"/>',
    list: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
    sticker: '<path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M14 3v4a2 2 0 0 0 2 2h4"/><path d="M8 13h.01"/><path d="M16 13h.01"/><path d="M10 16s.8 1 2 1c1.3 0 2-1 2-1"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    page: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
    rotate: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
    palette: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
    bold: '<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"/>',
    italic: '<line x1="19" x2="10" y1="4" y2="4"/><line x1="14" x2="5" y1="20" y2="20"/><line x1="15" x2="9" y1="4" y2="20"/>',
    underline: '<path d="M6 4v6a6 6 0 0 0 12 0V4"/><line x1="4" x2="20" y1="20" y2="20"/>',
    strike: '<path d="M16 4H9a3 3 0 0 0-2.83 4"/><path d="M14 12a4 4 0 0 1 0 8H6"/><line x1="4" x2="20" y1="12" y2="12"/>',
    color: '<path d="M4 20h16"/><path d="m6 16 6-12 6 12"/><path d="M8 12h8"/>',
    mark: '<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>',
    alL: '<path d="M15 12H3"/><path d="M17 18H3"/><path d="M21 6H3"/>', alC: '<path d="M17 12H7"/><path d="M19 18H5"/><path d="M21 6H3"/>', alR: '<path d="M21 12H9"/><path d="M21 18H7"/><path d="M21 6H3"/>', alJ: '<path d="M3 12h18"/><path d="M3 18h18"/><path d="M3 6h18"/>',
    smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/>',
    eraser: '<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
    save: '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
    pixel: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    menu: '<line x1="4" x2="20" y1="7" y2="7"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="17" y2="17"/>',
    dice: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M16 8h.01M8 8h.01M8 16h.01M16 16h.01M12 12h.01"/>',
    star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>'
  };
  const svg = k => `<svg class="i" viewBox="0 0 24 24">${P[k] || ''}</svg>`;
  const setIc = (b, k, txt) => { b.innerHTML = (k ? svg(k) : '') + (txt ? `<span>${txt}</span>` : ''); };
  document.querySelectorAll('[data-ic],[data-txt]').forEach(b => setIc(b, b.dataset.ic, b.dataset.txt));
  document.querySelectorAll('svg[data-p]').forEach(s => { s.setAttribute('viewBox', '0 0 24 24'); s.innerHTML = P[s.dataset.p] || ''; });

  const SAMPLE = `<style>
.demo { max-width: 420px; margin: 20px auto; padding: 16px 18px; font-family: 'Mona12', sans-serif; color: #5a4a44;
  background: #fff; border: 1px solid #c9a48f; }
.demo h2 { margin: 0 0 8px; font-size: 16px; color: #f689b6; }
.demo p { margin: 0; font-size: 12px; line-height: 1.8; }
</style>
<div class="demo">
  <h2>♡ 꾸미기 실험실 ♡</h2>
  <p>위의 <b>🧾 코드</b>를 눌러 상태창·관찰일지 html 을 붙여 넣어 보세요.<br>상자를 누르면 여백·배경·테두리를 바로 바꿀 수 있어요.</p>
</div>`;

  /* ---------------- 상태 ---------------- */
  let cur = store.get(K.cur, '') || SAMPLE;
  let isDoc = /<html[\s>]/i.test(cur);
  const undo = [], redo = [];
  let sel = null;          // 미리보기에서 고른 상자
  const multi = new Set(); // Ctrl+클릭으로 같이 고른 상자들
  const group = () => { const d = doc(); return [sel, ...multi].filter((n, i, a) => n && n.isConnected && n !== d?.body && a.indexOf(n) === i); };
  let lastRange = null;    // 미리보기에서 드래그한 글자 범위
  let caret = null;        // 마지막 커서 위치 (이모지 넣기용)
  let rep = null;          // 목록에서 고른 "바꿀 대상" { type: 'color'|'img'|'font', value }
  const frame = $('frame');
  const doc = () => frame.contentDocument;

  /* ---------------- 그리기 · 읽기 ---------------- */
  const LAB_CSS = `[data-lab-hov]{outline:1px solid #5b9bd0 !important;outline-offset:2px !important}
[data-lab-multi]{outline:1.5px solid #6f9fc9 !important;outline-offset:3px !important}
html:not([data-lab-pick]) [data-lab-sel]{outline:1.5px solid #6f9fc9 !important;outline-offset:3px !important}
body[contenteditable]{outline:none}`;

  function render(html) {
    isDoc = /<html[\s>]/i.test(html);
    const fontCss = FontLib.cached().map(f => f.css).join('\n');
    const base = ui.base && isDoc ? `<base data-lab href="${ui.base.replace(/"/g, '%22')}">` : '';
    const head = `${base}<style data-lab>${LAB_CSS}</style><style data-lab>${fontCss}</style>`;
    let src;
    if (isDoc) {
      src = /<head[^>]*>/i.test(html) ? html.replace(/<head([^>]*)>/i, `<head$1>${head}`) : html.replace(/<html([^>]*)>/i, `<html$1><head>${head}</head>`);
    } else {
      src = `<!DOCTYPE html><html><head><meta charset="utf-8">${head}</head><body>${html}</body></html>`;
    }
    // 🔗 주소 모드: css·js 를 매번 새로 읽게 (예전 파일 기억 방지)
    if (ui.base && isDoc) { const t = Date.now(); src = src.replace(/(<(?:link|script)\b[^>]*?\b(?:href|src)=["'])([^"'?#]+\.(?:css|js))(["'])/gi, `$1$2?lab=${t}$3`); }
    sel = null; lastRange = null;
    frame.srcdoc = src;
    if (typeof Pos !== 'undefined' && Pos.unlink) Pos.unlink();
  }

  function serialize() {
    const d = doc(); if (!d || !d.body) return cur;
    const root = (isDoc ? d.documentElement : d.body).cloneNode(true);
    root.querySelectorAll('[data-lab]').forEach(n => n.remove());
    [root, ...root.querySelectorAll('[data-lab-sel],[data-lab-hov],[data-lab-multi],[contenteditable],[spellcheck]')].forEach(n => {
      n.removeAttribute?.('data-lab-sel'); n.removeAttribute?.('data-lab-hov'); n.removeAttribute?.('data-lab-multi'); n.removeAttribute?.('data-lab-pick');
      if (n.tagName === 'BODY') { n.removeAttribute('contenteditable'); n.removeAttribute('spellcheck'); }
    });
    if (ui.base) {   // 🔗 주소로 연 페이지: 스크립트가 잠깐 띄운 것들은 코드에 안 남기기
      root.querySelectorAll('.spk, .hrt').forEach(n => n.remove());
      root.querySelectorAll('.win.show, .pop-bg.show, .onlist.show').forEach(n => n.classList.remove('show'));
      root.querySelectorAll('.mi.open').forEach(n => n.classList.remove('open'));
      root.querySelectorAll('#famSel option:not(:first-child)').forEach(n => n.remove());
      root.querySelectorAll('[class=""]').forEach(n => n.removeAttribute('class'));
    }
    root.querySelectorAll('link[href*="?lab="], script[src*="?lab="]').forEach(n => { const a = n.hasAttribute('href') ? 'href' : 'src'; n.setAttribute(a, n.getAttribute(a).replace(/\?lab=\d+$/, '')); });
    root.querySelectorAll('[style=""]').forEach(n => n.removeAttribute('style'));
    if (isDoc) return '<!DOCTYPE html>\n' + root.outerHTML;
    return root.innerHTML.replace(/^\s+|\s+$/g, '');
  }

  // 화면을 고친 뒤 부르기 → 코드에 반영 + 되돌리기 기록
  function commit() {
    const html = serialize();
    if (html === cur) return;
    undo.push(cur); if (undo.length > 80) undo.shift(); redo.length = 0;
    cur = html; store.set(K.cur, cur); afterChange();
  }
  let ct = null;
  const commitSoon = () => { clearTimeout(ct); ct = setTimeout(commit, 500); };

  // 코드 글자를 통째로 바꿀 때
  function setHtml(html, { record = true } = {}) {
    if (record && html !== cur) { undo.push(cur); if (undo.length > 80) undo.shift(); redo.length = 0; }
    cur = html; store.set(K.cur, cur); render(cur); afterChange();
  }
  function afterChange() {
    $('bUndo').disabled = !undo.length; $('bRedo').disabled = !redo.length;
    if (!$('codeBox').hidden) $('codeTa').value = cur;
    scanList();
  }

  $('bUndo').onclick = () => { if (!undo.length) return; clearTimeout(ct); commit(); if (!undo.length) return; redo.push(cur); cur = undo.pop(); store.set(K.cur, cur); render(cur); afterChange(); toast('↶ 되돌렸어요'); };
  $('bRedo').onclick = () => { if (!redo.length) return; undo.push(cur); cur = redo.pop(); store.set(K.cur, cur); render(cur); afterChange(); toast('↷ 다시 했어요'); };
  const keyHandler = e => {
    if (!(e.ctrlKey || e.metaKey) || e.target.closest?.('textarea, input:not([type=range]), select')) return;
    const k = e.key.toLowerCase();
    if (k === 'a' && sel) { e.preventDefault(); selectAllIn(sel); return; }
    if (k === 'z' && !e.shiftKey) { e.preventDefault(); $('bUndo').click(); }
    else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); $('bRedo').click(); }
  };
  document.addEventListener('keydown', keyHandler);

  /* ---------------- 미리보기 준비 ---------------- */
  frame.addEventListener('load', () => {
    const d = doc(); if (!d) return;
    fitFrame();
    try { new ResizeObserver(fitFrame).observe(d.documentElement); } catch (e) {}
    d.addEventListener('mouseover', e => { if (ui.mode !== 'pick') return; d.querySelectorAll('[data-lab-hov]').forEach(n => n.removeAttribute('data-lab-hov')); if (e.target !== d.body && e.target !== d.documentElement) e.target.setAttribute('data-lab-hov', ''); });
    d.addEventListener('mouseout', e => e.target.removeAttribute?.('data-lab-hov'));
    d.addEventListener('pointerdown', e => Pos.down(e), true);
    d.addEventListener('click', e => {
      if (Pos.wasDrag()) { e.preventDefault(); e.stopPropagation(); return; }
      if (ui.mode === 'view') return;
      if (ui.mode === 'pick') { e.preventDefault(); e.stopPropagation(); }
      const t = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      if (ui.mode === 'pick' && (e.ctrlKey || e.metaKey)) { toggleMulti(t === d.documentElement ? d.body : t); return; }
      if (ui.mode === 'pick' || t !== d.body) select(t === d.documentElement ? d.body : t);
    }, true);
    d.addEventListener('input', commitSoon);
    d.addEventListener('keydown', keyHandler);
    d.addEventListener('keydown', e => arrowHandler(e));
    d.addEventListener('selectionchange', onSel);
    d.addEventListener('mouseup', () => setTimeout(onSel, 0));
    d.addEventListener('scroll', () => hideFloat());
    applyMode();
  });
  function fitFrame() {
    const d = doc(); if (!d || !d.documentElement) return;
    const h = Math.max(d.documentElement.scrollHeight, d.body ? d.body.scrollHeight : 0, 200);
    frame.style.height = h + 'px';
  }

  /* ---------------- 모드 · 폭 ---------------- */
  function applyMode() {
    const d = doc();
    document.querySelectorAll('#modeSeg button').forEach(b => b.classList.toggle('on', b.dataset.mode === ui.mode));
    $('lbApp').dataset.mode = ui.mode;
    { const M = { pick: ['pointer', '상자'], text: ['type', '글자'], view: ['eye', '보기'] }[ui.mode] || ['pointer', '상자']; $('fpIc').innerHTML = P[M[0]]; $('fpMode').textContent = M[1]; document.querySelectorAll('#fpSeg button').forEach(b => b.classList.toggle('on', b.dataset.mode === ui.mode)); }
    $('txNote').hidden = ui.mode === 'text';
    if (ui.mode !== 'pick') Ctx.close();
    if (!d || !d.body) return;
    d.documentElement.toggleAttribute('data-lab-pick', ui.mode === 'pick');
    if (ui.mode === 'text') { d.body.setAttribute('contenteditable', 'true'); d.body.setAttribute('spellcheck', 'false'); }
    else { d.body.removeAttribute('contenteditable'); d.body.removeAttribute('spellcheck'); hideFloat(); }
    if (ui.mode !== 'text') $('tbPop').hidden = true;
    d.querySelectorAll('[data-lab-hov]').forEach(n => n.removeAttribute('data-lab-hov'));
  }
  function setMode(m) { ui.mode = m; saveUi(); applyMode(); if (m === 'text') showTab('txt'); }
  $('modeSeg').onclick = e => { const b = e.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); };
  $('txGo').onclick = () => setMode('text');
  function applyW() {
    $('frameWrap').classList.toggle('phone', ui.w === 'phone');
    document.querySelectorAll('#wSeg button').forEach(b => b.classList.toggle('on', b.dataset.w === ui.w));
    setTimeout(fitFrame, 250);
  }
  $('wSeg').onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; ui.w = b.dataset.w; saveUi(); applyW(); };

  /* ---------------- 코드 칸 ---------------- */
  $('bCode').onclick = () => { const box = $('codeBox'); box.hidden = !box.hidden; if (!box.hidden) { $('codeTa').value = cur; $('codeTa').focus(); } };
  $('codeClose').onclick = () => { $('codeBox').hidden = true; };
  $('codeApply').onclick = () => { const v = $('codeTa').value.trim(); if (!v) { toast('코드가 비어 있어요'); return; } setHtml(v); store.set('lab.orig', v); toast('✔ 미리보기에 넣었어요'); };
  // 🔗 주소로 열기: 파일을 그 자리에서 연 것처럼 (css·js·그림 경로가 맞게)
  const urlLabel = () => { $('urlNow').textContent = ui.base ? decodeURIComponent(ui.base.split('/').pop() || ui.base) : ''; };
  $('bUrl').onclick = async () => {
    const now = ui.base ? ui.base.replace(location.href.replace(/[^/]*$/, ''), '') : 'kyonya/preview.html';
    const r = await Modal.prompt('🔗 주소로 열기', [{ name: 'url', label: '열 파일 주소 (작업대 폴더 기준 · 비우면 주소 모드 끄기)', value: now, placeholder: 'kyonya/preview.html' }], { ok: '열기 ♡' });
    if (!r) return;
    const v = (r.url || '').trim();
    if (!v) { ui.base = ''; saveUi(); urlLabel(); render(cur); toast('주소 모드를 껐어요'); return; }
    let url;
    try { url = new URL(v, location.href); } catch (e) { toast('⚠️ 주소가 이상해요'); return; }
    try {
      const res = await fetch(url.href, { cache: 'no-store' }); if (!res.ok) throw new Error(res.status);
      let html = await res.text();
      html = html.replace(/<!-- Code injected by live-server -->\s*<script[\s\S]*?<\/script>/i, '');   // Live Server 가 끼워 넣는 것 빼기
      ui.base = url.href; saveUi(); urlLabel();
      setHtml(html); store.set('lab.orig', html); toast('🔗 열었어요 · ' + v);
    } catch (e) { toast('⚠️ 못 열었어요 · 주소를 확인해 주세요'); }
  };
  urlLabel();
  $('bCopy').onclick = async () => { clearTimeout(ct); commit(); toast(await copyText(withFontFaces(cur)) ? '📋 코드를 복사했어요!' : '⚠️ 복사 실패'); };

  // 폰트 라이브러리 폰트를 썼으면 @font-face 를 같이 붙여요
  function withFontFaces(html) { return html; } // (폰트를 고를 때 바로 <style data-fontface> 를 넣어둬서 여기선 그대로)
  function ensureFontFace(family) {
    const f = FontLib.get(family); const d = doc(); if (!f || !d) return;
    const holder = isDoc ? d.head : d.body;
    if (d.querySelector(`style[data-fontface="${CSS.escape(family)}"]`)) return;
    const st = d.createElement('style'); st.setAttribute('data-fontface', family); st.textContent = f.css;
    holder.insertBefore(st, holder.firstChild);
  }

  /* ---------------- 상자 고르기 ---------------- */
  const label = el => {
    if (!el || !el.tagName) return '';
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    const cls = [...el.classList].filter(c => !/^data-lab/.test(c)).slice(0, 2);
    if (cls.length) s += '.' + cls.join('.');
    return s;
  };
  function select(el, keepMulti) {
    const d = doc(); if (!d) return;
    d.querySelectorAll('[data-lab-sel]').forEach(n => n.removeAttribute('data-lab-sel'));
    if (!keepMulti) multi.clear();
    d.querySelectorAll('[data-lab-multi]').forEach(n => { if (!multi.has(n)) n.removeAttribute('data-lab-multi'); });
    sel = el && el.isConnected ? el : null;
    if (sel) { multi.delete(sel); sel.removeAttribute('data-lab-multi'); }
    if (sel && sel !== d.body) sel.setAttribute('data-lab-sel', '');
    showBox();
  }
  // Ctrl(⌘)+클릭: 여러 상자 같이 고르기 · 다시 Ctrl+클릭하면 빠져요
  function toggleMulti(el) {
    const d = doc(); if (!el || el === d.body) return;
    if (el === sel) { const next = [...multi].pop(); if (next) { multi.delete(next); next.removeAttribute('data-lab-multi'); } select(next || null, true); return; }
    if (multi.has(el)) { multi.delete(el); el.removeAttribute('data-lab-multi'); showBox(); return; }
    if (sel && sel !== d.body) { multi.add(sel); sel.setAttribute('data-lab-multi', ''); }
    select(el, true);
    toast(`☑ ${group().length}개 같이 골랐어요 · 십자키나 끌어서 한꺼번에 옮겨요`);
  }
  // 고른 것의 종류 · 이름 (오른쪽 칸 맨 위)
  const isAbs = el => !!el && el.nodeType === 1 && el.style.position === 'absolute';
  function kindOf(el) {
    const d = doc();
    if (!el) return { ic: 'pointer', name: '고른 것 없음' };
    if (el === d.body) return { ic: 'page', name: '페이지 전체 · body' };
    const im = el.tagName === 'IMG' ? el : null;
    const file = im ? decodeURIComponent((im.getAttribute('src') || '').split(/[?#]/)[0].split('/').pop() || 'img') : '';
    if (isAbs(el)) return { ic: 'sticker', name: '스티커 · ' + (file || label(el)) };
    if (im) return { ic: 'image', name: '그림 · ' + file };
    if (/^(P|SPAN|B|I|U|S|EM|STRONG|H[1-6]|A|SMALL|LABEL)$/.test(el.tagName)) return { ic: 'type', name: '글 · ' + label(el) };
    return { ic: 'frame', name: '상자 · ' + label(el) };
  }
  function drawHead() {
    const k = kindOf(sel), d = doc();
    $('shIc').innerHTML = svg(k.ic); $('shName').textContent = k.name;
    let sub = '미리보기에서 눌러 고르세요 · 오른쪽 클릭 = 메뉴';
    if (sel) {
      const r = sel.getBoundingClientRect(), z = frame.contentWindow.getComputedStyle(sel).zIndex;
      sub = `${Math.round(r.width)} × ${Math.round(r.height)}px` + (z !== 'auto' ? ` · 겹침 ${z}` : '');
      const gn = group().length; if (gn > 1) sub += ` · 외 ${gn - 1}개 같이`;
    }
    $('shSub').textContent = sub;
    $('fpSel').textContent = sel && sel !== d?.body ? label(sel) : '고른 것 없음';
    $('shAct').classList.toggle('off', !sel || sel === d?.body);
  }
  function showBox() {
    const has = !!sel;
    Pos.show();
    $('boxEmpty').hidden = has; $('boxBody').hidden = !has;
    const gn = group().length;
    $('target').innerHTML = has ? `${svg('pointer')}고른 것${gn > 1 ? ` <span class="lab-multi-n">${gn}개 같이</span>` : ''}` : `${svg('pointer')}미리보기에서 상자를 눌러 고르세요 · Ctrl+클릭 = 여러 개 · 오른쪽 클릭 = 메뉴`;
    goals(); drawHead(); Hd.show();
    if (ui.tab === 'txt') renderFonts();
    if (!has) { $('crumb').innerHTML = ''; return; }
    // 📍 경로 알약 (도구 칸 이름 밑) · 길면 맨 앞 + … + 끝 3개
    const chain = []; let n = sel; while (n && n.tagName && n.tagName !== 'HTML') { chain.unshift(n); n = n.parentElement; }
    const short = chain.length > 4 ? [chain[0], null, ...chain.slice(-3)] : chain;
    $('crumb').innerHTML = short.map((x, i) => (i ? '<i>›</i>' : '') + (x ? `<button data-i="${chain.indexOf(x)}" class="${x === sel ? 'on' : ''}" title="${esc(label(x))}">${esc(label(x))}</button>` : `<button data-more title="중간 상자 보기">…</button>`)).join('');
    $('crumb').onclick = e => {
      if (e.target.closest('[data-more]')) { $('crumb').innerHTML = chain.map((x, i) => `${i ? '<i>›</i>' : ''}<button data-i="${i}" class="${x === sel ? 'on' : ''}">${esc(label(x))}</button>`).join(''); return; }
      const b = e.target.closest('[data-i]'); if (b) select(chain[+b.dataset.i]);
    };
    const kids = [...sel.children].filter(k => !k.hasAttribute('data-lab') && !/^(STYLE|SCRIPT|BR)$/.test(k.tagName));
    $('kids').innerHTML = kids.slice(0, 30).map((k, i) => `<button data-k="${i}" draggable="true">${esc(label(k))}</button>`).join('');
    $('kids').onclick = e => { const b = e.target.closest('[data-k]'); if (b) select(kids[+b.dataset.k]); };
    kidsNow = kids;
    const cs = frame.contentWindow.getComputedStyle(sel);
    document.querySelectorAll('.bx-n').forEach(inp => { inp.value = parseFloat(cs.getPropertyValue(inp.dataset.p)) || 0; });
    $('bxSize').textContent = `${Math.round(sel.getBoundingClientRect().width)} × ${Math.round(sel.getBoundingClientRect().height)}`;
    document.querySelectorAll('.lab-props [data-p]').forEach(inp => { inp.value = sel.style.getPropertyValue(inp.dataset.p) || ''; inp.placeholder = cs.getPropertyValue(inp.dataset.p); });
    $('bxStyle').value = (sel.getAttribute('style') || '').replace(/;\s*/g, ';\n').trim();
    if (ui.tab === 'css') drawRules();
    drawCur(); drawNd(); drawSz(); drawZ(); drawRound(); drawPx();
  }


  /* ---- ✥ 십자키로 옮기기 ---- */
  let ndStep = 1;
  const trXY = el => { const m = String(el.style.getPropertyValue('translate') || '').match(/(-?[\d.]+)px(?:\s+(-?[\d.]+)px)?/); return m ? [+m[1], +(m[2] || 0)] : [0, 0]; };
  function drawNd() {
    if (!sel) return;
    const fl = sel.style.position === 'absolute';
    $('ndNow').textContent = fl ? `🎈 띄움 · 왼쪽 ${sel.style.left || 0} · 위 ${sel.style.top || 0}`
      : (() => { const [x, y] = trXY(sel); return x || y ? `가로 ${x}px · 세로 ${y}px` : '제자리'; })();
  }
  function nudgeEl(el, dx, dy) {
    const d = doc();
    if (el.style.position === 'absolute') {
      const par = el.parentElement || d.body;
      const lv = el.style.left || '0px', tv = el.style.top || '0px';
      if (/%$/.test(lv)) el.style.setProperty('left', +(parseFloat(lv) + (par.clientWidth ? dx / par.clientWidth * 100 : 0)).toFixed(2) + '%');
      else el.style.setProperty('left', (parseFloat(lv) || 0) + dx + 'px');
      if (/%$/.test(tv)) el.style.setProperty('top', +(parseFloat(tv) + (par.clientHeight ? dy / par.clientHeight * 100 : 0)).toFixed(2) + '%');
      else el.style.setProperty('top', (parseFloat(tv) || 0) + dy + 'px');
    } else {
      // 원래 자리는 그대로 두고 눈에 보이는 위치만 옮겨요 (translate)
      const [ox, oy] = trXY(el), nx = ox + dx, ny = oy + dy;
      if (nx || ny) el.style.setProperty('translate', `${nx}px ${ny}px`); else el.style.removeProperty('translate');
    }
  }
  function nudge(dx, dy) {
    const d = doc(); if (!sel || sel === d.body) { toast('옮길 상자를 골라 주세요'); return; }
    group().forEach(el => nudgeEl(el, dx, dy));
    fitFrame(); commitSoon(); drawNd(); Pos.show();
    $('bxStyle').value = (sel.getAttribute('style') || '').replace(/;\s*/g, ';\n').trim();
  }
  function nudgeReset() {
    if (!sel) return;
    const G = group().filter(el => el.style.position !== 'absolute');
    if (!G.length) { toast('🎈 띄운 상자는 📐 위치에서 "띄우기"를 꺼 주세요'); return; }
    G.forEach(el => el.style.removeProperty('translate'));
    commit(); fitFrame(); showBox(); toast('● 제자리로');
  }
  // ⊕ 감싸는 상자의 정중앙으로
  function centerEl(el) {
    const d = doc(), w = frame.contentWindow, par = el.parentElement || d.body;
    el.style.removeProperty('translate');
    const real = [...par.children].filter(n => !n.hasAttribute('data-lab') && !/^(STYLE|SCRIPT|BR)$/.test(n.tagName) && w.getComputedStyle(n).position !== 'absolute');
    if (el.style.position !== 'absolute' && real.length === 1 && real[0] === el && par !== d.body) {
      // 혼자 들어 있으면: 감싸는 상자를 가운데 정렬로 (자리 차지는 그대로)
      par.style.setProperty('display', 'flex'); par.style.setProperty('align-items', 'center'); par.style.setProperty('justify-content', 'center');
      ['margin-left', 'margin-right', 'margin-top', 'margin-bottom'].forEach(p => el.style.removeProperty(p));
      return 'flex';
    }
    // 다른 것과 같이 있으면: 띄워서 정중앙에
    if (w.getComputedStyle(par).position === 'static') par.style.setProperty('position', 'relative');
    el.style.setProperty('position', 'absolute'); el.style.setProperty('margin', '0');
    el.style.setProperty('left', '50%'); el.style.setProperty('top', '50%'); el.style.setProperty('transform', 'translate(-50%, -50%)');
    if (!el.style.zIndex) el.style.setProperty('z-index', '5');
    return 'float';
  }
  $('ndCenter').onclick = () => {
    if (!sel || sel === doc().body) { toast('가운데로 보낼 상자를 골라 주세요'); return; }
    const kinds = group().map(centerEl);
    commit(); fitFrame(); showBox();
    toast(kinds.includes('float') ? '⊕ 정중앙으로 · 띄워서 맞췄어요 (마음에 안 들면 ↶)' : '⊕ 정중앙으로 · 감싸는 상자를 가운데 정렬했어요');
  };
  // 누르고 있으면 계속 움직여요
  let ndTimer = null;
  const ndStop = () => { clearTimeout(ndTimer); clearInterval(ndTimer); ndTimer = null; };
  $('ndPad').addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-d]'); if (!b) return; e.preventDefault();
    if (b.dataset.d === 'reset') { nudgeReset(); return; }
    const [x, y] = b.dataset.d.split(',').map(Number);
    nudge(x * ndStep, y * ndStep);
    ndStop(); ndTimer = setTimeout(() => { ndTimer = setInterval(() => nudge(x * ndStep, y * ndStep), 60); }, 380);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => $('ndPad').addEventListener(t, ndStop));
  $('ndStep').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; ndStep = +b.dataset.s; $('ndStep').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); };
  const arrowHandler = e => {
    if (!/^Arrow(Up|Down|Left|Right)$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!sel || ui.mode === 'text' || e.target.closest?.('textarea, input, select, [contenteditable="true"]')) return;
    if (sel === doc()?.body) return;
    e.preventDefault();
    const st = e.shiftKey ? 10 : ndStep;
    nudge(e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0, e.key === 'ArrowUp' ? -st : e.key === 'ArrowDown' ? st : 0);
  };
  document.addEventListener('keydown', arrowHandler);

  /* ---- ↕ 상자 순서 ---- */
  let kidsNow = [], dragK = -1;
  const isReal = n => n && n.tagName && !n.hasAttribute('data-lab') && !/^(STYLE|SCRIPT|BR)$/.test(n.tagName);
  const sib = (el, dir) => { let n = el[dir]; while (n && !isReal(n)) n = n[dir]; return n; };
  function moved(msg) { commit(); fitFrame(); const el = sel; select(el); toast(msg); }
  $('mvUp').onclick = () => { if (!sel || sel === doc().body) return; const p = sib(sel, 'previousElementSibling'); if (!p) { toast('맨 앞이에요'); return; } p.before(sel); moved('⬆ 한 칸 앞으로'); };
  $('mvDown').onclick = () => { if (!sel || sel === doc().body) return; const n = sib(sel, 'nextElementSibling'); if (!n) { toast('맨 뒤예요'); return; } n.after(sel); moved('⬇ 한 칸 뒤로'); };
  $('mvIn').onclick = () => {
    if (!sel || sel === doc().body) return; const p = sib(sel, 'previousElementSibling');
    if (!p || /^(IMG|INPUT|BR|HR)$/.test(p.tagName)) { toast('바로 앞에 들어갈 상자가 없어요'); return; }
    p.appendChild(sel); moved(`⤵ ${label(p)} 안으로 넣었어요`);
  };
  $('mvOut').onclick = () => {
    if (!sel) return; const par = sel.parentElement;
    if (!par || par === doc().body || par.tagName === 'HTML') { toast('더 밖으로는 못 꺼내요'); return; }
    par.after(sel); moved('⤴ 밖으로 꺼냈어요');
  };
  $('kids').addEventListener('dragstart', e => { const b = e.target.closest('[data-k]'); if (!b) return; dragK = +b.dataset.k; b.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', ''); } catch (er) {} });
  const clearDrop = () => $('kids').querySelectorAll('button').forEach(b => b.classList.remove('drop-a', 'drop-b', 'dragging'));
  $('kids').addEventListener('dragover', e => {
    const b = e.target.closest('[data-k]'); if (!b || dragK < 0) return; e.preventDefault();
    const r = b.getBoundingClientRect(), after = e.clientX > r.left + r.width / 2;
    $('kids').querySelectorAll('button').forEach(x => x.classList.remove('drop-a', 'drop-b')); b.classList.add(after ? 'drop-a' : 'drop-b');
  });
  $('kids').addEventListener('drop', e => {
    const b = e.target.closest('[data-k]'); if (!b || dragK < 0) return; e.preventDefault();
    const from = kidsNow[dragK], to = kidsNow[+b.dataset.k]; const after = b.classList.contains('drop-a'); clearDrop(); dragK = -1;
    if (!from || !to || from === to) return;
    if (after) to.after(from); else to.before(from);
    commit(); fitFrame(); showBox(); toast('↕ 순서를 바꿨어요');
  });
  $('kids').addEventListener('dragend', () => { clearDrop(); dragK = -1; });

  /* ---- 📄 css 파일 규칙을 실험실에서만 덮어쓰기 (<style data-labcss>) ---- */
  const Ovr = {
    el(d, make) { let st = d.querySelector('style[data-labcss]'); if (!st && make) { st = d.createElement('style'); st.setAttribute('data-labcss', '[]'); (d.head || d.body).append(st); } return st; },
    list(d) { const st = d && this.el(d); if (!st) return []; try { return JSON.parse(st.getAttribute('data-labcss') || '[]'); } catch (e) { return []; } },
    text(L) { return L.map(x => x.media ? `@media ${x.media}{${x.sel}{${x.body}}}` : `${x.sel}{${x.body}}`).join('\n'); },
    set(d, sel, media, body) {
      let L = this.list(d).filter(x => !(x.sel === sel && x.media === media));
      if (body) L.push({ sel, media, body });
      const st = this.el(d, true);
      if (!L.length) { st.remove(); return; }
      st.setAttribute('data-labcss', JSON.stringify(L)); st.textContent = this.text(L);
    }
  };

  /* ---- 고른 상자에 걸린 <style> 규칙 찾기 · 고치기 ---- */
  // <style> 글자를 훑어서 { } 덩어리 위치를 찾아요 (주석·@media 안쪽까지)
  function scanBlocks(text) {
    const out = []; const stack = []; let i = 0, selStart = 0;
    while (i < text.length) {
      const c = text[i];
      if (c === '/' && text[i + 1] === '*') { const e = text.indexOf('*/', i + 2); i = e < 0 ? text.length : e + 2; continue; }
      if (c === '"' || c === "'") { const e = text.indexOf(c, i + 1); i = e < 0 ? text.length : e + 1; continue; }
      if (c === '{') { stack.push({ sel: text.slice(selStart, i), open: i }); selStart = i + 1; }
      else if (c === '}') { const b = stack.pop(); if (b) out.push({ sel: b.sel, open: b.open, close: i, depth: stack.length }); selStart = i + 1; }
      else if (c === ';' && !stack.length) selStart = i + 1;
      i++;
    }
    return out;
  }
  const normSel = t => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, '').replace(/"/g, "'");
  function splitSel(t) { const out = []; let d = 0, cur = ''; for (const ch of t) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map(x => x.trim()).filter(Boolean); }
  function ruleHits(el, selectorText) {
    return splitSel(selectorText).some(one => {
      const base = one.replace(/::?(before|after|first-letter|first-line|marker|placeholder|selection)\b/g, '').replace(/:(hover|active|focus|focus-within|focus-visible|visited|checked)\b/g, '').trim() || '*';
      try { return el.matches(base); } catch (e) { return false; }
    });
  }
  let ruleList = [];
  function drawRules() {
    const d = doc(); if (!sel || !d) { $('cssRules').innerHTML = ''; return; }
    ruleList = [];
    [...d.querySelectorAll('style')].forEach(st => {
      if (st.hasAttribute('data-lab') || st.hasAttribute('data-fontface') || st.hasAttribute('data-labcss')) return;
      const text = st.textContent, blocks = scanBlocks(text);
      const walk = (rules, media) => [...rules].forEach(r => {
        if (r.cssRules && r.media) { walk(r.cssRules, r.media.mediaText); return; }
        if (!r.selectorText || !ruleHits(sel, r.selectorText)) return;
        const want = normSel(r.selectorText);
        const blk = blocks.find(b => normSel(b.sel) === want && !ruleList.some(x => x.st === st && x.open === b.open));
        ruleList.push({ st, selector: r.selectorText, media, open: blk ? blk.open : -1, close: blk ? blk.close : -1, body: blk ? text.slice(blk.open + 1, blk.close) : r.style.cssText, rule: r });
      });
      try { walk(st.sheet.cssRules, ''); } catch (e) {}
    });
    // 📄 연결된 css 파일 (kyonya.css 등) 규칙도
    const ovr = Ovr.list(d);
    [...d.styleSheets].forEach(sh => {
      const own = sh.ownerNode; if (!own || own.tagName !== 'LINK') return;
      const file = decodeURIComponent((sh.href || '').split('?')[0].split('/').pop() || 'css');
      const walk = (rules, media) => [...rules].forEach(r => {
        if (r.cssRules && r.media) { walk(r.cssRules, r.media.mediaText); return; }
        if (!r.selectorText || !ruleHits(sel, r.selectorText)) return;
        // 모든 상자에 걸리는 공통 규칙(*, ::selection, 스크롤바…)은 빼기
        if (splitSel(r.selectorText).every(x => /^\*$|^(html|body)$|::?(selection|-webkit-|-moz-)/.test(x.trim()))) return;
        const o = ovr.find(x => x.sel === r.selectorText && x.media === media);
        ruleList.push({ link: true, file, selector: r.selectorText, media, orig: r.style.cssText, body: o ? o.body : r.style.cssText, edited: !!o });
      });
      try { walk(sh.cssRules, ''); } catch (e) {}
    });
    const clean = b => b.replace(/^\s*\n|\s+$/g, '').split('\n').map(l => l.replace(/^\s{2,}/, '  ')).join('\n').trim();
    $('cssRules').innerHTML = ruleList.length ? `<p class="lab-help">⚠️ 아래 CSS는 <b>같은 이름(class)을 쓰는 다른 상자도 같이</b> 바뀌어요. 이 상자만 바꾸고 싶으면 위 style 칸에 적어 주세요.</p>` + ruleList.map((r, i) => `<div class="css-blk">
        <div class="css-h"><b>${esc(r.selector)}</b>${r.link ? `<small class="css-file">📄 ${esc(r.file)}${r.edited ? ' · ✏️ 실험실에서 고침' : ''}</small>` : ''}${r.media ? `<small>@media ${esc(r.media)}</small>` : ''}</div>
        <textarea class="tx mono" data-ri="${i}" rows="${Math.min(10, Math.max(2, clean(r.body).split(/;|\n/).filter(x => x.trim()).length + 1))}" spellcheck="false">${esc(clean(r.body).replace(/;\s*(?=\S)/g, ';\n'))}</textarea>
        <button class="btn mini white" data-ra="${i}">적용</button>${r.edited ? ` <button class="btn mini white" data-rr="${i}">↺ 파일 원래대로</button>` : ''}</div>`).join('') + (ruleList.some(r => r.link) ? '<p class="lab-help">📄 파일 규칙은 실험실에서만 바뀌어요 · 파일에 옮기려면 ✨ 바뀐 것만 · 줄을 지우는 것보다 값을 바꾸는 게 확실해요</p>' : '')
      : '<p class="lab-help">이 상자에 걸린 &lt;style&gt; 규칙이 없어요</p>';
  }
  $('cssRules').addEventListener('click', e => {
    const rr = e.target.closest('[data-rr]');
    if (rr) { const r = ruleList[+rr.dataset.rr]; Ovr.set(doc(), r.selector, r.media, null); commit(); fitFrame(); drawRules(); toast('↺ 파일 원래대로'); return; }
    const b = e.target.closest('[data-ra]'); if (!b) return;
    const r = ruleList[+b.dataset.ra]; const val = $('cssRules').querySelector(`[data-ri="${b.dataset.ra}"]`).value;
    if (r.link) {
      const flat = val.split('\n').map(l => l.trim()).filter(Boolean).join(' ');
      const same = (() => { const a = doc().createElement('i'), c = doc().createElement('i'); a.style.cssText = flat; c.style.cssText = r.orig; return a.style.cssText === c.style.cssText; })();
      Ovr.set(doc(), r.selector, r.media, same ? null : flat); commit(); fitFrame(); drawRules(); toast(same ? '↺ 원래랑 같아요' : '✔ 실험실에서 바꿨어요 · 파일엔 ✨ 바뀐 것만으로'); return;
    }
    if (r.open < 0) { try { r.rule.style.cssText = val; } catch (er) {} toast('⚠️ 원본 위치를 못 찾아서 미리보기만 바꿨어요'); return; }
    const text = r.st.textContent;
    r.st.textContent = text.slice(0, r.open + 1) + '\n  ' + val.trim().split('\n').map(l => l.trim()).filter(Boolean).join('\n  ') + '\n' + text.slice(r.close);
    commit(); fitFrame(); drawRules(); toast('✔ CSS 를 고쳤어요 · 마음에 안 들면 ↶');
  });
  // 여백 숫자
  document.querySelectorAll('.bx-n').forEach(inp => {
    const apply = () => {
      if (!sel) return;
      const v = inp.value.trim(); const val = v === '' ? '' : (/^-?\d+(\.\d+)?$/.test(v) ? v + 'px' : v);
      const group = inp.dataset.p.split('-')[0];
      const targets = $('bxLink').checked ? ['top', 'right', 'bottom', 'left'].map(s => `${group}-${s}`) : [inp.dataset.p];
      targets.forEach(p => sel.style.setProperty(p, val));
      if ($('bxLink').checked) document.querySelectorAll(`.bx-n[data-p^="${group}-"]`).forEach(x => { if (x !== inp) x.value = v; });
      fitFrame(); commitSoon(); $('bxStyle').value = (sel.getAttribute('style') || '').replace(/;\s*/g, ';\n').trim();
    };
    inp.addEventListener('input', apply);
    inp.addEventListener('keydown', e => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault(); inp.value = (parseFloat(inp.value) || 0) + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1); apply();
    });
    inp.addEventListener('wheel', e => { if (document.activeElement !== inp) return; e.preventDefault(); inp.value = (parseFloat(inp.value) || 0) + (e.deltaY < 0 ? 1 : -1); apply(); }, { passive: false });
  });
  document.querySelectorAll('.lab-props [data-p]').forEach(inp => {
    if (inp.closest('.lab-pane[data-pane="border"]')) return;
    inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', () => {
      if (!sel) return;
      let v = inp.value.trim();
      if (/^-?\d+(\.\d+)?$/.test(v) && !['line-height'].includes(inp.dataset.p)) v += 'px';
      sel.style.setProperty(inp.dataset.p, v); fitFrame(); commitSoon(); $('bxStyle').value = (sel.getAttribute('style') || '').replace(/;\s*/g, ';\n').trim();
      drawHead(); drawSz(); drawRound();
    });
  });
  document.querySelectorAll('[data-colorto]').forEach(b => b.onclick = () => {
    if (!sel) { toast('상자를 먼저 골라 주세요'); return; }
    sel.style.setProperty(b.dataset.colorto, CP.hex()); CP.pushHist(); commit(); showBox(); toast('🎨 칠했어요');
  });
  $('bxNoBg').onclick = () => { if (!sel) return; sel.style.setProperty('background-image', 'none'); commit(); showBox(); };
  $('bxNoBorder').onclick = () => { if (!sel) return; sel.style.setProperty('border-image', 'none'); commit(); showBox(); };
  /* ---- 📄 복제 · 🗑 지우기 (여러 개 같이 골랐으면 전부) ---- */
  const cleanCode = el => { const c = el.cloneNode(true); [c, ...c.querySelectorAll('*')].forEach(n => [...n.attributes].forEach(a => { if (/^data-lab|^contenteditable$|^spellcheck$/.test(a.name)) n.removeAttribute(a.name); })); return c.outerHTML; };
  function dupSel() {
    const d = doc(); const G = group(); if (!G.length) { toast('복제할 상자를 골라 주세요'); return; }
    const made = G.map(el => {
      const c = el.cloneNode(true); [c, ...c.querySelectorAll('[data-lab-sel],[data-lab-hov],[data-lab-multi]')].forEach(n => { n.removeAttribute('data-lab-sel'); n.removeAttribute('data-lab-hov'); n.removeAttribute('data-lab-multi'); });
      if (isAbs(el)) {   // 🌟 스티커는 살짝 옆에 겹쳐서
        const cs = frame.contentWindow.getComputedStyle(el);
        ['right', 'bottom'].forEach(k => c.style.removeProperty(k));
        c.style.setProperty('left', Math.round(parseFloat(cs.left) || 0) + 18 + 'px'); c.style.setProperty('top', Math.round(parseFloat(cs.top) || 0) + 18 + 'px');
      }
      el.after(c); return c;
    });
    commit(); fitFrame(); select(made[0]); made.slice(1).forEach(c => { multi.add(c); c.setAttribute('data-lab-multi', ''); }); if (made.length > 1) showBox(); toast(`📄 복제했어요${made.length > 1 ? ` (${made.length}개)` : ''}`);
  }
  function delSel() {
    const d = doc(); const G = group(); if (!G.length) { toast('지울 상자를 골라 주세요'); return; }
    const parent = sel.parentElement && sel.parentElement !== d.documentElement ? sel.parentElement : d.body;
    G.forEach(el => el.remove()); multi.clear(); commit(); fitFrame(); select(parent);
    toast(`🗑 지웠어요${G.length > 1 ? ` (${G.length}개)` : ''} · 되돌리려면 ↶ (Ctrl+Z)`);
  }
  $('bxDel').onclick = delSel;
  $('bxDup').onclick = dupSel;

  /* ---- ⇔ 여백 버튼: 가로 가운데 · 위아래도 가운데 · 여백 0 ---- */
  const styleBox = () => { $('bxStyle').value = (sel.getAttribute('style') || '').replace(/;\s*/g, ';\n').trim(); };
  $('mAutoX').onclick = () => {
    const G = group(); if (!G.length) { toast('상자를 먼저 골라 주세요'); return; }
    G.forEach(el => {
      ['position', 'left', 'top', 'right', 'bottom', 'transform'].forEach(p => isAbs(el) && el.style.removeProperty(p));
      const cs = frame.contentWindow.getComputedStyle(el);
      if (/^inline/.test(cs.display)) el.style.setProperty('display', el.tagName === 'IMG' ? 'block' : 'block');
      if (!el.style.width && cs.display !== 'flex' && el.tagName !== 'IMG') el.style.setProperty('width', 'fit-content');
      el.style.setProperty('margin-left', 'auto'); el.style.setProperty('margin-right', 'auto');
    });
    commit(); fitFrame(); showBox(); toast('⇔ 가로 가운데 (margin: 0 auto)');
  };
  $('mAutoY').onclick = () => $('ndCenter').click();
  $('mZero').onclick = () => {
    const G = group(); if (!G.length) { toast('상자를 먼저 골라 주세요'); return; }
    G.forEach(el => { ['margin', 'padding'].forEach(g => ['', '-top', '-right', '-bottom', '-left'].forEach(sd => el.style.removeProperty(g + sd))); el.style.setProperty('margin', '0'); el.style.setProperty('padding', '0'); });
    commit(); fitFrame(); showBox(); toast('여백을 0 으로');
  };

  /* ---- ⤡ 크기 막대 ---- */
  function drawSz() {
    if (!sel) return;
    const w = Math.round(sel.getBoundingClientRect().width), par = sel.parentElement;
    $('szR').max = Math.max(400, Math.round((par && par.clientWidth) || 0), w);
    if (document.activeElement !== $('szR')) $('szR').value = w;
    $('szV').textContent = w + 'px';
    $('szLock').classList.toggle('on', ui.szLock !== false);
    setIc($('szLock'), ui.szLock !== false ? 'lock' : 'unlock');
  }
  // 너비를 바꾸면 (비율 유지가 켜져 있고 높이가 px 이면) 높이도 같이
  // 안쪽 여백·테두리 몫 (content-box 면 width 에 안 들어가서 빼 줘야 보이는 크기가 맞아요)
  const padW = el => { const cs = frame.contentWindow.getComputedStyle(el); return cs.boxSizing === 'border-box' || /^inline$/.test(cs.display) ? 0 : el.getBoundingClientRect().width - parseFloat(cs.width) || 0; };
  const padH = el => { const cs = frame.contentWindow.getComputedStyle(el); return cs.boxSizing === 'border-box' || /^inline$/.test(cs.display) ? 0 : el.getBoundingClientRect().height - parseFloat(cs.height) || 0; };
  function setW(el, w, keep) {
    const r = el.getBoundingClientRect(), h0 = el.style.height;
    el.style.setProperty('width', Math.max(4, Math.round(w - padW(el))) + 'px');
    if (keep && /px$/.test(h0) && r.width) el.style.setProperty('height', Math.max(4, Math.round(parseFloat(h0) * w / r.width)) + 'px');
  }
  $('szR').addEventListener('input', () => {
    if (!sel || sel === doc().body) return;
    setW(sel, +$('szR').value, ui.szLock !== false);
    $('szV').textContent = $('szR').value + 'px'; fitFrame(); commitSoon(); drawHead(); Hd.show(); styleBox();
    document.querySelectorAll('.sz-props [data-p]').forEach(inp => { inp.value = sel.style.getPropertyValue(inp.dataset.p) || ''; });
  });
  $('szR').addEventListener('change', () => { commit(); showBox(); });
  $('szLock').onclick = () => { ui.szLock = ui.szLock === false; saveUi(); drawSz(); };

  /* ---- ▢ 둥글기 ---- */
  function drawRound() {
    if (!sel) return;
    const v = parseFloat(frame.contentWindow.getComputedStyle(sel).borderTopLeftRadius) || 0;
    $('rdR').value = Math.min(60, v);
    const inp = document.querySelector('.rd-props [data-p]'); if (document.activeElement !== inp) inp.value = sel.style.getPropertyValue('border-radius') || '';
    const now = sel.style.getPropertyValue('border-radius');
    $('rdSeg').querySelectorAll('button').forEach(b => b.classList.toggle('on', now === b.dataset.r || (b.dataset.r === '0' && now === '0px')));
  }
  const setRound = v => { group().forEach(el => el.style.setProperty('border-radius', v)); };
  $('rdR').addEventListener('input', () => { if (!sel) return; setRound($('rdR').value + 'px'); commitSoon(); drawRound(); styleBox(); });
  $('rdSeg').onclick = e => { const b = e.target.closest('[data-r]'); if (!b || !sel) return; setRound(b.dataset.r); commit(); drawRound(); styleBox(); };

  /* ---- ⧉ 겹침 순서 (z-index) ---- */
  const wcs = el => frame.contentWindow.getComputedStyle(el);
  const zOf = el => { const z = parseInt(wcs(el).zIndex, 10); return isNaN(z) ? 0 : z; };
  // 같은 상자 안에서 겹칠 수 있는(position 이 붙은) 형제들
  const zSibs = el => [...(el.parentElement || doc().body).children].filter(n => isReal(n) && (n === el || wcs(n).position !== 'static'));
  function drawZ() {
    if (!sel) return;
    const d = doc(), off = sel !== d.body && wcs(sel).position === 'static';
    if (document.activeElement !== $('posZ')) $('posZ').value = sel.style.zIndex || '';
    $('posZ').placeholder = wcs(sel).zIndex;
    $('zOff').hidden = !off;
    if (off || sel === d.body) { $('zInfo').textContent = ''; return; }
    const L = zSibs(sel).sort((a, b) => zOf(a) - zOf(b)), i = L.indexOf(sel);
    $('zInfo').textContent = L.length > 1 ? `같은 상자 안 겹친 것 ${L.length}개 중 ${i === L.length - 1 ? '맨 위' : i === 0 ? '맨 아래' : `아래서 ${i + 1}번째`}` : '';
  }
  // 겹치기 켜기: position 이 없으면 relative 를 붙여요 (자리는 그대로)
  const zEnable = el => { if (wcs(el).position === 'static') el.style.setProperty('position', 'relative'); };
  function zDo(how) {
    const d = doc(); if (!sel || sel === d.body) { toast('상자를 먼저 골라 주세요'); return; }
    zEnable(sel);
    // 지금 순서대로 줄 세운 뒤 → 옮기고 → 1, 2, 3… 으로 다시 번호
    const L = zSibs(sel).map((n, k) => ({ n, z: zOf(n), k })).sort((a, b) => a.z - b.z || a.k - b.k).map(x => x.n);
    const i = L.indexOf(sel); L.splice(i, 1);
    const j = how === 'front' ? L.length : how === 'back' ? 0 : Math.max(0, Math.min(L.length, i + +how));
    L.splice(j, 0, sel);
    const base = Math.max(1, Math.min(...L.map(zOf).filter(z => z > 0).concat([1])));
    L.forEach((n, k) => { zEnable(n); n.style.setProperty('z-index', String(base + k)); });
    commit(); showBox();
    toast({ front: '⤒ 맨 앞으로', back: '⤓ 맨 뒤로', 1: '▲ 앞으로', '-1': '▼ 뒤로' }[how]);
  }
  $('zLine').onclick = e => { const b = e.target.closest('[data-z]'); if (b) zDo(b.dataset.z); };
  $('shAct').addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (b) zDo(b.dataset.z); });
  $('zOn').onclick = () => { if (!sel) return; zEnable(sel); if (!sel.style.zIndex) sel.style.setProperty('z-index', '1'); commit(); showBox(); toast('겹치기를 켰어요 (position: relative)'); };
  $('posZ').addEventListener('input', () => { if (!sel) return; const v = $('posZ').value.trim(); if (v) zEnable(sel); sel.style.setProperty('z-index', v); commitSoon(); drawHead(); styleBox(); });
  $('posZ').addEventListener('keydown', e => { if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; e.preventDefault(); $('posZ').value = (parseInt($('posZ').value) || 0) + (e.key === 'ArrowUp' ? 1 : -1); $('posZ').dispatchEvent(new Event('input')); });

  /* ---- 크기 원래대로 ---- */
  function sizeReset() {
    const G = group(); if (!G.length) return;
    G.forEach(el => ['width', 'height', 'min-height', 'max-width'].forEach(p => el.style.removeProperty(p)));
    commit(); fitFrame(); showBox(); toast('⤢ 크기를 원래대로');
  }

  /* ---- 🔲 픽셀 선명하게 (image-rendering: pixelated) — 작은 도트 그림을 키워도 안 흐려져요 ---- */
  function pxOn(el) { try { return !!el && frame.contentWindow.getComputedStyle(el).imageRendering === 'pixelated'; } catch (e) { return false; } }
  function pxToggle() {
    const G = group(); if (!G.length || G[0] === doc().body) { toast('스티커나 그림을 먼저 골라 주세요'); return; }
    const on = !pxOn(G[0]);
    G.forEach(el => { if (on) el.style.setProperty('image-rendering', 'pixelated'); else { el.style.removeProperty('image-rendering'); if (pxOn(el)) el.style.setProperty('image-rendering', 'auto'); } });
    commit(); showBox(); toast(on ? '🔲 픽셀 선명하게 켰어요' : '픽셀 선명하게 껐어요');
  }
  function drawPx() {
    const ok = !!sel && sel !== doc()?.body, on = ok && pxOn(sel);
    $('stPx').classList.toggle('on', on); $('stPx').disabled = !ok;
    $('stPx').querySelector('span').textContent = on ? '픽셀 선명하게 켜짐' : '고른 것 픽셀 선명하게';
  }
  $('stPx').onclick = pxToggle;
  $('stPxNew').checked = !!ui.stPx;
  $('stPxNew').onchange = () => { ui.stPx = $('stPxNew').checked; saveUi(); };

  $('bxStyleApply').onclick = () => { if (!sel) return; sel.setAttribute('style', $('bxStyle').value.replace(/\n/g, ' ').trim()); commit(); fitFrame(); showBox(); toast('적용했어요'); };

  /* ---------------- ➕ 요소 넣기 · 📐 위치 ---------------- */
  const Pos = (() => {
    const isFloat = el => !!el && el.style.position === 'absolute';
    const num = v => { const m = String(v || '').match(/^(-?[\d.]+)(px|%)?$/); return m ? { n: +(+m[1]).toFixed(2), u: m[2] || 'px' } : null; };
    // 넣기
    function insert(given, force) {
      const code = (typeof given === 'string' ? given : $('insCode').value).trim(); if (!code) { toast('넣을 코드를 붙여 넣어 주세요'); return; }
      const d = doc(); if (!d) return;
      let where = force || $('insWhere').value, base = sel;
      if (!base || base === d.body) { base = d.body; if (where === 'beforebegin') where = 'afterbegin'; if (where === 'afterend') where = 'beforeend'; }
      // 이미지 주소만 붙여 넣으면 <img> 로
      const html = /^https?:\/\/\S+$/i.test(code) && !/[<>"]/.test(code) ? `<img src="${code}" alt="">` : code;
      if (where === 'sticker') return sticker(html, base);
      const tpl = d.createElement('template'); tpl.innerHTML = html;
      const nodes = [...tpl.content.childNodes];
      const first = nodes.find(n => n.nodeType === 1 && n.tagName !== 'STYLE') || nodes.find(n => n.nodeType === 1);
      const frag = tpl.content;
      ({ beforeend: () => base.append(frag), afterbegin: () => base.prepend(frag), beforebegin: () => base.before(frag), afterend: () => base.after(frag) })[where]();
      link(nodes.filter(n => n.nodeType === 1 || n.textContent.trim()));
      commit(); fitFrame(); if (first) select(first); toast('➕ 넣었어요 · 코드를 고치면 바로 바뀌어요');
    }
    // 🌟 스티커로 넣기: 고른 상자 위에 둥실 띄워서, 끌어서 아무 데나
    function sticker(html, base) {
      const d = doc(), w = frame.contentWindow;
      let par = /^(IMG|INPUT|BR|HR|TEXTAREA|SELECT|IFRAME|VIDEO|svg)$/i.test(base.tagName) ? base.parentElement || d.body : base;
      // 글자 같은 줄 안 요소(span·a·b…)를 골랐으면 → 그걸 감싼 가장 가까운 "상자"에 붙이기
      while (par && par !== d.body && /^(inline|contents)$/.test(w.getComputedStyle(par).display)) par = par.parentElement;
      if (!par) par = d.body;
      // 고정(헤더처럼 sticky·fixed) 칸 안이면 → 그 칸 안에 그대로 붙여서, 스크롤해도 칸이랑 같이 다녀요
      let pinned = false;
      for (let n = par; n && n !== d.documentElement; n = n.parentElement) { const p = w.getComputedStyle(n).position; if (p === 'fixed' || p === 'sticky') { pinned = true; break; } }
      // 페이지에 붙일 땐: 가운데 정렬된 큰 틀(예: .wrap)이 있으면 거기에 → 창 크기가 바뀌어도 자리가 안 어긋나요
      if (par === d.body) {
        const box = [...d.body.children].find(n => !n.hasAttribute('data-lab') && /^(relative|absolute)$/.test(w.getComputedStyle(n).position) && n.offsetWidth > 300 && n.offsetHeight > 300);
        if (box) par = box;
      }
      const tpl = d.createElement('template'); tpl.innerHTML = html;
      const els = [...tpl.content.children].filter(n => n.tagName !== 'STYLE'), styles = [...tpl.content.children].filter(n => n.tagName === 'STYLE');
      if (!els.length) { toast('스티커로 넣을 요소가 없어요'); return; }
      let st = els[0];
      if (els.length > 1) { st = d.createElement('div'); els.forEach(n => st.append(n)); }
      const cbEl = par === d.body && w.getComputedStyle(par).position === 'static' ? d.documentElement : par;   // body 는 건드리지 않기
      if (cbEl === par && w.getComputedStyle(par).position === 'static') par.style.setProperty('position', 'relative');
      styles.forEach(n => par.append(n));
      st.style.setProperty('position', 'absolute'); st.style.setProperty('margin', '0'); st.style.setProperty('z-index', '50');
      par.append(st);
      // 지금 보이는 화면 가운데쯤 (고른 상자 안으로)
      const fr = frame.getBoundingClientRect(), pr = cbEl.getBoundingClientRect();
      const vx1 = Math.max(0, -fr.left), vx2 = Math.min(w.innerWidth, innerWidth - fr.left), vy1 = Math.max(0, -fr.top), vy2 = Math.min(w.innerHeight, innerHeight - fr.top);
      const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
      const place = () => {
        const sw = st.offsetWidth || 40, sh = st.offsetHeight || 40;
        const cx = clamp((vx1 + vx2) / 2, pr.left + sw / 2, Math.max(pr.left + sw / 2, pr.right - sw / 2)) - pr.left - cbEl.clientLeft - sw / 2;
        const cy = clamp((vy1 + vy2) / 2, pr.top + sh / 2, Math.max(pr.top + sh / 2, pr.bottom - sh / 2)) - pr.top - cbEl.clientTop - sh / 2;
        st.style.setProperty('left', Math.round(cx) + 'px');
        st.style.setProperty('top', Math.round(cy) + 'px');
      };
      // 너무 큰 그림은 스티커 크기로 (그 뒤엔 📦 상자 탭 너비로 조절)
      const fit = () => { if (st.tagName === 'IMG' && !st.style.width && st.naturalWidth > 200) st.style.setProperty('width', '120px'); };
      fit(); place();
      if (st.tagName === 'IMG') st.addEventListener('load', fit, { once: true });
      st.querySelectorAll('img').forEach(im => { if (!im.complete) im.addEventListener('load', () => { place(); commitSoon(); }, { once: true }); });
      if (st.tagName === 'IMG' && !st.complete) st.addEventListener('load', () => { place(); commitSoon(); }, { once: true });
      link([]);
      commit(); fitFrame(); select(st); $('insPinRow').classList.add('on'); toast(pinned ? '🌟 고정 칸(헤더 등) 안에 붙였어요 · 스크롤해도 칸이랑 같이 다녀요' : '🌟 고른 상자에 붙였어요 · 상자가 움직이면 같이 움직여요 · 👆끌어서 옮겨요');
    }
    // 📌 스티커 위치 확정: 지금 자리를 px 로 박아서 코드로 꺼내 주기
    async function pin() {
      const d = doc(), w = frame.contentWindow, el = sel;
      if (!el || w.getComputedStyle(el).position !== 'absolute') { toast('🌟 스티커(둥실 띄운 것)를 먼저 골라 주세요'); return; }
      const par = el.offsetParent || d.body;
      ['right', 'bottom', 'transform'].forEach(k => el.style.removeProperty(k));
      el.style.setProperty('left', Math.round(el.offsetLeft) + 'px'); el.style.setProperty('top', Math.round(el.offsetTop) + 'px');
      commit();
      const c = el.cloneNode(true);
      [c, ...c.querySelectorAll('*')].forEach(n => [...n.attributes].forEach(a => { if (/^data-lab|^contenteditable$|^spellcheck$/.test(a.name)) n.removeAttribute(a.name); }));
      const code = c.outerHTML;
      const ps = par === d.body ? 'body' : Diff.selFor(par);
      const needRel = par !== d.body && par.style.position === 'relative';
      const css = needRel ? `${ps}{position:relative}` : '';
      // 🩷 쿄냐통신 kyonya-data.js 의 STICKERS 한 줄
      const im = el.tagName === 'IMG' ? el : el.querySelector('img');
      const px = v => { const m = String(v || '').match(/^(-?[\d.]+)px$/); return m ? Math.round(+m[1]) : null; };
      const wv = px(el.style.width), zv = parseInt(el.style.zIndex, 10);
      const line = im ? `    { at:'${ps.replace(/'/g, "\\'")}', src:'${im.getAttribute('src').replace(/'/g, "\\'")}', left:${px(el.style.left) ?? 0}, top:${px(el.style.top) ?? 0}${wv ? `, w:${wv}` : ''}${zv && zv !== 50 ? `, z:${zv}` : ''} },` : '';
      const blocks = [code, css, line];
      const html = `${line ? `<div class="chg-sec"><div class="chg-h">🩷 쿄냐통신용 한 줄 <small>→ kyonya-data.js 의 STICKERS:[ ] 안에 붙여 넣기</small><button class="btn mini pink" data-pc="2">📋 복사</button></div><textarea class="tx chg-code" readonly rows="2">${esc(line)}</textarea></div>` : ''}
        <p class="md-msg">📍 HTML로 넣을 땐 <b>${esc(ps)}</b> 안 · <b>맨 뒤</b>에 붙여 넣으세요 (preview.html)</p>
        <div class="chg-sec"><div class="chg-h">🌟 스티커 코드 <small>위치값 포함</small><button class="btn mini white" data-pc="0">📋 복사</button></div><textarea class="tx chg-code" readonly rows="4">${esc(code)}</textarea></div>
        ${css ? `<div class="chg-sec"><div class="chg-h">🎨 이것도 <small>→ kyonya.css 맨 아래 (스티커 자리의 기준이 돼요)</small><button class="btn mini white" data-pc="1">📋 복사</button></div><textarea class="tx chg-code" readonly rows="2">${esc(css)}</textarea></div>` : ''}
        <p class="lab-help">옮긴 뒤 🧹 초기화(✨ 바뀐 것만 창)를 누르면 실험실도 파일이랑 똑같아져요</p>`;
      Modal.open({ title: '📌 스티커 위치 확정', html, buttons: [{ label: '닫기 ♡', value: true, cls: 'pink', primary: true }] });
      const box = [...document.querySelectorAll('.md-overlay')].pop().querySelector('.md-box'); box.classList.add('wide', 'chg-box');
      box.querySelectorAll('[data-pc]').forEach(b => b.onclick = async () => { toast(await copyText(blocks[+b.dataset.pc]) ? '📋 복사했어요' : '⚠️ 복사 실패'); });
      box.querySelectorAll('.chg-code').forEach(t => t.onfocus = () => t.select());
    }
    $('insPin').onclick = pin;
    // 🔗 넣은 요소 ↔ 코드 칸 연결: 코드를 고치면 미리보기도 바로 바뀌어요
    let linked = [];
    function link(nodes) {
      linked = nodes;
      const els = nodes.filter(n => n.nodeType === 1 && n.tagName !== 'STYLE');
      $('insLink').hidden = !nodes.length;
      $('insLink').innerHTML = nodes.length ? `🔗 연결됨: <b>${esc(els.map(label).slice(0, 3).join(', ') || 'style')}</b>${els.length > 3 ? ` 외 ${els.length - 3}개` : ''} · 위 코드를 고치면 바로 바뀌어요<span class="ins-btns"><button id="insDone" class="ok">✔ 이대로 적용</button><button id="insUnlink">연결만 끊기</button></span>` : '';
      if (nodes.length) {
        $('insUnlink').onclick = () => link([]);
        $('insDone').onclick = () => { clearTimeout(lt); commit(); link([]); $('insCode').value = ''; toast('✔ 적용했어요 · 다음 블럭을 넣어 보세요'); };
      }
    }
    let lt = null;
    // 연결된 상태에서 코드를 "통째로" 새로 붙여 넣으면 → 새 블럭으로 보고 연결을 끊어요 (앞에 넣은 게 안 바뀌게)
    $('insCode').addEventListener('paste', () => {
      const ta = $('insCode');
      if (linked.length && (!ta.value.trim() || (ta.selectionStart === 0 && ta.selectionEnd === ta.value.length))) {
        clearTimeout(lt); commit(); link([]); toast('새 코드라서 앞 블럭은 그대로 두었어요 · ➕ 넣기를 눌러 주세요');
      }
    });
    $('insCode').addEventListener('input', () => {
      if (!linked.length) return;
      clearTimeout(lt);
      lt = setTimeout(() => {
        const alive = linked.filter(n => n.isConnected); if (!alive.length) { link([]); return; }
        const d = doc(); const tpl = d.createElement('template'); tpl.innerHTML = $('insCode').value;
        const nodes = [...tpl.content.childNodes];
        alive[0].before(tpl.content); alive.forEach(n => n.remove());
        const keep = nodes.filter(n => n.nodeType === 1 || n.textContent.trim());
        linked = keep; const first = keep.find(n => n.nodeType === 1 && n.tagName !== 'STYLE');
        fitFrame(); commitSoon(); if (first) select(first); link(keep);
      }, 350);
    });
    $('insGrab').onclick = () => {
      const d = doc(); if (!sel || sel === d.body) { toast('미리보기에서 요소를 먼저 골라 주세요'); return; }
      const c = sel.cloneNode(true); c.removeAttribute('data-lab-sel'); c.querySelectorAll('[data-lab-hov],[data-lab-sel]').forEach(n => { n.removeAttribute('data-lab-hov'); n.removeAttribute('data-lab-sel'); });
      $('insCode').value = c.outerHTML; link([sel]); toast('📥 코드를 가져왔어요 · 고치면 바로 바뀌어요');
    };
    $('insGo').onclick = () => insert();
    // 자주 쓰는 요소
    let snips = store.json('lab.snips', []) || [];
    const drawSnips = () => { $('insSnips').innerHTML = snips.map((x, i) => `<span class="ins-snip"><button data-si="${i}" title="${esc(x.code.slice(0, 120))}">${esc(x.name)}</button><button data-sd="${i}">✕</button></span>`).join(''); };
    $('insSave').onclick = async () => {
      const code = $('insCode').value.trim(); if (!code) { toast('저장할 코드를 먼저 붙여 넣어 주세요'); return; }
      const r = await Modal.prompt('💾 자주 쓰는 요소', [{ name: 'name', label: '이름', placeholder: '예: 분홍 리본 버튼' }]); if (!r) return;
      snips.unshift({ name: r.name.trim() || '요소', code }); store.setJson('lab.snips', snips); drawSnips(); toast('💾 저장했어요');
    };
    $('insSnips').onclick = async e => {
      const a = e.target.closest('[data-si]'); if (a) { $('insCode').value = snips[+a.dataset.si].code; return; }
      const dl = e.target.closest('[data-sd]'); if (dl && await Modal.confirm('이 요소를 목록에서 뺄까요?')) { snips.splice(+dl.dataset.sd, 1); store.setJson('lab.snips', snips); drawSnips(); }
    };
    drawSnips();

    // 위치 칸 보여주기
    function show() {
      const d = doc(); const ok = !!sel && d && sel !== d.body;
      $('posEmpty').hidden = ok; $('posBody').hidden = !ok; if (!ok) return;
      const fl = isFloat(sel); $('posFloat').checked = fl; $('posFree').hidden = !fl;
      const ml = sel.style.marginLeft, mr = sel.style.marginRight;
      const a = ml === 'auto' && mr === 'auto' ? 'center' : ml === 'auto' ? 'right' : mr === 'auto' ? 'left' : '';
      document.querySelectorAll('#posAlign button').forEach(b => b.classList.toggle('on', !fl && b.dataset.a === a));
      if (fl) {
        const x = num(sel.style.left), y = num(sel.style.top);
        $('posX').value = x ? x.n : 0; $('posXu').value = x ? x.u : '%';
        $('posY').value = y ? y.n : 0; $('posYu').value = y ? y.u : 'px';
      }
    }
    const parentOf = el => el.parentElement || doc().body;
    function unfloat(el) { ['position', 'left', 'top', 'right', 'bottom', 'transform'].forEach(p => el.style.removeProperty(p)); }
    $('posAlign').onclick = e => {
      const b = e.target.closest('[data-a]'); if (!b || !sel) return;
      unfloat(sel);
      const cs = frame.contentWindow.getComputedStyle(sel);
      if (/^inline/.test(cs.display)) sel.style.setProperty('display', 'block');
      if (!sel.style.width) sel.style.setProperty('width', 'fit-content');
      const [l, r] = { left: ['0', 'auto'], center: ['auto', 'auto'], right: ['auto', '0'] }[b.dataset.a];
      sel.style.setProperty('margin-left', l); sel.style.setProperty('margin-right', r);
      commit(); fitFrame(); showBox();
    };
    $('posFloat').onchange = () => {
      if (!sel) return;
      if ($('posFloat').checked) {
        const par = parentOf(sel), w = frame.contentWindow;
        if (w.getComputedStyle(par).position === 'static') par.style.setProperty('position', 'relative');
        const r = sel.getBoundingClientRect(), pr = par.getBoundingClientRect();
        const x = r.left - pr.left - par.clientLeft, y = r.top - pr.top - par.clientTop;
        sel.style.setProperty('margin', '0'); sel.style.setProperty('position', 'absolute');
        sel.style.setProperty('left', (par.clientWidth ? (x / par.clientWidth * 100).toFixed(2) : 0) + '%');
        sel.style.setProperty('top', Math.round(y) + 'px');
        if (!sel.style.zIndex) sel.style.setProperty('z-index', '5');
        toast('🎈 띄웠어요 · 끌어서 옮겨 보세요');
      } else { unfloat(sel); sel.style.removeProperty('z-index'); }
      commit(); fitFrame(); showBox();
    };
    function setXY() {
      if (!isFloat(sel)) return;
      sel.style.setProperty('left', (+$('posX').value || 0) + $('posXu').value);
      sel.style.setProperty('top', (+$('posY').value || 0) + $('posYu').value);
      commitSoon();
    }
    ['posX', 'posY'].forEach(id => {
      $(id).addEventListener('input', setXY);
      $(id).addEventListener('keydown', e => { if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; e.preventDefault(); $(id).value = +((+$(id).value || 0) + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1)).toFixed(2); setXY(); });
    });
    // 단위를 바꾸면 같은 자리를 새 단위로 다시 계산
    ['posXu', 'posYu'].forEach(id => $(id).onchange = () => {
      if (!isFloat(sel)) return;
      const par = parentOf(sel), cs = frame.contentWindow.getComputedStyle(sel);
      const isX = id === 'posXu', px = parseFloat(isX ? cs.left : cs.top), size = isX ? par.clientWidth : par.clientHeight;
      $(isX ? 'posX' : 'posY').value = $(id).value === '%' ? (size ? +(px / size * 100).toFixed(2) : 0) : Math.round(px);
      setXY();
    });
    $('posGrid').onclick = e => {
      const b = e.target.closest('[data-g]'); if (!b || !sel) return;
      if (!isFloat(sel)) { $('posFloat').checked = true; $('posFloat').onchange(); }
      const [gx, gy] = b.dataset.g.split(',').map(Number);
      sel.style.setProperty('left', gx + '%'); sel.style.setProperty('top', gy + '%');
      sel.style.setProperty('transform', gx || gy ? `translate(-${gx}%, -${gy}%)` : 'none');
      if (!gx && !gy) sel.style.removeProperty('transform');
      commit(); showBox();
    };

    // 끌어서 옮기기
    let drag = null, dragged = false;
    // 누른 곳이 🌟 스티커(띄운 것)면 그걸 돌려줘요 · 그림만 묶은 스티커 상자도
    const floatAt = t => {
      if (!t || t.nodeType !== 1) return null;
      if (isFloat(t)) return t;
      const p = t.parentElement;
      if (t.tagName === 'IMG' && isFloat(p) && [...p.children].every(c => c.tagName === 'IMG')) return p;
      return null;
    };
    function down(e) {
      if (ui.mode === 'pick' && e.button === 0 && !e.ctrlKey && !e.metaKey && group().length > 1 && group().some(n => n.contains(e.target))) return downGroup(e);
      if (ui.mode !== 'pick' || e.button !== 0 || e.ctrlKey || e.metaKey) return;
      if (!(isFloat(sel) && sel.contains(e.target))) {
        const f = floatAt(e.target); if (!f) return;
        select(f); picked = true;   // 처음 누른 스티커도 바로 고르고 끌어요
      }
      e.preventDefault();
      const cs = frame.contentWindow.getComputedStyle(sel), par = parentOf(sel);
      drag = { x: e.clientX, y: e.clientY, l: parseFloat(cs.left) || 0, t: parseFloat(cs.top) || 0, W: par.clientWidth, H: par.clientHeight, moved: false };
      const d = doc();
      const move = ev => {
        const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < 3) return; drag.moved = true;
        const L = drag.l + dx, T = drag.t + dy;
        sel.style.setProperty('left', $('posXu').value === '%' && drag.W ? (L / drag.W * 100).toFixed(2) + '%' : Math.round(L) + 'px');
        sel.style.setProperty('top', $('posYu').value === '%' && drag.H ? (T / drag.H * 100).toFixed(2) + '%' : Math.round(T) + 'px');
        show();
      };
      const up = () => { d.removeEventListener('pointermove', move); d.removeEventListener('pointerup', up); if (drag.moved) { dragged = true; commit(); fitFrame(); showBox(); } drag = null; };
      d.addEventListener('pointermove', move); d.addEventListener('pointerup', up);
    }
    // 여러 개 같이 끌기 (띄운 건 left/top, 아닌 건 translate)
    function downGroup(e) {
      e.preventDefault();
      const d = doc(), w = frame.contentWindow, x0 = e.clientX, y0 = e.clientY;
      const items = group().map(el => el.style.position === 'absolute'
        ? { el, f: true, l: parseFloat(w.getComputedStyle(el).left) || 0, t: parseFloat(w.getComputedStyle(el).top) || 0, pct: /%$/.test(el.style.left || ''), pctT: /%$/.test(el.style.top || ''), W: parentOf(el).clientWidth, H: parentOf(el).clientHeight }
        : { el, f: false, xy: trXY(el) });
      let moved = false;
      const move = ev => {
        const dx = ev.clientX - x0, dy = ev.clientY - y0;
        if (!moved && Math.hypot(dx, dy) < 3) return; moved = true;
        items.forEach(it => {
          if (it.f) {
            const L = it.l + dx, T = it.t + dy;
            it.el.style.setProperty('left', it.pct && it.W ? (L / it.W * 100).toFixed(2) + '%' : Math.round(L) + 'px');
            it.el.style.setProperty('top', it.pctT && it.H ? (T / it.H * 100).toFixed(2) + '%' : Math.round(T) + 'px');
          } else {
            const nx = Math.round(it.xy[0] + dx), ny = Math.round(it.xy[1] + dy);
            if (nx || ny) it.el.style.setProperty('translate', `${nx}px ${ny}px`); else it.el.style.removeProperty('translate');
          }
        });
      };
      const up = () => { d.removeEventListener('pointermove', move); d.removeEventListener('pointerup', up); if (moved) { dragged = true; commit(); fitFrame(); showBox(); } };
      d.addEventListener('pointermove', move); d.addEventListener('pointerup', up);
    }
    let picked = false;
    const wasDrag = () => { const v = dragged || picked; dragged = false; picked = false; return v; };
    return { show, down, wasDrag, insert, unlink: () => link([]) };
  })();

  /* ---------------- 📦 상자 안 "바로 꾸미기" ---------------- */
  const drawQkWhere = () => document.querySelectorAll('#qkWhere button').forEach(b => b.classList.toggle('on', b.dataset.w === ui.qkWhere));
  $('qkWhere').onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; ui.qkWhere = b.dataset.w; saveUi(); drawQkWhere(); drawCur(); };
  const WHERE = { 'background-color': '배경색', color: '글자색', 'border-color': '테두리색', 'box-shadow': '그림자색' };
  // live = 컬러피커를 끄는 중 (되돌리기 기록 없이 미리 칠해 보기)
  function paint(color, live) {
    if (!sel) { toast('상자를 먼저 골라 주세요'); return; }
    const cs = frame.contentWindow.getComputedStyle(sel);
    if (ui.qkWhere === 'background-color' && $('qkBgOnly').checked) sel.style.setProperty('background-image', 'none');
    if (ui.qkWhere === 'border-color' && cs.borderTopStyle === 'none') { sel.style.setProperty('border-style', 'solid'); sel.style.setProperty('border-width', '1px'); }
    if (ui.qkWhere === 'box-shadow') {
      const c0 = cs.boxShadow;
      sel.style.setProperty('box-shadow', !c0 || c0 === 'none' ? `3px 3px 0 ${color}` : c0.replace(/rgba?\([^)]*\)|#[0-9a-f]{3,8}\b/gi, color));
    } else sel.style.setProperty(ui.qkWhere, color);
    if (live) { drawCur(); return; }
    CP.set(color); CP.pushHist(); commit(); showBox(); drawQkSw();
    toast(`🎨 ${WHERE[ui.qkWhere]} ${color}`);
  }
  // 고른 상자에 지금 칠해진 색 (없으면 null)
  const toHex6 = (r, g, b) => '#' + [r, g, b].map(x => (+x).toString(16).padStart(2, '0')).join('');
  function curColor(where) {
    if (!sel) return null;
    const cs = frame.contentWindow.getComputedStyle(sel);
    let v;
    if (where === 'background-color') v = cs.backgroundColor;
    else if (where === 'color') v = cs.color;
    else if (where === 'border-color') { if (cs.borderTopStyle === 'none' || !parseFloat(cs.borderTopWidth)) return null; v = cs.borderTopColor; }
    else { if (!cs.boxShadow || cs.boxShadow === 'none') return null; v = (cs.boxShadow.match(/rgba?\([^)]*\)/) || [])[0]; }
    const m = String(v || '').match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?/);
    if (!m) return null;
    const a = m[4] === undefined ? 1 : +m[4];
    if (a === 0) return null;
    const hex = toHex6(Math.round(m[1]), Math.round(m[2]), Math.round(m[3]));
    return { hex, a, css: a < 1 ? `rgba(${Math.round(m[1])}, ${Math.round(m[2])}, ${Math.round(m[3])}, ${+a.toFixed(2)})` : hex };
  }
  function drawCur() {
    const c = curColor(ui.qkWhere), sw = $('curSw2');
    sw.classList.toggle('none', !c); sw.style.background = c ? c.css : '';
    if (document.activeElement !== $('qkHex')) { $('qkHex').value = c ? c.css : ''; $('qkHex').placeholder = c ? '#f689b6' : '없음 · 색 코드를 넣어 칠하기'; }
    $('qkPick').value = c ? c.hex : '#ffffff';
    document.querySelectorAll('#qkWhere button').forEach(b => {
      const x = curColor(b.dataset.w);
      b.innerHTML = `<i class="qw-dot${x ? '' : ' none'}" style="${x ? `background:${x.css}` : ''}"></i>${WHERE[b.dataset.w]}`;
    });
    $('qkNow').innerHTML = sel ? '지금 → ' + Object.keys(WHERE).map(w => { const x = curColor(w); return `${WHERE[w]} <b>${x ? esc(x.css) : '없음'}</b>`; }).join(' · ') : '';
  }
  $('qkPick').addEventListener('input', () => paint($('qkPick').value, true));
  $('qkPick').addEventListener('change', () => paint($('qkPick').value));
  function drawQkSw() {
    const used = [...new Set((cur.replace(/<style data-fontface[^>]*>[\s\S]*?<\/style>/gi, '').match(COLOR_RE) || []).map(c => c.toLowerCase().replace(/\s+/g, '')))].slice(0, 24);
    const hist = store.json(K.hist, []) || [], pals = store.json(K.pals, []) || [];
    const sw = c => `<button class="sw" data-q="${esc(c)}" title="${esc(c)}" style="background:${esc(c)}"></button>`;
    let html = '';
    if (hist.length) html += `<div class="qk-g">🕘 최근</div>` + hist.slice(0, 16).map(sw).join('');
    pals.forEach(p => { html += `<div class="qk-g">🎀 ${esc(p.name)}</div>` + p.colors.map(sw).join(''); });
    if (used.length) html += `<div class="qk-g">📄 이 코드에 쓰인 색</div>` + used.map(sw).join('');
    $('qkSw').innerHTML = html || '<span class="lab-help">🎨 색 탭에서 색을 고르거나 아래 칸에 코드를 넣어 보세요</span>';
  }
  $('qkSw').onclick = e => { const b = e.target.closest('[data-q]'); if (b) paint(b.dataset.q); };
  $('qkHex').addEventListener('keydown', e => { if (e.key === 'Enter') $('qkApply').click(); });
  $('qkHex').addEventListener('input', () => { const v = $('qkHex').value.trim(); if (CP.set(v)) { $('curSw2').classList.remove('none'); $('curSw2').style.background = v.startsWith('#') || v.startsWith('rgb') ? v : '#' + v; } });
  $('qkApply').onclick = () => { const v = $('qkHex').value.trim(); if (v && !CP.set(v)) { toast('색 코드를 확인해 주세요'); return; } paint(CP.hex()); };

  /* ---------------- ✨ 꾸미기 → 🧩 테두리 / 🌟 스티커 ---------------- */
  function showDeco(t) {
    ui.dt = t; saveUi();
    document.querySelectorAll('#decoTabs button').forEach(b => b.classList.toggle('on', b.dataset.dt === t));
    document.querySelectorAll('.deco-pane').forEach(p => p.hidden = p.dataset.dp !== t);
    if (t === 'color') { drawQkSw(); drawCur(); }
  }
  $('decoTabs').onclick = e => { const b = e.target.closest('[data-dt]'); if (b) showDeco(b.dataset.dt); };

  /* ---------------- ☑ 여러 개 골라서 정리 (이미지·스티커·테두리) ---------------- */
  function Bulk({ bar, grid, item, api }) {
    let on = false; const picked = new Set();
    const mark = () => grid.querySelectorAll(item).forEach(el => el.classList.toggle('picked', picked.has(el.dataset.id)));
    const drawBar = () => {
      bar.innerHTML = on
        ? `<span class="bk-n">✔ <b>${picked.size}</b>개 골랐어요</span><button data-bk="all">전부</button><button data-bk="move">📁 분류 옮기기</button><button data-bk="del" class="danger">🗑 지우기</button><button data-bk="done" class="pink">완료</button>`
        : `<button data-bk="on">☑ 여러 개 골라서 정리</button>`;
      bar.classList.toggle('on', on); grid.classList.toggle('bulk', on); mark();
    };
    new MutationObserver(() => { if (on) mark(); }).observe(grid, { childList: true });
    grid.addEventListener('click', e => {
      if (!on) return; e.stopPropagation(); e.preventDefault();
      const it = e.target.closest(item); if (!it || it.classList.contains('repo')) return;
      const id = it.dataset.id; picked.has(id) ? picked.delete(id) : picked.add(id); drawBar();
    }, true);
    grid.addEventListener('mouseover', e => { if (on) e.stopPropagation(); }, true);
    bar.onclick = async e => {
      const b = e.target.closest('[data-bk]'); if (!b) return; const k = b.dataset.bk;
      if (k === 'on') { on = true; picked.clear(); }
      else if (k === 'done') { on = false; picked.clear(); }
      else if (k === 'all') { const ids = [...grid.querySelectorAll(item)].filter(x => !x.classList.contains('repo')).map(x => x.dataset.id); const all = ids.length && ids.every(i => picked.has(i)); ids.forEach(i => all ? picked.delete(i) : picked.add(i)); }
      else if (!picked.size) { toast('먼저 눌러서 골라 주세요'); return; }
      else if (k === 'move') {
        const tags = api.tags();
        let t = await Modal.choose(`📁 ${picked.size}개를 어느 분류로?`, [...tags.map(x => ({ value: x, label: '📁 ' + x })), { value: '\u0000', label: '(분류 없음)' }, { value: '\u0001', label: '＋ 새 분류 만들기' }], tags[0] || '\u0001', { ok: '옮기기 ♡' });
        if (t === null) return;
        if (t === '\u0001') { const r = await Modal.prompt('📁 새 분류', [{ name: 'tag', label: '분류 이름' }], { ok: '만들고 옮기기 ♡' }); t = r && r.tag.trim(); if (!t) return; }
        if (t === '\u0000') t = '';
        api.move(picked, t); toast(t ? `📁 ${t} 로 옮겼어요` : '분류를 뺐어요'); picked.clear();
      }
      else if (k === 'del') { if (!(await Modal.confirm(`${picked.size}개를 지울까요?`))) return; api.del(picked); picked.clear(); toast('🗑 지웠어요'); }
      drawBar();
    };
    drawBar();
  }

  const ST = (() => {
    let list = store.json('lab.stickers', []) || [];
    let extra = store.json('lab.stTags', []) || [];
    const save = () => store.setJson('lab.stickers', list);
    const code = x => x.html || `<img src="${x.url}"${x.style ? ` style="${x.style}"` : ''}>`;
    const all = () => list.concat(repoStks());
    function draw() {
      const A = all();
      const tags = [...new Set(list.map(x => x.tag).filter(Boolean).concat(extra))].sort((a, b) => a.localeCompare(b, 'ko'));
      if (repoStks().length) tags.push(STK_TAG);
      if (ui.stTag && !tags.includes(ui.stTag)) ui.stTag = '';
      $('stTags').innerHTML = `<select class="inp st-sel" id="stSel" title="분류">${[['', `🌟 전부 (${A.length})`], ...tags.map(t => [t, `${t === STK_TAG ? '' : '📁 '}${t} (${A.filter(x => x.tag === t).length})`])]
        .map(([v, l]) => `<option value="${esc(v)}" ${v === (ui.stTag || '') ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select><button class="lb-btn sm" data-st-new title="새 분류">${svg('plus')}<span>새 분류</span></button>`;
      $('stSel').onchange = () => { ui.stTag = $('stSel').value; saveUi(); draw(); };
      const items = A.filter(x => !ui.stTag || x.tag === ui.stTag);
      $('stGrid').innerHTML = items.map(x => `<div class="st-it${x.repo ? ' repo' : ''}" data-id="${esc(x.id)}">${x.repo ? '<span class="rp">📦</span>' : ''}<div class="st-th" title="${esc(x.name || x.url || '코드')}">${code(x)}</div>
        <div class="g-ft"><span>${esc(x.name || '')}</span>${x.repo ? '' : `<button data-sted="${x.id}">✎</button>`}<button data-stcp="${esc(x.id)}" title="코드 복사">📋</button>${x.repo ? '' : `<button data-stdel="${x.id}">✕</button>`}</div></div>`).join('')
        || '<div class="lab-empty">스티커 주소를 붙여 넣어 보세요 ♪</div>';
    }
    async function add(url) {
      url = url.trim(); if (!/^(https?:)?\/\//.test(url) && !/^data:image/.test(url)) { toast('이미지 주소가 아니에요'); return false; }
      if (list.some(x => x.url === url)) { toast('이미 있어요'); return false; }
      const ok = await new Promise(res => { const im = new Image(); im.onload = () => res(true); im.onerror = () => res(false); im.src = url; setTimeout(() => res(false), 8000); });
      if (!ok) { toast('⚠️ 이미지를 못 불러왔어요'); return false; }
      list.unshift({ id: Date.now().toString(36), url, name: '', tag: ui.stTag === STK_TAG ? '' : (ui.stTag || ''), style: '' }); save(); draw(); toast('🌟 스티커 저장!'); return true;
    }
    $('stUrl').addEventListener('paste', () => setTimeout(async () => { if (await add($('stUrl').value)) $('stUrl').value = ''; }, 0));
    $('stUrl').addEventListener('keydown', async e => { if (e.key === 'Enter' && await add($('stUrl').value)) $('stUrl').value = ''; });
    $('stCode').onclick = async () => {
      const r = await Modal.prompt('📝 코드로 스티커 추가', [
        { name: 'html', label: '코드 (img 여러 개를 묶은 것도 OK)', type: 'textarea', rows: 4, placeholder: '<img src="..." style="filter: saturate(0.4)">' },
        { name: 'name', label: '이름' }, { name: 'tag', label: '분류', value: ui.stTag || '' }]);
      if (!r || !r.html.trim()) return;
      list.unshift({ id: Date.now().toString(36), html: r.html.trim(), name: r.name.trim(), tag: r.tag.trim() }); save(); draw(); toast('🌟 저장!');
    };
    $('stTags').onclick = async e => {
      if (e.target.closest('[data-st-new]')) {
        const r = await Modal.prompt('📁 새 분류', [{ name: 'tag', label: '분류 이름', placeholder: '예: 구분선 / 리본 / 하트' }], { ok: '만들기 ♡' });
        const t = r && r.tag.trim(); if (!t) return; if (!extra.includes(t)) { extra.push(t); store.setJson('lab.stTags', extra); } ui.stTag = t; saveUi(); draw(); return;
      }
    };
    $('stGrid').onclick = async e => {
      const get = id => all().find(x => x.id === id);
      const ed = e.target.closest('[data-sted]');
      if (ed) {
        const x = get(ed.dataset.sted);
        const fields = x.html ? [{ name: 'html', label: '코드', type: 'textarea', rows: 4, value: x.html }] : [{ name: 'style', label: '꾸밈 style (예: filter: saturate(0.4))', value: x.style || '' }];
        const r = await Modal.prompt('🌟 스티커 정보', [{ name: 'name', label: '이름', value: x.name || '' }, { name: 'tag', label: '분류', value: x.tag || '' }, ...fields]);
        if (!r) return; x.name = r.name.trim(); x.tag = r.tag.trim(); if (x.html) x.html = r.html.trim(); else x.style = r.style.trim(); save(); draw(); return;
      }
      const cp = e.target.closest('[data-stcp]'); if (cp) { toast(await copyText(code(get(cp.dataset.stcp))) ? '📋 코드 복사!' : '⚠️ 복사 실패'); return; }
      const dl = e.target.closest('[data-stdel]'); if (dl) { if (await Modal.confirm('이 스티커를 뺄까요?')) { list = list.filter(x => x.id !== dl.dataset.stdel); save(); draw(); } return; }
      const it = e.target.closest('.st-th'); if (!it) return;
      let html = code(get(it.parentElement.dataset.id));
      if (ui.stPx) {   // 🔲 픽셀 선명하게 켜져 있으면 그림마다 image-rendering: pixelated
        const t = document.createElement('template'); t.innerHTML = html;
        t.content.querySelectorAll('img').forEach(im => im.style.setProperty('image-rendering', 'pixelated'));
        html = t.innerHTML;
      }
      Pos.insert(html, 'sticker');   // 누르면 바로 🌟 스티커로 둥실
    };
    // 처음 한 번 기본 스티커 넣기 (같은 주소는 건너뛰어요)
    function seed(items) {
      let n = 0;
      items.forEach(x => { const key = x.url || x.html; if (list.some(y => (y.url || y.html) === key)) return; list.push({ id: Date.now().toString(36) + (n++), name: '', style: '', ...x }); });
      if (n) save();
      draw();
    }
    Bulk({ bar: $('stBulk'), grid: $('stGrid'), item: '.st-it', api: {
      tags: () => [...new Set(list.map(x => x.tag).filter(Boolean).concat(extra))].sort((a, b) => a.localeCompare(b, 'ko')),
      move: (ids, t) => { list.forEach(x => { if (ids.has(x.id)) x.tag = t; }); if (t && !extra.includes(t)) { extra.push(t); store.setJson('lab.stTags', extra); } save(); draw(); },
      del: ids => { list = list.filter(x => !ids.has(x.id)); save(); draw(); } } });
    return { draw, seed };
  })();

  /* ---------------- 기본 테두리 · 기본 스티커 ---------------- */
  const GH = 'https://raw.githubusercontent.com/okayletsgo555/img/main/';
  const PRESET_BORDERS = [
    ['핑크 바탕 흰 레이스', 'https://i.ibb.co/fGPRTPf3/845a1b88f45093126c643cc449063282-2-1.png', 19, 16, true, 'round'],
    ['핑크 레이스', 'https://i.pinimg.com/736x/28/bc/de/28bcde7d693b3af93ffbfd46bdf1b1bf.jpg', 29, 20, false, 'round'],
    ['핑크 바탕 흰 프릴', 'https://i.ibb.co/0pqr6qj7/tumblr-4b6c9c0de67b030673c1e73b3bb9355b-d5e71ae6-1280-3-6-1.png', 33, 16, true, 'round'],
    ['베개', 'https://i.ibb.co/7JhsDvHP/845a1b88f45093126c643cc449063282.png', 30, 16, false, 'round'],
    ['하트 프레임', 'https://i.ibb.co/CKjD0HSw/borderhearts.png', 33, 10, false, 'round'],
    ['흰 바탕 흰 레이스', 'https://i.ibb.co/B2V1n8Nh/tumblr-4b6c9c0de67b030673c1e73b3bb9355b-d5e71ae6-1280-3.png', 30, 18, false, 'round'],
    ['식탁보', 'https://i.ibb.co/7dQ5p0W7/site-lace-alt-2.png', 15, 20, true, 'round'],
    ['그레이 프레임 (회색 올록볼록)', GH + '%EA%B7%B8%EB%A0%88%EC%9D%B4%20%ED%94%84%EB%A0%88%EC%9E%84.png', 8, 7, true, 'round'],
    ['헤더용 프레임 (진함)', 'https://miruxoz.github.io/workshop/frames/header.png', 15, 9, false, 'round'],
    ['손수건 (옅음)', 'https://i.postimg.cc/jdM6yh46/qoxgh5.png', 8, 9, false, 'round'],
    ['흰 레이스', 'https://cdn.jsdelivr.net/gh/dearcoeur/coeur-assets@main/media/borders/renda-bg.png', 18, 26, false, 'repeat'],
    ['모카 #1', 'https://mocha.crd.co/assets/images/gallery10/11b35e57.png?v=667e73fe', 16, 9, false, 'round'],
    ['모카 #2', 'https://mocha.crd.co/assets/images/gallery06/08abca77.png?v=667e73fe', 18, 9, false, 'round'],
    ['모카 #3', 'https://mocha.crd.co/assets/images/gallery06/1a15c3f7.png?v=667e73fe', 13, 9, false, 'round'],
    ['모카 #4', 'https://mocha.crd.co/assets/images/gallery06/8258070e.png?v=667e73fe', 20, 9, false, 'round'],
    ['모카 #5', 'https://mocha.crd.co/assets/images/gallery06/479c2895.png?v=667e73fe', 12, 9, false, 'round'],
    ['모카 #6', 'https://mocha.crd.co/assets/images/gallery06/3c95f95f.png?v=667e73fe', 12, 9, false, 'round'],
    ['모카 #7', 'https://mocha.crd.co/assets/images/gallery06/37e5b5a5.png?v=667e73fe', 7, 9, false, 'round'],
    ['#8', 'https://i.imgur.com/cKNXWMc.png', 26, 9, false, 'round'],
    ['#9', 'https://i.pinimg.com/736x/f5/0f/15/f50f15556f9389e6ebd39ad69cb55d72.jpg', 26, 9, false, 'round'],
    ['#10 picmix', GH + 'picmix.com_2415834.png', 70, 9, false, 'round'],
    ['#13 FsgoCPW', GH + 'FsgoCPW.png', 8, 7, true, 'round'],
    ['#14 NJa4bp2', GH + 'NJa4bp2.png', 8, 7, true, 'round']
  ].map(([name, url, slice, width, fill, rep]) => ({ name, url, slice: String(slice), width: String(width), out: '0', rep, fill }));
  const D = 'https://decomail.space/dividers/';
  const PRESET_STICKERS = [
    ['grey/22.png', 'filter: saturate(0.4)'], ['pink/500.png', 'filter: saturate(0.4)'], ['pink/625.gif', 'filter: saturate(0.7)'], ['pink/694.png', ''],
    ['red/240.png', 'filter: saturate(0.4)'], ['blue/145.png', 'filter: saturate(0.3)'], ['white/84.gif', ''], ['blue/168.gif', ''], ['blue/287.png', 'filter: saturate(0.5)']
  ].map(([u, style]) => ({ url: D + u, style, tag: '구분선' }))
    .concat([{ tag: '구분선', name: '파란 리본 두 개', html: `<div><img src="${D}blue/212.gif" style="filter: saturate(0.3)"><img src="${D}blue/212.gif" style="filter: saturate(0.3) brightness(1.1)"></div>` }]);

  /* ---------------- 탭 ---------------- */
  function showTab(t) {
    t = TAB_OLD[t] || t;
    ui.tab = t; saveUi();
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
    document.querySelectorAll('.lab-tools .lab-pane').forEach(p => p.hidden = p.dataset.pane !== t);
    if (t === 'txt') renderFonts();
    if (t === 'css') drawRules();
    if (t === 'deco' && ui.dt === 'color') { drawQkSw(); drawCur(); }
  }
  const goDeco = dt => { showTab('deco'); showDeco(dt); };
  $('tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) showTab(b.dataset.tab); };

  // 각 탭 위에 "지금 무엇에 적용되는지" 안내
  function goals() {
    const box = sel ? `고른 상자 <b>${esc(label(sel))}</b>` : '<b>상자를 아직 안 골랐어요</b>';
    const repHtml = (type, what) => rep && rep.type === type ? `<div class="lab-goal rep">🔁 <b>바꾸기 대상</b> ${what} → 고르면 <b>쓰인 곳 전부</b> 바뀌어요 <button data-unrep>그만</button></div>` : '';
    $('imgGoal').innerHTML = repHtml('img', `<span>${esc(rep?.value || '').slice(0, 60)}</span>`) || `<div class="lab-goal">🎯 ${box}의 배경 이미지로 들어가요</div>`;
    $('fontGoal').innerHTML = repHtml('font', `<span>${esc(rep?.value || '')}</span>`) || `<div class="lab-goal">🎯 ✏️글자 모드에서 드래그한 글자가 있으면 그 글자에, 없으면 ${box}에 들어가요</div>`;
    $('colorGoal').innerHTML = repHtml('color', `<span class="lab-cur-sw" style="display:inline-block;vertical-align:middle;background:${esc(rep?.value || '')}"></span> ${esc(rep?.value || '')} <button data-repapply>지금 색으로 전부 바꾸기</button>`);
    $('bdGoal').innerHTML = `<div class="lab-goal">🎯 ${box}에 입혀요</div>`;
    document.querySelectorAll('[data-unrep]').forEach(b => b.onclick = () => { rep = null; goals(); scanList(); });
    document.querySelectorAll('[data-repapply]').forEach(b => b.onclick = () => replaceAll('color', rep.value, CP.hex()));
  }

  /* ---------------- 🔍 목록 (색·이미지·폰트 모으기) ---------------- */
  const COLOR_RE = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*[\d.]+\s*)?\)/g;
  const IMG_RE = /url\(\s*(['"]?)([^'")]+?)\1\s*\)|<img[^>]+src\s*=\s*(['"])([^'"]+)\3/gi;
  const FONT_RE = /font-family\s*:\s*([^;}<]+)/gi;
  function scanList() {
    const text = cur.replace(/<style data-fontface[^>]*>[\s\S]*?<\/style>/gi, '');
    const cMap = new Map();
    (text.match(COLOR_RE) || []).forEach(c => { const k = c.toLowerCase().replace(/\s+/g, ''); cMap.set(k, (cMap.get(k) || 0) + 1); });
    const iMap = new Map(); let m; IMG_RE.lastIndex = 0;
    while ((m = IMG_RE.exec(text))) { const u = (m[2] || m[4] || '').trim(); if (u && !/^data:/.test(u)) iMap.set(u, (iMap.get(u) || 0) + 1); else if (u) iMap.set(u, (iMap.get(u) || 0) + 1); }
    const fMap = new Map(); FONT_RE.lastIndex = 0;
    while ((m = FONT_RE.exec(text))) { const first = m[1].split(',')[0].trim().replace(/^['"]|['"]$/g, '').replace(/&quot;/g, ''); if (first && !/^(inherit|initial|unset)$/i.test(first)) fMap.set(first, (fMap.get(first) || 0) + 1); }
    $('lcN').textContent = cMap.size + '개'; $('liN').textContent = iMap.size + '개'; $('lfN').textContent = fMap.size + '개';
    $('lColors').innerHTML = [...cMap].sort((a, b) => b[1] - a[1]).map(([c, n]) => `<button class="sw ${rep?.type === 'color' && rep.value === c ? 'on' : ''}" data-c="${esc(c)}" title="${esc(c)} · ${n}곳" style="background:${esc(c)}"><small>${n}</small></button>`).join('') || '<span class="lab-help">없어요</span>';
    $('lImgs').innerHTML = [...iMap].map(([u, n]) => `<div class="li-it ${rep?.type === 'img' && rep.value === u ? 'on' : ''}" data-u="${esc(u)}" title="${esc(u)}" style="background-image:url('${esc(u)}')"><small>${n}곳</small><button class="sv" data-save="${esc(u)}" title="갤러리에 저장">💾</button></div>`).join('') || '<span class="lab-help">없어요</span>';
    $('lFonts').innerHTML = [...fMap].map(([f, n]) => `<button class="lf-it ${rep?.type === 'font' && rep.value === f ? 'on' : ''}" data-f="${esc(f)}" style="font-family:'${esc(f)}'"><span>${esc(f)}</span><small>${n}곳</small></button>`).join('') || '<span class="lab-help">없어요</span>';
  }
  $('lColors').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; rep = { type: 'color', value: b.dataset.c }; CP.set(b.dataset.c); scanList(); goals(); goDeco('color'); };
  $('lImgs').onclick = e => {
    const s = e.target.closest('[data-save]'); if (s) { e.stopPropagation(); Gal.add(s.dataset.save); return; }
    const b = e.target.closest('[data-u]'); if (!b) return; rep = { type: 'img', value: b.dataset.u }; scanList(); goals(); goDeco('bg');
  };
  $('lFonts').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; rep = { type: 'font', value: b.dataset.f }; scanList(); goals(); showTab('txt'); };

  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function replaceAll(type, from, to) {
    clearTimeout(ct); commit();
    let html = cur, n = 0;
    if (type === 'color') {
      const loose = from.startsWith('rgb') ? new RegExp(reEsc(from).replace(/,/g, '\\s*,\\s*').replace(/\\\(/, '\\(\\s*').replace(/\\\)$/, '\\s*\\)'), 'gi') : new RegExp(reEsc(from) + '(?![0-9a-fA-F])', 'gi');
      html = html.replace(loose, () => { n++; return to; });
    } else if (type === 'img') {
      html = html.split(from).join(to); n = cur.split(from).length - 1;
    } else if (type === 'font') {
      html = html.replace(/(font-family\s*:\s*)([^;}<]+)/gi, (all, a, list) => {
        const parts = list.split(','); const first = parts[0].trim().replace(/^['"]|['"]$/g, '').replace(/&quot;/g, '');
        if (first !== from) return all;
        n++; parts[0] = ` '${to}'`; return a + parts.join(',').trim();
      });
    }
    if (!n) { toast('바꿀 곳을 못 찾았어요'); return; }
    rep = type === 'font' ? { type, value: to } : { type, value: type === 'color' ? to.toLowerCase() : to };
    setHtml(html);
    if (type === 'font') setTimeout(() => { ensureFontFace(to); commit(); }, 300);
    toast(`🔁 ${n}곳을 바꿨어요`);
  }

  /* ---------------- 🔤 폰트 ---------------- */
  $('fSample').value = ui.sample;
  $('fSample').oninput = () => { ui.sample = $('fSample').value; saveUi(); renderFonts(); };
  $('fQ').oninput = renderFonts;
  $('fReload').onclick = async () => {
    if (typeof Repo === 'undefined' || !Repo.info()) { toast('깃허브 페이지 주소에서만 다시 읽을 수 있어요'); return; }
    try { await FontLib.refresh(); renderFonts(); toast('🔄 폰트를 다시 읽었어요'); } catch (e) { toast('⚠️ ' + e.message); }
  };
  // 지금 적용된 폰트 (드래그한 글자 → 고른 상자 순)
  function curFont() {
    let el = null;
    if (ui.mode === 'text' && lastRange && !lastRange.collapsed) { el = lastRange.commonAncestorContainer; if (el.nodeType !== 1) el = el.parentElement; }
    el = el || sel; if (!el || !frame.contentWindow) return '';
    return frame.contentWindow.getComputedStyle(el).fontFamily.split(',')[0].trim().replace(/^['"]|['"]$/g, '');
  }
  function renderFonts() {
    const q = $('fQ').value.trim().toLowerCase();
    const now = curFont();
    const all = FontLib.cached().filter(f => !q || (f.family + ' ' + (f.memo || '')).toLowerCase().includes(q));
    const fav = FontLib.favs();
    const dragged = ui.mode === 'text' && lastRange && !lastRange.collapsed ? lastRange.toString().replace(/\s+/g, ' ').trim().slice(0, 40) : '';
    const sample = dragged || ui.sample || 'あいう 가나다 ABC';
    const row = f => `<div class="ft-it ${f.family === now ? 'on' : ''}" data-f="${esc(f.family)}"><button class="st ${fav.includes(f.family) ? 'on' : ''}" data-star="${esc(f.family)}" title="즐겨찾기">★</button><span class="nm" title="${esc(f.family + (f.memo ? ' · ' + f.memo : ''))}">${f.family === now ? '✔ ' : ''}${esc(f.family)}</span><span class="sm" style="font-family:'${esc(f.family)}', sans-serif">${esc(sample)}</span></div>`;
    let html = '';
    const favs = all.filter(f => fav.includes(f.family));
    if (favs.length) html += `<div class="ft-g">★ 즐겨찾기</div>` + favs.map(row).join('');
    [...new Set(all.map(f => f.group))].forEach(g => { html += `<div class="ft-g">📁 ${esc(g)}</div>` + all.filter(f => f.group === g).map(row).join(''); });
    $('fList').innerHTML = (dragged ? `<div class="ft-drag">✏️ 드래그한 글자로 미리보는 중 · <b>${esc(dragged)}</b></div>` : '') + (now ? `<div class="ft-now">✔ 지금 폰트: <b style="font-family:'${esc(now)}'">${esc(now)}</b></div>` : '') + (html || '<div class="lab-empty">폰트가 없어요</div>');
  }
  $('fList').onclick = e => {
    const st = e.target.closest('[data-star]'); if (st) { FontLib.toggleFav(st.dataset.star); renderFonts(); return; }
    const it = e.target.closest('[data-f]'); if (!it) return;
    applyFont(it.dataset.f);
  };
  function applyFont(family) {
    if (rep && rep.type === 'font') { replaceAll('font', rep.value, family); return; }
    if (wrapSel({ 'font-family': `'${family}'` })) { ensureFontFace(family); commit(); toast(`🔤 드래그한 글자에 ${family}`); renderFonts(); return; }
    if (!sel) { toast('상자를 고르거나 ✏️글자 모드에서 글자를 드래그해 주세요'); return; }
    sel.style.setProperty('font-family', `'${family}'`); ensureFontFace(family); commit(); fitFrame(); toast(`🔤 ${family}`); renderFonts();
  }

  /* ---------------- ✏️ 드래그한 글자 ---------------- */
  function onSel() {
    if (ui.mode !== 'text') return;
    const d = doc(); const s = d && d.getSelection();
    if (s && s.rangeCount && d.body.contains(s.getRangeAt(0).startContainer)) caret = s.getRangeAt(0).cloneRange();
    if (!s || !s.rangeCount || s.isCollapsed || !s.toString().trim()) { hideFloat(); if (lastRange) { lastRange = null; if (ui.tab === 'txt') renderFonts(); } TB.state(); return; }
    lastRange = s.getRangeAt(0).cloneRange();
    if (ui.tab === 'txt') renderFonts();
    TB.state();
    return; // (예전 떠다니는 도구는 위 글자 도구막대로 옮겼어요)
    const r = lastRange.getBoundingClientRect(), fr = frame.getBoundingClientRect();
    const fl = $('float'); fl.hidden = false;
    const top = fr.top + r.top - fl.offsetHeight - 8, left = Math.min(Math.max(8, fr.left + r.left), window.innerWidth - fl.offsetWidth - 8);
    fl.style.top = Math.max(8, top < 8 ? fr.top + r.bottom + 8 : top) + 'px'; fl.style.left = left + 'px';
  }
  function hideFloat() { $('float').hidden = true; }
  // 고른 상자 안의 글자만 전부 선택 (Ctrl+A)
  function selectAllIn(el) {
    const d = doc(); if (!d || !el) return;
    if (ui.mode !== 'text') { ui.mode = 'text'; saveUi(); applyMode(); }
    const r = d.createRange(); r.selectNodeContents(el);
    const s = d.getSelection(); s.removeAllRanges(); s.addRange(r);
    frame.contentWindow.focus();
    setTimeout(onSel, 0);
    toast('✏️ 상자 안 글자를 전부 골랐어요');
  }
  function wrapSel(styles) {
    const d = doc(); if (!d || ui.mode !== 'text' || !lastRange || lastRange.collapsed) return false;
    if (!d.body.contains(lastRange.commonAncestorContainer)) return false;
    const span = d.createElement('span');
    Object.entries(styles).forEach(([k, v]) => span.style.setProperty(k, v));
    try { span.appendChild(lastRange.extractContents()); lastRange.insertNode(span); }
    catch (e) { return false; }
    const s = d.getSelection(); s.removeAllRanges(); const r = d.createRange(); r.selectNodeContents(span); s.addRange(r); lastRange = r.cloneRange();
    fitFrame();
    return true;
  }
  $('flFont').innerHTML = '<option value="">폰트</option>' + FontLib.optionsHtml('', []);
  $('flFont').onchange = () => { const v = $('flFont').value.replace(/^lib:/, ''); if (v) applyFont(v); $('flFont').value = ''; };
  $('flSize').innerHTML += [9, 10, 11, 12, 13, 14, 16, 18, 20, 24, 28, 32].map(n => `<option>${n}px</option>`).join('');
  $('flSize').onchange = () => { if ($('flSize').value && wrapSel({ 'font-size': $('flSize').value })) commit(); $('flSize').value = ''; };
  $('flColor').onclick = () => { if (wrapSel({ color: CP.hex() })) { CP.pushHist(); commit(); } };
  $('flBold').onclick = () => { if (wrapSel({ 'font-weight': 'bold' })) commit(); };
  $('flClear').onclick = () => {
    const d = doc(); if (!lastRange) return;
    const text = lastRange.toString(); lastRange.deleteContents(); lastRange.insertNode(d.createTextNode(text)); commit(); hideFloat();
  };
  $('cpSel').onclick = () => { if (wrapSel({ color: CP.hex() })) { CP.pushHist(); commit(); toast('🎨 칠했어요'); } else toast('✏️ 글자 모드에서 글자를 먼저 드래그해 주세요'); };
  document.addEventListener('mousedown', e => { if (!e.target.closest('#float')) hideFloat(); });

  /* ---------------- ✏️ 글자 도구막대 ---------------- */
  const TB = (() => {
    const pop = $('tbPop');
    const MARKS = ['#fff3a8', '#ffd6e6', '#cfeaff', '#d6f5d6', '#e8dcff', '#ffe0c2'];
    const INKS = ['#333333', '#5a4a44', '#f689b6', '#e0434f', '#3f88c4', '#4f9a5c', '#9b7fd1', '#ffffff'];
    let colorNow = store.get('lab.tbColor', '#f689b6'), markNow = store.get('lab.tbMark', '#fff3a8');
    const bars = () => { $('tbColBar').style.background = colorNow; $('tbMarkBar').style.background = markNow; };
    // 폰트 · 크기
    const fillFonts = () => { $('tbFont').innerHTML = '<option value="">폰트</option>' + FontLib.optionsHtml('', []); };
    fillFonts();
    $('tbFont').onchange = () => { const v = $('tbFont').value.replace(/^lib:/, ''); if (v) applyFont(v); $('tbFont').value = ''; };
    $('tbSize').innerHTML += [8, 9, 10, 10.5, 11, 12, 13, 14, 16, 18, 20, 24, 28, 32, 40].map(n => `<option>${n}px</option>`).join('');
    $('tbSize').onchange = () => { if ($('tbSize').value && need()) { wrapSel({ 'font-size': $('tbSize').value }); commit(); } $('tbSize').value = ''; };
    const need = () => { if (lastRange && !lastRange.collapsed) return true; toast('글자를 먼저 드래그해 주세요'); return false; };
    const startEl = () => { const r = lastRange || caret; if (!r) return sel; let n = r.startContainer; if (n.nodeType !== 1) n = n.parentElement; return n; };
    const blockOf = () => {
      const w = frame.contentWindow, d = doc(); let n = startEl();
      while (n && n !== d.body && /^inline/.test(w.getComputedStyle(n).display)) n = n.parentElement;
      return n && n !== d.body ? n : sel;
    };
    function state() {
      const el = startEl(); if (!el || !frame.contentWindow) return;
      const cs = frame.contentWindow.getComputedStyle(el);
      $('tbSize').options[0].textContent = Math.round(parseFloat(cs.fontSize) * 10) / 10 + 'px';
      $('tbFont').options[0].textContent = cs.fontFamily.split(',')[0].replace(/['"]/g, '').trim() || '폰트';
    }
    // 팝업
    function openPop(btn, html, onPick, wide) {
      if (!pop.hidden && pop.dataset.for === btn.dataset.tb) { pop.hidden = true; return; }
      pop.innerHTML = '<button class="tp-x" title="닫기">✕</button>' + html; pop.dataset.for = btn.dataset.tb; pop.hidden = false;
      pop.classList.toggle('wide', !!wide); pop.style.width = '';
      if (wide) {
        // 🖼 이모지처럼 큰 건 미리보기 위쪽에 가로로 길게
        const st = $('stage').getBoundingClientRect(), W = Math.min(st.width - 24, 980);
        pop.style.width = W + 'px'; pop.style.left = (st.left + (st.width - W) / 2) + 'px'; pop.style.top = Math.max(8, st.top + 12) + 'px';
      } else {
        // 버튼 밑에 · 아래가 모자라면 버튼 위로
        const r = btn.getBoundingClientRect(), h = pop.offsetHeight;
        let top = r.bottom + 4; if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 4);
        pop.style.top = top + 'px'; pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - pop.offsetWidth - 8)) + 'px';
      }
      pop.onclick = e => { if (e.target.closest('.tp-x')) { pop.hidden = true; return; } onPick(e); };
      wireSq();
    }
    document.addEventListener('mousedown', e => { if (!e.target.closest('#tbPop, #tbar')) pop.hidden = true; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) pop.hidden = true; });   // Esc 로도 닫기
    const swRow = (cols, attr = 'data-c') => cols.map(c => `<button class="sw" ${attr}="${c}" style="background:${c}" title="${c}"></button>`).join('');
    // 🎨 네모 색상환 (채도·밝기 네모 + 색상 막대)
    const hsv2hex = (h, s, v) => { const f = n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); }; return '#' + [f(5), f(3), f(1)].map(x => x.toString(16).padStart(2, '0')).join(''); };
    const hex2hsv = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return [330, .5, 1]; const n = parseInt(m[1], 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
      let h = 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx]; };
    const sqHtml = now => `<div class="tp-sq" data-hex="${now}"><div class="sq"><i class="sq-dot"></i></div><input type="range" class="sq-h" min="0" max="359"></div>
      <div class="tp-row"><span class="lab-cur-sw sq-sw"></span><input class="tx sq-hex" maxlength="7" spellcheck="false"><button class="btn mini pink sq-ok" data-c="${now}">✔ 이 색</button></div>`;
    function wireSq() {
      const box = pop.querySelector('.tp-sq'); if (!box) return;
      const sq = box.querySelector('.sq'), dot = box.querySelector('.sq-dot'), hue = box.querySelector('.sq-h'), hexIn = pop.querySelector('.sq-hex'), sw = pop.querySelector('.sq-sw'), ok = pop.querySelector('.sq-ok');
      let [h, sa, v] = hex2hsv(box.dataset.hex);
      const paint = (fromHex) => {
        const hx = hsv2hex(h, sa, v);
        sq.style.background = `linear-gradient(transparent, #000), linear-gradient(90deg, #fff, hsl(${h} 100% 50%))`;
        dot.style.left = sa * 100 + '%'; dot.style.top = (1 - v) * 100 + '%'; dot.style.borderColor = v > .6 && sa < .4 ? '#333' : '#fff';
        hue.value = Math.round(h); sw.style.background = hx; ok.dataset.c = hx; if (!fromHex) hexIn.value = hx;
      };
      const at = e => { const r = sq.getBoundingClientRect(); sa = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); v = 1 - Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)); paint(); };
      sq.addEventListener('pointerdown', e => { e.preventDefault(); at(e); const mv = ev => at(ev), up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); });
      hue.oninput = () => { h = +hue.value; paint(); };
      hexIn.oninput = () => { const t = hexIn.value.trim(); if (/^#?[0-9a-f]{6}$/i.test(t)) { [h, sa, v] = hex2hsv(t.startsWith('#') ? t : '#' + t); paint(true); } };
      hexIn.onkeydown = e => { if (e.key === 'Enter') ok.click(); };
      paint();
    }
    function colorHtml(title, base, now) {
      const hist = (store.json(K.hist, []) || []).slice(0, 12), pals = store.json(K.pals, []) || [];
      return `<div class="tp-t">${title}</div>${sqHtml(now || CP.hex())}<div class="tp-s">🎀 기본</div><div class="lab-sw-list">${swRow(base)}</div>
        ${hist.length ? `<div class="tp-s">🕘 최근</div><div class="lab-sw-list">${swRow(hist)}</div>` : ''}
        ${pals.map(p => `<div class="tp-s">🎀 ${esc(p.name)}</div><div class="lab-sw-list">${swRow(p.colors)}</div>`).join('')}
        <div class="tp-row"><span class="lab-cur-sw" style="background:${CP.hex()}"></span><button class="btn mini white" data-c="${CP.hex()}">🎨 색 탭의 지금 색</button></div>`;
    }
    // 테두리 · 외곽선 모양
    const BOX = { sq: { border: '1px solid currentColor', padding: '0 3px' }, rd: { border: '1px solid currentColor', padding: '0 5px', 'border-radius': '8px' }, dot: { border: '1px dashed currentColor', padding: '0 3px' }, dbl: { border: '3px double currentColor', padding: '0 3px' } };
    function act(k, btn) {
      const d = doc(); if (!d) return;
      const done = () => { commit(); fitFrame(); state(); };
      switch (k) {
        case 'size-': case 'size+': {
          if (!need()) return; const cs = frame.contentWindow.getComputedStyle(startEl());
          wrapSel({ 'font-size': Math.max(6, parseFloat(cs.fontSize) + (k === 'size+' ? 1 : -1)) + 'px' }); done(); break;
        }
        case 'b': if (need()) { wrapSel({ 'font-weight': 'bold' }); done(); } break;
        case 'i': if (need()) { wrapSel({ 'font-style': 'italic' }); done(); } break;
        case 's': if (need()) { wrapSel({ 'text-decoration': 'line-through' }); done(); } break;
        case 'u': if (need()) { wrapSel({ 'text-decoration': 'underline', 'text-underline-offset': '2px' }); done(); } break;
        case 'color':
          openPop(btn, colorHtml('글자색', INKS, colorNow), e => { const c = e.target.closest('[data-c]'); if (!c) return; colorNow = c.dataset.c; store.set('lab.tbColor', colorNow); bars(); if (need()) { wrapSel({ color: colorNow }); CP.pushHist(colorNow); done(); } pop.hidden = true; });
          break;
        case 'mark':
          const full = store.get('lab.tbMarkFull') === '1';
          openPop(btn, `<div class="tp-mk"><button data-mk="0" class="${full ? '' : 'on'}"><span style="background:linear-gradient(transparent 55%, ${markNow} 55%)">아래 반만</span></button><button data-mk="1" class="${full ? 'on' : ''}"><span style="background:${markNow}">글자 전체</span></button></div>` + colorHtml('형광펜', MARKS, markNow), e => {
            const mk = e.target.closest('[data-mk]');
            if (mk) { store.set('lab.tbMarkFull', mk.dataset.mk); pop.querySelectorAll('[data-mk]').forEach(b => b.classList.toggle('on', b === mk)); return; }
            const c = e.target.closest('[data-c]'); if (!c) return; markNow = c.dataset.c; store.set('lab.tbMark', markNow); bars();
            if (need()) { wrapSel(store.get('lab.tbMarkFull') === '1' ? { 'background-color': markNow } : { background: `linear-gradient(transparent 55%, ${markNow} 55%)` }); done(); }
            pop.hidden = true;
          });
          break;
        case 'box':
          openPop(btn, `<div class="tp-t">글자 테두리</div><div class="tp-boxes">${Object.keys(BOX).map(t => `<button data-bx="${t}"><span style="${Object.entries(BOX[t]).map(([a, b]) => a + ':' + b).join(';')}">가나</span></button>`).join('')}</div>`, e => {
            const b = e.target.closest('[data-bx]'); if (!b) return; if (need()) { wrapSel(BOX[b.dataset.bx]); done(); } pop.hidden = true;
          });
          break;
        case 'outline':
          openPop(btn, `<div class="tp-t">외곽선 색</div><div class="lab-sw-list">${swRow(['#ffffff', '#fff6fa', '#333333', '#f689b6', CP.hex()])}</div>`, e => {
            const c = e.target.closest('[data-c]'); if (!c) return; const o = c.dataset.c;
            if (need()) { wrapSel({ 'text-shadow': [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].map(([x, y]) => `${x}px ${y}px 0 ${o}`).join(', ') }); done(); }
            pop.hidden = true;
          });
          break;
        case 'ruby': {
          if (!need()) return; const text = lastRange.toString();
          Modal.prompt('ルビ 후리가나 달기', [{ name: 'rt', label: `「${text}」 위에 작게 올릴 글자`, placeholder: '예: かんさつにっき' }], { ok: '달기 ♡' }).then(r => {
            if (!r || !r.rt.trim() || !lastRange) return;
            const ru = d.createElement('ruby'); ru.textContent = text; const rt = d.createElement('rt'); rt.textContent = r.rt.trim(); ru.appendChild(rt);
            lastRange.deleteContents(); lastRange.insertNode(ru); done();
          });
          break;
        }
        case 'al-left': case 'al-center': case 'al-right': case 'al-justify': {
          const b = blockOf(); if (!b) { toast('글자나 상자를 먼저 골라 주세요'); return; }
          const a = k.slice(3);
          b.style.setProperty('text-align', a);
          if (a === 'justify') { b.style.setProperty('word-break', 'break-word'); b.style.setProperty('overflow-wrap', 'anywhere'); }
          done(); break;
        }
        case 'vert': case 'horiz': {
          const v = k === 'vert';
          if (lastRange && !lastRange.collapsed && v) { wrapSel({ display: 'inline-block', 'writing-mode': 'vertical-rl', 'vertical-align': 'top' }); done(); break; }
          const b = blockOf(); if (!b) { toast('글자나 상자를 먼저 골라 주세요'); return; }
          if (v) b.style.setProperty('writing-mode', 'vertical-rl'); else { b.style.removeProperty('writing-mode'); let n = startEl(); while (n && n !== b) { n.style && n.style.removeProperty('writing-mode'); n = n.parentElement; } }
          done(); break;
        }
        case 'ls-': case 'ls+': {
          if (!need()) return; const cs = frame.contentWindow.getComputedStyle(startEl());
          const now = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing);
          wrapSel({ 'letter-spacing': (Math.round((now + (k === 'ls+' ? .5 : -.5)) * 10) / 10) + 'px' }); done(); break;
        }
        case 'lh':
          openPop(btn, `<div class="tp-t">줄 간격 (글자가 있는 줄 덩어리에)</div><div class="tp-row wrap">${[1.2, 1.4, 1.6, 1.8, 2, 2.4].map(v => `<button class="btn mini white" data-lh="${v}">${v}</button>`).join('')}</div>`, e => {
            const b2 = e.target.closest('[data-lh]'); if (!b2) return; const b = blockOf(); if (b) { b.style.setProperty('line-height', b2.dataset.lh); done(); } pop.hidden = true;
          });
          break;
        case 'emoji': emojiPop(btn); break;
        case 'clear': {
          if (!need()) return; const t = lastRange.toString(); lastRange.deleteContents(); lastRange.insertNode(d.createTextNode(t)); done(); break;
        }
      }
    }
    // 🖼 텍스트 이모지 팔레트
    async function emojiPop(btn) {
      let list = Emoji.cached();
      if (!list.length && typeof Repo !== 'undefined' && Repo.info()) { try { list = await Emoji.refresh(); } catch (e) {} }
      const groups = [...new Set(list.map(x => x.group))];
      let g = store.get('lab.tbEmoG', groups[0]); if (!groups.includes(g)) g = groups[0];
      const recent = store.json('lab.tbEmoRecent', []) || [];
      const grid = gg => list.filter(x => x.group === gg).map(x => `<button class="tp-emo" data-u="${esc(x.url)}" title="${esc(x.name || '')}"><img src="${esc(x.url)}" loading="lazy" alt=""></button>`).join('');
      openPop(btn, `<div class="tp-t">🖼 텍스트 이모지 <small>누르면 커서 자리에 쏙</small></div>
        <div class="tp-add"><input class="tx" id="tpEmoUrl" placeholder="🔗 새 GIF 주소 → 저장소에 추가 + 바로 넣기">
          <div class="tp-row"><select class="tx sel" id="tpEmoF"><option value="">분류 불러오는 중…</option></select><input class="tx" id="tpEmoN" placeholder="이름 (안 써도 돼요)"><button class="btn mini pink" id="tpEmoAdd">➕</button></div></div>
        ${recent.length ? `<div class="tp-s">🕘 최근</div><div class="tp-emos">${recent.map(u => `<button class="tp-emo" data-u="${esc(u)}"><img src="${esc(u)}" alt=""></button>`).join('')}</div>` : ''}
        ${groups.length ? `<select class="tx sel" id="tpEmoG">${groups.map(x => `<option ${x === g ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
        <div class="tp-emos big" id="tpEmoGrid">${grid(g)}</div>` : '<p class="lab-help">아직 이모지가 없어요 · 위에 주소를 넣어 보세요</p>'}`, e => {
        const b = e.target.closest('[data-u]'); if (!b) return; insertEmoji(b.dataset.u);
        store.setJson('lab.tbEmoRecent', [b.dataset.u, ...recent.filter(u => u !== b.dataset.u)].slice(0, 16));
      }, true);
      if ($('tpEmoG')) $('tpEmoG').onchange = () => { store.set('lab.tbEmoG', $('tpEmoG').value); $('tpEmoGrid').innerHTML = grid($('tpEmoG').value); };
      // ➕ 새 이모지: 저장소 emoji/ 폴더에 추가하고 바로 넣기
      let files = [];
      EmojiAdd.files().then(fs => {
        files = fs; const last = store.get('lab.tbEmoF', '');
        if (!$('tpEmoF')) return;
        $('tpEmoF').innerHTML = fs.map(f => `<option value="${esc(f.file)}" ${f.file === last ? 'selected' : ''}>📁 ${esc(f.name)}</option>`).join('') + '<option value="+">＋ 새 분류…</option>';
      }).catch(er => { if ($('tpEmoF')) $('tpEmoF').innerHTML = `<option value="">⚠️ ${esc(er.message)}</option>`; });
      $('tpEmoUrl').onkeydown = ev => { if (ev.key === 'Enter') $('tpEmoAdd').click(); };
      $('tpEmoAdd').onclick = async () => {
        const url = $('tpEmoUrl').value.trim(); let file = $('tpEmoF').value;
        if (!/^https?:\/\/\S+$/.test(url)) { toast('GIF 주소를 넣어 주세요'); return; }
        if (!file) { toast('분류를 골라 주세요'); return; }
        const ok = await new Promise(res => { const im = new Image(); im.onload = () => res(true); im.onerror = () => res(false); im.src = url; setTimeout(() => res(false), 8000); });
        if (!ok) { toast('⚠️ 그림을 못 불러왔어요 (주소 확인!)'); return; }
        if (file === '+') {
          const r = await Modal.prompt('📁 새 분류', [{ name: 'n', label: '분류 이름', placeholder: '예: 하트 / 리본 / 동물' }], { ok: '만들기 ♡' });
          const n = r && r.n.trim(); if (!n) return; file = EmojiAdd.newFile(files, n);
        }
        $('tpEmoAdd').disabled = true;
        try {
          await EmojiAdd.add({ url, file, name: $('tpEmoN').value });
          store.set('lab.tbEmoF', file); insertEmoji(url);
          store.setJson('lab.tbEmoRecent', [url, ...recent.filter(u => u !== url)].slice(0, 16));
          toast(`➕ 📁 ${EmojiAdd.display(file)} 에 저장하고 넣었어요`); pop.hidden = true;
        } catch (er) { toast('⚠️ ' + er.message); $('tpEmoAdd').disabled = false; }
      };
    }
    function insertEmoji(url) {
      const d = doc(); const r = (lastRange && !lastRange.collapsed ? lastRange : caret);
      if (!r || !d.body.contains(r.startContainer)) { toast('글자 사이에 커서를 먼저 놓아 주세요'); return; }
      if (!d.querySelector('style[data-textemoji]') && !/\.text-emoji\s*\{/.test(cur)) {
        const st = d.createElement('style'); st.setAttribute('data-textemoji', '');
        st.textContent = '.text-emoji { display: inline-block !important; float: none !important; clear: none !important; height: 1.2em; width: auto; vertical-align: middle; margin: 0 2px; }';
        (isDoc ? d.head : d.body).prepend(st);
      }
      const img = d.createElement('img'); img.className = 'text-emoji'; img.src = url;
      if (!r.collapsed) r.collapse(false);   // 드래그한 글자는 지우지 않고 그 뒤에 넣어요
      r.insertNode(img); r.setStartAfter(img); r.collapse(true); caret = r.cloneRange();
      const s2 = d.getSelection(); s2.removeAllRanges(); s2.addRange(r);
      commit(); fitFrame();
    }
    $('tbar').addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });   // 버튼 눌러도 드래그 유지
    $('tbar').addEventListener('click', e => { const b = e.target.closest('[data-tb]'); if (b) act(b.dataset.tb, b); });
    bars();
    return { state, fillFonts };
  })();

  /* ---------------- 📦 저장소 폴더 사진 (pattern/ · stickers/) ---------------- */
  const RepoImg = (() => {
    const IMG = /\.(png|jpe?g|gif|webp|svg|bmp)$/i;
    const key = f => 'lab.repo.' + f;
    const get = folder => store.json(key(folder), []) || [];
    async function load(folder) {
      if (typeof Repo === 'undefined' || !Repo.info()) return false;
      try {
        const files = (await Repo.list(folder)).filter(f => IMG.test(f.name)).map(f => ({ name: f.name, url: f.url }));
        store.setJson(key(folder), files); return true;
      } catch (e) { console.warn(e); return false; }
    }
    return { get, load };
  })();
  const PAT_TAG = '📦 pattern 폴더', STK_TAG = '📦 stickers 폴더';
  const repoPats = () => RepoImg.get('pattern').map(f => ({ id: 'rp:' + f.name, url: f.url, name: f.name.replace(/\.[^.]+$/, ''), tag: PAT_TAG, mode: 'tile', repo: true }));
  const repoStks = () => RepoImg.get('stickers').map(f => ({ id: 'rs:' + f.name, url: f.url, name: f.name.replace(/\.[^.]+$/, ''), tag: STK_TAG, style: '', repo: true }));

  /* ---------------- 🖼 이미지 갤러리 ---------------- */
  const Gal = (() => {
    let list = store.json(K.imgs, []) || [];
    let extraTags = store.json('lab.imgTags', []) || [];
    const save = () => store.setJson(K.imgs, list);
    const check = url => new Promise(res => { const im = new Image(); im.onload = () => res(true); im.onerror = () => res(false); im.src = url; setTimeout(() => res(false), 8000); });
    async function add(url, { quiet } = {}) {
      url = url.trim(); if (!/^(https?:)?\/\//.test(url) && !/^data:image/.test(url)) { if (!quiet) toast('이미지 주소가 아니에요'); return false; }
      if (list.some(x => x.url === url)) { if (!quiet) toast('이미 저장돼 있어요'); return false; }
      if (!(await check(url))) { toast('⚠️ 이미지를 못 불러왔어요 (주소 확인!)'); return false; }
      list.unshift({ id: Date.now().toString(36), url, name: '', tag: ui.gTag === PAT_TAG ? '' : (ui.gTag || ''), mode: ui.gMode }); save(); draw(); toast('💾 갤러리에 저장했어요'); return true;
    }
    const all = () => list.concat(repoPats());
    function draw() {
      const A = all();
      const tags = [...new Set(list.map(x => x.tag).filter(Boolean).concat(extraTags))].sort((a, b) => a.localeCompare(b, 'ko'));
      if (repoPats().length) tags.push(PAT_TAG);
      if (ui.gTag && !tags.includes(ui.gTag)) ui.gTag = '';
      $('gTags').innerHTML = [['', `전부 ${A.length}`], ...tags.map(t => [t, `${t === PAT_TAG ? '' : '📁 '}${t} ${A.filter(x => x.tag === t).length}`])]
        .map(([v, l]) => `<button class="lk-tag ${v === ui.gTag ? 'on' : ''}" data-gt="${esc(v)}">${esc(l)}</button>`).join('') + `<button class="lk-tag add" data-gt-new>＋ 새 분류</button>`;
      $('gWhere').innerHTML = ui.gTag && ui.gTag !== PAT_TAG ? `새로 저장하면 <b>📁 ${esc(ui.gTag)}</b> 분류에 들어가요` : '분류를 고른 채로 저장하면 그 분류에 들어가요 · ✎ 로 나중에 옮길 수도 있어요';
      const items = A.filter(x => !ui.gTag || x.tag === ui.gTag);
      $('gal').innerHTML = items.map(x => `<div class="g-it${x.repo ? ' repo' : ''}" data-id="${esc(x.id)}" data-mode="${x.mode || 'tile'}">
        <span class="g-badge">${({ tile: '타일', stretch: '늘이기', cover: '덮기', one: '한 장' })[x.mode || 'tile']}</span>${x.repo ? '<span class="g-badge rp">📦</span>' : ''}
        <div class="g-th" style="background-image:url('${esc(x.url)}')" title="${esc(x.name || x.url)}"></div>
        <div class="g-ft"><span>${esc(x.name || '')}</span>${x.repo ? '' : `<button data-ed="${x.id}">✎</button>`}<button data-cp="${esc(x.id)}" title="주소 복사">🔗</button>${x.repo ? '' : `<button data-del="${x.id}">✕</button>`}</div></div>`).join('')
        || '<div class="lab-empty" style="grid-column:1/-1">위 칸에 이미지 주소를 붙여 넣어 보세요 ♪</div>';
    }
    async function newTag() {
      const r = await Modal.prompt('📁 새 분류', [{ name: 'tag', label: '분류 이름', placeholder: '예: 배경 / 타일 / 구분선 / 프레임' }], { ok: '만들기 ♡' });
      const t = r && r.tag.trim(); if (!t) return;
      if (!extraTags.includes(t)) { extraTags.push(t); store.setJson('lab.imgTags', extraTags); }
      ui.gTag = t; saveUi(); draw();
    }
    const get = id => all().find(x => x.id === id);
    async function edit(id) {
      const x = get(id); if (!x || x.repo) return;
      const r = await Modal.prompt('🖼 이미지 정보', [
        { name: 'name', label: '이름', value: x.name },
        { name: 'tag', label: '분류 (같은 이름끼리 묶여요)', value: x.tag, placeholder: '예: 배경 / 타일 / 구분선' },
        { name: 'mode', label: '기본 넣는 방식: tile(타일) / stretch(늘이기) / cover(덮기) / one(한 장)', value: x.mode || 'tile' }
      ]);
      if (!r) return;
      x.name = r.name.trim(); x.tag = r.tag.trim(); x.mode = ['tile', 'stretch', 'cover', 'one'].includes(r.mode.trim()) ? r.mode.trim() : x.mode; save(); draw();
    }
    async function del(id) { if (!(await Modal.confirm('이 이미지를 갤러리에서 뺄까요?'))) return; list = list.filter(x => x.id !== id); save(); draw(); }
    Bulk({ bar: $('gBulk'), grid: $('gal'), item: '.g-it', api: {
      tags: () => [...new Set(list.map(x => x.tag).filter(Boolean).concat(extraTags))].sort((a, b) => a.localeCompare(b, 'ko')),
      move: (ids, t) => { list.forEach(x => { if (ids.has(x.id)) x.tag = t; }); if (t && !extraTags.includes(t)) { extraTags.push(t); store.setJson('lab.imgTags', extraTags); } save(); draw(); },
      del: ids => { list = list.filter(x => !ids.has(x.id)); save(); draw(); } } });
    return { add, draw, get, edit, del, newTag };
  })();

  function bgStyles(url, mode) {   // 연하게 하기: 그림 위에 반투명 한 겹(linear-gradient)을 덮어요
    const st = bgStyles0(url, mode), f = +ui.gFade || 0;
    if (!f) return st;
    const n = parseInt((ui.gFadeC || '#ffffff').slice(1), 16), c = `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${(f / 100).toFixed(2)})`;
    return { 'background-image': `linear-gradient(${c},${c}),${st['background-image']}`, 'background-repeat': `repeat,${st['background-repeat']}`, 'background-size': `auto,${st['background-size']}`, 'background-position': `0 0,${st['background-position']}` };
  }
  function bgStyles0(url, mode) {
    const size = +ui.gSize;
    switch (mode) {
      case 'stretch': return { 'background-image': `url('${url}')`, 'background-repeat': 'no-repeat', 'background-size': '100% 100%', 'background-position': 'center' };
      case 'cover': return { 'background-image': `url('${url}')`, 'background-repeat': 'no-repeat', 'background-size': 'cover', 'background-position': 'center' };
      case 'one': return { 'background-image': `url('${url}')`, 'background-repeat': 'no-repeat', 'background-size': 'auto', 'background-position': 'center' };   // 크기 지정은 타일일 때만
      default: return { 'background-image': `url('${url}')`, 'background-repeat': 'repeat', 'background-size': size ? size + 'px auto' : 'auto', 'background-position': '0 0' };
    }
  }
  let peek = null; // 마우스 올렸을 때 잠깐 입혀보기
  function peekOn(x) {
    if (!sel || matchMedia('(hover: none)').matches) return;
    if (!peek) peek = { el: sel, style: sel.getAttribute('style') };
    Object.entries(bgStyles(x.url, x.mode || ui.gMode)).forEach(([k, v]) => sel.style.setProperty(k, v));
  }
  function peekOff() { if (!peek) return; if (peek.style === null) peek.el.removeAttribute('style'); else peek.el.setAttribute('style', peek.style); peek = null; }
  function applyImg(x, toBox) {
    peekOff();
    if (!toBox && rep && rep.type === 'img') { replaceAll('img', rep.value, x.url); return; }
    if (!sel) { toast('상자를 먼저 골라 주세요 (또는 🔍목록에서 바꿀 이미지를 고르기)'); return; }
    Object.entries(bgStyles(x.url, ui.gMode)).forEach(([k, v]) => sel.style.setProperty(k, v));
    commit(); showBox(); toast('🖼 입혔어요 · 마음에 안 들면 ↶');
  }
  const gUrl = $('gUrl');
  gUrl.addEventListener('paste', () => setTimeout(async () => { if (await Gal.add(gUrl.value)) gUrl.value = ''; }, 0));
  gUrl.addEventListener('keydown', async e => { if (e.key === 'Enter') { if (await Gal.add(gUrl.value)) gUrl.value = ''; } });
  $('gal').addEventListener('click', e => {
    const ed = e.target.closest('[data-ed]'); if (ed) { Gal.edit(ed.dataset.ed); return; }
    const dl = e.target.closest('[data-del]'); if (dl) { Gal.del(dl.dataset.del); return; }
    const cp = e.target.closest('[data-cp]'); if (cp) { copyText(Gal.get(cp.dataset.cp).url).then(ok => toast(ok ? '🔗 주소를 복사했어요' : '⚠️ 복사 실패')); return; }
    const it = e.target.closest('.g-th'); if (!it) return;
    const x = Gal.get(it.parentElement.dataset.id); if (!x) return;
    ui.gMode = x.mode || ui.gMode; saveUi(); drawGMode(); applyImg(x);
  });
  $('gal').addEventListener('mouseover', e => { const it = e.target.closest('.g-th'); if (!it) return; const x = Gal.get(it.parentElement.dataset.id); if (x) { peekOff(); peekOn({ ...x, mode: x.mode || ui.gMode }); } });
  $('gal').addEventListener('mouseleave', peekOff);
  $('gal').addEventListener('mouseout', e => { if (!e.relatedTarget || !e.relatedTarget.closest?.('.g-th')) peekOff(); });
  function drawGMode() { document.querySelectorAll('#gMode button').forEach(b => b.classList.toggle('on', b.dataset.m === ui.gMode)); const r = $('gSize').closest('label'); if (r) r.hidden = ui.gMode !== 'tile'; }
  $('gMode').onclick = e => {
    const b = e.target.closest('[data-m]'); if (!b) return; ui.gMode = b.dataset.m; saveUi(); drawGMode();
    if (sel) { const bi = sel.style.getPropertyValue('background-image'); const u = (bi.match(/url\(["']?([^"')]+)/) || [])[1]; if (u) { Object.entries(bgStyles(u, ui.gMode)).forEach(([k, v]) => sel.style.setProperty(k, v)); commit(); } }
  };
  const drawFade = () => { $('gFade').value = ui.gFade || 0; $('gFadeV').textContent = +ui.gFade ? ui.gFade + '%' : '안 함'; $('gFadeC').value = ui.gFadeC || '#ffffff'; };
  const refade = () => { if (!sel) return; const u = (sel.style.getPropertyValue('background-image').match(/url\(["']?([^"')]+)/) || [])[1]; if (!u) return; Object.entries(bgStyles(u, ui.gMode)).forEach(([k, v]) => sel.style.setProperty(k, v)); commitSoon(); };
  $('gFade').oninput = () => { ui.gFade = +$('gFade').value; saveUi(); drawFade(); refade(); };
  $('gFadeC').oninput = () => { ui.gFadeC = $('gFadeC').value; saveUi(); drawFade(); refade(); };
  drawFade();
  const drawSize = () => { $('gSize').value = ui.gSize; $('gSizeV').textContent = +ui.gSize ? ui.gSize + 'px' : '원래대로'; };
  $('gSize').oninput = () => {
    ui.gSize = +$('gSize').value; saveUi(); drawSize();
    if (sel && /url\(/.test(sel.style.getPropertyValue('background-image')) && ui.gMode === 'tile') { sel.style.setProperty('background-size', ui.gSize ? ui.gSize + 'px auto' : 'auto'); if (+ui.gFade) refade(); commitSoon(); }
  };
  $('gTags').onclick = e => {
    if (e.target.closest('[data-gt-new]')) { Gal.newTag(); return; }
    const b = e.target.closest('[data-gt]'); if (!b) return; ui.gTag = b.dataset.gt; saveUi(); Gal.draw();
  };

  /* ---------------- 🧩 테두리 모음 ---------------- */
  const BD = (() => {
    let list = store.json(K.borders, []) || [];
    const save = () => store.setJson(K.borders, list);
    const form = () => ({ url: $('bdUrl').value.trim(), slice: $('bdSlice').value.trim() || '8', width: $('bdWidth').value.trim() || '8', out: $('bdOut').value.trim() || '0', rep: $('bdRep').value, fill: $('bdFill').checked });
    const toForm = b => { $('bdUrl').value = b.url; $('bdSlice').value = b.slice; $('bdWidth').value = b.width; $('bdOut').value = b.out; $('bdRep').value = b.rep; $('bdFill').checked = !!b.fill; prev(); };
    const px = v => /^\d+(\.\d+)?$/.test(String(v)) ? v + 'px' : v;
    const styles = b => ({
      'border-style': 'solid', 'border-width': px(b.width), 'border-color': 'transparent',
      'border-image-source': b.url ? `url('${b.url}')` : 'none', 'border-image-slice': b.slice + (b.fill ? ' fill' : ''),
      'border-image-width': px(b.width), 'border-image-outset': px(b.out), 'border-image-repeat': b.rep
    });
    const css = b => Object.entries(styles(b)).map(([k, v]) => `${k}:${v}`).join(';');
    function prev() { $('bdPrev').setAttribute('style', css(form())); }
    let bdExtra = store.json('lab.bdTags', []) || [];
    const bdTagList = () => [...new Set(list.map(x => x.tag).filter(Boolean).concat(bdExtra))].sort((a, b) => a.localeCompare(b, 'ko'));
    function draw() {
      const tags = bdTagList(); if (ui.bdTag && !tags.includes(ui.bdTag)) ui.bdTag = '';
      $('bdTags').innerHTML = [['', `전부 ${list.length}`], ...tags.map(t => [t, `📁 ${t} ${list.filter(x => x.tag === t).length}`])]
        .map(([v, l]) => `<button class="lk-tag ${v === (ui.bdTag || '') ? 'on' : ''}" data-bt="${esc(v)}">${esc(l)}</button>`).join('') + `<button class="lk-tag add" data-bt-new>＋ 새 분류</button>`;
      const shown = list.filter(x => !ui.bdTag || x.tag === ui.bdTag);
      $('bdList').innerHTML = shown.map(b => `<div class="bd-it" data-id="${b.id}"><div class="bd-th" data-use="${b.id}" style="${esc(css(b))}">${esc(b.name || '')}</div>
        <div class="bd-ft"><span>${esc(b.name || '이름 없음')}</span><button data-load="${b.id}" title="위 칸으로 불러오기">✎</button><button data-copy="${b.id}" title="CSS 복사">📋</button><button data-del="${b.id}">✕</button></div></div>`).join('')
        || '<div class="lab-help" style="grid-column:1/-1">아직 없어요 · 위에서 만들고 💾 저장</div>';
    }
    function apply(b) {
      if (!sel) { toast('상자를 먼저 골라 주세요'); return; }
      sel.style.removeProperty('border-image'); Object.entries(styles(b)).forEach(([k, v]) => sel.style.setProperty(k, v));
      commit(); fitFrame(); showBox(); toast('🧩 입혔어요');
    }
    ['bdUrl', 'bdSlice', 'bdWidth', 'bdOut', 'bdRep', 'bdFill'].forEach(id => $(id).addEventListener('input', prev));
    $('bdApply').onclick = () => apply(form());
    $('bdSave').onclick = async () => {
      const b = form(); if (!b.url) { toast('이미지 주소를 넣어 주세요'); return; }
      const r = await Modal.prompt('🧩 테두리 저장', [{ name: 'name', label: '이름', placeholder: '예: 회색 구름 프레임' }]); if (!r) return;
      list.unshift({ id: Date.now().toString(36), name: r.name.trim(), tag: ui.bdTag || '', ...b }); save(); draw(); toast('💾 저장했어요');
    };
    $('bdFrom').onclick = () => {
      if (!sel) { toast('상자를 먼저 골라 주세요'); return; }
      const cs = frame.contentWindow.getComputedStyle(sel);
      const src = cs.borderImageSource; const u = (src.match(/url\(["']?([^"')]+)/) || [])[1];
      if (!u) { toast('이 상자엔 테두리 이미지가 없어요'); return; }
      toForm({ url: u, slice: cs.borderImageSlice.replace(/\s*fill/, ''), fill: /fill/.test(cs.borderImageSlice), width: parseFloat(cs.borderTopWidth) || cs.borderImageWidth, out: cs.borderImageOutset, rep: cs.borderImageRepeat.split(' ')[0] });
      toast('가져왔어요 · 💾 로 저장하세요');
    };
    $('bdPaste').onclick = async () => {
      const r = await Modal.prompt('🧩 코드로 붙여넣기', [{ name: 'css', label: 'border / border-image 가 들어간 CSS', type: 'textarea', rows: 4, placeholder: 'border: 7px solid #d9d4d6;\nborder-image: url(...) 8 fill round;' }], { ok: '읽기 ♡' });
      if (!r) return;
      const t = document.createElement('div'); t.style.cssText = r.css.replace(/[{}]/g, '');
      const u = (t.style.borderImageSource.match(/url\(["']?([^"')]+)/) || [])[1];
      if (!u) { toast('border-image 주소를 못 찾았어요'); return; }
      toForm({ url: u, slice: (t.style.borderImageSlice || '8').replace(/\s*fill/, ''), fill: /fill/.test(t.style.borderImageSlice), width: parseFloat(t.style.borderImageWidth) || parseFloat(t.style.borderTopWidth) || 8, out: t.style.borderImageOutset || '0', rep: (t.style.borderImageRepeat || 'round').split(' ')[0] });
      toast('읽었어요 · 💾 로 저장하세요');
    };
    $('bdList').onclick = async e => {
      const u = e.target.closest('[data-use]'); if (u) { apply(list.find(x => x.id === u.dataset.use)); return; }
      const l = e.target.closest('[data-load]'); if (l) { toForm(list.find(x => x.id === l.dataset.load)); return; }
      const c = e.target.closest('[data-copy]'); if (c) { const b = list.find(x => x.id === c.dataset.copy); toast(await copyText(css(b).replace(/;/g, ';\n') + ';') ? '📋 CSS 복사!' : '⚠️ 복사 실패'); return; }
      const d = e.target.closest('[data-del]'); if (d && await Modal.confirm('이 테두리를 지울까요?')) { list = list.filter(x => x.id !== d.dataset.del); save(); draw(); }
    };
    function seed(items) {
      let n = 0;
      items.forEach(b => { if (list.some(x => x.url === b.url)) return; list.push({ id: Date.now().toString(36) + (n++), ...b }); });
      if (n) save();
      draw();
    }
    $('bdTags').onclick = async e => {
      if (e.target.closest('[data-bt-new]')) {
        const r = await Modal.prompt('📁 새 분류', [{ name: 'tag', label: '분류 이름', placeholder: '예: 레이스 / 픽셀 / 창틀' }], { ok: '만들기 ♡' });
        const t = r && r.tag.trim(); if (!t) return; if (!bdExtra.includes(t)) { bdExtra.push(t); store.setJson('lab.bdTags', bdExtra); } ui.bdTag = t; saveUi(); draw(); return;
      }
      const b = e.target.closest('[data-bt]'); if (!b) return; ui.bdTag = b.dataset.bt; saveUi(); draw();
    };
    Bulk({ bar: $('bdBulk'), grid: $('bdList'), item: '.bd-it', api: {
      tags: bdTagList,
      move: (ids, t) => { list.forEach(x => { if (ids.has(x.id)) x.tag = t; }); if (t && !bdExtra.includes(t)) { bdExtra.push(t); store.setJson('lab.bdTags', bdExtra); } save(); draw(); },
      del: ids => { list = list.filter(x => !ids.has(x.id)); save(); draw(); } } });
    return { draw, prev, seed, use: id => apply(list.find(x => x.id === id)) };
  })();

  /* ---------------- 🎨 컬러피커 ---------------- */
  const CP = (() => {
    let h = 330, s = 45, v = 96; // HSV
    let exact = null; // HEX/RGB 로 직접 넣은 색은 그대로 (HSV 반올림 오차 방지)
    const hsv2rgb = (h, s, v) => { s /= 100; v /= 100; const f = n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); }; return [f(5), f(3), f(1)]; };
    const rgb2hsv = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let hh = 0;
      if (d) hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh = Math.round(hh * 60); if (hh < 0) hh += 360;
      return [hh, mx ? Math.round(d / mx * 100) : 0, Math.round(mx * 100)]; };
    const toHex = ([r, g, b]) => '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
    const parse = str => {
      str = String(str).trim();
      let m = str.match(/^#?([0-9a-f]{3,8})$/i);
      if (m) { let x = m[1]; if (x.length <= 4) x = x.slice(0, 3).split('').map(c => c + c).join(''); x = x.slice(0, 6); if (x.length === 6) return [0, 2, 4].map(i => parseInt(x.substr(i, 2), 16)); }
      m = str.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i); if (m) return [+m[1], +m[2], +m[3]];
      return null;
    };
    const rgb = () => exact || hsv2rgb(h, s, v); const hex = () => toHex(rgb());
    const sv = $('cpSv'), g = sv.getContext('2d');
    function paintSv() {
      const W = sv.width, H = sv.height;
      g.fillStyle = `hsl(${h},100%,50%)`; g.fillRect(0, 0, W, H);
      let gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const x = s / 100 * W, y = (1 - v / 100) * H;
      g.lineWidth = 2; g.strokeStyle = v > 55 && s < 50 ? '#333' : '#fff'; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.stroke();
    }
    function update({ from } = {}) {
      paintSv();
      const c = rgb(), hx = toHex(c);
      $('cpH').value = h; $('cpS').value = s; $('cpV').value = v;
      $('cpS').style.background = `linear-gradient(90deg, ${toHex(hsv2rgb(h, 0, v))}, ${toHex(hsv2rgb(h, 100, v))})`;
      $('cpV').style.background = `linear-gradient(90deg, #000, ${toHex(hsv2rgb(h, s, 100))})`;
      if (from !== 'hex') $('cpHex').value = hx;
      if (from !== 'rgb') { $('cpR').value = c[0]; $('cpG').value = c[1]; $('cpB').value = c[2]; }
      $('cpBig').style.background = hx;
      store.set('lab.cpCur', hx);
    }
    function set(str, opt) { const c = parse(str); if (!c) return false; [h, s, v] = rgb2hsv(...c); exact = c; update(opt); return true; }
    // 네모 판 끌기
    const svPick = e => { exact = null; const r = sv.getBoundingClientRect(); s = Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * 100); v = Math.round((1 - Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))) * 100); update(); };
    sv.addEventListener('pointerdown', e => { sv.setPointerCapture(e.pointerId); svPick(e); sv.onpointermove = svPick; });
    sv.addEventListener('pointerup', () => { sv.onpointermove = null; });
    $('cpH').oninput = () => { exact = null; h = +$('cpH').value; update(); };
    $('cpS').oninput = () => { exact = null; s = +$('cpS').value; update(); };
    $('cpV').oninput = () => { exact = null; v = +$('cpV').value; update(); };
    $('cpHex').oninput = () => set($('cpHex').value, { from: 'hex' });
    ['cpR', 'cpG', 'cpB'].forEach(id => $(id).oninput = () => { const c = ['cpR', 'cpG', 'cpB'].map(i => Math.max(0, Math.min(255, +$(i).value || 0))); [h, s, v] = rgb2hsv(...c); exact = c; update({ from: 'rgb' }); });

    // 기록 · 팔레트
    let hist = store.json(K.hist, []) || [], work = store.json(K.work, []) || [], pals = store.json(K.pals, []) || [];
    const sw = (c, attr = '') => `<button class="sw" data-sw="${c}" ${attr} title="${c}" style="background:${c}"></button>`;
    function drawHist() { $('cpHist').innerHTML = hist.map(c => sw(c)).join('') || '<span class="lab-help">색을 복사하거나 칠하면 여기에 남아요</span>'; }
    function drawWork() { $('cpWork').innerHTML = work.map((c, i) => sw(c, `data-wi="${i}"`)).join(''); }
    function drawPals() {
      $('cpPals').innerHTML = pals.map((p, i) => `<div class="cp-pal"><b title="${esc(p.name)}">${esc(p.name)}</b><div class="lab-sw-list">${p.colors.map(c => sw(c)).join('')}</div><button class="lab-x" data-pcopy="${i}" title="코드 복사">📋</button><button class="lab-x" data-pdel="${i}">✕</button></div>`).join('');
    }
    function pushHist(c = hex()) { hist = [c, ...hist.filter(x => x !== c)].slice(0, 30); store.setJson(K.hist, hist); drawHist(); }
    document.querySelector('[data-pane="color"]').addEventListener('click', async e => {
      const pc = e.target.closest('[data-pcopy]'); if (pc) { toast(await copyText(pals[+pc.dataset.pcopy].colors.join(' ')) ? '📋 팔레트 복사!' : '⚠️'); return; }
      const pd = e.target.closest('[data-pdel]'); if (pd) { if (await Modal.confirm('이 팔레트를 지울까요?')) { pals.splice(+pd.dataset.pdel, 1); store.setJson(K.pals, pals); drawPals(); } return; }
      const w = e.target.closest('[data-wi]'); if (w && e.altKey) { work.splice(+w.dataset.wi, 1); store.setJson(K.work, work); drawWork(); return; }
      const b = e.target.closest('[data-sw]'); if (b) set(b.dataset.sw);
    });
    $('cpWork').addEventListener('contextmenu', e => { const w = e.target.closest('[data-wi]'); if (!w) return; e.preventDefault(); work.splice(+w.dataset.wi, 1); store.setJson(K.work, work); drawWork(); });
    $('cpWorkAdd').onclick = () => { const c = hex(); if (!work.includes(c)) work.push(c); store.setJson(K.work, work); drawWork(); };
    $('cpWorkSave').onclick = async () => {
      if (!work.length) { toast('＋로 색을 먼저 담아 주세요'); return; }
      const r = await Modal.prompt('🎀 팔레트 저장', [{ name: 'name', label: '이름', placeholder: '예: 관찰일지 핑크 세트' }]); if (!r) return;
      pals.unshift({ name: r.name.trim() || '팔레트', colors: work.slice() }); work = []; store.setJson(K.pals, pals); store.setJson(K.work, work); drawPals(); drawWork(); toast('💾 저장했어요');
    };
    $('cpHistClear').onclick = async () => { if (await Modal.confirm('최근 색 기록을 지울까요?')) { hist = []; store.setJson(K.hist, hist); drawHist(); } };
    $('cpCopy').onclick = async () => { pushHist(); toast(await copyText(hex()) ? `📋 ${hex()} 복사!` : '⚠️ 복사 실패'); };
    $('cpCopyRgb').onclick = async () => { pushHist(); const c = rgb(); toast(await copyText(`rgb(${c.join(', ')})`) ? '📋 rgb 복사!' : '⚠️ 복사 실패'); };
    if (window.EyeDropper) {
      $('cpScreen').hidden = false;
      $('cpScreen').onclick = async () => { try { const r = await new EyeDropper().open(); set(r.sRGBHex); pushHist(); } catch (e) {} };
    }

    // 이미지에서 뽑기
    const drop = $('cpDrop'), ic = $('cpImg'), ig = ic.getContext('2d', { willReadFrequently: true });
    async function loadImg(blob) {
      try {
        const bmp = await createImageBitmap(blob);
        const maxW = 600, sc = Math.min(1, maxW / bmp.width);
        ic.width = Math.round(bmp.width * sc); ic.height = Math.round(bmp.height * sc);
        ig.imageSmoothingEnabled = false; ig.drawImage(bmp, 0, 0, ic.width, ic.height);
        ic.hidden = false; drop.classList.add('has'); toast('💧 이미지 위를 눌러서 색을 뽑으세요');
      } catch (e) { toast('⚠️ 이미지를 못 읽었어요'); }
    }
    const pixel = e => { const r = ic.getBoundingClientRect(); const x = Math.floor((e.clientX - r.left) / r.width * ic.width), y = Math.floor((e.clientY - r.top) / r.height * ic.height); const d = ig.getImageData(Math.max(0, Math.min(ic.width - 1, x)), Math.max(0, Math.min(ic.height - 1, y)), 1, 1).data; return toHex([d[0], d[1], d[2]]); };
    let hovering = null;
    ic.addEventListener('pointermove', e => { if (!hovering) hovering = hex(); $('cpBig').style.background = pixel(e); });
    ic.addEventListener('pointerleave', () => { if (hovering) { $('cpBig').style.background = hovering; hovering = null; } });
    ic.addEventListener('click', e => { hovering = null; set(pixel(e)); pushHist(); toast(`💧 ${hex()}`); });
    drop.addEventListener('paste', e => { const it = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith('image/')); if (it) { e.preventDefault(); loadImg(it.getAsFile()); } });
    document.addEventListener('paste', e => {
      if (ui.tab !== 'deco' || ui.dt !== 'color' || e.target.closest('input, textarea')) return;
      const it = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith('image/')); if (it) { e.preventDefault(); loadImg(it.getAsFile()); }
    });
    drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('drag'));
    drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('drag'); const f = [...e.dataTransfer.files].find(f => f.type.startsWith('image/')); if (f) loadImg(f); });
    $('cpFile').onchange = () => { const f = $('cpFile').files[0]; if (f) loadImg(f); $('cpFile').value = ''; };
    $('cpImgClear').onclick = () => { ic.hidden = true; drop.classList.remove('has'); $('cpPalOut').innerHTML = ''; };
    // 팔레트 뽑기: 비슷한 색끼리 묶어서 많이 나온 순서
    $('cpPal').onclick = () => {
      if (ic.hidden) { toast('이미지를 먼저 붙여 넣어 주세요'); return; }
      const d = ig.getImageData(0, 0, ic.width, ic.height).data, bins = new Map();
      const step = Math.max(1, Math.floor(d.length / 4 / 40000));
      for (let i = 0; i < d.length; i += 4 * step) {
        if (d[i + 3] < 128) continue;
        const k = (d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | (d[i + 2] >> 4);
        const b = bins.get(k) || [0, 0, 0, 0]; b[0] += d[i]; b[1] += d[i + 1]; b[2] += d[i + 2]; b[3]++; bins.set(k, b);
      }
      const cand = [...bins.values()].sort((a, b) => b[3] - a[3]).map(b => [b[0] / b[3], b[1] / b[3], b[2] / b[3]].map(Math.round));
      const out = [];
      for (const c of cand) { if (out.every(o => Math.hypot(o[0] - c[0], o[1] - c[1], o[2] - c[2]) > 42)) out.push(c); if (out.length >= 8) break; }
      $('cpPalOut').innerHTML = out.map(c => sw(toHex(c))).join('');
    };

    const saved = store.get('lab.cpCur', ''); if (saved) { const c = parse(saved); if (c) { [h, s, v] = rgb2hsv(...c); exact = c; } }
    update(); drawHist(); drawWork(); drawPals();
    return { hex, set, pushHist };
  })();

  /* ---------------- 📸 스냅샷 ---------------- */
  let snaps = store.json(K.snaps, []) || [];
  const saveSnaps = () => { store.setJson(K.snaps, snaps); $('snapN').textContent = snaps.length ? `(${snaps.length})` : ''; };
  $('bSnap').onclick = async () => {
    clearTimeout(ct); commit();
    const def = String.fromCharCode(65 + (snaps.length % 26)) + '안';
    const r = await Modal.prompt('📸 지금 모습 찍어두기', [{ name: 'name', label: '이름', value: def }], { ok: '찍기 ♡' }); if (!r) return;
    snaps.unshift({ id: Date.now().toString(36), name: r.name.trim() || def, html: cur, ts: Date.now() });
    if (snaps.length > 20) snaps.length = 20;
    saveSnaps(); toast('📸 찍었어요!');
  };
  $('bSnaps').onclick = async () => {
    if (!snaps.length) { toast('아직 찍은 게 없어요 · 📸 찍기 먼저!'); return; }
    const html = `<div class="md-choices">${snaps.map(s => `<div class="snap-it"><b>${esc(s.name)}</b><small>${fmt.dateTime(s.ts)}</small>
      <button data-sa="cmp" data-id="${s.id}">비교</button><button data-sa="load" data-id="${s.id}">불러오기</button><button data-sa="del" data-id="${s.id}">✕</button></div>`).join('')}</div>`;
    const p = Modal.open({ title: '🗂 스냅샷', html, buttons: [{ label: '닫기', value: null, cls: 'white', primary: true }] });
    {
      const ovs = document.querySelectorAll('.md-overlay'); const box = ovs[ovs.length - 1]?.querySelector('.md-box');
      box.addEventListener('click', async e => {
        const b = e.target.closest('[data-sa]'); if (!b) return;
        const s = snaps.find(x => x.id === b.dataset.id); if (!s) return;
        if (b.dataset.sa === 'del') { snaps = snaps.filter(x => x !== s); saveSnaps(); b.closest('.snap-it').remove(); return; }
        box.closest('.md-overlay').querySelector('.md-f .btn')?.click();
        if (b.dataset.sa === 'load') { setHtml(s.html); toast(`↩ ${s.name} 를 불러왔어요 (↶ 로 되돌릴 수 있어요)`); }
        if (b.dataset.sa === 'cmp') openCmp(s);
      });
    }
    await p;
  };
  function wrapDoc(html) { return /<html[\s>]/i.test(html) ? html : `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${FontLib.cached().map(f => f.css).join('\n')}</style></head><body>${html}</body></html>`; }
  function openCmp(s) {
    clearTimeout(ct); commit();
    $('cmpTitle').textContent = `👀 ${s.name} ↔ 지금`; $('cmpA').textContent = `📸 ${s.name} · ${fmt.dateTime(s.ts)}`;
    $('cmpFa').srcdoc = wrapDoc(s.html); $('cmpFb').srcdoc = wrapDoc(cur);
    $('cmp').hidden = false;
  }
  $('cmpClose').onclick = () => { $('cmp').hidden = true; };

  /* ---------------- ✨ 바뀐 것만 ---------------- */
  const Diff = (() => {
    const INLINE = /^(B|I|U|S|STRONG|EM|SPAN|FONT|RUBY|RT|RP|BR|MARK|SMALL|BIG|SUB|SUP|STRIKE|DEL|INS|IMG|A)$/;
    const STATE = /^(on|show|open|active|sel|selected|unread|mine)$/;
    const ign = el => el.hasAttribute('data-lab') || /^(SCRIPT|NOSCRIPT)$/.test(el.tagName) || el.matches('.spk, .hrt');
    const kids = el => [...el.children].filter(c => !ign(c));
    const sig = el => el.tagName + '#' + (el.id || '') + '.' + ([...el.classList].find(c => !STATE.test(c)) || '');
    const norm = t => (t || '').replace(/\s+/g, ' ').trim();
    const ownText = el => norm([...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' '));
    const isFloat = el => /position\s*:\s*absolute/i.test(el.getAttribute('style') || '');
    function lcs(A, B) {
      const n = A.length, m = B.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
      for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = sig(A[i]) === sig(B[j]) ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
      const out = []; let i = 0, j = 0;
      while (i < n && j < m) { if (sig(A[i]) === sig(B[j])) { out.push([A[i], B[j]]); i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; }
      return out;
    }
    // style="" 를 선언 단위로 (url(...;...) 안의 ; 는 그대로)
    function decls(el) {
      const t = el.getAttribute('style') || '', out = new Map(); let buf = '', dep = 0, q = '';
      const push = () => { const k = buf.indexOf(':'); if (k > 0) out.set(buf.slice(0, k).trim().toLowerCase(), buf.slice(k + 1).trim()); buf = ''; };
      for (const ch of t) {
        if (q) { if (ch === q) q = ''; buf += ch; continue; }
        if (ch === '"' || ch === "'") { q = ch; buf += ch; continue; }
        if (ch === '(') dep++; if (ch === ')') dep--;
        if (ch === ';' && dep <= 0) { push(); continue; }
        buf += ch;
      }
      push(); return out;
    }
    let dummy = null;
    const longhands = (p, v) => { dummy.style.cssText = ''; dummy.style.setProperty(p, v.replace(/\s*!important$/, '')); const l = [...dummy.style]; return l.length ? l : [p]; };
    const cssOf = el => el.ownerDocument.defaultView.getComputedStyle(el);
    function clean(el, outer) {
      const c = el.cloneNode(true);
      [c, ...c.querySelectorAll('*')].forEach(n => { [...n.attributes].forEach(a => { if (/^data-lab|^contenteditable$|^spellcheck$/.test(a.name)) n.removeAttribute(a.name); }); });
      c.querySelectorAll('[data-lab], script.lab').forEach(n => n.remove());
      return (outer ? c.outerHTML : c.innerHTML).trim();
    }
    // 읽기 쉬운 고유 선택자 (원본 문서 기준)
    function selFor(el) {
      const d = el.ownerDocument; if (el === d.body) return 'body';
      const uniq = s => { try { const r = d.querySelectorAll(s); return r.length === 1 && r[0] === el; } catch (e) { return false; } };
      const part = n => {
        if (n.id) return '#' + CSS.escape(n.id);
        const cl = [...n.classList].filter(c => !STATE.test(c) && !/^data-lab/.test(c)).map(c => '.' + CSS.escape(c)).join('');
        return cl || n.tagName.toLowerCase();
      };
      const nth = n => { const par = n.parentElement; if (!par) return part(n); const same = [...par.children].filter(x => part(x) === part(n)); return same.length > 1 ? part(n) + `:nth-child(${[...par.children].indexOf(n) + 1})` : part(n); };
      let me = part(el); if (uniq(me)) return me;
      for (let a = el.parentElement; a && a !== d.documentElement; a = a.parentElement) { const s = part(a) + ' ' + me; if (uniq(s)) return s; }
      me = nth(el); if (uniq(me)) return me;
      for (let a = el.parentElement; a && a !== d.documentElement; a = a.parentElement) { const s = nth(a) + ' ' + me; if (uniq(s)) return s; }
      const chain = []; for (let n = el; n && n !== d.body; n = n.parentElement) { chain.unshift(nth(n)); if (n.id) break; }
      return chain.join(' > ');
    }
    function walk(a, b, R) {
      // 1) 꾸밈 (style)
      const A = decls(a), B = decls(b), list = [];
      let lost = false;
      A.forEach((v, p) => { if (!B.has(p)) lost = true; });
      B.forEach((v, p) => {
        if (A.get(p) === v) return;
        const ca = cssOf(a), cb = cssOf(b);
        if (longhands(p, v).some(l => ca.getPropertyValue(l) !== cb.getPropertyValue(l))) list.push([p, v.replace(/\s*!important$/, '')]);
      });
      if (list.length) R.css.push({ a, b, list });
      if (lost) R.attrs.push({ a, name: 'style', before: a.getAttribute('style') || '', after: b.getAttribute('style') || '' });
      // 2) 다른 속성 (src · href …)
      new Set([...a.getAttributeNames(), ...b.getAttributeNames()]).forEach(n => {
        if (/^(style|class|data-lab.*|contenteditable|spellcheck)$/.test(n)) return;
        if (a.getAttribute(n) !== b.getAttribute(n)) R.attrs.push({ a, name: n, before: a.getAttribute(n), after: b.getAttribute(n) });
      });
      // 3) 안쪽
      const KA = kids(a), KB = kids(b), pairs = lcs(KA, KB);
      const pa = new Set(pairs.map(x => x[0])), pb = new Set(pairs.map(x => x[1]));
      const add = KB.filter(x => !pb.has(x)), rem = KA.filter(x => !pa.has(x));
      const ta = ownText(a), tb = ownText(b);
      const textChanged = ta !== tb && ta.replace(/\d/g, '') !== tb.replace(/\d/g, '');
      if (textChanged || add.some(x => INLINE.test(x.tagName) && !isFloat(x)) || rem.some(x => INLINE.test(x.tagName))) { R.text.push({ a, b }); return; }
      add.forEach(x => { const i = KB.indexOf(x); let prev = null; for (let k = i - 1; k >= 0; k--) { const pr = pairs.find(p => p[1] === KB[k]); if (pr) { prev = pr[0]; break; } } R.added.push({ parent: a, prev, b: x }); });
      rem.forEach(x => R.removed.push(x));
      pairs.forEach(([x, y]) => walk(x, y, R));
    }
    // 원본을 숨은 칸에 그려서 (스크립트까지 돌린 뒤) 비교
    function baseline(html) {
      return new Promise(res => {
        const isD = /<html[\s>]/i.test(html);
        let src = isD ? html : `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>${html}</body></html>`;
        if (ui.base && isD) {
          const t = Date.now(), base = `<base href="${ui.base.replace(/"/g, '%22')}">`;
          src = /<head[^>]*>/i.test(src) ? src.replace(/<head([^>]*)>/i, `<head$1>${base}`) : src.replace(/<html([^>]*)>/i, `<html$1><head>${base}</head>`);
          src = src.replace(/(<(?:link|script)\b[^>]*?\b(?:href|src)=["'])([^"'?#]+\.(?:css|js))(["'])/gi, `$1$2?lab=${t}$3`);
        }
        const f = document.createElement('iframe');
        f.setAttribute('aria-hidden', 'true');
        f.style.cssText = `position:fixed;left:-20000px;top:0;width:${frame.clientWidth || 1200}px;height:${(frame.contentWindow && frame.contentWindow.innerHeight) || 900}px;border:0;opacity:0;pointer-events:none`;
        f.onload = () => setTimeout(() => res(f), 800);
        document.body.append(f); f.srcdoc = src;
      });
    }
    const hasFace = (d, fam) => { for (const sh of d.styleSheets) { let rules; try { rules = sh.cssRules; } catch (e) { continue; } for (const r of rules) if (r.type === 5 && norm(r.style.getPropertyValue('font-family')).replace(/["']/g, '') === fam) return true; } return false; };
    const ta = (v, rows) => `<textarea class="tx chg-code" readonly rows="${rows || Math.min(12, Math.max(2, v.split('\n').length + 1))}">${esc(v)}</textarea>`;

    async function run() {
      const d = doc(); if (!d) return;
      let src = '';
      try {
        if (ui.base) { const r = await fetch(ui.base, { cache: 'no-store' }); if (!r.ok) throw 0; src = (await r.text()).replace(/<!-- Code injected by live-server -->\s*<script[\s\S]*?<\/script>/i, ''); }
        else src = store.get('lab.orig') || '';
      } catch (e) { src = store.get('lab.orig') || ''; }
      if (!src) { Modal.alert('비교할 원본이 없어요<br><small>🔗 주소로 열거나 🧾 코드로 넣은 뒤에 쓸 수 있어요</small>'); return; }
      toast('✨ 원본이랑 비교하는 중…');
      const f = await baseline(src), od = f.contentDocument;
      dummy = od.createElement('div');
      const R = { css: [], text: [], added: [], removed: [], attrs: [] };
      try { walk(od.body, d.body, R); } catch (e) { console.error(e); }
      // css 만들기 + 실제로 먹히는지 원본에 대 보고, 안 먹히면 !important
      R.css.forEach(r => { r.sel = selFor(r.a); r.imp = r.list.map(() => false); });
      const chk = od.createElement('style'); od.head.append(chk);
      const hex = v => v.replace(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*1)?\)/g, (m, r, g, b) => '#' + [r, g, b].map(x => (+x).toString(16).padStart(2, '0')).join(''));
      const write = () => R.css.map(r => `${r.sel}{${r.list.map(([p, v], i) => `${p}:${hex(v)}${r.imp[i] ? ' !important' : ''}`).join(';')}}`).join('\n');
      for (let round = 0; round < 2; round++) {
        chk.textContent = write();
        R.css.forEach(r => { const ca = cssOf(r.a), cb = cssOf(r.b); r.list.forEach(([p, v], i) => { if (longhands(p, v).some(l => ca.getPropertyValue(l) !== cb.getPropertyValue(l))) r.imp[i] = true; }); });
      }
      // 폰트: kyonya.css 에 @font-face 가 없으면 같이
      const fams = new Set();
      const grab = t => (t.match(/font-family\s*:\s*([^;"}]+)/gi) || []).forEach(m => { const fam = norm(m.split(':')[1].split(',')[0]).replace(/&quot;|["']/g, ''); if (fam) fams.add(fam); });
      R.css.forEach(r => r.list.forEach(([p, v]) => { if (p === 'font-family') grab('font-family:' + v); }));
      R.text.forEach(x => grab(x.b.innerHTML)); R.added.forEach(x => grab(x.b.outerHTML));
      const faces = [...fams].map(fm => FontLib.get(fm)).filter(fo => fo && !hasFace(od, fo.family)).map(fo => fo.css);
      // fonts/… 짧은 주소 → 원본 파일 자리에서 본 주소로 (예: kyonya/ 안이면 ../fonts/…)
      const labDir = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, ''), baseDir = (ui.base || '').replace(/[^/]*$/, '');
      const up = baseDir.startsWith(labDir) ? '../'.repeat(baseDir.slice(labDir.length).split('/').filter(Boolean).length) : '';
      for (let i = 0; i < faces.length; i++) faces[i] = faces[i].replace(/url\("fonts\//g, `url("${up}fonts/`);
      // 📄 실험실에서 고친 파일 규칙 (이미 파일에 똑같이 들어간 건 빼기)
      const baseRule = (sel0, media) => { let hit = null; [...od.styleSheets].forEach(sh => { if (!sh.ownerNode || sh.ownerNode.tagName !== 'LINK') return; const walk = (rules, m) => { try { [...rules].forEach(r => { if (r.cssRules && r.media) walk(r.cssRules, r.media.mediaText); else if (r.selectorText === sel0 && m === media) hit = r; }); } catch (e) {} }; walk(sh.cssRules, ''); }); return hit; };
      const ovr = Ovr.list(d).filter(x => { const br = baseRule(x.sel, x.media); if (!br) return true; dummy.style.cssText = x.body; return [...dummy.style].some(p => dummy.style.getPropertyValue(p) !== br.style.getPropertyValue(p) || dummy.style.getPropertyPriority(p) !== br.style.getPropertyPriority(p)); });
      const ovrCss = ovr.length ? '/* 📄 실험실에서 고친 규칙 (원래 규칙은 그대로 두고 맨 아래에) */\n' + Ovr.text(ovr) + '\n' : '';
      const css = (faces.length ? '/* 새로 쓴 폰트 */\n' + faces.join('\n') + '\n' : '') + ovrCss + (R.css.length ? write() : '');
      const srcHas = t => { const k = norm(t).replace(/\s/g, '').slice(0, 14); return !k || src.replace(/\s/g, '').includes(k) || src.replace(/\s/g, '').includes(esc(k)); };
      // 화면
      const sec = [];
      if (css) sec.push(`<div class="chg-sec"><div class="chg-h">🎨 꾸밈 <small>→ kyonya.css 맨 아래에 붙이기</small><button class="btn mini pink" data-cp="0">📋 복사</button></div>${ta(css)}</div>`);
      const blocks = [css];
      if (R.text.length) sec.push(`<div class="chg-sec"><div class="chg-h">✏️ 바뀐 글자 <small>→ preview.html 에서 찾아 바꾸기</small></div>` + R.text.map(x => {
        const before = norm(x.a.textContent).slice(0, 80), after = clean(x.b), i = blocks.push(after) - 1;
        const js = !srcHas(x.a.textContent);
        return `<div class="chg-it"><div class="chg-w">📍 ${esc(selFor(x.a))}${js ? ' <em>⚠ js가 채우는 글자 · kyonya-data.js 에서 고쳐요</em>' : ''}</div><div class="chg-b">전: ${esc(before) || '(비어 있음)'}</div><div class="chg-a">후 <button class="btn mini white" data-cp="${i}">📋</button></div>${ta(after)}</div>`;
      }).join('') + '</div>');
      if (R.added.length) sec.push(`<div class="chg-sec"><div class="chg-h">➕ 새로 넣은 것 <small>→ preview.html 그 자리에 붙이기</small></div>` + R.added.map(x => {
        const code = clean(x.b, true), i = blocks.push(code) - 1;
        const last = !x.b.nextElementSibling || ![...x.b.parentElement.children].slice([...x.b.parentElement.children].indexOf(x.b) + 1).some(n => !ign(n) && !R.added.some(y => y.b === n));
        const ps = x.prev && selFor(x.prev), pt = x.prev && norm(x.prev.textContent).slice(0, 16);
        const where = `<b>${esc(selFor(x.parent))}</b> 안 · ` + (last ? '맨 뒤' : !x.prev ? '맨 앞' : ps.length <= 40 ? `<b>${esc(ps)}</b> 바로 뒤` : pt ? `「${esc(pt)}…」 바로 뒤` : `<b>${esc(ps)}</b> 바로 뒤`);
        return `<div class="chg-it"><div class="chg-w">📍 ${where} <button class="btn mini white" data-cp="${i}">📋</button></div>${ta(code)}</div>`;
      }).join('') + '</div>');
      if (R.attrs.length) sec.push(`<div class="chg-sec"><div class="chg-h">🔧 바뀐 속성 <small>(그림 주소 · 링크 등)</small></div>` + R.attrs.map(x => `<div class="chg-it"><div class="chg-w">📍 ${esc(selFor(x.a))} · <b>${esc(x.name)}</b></div><div class="chg-b">전: ${esc(x.before ?? '(없음)')}</div><div class="chg-b">후: ${esc(x.after ?? '(지움)')}</div></div>`).join('') + '</div>');
      if (R.removed.length) sec.push(`<div class="chg-sec"><div class="chg-h">🗑 지운 것 <small>→ preview.html 에서 지우기</small></div>` + R.removed.map(x => `<div class="chg-it"><div class="chg-w">📍 ${esc(selFor(x))}</div><div class="chg-b">${esc(norm(x.textContent).slice(0, 60)) || esc('<' + x.tagName.toLowerCase() + '>')}</div></div>`).join('') + '</div>');
      f.remove();
      const html = sec.length ? `<p class="md-msg chg-top">원본 <b>${esc(ui.base ? decodeURIComponent(ui.base.split('/').pop()) : '처음 넣은 코드')}</b> 와 비교했어요 · 이미 파일에 옮긴 건 빼고 보여 줘요</p>` + sec.join('')
        : '<p class="md-msg">바뀐 게 없어요 ✨<br><small>이미 파일에 옮긴 것도 여기선 빠져요</small></p>';
      const pr = Modal.open({ title: '✨ 바뀐 것만', html: html + '<p class="lab-help chg-reset">파일에 다 옮겼으면 <b>🧹 초기화</b> → 실험실 사본을 지금 파일 상태로 새로 시작해요 (↶ 로 되돌릴 수 있어요)</p>', buttons: [{ label: '🧹 초기화', value: 'reset', cls: 'white' }, { label: '닫기 ♡', value: true, cls: 'pink', primary: true }] });
      pr.then(async v => { if (v === 'reset') reset(); });
      const ov = [...document.querySelectorAll('.md-overlay')].pop(), box = ov.querySelector('.md-box');
      box.classList.add('wide', 'chg-box');
      box.querySelectorAll('[data-cp]').forEach(btn => btn.onclick = async () => {
        const v = blocks[+btn.dataset.cp];
        try { await navigator.clipboard.writeText(v); } catch (e) { const t = document.createElement('textarea'); t.value = v; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
        toast('📋 복사했어요');
      });
      box.querySelectorAll('.chg-code').forEach(t => t.onfocus = () => t.select());
    }
    async function reset() {
      if (!(await Modal.confirm('실험실에서 고친 걸 전부 비우고<br>지금 파일 상태로 새로 시작할까요?<br><small>파일에 아직 안 옮긴 게 있으면 사라져요 · ↶ 로 되돌릴 수 있어요</small>'))) return;
      let src = '';
      try { if (ui.base) { const r = await fetch(ui.base, { cache: 'no-store' }); if (r.ok) src = (await r.text()).replace(/<!-- Code injected by live-server -->\s*<script[\s\S]*?<\/script>/i, ''); } } catch (e) {}
      if (!src) src = store.get('lab.orig') || '';
      if (!src) { toast('⚠️ 원본을 못 찾았어요'); return; }
      store.set('lab.orig', src); setHtml(src); toast('🧹 새로 시작! 이제 바꾸는 것부터 ✨ 에 떠요');
    }
    $('bDiff').onclick = run;
    return { run, selFor };
  })();

  /* ---------------- ⋯ 더 보기 메뉴 ---------------- */
  const dd = $('moreDd');
  function ddClose() { dd.classList.remove('open'); }
  $('bMore').onclick = e => {
    e.stopPropagation();
    if (dd.classList.contains('open')) { ddClose(); return; }
    const b = e.currentTarget.getBoundingClientRect(), r = $('lbApp').getBoundingClientRect();
    dd.style.top = (b.bottom - r.top + 6) + 'px'; dd.style.left = Math.max(6, b.right - r.left - 230) + 'px';   // 버튼 바로 밑 · 오른쪽 끝 맞춤
    dd.classList.add('open');
  };
  dd.addEventListener('click', e => { if (e.target.closest('button')) ddClose(); });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#moreDd, #bMore')) ddClose(); });

  /* ---------------- ↖↘ 고른 것 크기 손잡이 ---------------- */
  const Hd = (() => {
    const box = $('hdBox'), stage = $('stage'), scroll = $('scroll');
    let last = '';
    // 고른 것의 자리를 미리보기 칸 기준으로
    function rectOf(el) {
      const r = el.getBoundingClientRect(), fr = frame.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      return { l: fr.left - sr.left + r.left, t: fr.top - sr.top + r.top, w: r.width, h: r.height };
    }
    function place() {
      const d = doc();
      const ok = sel && sel.isConnected && d && sel !== d.body && ui.mode === 'pick' && !drag;
      if (!ok) { if (!box.hidden && !drag) box.hidden = true; last = ''; return; }
      const q = rectOf(sel), vr = scroll.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      const vt = vr.top - sr.top, vb = vt + vr.height, vl = vr.left - sr.left, vrr = vl + vr.width;
      const key = [q.l, q.t, q.w, q.h, vt, vb].map(Math.round).join(',');
      if (key === last && !box.hidden) return;
      if (last && key.split(',').slice(2, 4).join() !== last.split(',').slice(2, 4).join()) drawHead();   // 그림이 늦게 떠서 크기가 바뀌면 위 이름칸도
      last = key;
      // 보이는 칸 밖으로 나가면 숨겨요
      if (q.t + q.h < vt || q.t > vb || q.l + q.w < vl || q.l > vrr || q.w < 1) { box.hidden = true; return; }
      box.hidden = false;
      box.style.left = q.l + 'px'; box.style.top = q.t + 'px'; box.style.width = q.w + 'px'; box.style.height = q.h + 'px';
      $('hdSz').textContent = `${Math.round(q.w)} × ${Math.round(q.h)}`;
      box.classList.toggle('top-in', q.t - vt < 34);
    }
    const loop = () => { place(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    // 귀퉁이 끌기 = 크기 (Shift = 비율 그대로)
    let drag = null;
    box.addEventListener('pointerdown', e => {
      const h = e.target.closest('.hd'); if (!h || !sel || e.button !== 0) return;
      e.preventDefault(); e.stopPropagation();
      const el = sel, cs = frame.contentWindow.getComputedStyle(el), r = el.getBoundingClientRect(), c = h.dataset.c;
      const abs = isAbs(el), img = el.tagName === 'IMG';
      drag = { x: e.clientX, y: e.clientY, w: r.width, h: r.height, l: parseFloat(cs.left) || 0, t: parseFloat(cs.top) || 0,
        dx: /r$/.test(c) ? 1 : -1, dy: /^b/.test(c) ? 1 : -1, ratio: r.height ? r.width / r.height : 1, moved: false };
      // 박스는 너비만 바꿔도 되는 것 (높이가 auto) → 높이는 정해져 있을 때만 같이
      const useH = !img && (!!el.style.height || frame.contentWindow.getComputedStyle(el).display === 'inline-block' || abs);
      const pw = padW(el), ph = padH(el);
      document.documentElement.classList.add('lb-dragging');
      if (abs) { ['right', 'bottom'].forEach(k => el.style.removeProperty(k)); if (/%/.test(el.style.left || '')) el.style.setProperty('left', Math.round(drag.l) + 'px'); if (/%/.test(el.style.top || '')) el.style.setProperty('top', Math.round(drag.t) + 'px'); }
      const mv = ev => {
        let w = Math.max(8, drag.w + (ev.clientX - drag.x) * drag.dx);
        let hh = Math.max(8, drag.h + (ev.clientY - drag.y) * drag.dy);
        if (ev.shiftKey || img) hh = w / drag.ratio;
        drag.moved = true;
        el.style.setProperty('width', Math.max(1, Math.round(w - pw)) + 'px');
        if (useH && !img) el.style.setProperty('height', Math.max(1, Math.round(hh - ph)) + 'px');
        if (abs) {   // 왼쪽·위 귀퉁이를 끌면 반대쪽 귀퉁이는 그 자리에
          if (drag.dx < 0) el.style.setProperty('left', Math.round(drag.l + drag.w - w) + 'px');
          if (drag.dy < 0) el.style.setProperty('top', Math.round(drag.t + drag.h - (useH || img ? hh : drag.h)) + 'px');
        }
        const q = rectOf(el);
        box.style.left = q.l + 'px'; box.style.top = q.t + 'px'; box.style.width = q.w + 'px'; box.style.height = q.h + 'px';
        $('hdSz').textContent = `${Math.round(q.w)} × ${Math.round(q.h)}`;
      };
      const up = () => {
        removeEventListener('pointermove', mv); removeEventListener('pointerup', up);
        document.documentElement.classList.remove('lb-dragging');
        const m = drag.moved; drag = null;
        if (m) { commit(); fitFrame(); showBox(); }
      };
      addEventListener('pointermove', mv); addEventListener('pointerup', up);
    });
    // 손잡이 상자 안쪽에서 오른쪽 클릭해도 메뉴
    box.addEventListener('contextmenu', e => { if (!sel) return; e.preventDefault(); Ctx.open(e.clientX, e.clientY); });
    return { show: () => { last = ''; place(); } };
  })();

  /* ---------------- 🖱 오른쪽 클릭 메뉴 ---------------- */
  const Ctx = (() => {
    const m = $('ctx');
    function open(x, y) {
      m.hidden = false;
      const r = $('lbApp').getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
      m.style.left = Math.max(4, Math.min(x - r.left, r.width - w - 6)) + 'px';
      m.style.top = Math.max(4, Math.min(y - r.top, r.height - h - 6)) + 'px';
      const d = doc(), body = !sel || sel === d.body;
      m.querySelectorAll('button').forEach(b => b.disabled = body && b.dataset.c !== 'copy');
      const px = m.querySelector('[data-c="px"] span'); if (px) px.textContent = !body && pxOn(sel) ? '픽셀 선명하게 끄기' : '픽셀 선명하게';
    }
    const close = () => { m.hidden = true; };
    m.addEventListener('click', async e => {
      const b = e.target.closest('[data-c]'); if (!b || b.disabled) return; close();
      const c = b.dataset.c;
      if (c === 'dup') dupSel();
      else if (c === 'del') delSel();
      else if (c === 'reset') sizeReset();
      else if (c === 'px') pxToggle();
      else if (c === 'copy') { if (!sel) return; clearTimeout(ct); toast(await copyText(sel === doc().body ? cur : cleanCode(sel)) ? '📋 코드를 복사했어요' : '⚠️ 복사 실패'); }
      else zDo(c);
    });
    document.addEventListener('pointerdown', e => { if (!e.target.closest('#ctx')) close(); });
    addEventListener('blur', close);
    // 미리보기 안에서 오른쪽 클릭
    frame.addEventListener('load', () => {
      const d = doc(); if (!d) return;
      d.addEventListener('pointerdown', close);
      d.addEventListener('contextmenu', e => {
        if (ui.mode !== 'pick') return;
        e.preventDefault();
        let t = e.target.nodeType === 1 ? e.target : e.target.parentElement;
        if (t === d.documentElement) t = d.body;
        const f = isAbs(t) ? t : (t.tagName === 'IMG' && isAbs(t.parentElement) && [...t.parentElement.children].every(c => c.tagName === 'IMG') ? t.parentElement : t);
        if (!group().includes(f) && !(sel && sel.contains(t) && isAbs(sel))) select(f);
        const fr = frame.getBoundingClientRect();
        open(fr.left + e.clientX, fr.top + e.clientY);
      });
    });
    return { open, close };
  })();

  // ⌨ Delete = 지우기 · Ctrl+D = 복제 · Esc = 메뉴 닫기/전체화면 나가기
  const editKeys = e => {
    if (e.target.closest?.('textarea, input, select, [contenteditable="true"]') || ui.mode !== 'pick') return;
    const d = doc();
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel && sel !== d?.body) { e.preventDefault(); delSel(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && sel && sel !== d?.body) { e.preventDefault(); dupSel(); }
  };
  document.addEventListener('keydown', editKeys);
  frame.addEventListener('load', () => doc()?.addEventListener('keydown', editKeys));
  const escKey = e => {
    if (e.key !== 'Escape') return;
    if (!$('ctx').hidden) { Ctx.close(); return; }
    if (FM.isOpen()) { FM.close(); return; }
    if (dd.classList.contains('open')) { ddClose(); return; }
    if (ui.fs && !document.querySelector('.md-overlay') && !e.target.closest?.('textarea, input') && !e.target.isContentEditable) FS.set(false);
  };
  document.addEventListener('keydown', escKey);
  frame.addEventListener('load', () => doc()?.addEventListener('keydown', escKey));

  /* ---------------- ● 전체화면 MENU (왼쪽 아래 동그라미 → 위로 메뉴) ---------------- */
  const FM = (() => {
    const m = $('fsMenu'), fab = $('fsFab');
    const isOpen = () => m.classList.contains('open');
    function close() { m.classList.remove('open'); fab.classList.remove('open'); }
    function open() {
      document.querySelectorAll('#fmMode button').forEach(b => b.classList.toggle('on', b.dataset.mode === ui.mode));
      document.querySelectorAll('#fmW button').forEach(b => b.classList.toggle('on', b.dataset.w === ui.w));
      $('fmSide').textContent = $('lbApp').classList.contains('side-off') ? '도구 꺼내기' : '도구 숨기기';
      m.style.bottom = (innerHeight - fab.getBoundingClientRect().top + 10) + 'px';
      m.classList.add('open'); fab.classList.add('open');
    }
    $('fsBall').onclick = e => { e.stopPropagation(); isOpen() ? close() : open(); };
    // 전체화면 알약: 상자 · 글자 · 보기 바로 바꾸기
    $('fpSeg').onclick = e => { e.stopPropagation(); const b = e.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); };
    $('fsPill').onclick = () => { if ($('lbApp').classList.contains('side-off')) $('bSide').click(); };
    m.addEventListener('click', e => {
      const md = e.target.closest('#fmMode [data-mode]'); if (md) { document.querySelector(`#modeSeg [data-mode="${md.dataset.mode}"]`).click(); open(); return; }
      const w = e.target.closest('#fmW [data-w]'); if (w) { document.querySelector(`#wSeg [data-w="${w.dataset.w}"]`).click(); open(); return; }
      const g = e.target.closest('[data-go]'); if (!g) return;
      const keep = g.dataset.go === 'bUndo' || g.dataset.go === 'bRedo';   // 되돌리기는 여러 번 누를 수 있게 안 닫아요
      if (!keep) close();
      $(g.dataset.go).click();
    });
    document.addEventListener('pointerdown', e => { if (!e.target.closest('#fsMenu, #fsBall')) close(); });
    frame.addEventListener('load', () => doc()?.addEventListener('pointerdown', close));
    return { isOpen, close };
  })();

  /* ---------------- ⛶ 전체화면 (도구 칸은 둥실 · 끌어서 옮기고 귀퉁이로 크기) ---------------- */
  const FS = (() => {
    const app = $('lbApp'), side = $('side');
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    function place() {
      const W = innerWidth, H = innerHeight;
      const p = Object.assign({ w: 340, h: H - 24 }, ui.fsSide || {});
      const w = clamp(p.w, 280, W - 20), h = clamp(p.h, 260, H - 20);
      const l = p.l == null ? W - w - 12 : clamp(p.l, 0, W - 80), t = p.t == null ? 12 : clamp(p.t, 0, H - 40);
      Object.assign(side.style, { left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px' });
    }
    function label() { setIc($('bFs'), ui.fs ? 'min' : 'max', ui.fs ? '나가기' : '전체화면'); }
    function set(v) {
      ui.fs = !!v; saveUi();
      document.documentElement.classList.toggle('lab-fs', ui.fs);
      app.classList.remove('side-off'); FM.close();
      if (ui.fs) place(); else side.removeAttribute('style');
      label(); setTimeout(() => { fitFrame(); Hd.show(); }, 60);
    }
    $('bFs').onclick = () => set(!ui.fs);
    $('bSide').onclick = () => { app.classList.toggle('side-off'); setTimeout(() => Hd.show(), 400); };
    // 손잡이 줄 잡고 끌기 (미리보기 위를 지나가도 안 끊기게)
    $('grip').addEventListener('pointerdown', e => {
      if (!ui.fs || e.button !== 0) return;
      e.preventDefault();
      const x0 = e.clientX, y0 = e.clientY, l0 = side.offsetLeft, t0 = side.offsetTop;
      document.documentElement.classList.add('lb-dragging');
      const mv = ev => {
        side.style.left = clamp(l0 + ev.clientX - x0, 0, innerWidth - 80) + 'px';
        side.style.top = clamp(t0 + ev.clientY - y0, 0, innerHeight - 40) + 'px';
      };
      const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); document.documentElement.classList.remove('lb-dragging'); save(); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up);
    });
    // 크기를 바꾸면 기억 (resize: both)
    const save = () => { if (!ui.fs) return; ui.fsSide = { l: side.offsetLeft, t: side.offsetTop, w: side.offsetWidth, h: side.offsetHeight }; saveUi(); };
    let st = null;
    try { new ResizeObserver(() => { if (!ui.fs) return; clearTimeout(st); st = setTimeout(save, 300); }).observe(side); } catch (e) {}
    // 귀퉁이를 끄는 동안 미리보기가 마우스를 가로채지 않게
    side.addEventListener('pointerdown', e => {
      if (!ui.fs) return; const r = side.getBoundingClientRect();
      if (e.clientX > r.right - 22 && e.clientY > r.bottom - 22) {
        document.documentElement.classList.add('lb-dragging');
        addEventListener('pointerup', () => document.documentElement.classList.remove('lb-dragging'), { once: true });
      }
    });
    addEventListener('resize', () => { if (ui.fs) place(); });
    return { set, init() { if (ui.fs) set(true); else label(); } };
  })();

  /* ---------------- 시작 ---------------- */
  FS.init();
  showDeco(ui.dt); showTab(ui.tab); ST.draw(); drawQkWhere(); applyW(); applyMode();
  // ☁️ 보관함과 맞춘 뒤, 처음 한 번 기본 테두리·스티커 넣기
  const LS = LabSync.create('lab.json', ['lab.imgs', 'lab.imgTags', 'lab.borders', 'lab.stickers', 'lab.stTags', 'lab.bdTags', 'lab.colorHist', 'lab.palettes', 'lab.workPal', 'lab.snips', 'lab.snaps'],
    { onPulled: () => { if (!sessionStorage.getItem('lab.pulled')) { sessionStorage.setItem('lab.pulled', '1'); location.reload(); } } });
  LS.sync($('syncSt')).finally(() => {
    if (store.get('lab.seed.v1') !== '1') { BD.seed(PRESET_BORDERS); ST.seed(PRESET_STICKERS); store.set('lab.seed.v1', '1'); }
  }); drawGMode(); drawSize(); Gal.draw(); BD.draw(); BD.prev(); saveSnaps();
  /* ---------------- 🎀 CSS 무늬 (배경 탭) ----------------
     무늬 하나 = { k 종류, bg, c1, c2, clear, s 크기, g 간격, t 굵기, a 진하기%, ang 각도, stag, alt, out, anim, l2 아래 무늬 }
     줄·깅엄·타탄·줄노트 = CSS 그라데이션 · 나머지 = 작은 SVG 그림을 타일로 깔아요 */
  const PT = (() => {
    const KINDS = [
      ['줄', [['sh', '가로 줄'], ['sv', '세로 줄'], ['sd', '사선 줄'], ['gh', '깅엄 체크'], ['tt', '타탄']]],
      ['점', [['dt', '도트'], ['ds', '엇갈린 도트'], ['pk', '폴카 큰 점']]],
      ['칸', [['gr', '모눈종이'], ['ck', '바둑판'], ['nt', '줄노트']]],
      ['모양', [['heart', '하트'], ['star', '별'], ['ribbon', '리본'], ['flower', '꽃'], ['spark', '반짝이'], ['cherry', '체리'], ['cloud', '구름']]],
      ['기타', [['zz', '지그재그'], ['wv', '물결'], ['sc', '비늘'], ['ag', '아가일']]]
    ];
    const NAME = Object.fromEntries(KINDS.flatMap(g => g[1]));
    const DEF = { sh: { ang: 0, s: 8, g: 8 }, sv: { ang: 90, s: 8, g: 8 }, sd: { ang: 45, s: 6, g: 6 }, gh: { s: 14, g: 14 }, tt: { s: 18, g: 22, t: 2 }, dt: { s: 6, g: 12, stag: false }, ds: { s: 6, g: 12, stag: true }, pk: { s: 18, g: 18, stag: true },
      gr: { s: 16, t: 1 }, ck: { s: 14 }, nt: { s: 24, t: 1 }, heart: { s: 14, g: 14 }, star: { s: 14, g: 14 }, ribbon: { s: 18, g: 14 }, flower: { s: 16, g: 12 }, spark: { s: 12, g: 14 }, cherry: { s: 18, g: 12 }, cloud: { s: 22, g: 12 },
      zz: { s: 20, t: 2 }, wv: { s: 24, t: 2 }, sc: { s: 24, t: 1 }, ag: { s: 26, t: 1 } };
    const SHAPE = {
      heart: (f, o) => `<path ${o} d="M12 20.5s-7.3-4.4-9.2-8.8C1.4 8.4 3.3 5 6.8 5c2 0 3.5 1.1 5.2 3.1C13.7 6.1 15.2 5 17.2 5c3.5 0 5.4 3.4 4 6.7-1.9 4.4-9.2 8.8-9.2 8.8z"/>`,
      star: (f, o) => `<path ${o} d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/>`,
      spark: (f, o) => `<path ${o} d="M12 2c.6 4.8 2.4 7.2 8 10-5.6 2.8-7.4 5.2-8 10-.6-4.8-2.4-7.2-8-10 5.6-2.8 7.4-5.2 8-10z"/>`,
      ribbon: (f, o) => `<path ${o} d="M12 12C8.5 7.5 3.5 6.5 3.2 9.6 2.9 13 7.6 14.2 12 12zM12 12c3.5-4.5 8.5-5.5 8.8-2.4.3 3.4-4.4 4.6-8.8 2.4zM11 12.6l-3.4 7 2.4-.6 1.5 2zM13 12.6l3.4 7-2.4-.6-1.5 2z"/><circle ${o} cx="12" cy="12" r="1.9"/>`,
      flower: (f, o, o2) => [0, 72, 144, 216, 288].map(d => { const r = d * Math.PI / 180; return `<circle ${o} cx="${(12 + 5.2 * Math.sin(r)).toFixed(2)}" cy="${(12 - 5.2 * Math.cos(r)).toFixed(2)}" r="3.7"/>`; }).join('') + `<circle ${o2} cx="12" cy="12" r="2.6"/>`,
      cherry: (f, o, o2, sw) => `<path fill="none" stroke="${f.c2}" stroke-width="${sw || 1.3}" stroke-linecap="round" d="M7.5 14C8.6 9.5 10.8 6.2 14 3.6M16.3 13C15.8 9.4 15 6.3 14 3.6"/><path ${o2} d="M14 3.6c2.6-1.1 5.2-.5 6.2 1.6-2.6 1-4.7.5-6.2-1.6z"/><circle ${o} cx="7.5" cy="17" r="3.6"/><circle ${o} cx="16.3" cy="16.2" r="3.6"/>`,
      cloud: (f, o) => `<path ${o} d="M7 18h10.5a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6-1.2A4.6 4.6 0 0 0 7 18z"/>`
    };
    const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${(a / 100).toFixed(2)})`; };
    const uri = svg => `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}")`;
    const svgT = (w, h, body) => `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`;

    /* 한 겹 → { img, size, rep, w, h } */
    function layer(o, k, col) {
      const c1 = rgba(col, o.a), c2 = rgba(o.c2, o.a), S = +o.s, G = +o.g, T = +o.t, ang = +o.ang;
      const lin = (a, c, w, gap) => `repeating-linear-gradient(${a}deg,${c} 0 ${w}px,transparent ${w}px ${w + gap}px)`;
      if (k === 'sh' || k === 'sv' || k === 'sd') { const p = S + G; return { img: lin(ang, c1, S, G), size: 'auto', w: p, h: p }; }
      const ch = rgba(col, o.a * .5);   // 깅엄·타탄: 반투명 두 겹이 겹치는 곳이 진해져요
      if (k === 'gh') return { img: `${lin(ang, ch, S, G)},${lin(ang + 90, ch, S, G)}`, size: 'auto,auto', n: 2, w: S + G, h: S + G };
      if (k === 'tt') return { img: `${lin(ang, c2, T, S + G - T)},${lin(ang + 90, c2, T, S + G - T)},${lin(ang, ch, S, G)},${lin(ang + 90, ch, S, G)}`, size: 'auto,auto,auto,auto', n: 4, w: S + G, h: S + G };
      if (k === 'nt') return { img: `linear-gradient(90deg,transparent 28px,${c2} 28px ${28 + Math.max(1, T)}px,transparent ${28 + Math.max(1, T)}px),repeating-linear-gradient(180deg,transparent 0 ${S - T}px,${c1} ${S - T}px ${S}px)`, size: 'auto,auto', rep: 'no-repeat,repeat', n: 2, w: S, h: S };
      if (k === 'gr') return { img: uri(svgT(S, S, `<path d='M${S - T / 2} 0V${S}M0 ${S - T / 2}H${S}' stroke='${c1}' stroke-width='${T}' fill='none'/>`)), size: `${S}px ${S}px`, w: S, h: S };
      if (k === 'ck') return { img: uri(svgT(S * 2, S * 2, `<rect width='${S}' height='${S}' fill='${c1}'/><rect x='${S}' y='${S}' width='${S}' height='${S}' fill='${c1}'/>`)), size: `${S * 2}px ${S * 2}px`, w: S * 2, h: S * 2 };
      if (k === 'zz') { const h = S / 2 + T * 2; return { img: uri(svgT(S, h, `<path d='M0 ${h - T} L${S / 2} ${T} L${S} ${h - T}' stroke='${c1}' stroke-width='${T}' fill='none' stroke-linejoin='round'/>`)), size: `${S}px ${h}px`, w: S, h }; }
      if (k === 'wv') { const h = S / 2 + T * 2, m = h / 2; return { img: uri(svgT(S, h, `<path d='M0 ${m} Q${S / 4} ${T} ${S / 2} ${m} T${S} ${m}' stroke='${c1}' stroke-width='${T}' fill='none'/>`)), size: `${S}px ${h}px`, w: S, h }; }
      if (k === 'sc') { const r = S / 2, h = r; return { img: uri(svgT(S, h, `<path d='M0 ${h}A${r} ${r} 0 0 1 ${S} ${h}M${-r} 0A${r} ${r} 0 0 1 ${r} 0M${r} 0A${r} ${r} 0 0 1 ${S + r} 0' stroke='${c1}' stroke-width='${T}' fill='none'/>`)), size: `${S}px ${h}px`, w: S, h }; }
      if (k === 'ag') { const w = S, h = Math.round(S * 1.4); return { img: uri(svgT(w, h, `<path d='M${w / 2} 0L${w} ${h / 2}L${w / 2} ${h}L0 ${h / 2}Z' fill='${c1}'/><path d='M0 0L${w} ${h}M${w} 0L0 ${h}' stroke='${c2}' stroke-width='${T}' stroke-dasharray='3 3' fill='none'/>`)), size: `${w}px ${h}px`, w, h }; }
      // 점 · 모양: 타일 하나에 그림 하나 (엇갈리기 = 두 줄 타일)
      const dot = k === 'dt' || k === 'ds' || k === 'pk', stag = dot ? (k !== 'dt' || o.stag) : o.stag;
      const W = S + G, H = S + G, sc = S / 24;
      const one = (x, y, rot) => {
        if (dot) return o.out ? `<circle cx='${x}' cy='${y}' r='${Math.max(.5, S / 2 - T / 2)}' fill='none' stroke='${c1}' stroke-width='${T}'/>` : `<circle cx='${x}' cy='${y}' r='${S / 2}' fill='${c1}'/>`;
        const sw = (T / sc).toFixed(2);
        const at = o.out ? `fill='none' stroke='${c1}' stroke-width='${sw}' stroke-linejoin='round'` : `fill='${c1}'`;
        const at2 = o.out ? `fill='none' stroke='${c2}' stroke-width='${sw}'` : `fill='${c2}'`;
        return `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${sc.toFixed(4)}) translate(-12 -12)'>${SHAPE[k]({ c2 }, at, at2, o.out ? sw : 0)}</g>`;
      };
      const r1 = dot ? 0 : ang, rA = o.alt ? r1 - 14 : r1, r2 = o.alt ? r1 + 14 : r1;   // 번갈아 기울이기 = ∓14°
      let w = W, h = H, body;
      if (stag) { h = H * 2; body = one(W / 2, H / 2, rA) + [0, W].map(x => one(x, H * 1.5, r2)).join('') + one(W / 2, H / 2 + h, rA) + [0, W].map(x => one(x, H * 1.5 - h, r2)).join(''); }
      else if (o.alt) { w = W * 2; body = one(W / 2, H / 2, rA) + one(W * 1.5, H / 2, r2); }
      else body = one(W / 2, H / 2, r1);
      return { img: uri(svgT(w, h, body)), size: `${w}px ${h}px`, w, h };
    }
    function css(o) {
      const L = [layer(o, o.k, o.c1)]; if (o.l2 && o.l2 !== o.k) L.push(layer(Object.assign({}, o, { stag: false, alt: false, out: false }), o.l2, o.c2));
      const n = x => x.n || 1, rep = L.map(x => x.rep || Array(n(x)).fill('repeat').join(',')).join(','), pos = L.map(x => Array(n(x)).fill('0 0').join(',')).join(',');
      const st = { 'background-color': o.clear ? 'transparent' : o.bg, 'background-image': L.map(x => x.img).join(','), 'background-size': L.map(x => x.size).join(','), 'background-repeat': rep, 'background-position': pos };
      if (o.anim) { st['--kp-x'] = L[0].w * 4 + 'px'; st['--kp-y'] = L[0].h * 4 + 'px'; st.animation = 'kyPatFlow 12s linear infinite'; }
      return st;
    }
    const KF = '@keyframes kyPatFlow{from{background-position:0 0}to{background-position:var(--kp-x) var(--kp-y)}}';
    const PROPS = ['background-color', 'background-image', 'background-size', 'background-repeat', 'background-position', '--kp-x', '--kp-y', 'animation'];
    return { KINDS, NAME, DEF, css, KF, PROPS };
  })();

  (() => {
    const box = $('gPatBox'); if (!box) return;
    const KP = 'lab.patUi', KS = 'lab.pats';
    let o = Object.assign({ k: 'heart', bg: '#ffffff', c1: '#f7a9cf', c2: '#a9dcf0', clear: false, s: 14, g: 14, t: 2, a: 100, ang: 0, stag: false, alt: false, out: false, anim: false, l2: '' }, store.json(KP, {}) || {});
    let saved = store.json(KS, []) || [];
    const put = (el, st) => { PT.PROPS.forEach(p => el.style.removeProperty(p)); Object.entries(st).forEach(([k, v]) => el.style.setProperty(k, v)); };
    // 종류 단추 (작은 견본)
    $('ptKinds').innerHTML = PT.KINDS.map(g => `<div class="g"><span>${g[0]}</span>${g[1].map(([k, n]) => `<button data-k="${k}" title="${n}"></button>`).join('')}</div>`).join('');
    $('ptL2').innerHTML = '<option value="">없음</option>' + PT.KINDS.map(g => `<optgroup label="${g[0]}">${g[1].map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</optgroup>`).join('');
    function drawKinds() {
      document.querySelectorAll('#ptKinds button').forEach(b => {
        const d = Object.assign({}, o, { k: b.dataset.k, l2: '', anim: false, stag: b.dataset.k === 'ds' || b.dataset.k === 'pk' }, PT.DEF[b.dataset.k] || {});
        d.s = Math.min(d.s, 14); d.g = Math.min(d.g, 8); if (b.dataset.k === 'nt') d.s = 8; if (b.dataset.k === 'tt') { d.s = 8; d.g = 8; }
        put(b, PT.css(d)); b.classList.toggle('on', b.dataset.k === o.k);
      });
    }
    const R = { ptS: ['s', 'px'], ptG: ['g', 'px'], ptT: ['t', 'px'], ptA: ['a', '%'], ptAng: ['ang', '°'] };
    const C = { ptBg: 'bg', ptC1: 'c1', ptC2: 'c2' }, X = { ptClear: 'clear', ptStag: 'stag', ptAlt: 'alt', ptOut: 'out', ptAnim: 'anim' };
    function hint() {
      const k = o.k, line = ['sh', 'sv', 'sd', 'gh', 'tt'].includes(k), shape = !!['heart', 'star', 'ribbon', 'flower', 'spark', 'cherry', 'cloud'].includes(k);
      const tips = { tt: '무늬 2 = 가는 줄', nt: '무늬 2 = 왼쪽 여백선', ag: '무늬 2 = 점선', flower: '무늬 2 = 꽃 가운데', cherry: '무늬 2 = 꼭지·잎' };
      $('ptHint').textContent = [line ? '크기 = 줄 굵기 · 간격 = 줄 사이' : shape ? '크기 = 그림 크기 · 간격 = 그림 사이 · 굵기 = 테두리만일 때 선' : '', tips[k] || '', o.l2 ? '아래 무늬는 무늬 2 색으로 그려요' : ''].filter(Boolean).join(' · ');
    }
    function drawUi() {
      Object.entries(R).forEach(([id, [k, u]]) => { $(id).value = o[k]; $(id + 'V').textContent = o[k] + u; });
      Object.entries(C).forEach(([id, k]) => { $(id).value = o[k]; }); Object.entries(X).forEach(([id, k]) => { $(id).checked = !!o[k]; });
      $('ptL2').value = o.l2 || ''; $('ptBg').disabled = o.clear; drawKinds(); hint();
      put($('ptPre'), PT.css(Object.assign({}, o, { clear: false, bg: o.clear ? '#ffffff' : o.bg })));
    }
    const targets = () => (typeof group === 'function' ? group() : [sel]).filter(Boolean);
    function needKf(el) {   // 천천히 흐르기: 움직임 이름표(@keyframes)를 글 안에 한 번만
      const d = el.ownerDocument, host = isDoc ? (d.head || d.body) : d.body;
      if (!host.querySelector('style.ky-patfx')) { const st = d.createElement('style'); st.className = 'ky-patfx'; st.textContent = PT.KF; host.insertBefore(st, host.firstChild); }
    }
    function apply(record) {
      const T = targets(); if (!T.length) { if (record) toast('상자를 먼저 골라 주세요'); return false; }
      const st = PT.css(o); T.forEach(el => { put(el, st); if (o.anim) needKf(el); });
      if (record) { commit(); showBox(); toast('🎀 무늬를 입혔어요 · 마음에 안 들면 ↶'); } else commitSoon();
      return true;
    }
    function changed() { store.setJson(KP, o); drawUi(); if ($('ptLive').checked && sel) apply(false); }
    $('ptKinds').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; o.k = k; o.ang = 0; Object.assign(o, PT.DEF[k] || {}); if (k === 'dt') o.stag = false; changed(); };
    Object.entries(R).forEach(([id, [k]]) => { $(id).oninput = () => { o[k] = +$(id).value; changed(); }; });
    Object.entries(C).forEach(([id, k]) => { $(id).oninput = () => { o[k] = $(id).value; changed(); }; });
    Object.entries(X).forEach(([id, k]) => { $(id).onchange = () => { o[k] = $(id).checked; changed(); }; });
    $('ptL2').onchange = () => { o.l2 = $('ptL2').value; changed(); };
    $('ptApply').onclick = () => apply(true);
    $('ptOff').onclick = () => { const T = targets(); if (!T.length) return toast('상자를 먼저 골라 주세요'); T.forEach(el => PT.PROPS.forEach(p => el.style.removeProperty(p))); commit(); showBox(); toast('무늬를 뺐어요'); };
    $('ptRnd').onclick = () => {
      const all = PT.KINDS.flatMap(g => g[1].map(x => x[0])), pick = a => a[Math.floor(Math.random() * a.length)];
      const hsl = (h, s, l) => { s /= 100; l /= 100; const f = n => { const k = (n + h / 30) % 12, c = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(c * 255).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
      const h = Math.random() * 360; o.k = pick(all); Object.assign(o, PT.DEF[o.k] || {});
      o.ang = ['sd', 'heart', 'star'].includes(o.k) ? [0, 15, 30, 45][Math.floor(Math.random() * 4)] : (PT.DEF[o.k] || {}).ang || 0; o.bg = hsl(h, 70, 96); o.c1 = hsl((h + 20 + Math.random() * 40) % 360, 70, 78); o.c2 = hsl((h + 150 + Math.random() * 60) % 360, 60, 80);
      o.s = Math.round(o.s * (.7 + Math.random() * .7)); o.g = Math.round((o.g || 10) * (.6 + Math.random() * .9)); o.stag = Math.random() < .5; o.alt = Math.random() < .3; o.out = Math.random() < .2; o.l2 = Math.random() < .25 ? pick(['dt', 'gr', 'sd', 'gh']) : '';
      changed();
    };
    function drawSaved() {
      $('ptSaved').innerHTML = saved.map((x, i) => `<div class="it" data-i="${i}" title="${(x.name || '').replace(/"/g, '&quot;')}"><b>${(x.name || PT.NAME[x.o.k] || '').replace(/</g, '&lt;')}</b><i data-del="${i}">×</i></div>`).join('');
      $('ptSaved').querySelectorAll('.it').forEach(el => put(el, PT.css(Object.assign({}, saved[+el.dataset.i].o, { anim: false }))));
    }
    $('ptSave').onclick = () => { const name = prompt('무늬 이름 (비워도 돼요)', PT.NAME[o.k] || ''); if (name === null) return; saved.unshift({ name: name.trim(), o: Object.assign({}, o) }); store.setJson(KS, saved); drawSaved(); toast('⭐ 저장했어요'); };
    $('ptSaved').onclick = e => {
      const d = e.target.closest('[data-del]'); if (d) { if (!confirm('이 무늬를 지울까요?')) return; saved.splice(+d.dataset.del, 1); store.setJson(KS, saved); drawSaved(); return; }
      const it = e.target.closest('.it'); if (!it) return; o = Object.assign({}, o, saved[+it.dataset.i].o); changed(); if (sel && !$('ptLive').checked) apply(true);
    };
    $('ptCss').onclick = () => {
      const st = PT.css(o), txt = Object.entries(st).map(([k, v]) => `  ${k}: ${v};`).join('\n');
      copyText(`{\n${txt}\n}` + (o.anim ? '\n' + PT.KF : '')).then(ok => toast(ok ? '📋 CSS를 복사했어요' : '⚠️ 복사 실패'));
    };
    // 이미지 ↔ CSS 무늬
    const showKind = k => { $('gImgBox').hidden = k !== 'img'; box.hidden = k !== 'pat'; document.querySelectorAll('#gKind button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); };
    $('gKind').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; ui.gKind = b.dataset.k; saveUi(); showKind(ui.gKind); };
    showKind(ui.gKind === 'pat' ? 'pat' : 'img'); drawUi(); drawSaved();
  })();

  RepoImg.load('pattern').then(ok => ok && Gal.draw());
  RepoImg.load('stickers').then(ok => ok && ST.draw());
  render(cur); afterChange(); showBox();
  window.addEventListener('beforeunload', () => { clearTimeout(ct); commit(); });
})();
