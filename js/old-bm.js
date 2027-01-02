/* =========================================================
   📑 올린 글 형광펜 목록 고치기 (작업대 ② 편집 아래 임시 메뉴)
   티스토리 HTML 모드 글을 통째로 붙여 넣기 → 형광펜이 목록으로 쭉
   → 「목록에 넣기」 체크 · 제목 적기 → 📋 복사 → 티스토리 HTML 모드에 통째로 붙여 넣기
   다른 부분은 한 글자도 안 바꾸고, 형광펜 <span …> 여는 태그에 class="cl-bm" · data-bm 만 더하거나 빼요
   ========================================================= */
(function () {
  const btn = document.getElementById('obmOpen'); if (!btn) return;
  const css = document.createElement('style');
  css.textContent = `
  .obm-row{display:flex;flex-direction:column;gap:6px;padding:10px 12px;margin-bottom:8px;border:1px solid #e3edf6;border-radius:12px;background:#f8fbfe}
  .obm-row.on{border-color:#e8b4c8;background:#fff6fa}
  .obm-row label{display:flex;gap:8px;align-items:flex-start;cursor:pointer;font-size:12.5px;line-height:1.55}
  .obm-row label input{flex:none;margin-top:3px;accent-color:#e8a0bb}
  .obm-row .obm-tx{flex:1;min-width:0;word-break:break-all}
  .obm-row .obm-n{flex:none;color:#c79ab0;font-size:11px;margin-top:2px}
  .obm-row input.tx{width:100%;box-sizing:border-box;font-size:12px;padding:6px 10px}
  .obm-row:not(.on) input.tx,.obm-row:not(.on) .obm-cat{display:none}
  .obm-cat{display:flex;align-items:center;gap:6px;font-size:11px;color:#999}
  .obm-cat button{min-width:34px;padding:3px 8px;border:1px solid #e3e3e8;border-radius:99px;background:#fff;font-size:13px;cursor:pointer;color:#000}
  .obm-cat button.on{background:#fbe3f0;border-color:#e9bcd4;color:#c2558f}
  .obm-list{max-height:52vh;overflow:auto;margin:0 -4px;padding:0 4px}
  .obm-help{font-size:11.5px;color:#888;line-height:1.6;margin:0 0 10px}
  .obm-sum{font-size:12px;margin:0 0 10px}
  .obm-paste{width:100%;box-sizing:border-box;min-height:180px;font-size:11px}`;
  document.head.appendChild(css);

  const TAG = /<span\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi;   // 여는 <span …> 태그 (따옴표 속 > 는 건너뛰어요)
  const isHL = el => (el.classList.contains('hl-comment') || /background-color/i.test(el.getAttribute('style') || '')) && !el.classList.contains('xp');
  const unq = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

  // 여는 태그 하나 고치기: cl-bm 넣기/빼기 · data-bm 넣기/빼기
  function fixTag(tag, on, title, cat) {
    let t = tag.replace(/\s+data-bm\s*=\s*("[^"]*"|'[^']*')/i, '').replace(/\s+data-bmc\s*=\s*("[^"]*"|'[^']*')/i, '');
    const m = t.match(/\s+class\s*=\s*("([^"]*)"|'([^']*)')/i);
    let cls = m ? (m[2] ?? m[3]).split(/\s+/).filter(c => c && c !== 'cl-bm') : [];
    if (on) cls.push('cl-bm');
    if (m) t = t.replace(m[0], '');
    let add = cls.length ? ` class="${cls.join(' ')}"` : '';
    if (on && title) add += ` data-bm="${esc(title)}"`;
    if (on) add += ` data-bmc="${esc(cat || '☆')}"`;   // ♡ ☆ ♪ 분류 (01/02)
    return t.replace(/^<span/i, '<span' + add);
  }

  let src = '', items = [];   // items: {tag 번호, 글, 체크, 제목}

  function read(html) {
    const tags = html.match(TAG) || [];
    const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
    const spans = [...doc.body.querySelectorAll('span')];
    if (spans.length !== tags.length) return null;   // 세는 게 어긋나면 위험하니까 멈춰요
    const out = [];
    spans.forEach((s, i) => {
      if (!isHL(s)) return;
      const c = s.cloneNode(true); c.querySelectorAll('.hl-popup').forEach(x => x.remove());
      const text = c.textContent.replace(/\s+/g, ' ').trim(); if (!text) return;
      out.push({ i, text, on: s.classList.contains('cl-bm'), title: s.getAttribute('data-bm') || '', cat: s.getAttribute('data-bmc') || '☆' });
    });
    return out;
  }

  function build() {
    let k = -1;
    const idx = new Map(items.map(it => [it.i, it]));
    return src.replace(TAG, tag => { k++; const it = idx.get(k); return it ? fixTag(tag, it.on, it.title.trim(), it.cat) : tag; });
  }

  function open() {
    const ov = document.createElement('div'); ov.className = 'md-overlay';
    ov.innerHTML = `<div class="md-box wide" role="dialog" aria-modal="true">${window.MD_DECO || ''}
      <div class="md-t"><span>📑 올린 글 형광펜 목록 고치기</span><button class="md-x" aria-label="닫기">✕</button></div>
      <div class="md-b"></div><div class="md-f"></div></div>`;
    document.body.appendChild(ov);
    const b = ov.querySelector('.md-b'), f = ov.querySelector('.md-f');
    const close = () => ov.remove();
    ov.querySelector('.md-x').onclick = close;
    ov.addEventListener('click', e => { if (e.target === ov) close(); });

    function step1() {
      b.innerHTML = `<p class="obm-help">티스토리 글 수정 → <b>HTML 모드</b> → 전체 선택해서 복사한 걸 여기에 붙여 넣어 주세요 ♪</p>
        <textarea class="tx obm-paste" placeholder="<p>…</p> 처럼 생긴 글을 통째로"></textarea>`;
      f.innerHTML = `<button class="btn" data-a="paste">📋 붙여넣기</button><button class="btn pink" data-a="find">🖍 형광펜 찾기</button>`;
      const ta = b.querySelector('textarea'); ta.value = src; setTimeout(() => ta.focus(), 30);
      f.querySelector('[data-a=paste]').onclick = async () => { try { ta.value = await navigator.clipboard.readText(); } catch (e) { toast('⚠️ 칸을 길게 눌러 붙여 넣어 주세요'); } };
      f.querySelector('[data-a=find]').onclick = () => {
        const v = ta.value; if (!v.trim()) return toast('글을 먼저 붙여 넣어 주세요 ♪');
        const r = read(v);
        if (r === null) return toast('⚠️ 글 모양을 못 읽었어요 (HTML 모드에서 복사했는지 봐 주세요)');
        if (!r.length) return toast('이 글엔 형광펜이 없어요');
        src = v; items = r; step2();
      };
    }

    function step2() {
      const n = () => items.filter(x => x.on).length;
      b.innerHTML = `<p class="obm-sum">형광펜 <b>${items.length}</b>곳 · 목록에 넣은 곳 <b class="obm-cnt">${n()}</b>곳</p>
        <p class="obm-help">넣을 곳만 체크 · 제목은 비우면 칠한 문장 그대로 보여요</p>
        <div class="obm-list">${items.map((it, k) => `<div class="obm-row${it.on ? ' on' : ''}" data-k="${k}">
          <label><input type="checkbox"${it.on ? ' checked' : ''}><span class="obm-n">${String(k + 1).padStart(2, '0')}</span><span class="obm-tx">${esc(it.text)}</span></label>
          <input class="tx" type="text" placeholder="목록에 보일 제목 (비워도 돼요)" value="${esc(it.title)}">
          <div class="obm-cat"><span>분류</span>${['♡', '☆', '♪'].map(c => `<button type="button" data-c="${c}" class="${it.cat === c ? 'on' : ''}">${c}</button>`).join('')}</div></div>`).join('')}</div>`;
      f.innerHTML = `<button class="btn" data-a="back">↩ 다시 붙여넣기</button><button class="btn pink" data-a="copy">📋 고친 HTML 복사</button>`;
      b.querySelectorAll('.obm-row').forEach(row => {
        const it = items[+row.dataset.k];
        row.querySelector('input[type=checkbox]').onchange = e => { it.on = e.target.checked; row.classList.toggle('on', it.on); b.querySelector('.obm-cnt').textContent = n(); };
        row.querySelector('input.tx').oninput = e => { it.title = e.target.value; };
        row.querySelectorAll('.obm-cat button').forEach(bt => bt.onclick = () => { it.cat = bt.dataset.c; row.querySelectorAll('.obm-cat button').forEach(x => x.classList.toggle('on', x === bt)); });
      });
      f.querySelector('[data-a=back]').onclick = step1;
      f.querySelector('[data-a=copy]').onclick = async () => {
        toast(await copyText(build()) ? '📋 복사 완료! 티스토리 HTML 모드에서 전체 선택 → 붙여 넣으세요 ♪' : '⚠️ 복사 실패');
      };
    }
    step1();
  }
  btn.onclick = open;
  window.OldBm = { fixTag, read: h => read(h), build: (h, its) => { src = h; items = its; return build(); } };   // 시험용
})();
