/* =========================================================
   💬 라인 발췌 (excerpt-line.html) — 로그 속 LINE 줄 → 라인 대화창 그림
   ---------------------------------------------------------
   읽는 줄 (나머지 지문·대사는 건너뛰어요 → 로그를 통째로 붙여 넣어도 돼요)
     LINE 쿄헤이 21:40 | 『일본어』      + 다음 줄 (한국어 번역)
     [21:00 문자내용]                     → 세이
     [21:00] 이름 | 「대사」               + 다음 줄 (번역)   (단톡 모양)
     ※ 알림 글 / ─ 21:00 ─ / 날짜: 2014.02.17
   ========================================================= */
const ExLine = (() => {
  const $ = id => document.getElementById(id);
  const TEXT_KEY = 'xl.text', OPT_KEY = 'xl.opt';
  const W = 1080;
  const EMOJI = '"SysEmoji"';
  (() => {   // 이모지는 기기 기본 이모지로 (log-style.js 의 SysEmoji)
    const m = (window.LOG_CSS || '').match(/@font-face\s*{[^}]*SysEmoji[^}]*}/);
    if (m) { const st = document.createElement('style'); st.textContent = m[0]; document.head.appendChild(st); }
  })();
  const FACE = {
    '쿄헤이': 'img/sg/kyohei.jpg', '료': 'img/sg/ryo.jpg', '레이': 'img/sg/rei.jpg',
    '타이가': 'img/sg/taiga.jpg', '이쿠토': 'img/sg/ikuto.jpg', '타케루': 'img/sg/takeru.jpg'
  };
  // 🎨 테마 (시안 스위치)
  const THEMES = {
    line: { label: '🟢 라인 느낌', bg: '#a9c1de', head: '#93adcf', headInk: '#fff', other: '#ffffff', me: '#a8e27c', ink: '#111', ko: '#6b7480', meKo: '#4c6b3a', time: '#4f6075', sys: 'rgba(40,60,90,.22)', sysInk: '#fff', bd: '' },
    pink: { label: '🩷 쿨핑크', bg: '#ffffff', head: '#fbeef5', headInk: '#b44f86', other: '#f5f4f8', me: '#fbe1ef', ink: '#111', ko: '#8a8790', meKo: '#a0708b', time: '#a59aa2', sys: '#f4eaf0', sysInk: '#a0708b', bd: '#ecd6e3' },
    sky:  { label: '🩵 하늘', bg: '#eef5fc', head: '#ddeaf7', headInk: '#4a6f93', other: '#ffffff', me: '#d5e8fa', ink: '#111', ko: '#7f8a96', meKo: '#5d7c99', time: '#8a9bb0', sys: '#dde8f3', sysInk: '#58728c', bd: '#d3e1ee' }
  };
  const FONTS = { mona: ['Mona12', '"Mona12"'], thin: ['얇은물마루', '"ThinMulmaru"'], umdot: ['Umdot12', '"Umdot12"'], sans: ['기본 고딕', '-apple-system, "Apple SD Gothic Neo", sans-serif'] };
  const DEF = { theme: 'sky', me: '세이', ko: true, read: true, font: 'mona' };
  let opt = Object.assign({}, DEF, store.json(OPT_KEY, {}) || {});
  if (!store.get('xl.sky1', '')) { opt.theme = 'sky'; store.set('xl.sky1', '1'); }   // 01/01 기본 = 하늘

  /* ---------- 읽기 ---------- */
  const strip = s => s.trim().replace(/^『([\s\S]*)』$/, '$1').replace(/^「([\s\S]*)」$/, '$1');
  function parse(text) {
    const out = { date: '', msgs: [] }; let cur = null, t = '';
    String(text || '').replace(/\r/g, '').split('\n').forEach(l => {
      const s = l.trim(); let m;
      if (!s) return;
      if ((m = s.match(/^날짜\s*[:：]\s*(.+)$/))) { out.date = m[1].trim(); cur = null; return; }
      if ((m = s.match(/^─+\s*(\d{1,2}:\d{2})\s*─+$/))) { t = m[1]; cur = null; return; }
      if (/^※/.test(s)) { out.msgs.push({ k: 'sys', x: s.replace(/^※\s*/, '') }); cur = null; return; }
      const push = (who, tm, body) => {
        if (tm) t = tm;
        let k = 't', x = body, mm;
        if ((mm = body.match(/^[(（]\s*(사진|스티커)\s*[:：]\s*([\s\S]+?)[)）]$/))) { k = mm[1] === '사진' ? 'ph' : 'stk'; x = mm[2]; }
        else x = strip(body);
        cur = { k, who: who.trim(), x, t: tm || t }; out.msgs.push(cur);
      };
      if ((m = s.match(/^LINE\s+(.+?)\s+(\d{1,2}:\d{2})\s*[|｜]\s*(.+)$/i))) return push(m[1], m[2], m[3]);
      if ((m = s.match(/^LINE\s+(.+?)\s*[|｜]\s*(.+)$/i))) return push(m[1], '', m[2]);
      if ((m = s.match(/^\[(\d{1,2}:\d{2})\]\s*([^|｜「(]{1,12}?)\s*[|｜]\s*(.+)$/))) return push(m[2], m[1], m[3]);
      if ((m = s.match(/^\[(\d{1,2}:\d{2})\s+([\s\S]+)\]$/))) { push('세이', m[1], m[2]); cur.sei = 1; return; }
      if (cur && cur.k === 't' && !cur.ko && !cur.sei && /^[(（][\s\S]*[)）]$/.test(s)) { cur.ko = s.slice(1, -1).trim(); return; }
      cur = null;   // 지문·대사 = 건너뛰기
    });
    return out;
  }

  /* ---------- 그리기 ---------- */
  const imgs = {};
  const loadImg = src => imgs[src] || (imgs[src] = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }));
  function wrap(g, text, maxW) {
    const out = [];
    String(text).split('\n').forEach(par => {
      let line = '';
      const toks = par.match(/\s+|[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]|[^\s\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]+/g) || [''];
      const NO_START = /^[、。，．,.!?！？」』）)…ー〜~]$/;
      toks.forEach(tk => {
        const tryL = line + tk;
        if (g.measureText(tryL).width <= maxW || !line.trim() || NO_START.test(tk)) {
          if (g.measureText(tryL).width > maxW && tk.length > 1) {   // 긴 낱말은 글자 단위로
            [...tk].forEach(ch => { if (g.measureText(line + ch).width > maxW && line) { out.push(line); line = ''; } line += ch; });
          } else line = tryL;
        } else { out.push(line.replace(/\s+$/, '')); line = tk.trim() ? tk : ''; }
      });
      out.push(line.replace(/\s+$/, ''));
    });
    return out;
  }
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

  async function render(data) {
    const T = THEMES[opt.theme] || THEMES.line, fam = `${EMOJI}, ${(FONTS[opt.font] || FONTS.mona)[1]}, sans-serif`;
    try { await Promise.all([document.fonts.load(`36px ${(FONTS[opt.font] || FONTS.mona)[1]}`, '가あA'), document.fonts.load(`36px ${EMOJI}`, '😊')]); } catch (e) {}
    const FS = 36, KS = 29, TS = 23, PAD = 46, AV = 92, GAPX = 20, BPX = 30, BPY = 22, R = 38, LH = 1.42;
    const maxB = Math.round(W * .62);
    const others = [...new Set(data.msgs.filter(m => m.who && m.who !== opt.me).map(m => m.who))];
    const group = others.length > 1;
    const title = group ? `${others.slice(0, 3).join(', ')}${others.length > 3 ? ' …' : ''} (${others.length + 1})` : (others[0] || opt.me);
    const cv = document.createElement('canvas'), g = cv.getContext('2d');
    // 1) 자리 계산
    const HEAD = 150; let y = HEAD + 40;
    const items = [];
    if (data.date) { items.push({ k: 'pill', x: data.date, y }); y += 56 + 34; }
    data.msgs.forEach((m, i) => {
      if (m.k === 'sys') { items.push({ k: 'pill', x: m.x, y }); y += 56 + 30; return; }
      const prev = data.msgs[i - 1], nx = data.msgs[i + 1];
      const me = m.who === opt.me;
      const first = !prev || prev.k === 'sys' || prev.who !== m.who;
      const last = !nx || nx.k === 'sys' || nx.who !== m.who || nx.t !== m.t;
      if (first && prev) y += 22;
      const nameH = first && !me && group ? 40 : 0;
      g.font = `${FS}px ${fam}`;
      const body = m.k === 'ph' ? `📷 ${m.x}` : m.k === 'stk' ? `🧸 ${m.x}` : m.x;
      const L = wrap(g, body, maxB - BPX * 2);
      let K = [];
      if (opt.ko && m.ko) { g.font = `${KS}px ${fam}`; K = wrap(g, m.ko, maxB - BPX * 2); }
      g.font = `${FS}px ${fam}`; let bw = Math.max(...L.map(l => g.measureText(l).width));
      g.font = `${KS}px ${fam}`; if (K.length) bw = Math.max(bw, ...K.map(l => g.measureText(l).width));
      bw = Math.ceil(bw) + BPX * 2;
      const bh = Math.round(L.length * FS * LH + (K.length ? 14 + K.length * KS * LH : 0) + BPY * 2 - FS * (LH - 1) * .5);
      items.push({ k: 'msg', m, me, first, last, L, K, bw, bh, y: y + nameH, nameH });
      y += nameH + bh + 14;
    });
    const H = Math.max(y + 40, 700);
    cv.width = W; cv.height = H;
    // 2) 바탕
    g.fillStyle = T.bg; g.fillRect(0, 0, W, H);
    g.fillStyle = T.head; g.fillRect(0, 0, W, HEAD);
    if (T.bd) { g.fillStyle = T.bd; g.fillRect(0, HEAD - 2, W, 2); }
    g.fillStyle = T.headInk; g.textBaseline = 'middle';
    g.font = `46px ${fam}`; g.textAlign = 'left'; g.fillText('‹', PAD, HEAD / 2);
    g.font = `40px ${fam}`; g.textAlign = 'center'; g.fillText(title, W / 2, HEAD / 2);
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    // 3) 줄들
    for (const it of items) {
      if (it.k === 'pill') {
        g.font = `${TS + 3}px ${fam}`; const w = g.measureText(it.x).width + 50;
        g.fillStyle = T.sys; rr(g, (W - w) / 2, it.y, w, 56, 28); g.fill();
        g.fillStyle = T.sysInk; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it.x, W / 2, it.y + 29);
        g.textAlign = 'left'; g.textBaseline = 'alphabetic'; continue;
      }
      const { m, me, first, last, L, K, bw, bh } = it;
      const bx = me ? W - PAD - bw : PAD + AV + GAPX, by = it.y;
      // 프로필
      if (!me && first) {
        const ax = PAD, ay = by - it.nameH;
        g.save(); g.beginPath(); g.arc(ax + AV / 2, ay + AV / 2, AV / 2, 0, Math.PI * 2); g.clip();
        const im = FACE[m.who] ? await loadImg(FACE[m.who]) : null;
        if (im) { const s = Math.max(AV / im.width, AV / im.height), iw = im.width * s, ih = im.height * s; g.drawImage(im, ax + (AV - iw) / 2, ay + (AV - ih) * .3, iw, ih); }
        else { g.fillStyle = T.me; g.fillRect(ax, ay, AV, AV); g.fillStyle = T.ink; g.font = `38px ${fam}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((m.who || '?').charAt(0), ax + AV / 2, ay + AV / 2 + 2); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; }
        g.restore();
        if (it.nameH) { g.fillStyle = T.time; g.font = `${TS + 3}px ${fam}`; g.fillText(m.who, bx + 6, ay + 28); }
      }
      // 말풍선 + 꼬리
      g.fillStyle = me ? T.me : T.other;
      rr(g, bx, by, bw, bh, R); g.fill();
      if (first) {
        g.beginPath();
        if (me) { g.moveTo(bx + bw - 18, by + 8); g.quadraticCurveTo(bx + bw + 10, by - 2, bx + bw + 22, by + 4); g.quadraticCurveTo(bx + bw + 4, by + 22, bx + bw - 6, by + 40); }
        else { g.moveTo(bx + 18, by + 8); g.quadraticCurveTo(bx - 10, by - 2, bx - 22, by + 4); g.quadraticCurveTo(bx - 4, by + 22, bx + 6, by + 40); }
        g.closePath(); g.fill();
      }
      if (T.bd) { g.strokeStyle = T.bd; g.lineWidth = 2; rr(g, bx, by, bw, bh, R); g.stroke(); }
      let ty = by + BPY + FS * .95;
      g.fillStyle = T.ink; g.font = `${FS}px ${fam}`;
      L.forEach(l => { g.fillText(l, bx + BPX, ty); ty += FS * LH; });
      if (K.length) {
        ty += 14 - FS * LH + KS * LH;
        g.fillStyle = me ? T.meKo : T.ko; g.font = `${KS}px ${fam}`;
        K.forEach(l => { g.fillText(l, bx + BPX, ty); ty += KS * LH; });
      }
      // 시각 · 읽음
      if (last && m.t) {
        g.fillStyle = T.time; g.font = `${TS}px ${fam}`;
        const tw = g.measureText(m.t).width, tx = me ? bx - 12 - tw : bx + bw + 12;
        g.fillText(m.t, tx, by + bh - 6);
        if (me && opt.read) { const rw = g.measureText('읽음').width; g.fillText('읽음', bx - 12 - rw, by + bh - 6 - TS - 6); }
      }
    }
    return cv;
  }

  /* ---------- 화면 ---------- */
  let canvas = null, tm = 0, busy = false, again = false;
  const ta = $('xlText'), pv = $('xlPv'), info = $('xlInfo');
  async function redraw() {
    if (busy) { again = true; return; }
    busy = true;
    try {
      const d = parse(ta.value);
      if (!d.msgs.length) { pv.replaceChildren(); canvas = null; info.textContent = '라인 줄을 못 찾았어요 · 「LINE 쿄헤이 21:40 | 『…』」 나 「[21:00 …]」 줄을 붙여 넣어 주세요'; }
      else {
        canvas = await render(d); pv.replaceChildren(canvas);
        const n = d.msgs.filter(m => m.k !== 'sys').length;
        info.textContent = `${canvas.width}×${canvas.height} · 메시지 ${n}개`;
      }
    } catch (e) { console.error(e); info.textContent = '⚠️ 그리다가 문제가 생겼어요: ' + e.message; }
    busy = false; if (again) { again = false; redraw(); }
  }
  const soon = () => { clearTimeout(tm); tm = setTimeout(redraw, 300); };
  const saveOpt = () => store.setJson(OPT_KEY, opt);
  function syncBtns() {
    document.querySelectorAll('[data-xl]').forEach(b => { const [k, v] = b.dataset.xl.split(':'); b.classList.toggle('on', String(opt[k]) === v); });
  }
  function mount() {
    ta.value = store.get(TEXT_KEY, '');
    ta.addEventListener('input', () => { store.set(TEXT_KEY, ta.value); soon(); });
    document.querySelectorAll('[data-xl]').forEach(b => b.onclick = () => {
      const [k, v] = b.dataset.xl.split(':'); opt[k] = v === 'true' ? true : v === 'false' ? false : v;
      saveOpt(); syncBtns(); redraw();
    });
    $('xlPaste').onclick = async () => {
      try { const t = await navigator.clipboard.readText(); if (t) { ta.value = t; store.set(TEXT_KEY, t); redraw(); toast('📋 붙여 넣었어요'); } }
      catch (e) { ta.focus(); toast('글 칸에 길게 눌러 붙여 넣어 주세요'); }
    };
    $('xlWipe').onclick = () => { ta.value = ''; store.set(TEXT_KEY, ''); redraw(); };
    const blob = () => new Promise(res => canvas.toBlob(res, 'image/png'));
    const stamp = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${z(d.getMonth() + 1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}`; };
    document.querySelectorAll('[data-xlx="save"]').forEach(b => b.onclick = async () => {
      if (!canvas) return toast('그릴 라인 줄이 없어요');
      const f = new File([await blob()], `line_${stamp()}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] }) && /iPhone|iPad|Android/.test(navigator.userAgent)) { try { await navigator.share({ files: [f] }); return; } catch (e) { return; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    });
    document.querySelectorAll('[data-xlx="copy"]').forEach(b => b.onclick = async () => {
      if (!canvas) return toast('그릴 라인 줄이 없어요');
      try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob() })]); toast('📋 이미지를 복사했어요'); }
      catch (e) { toast('복사가 안 돼요 · 💾 저장을 써 주세요'); }
    });
    syncBtns(); redraw();
  }
  mount();
  return { parse, render, redraw };
})();
