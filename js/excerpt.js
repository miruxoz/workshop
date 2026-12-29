/* =========================================================
   📸 발췌 (excerpt.html) — 로그 → 트위터용 그림
   ---------------------------------------------------------
   · 글 칸이 곧 미리보기: 그림과 같은 글꼴 · 크기 · 여백으로 보여요
   · ✏ 서식(대사/지문/속마음/메모) · 📄 메모지 색 · 형광펜 · 💬 말풍선 · ♡ 구분선
   · ✂ 나누기: 그 자리부터 다음 장 (장 높이는 1장에 맞춰요 · 더 긴 장은 글씨를 줄여요)
   · 꾸미기 설정(xp.style)은 보관함(excerpt.json)에 같이 저장 → PC · 폰이 같은 그림
   ========================================================= */
const Excerpt = (() => {
  const SIZES = {
    auto:   { w: 1080, h: 0,    label: '자동' },      // 글 길이만큼 늘어나요 (기본)
    tall:   { w: 1080, h: 1440, label: '3:4' },
    square: { w: 1080, h: 1080, label: '1:1' },
    wide:   { w: 1600, h: 900,  label: '16:9' }
  };
  // 이모지는 기기 기본 이모지로 (SysEmoji = log-style.js 의 @font-face, 이모지 글자에만 적용)
  const EMOJI = '"SysEmoji"';
  (() => {
    if (document.getElementById('xsEmojiFace')) return;
    const m = (window.LOG_CSS || '').match(/@font-face\s*{[^}]*SysEmoji[^}]*}/);
    if (!m) return;
    const st = document.createElement('style'); st.id = 'xsEmojiFace'; st.textContent = m[0];
    document.head.appendChild(st);
  })();
  const FONTS = {
    mona:  { label: 'Mona12',     css: '"Mona12"' },
    thin:  { label: '얇은물마루', css: '"ThinMulmaru"' },
    umdot: { label: 'Umdot12',    css: '"Umdot12"' },
    sans:  { label: '기본 고딕 (폰 기본 글꼴)', css: '-apple-system, "Apple SD Gothic Neo", sans-serif' },
    serif: { label: '기본 명조',  css: 'serif' }
  };
  // 🔤 폰트 모음(FontLib) 의 폰트는 'lib:이름' 으로 골라요
  const OLD_KEY = { mona: 'lib:Mona12', thin: 'lib:ThinMulmaru', umdot: 'lib:Umdot12' };
  const hasLib = () => typeof FontLib !== 'undefined';
  const fontCss = k => {
    k = OLD_KEY[k] || k;
    if (k.startsWith('lib:')) return `"${k.slice(4)}"`;
    return (FONTS[k] || FONTS.mona).css;
  };
  const fontOk = k => { k = OLD_KEY[k] || k; return k.startsWith('lib:') ? (!hasLib() || !!FontLib.get(k.slice(4))) : !!FONTS[k]; };
  const fontLabel = k => { k = OLD_KEY[k] || k; return k.startsWith('lib:') ? k.slice(4) : (FONTS[k] || {}).label; };
  const fontSelectHtml = sel => hasLib()
    ? FontLib.optionsHtml(OLD_KEY[sel] || sel, [['sans', '기본 고딕 (폰 기본 글꼴)'], ['serif', '기본 명조']])
    : Object.entries(FONTS).map(([k, v]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${v.label}</option>`).join('');
  const FS = [30, 32, 34, 36, 38, 40, 42, 44, 46, 48];          // 글자 크기 고르기 (2px 간격)
  const FIT = [24, 26, 28].concat(FS);                          // 「한 장에 맞추기」는 28·26·24 까지 줄여 봐요
  // 형광펜 색 = ② 편집 형광펜과 같은 3색
  const HL = ['#fff6fe', '#fcfade', '#eaf3fb'];
  // 줄 종류별 글자 모양
  const KIND = {
    talk:    { color: '#222' },
    narr:    { color: '#8c8c8c' },
    thought: { color: '#222', scale: .9 },   // 속마음 = 대사와 같은 색 (크기만 작게)
    h:       { color: '#b0b0b0', scale: .72, center: true },   // 상태창 소제목
    kv:      { color: '#333' },                                 // 라벨 : 값
    memo:    { color: '#222', scale: .9 }                       // 📝 메모 (줄 쳐진 연한 쪽지 · 블로그 기밀문서 Memo 와 같은 모양)
  };
  // 📝 메모 쪽지 색 (배경 · 줄) — 테두리 #bbb · 그림자 #e6e6e6 는 공통 · 아주 연하게
  const MEMO_COL = {
    yellow: { bg: '#fefef4', line: '#ebe9db', label: '노랑' },
    pink:   { bg: '#fef6f9', line: '#f1e1e8', label: '핑크' },
    sky:    { bg: '#f5f9fe', line: '#dfe8f2', label: '하늘' },
    milk:   { bg: '#faf6f0', line: '#ebe2d5', label: '밀크티' }
  };
  const MEMO_BD = '#bbb', MEMO_SH = '#e6e6e6';
  // 💬 말풍선 색 (말풍선마다 따로) — 테두리·그림자는 메모지와 같아요
  const BUB_COL = {
    white:  { bg: '#ffffff', label: '흰색' },
    yellow: { bg: '#fefef4', label: '노랑' },
    pink:   { bg: '#fef6f9', label: '핑크' },
    sky:    { bg: '#f5f9fe', label: '하늘' },
    milk:   { bg: '#faf6f0', label: '밀크티' }
  };
  let MEMO = MEMO_COL.yellow;
  const K_LABEL = { talk: '💬 대사', narr: '🍃 지문', thought: '💭 속마음', memo: '📝 메모' };

  /* =========================================================
     1. 본문 발췌 모으기 (줄바꿈·형광펜·대사/지문 구분 살려서)
     ========================================================= */
  const hex = c => {
    if (!c) return '';
    const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    return m ? '#' + [m[1], m[2], m[3]].map(n => (+n).toString(16).padStart(2, '0')).join('') : c.trim().toLowerCase();
  };
  const kindOf = el => {
    const b = el.closest('.cl-talk, .cl-narr, .cl-thought-line, .cl-thought');
    if (!b) return 'narr';                       // 상태창 안 글자 등
    if (b.classList.contains('cl-talk')) return 'talk';
    if (b.classList.contains('cl-narr')) return 'narr';
    return 'thought';
  };
  const blockOf = el => el.closest('.cl-talk, .cl-narr, .cl-thought-line, li, td, p, div') || el;
  const hlOf = (el, stop) => {
    for (let e = el; e && e !== stop; e = e.parentElement) {
      if (e.classList && e.classList.contains('xp')) continue;
      const bg = e.style && e.style.backgroundColor;
      if (bg) return hex(bg);
    }
    return '';
  };

  // → [ [문단, 문단…], [문단…] ]  (발췌 덩어리별)   문단 = { k, runs:[{t, hl} | {br:1}] }
  function collect(it) {
    const d = document.createElement('div'); d.innerHTML = it.edited || '';
    const groups = new Map();      // xp번호 → { paras, lastBlock, br }
    let brs = 0;
    const w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    while (w.nextNode()) {
      const n = w.currentNode;
      if (n.nodeType === 1) { if (n.tagName === 'BR') brs++; continue; }
      const xp = n.parentElement && n.parentElement.closest('.xp');
      if (!xp || n.parentElement.closest('.hl-popup')) continue;
      const t = n.nodeValue.replace(/\s+/g, ' ');
      if (!t.trim()) continue;
      const id = xp.dataset.xp;
      if (!groups.has(id)) groups.set(id, { paras: [], lastBlock: null, br: brs });
      const g = groups.get(id);
      const block = blockOf(xp);
      if (block !== g.lastBlock) g.paras.push({ k: kindOf(xp), runs: [] });
      else if (brs > g.br) g.paras[g.paras.length - 1].runs.push({ br: 1 });
      g.paras[g.paras.length - 1].runs.push({ t, hl: hlOf(n.parentElement, block) });
      g.lastBlock = block; g.br = brs;
    }
    return [...groups.values()].map(g => g.paras.map(p => {
      // 줄 처음·끝 공백 정리
      const r = p.runs;
      for (let i = 0; i < r.length; i++) if (r[i].t != null && (i === 0 || r[i - 1].br)) { const m = r[i].t.match(/^\s+/); if (m) { r[i].t = r[i].t.slice(m[0].length); if (r[i].src) r[i].off += m[0].length; } }
      for (let i = 0; i < r.length; i++) if (r[i].t != null && (i === r.length - 1 || r[i + 1].br)) r[i].t = r[i].t.replace(/\s+$/, '');
      p.runs = r.filter(x => x.br || x.t || x.nb);
      return p;
    }).filter(p => p.runs.length));
  }

  /* =========================================================
     3. 문단 ↔ 편집기 HTML
     ========================================================= */
  const escT = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const escA = s => escT(s).replace(/"/g, '&quot;');
  // 💬 새 말풍선 (글 사이에 끼우는 칸) = 편집기 안의 작은 표 · 사진은 따로 저장 (xp.nbimg)
  const nbHtml = b => `<span class="xs-nb" contenteditable="false" data-nid="${escA(b.id)}" data-note="${escA(b.note || '')}" data-t="${escA(b.t || 'up')}" data-a="${escA(b.a || 'c')}" data-ps="${escA(b.ps || 'm')}" data-bc="${escA(b.c || 'white')}"${b.a === 'x' ? ` data-x="${+b.x || 0}"${b.pre ? ' data-pre="1"' : ''}` : ''}${b.a === 'f' && b.fx != null ? ` data-fx="${b.fx}" data-fy="${b.fy}"` : ''}${b.img ? ` data-img="${escA(b.img)}"` : ''}></span>`;
  const nbOf = el => ({ id: el.dataset.nid, note: el.dataset.note || '', t: el.dataset.t || 'up', a: el.dataset.a || 'c', ps: el.dataset.ps || 'm', c: el.dataset.bc || 'white', img: el.dataset.img || '', x: +el.dataset.x || 0, pre: el.dataset.pre === '1', fx: el.dataset.fx != null ? +el.dataset.fx : null, fy: el.dataset.fy != null ? +el.dataset.fy : null });
  const runsHtml = runs => runs.map(r => {
    if (r.br) return '<br>';
    if (r.nb) return nbHtml(r.nb);
    const t = r.hl ? `<span data-hl="${r.hl}" style="background:${r.hl}">${escT(r.t)}</span>` : escT(r.t);
    return r.bub ? `<span class="xs-bub" data-bid="${escA(r.bub.id)}" data-note="${escA(r.bub.note)}" data-bc="${escA(r.bub.c)}"${r.bub.d === 'up' ? ' data-bd="up"' : ''}${r.bub.mx || r.bub.my ? ` data-bx="${+r.bub.mx || 0}" data-by="${+r.bub.my || 0}"` : ''} title="💬 ${escA(r.bub.note)}">${t}</span>` : t;
  }).join('');
  const toHtml = paras => paras.map(p => p.k === 'sep' ? '<p data-k="sep">♡</p>' : `<p data-k="${p.k}">${runsHtml(p.runs) || '<br>'}</p>`).join('');
  const groupsHtml = groups => groups.map(toHtml).join('<p data-k="sep">♡</p>');

  function readEditor(ed) {
    const paras = [];
    let cur = null;
    const flush = () => { if (cur) { paras.push(cur); cur = null; } };
    const walkInline = (node, p) => {
      node.childNodes.forEach(c => {
        if (c.nodeType === 3) { if (c.nodeValue) {
          const b = c.parentElement.closest('.xs-bub');
          p.runs.push({ src: c, off: 0, t: c.nodeValue.replace(/[\r\n]+/g, ' '), hl: (c.parentElement.closest('[data-hl]') || {}).dataset?.hl || '',
            bub: b && b.dataset.note ? { id: b.dataset.bid, note: b.dataset.note, c: b.dataset.bc, d: b.dataset.bd === 'up' ? 'up' : '', mx: +b.dataset.bx || 0, my: +b.dataset.by || 0 } : null });
        } }
        else if (c.tagName === 'BR') p.runs.push({ br: 1 });
        else if (c.classList && c.classList.contains('xs-nb')) p.runs.push({ nb: nbOf(c) });
        else if (/^(P|DIV)$/.test(c.tagName)) { if (p.runs.length) p.runs.push({ br: 1 }); walkInline(c, p); }
        else walkInline(c, p);
      });
    };
    ed.childNodes.forEach(c => {
      if (c.nodeType === 1 && /^(P|DIV)$/.test(c.tagName)) {
        flush();
        if (c.dataset.k === 'cut') { paras.push({ k: 'cut', runs: [] }); return; }   // ✂ 여기서 다음 장
        const p = { k: c.dataset.k || 'narr', runs: [] };
        walkInline(c, p); paras.push(p);
      } else {
        if (!cur) cur = { k: 'narr', runs: [] };
        if (c.nodeType === 3) cur.runs.push({ t: c.nodeValue, hl: '' });
        else if (c.tagName === 'BR') cur.runs.push({ br: 1 });
        else walkInline(c, cur);
      }
    });
    flush();
    // 💬 말풍선만 있는 빈 줄 → 앞 문단 끝에 붙여요 (앞이 없으면 다음 문단 앞에)
    const kept = []; let orphan = [];
    paras.filter(Boolean).forEach(p => {
      while (p.runs.length && p.runs[p.runs.length - 1].br) p.runs.pop();     // 끝의 빈 줄
      const hasText = p.k === 'sep' || p.k === 'cut' || p.runs.some(r => r.t && r.t.trim());
      if (!hasText) { const nbs = p.runs.filter(r => r.nb); const prev = [...kept].reverse().find(q => q.k !== 'sep' && q.k !== 'cut'); if (prev) prev.runs.push(...nbs); else orphan.push(...nbs); return; }
      if (orphan.length && p.k !== 'sep' && p.k !== 'cut') { p.runs.unshift(...orphan); orphan = []; }
      kept.push(p);
    });
    return mergeTrans(kept);
  }

  /* 🇯🇵→🇰🇷 일본어 대사 바로 다음 줄의 (번역) 은 엔터로 나눠도 한 문단처럼 딱 붙여요 */
  const paraText = p => p.runs.map(r => r.t || '').join('');
  const isTrans = p => /^[\s　]*[(（]/.test(paraText(p));
  const isTalkish = p => p.k === 'talk' || /[「『」』]/.test(paraText(p));
  function mergeTrans(paras) {
    const out = [];
    paras.forEach(p => {
      const prev = out[out.length - 1];
      if (prev && !/^(sep|h|cut)$/.test(p.k) && !/^(sep|h|cut)$/.test(prev.k) && isTrans(p) && isTalkish(prev) && !isTrans(prev)) {
        prev.runs.push({ br: 1 }, ...p.runs);
      } else out.push(p);
    });
    return out;
  }

  /* ✨ 한 줄 → 문단 · *지문* 은 지문, `속마음` 은 속마음으로 (기호는 지워요) */
  function lineToPara(s) {
    let k = null, m;
    if ((m = s.match(/^\*+\s*([\s\S]+?)\s*\*+$/))) { k = 'narr'; s = m[1]; }
    else if ((m = s.match(/^`+\s*([\s\S]+?)\s*`+$/))) { k = 'thought'; s = m[1]; }
    s = s.replace(/\*([^*\n]+)\*/g, '$1').replace(/`([^`\n]+)`/g, '$1').replace(/^[*`]+|[*`]+$/g, '').trim();
    if (!k) k = /[「『」』]|｜/.test(s) || /^["“]/.test(s) ? 'talk' : 'narr';
    return { k, runs: [{ t: s, hl: '' }] };
  }

  /* 📋 붙여 넣은 글 → 문단 · 지문만 붙여 넣었으면 (*지문* 이든 크랙 화면에서 복사한 기울임 글이든) → 대사 서식으로 진하게
       (지문만 발췌하고 싶을 때 · 대사나 속마음이 섞여 있으면 그대로) */
  function pasteParas(text) {
    const ps = rawToParas(text);
    if (!ps.length || /class\s*=\s*["']cl-/.test(text) || !ps.every(p => p.k === 'narr')) return ps;
    return ps.map(p => ({ ...p, k: 'talk' }));
  }

  /* 📋 생 로그 → 문단  (HTML 로그든 그냥 글자든)
     · 빈 줄은 무시 · 「」 / ｜ 가 있으면 대사, 아니면 지문 · (번역) 줄은 위 대사에 붙여요 */
  function rawToParas(text) {
    text = String(text || '').replace(/\r\n?/g, '\n');
    if (/class\s*=\s*["']cl-(talk|narr|thought)/.test(text)) {
      const d = document.createElement('div'); d.innerHTML = text;
      d.querySelectorAll('style, script, .np-st, .cs-wrap, .cl-img').forEach(n => n.remove());
      const paras = [];
      d.querySelectorAll('.cl-talk, .cl-narr, .cl-thought-line, .cl-memo').forEach(b => {
        const k = b.classList.contains('cl-talk') ? 'talk' : b.classList.contains('cl-thought-line') ? 'thought' : 'narr';
        const p = { k, runs: [] };
        const walk = n => n.childNodes.forEach(c => {
          if (c.nodeType === 3) { const t = c.nodeValue.replace(/\s+/g, ' '); if (t.trim()) p.runs.push({ t, hl: '' }); }
          else if (c.tagName === 'BR') p.runs.push({ br: 1 });
          else if (!(c.classList && c.classList.contains('hl-popup'))) walk(c);
        });
        walk(b);
        if (p.runs.some(r => r.t && r.t.trim())) paras.push(p);
      });
      return mergeTrans(paras);
    }
    return mergeTrans(text.split('\n').map(s => s.trim()).filter(Boolean).map(lineToPara));
  }

  /* =========================================================
     4. 그리기
     ========================================================= */
  async function fontsReady(fam) {
    try { await Promise.all([document.fonts.load(`40px ${fam}`, '가あA'), document.fonts.load(`40px ${EMOJI}`, '😊')]); } catch (e) {}
  }
  const ATOM = /\s+|[　-ヿ㐀-鿿豈-﫿＀-￯]|[^\s　-ヿ㐀-鿿豈-﫿＀-￯]+/g;
  const NO_START = /^[、。，．,.!?！？」』）)〉》】…ー〜~]$/;

  // 문단들을 줄 단위로 배치 → { lines:[{segs, h, gapBefore}] , height }
  function layout(ctx, paras, maxW, fs, fam, align) {
    const lh = Math.round(fs * 1.75);
    const out = [];
    paras.forEach((p, pi) => {
      const gapBefore = pi === 0 ? 0 : Math.round(fs * (p.k === 'h' || p.k === 'sep' || (paras[pi - 1] && paras[pi - 1].k === 'sep') ? 1.3 : p.k === 'memo' || (paras[pi - 1] && paras[pi - 1].k === 'memo') ? 1 : .8));   // 문단 사이 여백
      if (p.k === 'sep') { out.push({ sep: true, h: Math.round(fs * 1.2), gapBefore }); return; }
      const st = KIND[p.k] || KIND.narr;
      const size = Math.round(fs * (st.scale || 1));
      const isM = p.k === 'memo', msh = isM ? Math.max(4, Math.round(fs * .2)) : 0;   // 메모 그림자 자리
      const ind = isM ? Math.round(fs * .75) : 0, mw = maxW - ind * 2 - msh, from = out.length;   // 메모는 안쪽 여백만큼 좁게
      const lhK = isM ? 2.15 / 1.75 : 1;   // 메모 = 공책 줄 간격 (블로그 쪽지처럼 넉넉하게)
      const font = `${size}px ${EMOJI}, ${fam}, sans-serif`;
      ctx.font = font;
      // 라벨:값 줄 → 라벨 부분을 흐리게
      let runs = p.runs;
      if (p.k === 'kv') {
        runs = []; let done = false;
        p.runs.forEach(r => {
          if (done || r.br || !/[:：]/.test(r.t)) { runs.push(r); return; }
          const i = r.t.search(/[:：]/);
          runs.push({ ...r, t: r.t.slice(0, i + 1), lab: true }, { ...r, t: r.t.slice(i + 1), off: (r.off || 0) + i + 1 }); done = true;
        });
      }
      let line = { segs: [], w: 0, ind, sh: msh, gapBefore, center: !!st.center, head: p.k === 'h', h: Math.round(lh * (st.scale || 1) * lhK) };
      const trim = () => { while (line.segs.length && line.segs[line.segs.length - 1].t === ' ') line.w -= line.segs.pop().w; };
      const push = () => { trim(); out.push(line); line = { segs: [], w: 0, ind, sh: msh, gapBefore: 0, center: !!st.center, head: p.k === 'h', h: Math.round(lh * (st.scale || 1) * lhK) }; };
      runs.forEach(r => {
        if (r.br) { line.last = true; push(); return; }
        if (r.nb) { const tl = line.segs.length || !out.length || out.length === from ? line : out[out.length - 1]; (tl.nbl || (tl.nbl = [])).push(r.nb); return; }   // 💬 그 줄 다음에 (줄 맨 앞이면 앞 줄)
        let at = 0;
        const anc = n => { if (r.src) line.anc = { n: r.src, o: (r.off || 0) + n }; };   // 끌어 옮길 때 편집기 자리
        (r.t.match(ATOM) || []).flatMap(a => align === 'justify' && /[\uac00-\ud7a3]/.test(a) ? [...a] : [a]).forEach(a => {   // 양쪽 맞춤 = 한글도 글자 단위 줄바꿈
          const a0 = at; at += a.length;
          const style = { color: r.lab ? '#9a9a9a' : st.color, hl: r.hl, font, bub: r.bub || null };
          const aw = ctx.measureText(a).width;
          if (/^\s+$/.test(a)) { if (line.segs.length) { line.segs.push({ t: ' ', w: ctx.measureText(' ').width, ...style }); line.w += line.segs[line.segs.length - 1].w; } return; }
          if (line.w + aw > mw && line.segs.length) {
            // 。」! 같은 글자는 줄 맨 앞에 안 오게 → 앞 글자와 같이 다음 줄로
            let carry = [];
            if (NO_START.test(a)) {
              trim();
              if (line.segs.length > 1) carry = [line.segs.pop()];
              carry.forEach(c => line.w -= c.w);
            }
            push();
            carry.forEach(c => { line.segs.push(c); line.w += c.w; });
          }
          // 한 덩어리가 한 줄보다 길면 글자 단위로 자르기
          if (aw > mw) {
            let piece = '', k = a0;
            for (const ch of a) {
              if (ctx.measureText(piece + ch).width + line.w > mw && (piece || line.segs.length)) {
                if (piece) { const pw = ctx.measureText(piece).width; line.segs.push({ t: piece, w: pw, ...style }); line.w += pw; anc(k); }
                push(); piece = '';
              }
              piece += ch; k += ch.length;
            }
            if (piece) { const pw = ctx.measureText(piece).width; line.segs.push({ t: piece, w: pw, ...style }); line.w += pw; anc(k); }
          } else { line.segs.push({ t: a, w: aw, ...style }); line.w += aw; anc(at); }
        });
      });
      trim();
      line.last = true;
      if (line.segs.length) out.push(line);
      if (p.k === 'memo' && out.length > from) {   // 📝 쪽지: 위아래 안쪽 여백
        const ls = out.slice(from); ls.forEach(l => { l.memo = true; l.th = l.h; l.pt = 0; l.pb = 0; });
        const pT = Math.round(ind * .35), pB = Math.round(ind * .8);
        ls[0].pt = pT; ls[0].h += pT; ls[0].mTop = true;
        ls[ls.length - 1].pb = pB; ls[ls.length - 1].h += pB; ls[ls.length - 1].mBot = true;
      }
    });
    // 💬 말풍선: 처음 나오는 줄 위에 자리를 벌려요 (글을 안 가리게) · 한 줄에 여러 개면 위아래로 쌓아요
    const seen = new Set(), BF = Math.round(fs * .78), bfont = `${BF}px ${EMOJI}, ${fam}, sans-serif`;
    const BPX = Math.round(fs * .7), BPY = Math.round(fs * .42), TAIL = Math.round(fs * .45), GAP = Math.round(fs * .3);
    ctx.font = bfont;
    out.forEach(l => {
      if (!l.segs) return;
      const bs = [];
      l.segs.forEach(s => { if (s.bub && !seen.has(s.bub.id)) { seen.add(s.bub.id); bs.push(s.bub); } });
      if (!bs.length) return;
      const mk = b => {   // 메모가 길면 말풍선 안에서 줄바꿈
        const lim = maxW * .82 - BPX * 2, ls = [];
        String(b.note).split('\n').forEach(par => {
          let cur = '';
          [...par].forEach(ch => { if (ctx.measureText(cur + ch).width > lim && cur) { ls.push(cur); cur = ''; } cur += ch; });
          ls.push(cur);
        });
        const w = Math.max(...ls.map(t => ctx.measureText(t).width)) + BPX * 2, h = Math.round(ls.length * BF * 1.45 + BPY * 2);
        return { ...b, ls, w, h };
      };
      const sum = a => a.reduce((s, b) => s + b.h + TAIL + GAP, 0) - GAP;
      const dn = bs.filter(b => b.d !== 'up').map(mk), up = bs.filter(b => b.d === 'up').map(mk);   // ▲ 꼬리 위 = 글 아래에 풍선
      if (dn.length) { l.bubs = dn; l.room = sum(dn) - Math.round(fs * .25); }
      if (up.length) { l.bubsB = up; l.roomB = Math.max(0, Math.round(sum(up) - (l.h / 2 - fs * .8) + fs * .35)); }
      l.h += (l.room || 0) + (l.roomB || 0);
      l.bf = { font: bfont, BF, BPX, BPY, TAIL, GAP };
    });
    // 💬 새 말풍선: 줄 끝 빈자리에 쏙 (줄 간격 그대로) · 아니면 그 줄 다음에 칸을 벌려요
    const NBF = BF, nbfont = bfont, NLH = 1.6, NTOP = TAIL + Math.round(fs * .1), NGAP = Math.round(fs * .4), PSW = { s: .26, m: .38, l: .52 };
    const mkNb = b => {
      ctx.font = nbfont;
      const lim = Math.round(maxW * .62) - BPX * 2, ls = [];
      String(b.note || '').split('\n').forEach(par => { let cur = ''; [...par].forEach(ch => { if (ctx.measureText(cur + ch).width > lim && cur) { ls.push(cur); cur = ''; } cur += ch; }); ls.push(cur); });
      while (ls.length && !ls[ls.length - 1]) ls.pop();
      const im = b.img && NBIMG[b.img];
      let iw = 0, ih = 0;
      if (im && im.naturalWidth) { iw = Math.round(maxW * (PSW[b.ps] || PSW.m)); ih = Math.min(Math.round(iw * 1.3), Math.round(iw * im.naturalHeight / im.naturalWidth)); }
      const tw = ls.reduce((m, t) => Math.max(m, ctx.measureText(t).width), 0), lh = Math.round(NBF * NLH), pad = iw ? BPY + Math.round(fs * .1) : BPY;
      let w = Math.max(tw + BPX * 2, iw + pad * 2), h = pad * 2 + ls.length * lh + ih + (iw && ls.length ? Math.round(fs * .4) : 0);
      w = Math.ceil(Math.max(w, fs * 2)); h = Math.ceil(Math.max(h, Math.round(NBF * 1.2 + BPY * 2)));
      return { ...b, ls, lh, iw, ih, pad, w, h };
    };
    out.forEach((l, i) => {
      if (!l.nbl) return;
      let room = maxW - (l.ind || 0) * 2 - (l.sh || 0) - l.w - TAIL - Math.round(fs * .35);
      const ends = [], gaps = [], frees = [], pres = [];
      l.nbl.map(mkNb).forEach(b => { if (b.a === 'f') frees.push(b); else if (b.a === 'end' && l.segs && !l.memo && b.w <= room && b.h <= l.h * 1.35) { ends.push(b); room -= b.w + Math.round(fs * .5); } else if (b.pre && b.a === 'x') pres.push(b); else gaps.push(b); });
      if (pres.length) {   // ⬆ 첫 줄 위에 (맨 위 줄보다 더 위로 올린 말풍선)
        let h = NTOP; pres.forEach((b, k) => { if (k && b.t === 'up') h += TAIL; h += b.h + (b.t === 'dn' ? TAIL : 0) + (k < pres.length - 1 ? NGAP : NTOP); });
        l.nbP = pres; l.nbPH = h; l.h += h;
      }
      if (ends.length) l.nbE = ends;
      if (frees.length) l.nbF = frees;   // 🏷 마음대로 = 스티커처럼 위에 붙여요 (줄 간격 그대로)
      if (gaps.length) {
        let h = NTOP;
        gaps.forEach((b, k) => { if (k && b.t === 'up') h += TAIL; h += b.h + (k < gaps.length - 1 ? NGAP + (b.t === 'dn' ? TAIL : 0) : NTOP); });
        l.nbG = gaps; l.nbH = h; l.h += h;
        const nx = out[i + 1]; if (nx && !nx.sep) nx.gapBefore = 0;   // 문단 사이 여백은 말풍선이 대신
      }
      l.nf = { font: nbfont, BF: NBF, BPX, TAIL, NTOP, NGAP };
    });
    const height = out.reduce((s, l) => s + l.gapBefore + l.h, 0);
    return { lines: out, height };
  }

  const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('ko', { granularity: 'grapheme' }) : null;
  const graphemes = t => segmenter ? [...segmenter.segment(t)].map(x => x.segment) : Array.from(t);

  // 💬 둥근 말풍선 + 아래 꼬리 · 메모지처럼 회색 테두리 + 오른쪽 아래 그림자
  // side = 꼬리가 나오는 변 ('b' 아래 · 't' 위 · 'l' 왼쪽 · 'r' 오른쪽) · 꼬리는 늘 변에 수직 (대각선 없음)
  function bubble(g, x, y, w, h, T, fs, bg, t, side) {
    const r = Math.round(Math.min(h * .3, fs * .55)), tw = Math.round(fs * .36), bw = Math.max(2, Math.round(fs / 18)), sh = Math.max(4, Math.round(fs * .2));
    const tx = Math.min(Math.max(T.x, x + r + tw + 4), x + w - r - tw - 4), ty = Math.min(Math.max(T.y, y + r + tw + 2), y + h - r - tw - 2);
    const path = () => {
      g.beginPath(); g.moveTo(x + r, y);
      if (side === 't') { g.lineTo(tx - tw, y); g.lineTo(tx, y - t); g.lineTo(tx + tw, y); }
      g.lineTo(x + w - r, y); g.arcTo(x + w, y, x + w, y + r, r);
      if (side === 'r') { g.lineTo(x + w, ty - tw); g.lineTo(x + w + t, ty); g.lineTo(x + w, ty + tw); }
      g.lineTo(x + w, y + h - r); g.arcTo(x + w, y + h, x + w - r, y + h, r);
      if (side === 'b') { g.lineTo(tx + tw, y + h); g.lineTo(tx, y + h + t); g.lineTo(tx - tw, y + h); }
      g.lineTo(x + r, y + h); g.arcTo(x, y + h, x, y + h - r, r);
      if (side === 'l') { g.lineTo(x, ty + tw); g.lineTo(x - t, ty); g.lineTo(x, ty - tw); }
      g.lineTo(x, y + r); g.arcTo(x, y, x + r, y, r); g.closePath();
    };
    g.save(); g.translate(sh, sh); path(); g.fillStyle = MEMO_SH; g.fill(); g.restore();   // 그림자
    path(); g.fillStyle = bg; g.fill();
    g.lineWidth = bw; g.strokeStyle = MEMO_BD; g.lineJoin = 'round'; g.stroke();
  }

  function drawLines(g, lines, x0, y0, maxW, fs, align) {
    let y = y0;
    const stick = [];   // 🏷 마음대로 말풍선은 글을 다 쓴 다음 맨 위에
    lines.forEach(l0 => {
      y += l0.gapBefore;
      const yb = y, l = (l0.room || l0.roomB || l0.nbH || l0.nbPH) ? { ...l0, h: l0.h - (l0.room || 0) - (l0.roomB || 0) - (l0.nbH || 0) - (l0.nbPH || 0) } : l0;   // 💬 말풍선 자리만큼 아래로
      y += l0.room || 0;
      const preY = y; y += l0.nbPH || 0;
      const mid = l.memo ? y + l.pt + l.th / 2 : y + l.h / 2;
      if (l.memo) {   // 📝 쪽지 (줄마다 이어 그리기) = 연한 바탕 · 회색 테두리 · 오른쪽 아래 그림자 · 글줄마다 밑줄
        const sh = l.sh || 0, bw = Math.max(2, Math.round(fs / 18)), w = maxW - sh, h = l.h + (l.mBot ? 0 : 1);
        g.fillStyle = MEMO_SH;                                             // 그림자
        g.fillRect(x0 + w, y + (l.mTop ? sh : 0), sh, h - (l.mTop ? sh : 0) + (l.mBot ? sh : 0));
        if (l.mBot) g.fillRect(x0 + sh, y + l.h, w, sh);
        g.fillStyle = MEMO.bg; g.fillRect(x0, y, w, h);                   // 바탕
        const lx = x0 + Math.round(l.ind * .9), ly = Math.round(y + l.pt + l.th) - bw;   // 공책 줄 (글줄 밑)
        g.fillStyle = MEMO.line; g.fillRect(lx, ly, w - (lx - x0) * 2, bw);
        g.fillStyle = MEMO_BD;                                             // 테두리
        g.fillRect(x0, y, bw, h); g.fillRect(x0 + w - bw, y, bw, h);
        if (l.mTop) g.fillRect(x0, y, w, bw);
        if (l.mBot) g.fillRect(x0, y + l.h - bw, w, bw);
      }
      if (l.sep) {
        g.fillStyle = '#a6a6a6';   // 구분선 색 (조금 진하게)
        g.font = `${Math.round(fs * .7)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        // 글자 하나씩 따로 가운데 맞춰 찍기 (폰에서 ♡ 폭을 잘못 재서 한쪽으로 쏠리는 것 방지)
        const cx = x0 + maxW / 2, gap = Math.round(fs * .75), len = Math.round(Math.min(maxW * .2, fs * 5));   // ─── ♡ ─── 직선
        g.fillText('♡', cx, mid);
        const lw = Math.max(1, Math.round(fs / 22)), ly = Math.round(mid - lw / 2);
        g.fillRect(cx - gap - len, ly, len, lw); g.fillRect(cx + gap, ly, len, lw);
        y += l.h; return;
      }
      // 양쪽 맞춤 = 남는 공간을 글자 사이마다 조금씩 (한·일 조판 방식, 띄어쓰기에 몰지 않음)
      const ind = l.ind || 0, extra = Math.max(0, maxW - ind * 2 - (l.sh || 0) - l.w);
      const chars = l.segs.map(s => { g.font = s.font; return graphemes(s.t).map(c => ({ c, w: g.measureText(c).width })); });
      const n = chars.reduce((a, cs) => a + cs.length, 0);
      let per = 0;
      if (align === 'justify' && !l.last && !l.center && extra > 0 && n > 1) per = extra / (n - 1);
      if (per > fs * .6) per = 0;               // 너무 벌어지면 그냥 왼쪽 정렬
      // 조각·글자별 x 위치
      let x = (l.center ? x0 + extra / 2 : x0) + ind;
      const pos = chars.map(cs => cs.map(ch => { const at = x; x += ch.w + per; return at; }));
      const segX = pos.map((ps, i) => ps.length ? ps[0] : (i ? pos[i - 1][pos[i - 1].length - 1] : x0 + ind));
      const segEnd = i => { const ps = pos[i], cs = chars[i]; return ps.length ? ps[ps.length - 1] + cs[cs.length - 1].w : segX[i]; };
      g.textAlign = 'left'; g.textBaseline = 'middle';
      // 💬 말풍선 하나 그리기 · 옮긴 만큼(mx,my = 글자 크기 단위) 더해요 · 끌어 옮기기용으로 자리를 적어 둬요
      const drawBub = (b, by, up) => {
        const idx = l.segs.map((s, i) => s.bub && s.bub.id === b.id ? i : -1).filter(i => i >= 0);
        const cx = idx.length ? (segX[idx[0]] + segEnd(idx[idx.length - 1])) / 2 : x0 + maxW / 2;
        const ox = Math.round(Math.min(Math.max(cx - b.w / 2, x0 - fs * .3), x0 + maxW + fs * .3 - b.w)), CW = g.canvas.width, CH = g.canvas.height, T = l0.bf.TAIL;
        let bx = ox + Math.round((+b.mx || 0) * fs), byy = by + Math.round((+b.my || 0) * fs);
        bx = Math.min(Math.max(bx, 4), CW - b.w - 8); byy = Math.min(Math.max(byy, 4), CH - b.h - 8);
        const P = { x: cx, y: up ? mid + fs * .55 : mid - fs * .55 };   // 꼬리가 가리킬 곳 (글자 바로 위/아래)
        let side = up ? 't' : 'b';
        if (b.mx || b.my) side = P.y > byy + b.h + T * .5 ? 'b' : P.y < byy - T * .5 ? 't' : (cx < bx + b.w / 2 ? 'l' : 'r');
        bubble(g, bx, byy, b.w, b.h, P, fs, (BUB_COL[b.c] || BUB_COL.white).bg, T, side);
        g.font = l0.bf.font; g.fillStyle = '#555'; g.textAlign = 'left'; g.textBaseline = 'middle';
        b.ls.forEach((t, i) => g.fillText(t, bx + l0.bf.BPX, byy + l0.bf.BPY + l0.bf.BF * 1.45 * (i + .5)));
        (g.canvas._bubs || (g.canvas._bubs = [])).push({ id: b.id, x: bx, y: byy, w: b.w, h: b.h, fs });
      };
      if (l0.bubs) {   // 💬 말풍선 (꼬리는 이 줄에서 그 부분 가운데를 가리켜요)
        const S = l0.bubs.reduce((a, b) => a + b.h + l0.bf.TAIL + l0.bf.GAP, 0) - l0.bf.GAP;
        let by = Math.max(yb - Math.round(fs * .35), Math.round(mid - fs * .9 - S));   // 꼬리 끝이 글자 바로 위에 오게 (줄 위 여백까지 써요)
        l0.bubs.forEach(b => { drawBub(b, by, false); by += b.h + l0.bf.TAIL + l0.bf.GAP; });
      }
      if (l0.bubsB) {   // 💬 ▲ 꼬리 위: 글 바로 아래에 풍선
        let by = Math.round(mid + fs * .8) + l0.bf.TAIL;
        l0.bubsB.forEach(b => { drawBub(b, by, true); by += b.h + l0.bf.TAIL + l0.bf.GAP; });
      }
      // 형광펜 먼저 (옆 글자와 이어지게)
      l.segs.forEach((s, i) => {
        if (!s.hl) return;
        const sz = parseInt(s.font), x2 = i < l.segs.length - 1 && l.segs[i + 1].hl ? segX[i + 1] : segEnd(i);
        g.fillStyle = s.hl; g.fillRect(Math.floor(segX[i]) - 1, Math.round(mid - sz * .62), Math.ceil(x2 - segX[i]) + 2, Math.round(sz * 1.24));
      });
      l.segs.forEach((s, i) => {
        g.font = s.font; g.fillStyle = s.color;
        if (!per) g.fillText(s.t, segX[i], mid);
        else chars[i].forEach((ch, j) => g.fillText(ch.c, pos[i][j], mid));
      });
      // 💬 새 말풍선 + 끌어 옮기기용 자리 기록
      const cv = g.canvas, lastX = l.segs.length ? segEnd(l.segs.length - 1) : x0 + (l.ind || 0), nf = l0.nf;
      if (l0.anc) (cv._rows || (cv._rows = [])).push({ top: y, bot: y + l.h, gapY: y + l.h + (l0.roomB || 0), endX: lastX, room: x0 + maxW - lastX, anc: l0.anc, fs, x0, maxW, pre: preY });
      const drawNb = (b, bx, by, side, tx, ty, a) => {
        bubble(g, bx, by, b.w, b.h, { x: tx, y: ty }, fs, (BUB_COL[b.c] || BUB_COL.white).bg, nf.TAIL, side);
        let cy = by + b.pad;
        const im = b.iw && NBIMG[b.img];
        if (im) {
          const ix = bx + Math.round((b.w - b.iw) / 2), r = Math.round(fs * .3), nw = im.naturalWidth, nh = im.naturalHeight, sh = Math.min(nh, nw * b.ih / b.iw);
          g.save(); g.beginPath(); g.moveTo(ix + r, cy); g.arcTo(ix + b.iw, cy, ix + b.iw, cy + b.ih, r); g.arcTo(ix + b.iw, cy + b.ih, ix, cy + b.ih, r); g.arcTo(ix, cy + b.ih, ix, cy, r); g.arcTo(ix, cy, ix + b.iw, cy, r); g.closePath(); g.clip();
          g.drawImage(im, 0, (nh - sh) / 2, nw, sh, ix, cy, b.iw, b.ih); g.restore();
          cy += b.ih + (b.ls.length ? Math.round(fs * .4) : 0);
        }
        g.font = nf.font; g.fillStyle = '#555'; g.textAlign = 'left'; g.textBaseline = 'middle';
        b.ls.forEach((t, i) => { const tw = g.measureText(t).width; g.fillText(t, im && b.ls.length === 1 ? bx + (b.w - tw) / 2 : bx + nf.BPX, cy + b.lh * (i + .5)); });
        (cv._nbs || (cv._nbs = [])).push({ id: b.id, x: bx, y: by, w: b.w, h: b.h, fs, a: a || '' });
      };
      if (l0.nbF) l0.nbF.forEach(b => {
        const CW = cv.width, CH = cv.height, top = y;
        let bx = b.fx != null ? x0 + b.fx * maxW : x0 + (maxW - b.w) / 2, by = b.fy != null ? top + b.fy * fs : top + l.h + nf.TAIL + fs * .15;
        bx = Math.round(Math.min(Math.max(bx, 4), CW - b.w - 8)); by = Math.round(Math.min(Math.max(by, b.t === 'up' ? nf.TAIL + 4 : 4), CH - b.h - 8 - (b.t === 'dn' ? nf.TAIL : 0)));
        stick.push(() => drawNb(b, bx, by, b.t === 'up' ? 't' : b.t === 'dn' ? 'b' : '', bx + b.w * .35, 0, 'f'));
      });
      if (l0.nbE) { let bx = Math.round(lastX + nf.TAIL + fs * .3); l0.nbE.forEach(b => { drawNb(b, bx, Math.round(mid - b.h / 2), 'l', lastX, mid); bx += b.w + Math.round(fs * .5); }); }
      if (l0.nbP) {
        let by = preY + nf.NTOP;
        l0.nbP.forEach((b, k) => {
          if (k && b.t === 'up') by += nf.TAIL;
          const bx = Math.round(x0 + (maxW - b.w) * Math.min(1, Math.max(0, +b.x || 0)));
          drawNb(b, bx, by, b.t === 'up' ? 't' : b.t === 'dn' ? 'b' : '', bx + b.w * .35, 0);
          by += b.h + nf.NGAP + (b.t === 'dn' ? nf.TAIL : 0);
        });
      }
      if (l0.nbG) {
        let by = y + l.h + (l0.roomB || 0) + nf.NTOP;
        l0.nbG.forEach((b, k) => {
          if (k && b.t === 'up') by += nf.TAIL;
          const bx = Math.round(b.a === 'l' ? x0 : b.a === 'r' ? x0 + maxW - b.w : b.a === 'x' ? x0 + (maxW - b.w) * Math.min(1, Math.max(0, +b.x || 0)) : x0 + (maxW - b.w) / 2);   // x = 줄 안에서 마음대로
          drawNb(b, bx, by, b.t === 'up' ? 't' : b.t === 'dn' ? 'b' : '', bx + b.w * (b.a === 'r' ? .65 : .35), 0);
          by += b.h + nf.NGAP + (b.t === 'dn' ? nf.TAIL : 0);
        });
      }
      y += l.h + (l0.roomB || 0) + (l0.nbH || 0);
    });
    stick.forEach(f => f());
  }

  // 여백 (참고 이미지처럼 넉넉하게 · 글자 크기와 상관없이 고정)
  function margins(size) {
    const sz = SIZES[size];
    const padX = Math.round(sz.w * (size === 'wide' ? .08 : .085));
    const padY = sz.h ? Math.round(Math.max(padX, sz.h * .12)) : Math.round(padX * 1.3);
    return { padX, padY };
  }

  // 📷 말풍선 사진 (dataURL 은 xp.nbimg 에 · 여기엔 불러온 그림)
  // 사진은 IndexedDB 에 (localStorage 는 금방 꽉 차서)
  const NBIMG = {};
  const NBDB = (() => {
    let p;
    const db = () => p || (p = new Promise((res, rej) => { const r = indexedDB.open('xp-nb', 1); r.onupgradeneeded = () => r.result.createObjectStore('img'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
    const tx = (m, f) => db().then(d => new Promise((res, rej) => { const t = d.transaction('img', m), q = f(t.objectStore('img')); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error); }));
    return { get: k => tx('readonly', s => s.get(k)), put: (k, v) => tx('readwrite', s => s.put(v, k)), del: k => tx('readwrite', s => s.delete(k)), keys: () => tx('readonly', s => s.getAllKeys()) };
  })();
  const nbImgs = () => store.json('xp.nbimg', {}) || {};   // 예전에 넣은 사진 (localStorage)
  const nbSetImg = (id, url) => { const im = new Image(); im.src = url; NBIMG[id] = im; return new Promise(res => { if (im.complete) res(); else im.onload = im.onerror = () => res(); }); };
  const loadNbImgs = paras => {
    const ids = new Set(); paras.forEach(p => (p.runs || []).forEach(r => { if (r.nb && r.nb.img) ids.add(r.nb.img); }));
    return Promise.all([...ids].map(async id => {
      if (NBIMG[id]) { if (!NBIMG[id].complete) await new Promise(res => { NBIMG[id].addEventListener('load', res); NBIMG[id].addEventListener('error', res); }); return; }
      let u = null; try { u = await NBDB.get(id); } catch (e) {}
      u = u || nbImgs()[id];
      if (u) await nbSetImg(id, u);
    }));
  };
  async function render(paras, opt) {
    await loadNbImgs(paras);
    MEMO = MEMO_COL[opt.memo] || MEMO_COL.yellow;
    const fam = fontCss(opt.font);
    await fontsReady(fam);
    const sz = SIZES[opt.size] || SIZES.auto;
    const W = sz.w;
    const { padX, padY } = margins(SIZES[opt.size] ? opt.size : 'auto');
    const maxW = W - padX * 2;
    const meas = document.createElement('canvas').getContext('2d');
    // 들어갈 때까지 글자 줄이기 (room 이 0 이면 안 줄여요)
    const fit = (ps, room, f0) => {
      let fs = f0, lay = layout(meas, ps, maxW, fs, fam, opt.align);
      if (room) for (const f of FIT.filter(f => f < f0).reverse()) {
        if (lay.height <= room) break;
        fs = f; lay = layout(meas, ps, maxW, fs, fam, opt.align);
      }
      return { fs, lay };
    };
    const blank = H => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); return [cv, g]; };

    // ✂ 나눈 자리마다 한 장씩
    const parts = [[]];
    paras.forEach(p => { if (p.k === 'cut') parts.push([]); else parts[parts.length - 1].push(p); });
    const groups = parts.map(g => { while (g.length && g[0].k === 'sep') g.shift(); while (g.length && g[g.length - 1].k === 'sep') g.pop(); return g; }).filter(g => g.length);
    if (!groups.length) return { canvases: [], fs: opt.fs };

    if (groups.length > 1) {
      // 1장 높이에 맞춰요 · 더 긴 장은 글씨를 줄여서 (그래도 길면 그 장만 길게)
      const first = fit(groups[0], sz.h && opt.fit ? sz.h - padY * 2 : 0, opt.fs);
      const H = sz.h || Math.max(Math.round(W * .45), first.lay.height + padY * 2);
      const room = H - padY * 2;
      const canvases = groups.map((g0, i) => {
        const { fs, lay } = i ? fit(g0, room, first.fs) : first;
        const Hi = Math.max(H, lay.height + padY * 2);
        const [cv, g] = blank(Hi);
        const top = sz.h ? padY + Math.max(0, (room - lay.height) / 2) : padY;   // 자동 비율: 위에 붙여요 (짧으면 아래가 비어요)
        drawLines(g, lay.lines, padX, top, maxW, fs, opt.align);
        return cv;
      });
      return { canvases, fs: first.fs, cut: true };
    }

    // 한 장 (고정 비율인데 넘치면 저절로 다음 장)
    const one = groups[0];
    const { fs, lay } = fit(one, sz.h && opt.fit ? sz.h - padY * 2 : 0, opt.fs);
    const H = sz.h || Math.max(Math.round(W * .45), lay.height + padY * 2);
    const room = H - padY * 2;
    const pages = [[]]; let used = 0;
    lay.lines.forEach((l, i) => {
      const nx = lay.lines[i + 1];
      const h = l.gapBefore + l.h + (l.head && nx ? nx.gapBefore + nx.h : 0);    // 소제목은 다음 줄과 같이
      if (sz.h && used + h > room && pages[pages.length - 1].length) { pages.push([]); used = 0; l = { ...l, gapBefore: 0 }; }
      if (l.sep && !pages[pages.length - 1].length) return;           // 쪽 맨 위 구분선은 생략
      pages[pages.length - 1].push(l); used += l.gapBefore + l.h;
    });
    const canvases = pages.map((pl, i) => {
      const [cv, g] = blank(H);
      const h = pl.reduce((s, l) => s + l.gapBefore + l.h, 0);
      drawLines(g, pl, padX, padY + Math.max(0, (room - h) / 2), maxW, fs, opt.align);
      if (pages.length > 1) {
        g.fillStyle = '#c4c4c4'; g.font = `${Math.round(fs * .6)}px ${fam}, sans-serif`; g.textAlign = 'right'; g.textBaseline = 'middle';
        g.fillText(`${i + 1} / ${pages.length}`, W - padX, H - padY / 2);
      }
      return cv;
    });
    return { canvases, fs };
  }

  /* =========================================================
     5. 📸 발췌 페이지 (excerpt.html)
     ========================================================= */
  const STYLE_KEY = 'xp.style', DRAFT_KEY = 'qx.html';
  function loadStyle() {
    let st = store.json(STYLE_KEY, null);
    if (!st) st = { font: store.get('xp.font', 'lib:Mona12'), fs: +store.get('xp.fs', 36), fit: store.get('xp.fit', '1') === '1', align: store.get('xp.align', 'left'), memo: store.get('xp.memo', 'yellow') };   // 예전 설정 이어받기 (비율은 자동부터)
    st = { size: 'auto', font: 'lib:Mona12', fs: 36, fit: true, align: 'left', memo: 'yellow', ...st };
    if (!SIZES[st.size]) st.size = 'auto';
    st.fs = +st.fs || 36;
    if (!FS.includes(st.fs)) st.fs = FS.reduce((a, f) => Math.abs(f - st.fs) < Math.abs(a - st.fs) ? f : a, FS[0]);
    st.font = OLD_KEY[st.font] || st.font;
    if (!MEMO_COL[st.memo]) st.memo = 'yellow';
    return st;
  }

  function mount() {
    const $ = id => document.getElementById(id);
    const ed = $('xeEd'), pagesEl = $('xePages'), info = $('xeInfo'), tb = $('xeTb'), body = document.body;
    let opt = loadStyle(), canvases = [], lastFs = opt.fs, files = null;
    const stamp = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${z(d.getMonth() + 1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}`; };
    // 💾 PNG 파일을 미리 만들어 둬요 (아이폰은 버튼을 누른 그 순간에 바로 공유 시트를 열어야 해서)
    const makeFiles = async cvs => {
      const s = stamp();
      const fs = await Promise.all(cvs.map((cv, n) => new Promise(res => cv.toBlob(b => res(new File([b], `excerpt_${s}${cvs.length > 1 ? '_' + (n + 1) : ''}.png`, { type: 'image/png' })), 'image/png'))));
      if (cvs === canvases) files = fs;
    };
    const saveStyle = () => store.setJson(STYLE_KEY, opt);
    const useFont = () => fontOk(opt.font) ? opt.font : 'lib:Mona12';
    const keep = () => store.set(DRAFT_KEY, ed.innerHTML);

    ed.innerHTML = store.get(DRAFT_KEY, '') || (store.get('qx.text', '') ? toHtml(rawToParas(store.get('qx.text', ''))) : '');

    /* --- 글 칸 = 그림을 줄인 모양 (글꼴 · 크기 · 여백 · 메모지 색) --- */
    const paperCss = () => {
      const size = SIZES[opt.size] ? opt.size : 'auto', sz = SIZES[size], { padX, padY } = margins(size);
      const k = (ed.clientWidth || 300) / sz.w;
      ed.style.setProperty('--e', lastFs * k + 'px');
      ed.style.setProperty('--sh', Math.max(4, Math.round(lastFs * .2)) * k + 'px');
      ed.style.setProperty('--bw', Math.max(1, Math.max(2, Math.round(lastFs / 18)) * k) + 'px');
      ed.style.padding = `${padY * k}px ${padX * k}px`;
      ed.style.minHeight = (sz.h ? sz.h : Math.round(sz.w * .45)) * k + 'px';
      ed.style.fontFamily = `${EMOJI}, ${fontCss(useFont())}, sans-serif`;
      const m = MEMO_COL[opt.memo]; ed.style.setProperty('--xm-bg', m.bg); ed.style.setProperty('--xm-ln', m.line);
      ed.dataset.align = opt.align;
      ed.querySelectorAll('p[data-k="cut"]').forEach((c, i) => { c.dataset.n = i + 2; c.contentEditable = 'false'; c.textContent = ''; });
      // 💬 말풍선 이름표는 그 말풍선의 마지막 조각 뒤에만
      const lastOf = {}; ed.querySelectorAll('.xs-bub').forEach(b => { b.removeAttribute('data-last'); lastOf[b.dataset.bid] = b; });
      Object.values(lastOf).forEach(b => b.setAttribute('data-last', ''));
    };

    /* --- 그리기 --- */
    const showPages = r => {
      const n = canvases.length, c0 = canvases[0];
      pagesEl.replaceChildren(...canvases.map((cv, i) => {
        const f = document.createElement('figure'); f.className = 'xe-pg';
        f.innerHTML = `<figcaption>${i + 1}장${n > 1 ? ` <button class="xe-pgc" data-i="${i}">📋 복사</button>` : ''}</figcaption>`;
        f.prepend(cv); return f;
      }));
      body.classList.toggle('xe-multi', n > 1);
      info.innerHTML = `${c0.width}×${c0.height} · <b>${n}장</b> <small style="opacity:.45">v1229b</small>` + (r.cut ? ' · ✂ 1장 높이에 맞췄어요' : n > 1 ? ' · 길어서 나뉘었어요' : '') +
        (r.fs !== opt.fs ? ` · 글자를 ${r.fs}px로 줄였어요` : '');
      $('xeCount').textContent = `${SIZES[opt.size].label} · ${n}장`;
    };
    let busy = false, again = false, bubDrag = null;
    // 🔍 문제 찾기용: 크기 글씨(1080×…)를 톡 = 편집기 속 모양 + 말풍선 개수를 복사해요 (채팅에 붙여 보내기용)
    info.addEventListener('click', () => {
      let rd = null; try { rd = readEditor(ed); } catch (e) { rd = 'ERR ' + e.message; }
      const nbIn = ed.querySelectorAll('.xs-nb').length, nbRead = Array.isArray(rd) ? rd.reduce((n, q) => n + q.runs.filter(r => r.nb).length, 0) : rd, nbDrawn = canvases.reduce((n, c) => n + ((c._nbs || []).length), 0);
      const t = `[발췌 진단] ${navigator.userAgent}\n말풍선: 편집기 ${nbIn} · 읽음 ${nbRead} · 그림 ${nbDrawn}\n꾸미기: ${JSON.stringify({ ...opt, font: useFont() })}\n${ed.innerHTML.slice(0, 3000)}`;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('🔍 진단 내용을 복사했어요 · 채팅에 붙여 넣어 주세요'), () => toast('복사가 안 됐어요'));
    });
    const redraw = async () => {
      if (busy) { again = true; return; }
      busy = true;
      try {
        const paras = readEditor(ed);
        if (!paras.some(p => p.k !== 'cut' && p.k !== 'sep')) {
          canvases = []; pagesEl.replaceChildren(); body.classList.remove('xe-multi');
          info.textContent = '글을 붙여 넣거나 바로 써 주세요 ✏'; $('xeCount').textContent = SIZES[opt.size].label;
        } else {
          const r = await render(paras, { ...opt, font: useFont() });
          canvases = r.canvases;
          files = null; if (!bubDrag) makeFiles(canvases);
          if (r.fs !== lastFs) { lastFs = r.fs; paperCss(); }
          showPages(r);
        }
      } catch (e) { console.error(e); info.textContent = '⚠️ 그리다가 문제가 생겼어요: ' + e.message; }
      busy = false;
      if (again) { again = false; redraw(); }
    };
    let tm;
    const soon = () => { clearTimeout(tm); tm = setTimeout(redraw, 350); };
    /* ↶ 되돌리기 · ↷ 다시 하기 (글 칸 모양을 통째로 기억해요 · 최대 80번) */
    const hist = [ed.innerHTML]; let hi = 0, htm = null;
    const histBtns = () => { tb.querySelectorAll('[data-act="undo"]').forEach(b => b.disabled = hi <= 0); tb.querySelectorAll('[data-act="redo"]').forEach(b => b.disabled = hi >= hist.length - 1); };
    const snap = () => { clearTimeout(htm); htm = null; const h = ed.innerHTML; if (h === hist[hi]) return; hist.splice(hi + 1); hist.push(h); if (hist.length > 80) hist.shift(); hi = hist.length - 1; histBtns(); };
    const histGo = d => {
      if (htm) snap();
      const n = hi + d; if (n < 0 || n >= hist.length) return toast(d < 0 ? '더 되돌릴 게 없어요' : '다시 할 게 없어요');
      hi = n; ed.innerHTML = hist[hi]; keep(); paperCss(); redraw(); histBtns();
      toast(d < 0 ? '↶ 되돌렸어요' : '↷ 다시 했어요');
    };
    const changed = () => { keep(); paperCss(); redraw(); snap(); };
    histBtns();

    /* --- 편집기 --- */
    try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) {}
    const selIn = () => {
      const s = window.getSelection();
      if (!s.rangeCount) return null;
      const r = s.getRangeAt(0);
      return ed.contains(r.commonAncestorContainer) ? r : null;
    };
    const caretAt = (node, off = 0) => { const r = document.createRange(); r.setStart(node, off); r.collapse(true); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); };
    /* 🧹 정리 — 브라우저가 몰래 붙인 글자색을 걷어내고, 줄마다 <p data-k> 로 감싸요 */
    const tidy = () => {
      const s = window.getSelection(), r = selIn();
      const kp = r && [r.startContainer, r.startOffset, r.endContainer, r.endOffset];
      ed.querySelectorAll('span, font, b, strong, i, em').forEach(n => {
        if (n.dataset && n.dataset.hl) { n.setAttribute('style', 'background:' + n.dataset.hl); return; }
        if (n.classList.contains('xs-bub') || n.classList.contains('xs-nb')) return;
        n.replaceWith(...n.childNodes);
      });
      ed.querySelectorAll('[style]:not([data-hl])').forEach(n => n.removeAttribute('style'));
      let loose = null;
      [...ed.childNodes].forEach(c => {
        if (c.nodeType === 1 && /^(P|DIV)$/.test(c.tagName)) {
          loose = null;
          if (c.tagName === 'DIV') { const p = document.createElement('p'); p.dataset.k = c.dataset.k || 'talk'; c.before(p); p.append(...c.childNodes); c.remove(); }
          else if (!c.dataset.k) c.dataset.k = 'talk';
          return;
        }
        if (c.nodeType === 3 && !c.nodeValue.trim() && !loose) { c.remove(); return; }
        if (!loose) { loose = document.createElement('p'); loose.dataset.k = 'talk'; c.before(loose); }
        loose.appendChild(c);
      });
      if (kp) try { s.setBaseAndExtent(...kp); } catch (e) {}
    };
    const curPara = () => { const r = selIn(); if (!r) return null; let n = r.startContainer; while (n && n.parentNode !== ed) n = n.parentNode; return n && n.nodeType === 1 ? n : null; };
    const loose = () => [...ed.childNodes].some(c => (c.nodeType === 3 && c.nodeValue.trim()) || (c.nodeType === 1 && (c.tagName !== 'P' || !c.dataset.k)));

    ed.addEventListener('input', () => { if (loose()) tidy(); keep(); soon(); clearTimeout(htm); htm = setTimeout(snap, 700); });   // 글자 치는 건 잠깐 멈췄을 때 한 번에
    ed.addEventListener('paste', e => {          // 붙여넣기는 글자만 · 여러 줄이면 대사/지문 나눠서
      e.preventDefault();
      const t = (e.clipboardData || window.clipboardData).getData('text/plain');
      const lines = t.replace(/\r\n?/g, '\n').split('\n').map(s => s.trim()).filter(Boolean);
      if (lines.length <= 1 && !/class\s*=\s*["']cl-/.test(t)) {   // 한 줄 → 지금 줄에 글자만
        const p0 = curPara(), wasEmpty = !p0 || !p0.textContent.trim();
        const s1 = (lines[0] || '').replace(/\*([^*]+)\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/^[*`]+|[*`]+$/g, '').trim();
        document.execCommand('insertText', false, s1);
        tidy();
        const p1 = curPara();
        if (p1 && wasEmpty && p1.dataset.k !== 'sep') { const k = lineToPara(lines[0] || '').k; p1.dataset.k = k === 'narr' ? 'talk' : k; }
      } else {
        tidy();
        const box = document.createElement('div'); box.innerHTML = toHtml(pasteParas(t));
        const nodes = [...box.childNodes], p0 = curPara();
        if (!ed.textContent.trim() && !ed.querySelector('p[data-k="cut"]')) ed.replaceChildren(...nodes);
        else if (p0 && !p0.textContent.trim() && p0.dataset.k !== 'cut') p0.replaceWith(...nodes);
        else if (p0) p0.after(...nodes);
        else ed.append(...nodes);
        const last = nodes[nodes.length - 1];
        if (last) { const r = document.createRange(); r.selectNodeContents(last); r.collapse(false); const sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(r); }
      }
      changed();
    });
    ed.addEventListener('keydown', e => { if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); document.execCommand('insertLineBreak'); } });
    addEventListener('keydown', e => {   // Ctrl+Z / Ctrl+Shift+Z · Ctrl+Y (글 칸이나 그림을 보고 있을 때)
      if (!(e.ctrlKey || e.metaKey) || e.altKey || document.querySelector('.md-overlay')) return;
      const k = e.key.toLowerCase(); if (k !== 'z' && k !== 'y') return;
      const a = document.activeElement; if (a && a !== ed && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
      e.preventDefault(); histGo(k === 'y' || e.shiftKey ? 1 : -1);
    });
    /* 📝 메모 안에서 Enter = 줄바꿈 · 빈 줄에서 한 번 더 = 메모 밖으로 */
    let memoBr = null;
    const caretMemo = () => {
      const s = window.getSelection(); if (!s.rangeCount || !s.isCollapsed) return null;
      const n = s.anchorNode, el = n && (n.nodeType === 1 ? n : n.parentNode);
      const m = el && el.closest && el.closest('p[data-k="memo"]');
      return m && ed.contains(m) ? { m, r: s.getRangeAt(0) } : null;
    };
    const atEnd = (m, r) => { const t = document.createRange(); t.setStart(r.endContainer, r.endOffset); t.setEnd(m, m.childNodes.length); return !t.toString().trim(); };
    ed.addEventListener('beforeinput', e => {
      if (e.inputType !== 'insertParagraph') return;
      const c = caretMemo(); if (!c) return;
      e.preventDefault();
      if (memoBr === c.m && atEnd(c.m, c.r)) {
        while (c.m.lastChild && (c.m.lastChild.nodeName === 'BR' || (c.m.lastChild.nodeType === 3 && !c.m.lastChild.nodeValue.trim()))) c.m.lastChild.remove();
        const np = document.createElement('p'); np.dataset.k = 'talk'; np.appendChild(document.createElement('br'));
        c.m.after(np); memoBr = null; caretAt(np);
      } else {
        document.execCommand('insertLineBreak');
        memoBr = atEnd(c.m, window.getSelection().getRangeAt(0)) ? c.m : null;
      }
      ed.dispatchEvent(new Event('input', { bubbles: true }));
    });
    ed.addEventListener('input', e => { if (e.inputType && e.inputType !== 'insertLineBreak') memoBr = null; });

    const textNodesIn = r => {
      const root = r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentNode;
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => r.intersectsNode(n) && n.nodeValue ? 1 : 2 });
      const out = []; while (w.nextNode()) out.push(w.currentNode); return out;
    };
    // 🖍 형광펜
    const paint = color => {
      const r = selIn();
      if (!r || r.collapsed) return toast('칠할 곳을 먼저 드래그해 주세요');
      const bids = new Set();   // 🧽 지우개: 걸친 말풍선도 같이 지워요
      textNodesIn(r).forEach(n => {
        if (!color) { const bb = n.parentElement && n.parentElement.closest('.xs-bub'); if (bb) bids.add(bb.dataset.bid); }
        let s = 0, e = n.nodeValue.length;
        if (n === r.startContainer) s = r.startOffset;
        if (n === r.endContainer) e = r.endOffset;
        if (s >= e) return;
        let t = n;
        if (e < t.nodeValue.length) t.splitText(e);
        if (s > 0) t = t.splitText(s);
        const old = t.parentElement.closest('[data-hl]');
        if (old && old.textContent === t.nodeValue) {
          if (color) { old.dataset.hl = color; old.style.background = color; } else old.replaceWith(...old.childNodes);
          return;
        }
        if (!color && !old) return;
        if (old) {
          const before = old.cloneNode(false), after = old.cloneNode(false);
          let hit = false;
          [...old.childNodes].forEach(c => { if (c === t) hit = true; else (hit ? after : before).appendChild(c); });
          if (before.childNodes.length) old.before(before);
          if (after.childNodes.length) old.after(after);
          old.replaceWith(t);
        }
        if (color) { const sp = document.createElement('span'); sp.dataset.hl = color; sp.style.background = color; t.before(sp); sp.appendChild(t); }
      });
      bids.forEach(id => ed.querySelectorAll(`.xs-bub[data-bid="${id}"]`).forEach(sp => sp.replaceWith(...sp.childNodes)));
      if (bids.size) ed.normalize();
      window.getSelection().removeAllRanges();
      changed();
    };
    // 💬 말풍선
    const bubAsk = (cur = {}) => Modal.open({
      title: '💬 말풍선 메모',
      html: `<label class="md-field"><span>메모</span><textarea class="tx" name="note" rows="2" placeholder="말풍선에 쓸 메모">${escT(cur.note || '')}</textarea></label>
        <div class="xs-bubc">${Object.entries(BUB_COL).map(([k, v]) => `<label class="xs-chip"><input type="radio" name="bc" value="${k}" ${k === (cur.c || store.get('xp.bubC', 'white')) ? 'checked' : ''}><span><i style="background:${v.bg}"></i>${v.label}</span></label>`).join('')}</div>
        <div class="xs-bubc"><span style="color:#999;margin-right:4px">꼬리</span>${[['dn', '▼ 아래 (글 위에 풍선)'], ['up', '▲ 위 (글 아래에 풍선)']].map(([k, t]) => `<label class="xs-chip"><input type="radio" name="bd" value="${k}" ${k === (cur.d || store.get('xp.bubD', 'dn')) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>`,
      buttons: [...(cur.note ? [{ label: '🗑 지우기', value: 'del', cls: 'white' }] : []), { label: '취소', value: null, cls: 'white' }, { label: '저장 ♡', value: 'form', cls: 'pink', primary: true }],
      focus: 'textarea'
    });
    /* 💬 새 말풍선 = 글 사이에 끼우는 칸 (사진도) */
    const NB_SEL = (cur, k, opts, def) => `<div class="xs-bubc xs-nbr"><span class="xs-nbk">${k}</span>${opts.map(([v, t]) => `<label class="xs-chip"><input type="radio" name="${cur}" value="${v}" ${v === def ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
    const shrink = f => new Promise((res, rej) => {
      const im = new Image(); im.onerror = rej;
      im.onload = () => { const k = Math.min(1, 720 / im.naturalWidth), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(im.src); res(c.toDataURL('image/jpeg', .86)); };
      im.src = URL.createObjectURL(f);
    });
    const nbAsk = (cur = {}) => {
      const src = cur.img && NBIMG[cur.img] ? NBIMG[cur.img].src : '';
      const pr = Modal.open({
        title: '💬 말풍선',
        html: `<label class="md-field"><span>말풍선</span><textarea class="tx" name="note" rows="2" placeholder="말풍선에 쓸 말 (사진만 넣어도 돼요)">${escT(cur.note || '')}</textarea></label>
          <div class="xs-bubc xs-nbr"><span class="xs-nbk">사진</span><img class="xs-nbth" alt=""${src ? ` src="${src}"` : ' hidden'}><label class="xs-nbp">📷 사진 넣기<input type="file" accept="image/*" style="display:none"></label><button type="button" class="xs-nbx"${src ? '' : ' hidden'}>빼기</button><input type="hidden" name="img" value="${escA(cur.img || '')}"></div>` +
          NB_SEL('ps', '사진 크기', [['s', '작게'], ['m', '보통'], ['l', '크게']], cur.ps || store.get('xp.nbPs', 'm')) +
          NB_SEL('t', '꼬리', [['up', '▲ 위'], ['dn', '▼ 아래'], ['none', '없음']], cur.t || store.get('xp.nbT', 'up')) +
          NB_SEL('a', '자리', [['f', '🏷 마음대로'], ['x', '줄 사이'], ['end', '줄 끝 옆']], ({ l: 'x', c: 'x', r: 'x' })[cur.a] || cur.a || ({ l: 'x', c: 'x', r: 'x' })[store.get('xp.nbA', 'f')] || store.get('xp.nbA', 'f')) +
          NB_SEL('bc', '색', Object.entries(BUB_COL).map(([k, v]) => [k, `<i style="background:${v.bg}"></i>${v.label}`]), cur.c || store.get('xp.bubC', 'white')),
        buttons: [...(cur.id ? [{ label: '🗑 지우기', value: 'del', cls: 'white' }] : []), { label: '취소', value: null, cls: 'white' }, { label: '저장 ♡', value: 'form', cls: 'pink', primary: true }],
        focus: 'textarea'
      });
      const box = [...document.querySelectorAll('.md-overlay')].pop();
      if (box) {
        const fi = box.querySelector('input[type=file]'), th = box.querySelector('.xs-nbth'), hid = box.querySelector('input[name=img]'), x = box.querySelector('.xs-nbx');
        x.onclick = () => { hid.value = ''; th.hidden = true; x.hidden = true; };
        fi.onchange = async () => { const f = fi.files[0]; if (!f) return; try { const u = await shrink(f); hid.value = u; th.src = u; th.hidden = false; x.hidden = false; } catch (e) { toast('사진을 못 읽었어요'); } fi.value = ''; };
      }
      return pr;
    };
    const nbApply = (el, v) => {
      el.dataset.note = (v.note || '').trim(); el.dataset.t = v.t || 'up'; const was = el.dataset.a; el.dataset.a = v.a || 'f';
      if (el.dataset.a === 'x' && was !== 'x') el.dataset.x = ({ l: 0, r: 1 })[was] ?? .5;   // 옛 왼·가운데·오른쪽 → 줄 사이
      if (el.dataset.a !== 'x') { delete el.dataset.x; delete el.dataset.pre; }
      if (el.dataset.a !== 'f') { delete el.dataset.fx; delete el.dataset.fy; } el.dataset.ps = v.ps || 'm'; el.dataset.bc = v.bc || 'white';
      store.set('xp.nbT', el.dataset.t); store.set('xp.nbPs', el.dataset.ps); store.set('xp.bubC', el.dataset.bc); store.set('xp.nbA', el.dataset.a);
      if (v.img && v.img.startsWith('data:')) {
        const id = 'i' + Date.now().toString(36);
        el.dataset.img = id; nbSetImg(id, v.img).then(() => soon());
        NBDB.put(id, v.img).then(() => setTimeout(nbPrune, 3000)).catch(() => toast('⚠️ 사진을 저장하지 못했어요 (이번에만 보여요)'));
      } else if (!v.img) delete el.dataset.img;
      el.title = '💬 ' + el.dataset.note;
    };
    const nbPrune = () => NBDB.keys().then(ks => { const used = new Set([...ed.querySelectorAll('.xs-nb[data-img]')].map(n => n.dataset.img)); ks.forEach(k => { if (!used.has(k)) NBDB.del(k); }); }).catch(() => {});   // 안 쓰는 사진 정리
    const nbEdit = async el => {
      const v = await nbAsk(nbOf(el));
      if (v === 'del') el.remove();
      else if (v && typeof v === 'object') { if (!v.note.trim() && !v.img) el.remove(); else nbApply(el, v); }
      else return;
      changed();
    };
    ed.addEventListener('click', e => { const c = e.target.closest && e.target.closest('.xs-nb'); if (c) { e.preventDefault(); nbEdit(c); } });
    const bubble = async () => {
      const r0 = selIn();
      const host0 = r0 && r0.collapsed && (r0.startContainer.nodeType === 1 ? r0.startContainer : r0.startContainer.parentElement).closest('.xs-bub');
      if (!host0) {   // 새 말풍선: 커서(또는 고른 글 끝) 자리에
        const kr = r0 ? r0.cloneRange() : null;
        const v = await nbAsk();
        if (!v || typeof v !== 'object' || (!v.note.trim() && !v.img)) return;
        const el = document.createElement('span'); el.className = 'xs-nb'; el.contentEditable = 'false'; el.dataset.nid = 'n' + Date.now().toString(36);
        nbApply(el, v);
        if (kr) { kr.collapse(false); kr.insertNode(el); }
        else { const lp = [...ed.querySelectorAll('p')].filter(p => p.dataset.k !== 'cut' && p.dataset.k !== 'sep').pop(); (lp || ed).appendChild(el); }
        window.getSelection().removeAllRanges();
        changed(); toast('💬 말풍선을 넣었어요 · 그림에서 끌어 옮겨요'); return;
      }
      return bubbleOld();
    };
    const bubbleOld = async () => {
      const r = selIn();
      if (!r) return toast('말풍선 달 글을 먼저 드래그해 주세요');
      const host = (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement).closest('.xs-bub');
      if (r.collapsed) {   // 커서만 → 이미 단 말풍선 고치기
        if (!host) return toast('말풍선 달 글을 먼저 드래그해 주세요');
        const all = [...ed.querySelectorAll(`.xs-bub[data-bid="${host.dataset.bid}"]`)];
        const v = await bubAsk({ note: host.dataset.note, c: host.dataset.bc, d: host.dataset.bd === 'up' ? 'up' : 'dn' });
        if (v === 'del') all.forEach(sp => sp.replaceWith(...sp.childNodes));
        else if (v && v.note.trim()) all.forEach(sp => { sp.dataset.note = v.note.trim(); sp.dataset.bc = v.bc; if (v.bd === 'up') sp.dataset.bd = 'up'; else delete sp.dataset.bd; sp.title = '💬 ' + v.note.trim(); store.set('xp.bubC', v.bc); store.set('xp.bubD', v.bd || 'dn'); });
        else return;
        ed.normalize(); changed(); return;
      }
      const kr = r.cloneRange(), nodes = textNodesIn(kr);
      const v = await bubAsk();
      if (!v || v === 'del' || !v.note.trim()) return;
      store.set('xp.bubC', v.bc); store.set('xp.bubD', v.bd || 'dn');
      const bid = 'b' + Date.now().toString(36);
      nodes.forEach(n => {
        let s0 = 0, e0 = n.nodeValue.length;
        if (n === kr.startContainer) s0 = kr.startOffset;
        if (n === kr.endContainer) e0 = kr.endOffset;
        if (s0 >= e0) return;
        let t = n;
        if (e0 < t.nodeValue.length) t.splitText(e0);
        if (s0 > 0) t = t.splitText(s0);
        if (t.parentElement.closest('.xs-bub')) return;
        const sp = document.createElement('span'); sp.className = 'xs-bub';
        Object.assign(sp.dataset, { bid, note: v.note.trim(), bc: v.bc }); if (v.bd === 'up') sp.dataset.bd = 'up'; sp.title = '💬 ' + v.note.trim();
        t.before(sp); sp.appendChild(t);
      });
      window.getSelection().removeAllRanges();
      changed();
    };
    // ✏ 서식 (커서·선택이 걸친 줄)
    const parasInSel = () => { const r = selIn(); if (!r) return []; return [...ed.children].filter(p => r.intersectsNode(p) && p.dataset.k !== 'cut'); };
    const setKind = k => {
      if (selIn()) tidy();
      const ps = parasInSel();
      if (!ps.length && k === 'memo') {   // 커서 없이 📝 메모 → 맨 끝에 새 메모
        const m = document.createElement('p'); m.dataset.k = 'memo'; m.textContent = '메모'; ed.appendChild(m);
        const r = document.createRange(); r.selectNodeContents(m); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        return changed();
      }
      if (!ps.length) return toast('바꿀 줄에 커서를 두고 눌러 주세요');
      ps.forEach(p => { if (p.dataset.k !== 'sep') p.dataset.k = k; });
      changed();
    };
    // 📝 새 메모지 (커서 있는 줄 다음 · 없으면 맨 끝) → 「메모」 글자가 골라진 채로
    const addMemo = () => {
      if (selIn()) tidy();
      const p0 = selIn() ? curPara() : null;
      const m = document.createElement('p'); m.dataset.k = 'memo'; m.textContent = '메모';
      if (p0) p0.after(m); else ed.appendChild(m);
      const r = document.createRange(); r.selectNodeContents(m); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      changed(); toast('📝 메모지를 만들었어요 · 바로 써요');
    };
    const addSep = () => {
      const ps = parasInSel();
      const sep = document.createElement('p'); sep.dataset.k = 'sep'; sep.textContent = '♡';
      if (ps.length) ps[ps.length - 1].after(sep); else ed.appendChild(sep);
      changed();
    };
    // ✂ 나누기 — 커서 자리부터 다음 장
    const newCut = () => { const c = document.createElement('p'); c.dataset.k = 'cut'; c.contentEditable = 'false'; return c; };
    const addCut = () => {
      if (selIn()) tidy();
      const r = selIn(), p = r ? curPara() : null;
      if (!p) { if (!ed.textContent.trim()) return toast('글을 먼저 써 주세요'); ed.appendChild(newCut()); return changed(); }
      if (p.dataset.k === 'cut') return;
      const head = document.createRange(); head.setStart(p, 0); head.setEnd(r.startContainer, r.startOffset);
      const tail = document.createRange(); tail.setStart(r.startContainer, r.startOffset); tail.setEnd(p, p.childNodes.length);
      const cut = newCut();
      if (!head.toString().trim()) p.before(cut);
      else if (!tail.toString().trim()) p.after(cut);
      else {
        const np = document.createElement('p'); np.dataset.k = p.dataset.k || 'talk';
        np.appendChild(tail.extractContents());
        while (np.firstChild && np.firstChild.nodeName === 'BR') np.firstChild.remove();
        p.after(cut, np); caretAt(np);
      }
      changed(); toast('✂ 여기서 다음 장이에요');
    };
    const cutEvery = () => {
      ed.querySelectorAll('p[data-k="cut"]').forEach(c => c.remove());
      const ps = [...ed.children].filter(p => p.dataset.k !== 'sep' && p.textContent.trim());
      if (ps.length < 2) return toast('나눌 문단이 하나뿐이에요');
      ps.slice(1).forEach(p => p.before(newCut()));
      changed(); toast(`✂ ${ps.length}장으로 나눴어요`);
    };
    const cutNone = () => {
      const cs = ed.querySelectorAll('p[data-k="cut"]');
      if (!cs.length) return toast('나눈 곳이 없어요');
      cs.forEach(c => c.remove()); changed(); toast('↺ 한 장으로 합쳤어요');
    };
    ed.addEventListener('click', e => {   // ✂ 점선을 누르면 합치기
      const c = e.target.closest && e.target.closest('p[data-k="cut"]');
      if (c && ed.contains(c)) { c.remove(); changed(); toast('↺ 합쳤어요'); }
    });

    /* --- 도구 (두 줄) --- */
    tb.addEventListener('mousedown', e => { if (!e.target.closest('select, input')) e.preventDefault(); });   // 글 칸 커서가 안 풀리게
    tb.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const fold = b.closest('.xe-fold');
      if (b.classList.contains('xe-head')) {
        const open = !fold.classList.contains('open');
        tb.querySelectorAll('.xe-fold').forEach(f => f.classList.remove('open'));
        if (open) fold.classList.add('open');
        return;
      }
      if (b.dataset.k) return setKind(b.dataset.k);
      if (b.dataset.memo) { opt.memo = b.dataset.memo; saveStyle(); applyUI(); return addMemo(); }   // 색을 누르면 그 색 메모지가 바로 생겨요
      if (b.dataset.hl != null) return paint(b.dataset.hl);
      ({ sep: addSep, cut: addCut, bub: bubble, undo: () => histGo(-1), redo: () => histGo(1), done: () => ed.blur() })[b.dataset.act]?.();
    });

    /* --- 📱 폰: 글 칸 안에서만 스크롤 → 도구는 글 칸 바로 위에 그대로 (보이는 화면 높이에 맞춰요) --- */
    const phone = matchMedia('(max-width: 1099px)');
    const fitEd = () => {
      const vv = window.visualViewport, h = vv ? vv.height : innerHeight;
      body.style.setProperty('--edh', Math.max(160, Math.round(h - tb.offsetHeight - (body.classList.contains('xe-typing') ? 84 : 150))) + 'px');
    };
    // 글 쓰기 시작하면 도구가 화면 맨 위에 오게 (키보드가 올라온 뒤)
    const toTop = () => { if (!phone.matches) return; const vv = window.visualViewport; window.scrollBy(0, tb.getBoundingClientRect().top - (vv ? vv.offsetTop : 0) - 64); };   // 위 제목줄(58px) 바로 밑
    if (window.visualViewport) visualViewport.addEventListener('resize', fitEd);
    // 글 쓰는 동안: 도구가 보이는 화면 위쪽에 계속 붙어 있게
    //   (아이폰은 키보드가 뜨면 화면 전체가 밀려서, 보이는 화면 위치를 매 순간 따라가요)
    const pwrap = ed.parentElement, ph = document.createElement('div'); ph.className = 'xe-tb-ph'; tb.before(ph);
    let raf = 0;
    const unfloat = () => { if (tb.classList.contains('xe-float')) { tb.classList.remove('xe-float'); tb.style.top = ''; ph.style.height = '0px'; } };
    const follow = () => {
      if (!body.classList.contains('xe-typing') || !phone.matches) { unfloat(); raf = 0; return; }
      const vv = window.visualViewport, want = Math.max((vv ? vv.offsetTop : 0) + 8, 62);   // 위 제목줄(58px)이 보이면 그 밑
      const natural = ph.getBoundingClientRect().top, th = tb.offsetHeight;
      if (natural < want && pwrap.getBoundingClientRect().bottom > want + th + 40) {
        if (!tb.classList.contains('xe-float')) { ph.style.height = th + 8 + 'px'; tb.classList.add('xe-float'); }
        tb.style.top = want + 'px';
      } else unfloat();
      raf = requestAnimationFrame(follow);
    };
    ed.addEventListener('focus', () => { body.classList.add('xe-typing'); fitEd(); if (!raf) raf = requestAnimationFrame(follow); setTimeout(() => { fitEd(); toTop(); }, 350); });
    ed.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== ed) { body.classList.remove('xe-typing'); fitEd(); } }, 120));
    fitEd();

    /* --- 📋 붙여넣기 · 🧹 비우기 --- */
    $('xePaste').onclick = async () => {
      try {
        const t = await navigator.clipboard.readText();
        if (!t.trim()) return toast('복사된 글이 없어요');
        const add = toHtml(pasteParas(t));
        if (!ed.textContent.trim() && !ed.querySelector('p[data-k="cut"]')) ed.innerHTML = add; else ed.insertAdjacentHTML('beforeend', add);
        changed(); toast('📋 붙여 넣었어요');
      } catch (e) { ed.focus(); toast('이 브라우저에선 버튼이 안 돼요 · 글 칸을 길게 눌러 붙여넣기 해 주세요'); }
    };
    $('xeWipe').onclick = async () => {
      if (!ed.textContent.trim() && !ed.children.length) return;
      if (!await Modal.confirm('글을 전부 지울까요?', { ok: '비우기' })) return;
      ed.innerHTML = ''; changed();
    };

    /* --- 🎨 꾸미기 --- */
    const deco = $('xeDeco');
    const fontSel = $('xeFont');
    const fillFonts = () => {
      const extra = [['sans', '기본 고딕 (폰 기본 글꼴)'], ['serif', '기본 명조']];
      if (!fontOk(opt.font)) extra.unshift([opt.font, '🔒 ' + fontLabel(opt.font) + ' (불러오는 중…)']);
      fontSel.innerHTML = hasLib() ? FontLib.optionsHtml(opt.font, extra) : Object.entries(FONTS).map(([k, v]) => `<option value="${k}" ${k === opt.font ? 'selected' : ''}>${v.label}</option>`).join('');
      fontSel.value = opt.font;
      $('xeFontWarn').hidden = fontOk(opt.font);
      $('xeFontWarn').innerHTML = `🔒 「${esc(fontLabel(opt.font) || '')}」 글꼴을 아직 못 불러와서 Mona12로 보여요<br><small>내 폰트는 이 기기에 보관함 토큰이 있어야 불러와져요</small>`;
    };
    $('xeFs').innerHTML = FS.map(f => `<option value="${f}">${f}px</option>`).join('');
    function applyUI() {
      deco.querySelectorAll('[data-size]').forEach(b => b.classList.toggle('on', b.dataset.size === opt.size));
      deco.querySelectorAll('[data-align]').forEach(b => b.classList.toggle('on', b.dataset.align === opt.align));
      tb.querySelectorAll('[data-memo]').forEach(b => b.classList.toggle('on', b.dataset.memo === opt.memo));
      $('xeFs').value = opt.fs; $('xeFit').checked = opt.fit;
      $('xeFitL').hidden = opt.size === 'auto';
      fillFonts();
    }
    deco.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.size) { opt.size = b.dataset.size; lastFs = opt.fs; }
      else if (b.dataset.align) opt.align = b.dataset.align;
      else if (b.id === 'xeCutAll') return cutEvery();
      else if (b.id === 'xeCutNone') return cutNone();
      else if (b.id === 'xeDecoX') return body.classList.remove('xe-sheet');
      else return;
      saveStyle(); applyUI(); paperCss(); redraw();
    });
    fontSel.onchange = () => { opt.font = fontSel.value; saveStyle(); applyUI(); paperCss(); redraw(); };
    $('xeFs').onchange = e => { opt.fs = +e.target.value; lastFs = opt.fs; saveStyle(); paperCss(); redraw(); };
    $('xeFit').onchange = e => { opt.fit = e.target.checked; lastFs = opt.fs; saveStyle(); paperCss(); redraw(); };
    ['fontlib-priv', 'fontlib-priv-ready'].forEach(ev => addEventListener(ev, () => { applyUI(); paperCss(); redraw(); }));
    $('xeDecoBtn').onclick = () => body.classList.add('xe-sheet');
    $('xeDim').onclick = () => body.classList.remove('xe-sheet');

    /* --- 📋 이미지 복사 · 💾 PNG 저장 --- */
    const copyPage = i => {
      const cv = canvases[i]; if (!cv) return toast('그릴 글이 없어요');
      const fail = () => toast('⚠️ 이 브라우저에선 이미지 복사가 안 돼요 · PNG 저장을 써 주세요');
      try {
        const item = new ClipboardItem({ 'image/png': new Promise(res => cv.toBlob(res, 'image/png')) });
        navigator.clipboard.write([item]).then(() => toast(canvases.length > 1 ? `📋 ${i + 1}장을 복사했어요!` : '📋 이미지를 복사했어요!'), fail);
      } catch (e) { fail(); }
    };
    const copyAsk = async () => {
      if (!canvases.length) return toast('그릴 글이 없어요');
      if (canvases.length === 1) return copyPage(0);
      const v = await Modal.open({ title: '📋 몇 장을 복사할까요?', html: '<p style="margin:0;font-size:12px;color:var(--mute)">이미지 복사는 한 번에 한 장씩만 돼요</p>',
        buttons: canvases.map((c, i) => ({ label: `${i + 1}장`, value: 'p' + i, cls: i ? 'white' : 'pink' })) });
      if (v && /^p\d+$/.test(v)) copyPage(+v.slice(1));
    };
    const touch = matchMedia('(pointer: coarse)').matches;
    const download = fl => fl.forEach(f => {
      const a = document.createElement('a'), u = URL.createObjectURL(f);
      a.download = f.name; a.href = u; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 4000);
    });
    const savePng = () => {
      if (!canvases.length) return toast('그릴 글이 없어요');
      if (!files) return toast('그림 준비 중이에요 · 한 번만 다시 눌러 주세요');
      // 📱 폰: 공유 시트 → 「이미지 저장」을 누르면 사진 앱(갤러리)에 들어가요
      if (touch && navigator.canShare && navigator.canShare({ files })) {
        navigator.share({ files }).then(() => toast('💾 저장했어요!'), e => { if (e.name !== 'AbortError') { download(files); toast('💾 PNG를 내려받았어요'); } });
        return;
      }
      download(files);
      toast('💾 PNG를 저장했어요!');
    };
    document.querySelectorAll('[data-xe="copy"]').forEach(b => b.onclick = copyAsk);
    document.querySelectorAll('[data-xe="save"]').forEach(b => b.onclick = savePng);
    pagesEl.addEventListener('click', e => { const b = e.target.closest('.xe-pgc'); if (b) copyPage(+b.dataset.i); });
    // 💬 그림 속 말풍선 끌어 옮기기 (자석처럼 글자 반 칸씩 · 두 번 톡 = 원래 자리)
    const bubAt = (e) => {
      const cv = e.target.closest && e.target.closest('.xe-pg canvas'); if (!cv || !cv._bubs) return null;
      const rc = cv.getBoundingClientRect(), k = cv.width / rc.width, pt = e.touches ? e.touches[0] : e, x = (pt.clientX - rc.left) * k, y = (pt.clientY - rc.top) * k;
      for (let i = cv._bubs.length - 1; i >= 0; i--) { const b = cv._bubs[i], m = 8 * k; if (x >= b.x - m && x <= b.x + b.w + m && y >= b.y - m && y <= b.y + b.h + m) return { b, k, x, y }; }
      return null;
    };
    const bubSpans = id => [...ed.querySelectorAll(`.xs-bub[data-bid="${id}"]`)];
    let lastTap = 0;
    pagesEl.addEventListener('touchstart', e => { if (bubAt(e)) e.preventDefault(); }, { passive: false });   // 말풍선 위에선 화면 안 밀려요
    pagesEl.addEventListener('pointerdown', e => {
      const h = bubAt(e); if (!h) return;
      e.preventDefault();
      const sp = bubSpans(h.b.id); if (!sp.length) return;
      const now = Date.now();
      if (now - lastTap < 320) { sp.forEach(x => { delete x.dataset.bx; delete x.dataset.by; }); lastTap = 0; keep(); redraw(); toast('💬 원래 자리로'); return; }
      lastTap = now;
      bubDrag = { id: h.b.id, sx: e.clientX, sy: e.clientY, k: h.k, fs: h.b.fs, mx: +sp[0].dataset.bx || 0, my: +sp[0].dataset.by || 0 };
      body.classList.add('xe-bdrag');
    });
    addEventListener('pointermove', e => {
      if (!bubDrag) return;
      const d = bubDrag, st = .5, nx = Math.round((d.mx + (e.clientX - d.sx) * d.k / d.fs) / st) * st, ny = Math.round((d.my + (e.clientY - d.sy) * d.k / d.fs) / st) * st;
      if (nx === d.nx && ny === d.ny) return; d.nx = nx; d.ny = ny;
      bubSpans(d.id).forEach(x => { if (nx || ny) { x.dataset.bx = nx; x.dataset.by = ny; } else { delete x.dataset.bx; delete x.dataset.by; } });
      redraw();
    });
    const bubEnd = () => { if (!bubDrag) return; bubDrag = null; body.classList.remove('xe-bdrag'); keep(); redraw(); };
    addEventListener('pointerup', bubEnd); addEventListener('pointercancel', bubEnd);
    pagesEl.addEventListener('pointermove', e => { if (!bubDrag && !nbDrag) pagesEl.style.cursor = bubAt(e) || nbAt(e) ? 'grab' : ''; });
    // 💬 새 말풍선 끌어 옮기기: 줄 사이 = 파란 가로줄 · 줄 끝 빈자리 = 파란 세로 막대 · 톡 = 고치기
    let nbDrag = null;
    const nbAt = e => {
      const cv = e.target.closest && e.target.closest('.xe-pg canvas'); if (!cv || !cv._nbs) return null;
      const rc = cv.getBoundingClientRect(), k = cv.width / rc.width, pt = e.touches ? e.touches[0] : e, x = (pt.clientX - rc.left) * k, y = (pt.clientY - rc.top) * k;
      for (let i = cv._nbs.length - 1; i >= 0; i--) { const b = cv._nbs[i], m = 8 * k; if (x >= b.x - m && x <= b.x + b.w + m && y >= b.y - m && y <= b.y + b.h + m) return { cv, b, k }; }
      return null;
    };
    const nbSlot = (d, e) => {
      const rc = d.cv.getBoundingClientRect(), px = (e.clientX - rc.left) * d.k, py = (e.clientY - rc.top) * d.k, rows = d.cv._rows || [], b = d.b;
      const e1 = rows.find(r => py >= r.top && py <= r.bot && px > r.endX && r.room >= b.w + r.fs * .9 && b.h <= (r.bot - r.top) * 1.35);
      if (e1) return { end: true, r: e1 };
      let best = null; rows.forEach(r => { const dd = Math.abs(py - r.gapY); if (!best || dd < best.d) best = { r, d: dd }; });
      const r0 = rows[0];   // ⬆ 맨 위 줄보다 더 위 = 첫 줄 위에
      if (r0 && (!best || Math.abs(py - r0.pre) < best.d)) return { r: r0, px, pre: true };
      return best && { r: best.r, px };
    };
    // 손가락은 touch 이벤트로 (아이폰은 pointer 이벤트로 끌면 화면이 같이 밀려서 끊겨요)
    const nbStart = (h, X, Y) => {
      const fig = h.cv.parentElement, gh = document.createElement('div'), mk = document.createElement('div');
      gh.className = 'xe-nbg'; mk.className = 'xe-nbm'; mk.hidden = true; fig.append(gh, mk);
      const k = h.k, oL = h.cv.offsetLeft, oT = h.cv.offsetTop;
      Object.assign(gh.style, { left: oL + h.b.x / k + 'px', top: oT + h.b.y / k + 'px', width: h.b.w / k + 'px', height: h.b.h / k + 'px' });
      nbDrag = { ...h, sx: X, sy: Y, gh, mk, oL, oT, moved: false };
      navigator.vibrate && navigator.vibrate(10);
    };
    pagesEl.addEventListener('touchstart', e => { if (nbDrag || e.touches.length > 1) return; const h = nbAt(e); if (!h) return; e.preventDefault(); nbStart(h, e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
    addEventListener('touchmove', e => { if (!nbDrag) return; e.preventDefault(); nbMove(e.touches[0]); }, { passive: false });
    addEventListener('touchend', e => { if (nbDrag) { e.preventDefault(); nbEnd(); } }, { passive: false });
    addEventListener('touchcancel', () => nbEnd());
    pagesEl.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') return;
      const h = nbAt(e); if (!h) return;
      e.preventDefault(); e.stopImmediatePropagation();
      nbStart(h, e.clientX, e.clientY);
    });
    addEventListener('pointermove', e => { if (e.pointerType !== 'touch') nbMove(e); });
    const nbMove = e => {
      const d = nbDrag; if (!d) return;
      const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
      if (!d.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
      if (!d.moved) toast('💬 원하는 곳에 놓아 주세요');
      d.moved = true; d.gh.style.transform = `translate(${dx}px,${dy}px)`;
      if (d.b.a === 'f') return;   // 🏷 마음대로 = 표시 없이 그냥 따라와요
      d.slot = nbSlot(d, e); const sl = d.slot, k = d.k;
      if (!sl) { d.mk.hidden = true; return; }
      d.mk.hidden = false;
      if (sl.end) Object.assign(d.mk.style, { left: d.oL + (sl.r.endX + sl.r.fs * .25) / k + 'px', top: d.oT + sl.r.top / k + 'px', width: '2px', height: (sl.r.bot - sl.r.top) / k + 'px' });
      else Object.assign(d.mk.style, { left: d.oL + 4 + 'px', top: d.oT + (sl.pre ? sl.r.pre : sl.r.gapY) / k - 1 + 'px', width: d.cv.clientWidth - 8 + 'px', height: '2px' });
    };
    const nbEnd = () => {
      const d = nbDrag; if (!d) return; nbDrag = null; d.gh.remove(); d.mk.remove();
      const el = ed.querySelector(`.xs-nb[data-nid="${d.b.id}"]`); if (!el) return;
      if (!d.moved) return nbEdit(el);
      if (d.b.a === 'f') {   // 🏷 놓은 곳에서 가장 가까운 줄에 붙여요 (그 줄 기준 자리 기억 · 글이 바뀌어도 그 줄 따라 다녀요)
        const m = (d.gh.style.transform.match(/-?[\d.]+/g) || [0, 0]).map(Number), left = d.b.x + m[0] * d.k, top = d.b.y + m[1] * d.k, rows = d.cv._rows || [];
        let r = null; rows.forEach(q => { const dd = Math.abs(top + d.b.h / 2 - (q.top + q.bot) / 2); if (!r || dd < r.d) r = { q, d: dd }; });
        if (!r) return; r = r.q;
        const { n, o } = r.anc; if (!ed.contains(n)) return toast('다시 한 번 끌어 주세요');
        const at = Math.min(o, n.nodeValue.length); if (at < n.nodeValue.length) n.splitText(at); n.after(el);
        el.dataset.fx = Math.round((left - r.x0) / r.maxW * 1000) / 1000; el.dataset.fy = Math.round((top - r.top) / r.fs * 100) / 100;
        return changed();
      }
      const sl = d.slot; if (!sl) return;
      const { n, o } = sl.r.anc; if (!ed.contains(n)) return toast('다시 한 번 끌어 주세요');
      const at = Math.min(o, n.nodeValue.length);
      if (at < n.nodeValue.length) n.splitText(at);
      n.after(el);
      if (sl.end) { el.dataset.a = 'end'; delete el.dataset.pre; }
      else {   // 줄 안에서 마음대로 (끝에 가까우면 딱 붙어요)
        const r = sl.r, left = d.b.x + (parseFloat(d.gh.style.transform.split('(')[1]) || 0) * d.k, room = Math.max(1, r.maxW - d.b.w);
        let q = Math.min(1, Math.max(0, (left - r.x0) / room));
        if (q < .03) q = 0; if (q > .97) q = 1; if (Math.abs(q - .5) < .03) q = .5;
        el.dataset.a = 'x'; el.dataset.x = Math.round(q * 1000) / 1000;
        if (sl.pre) el.dataset.pre = '1'; else delete el.dataset.pre;
      }
      changed();
    };
    addEventListener('pointerup', e => { if (e.pointerType !== 'touch') nbEnd(); }); addEventListener('pointercancel', e => { if (e.pointerType !== 'touch') nbEnd(); });

    /* --- ☁️ 꾸미기 설정은 보관함에 (PC · 폰이 같은 그림) --- */
    if (typeof LabSync !== 'undefined') LabSync.create('excerpt.json', [STYLE_KEY], {
      onPulled: () => { opt = loadStyle(); lastFs = opt.fs; applyUI(); paperCss(); redraw(); }
    }).sync($('xeSync'));
    else $('xeSync').textContent = '🔌 이 브라우저에만 저장';

    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(paperCss, 120); });
    applyUI(); paperCss(); redraw();
  }

  /* 예전 작업대 버튼 → 발췌 페이지로 */
  function open(it) {
    const g = it ? collect(it) : [];
    if (g.length) store.set(DRAFT_KEY, groupsHtml(g));
    location.href = 'excerpt.html';
  }
  function quick(text) {
    if (text) store.set(DRAFT_KEY, toHtml(pasteParas(text)));
    location.href = 'excerpt.html';
  }

  if (document.getElementById('xeEd')) mount();
  return { open, quick, collect, rawToParas };
})();
