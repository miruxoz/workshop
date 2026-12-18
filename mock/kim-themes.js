/* =========================================================
   🔒 機密文書 새 디자인 시안 — A 타자기 · B 윈도우
   mock-kim.html 이 parseKimitsu 결과(o)를 넘겨주면 HTML 을 돌려줘요
   ========================================================= */
(function () {
  const sec = (o, k) => ((o.docs[0] || { secs: [] }).secs.find(s => s.key === k) || { lines: [] }).lines;
  const pipe = l => l.split(/\s*\|\s*/);
  const arrow = l => l.split(/\s*(?:→|->)\s*/);
  const kv = (L, k) => (L.find(l => l.replace(/\s/g, '').startsWith(k)) || '').replace(/^[^:：]*[:：]\s*/, '');
  const lvOf = s => /위험/.test(s) ? ['危険', '위험', 'hi'] : /경계/.test(s) ? ['警戒', '경계', 'md'] : s ? ['要注意', '요주의', 'lo'] : null;
  // 이긴 쪽 찾기: 「○○가 승리」 앞에 나온 낱말이 A/B 끝 낱말과 같으면 그쪽
  const winner = (ab, tx) => { const pre = tx.split(/승리|이겼|이김|우세/)[0], last = s => (s || '').trim().split(/\s+/).pop(); return ab.map(s => !!last(s) && pre.includes(last(s))); };
  const meters = L => { const r = L.map(l => l.match(/^(.+?)\s*[:：]\s*(\d+)\s*\/\s*100\s*(?:\|\s*(.*))?$/)).filter(Boolean); const mx = Math.max(...r.map(m => +m[2])); return r.map(m => ({ n: m[1], v: +m[2], c: m[3] || '', top: +m[2] === mx })); };
  const ATT = ['안정형', '불안형', '회피형', '혼란형'];
  const EN = { '변곡점': 'turning point', '감정지표': 'emotion meter', '핵심심리': 'core psyche', '핵심욕구와두려움': 'want & fear', '내면의충돌': 'inner conflict', '방어기제': 'defense', '애착유형': 'attachment', '하지않은것': 'not done', '무의식신호': 'unconscious', '스스로에게하는거짓말': 'self-lies', '만약': 'what if', '호감도': 'affection', '분석관소견': 'important', '처방': 'prescription', '한줄총평': 'summary' };

  /* ===================== A · 타자기 ===================== */
  function A(o, K, opt) {
    const { kInl: I, kEsc: E } = K, H = o.head, lv = lvOf((H['위험등급'] || '').trim());
    const doc = o.docs[0] || { name: '', secs: [] };
    const ti = (H['제목'] || '').match(/^(\S+月\s*\S+日)\s*(.*)$/) || [0, '', H['제목'] || ''];
    const rg = I(H['분석범위'] || '').replace(/(\d{1,2}:\d{2})/g, '<mark>$1</mark>');
    const R = {
      '변곡점': L => L.map(l => { const c = pipe(l); return `<div class="kva-row"><span class="kva-t">${I(c[0])}</span><b>${I(c[1] || '')}</b><p>${I(c.slice(2).join(' '))}</p></div>`; }).join(''),
      '감정지표': L => meters(L).map(m => `<div class="kva-bar${m.top ? ' top' : ''}"><span>${E(m.n)}</span><span class="g"><i style="width:${Math.min(100, m.v)}%"></i></span><em>${m.v}</em>${m.c ? `<p>${I(m.c)}</p>` : ''}</div>`).join(''),
      '핵심심리': L => L.filter(l => l.includes('|')).map((l, j) => { const c = pipe(l); return `<div class="kva-core"><h3><i>No.${j + 1}</i>${I(c[0])}</h3><p>${I(c.slice(1).join(' '))}</p></div>`; }).join(''),
      '핵심욕구와두려움': L => `<div class="kva-2"><div class="kva-box"><h4>WANT :<small>욕구</small></h4><p>${I(kv(L, '욕구'))}</p></div><div class="kva-box"><h4>FEAR :<small>두려움</small></h4><p>${I(kv(L, '두려움'))}</p></div></div>`,
      '내면의충돌': L => L.map(l => { const c = pipe(l), ab = c[0].split(/\s+vs\.?\s+/i), tx = c.slice(1).join(' '), w = winner(ab, tx);
        return `<div class="kva-vs"><div class="ab"><span class="${w[0] ? 'win' : ''}">${I(ab[0] || '')}</span><i>— VS —</i><span class="${w[1] ? 'win' : ''}">${I(ab[1] || '')}</span></div><p>${I(tx)}</p></div>`; }).join(''),
      '방어기제': L => L.map(l => { const c = pipe(l); return `<div class="kva-dm"><span class="kva-tag">${I(c[0])}</span><p>${I(c.slice(1).join(' '))}</p></div>`; }).join(''),
      '애착유형': L => { const c = pipe(L[0] || ''); return `<div class="kva-at">${ATT.map(t => `<span class="${(c[0] || '').includes(t) ? 'on' : ''}">${t}</span>`).join('')}</div><p>${I(c.slice(1).join(' '))}</p>`; },
      '하지않은것': L => L.map(l => { const c = pipe(l); return `<div class="kva-row kva-no"><s>${I(c[0])}</s><p>${I(c.slice(1).join(' '))}</p></div>`; }).join(''),
      '무의식신호': L => L.map(l => { const c = pipe(l); return `<div class="kva-row kva-sig"><b>${I(c[0])}</b><p>${I(c.slice(1).join(' '))}</p></div>`; }).join(''),
      '스스로에게하는거짓말': L => L.map(l => { const c = arrow(l); return `<div class="kva-row kva-lie"><p class="say">${I(c[0])}</p><p class="real">${I(c.slice(1).join(' → '))}</p></div>`; }).join(''),
      '만약': L => L.map(l => { const c = arrow(l); return `<div class="kva-row kva-if"><span class="c">if (</span> ${I(c[0])} <span class="c">) {</span><p>${I(c.slice(1).join(' → '))}</p><span class="c">}</span></div>`; }).join(''),
      '호감도': L => '<dl class="kva-dl">' + L.map(l => { const m = l.match(/^(.+?)\s*[:：]\s*(.*)$/); return m ? `<dt>${E(m[1])}</dt><dd>${I(m[2])}</dd>` : `<dd>${I(l)}</dd>`; }).join('') + '</dl>'
    };
    let n = 0, body = '', toc = [];
    doc.secs.forEach(s => {
      n++; const id = 'kva-' + n, no = ('0' + n).slice(-2);
      toc.push(`<a data-go="${id}">${no} ${E(s.name)}</a>`);
      if (s.key === '분석관소견') { body += `<section class="kva-imp" id="${id}"><h2>IMPORTANT</h2><span class="sub">${no} · ${E(s.name)}</span>${s.lines.map(l => `<p>${I(l)}</p>`).join('')}</section>`; return; }
      if (s.key === '처방') { body += `<section class="kva-s" id="${id}"><span class="kva-tag">${no} · prescription</span><h2>${E(s.name)}</h2></section><div class="kva-rx"><b>Rx.</b>${s.lines.map(l => `<p>${I(l)}</p>`).join('')}</div>`; return; }
      if (s.key === '한줄총평') { body += `<section class="kva-tot" id="${id}"><span class="kva-tag">${no} · summary</span><p style="margin-top:12px">“ ${s.lines.map(I).join(' ')} ”</p></section>`; return; }
      const f = R[s.key];
      body += `<section class="kva-s" id="${id}"><span class="kva-tag">${no} · ${E(EN[s.key] || s.name)}</span><h2>${E(s.name)}</h2>${f ? f(s.lines) : s.lines.map(l => `<p>${I(l)}</p>`).join('')}</section>`;
    });
    return `<div class="kva" data-font="${opt.font}">
      <div class="kva-ban">CONFIDENTIAL FILE · 무단 열람 금지 ✕ 쿄냐연구소 심리분석실 →</div>
      <div class="kva-nav"><span class="kva-logo">Kyonya Lab</span>${lv ? `<span class="kva-lv ${lv[2]}">${lv[0]} · ${lv[1]}</span>` : ''}</div>
      <header class="kva-hero"><span class="kva-tag">psychological report</span><h1>Confidential</h1><p class="kva-jp">機密文書 · ${E(doc.name)}</p>
        <p class="kva-ti"><small>${E(ti[1])}</small>${I(ti[2])}</p>
        <p class="kva-rg">분석 범위 · ${rg}</p>
        <span class="kva-pill">대상 · 사쿠라바 쿄헤이 ♡ →</span></header>
      ${opt.toc === 'on' ? `<nav class="kva-toc">${toc.join('')}</nav>` : ''}
      ${body}
      <div class="kva-foot"><span>KYONYA LAB · 機密</span><span>無断閲覧禁止</span></div></div>`;
  }

  /* ===================== B · 윈도우 ===================== */
  function B(o, K, opt) {
    const { kInl: I, kEsc: E } = K, H = o.head, lv = lvOf((H['위험등급'] || '').trim());
    const doc = o.docs[0] || { name: '', secs: [] };
    const kb = L => (L.join('').length * 3 / 1024).toFixed(1) + ' KB';
    // 타임라인 자: 분석 범위의 T번호 처음~끝 · 변곡점 턴에 분홍 표시
    const rt = (H['분석범위'] || '').match(/T(\d+)\s*[~〜-]\s*T?(\d+)/), tp = sec(o, '변곡점').map(l => +((l.match(/T(\d+)/) || [])[1])).filter(Boolean);
    let ruler = '';
    if (rt) { const a = +rt[1], b = +rt[2], pos = t => ((t - a) / Math.max(1, b - a) * 100).toFixed(1) + '%';
      ruler = `<span style="left:3%">T${a}</span><span style="left:50%">T${Math.round((a + b) / 2)}</span><span style="left:96%">T${b}</span>` + tp.map(t => `<i style="left:${pos(t)}" title="T${t}"></i>`).join(''); }
    const P = (name, ext, L, inner, wide) => `<div class="kvb-p${wide ? ' w' : ''}" id="kvb-${name}"><div class="kvb-h"><span>${name}.${ext}</span><small>${typeof L === 'string' ? L : kb(L)}</small></div><div class="kvb-c">${inner}</div></div>`;
    const R = {
      '한줄총평': L => P('Notes', 'txt', L, `<span class="kvb-note">Summary</span><p>${L.map(I).join(' ')}</p>`, 1),
      '변곡점': L => P('Turning', 'log', L.length + ' points', L.map(l => { const c = pipe(l); return `<div class="kvb-ln"><span>${I(c[0])}</span><div><b>${I(c[1] || '')}</b><p>${I(c.slice(2).join(' '))}</p></div></div>`; }).join(''), 1),
      '감정지표': L => P('Emotion', 'dat', 'stat', meters(L).map(m => `<details class="kvb-skd"><summary class="kvb-sk${m.top ? ' top' : ''}"><span>${E(m.n)}</span><span class="g"><i style="width:${Math.min(100, m.v)}%"></i></span><em>${m.v}%</em></summary>${m.c ? `<p>${I(m.c)}</p>` : ''}</details>`).join('') + '<div class="kvb-hint">▸ 누르면 코멘트</div>'),
      '핵심욕구와두려움': L => P('Status', 'ini', 'cfg', `<table class="kvb-ini"><tr><th>want</th><td>${I(kv(L, '욕구'))}</td></tr><tr><th>fear</th><td>${I(kv(L, '두려움'))}</td></tr></table>`),
      '핵심심리': L => P('Core', 'txt', L, L.filter(l => l.includes('|')).map((l, j) => { const c = pipe(l); return `<div class="kvb-ln"><span>0${j + 1}</span><div><b>${I(c[0])}</b><p>${I(c.slice(1).join(' '))}</p></div></div>`; }).join(''), 1),
      '내면의충돌': L => P('Conflict', 'cmp', L.length + ' cases', L.map(l => { const c = pipe(l), ab = c[0].split(/\s+vs\.?\s+/i), tx = c.slice(1).join(' '), w = winner(ab, tx);
        return `<div class="kvb-vs"><div class="ab"><span class="${w[0] ? 'win' : ''}">${I(ab[0] || '')}</span><i>vs</i><span class="${w[1] ? 'win' : ''}">${I(ab[1] || '')}</span></div><p>${I(tx)}</p></div>`; }).join(''), 1),
      '방어기제': L => P('Defense', 'sys', L.length + ' active', L.map(l => { const c = pipe(l); return `<div class="kvb-ln"><span>${I(c[0])}</span><p>${I(c.slice(1).join(' '))}</p></div>`; }).join('')),
      '애착유형': L => { const c = pipe(L[0] || ''); return P('Attach', 'cfg', 'radio', `<div class="kvb-rad">${ATT.map(t => `<span class="${(c[0] || '').includes(t) ? 'on' : ''}">${t}</span>`).join('')}</div><p>${I(c.slice(1).join(' '))}</p>`); },
      '하지않은것': L => P('Undone', 'tmp', 'trash', L.map(l => { const c = pipe(l); return `<div class="kvb-del"><s>${I(c[0])}</s><p>${I(c.slice(1).join(' '))}</p></div>`; }).join('')),
      '무의식신호': L => P('Signal', 'bmp', L.length + ' frames', L.map(l => { const c = pipe(l); return `<div class="kvb-ln"><span>◉</span><div><b>${I(c[0])}</b><p>${I(c.slice(1).join(' '))}</p></div></div>`; }).join('')),
      '스스로에게하는거짓말': L => P('Lies', 'bak', 'backup', L.map(l => { const c = arrow(l); return `<div class="kvb-lie"><p class="say">${I(c[0])}</p><p class="real">${I(c.slice(1).join(' → '))}</p></div>`; }).join('')),
      '만약': L => P('IF', 'sim', 'simulate', L.map(l => { const c = arrow(l); return `<div class="kvb-btnrow"><b>▶ ${I(c[0])}</b><p>${I(c.slice(1).join(' → '))}</p></div>`; }).join('')),
      '호감도': L => P('Affection', 'ini', 'status', '<table class="kvb-ini">' + L.map(l => { const m = l.match(/^(.+?)\s*[:：]\s*(.*)$/); return m ? `<tr><th>${E(m[1])}</th><td>${I(m[2])}</td></tr>` : `<tr><td colspan="2">${I(l)}</td></tr>`; }).join('') + '</table>'),
      '분석관소견': L => P('Analyst', 'memo', L, L.map(l => `<p>${I(l)}</p>`).join(''), 1),
      '처방': L => `<div class="kvb-p w" id="kvb-Rx"><div class="kvb-pl"><div class="t"><span>Rx.exe</span><span>□ ✕</span></div><div class="b"><p>${L.map(I).join(' ')}</p><div class="ctl"><i>|◀</i><i>▶</i><i>❚❚</i><i>▶|</i></div></div></div></div>`
    };
    // Notes.txt(총평)를 맨 위에 · 나머지는 양식 순서대로
    const secs = doc.secs.slice().sort((a, b) => (b.key === '한줄총평') - (a.key === '한줄총평'));
    const panels = secs.map(s => R[s.key] ? R[s.key](s.lines) : P(s.name.replace(/\s/g, ''), 'txt', s.lines, s.lines.map(l => `<p>${I(l)}</p>`).join(''), 1)).join('');
    const stage = kv(sec(o, '호감도'), '현재단계');
    const files = secs.map(s => `<a data-go="kvb-${(R[s.key] ? (R[s.key](s.lines).match(/id="kvb-([^"]+)"/) || [])[1] : s.name.replace(/\s/g, ''))}">${E(s.name)}</a>`).join('');
    return `<div class="kvb" data-font="${opt.font}">
      <div class="kvb-tb"><h1>機密文書 (｀・ω・´)</h1><span class="kvb-btn"><i>_</i><i>□</i><i>✕</i></span></div>
      <div class="kvb-tabs">${o.docs.map((d, i) => `<span class="${i ? '' : 'on'}">${E(d.name)}</span>`).join('')}</div>
      ${rt ? `<div class="kvb-rl"><b>Timeline</b><div class="kvb-rul">${ruler}</div></div>` : ''}
      <div class="kvb-body">
        <aside class="kvb-side">
          <div class="kvb-pic"><b>?</b>SUBJECT<br>photo.bmp</div>
          <div><div class="kvb-sel"><span>Subject</span><span>∨</span></div>
          <table class="kvb-info">
            <tr><th>name</th><td>사쿠라바 쿄헤이</td></tr>
            <tr><th>case</th><td>${I(H['제목'] || '')}</td></tr>
            <tr><th>range</th><td>${I(H['분석범위'] || '-')}</td></tr>
            ${lv ? `<tr><th>level</th><td><span class="kvb-lv">${lv[0]} ${lv[1]}</span></td></tr>` : ''}
            ${stage ? `<tr><th>stage</th><td>${I(stage)}</td></tr>` : ''}
          </table>
          ${opt.toc === 'on' ? `<div class="kvb-tags">${files}</div>` : ''}</div>
        </aside>
        <div class="kvb-grid">${panels}</div>
      </div>
      <div class="kvb-st"><span>KYONYA LAB · 無断閲覧禁止</span><span>${doc.secs.length} files</span></div></div>`;
  }

  window.KV = { A, B };
  // 목차 누르면 그 칸으로
  document.addEventListener('click', e => { const a = e.target.closest('.kva [data-go], .kvb [data-go]'); if (!a) return; const t = document.getElementById(a.dataset.go); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
})();
