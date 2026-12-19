/* =========================================================
   📸 발췌 스튜디오 (트위터용 발췌 이미지)
   ---------------------------------------------------------
   · 📝 본문 발췌 : ② 편집에서 📸 발췌 펜으로 표시한 문장을 불러와요
   · 🎀 상태창 발췌 : 상태창 내용을 골라서 한 장으로
   · 팝업 안 에디터에서 글 고치기 · 형광펜 · 줄 종류(대사/지문/속마음) 바꾸기
   · 글꼴 · 크기 · 비율(세로 3:4 / 정사각 1:1 / 가로 16:9 / 세로 자동)
   · 배경은 흰색 하나, 장식 없음
   · 대사는 진하게, 지문은 연하게
   ========================================================= */
const Excerpt = (() => {
  const SIZES = {
    tall:   { w: 1080, h: 1440, label: '세로 3:4' },
    square: { w: 1080, h: 1080, label: '정사각 1:1' },
    wide:   { w: 1600, h: 900,  label: '가로 16:9' },
    auto:   { w: 1080, h: 0,    label: '세로 자동 ↕' }      // 글 길이만큼 늘어나요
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
  const HL = ['#ffebf6', '#fcfade', '#eaf3fb'];
  // 줄 종류별 글자 모양
  const KIND = {
    talk:    { color: '#222' },
    narr:    { color: '#8c8c8c' },
    thought: { color: '#a3a3a3', scale: .9 },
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
  const K_LABEL = { talk: '💬 대사', narr: '🍃 지문', thought: '💭 속마음', h: '🏷 소제목', kv: '📋 라벨:값', memo: '📝 메모' };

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
      for (let i = 0; i < r.length; i++) if (r[i].t != null && (i === 0 || r[i - 1].br)) r[i].t = r[i].t.replace(/^\s+/, '');
      for (let i = 0; i < r.length; i++) if (r[i].t != null && (i === r.length - 1 || r[i + 1].br)) r[i].t = r[i].t.replace(/\s+$/, '');
      p.runs = r.filter(x => x.br || x.t);
      return p;
    }).filter(p => p.runs.length));
  }

  /* =========================================================
     2. 상태창 → 문단
     ========================================================= */
  const txt = html => { const d = document.createElement('div'); d.innerHTML = html || ''; return d.textContent.trim(); };
  const P = (k, t) => ({ k, runs: String(t).split('\n').flatMap((s, i) => i ? [{ br: 1 }, { t: s }] : [{ t: s }]).filter(x => x.br || x.t) });
  const SECTIONS = [
    ['info', 'じょうほう'], ['chips', 'ステータス'], ['members', 'メンバー'], ['mission', 'ミッション'],
    ['tmi', 'TMI'], ['talk', 'ひとこと'], ['qa', 'Q&A']
  ];
  function statusParas(d, on) {
    const out = [];
    const sec = (key, title, paras) => { if (!on[key] || !paras.length) return; out.push(P('h', title), ...paras); };
    sec('info', 'じょうほう', [
      ['턴', d.turn], ['날짜', txt(d.date)], ['시간', txt(d.time)], ['날씨', txt(d.weather)], ['장소', txt(d.location)]
    ].filter(x => x[1]).map(([l, v]) => P('kv', `${l} : ${v}`)));
    sec('chips', 'ステータス', d.chips.map(c => P('kv', c.label ? `${txt(c.label)} : ${txt(c.value)}` : txt(c.text))));
    sec('members', 'メンバー', d.members.flatMap(m => [
      P('kv', `${txt(m.name)} : ${m.tags.map(txt).join(' · ')}`),
      ...(m.action ? [P('narr', txt(m.action))] : [])
    ]));
    sec('mission', 'ミッション', d.mission ? [P('kv', txt(d.mission))] : []);
    sec('tmi', '内緒だよ', d.tmi ? [P('narr', txt(d.tmi))] : []);
    sec('talk', 'ひとこと', d.talk ? [P('talk', `${txt(d.talk.who)}｜${txt(d.talk.say)}`)] : []);
    sec('qa', 'おしえて！', (d.interview || []).flatMap(q => [
      P('kv', `Q : ${txt(q.q)}`),
      P('talk', `${q.who ? txt(q.who) + '｜' : ''}「${txt(q.ja).replace(/^「|」$/g, '')}」` + (q.ko ? `\n(${txt(q.ko)})` : ''))
    ]));
    return out;
  }

  /* =========================================================
     3. 문단 ↔ 편집기 HTML
     ========================================================= */
  const escT = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const escA = s => escT(s).replace(/"/g, '&quot;');
  const runsHtml = runs => runs.map(r => {
    if (r.br) return '<br>';
    const t = r.hl ? `<span data-hl="${r.hl}" style="background:${r.hl}">${escT(r.t)}</span>` : escT(r.t);
    return r.bub ? `<span class="xs-bub" data-bid="${escA(r.bub.id)}" data-note="${escA(r.bub.note)}" data-bc="${escA(r.bub.c)}" title="💬 ${escA(r.bub.note)}">${t}</span>` : t;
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
          p.runs.push({ t: c.nodeValue.replace(/[\r\n]+/g, ' '), hl: (c.parentElement.closest('[data-hl]') || {}).dataset?.hl || '',
            bub: b && b.dataset.note ? { id: b.dataset.bid, note: b.dataset.note, c: b.dataset.bc } : null });
        } }
        else if (c.tagName === 'BR') p.runs.push({ br: 1 });
        else if (/^(P|DIV)$/.test(c.tagName)) { if (p.runs.length) p.runs.push({ br: 1 }); walkInline(c, p); }
        else walkInline(c, p);
      });
    };
    ed.childNodes.forEach(c => {
      if (c.nodeType === 1 && /^(P|DIV)$/.test(c.tagName)) {
        flush();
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
    return mergeTrans(paras.filter(Boolean).map(p => {
      while (p.runs.length && p.runs[p.runs.length - 1].br) p.runs.pop();     // 끝의 빈 줄
      return p;
    }).filter(p => p.k === 'sep' || p.runs.some(r => r.t && r.t.trim())));
  }

  /* 🇯🇵→🇰🇷 일본어 대사 바로 다음 줄의 (번역) 은 엔터로 나눠도 한 문단처럼 딱 붙여요 */
  const paraText = p => p.runs.map(r => r.t || '').join('');
  const isTrans = p => /^[\s　]*[(（]/.test(paraText(p));
  const isTalkish = p => p.k === 'talk' || /[「『」』]/.test(paraText(p));
  function mergeTrans(paras) {
    const out = [];
    paras.forEach(p => {
      const prev = out[out.length - 1];
      if (prev && p.k !== 'sep' && p.k !== 'h' && prev.k !== 'sep' && prev.k !== 'h' && isTrans(p) && isTalkish(prev) && !isTrans(prev)) {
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
          runs.push({ ...r, t: r.t.slice(0, i + 1), lab: true }, { ...r, t: r.t.slice(i + 1) }); done = true;
        });
      }
      let line = { segs: [], w: 0, ind, sh: msh, gapBefore, center: !!st.center, head: p.k === 'h', h: Math.round(lh * (st.scale || 1) * lhK) };
      const trim = () => { while (line.segs.length && line.segs[line.segs.length - 1].t === ' ') line.w -= line.segs.pop().w; };
      const push = () => { trim(); out.push(line); line = { segs: [], w: 0, ind, sh: msh, gapBefore: 0, center: !!st.center, head: p.k === 'h', h: Math.round(lh * (st.scale || 1) * lhK) }; };
      runs.forEach(r => {
        if (r.br) { line.last = true; push(); return; }
        (r.t.match(ATOM) || []).flatMap(a => align === 'justify' && /[\uac00-\ud7a3]/.test(a) ? [...a] : [a]).forEach(a => {   // 양쪽 맞춤 = 한글도 글자 단위 줄바꿈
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
            let piece = '';
            for (const ch of a) {
              if (ctx.measureText(piece + ch).width + line.w > mw && (piece || line.segs.length)) {
                if (piece) { const pw = ctx.measureText(piece).width; line.segs.push({ t: piece, w: pw, ...style }); line.w += pw; }
                push(); piece = '';
              }
              piece += ch;
            }
            if (piece) { const pw = ctx.measureText(piece).width; line.segs.push({ t: piece, w: pw, ...style }); line.w += pw; }
          } else { line.segs.push({ t: a, w: aw, ...style }); line.w += aw; }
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
      l.bubs = bs.map(b => {   // 메모가 길면 말풍선 안에서 줄바꿈
        const lim = maxW * .82 - BPX * 2, ls = [];
        String(b.note).split('\n').forEach(par => {
          let cur = '';
          [...par].forEach(ch => { if (ctx.measureText(cur + ch).width > lim && cur) { ls.push(cur); cur = ''; } cur += ch; });
          ls.push(cur);
        });
        const w = Math.max(...ls.map(t => ctx.measureText(t).width)) + BPX * 2, h = Math.round(ls.length * BF * 1.45 + BPY * 2);
        return { ...b, ls, w, h };
      });
      l.room = l.bubs.reduce((a, b) => a + b.h + TAIL + GAP, 0) - GAP - Math.round(fs * .25);
      l.h += l.room;
      l.bf = { font: bfont, BF, BPX, BPY, TAIL, GAP };
    });
    const height = out.reduce((s, l) => s + l.gapBefore + l.h, 0);
    return { lines: out, height };
  }

  const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('ko', { granularity: 'grapheme' }) : null;
  const graphemes = t => segmenter ? [...segmenter.segment(t)].map(x => x.segment) : Array.from(t);

  // 💬 둥근 말풍선 + 아래 꼬리 · 메모지처럼 회색 테두리 + 오른쪽 아래 그림자
  function bubble(g, x, y, w, h, tx, fs, bg, t) {
    const r = Math.round(Math.min(h * .3, fs * .55)), tw = Math.round(fs * .36), bw = Math.max(2, Math.round(fs / 18)), sh = Math.max(4, Math.round(fs * .2));
    tx = Math.min(Math.max(tx, x + r + tw + 4), x + w - r - tw - 4);
    const path = () => {
      g.beginPath(); g.moveTo(x + r, y);
      g.lineTo(x + w - r, y); g.arcTo(x + w, y, x + w, y + r, r);
      g.lineTo(x + w, y + h - r); g.arcTo(x + w, y + h, x + w - r, y + h, r);
      g.lineTo(tx + tw, y + h); g.lineTo(tx, y + h + t); g.lineTo(tx - tw, y + h);
      g.lineTo(x + r, y + h); g.arcTo(x, y + h, x, y + h - r, r);
      g.lineTo(x, y + r); g.arcTo(x, y, x + r, y, r); g.closePath();
    };
    g.save(); g.translate(sh, sh); path(); g.fillStyle = MEMO_SH; g.fill(); g.restore();   // 그림자
    path(); g.fillStyle = bg; g.fill();
    g.lineWidth = bw; g.strokeStyle = MEMO_BD; g.lineJoin = 'round'; g.stroke();
  }

  function drawLines(g, lines, x0, y0, maxW, fs, align) {
    let y = y0;
    lines.forEach(l0 => {
      y += l0.gapBefore;
      const yb = y, l = l0.room ? { ...l0, h: l0.h - l0.room } : l0;   // 💬 말풍선 자리만큼 아래로
      y += l0.room || 0;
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
      if (l0.bubs) {   // 💬 말풍선 (꼬리는 이 줄에서 그 부분 가운데를 가리켜요)
        const S = l0.bubs.reduce((a, b) => a + b.h + l0.bf.TAIL + l0.bf.GAP, 0) - l0.bf.GAP;
        let by = Math.max(yb - Math.round(fs * .35), Math.round(mid - fs * .9 - S));   // 꼬리 끝이 글자 바로 위에 오게 (줄 위 여백까지 써요)
        l0.bubs.forEach(b => {
          const idx = l.segs.map((s, i) => s.bub && s.bub.id === b.id ? i : -1).filter(i => i >= 0);
          const cx = idx.length ? (segX[idx[0]] + segEnd(idx[idx.length - 1])) / 2 : x0 + maxW / 2;
          const bx = Math.round(Math.min(Math.max(cx - b.w / 2, x0 - fs * .3), x0 + maxW + fs * .3 - b.w));
          bubble(g, bx, by, b.w, b.h, cx, fs, (BUB_COL[b.c] || BUB_COL.white).bg, l0.bf.TAIL);
          g.font = l0.bf.font; g.fillStyle = '#555'; g.textAlign = 'left'; g.textBaseline = 'middle';
          b.ls.forEach((t, i) => g.fillText(t, bx + l0.bf.BPX, by + l0.bf.BPY + l0.bf.BF * 1.45 * (i + .5)));
          by += b.h + l0.bf.TAIL + l0.bf.GAP;
        });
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
      y += l.h;
    });
  }

  // 여백 (참고 이미지처럼 넉넉하게 · 글자 크기와 상관없이 고정)
  function margins(size) {
    const sz = SIZES[size];
    const padX = Math.round(sz.w * (size === 'wide' ? .08 : .085));
    const padY = sz.h ? Math.round(Math.max(padX, sz.h * .12)) : Math.round(padX * 1.3);
    return { padX, padY };
  }

  async function render(paras, opt) {
    MEMO = MEMO_COL[opt.memo] || MEMO_COL.yellow;
    const fam = fontCss(opt.font);
    await fontsReady(fam);
    const sz = SIZES[opt.size];
    const W = sz.w;
    const { padX, padY } = margins(opt.size);
    const maxW = W - padX * 2;
    const meas = document.createElement('canvas').getContext('2d');

    // 고정 비율 + 한 장 맞추기 → 들어갈 때까지 글자 줄이기
    let fs = opt.fs, lay = layout(meas, paras, maxW, fs, fam, opt.align);
    if (sz.h && opt.fit) {
      const room = sz.h - padY * 2;
      for (const f of FIT.filter(f => f < opt.fs).reverse()) {
        if (lay.height <= room) break;
        fs = f; lay = layout(meas, paras, maxW, fs, fam, opt.align);
      }
    }

    // 페이지 나누기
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
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const g = cv.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
      const h = pl.reduce((s, l) => s + l.gapBefore + l.h, 0);
      const top = padY + Math.max(0, (room - h) / 2);          // 세로 가운데
      drawLines(g, pl, padX, top, maxW, fs, opt.align);
      if (pages.length > 1) {
        g.fillStyle = '#c4c4c4'; g.font = `${Math.round(fs * .6)}px ${fam}, sans-serif`; g.textAlign = 'right'; g.textBaseline = 'middle';
        g.fillText(`${i + 1} / ${pages.length}`, W - padX, H - padY / 2);
      }
      return cv;
    });
    return { canvases, fs };
  }

  /* =========================================================
     4-2. 🎨 상태창을 틀 디자인 그대로 이미지로
     ---------------------------------------------------------
     HTML → SVG(foreignObject) → 캔버스
     · 글꼴·테두리 그림·GIF는 미리 받아서 data: 주소로 넣어요 (안 그러면 이미지에서 빠져요)
     · github.com/…/blob/…?raw=true 주소는 raw.githubusercontent.com 으로 바꿔서 받아요
     ========================================================= */
  const SITE_FONTS = `
@font-face { font-family: "Mona12"; src: url("https://cdn.jsdelivr.net/gh/MonadABXY/mona-font@main/web/Mona12.woff2") format("woff2"); }
@font-face { font-family: "ThinMulmaru"; src: url("https://cdn.jsdelivr.net/gh/Project-Noonnu/2607161321@thinmulmaru/thinmulmaru/ThinMulmaru.woff2") format("woff2"); }
@font-face { font-family: "Umdot12"; src: url("https://cdn.jsdelivr.net/gh/MonadABXY/umdot-font@main/woff2/Umdot12.woff2") format("woff2"); }`;
  const rawGh = u => u.replace(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/(?:blob|raw)\/([^?#]+)(?:\?raw=true)?$/, 'https://raw.githubusercontent.com/$1/$2/$3');
  const dataCache = new Map();
  function toData(url) {
    if (/^data:/.test(url)) return Promise.resolve(url);
    if (!dataCache.has(url)) dataCache.set(url, (async () => {
      try {
        const r = await fetch(rawGh(url), { mode: 'cors' });
        if (!r.ok) throw new Error(r.status);
        const b = await r.blob();
        return await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => res(null); fr.readAsDataURL(b); });
      } catch (e) { return null; }
    })());
    return dataCache.get(url);
  }
  const URL_RE = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
  async function inlineCss(css) {
    const urls = [...new Set([...css.matchAll(URL_RE)].map(m => m[2].trim()).filter(u => /^https?:/.test(u)))];
    const map = {};
    await Promise.all(urls.map(async u => { map[u] = await toData(u); }));
    return css.replace(URL_RE, (m, q, u) => map[u.trim()] ? `url("${map[u.trim()]}")` : m);
  }

  // 고른 칸만 남기기
  function pickSections(d, on) {
    const x = { ...d };
    if (!on.info) Object.assign(x, { turn: '', date: '', time: '', weather: '', location: '', dateJa: '', year: '', month: '', day: '', wd: '', hasHeader: false });
    if (!on.chips) Object.assign(x, { chips: [], f: {}, fi: {}, chipRows: [] });
    if (!on.members) Object.assign(x, { members: [], hasMembers: false });
    if (!on.mission) x.mission = '';
    if (!on.tmi) x.tmi = '';
    if (!on.talk) x.talk = null;
    if (!on.qa) x.interview = [];
    x.hasExtra = !!(x.tmi || x.talk || x.interview.length || (x.notes || []).length);
    return x;
  }

  async function renderTplStatus(d, tpl, opt, on) {
    const cssW = opt.cssW;
    // 탭 있는 틀은 탭 버튼을 숨기고 칸을 전부 펼쳐서 세로로 이어 붙여요
    const EXTRA = '.st-tabs{display:none !important;} .st-panel{display:block !important;}';
    const k = OLD_KEY[opt.font] || opt.font;
    const libFace = hasLib() && k.startsWith('lib:') && FontLib.get(k.slice(4)) && !FontLib.get(k.slice(4)).builtin ? FontLib.get(k.slice(4)).css : '';
    const css = await inlineCss([SITE_FONTS, libFace, window.LOG_CSS || '', tpl ? tpl.css || '' : '', EXTRA].join('\n'));
    const fam = fontCss(opt.font).replace(/"/g, "'");
    const holder = document.createElement('div');
    holder.innerHTML = LogConverter.statusHtml(d, tpl);
    holder.querySelectorAll('details').forEach(x => x.setAttribute('open', ''));   // 접힌 おまけ 는 펼쳐서
    // 체크 안 한 칸 지우기 (틀 안의 data-sec="info chips" → 둘 다 꺼져 있을 때만 지움)
    holder.querySelectorAll('[data-sec]').forEach(el => {
      if (!el.dataset.sec.split(/\s+/).some(k => on[k])) el.remove();
    });
    await Promise.all([...holder.querySelectorAll('img[src]')].map(async im => {
      const v = await toData(im.getAttribute('src'));
      if (v) im.setAttribute('src', v); else im.remove();
    }));

    // 숨은 칸에서 실제 높이 재기
    const ifr = document.createElement('iframe');
    ifr.style.cssText = `position:fixed;left:-99999px;top:0;width:${cssW}px;height:200px;border:0;visibility:hidden;`;
    document.body.appendChild(ifr);
    const doc = ifr.contentDocument;
    doc.open();
    doc.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style><style>html,body{margin:0;background:transparent;}</style></head><body>` +
      `<div class="cl-log" id="xsRoot" style="width:${cssW}px;font-family:${fam}, sans-serif;margin:0;padding:0;box-sizing:border-box;display:flow-root;background:transparent;">${holder.innerHTML}</div></body></html>`);
    doc.close();
    try { await doc.fonts.ready; } catch (e) {}
    await Promise.all([...doc.images].map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
    await new Promise(r => setTimeout(r, 60));
    const root = doc.getElementById('xsRoot');
    const h = Math.ceil(root.getBoundingClientRect().height) || 10;
    const xhtml = new XMLSerializer().serializeToString(root);
    ifr.remove();

    // 상태창 크기 그대로 × 배율 (바깥은 투명)
    // SVG 자체 크기 = 잴 때 쓴 폭 → 틀의 @media 가 PC·폰 상관없이 똑같이 적용돼요
    const sc = opt.scale || 3;
    const W = Math.round(cssW * sc), H = Math.round(h * sc);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${cssW}" height="${h}" viewBox="0 0 ${cssW} ${h}">` +
      `<foreignObject x="0" y="0" width="${cssW}" height="${h}">` +
      `<div xmlns="http://www.w3.org/1999/xhtml" style="width:${cssW}px;"><style><![CDATA[${css.replace(/]]>/g, '')}\nhtml,body{margin:0}]]></style>${xhtml}</div>` +
      `</foreignObject></svg>`;
    const img = await new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im); im.onerror = () => rej(new Error('svg'));
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    cv.getContext('2d').drawImage(img, 0, 0, W, H);
    return { canvases: [cv], fs: opt.fs };
  }

  /* =========================================================
     5. 스튜디오 창
     ========================================================= */
  async function open(it, { mode } = {}) {
    if (!it) return toast('작업할 글을 먼저 골라 주세요');
    const groups = collect(it);
    const stList = LogConverter.statusList ? LogConverter.statusList(it.text || '') : [];
    const opt = {
      size: store.get('xp.size', 'tall'), font: store.get('xp.font', 'mona'),
      fs: +store.get('xp.fs', 36), fit: store.get('xp.fit', '1') === '1',
      align: store.get('xp.align', 'left'),
      memo: store.get('xp.memo', 'yellow'),                          // 📝 메모 쪽지 색
      stStyle: store.get('xp.stStyle', 'tpl'),                       // 상태창: tpl = 틀 디자인 그대로 / text = 글자만
      cssW: +store.get('xp.cssW', 420),
      scale: +store.get('xp.scale', 3),
      tplFile: store.get('xp.tpl', (typeof Templates !== 'undefined' && Templates.current() || {}).file || '')
    };
    const TPLS = typeof Templates !== 'undefined' ? Templates.cached() : [];
    const tplObj = () => TPLS.find(t => t.file === opt.tplFile) || null;
    if (!SIZES[opt.size]) opt.size = 'tall';
    if (!FS.includes(opt.fs)) opt.fs = FS.reduce((a, f) => Math.abs(f - opt.fs) < Math.abs(a - opt.fs) ? f : a, FS[0]);   // 예전 크기(24 등) → 가까운 칸
    opt.font = OLD_KEY[opt.font] || opt.font;
    if (!fontOk(opt.font)) opt.font = 'lib:Mona12';
    const secOn = Object.assign(Object.fromEntries(SECTIONS.map(s => [s[0], true])), store.json('xp.sec', {}));
    let stIdx = 0;
    const startMode = mode || (groups.length || it.xpDraft?.body || !stList.length ? 'body' : 'status');
    mode = null;
    // 고친 내용은 글마다 기억 (it.xpDraft)
    const draft = it.xpDraft || {};
    const html = { body: draft.body || groupsHtml(groups), status: draft.status || (stList.length ? toHtml(statusParas(stList[0], secOn)) : '') };
    let canvases = [];

    const ov = document.createElement('div');
    ov.className = 'xs-ov';
    ov.innerHTML = `
      <div class="xs-box" role="dialog" aria-modal="true">
        <div class="md-t"><span>📸 발췌 스튜디오</span><button class="md-x" aria-label="닫기">✕</button></div>
        <div class="xs-tabs">
          <button class="subtab" data-mode="body">📝 본문 발췌</button>
          <button class="subtab" data-mode="status">🎀 상태창 발췌</button>
        </div>
        <div class="xs-main">
          <div class="xs-left">
            <div class="xs-row xs-txt"><span class="xs-lb">비율</span>
              ${Object.entries(SIZES).map(([k, v]) => `<label class="xs-chip"><input type="radio" name="xsSize" value="${k}" ${k === opt.size ? 'checked' : ''}><span>${v.label}</span></label>`).join('')}
            </div>
            <div class="xs-row xs-st">
              <span class="xs-lb">상태창</span>
              <select class="tx sel" id="xsSt">${stList.map((d, i) => `<option value="${i}">#${i + 1} ${esc(txt([d.turn, d.date].filter(Boolean).join(' ')) || '상태창')}</option>`).join('')}</select>
              <label class="xs-chip"><input type="radio" name="xsStStyle" value="tpl" ${opt.stStyle === 'tpl' ? 'checked' : ''}><span>🎨 틀 디자인</span></label>
              <label class="xs-chip"><input type="radio" name="xsStStyle" value="text" ${opt.stStyle === 'text' ? 'checked' : ''}><span>📝 글자만</span></label>
            </div>
            <div class="xs-row xs-st xs-tplonly"><span class="xs-lb">틀</span>
              <select class="tx sel" id="xsTpl"><option value="">기본 상태창</option>${TPLS.map(t => `<option value="${esc(t.file)}" ${t.file === opt.tplFile ? 'selected' : ''}>${esc(t.name || t.file)}</option>`).join('')}</select>
              <select class="tx sel xs-fs" id="xsCssW" title="상태창 너비 (좁으면 폰 화면 모양, 넓으면 PC 화면 모양)">${[340, 420, 520, 660].map(w => `<option value="${w}" ${w === opt.cssW ? 'selected' : ''}>폭 ${w}</option>`).join('')}</select>
              <select class="tx sel xs-fs" id="xsScale" title="크기 배율 (클수록 선명)">${[2, 3, 4].map(n => `<option value="${n}" ${n === opt.scale ? 'selected' : ''}>×${n}</option>`).join('')}</select>
            </div>
            <div class="xs-row xs-st"><div class="xs-secs">${SECTIONS.map(([k, l]) => `<label class="xs-check"><input type="checkbox" data-sec="${k}" ${secOn[k] ? 'checked' : ''}> ${l}</label>`).join('')}</div></div>
            <div class="xs-row"><span class="xs-lb">글꼴</span>
              <select class="tx sel" id="xsFont">${fontSelectHtml(opt.font)}</select>
              <select class="tx sel xs-fs" id="xsFs">${FS.map(f => `<option value="${f}" ${f === opt.fs ? 'selected' : ''}>${f}px</option>`).join('')}</select>
              <label class="xs-check" id="xsFitL"><input type="checkbox" id="xsFit" ${opt.fit ? 'checked' : ''}> 한 장에 맞추기</label>
            </div>
            <div class="xs-row xs-txt"><span class="xs-lb">정렬</span>
              <label class="xs-chip"><input type="radio" name="xsAlign" value="left" ${opt.align !== 'justify' ? 'checked' : ''}><span>⫷ 왼쪽 정렬</span></label>
              <label class="xs-chip"><input type="radio" name="xsAlign" value="justify" ${opt.align === 'justify' ? 'checked' : ''}><span>☰ 양쪽 맞춤</span></label>
            </div>
            <div class="xs-row xs-txt"><span class="xs-lb">메모지</span>
              ${Object.entries(MEMO_COL).map(([k, v]) => `<label class="xs-chip xs-mc"><input type="radio" name="xsMemo" value="${k}" ${k === (MEMO_COL[opt.memo] ? opt.memo : 'yellow') ? 'checked' : ''}><span><i style="background:${v.bg};border-color:${v.line}"></i>${v.label}</span></label>`).join('')}
            </div>
            <div class="xs-row xs-txt"><span class="xs-lb">글</span>
              <button class="ed-mode" id="xsPaste">📋 붙여넣기</button>
              <button class="ed-mode" id="xsWipe">🧹 전체 비우기</button>
              <small class="xs-tip">*지문* · \`속마음\` 은 붙여 넣으면 알아서 바뀌어요 (*지문*만 붙이면 진하게) · 바꾸고 싶으면 그 줄에 커서 두고 줄 종류 버튼</small>
            </div>
            <div class="xs-row xs-txt"><span class="xs-lb">형광펜</span>
              <span class="ed-colors">${HL.map(c => `<button class="ed-color" data-hl="${c}" style="background:${c}" title="드래그한 곳 칠하기"></button>`).join('')}</span>
              <button class="ed-mode" data-hl="">🧽 지우기</button>
            </div>
            <div class="xs-row xs-txt"><span class="xs-lb">줄 종류</span>
              ${['talk', 'narr', 'thought', 'memo', 'h', 'kv'].map(k => `<button class="ed-mode xs-k" data-k="${k}">${K_LABEL[k]}</button>`).join('')}
              <button class="ed-mode" data-sep="1">♡ 구분선</button>
            </div>
            <div class="xs-row xs-txt"><span class="xs-lb">말풍선</span>
              <button class="ed-mode" id="xsBub">💬 말풍선 달기 · 고치기</button>
              <small class="xs-tip">글을 드래그하고 누르면 새 말풍선 · 말풍선 단 글(점선 밑줄)에 커서를 두고 누르면 고치기/지우기</small>
            </div>
 <div class="xs-ed xs-txt" id="xsEd" contenteditable="true" spellcheck="false"></div>
            <div class="xs-help" id="xsHelp"></div>
          </div>
          <div class="xs-right">
            <div class="xs-info" id="xsInfo">그리는 중… ✏</div>
            <div class="xs-prev" id="xsPrev"></div>
          </div>
        </div>
        <div class="md-f">
          <button class="btn white" data-act="reload">↺ 처음부터</button>
          <button class="btn white" data-act="close">닫기</button>
          <button class="btn" data-act="copy">📋 이미지 복사</button>
          <button class="btn pink" data-act="save">💾 PNG 저장</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    const $ = s => ov.querySelector(s);
    const ed = $('#xsEd');

    const keepDraft = () => {
      html[mode] = ed.innerHTML;
      it.xpDraft = { body: html.body, status: html.status };
      if (it.id === 'quick') store.set('qx.html', html.body);       // 📸 바로 발췌는 이 브라우저에 기억
      else if (typeof Drawer !== 'undefined') Drawer.quietSave();
    };

    let busy = 0, again = false;
    const redraw = async () => {
      if (busy) { again = true; return; }
      busy = 1;
      const tplMode = mode === 'status' && opt.stStyle === 'tpl';
      const paras = tplMode ? [] : readEditor(ed);
      if (tplMode) {
        if (!stList.length) { canvases = []; $('#xsPrev').innerHTML = ''; $('#xsInfo').textContent = '이 글에는 상태창이 없어요 (｡•́︿•̀｡)'; }
        else {
          $('#xsInfo').textContent = '상태창 그리는 중… ✏';
          try {
            const r = await renderTplStatus(pickSections(stList[stIdx], secOn), tplObj(), opt, secOn);
            canvases = r.canvases;
            const prev = $('#xsPrev'); prev.innerHTML = '';
            const im = new Image(); im.src = canvases[0].toDataURL('image/png'); prev.appendChild(im);
            $('#xsInfo').innerHTML = `${canvases[0].width}×${canvases[0].height} · 🎨 ${esc((tplObj() || {}).name || '기본 상태창')} · 상태창만 (바깥은 투명)`;
          } catch (err) {
            canvases = []; $('#xsPrev').innerHTML = '';
            $('#xsInfo').innerHTML = '⚠️ 이 브라우저에선 틀 그대로 그리기가 안 돼요 → <b>📝 글자만</b>을 써 주세요';
          }
        }
      } else if (!paras.length) {
        canvases = [];
        $('#xsPrev').innerHTML = '';
        $('#xsInfo').textContent = '왼쪽에 글이 없어요 (｡•́︿•̀｡)';
      } else {
        const r = await render(paras, opt);
        canvases = r.canvases;
        const prev = $('#xsPrev'); prev.innerHTML = '';
        canvases.forEach(cv => { const im = new Image(); im.src = cv.toDataURL('image/png'); prev.appendChild(im); });
        const sz = SIZES[opt.size];
        $('#xsInfo').innerHTML = `${canvases[0].width}×${canvases[0].height}` +
          (canvases.length > 1 ? ` · <b>${canvases.length}장</b>으로 나뉘었어요` : ' · 1장') +
          (r.fs !== opt.fs ? ` · 글자를 ${r.fs}px로 줄였어요` : '') +
          (sz.h ? '' : ' · 글 길이만큼 세로가 늘어나요');
      }
      busy = 0;
      if (again) { again = false; redraw(); }
    };
    let tm;
    const soon = () => { clearTimeout(tm); tm = setTimeout(redraw, 300); };

    const setMode = m => {
      if (ed.isConnected && mode) html[mode] = ed.innerHTML;
      mode = m;
      ov.querySelectorAll('.xs-tabs .subtab').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
      ed.innerHTML = html[m] || '';
      showRows();
      $('#xsHelp').innerHTML = m === 'body'
        ? (groups.length || draft.body || it.id === 'quick' ? '글을 바로 고칠 수 있어요 · <b>Enter</b> = 새 문단, <b>Shift+Enter</b> = 줄바꿈 (📝 메모 안에선 Enter = 줄바꿈 · 빈 줄에서 한 번 더 = 메모 밖으로) · 드래그 후 형광펜 색을 누르면 칠해져요'
          : '📸 발췌 표시한 문장이 없어요. ② 편집에서 📸 발췌 펜으로 드래그하거나, 여기에 바로 써도 돼요')
        : (stList.length ? '📝 글자만: 보여줄 칸을 고르면 아래 글이 새로 채워져요 (고친 내용은 사라져요) · 글은 바로 고칠 수 있어요'
          : '이 글에는 상태창이 없어요 (｡•́︿•̀｡)');
      redraw();
    };

    // 탭·서식에 따라 보이는 줄 바꾸기
    function showRows() {
      const st = mode === 'status', tpl = st && opt.stStyle === 'tpl';
      ov.querySelectorAll('.xs-st').forEach(r => r.hidden = !st);
      ov.querySelectorAll('.xs-tplonly').forEach(r => r.hidden = !tpl);
      ov.querySelectorAll('.xs-txt').forEach(r => r.hidden = tpl);
      $('#xsHelp').hidden = tpl;
      $('#xsFitL').hidden = opt.size === 'auto' || tpl;
      $('#xsFs').hidden = tpl;                 // 틀 디자인은 글꼴만 바꾸고 크기는 틀 그대로
    }

    /* --- 편집기 --- */
    try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) {}
    ed.addEventListener('input', () => { keepDraft(); soon(); });
    /* 🧹 붙여넣기 뒤 정리 — 브라우저가 몰래 붙인 글자색(span style) 을 걷어내고, 줄마다 <p data-k> 로 감싸요
       (이게 남아 있으면 줄 종류 버튼을 눌러도 색이 안 바뀌었어요) */
    const tidy = () => {
      const s = window.getSelection(), r = selIn();
      const keep = r && [r.startContainer, r.startOffset, r.endContainer, r.endOffset];
      ed.querySelectorAll('span, font, b, strong, i, em').forEach(n => {
        if (n.dataset && n.dataset.hl) { n.setAttribute('style', 'background:' + n.dataset.hl); return; }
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
      if (keep) try { s.setBaseAndExtent(...keep); } catch (e) {}
    };
    const curPara = () => { const r = selIn(); if (!r) return null; let n = r.startContainer; while (n && n.parentNode !== ed) n = n.parentNode; return n && n.nodeType === 1 ? n : null; };

    ed.addEventListener('paste', e => {          // 붙여넣기는 글자만 · 여러 줄이면 대사/지문 나눠서 (번역 줄은 대사에 붙여요)
      e.preventDefault();
      const t = (e.clipboardData || window.clipboardData).getData('text/plain');
      const lines = t.replace(/\r\n?/g, '\n').split('\n').map(s => s.trim()).filter(Boolean);
      // 지문만 붙여 넣었을 때 → 지문 서식 말고 대사처럼 진하게 (pasteParas)
      if (lines.length <= 1 && !/class\s*=\s*["']cl-/.test(t)) {   // 한 줄 → 지금 줄에 글자만 넣어요
        const p0 = curPara(), wasEmpty = !p0 || !p0.textContent.trim();
        const s1 = (lines[0] || '').replace(/\*([^*]+)\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/^[*`]+|[*`]+$/g, '').trim();
        document.execCommand('insertText', false, s1);
        tidy();
        const p1 = curPara();
        if (p1 && wasEmpty && p1.dataset.k !== 'sep') { const k = lineToPara(lines[0] || '').k; p1.dataset.k = k === 'narr' ? 'talk' : k; }
      } else {
        const paras = pasteParas(t);
        // 여러 줄 → 지금 줄 다음에 새 줄들로 (지금 줄과 섞이지 않게 · 빈 줄이면 그 자리에)
        tidy();
        const box = document.createElement('div'); box.innerHTML = toHtml(paras);
        const nodes = [...box.childNodes], p0 = curPara();
        if (!ed.textContent.trim()) ed.replaceChildren(...nodes);
        else if (p0 && !p0.textContent.trim()) p0.replaceWith(...nodes);
        else if (p0) p0.after(...nodes);
        else ed.append(...nodes);
        const last = nodes[nodes.length - 1];
        if (last) { const r = document.createRange(); r.selectNodeContents(last); r.collapse(false); const sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(r); }
      }
      keepDraft(); soon();
    });
    ed.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); document.execCommand('insertLineBreak'); }
    });
    /* 📝 메모 쪽지 안에서 Enter = 줄바꿈 (새 쪽지 안 생김)
         · 맨 끝에서 Enter 를 한 번 더 (빈 줄에서) 누르면 쪽지 밖으로 나가서 새 문단
         · 폰 키보드도 되게 keydown 대신 beforeinput 으로 */
    let memoBr = null;   // 방금 맨 끝에 줄바꿈을 넣은 쪽지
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
      if (memoBr === c.m && atEnd(c.m, c.r)) {           // 빈 줄에서 한 번 더 → 쪽지 밖으로
        while (c.m.lastChild && (c.m.lastChild.nodeName === 'BR' || (c.m.lastChild.nodeType === 3 && !c.m.lastChild.nodeValue.trim()))) c.m.lastChild.remove();
        const np = document.createElement('p'); np.dataset.k = 'talk'; np.appendChild(document.createElement('br'));
        c.m.after(np); memoBr = null;
        const r = document.createRange(); r.setStart(np, 0); r.collapse(true); const sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(r);
      } else {
        document.execCommand('insertLineBreak');
        memoBr = atEnd(c.m, window.getSelection().getRangeAt(0)) ? c.m : null;
      }
      ed.dispatchEvent(new Event('input', { bubbles: true }));
    });
    ed.addEventListener('input', e => { if (e.inputType && e.inputType !== 'insertLineBreak') memoBr = null; });   // 글자를 치면 「한 번 더」 초기화

    const selIn = () => {
      const s = window.getSelection();
      if (!s.rangeCount) return null;
      const r = s.getRangeAt(0);
      return ed.contains(r.commonAncestorContainer) ? r : null;
    };
    const textNodesIn = r => {
      const root = r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentNode;
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => r.intersectsNode(n) && n.nodeValue ? 1 : 2 });
      const out = []; while (w.nextNode()) out.push(w.currentNode); return out;
    };
    const paint = color => {
      const r = selIn();
      if (!r || r.collapsed) return toast('칠할 곳을 먼저 드래그해 주세요');
      textNodesIn(r).forEach(n => {
        let s = 0, e = n.nodeValue.length;
        if (n === r.startContainer) s = r.startOffset;
        if (n === r.endContainer) e = r.endOffset;
        if (s >= e) return;
        let t = n;
        if (e < t.nodeValue.length) t.splitText(e);
        if (s > 0) t = t.splitText(s);
        const old = t.parentElement.closest('[data-hl]');
        if (old && old.textContent === t.nodeValue) {         // 이미 칠한 덩어리 → 색만 바꾸기/지우기
          if (color) { old.dataset.hl = color; old.style.background = color; } else old.replaceWith(...old.childNodes);
          return;
        }
        if (!color && !old) return;
        if (old) {   // 칠한 덩어리 일부 → 바깥으로 빼서 따로 칠하기
          const before = old.cloneNode(false), after = old.cloneNode(false);
          let hit = false;
          [...old.childNodes].forEach(c => { if (c === t) hit = true; else (hit ? after : before).appendChild(c); });
          if (before.childNodes.length) old.before(before);
          if (after.childNodes.length) old.after(after);
          old.replaceWith(t);
        }
        if (color) { const sp = document.createElement('span'); sp.dataset.hl = color; sp.style.background = color; t.before(sp); sp.appendChild(t); }
      });
      window.getSelection().removeAllRanges();
      keepDraft(); redraw();
    };
    // 💬 말풍선 달기 · 고치기
    const bubAsk = (cur = {}) => Modal.open({
      title: '💬 말풍선 메모',
      html: `<label class="md-field"><span>메모</span><textarea class="tx" name="note" rows="2" placeholder="말풍선에 쓸 메모">${escT(cur.note || '')}</textarea></label>
        <div class="xs-bubc">${Object.entries(BUB_COL).map(([k, v]) => `<label class="xs-chip"><input type="radio" name="bc" value="${k}" ${k === (cur.c || store.get('xp.bubC', 'white')) ? 'checked' : ''}><span><i style="background:${v.bg}"></i>${v.label}</span></label>`).join('')}</div>`,
      buttons: [...(cur.note ? [{ label: '🗑 말풍선 지우기', value: 'del', cls: 'white' }] : []), { label: '취소', value: null, cls: 'white' }, { label: '저장 ♡', value: 'form', cls: 'pink', primary: true }],
      focus: 'textarea'
    });
    $('#xsBub').addEventListener('mousedown', e => e.preventDefault());
    $('#xsBub').onclick = async () => {
      const r = selIn();
      if (!r) return toast('말풍선 달 글을 먼저 드래그해 주세요');
      const host = (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement).closest('.xs-bub');
      if (r.collapsed) {   // 커서만 → 이미 단 말풍선 고치기
        if (!host) return toast('말풍선 달 글을 먼저 드래그해 주세요');
        const all = [...ed.querySelectorAll(`.xs-bub[data-bid="${host.dataset.bid}"]`)];
        const v = await bubAsk({ note: host.dataset.note, c: host.dataset.bc });
        if (v === 'del') all.forEach(sp => sp.replaceWith(...sp.childNodes));
        else if (v && v.note.trim()) all.forEach(sp => { sp.dataset.note = v.note.trim(); sp.dataset.bc = v.bc; sp.title = '💬 ' + v.note.trim(); store.set('xp.bubC', v.bc); });
        else return;
        ed.normalize(); keepDraft(); redraw(); return;
      }
      const keep = r.cloneRange(), nodes = textNodesIn(keep);
      const v = await bubAsk();
      if (!v || v === 'del' || !v.note.trim()) return;
      store.set('xp.bubC', v.bc);
      const bid = 'b' + Date.now().toString(36);
      nodes.forEach(n => {
        let s0 = 0, e0 = n.nodeValue.length;
        if (n === keep.startContainer) s0 = keep.startOffset;
        if (n === keep.endContainer) e0 = keep.endOffset;
        if (s0 >= e0) return;
        let t = n;
        if (e0 < t.nodeValue.length) t.splitText(e0);
        if (s0 > 0) t = t.splitText(s0);
        const old = t.parentElement.closest('.xs-bub'); if (old) return;   // 이미 다른 말풍선이 있는 글자는 건너뛰기
        const sp = document.createElement('span'); sp.className = 'xs-bub';
        Object.assign(sp.dataset, { bid, note: v.note.trim(), bc: v.bc }); sp.title = '💬 ' + v.note.trim();
        t.before(sp); sp.appendChild(t);
      });
      window.getSelection().removeAllRanges();
      keepDraft(); redraw();
    };

    ov.querySelectorAll('[data-hl]').forEach(b => {
      if (!b.closest('.xs-row')) return;
      b.addEventListener('mousedown', e => e.preventDefault());       // 선택이 안 풀리게
      b.onclick = () => paint(b.dataset.hl);
    });

    // 커서·선택이 걸친 문단들
    const parasInSel = () => {
      const r = selIn(); if (!r) return [];
      return [...ed.children].filter(p => r.intersectsNode(p));
    };
    ov.querySelectorAll('.xs-k').forEach(b => {
      b.addEventListener('mousedown', e => e.preventDefault());
      b.onclick = () => {
        if (selIn()) tidy();                          // 줄로 안 감싸진 글자·몰래 붙은 글자색 정리부터
        const ps = parasInSel();
        if (!ps.length && b.dataset.k === 'memo') {   // 커서 없이 📝 메모 → 맨 끝에 새 메모 쪽지
          const m = document.createElement('p'); m.dataset.k = 'memo'; m.textContent = '메모'; ed.appendChild(m);
          const r = document.createRange(); r.selectNodeContents(m); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
          keepDraft(); redraw(); return;
        }
        if (!ps.length) return toast('바꿀 줄에 커서를 두고 눌러 주세요');
        ps.forEach(p => { if (p.dataset.k !== 'sep') p.dataset.k = b.dataset.k; });
        keepDraft(); redraw();
      };
    });
    // 📋 붙여넣기 · 🧹 전체 비우기
    const addRaw = t => {
      const add = toHtml(pasteParas(t));
      if (!ed.textContent.trim()) ed.innerHTML = add; else ed.insertAdjacentHTML('beforeend', add);
      keepDraft(); redraw(); ed.scrollTop = ed.scrollHeight;
    };
    $('#xsPaste').onclick = async () => {
      try { const t = await navigator.clipboard.readText(); if (!t.trim()) return toast('복사된 글이 없어요'); addRaw(t); toast('📋 붙여 넣었어요'); }
      catch (e) { ed.focus(); toast('이 브라우저에선 버튼이 안 돼요 · 글 칸을 길게 눌러 붙여넣기 해 주세요'); }
    };
    $('#xsWipe').onclick = async () => {
      if (!ed.textContent.trim()) return;
      if (!await Modal.confirm('글을 전부 지울까요?', { ok: '비우기' })) return;
      ed.innerHTML = ''; keepDraft(); redraw(); ed.focus();
    };
    $('[data-sep]').addEventListener('mousedown', e => e.preventDefault());
    $('[data-sep]').onclick = () => {
      const ps = parasInSel();
      const sep = document.createElement('p'); sep.dataset.k = 'sep'; sep.textContent = '♡';
      if (ps.length) ps[ps.length - 1].after(sep); else ed.appendChild(sep);
      keepDraft(); redraw();
    };

    /* --- 옵션 --- */
    ov.querySelectorAll('input[name=xsSize]').forEach(r => r.onchange = () => {
      opt.size = r.value; store.set('xp.size', opt.size);
      showRows();
      redraw();
    });
    ov.querySelectorAll('input[name=xsAlign]').forEach(r => r.onchange = () => { opt.align = r.value; store.set('xp.align', opt.align); ed.dataset.align = opt.align; redraw(); });
    const memoCss = () => { const c = MEMO_COL[opt.memo] || MEMO_COL.yellow; ed.style.setProperty('--xm-bg', c.bg); ed.style.setProperty('--xm-ln', c.line); };
    memoCss();
    ov.querySelectorAll('input[name=xsMemo]').forEach(r => r.onchange = () => { opt.memo = r.value; store.set('xp.memo', opt.memo); memoCss(); redraw(); });
    ed.dataset.align = opt.align;
    ov.querySelectorAll('input[name=xsStStyle]').forEach(r => r.onchange = () => {
      opt.stStyle = r.value; store.set('xp.stStyle', opt.stStyle);
      if (opt.stStyle === 'text' && !ed.textContent.trim()) refillStatus(); else redraw();
      showRows();
    });
    $('#xsTpl').onchange = e => { opt.tplFile = e.target.value; store.set('xp.tpl', opt.tplFile); redraw(); };
    $('#xsScale').onchange = e => { opt.scale = +e.target.value; store.set('xp.scale', opt.scale); redraw(); };
    $('#xsCssW').onchange = e => { opt.cssW = +e.target.value; store.set('xp.cssW', opt.cssW); redraw(); };
    const edFont = () => { ed.style.fontFamily = fontCss(opt.font) + ', sans-serif'; };
    $('#xsFont').onchange = e => { opt.font = e.target.value; store.set('xp.font', opt.font); edFont(); redraw(); };
    edFont();
    $('#xsFs').onchange = e => { opt.fs = +e.target.value; store.set('xp.fs', opt.fs); redraw(); };
    $('#xsFit').onchange = e => { opt.fit = e.target.checked; store.set('xp.fit', opt.fit ? '1' : '0'); redraw(); };

    const refillStatus = () => {
      if (!stList.length) return;
      if (opt.stStyle === 'tpl') { html.status = toHtml(statusParas(stList[stIdx], secOn)); ed.innerHTML = html.status; it.xpDraft = { body: html.body, status: html.status }; return redraw(); }
      ed.innerHTML = toHtml(statusParas(stList[stIdx], secOn));
      keepDraft(); redraw();
    };
    $('#xsSt').onchange = e => { stIdx = +e.target.value; refillStatus(); };
    ov.querySelectorAll('[data-sec]').forEach(c => c.onchange = () => {
      secOn[c.dataset.sec] = c.checked; store.setJson('xp.sec', secOn); refillStatus();
    });

    ov.querySelectorAll('.xs-tabs .subtab').forEach(b => b.onclick = () => { if (b.dataset.mode !== mode) setMode(b.dataset.mode); });

    /* --- 버튼 --- */
    const close = () => { clearTimeout(tm); keepDraft(); ov.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    $('.md-x').onclick = close;
    ov.addEventListener('mousedown', e => { if (e.target === ov) close(); });
    ov.querySelector('[data-act=close]').onclick = close;
    ov.querySelector('[data-act=reload]').onclick = async () => {
      if (!await Modal.confirm('지금 탭의 글을 처음 상태로 되돌릴까요?<br><small>고친 글·형광펜이 사라져요</small>', { ok: '되돌리기' })) return;
      ed.innerHTML = mode === 'body' ? (it.quickSrc != null ? toHtml(rawToParas(it.quickSrc)) : groupsHtml(collect(it))) : (stList.length ? toHtml(statusParas(stList[stIdx], secOn)) : '');
      keepDraft(); redraw();
    };
    ov.querySelector('[data-act=save]').onclick = async () => {
      await redraw();
      if (!canvases.length) return toast('그릴 글이 없어요');
      const name = (typeof Drawer !== 'undefined' ? Drawer.fullTitle(it) : '') || 'log';
      canvases.forEach((cv, n) => {
        const a = document.createElement('a');
        a.download = `발췌_${name.replace(/[\\/:*?"<>|]/g, '')}${mode === 'status' ? '_상태창' : ''}${canvases.length > 1 ? '_' + (n + 1) : ''}.png`;
        a.href = cv.toDataURL('image/png'); a.click();
      });
      toast('💾 PNG를 저장했어요!');
    };
    ov.querySelector('[data-act=copy]').onclick = async () => {
      await redraw();
      if (!canvases.length) return toast('그릴 글이 없어요');
      try {
        const blob = await new Promise(r => canvases[0].toBlob(r, 'image/png'));
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        toast(canvases.length > 1 ? '📋 첫 장을 복사했어요 (나머지는 PNG 저장으로)' : '📋 이미지를 복사했어요!');
      } catch (err) { toast('⚠️ 이 브라우저에선 이미지 복사가 안 돼요. PNG 저장을 써 주세요'); }
    };

    setMode(startMode);
    setTimeout(() => ed.focus(), 30);
  }

  /* 📸 서랍 없이 바로 발췌 (작업대 ⑤ 발췌하기) */
  function quick(text) {
    if (document.querySelector('.xs-ov')) return;                 // 이미 열려 있으면 그대로
    if (text == null) text = '';
    const saved = store.get('qx.html', ''), old = store.get('qx.text', '');
    const body = text ? toHtml(pasteParas(text)) : saved || (old ? toHtml(rawToParas(old)) : '');
    const it = { id: 'quick', base: '발췌', no: 1, text: '', edited: '', quickSrc: text || '', xpDraft: { body, status: '' } };
    return open(it, { mode: 'body' });
  }

  return { open, collect, quick, rawToParas };
})();
