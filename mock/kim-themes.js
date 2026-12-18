/* =========================================================
   🔒 機密文書 새 디자인 시안 — B
   mock-kim.html 이 parseKimitsu 결과(o)를 넘겨주면 HTML 을 돌려줘요
   ========================================================= */
(function () {
  const sec = (o, k) => ((o.docs[0] || { secs: [] }).secs.find(s => s.key === k) || { lines: [] }).lines;
  const pipe = l => l.split(/\s*\|\s*/);
  const arrow = l => l.split(/\s*(?:→|->)\s*/);
  const kv = (L, k) => (L.find(l => l.replace(/\s/g, '').startsWith(k)) || '').replace(/^[^:：]*[:：]\s*/, '');
  const lvOf = s => /위험/.test(s) ? ['危険', '위험'] : /경계/.test(s) ? ['警戒', '경계'] : s ? ['要注意', '요주의'] : null;
  // 이긴 쪽 찾기: 「○○가 승리」 앞에 나온 낱말이 A/B 끝 낱말과 같으면 그쪽
  const winner = (ab, tx) => { const pre = tx.split(/승리|이겼|이김|우세/)[0], last = s => (s || '').trim().split(/\s+/).pop(); return ab.map(s => !!last(s) && pre.includes(last(s))); };
  const meters = L => { const r = L.map(l => l.match(/^(.+?)\s*[:：]\s*(\d+)\s*\/\s*100\s*(?:\|\s*(.*))?$/)).filter(Boolean); const mx = Math.max(...r.map(m => +m[2])); return r.map(m => ({ n: m[1], v: +m[2], c: m[3] || '', top: +m[2] === mx })); };
  const ATT = ['안정형', '불안형', '회피형', '혼란형'];

  function B(o, K, opt) {
    const { kInl: I, kEsc: E } = K, H = o.head, lv = lvOf((H['위험등급'] || '').trim());
    const doc = o.docs[0] || { name: '', secs: [] };
    const kb = L => (L.join('').length * 3 / 1024).toFixed(1) + ' KB';
    // 타임라인 자: 분석 범위의 T번호 처음~끝 · 변곡점 턴에 표시
    const rt = (H['분석범위'] || '').match(/T(\d+)\s*[~〜-]\s*T?(\d+)/), tp = sec(o, '변곡점').map(l => +((l.match(/T(\d+)/) || [])[1])).filter(Boolean);
    let ruler = '';
    if (rt) { const a = +rt[1], b = +rt[2], pos = t => ((t - a) / Math.max(1, b - a) * 100).toFixed(1) + '%';
      ruler = `<span class="s">T${a}</span><span class="e">T${b}</span>` + tp.map(t => `<i style="left:${pos(t)}" title="T${t}"></i>`).join(''); }
    let NM = '';   // 지금 그리는 칸의 한글 이름 → 상자 오른쪽 위에
    const P = (name, ext, L, inner, wide) => `<div class="kvb-p${wide ? ' w' : ''}" id="kvb-${name}"><div class="kvb-h"><span>${name}${ext ? '.' + ext : ''}</span><small>${E(NM)}</small></div><div class="kvb-c">${inner}</div></div>`;
    // 머리표 + 굵은 줄 + 설명 (머리표와 첫 줄 높이를 맞춰요)
    const row = (tag, b, p, lab) => `<div class="kvb-it kvb-row${lab ? ' lab' : ''}"><span>${tag}</span><div>${b ? `<b>${b}</b>` : ''}${p ? `<p>${p}</p>` : ''}</div></div>`;
    // 세 칸(하지 않은 것 · 무의식 신호 · 거짓말) 공통 — 모양은 opt.three 로 골라요 · em: 두 번째 줄을 진하게 (거짓말)
    const three = (items, k1, k2, em) => {
      const A = it => `<p class="a${em ? ' m' : ''}">${it.a}</p>`, Bq = it => `<p class="b${em ? '' : ' m'}">${it.b}</p>`;
      if (opt.three === 'tbl') return `<table class="kvb-tw"><tr><th>${k1}</th><th>${k2}</th></tr>` + items.map(it => `<tr><td>${A(it)}</td><td>${Bq(it)}</td></tr>`).join('') + '</table>';
      if (opt.three === 'card') return '<div class="kvb-cds">' + items.map(it => `<div class="kvb-cd"><div class="t"><small>${k1}</small>${A(it)}</div><div class="u"><small>${k2}</small>${Bq(it)}</div></div>`).join('') + '</div>';
      if (opt.three === 'flow') return '<div class="kvb-cds">' + items.map(it => `<div class="kvb-fl"><div><small>${k1}</small>${A(it)}</div><i>→</i><div class="u"><small>${k2}</small>${Bq(it)}</div></div>`).join('') + '</div>';
      return items.map(it => `<div class="kvb-it kvb-qt"><blockquote><small>${k1}</small>${A(it)}</blockquote><div class="u"><small>${k2}</small>${Bq(it)}</div></div>`).join('');   // quote
    };
    const R = {
      '한줄총평': L => P('Notes', 'txt', L, `<span class="kvb-note">Summary</span><p class="kvb-it">${L.map(I).join(' ')}</p>`, 1),
      '변곡점': L => P('Turning', 'log', L.length + ' points', L.map(l => { const c = pipe(l); return row(I(c[0]), I(c[1] || ''), I(c.slice(2).join(' '))); }).join(''), 1),
      '감정지표': L => P('Emotion', 'dat', 'stat', meters(L).map(m => `<details class="kvb-skd"><summary class="kvb-sk${m.top ? ' top' : ''}"><span>${E(m.n)}</span><span class="g"><i style="width:${Math.min(100, m.v)}%"></i></span><em>${m.v}%</em></summary>${m.c ? `<p>${I(m.c)}</p>` : ''}</details>`).join('') + '<div class="kvb-hint">▸ 누르면 코멘트</div>'),
      '핵심욕구와두려움': L => P('Want_Fear', 'ini', 'cfg', `<table class="kvb-ini"><tr><th>want</th><td>${I(kv(L, '욕구'))}</td></tr><tr><th>fear</th><td>${I(kv(L, '두려움'))}</td></tr></table>`),
      '핵심심리': L => P('Core', 'txt', L, L.filter(l => l.includes('|')).map((l, j) => { const c = pipe(l); return row('0' + (j + 1), I(c[0]), I(c.slice(1).join(' '))); }).join(''), 1),
      '내면의충돌': L => P('Conflict', 'cmp', L.length + ' cases', L.map(l => { const c = pipe(l), ab = c[0].split(/\s+vs\.?\s+/i), tx = c.slice(1).join(' '), w = winner(ab, tx);
        return `<div class="kvb-it kvb-vs"><div class="ab"><span class="${w[0] ? 'win' : ''}">${I(ab[0] || '')}</span><i>vs</i><span class="${w[1] ? 'win' : ''}">${I(ab[1] || '')}</span></div><p>${I(tx)}</p></div>`; }).join(''), 1),
      '방어기제': L => P('Defense', 'sys', L.length + ' active', L.map(l => { const c = pipe(l); return row(I(c[0]), '', I(c.slice(1).join(' ')), 1); }).join('')),
      '애착유형': L => { const c = pipe(L[0] || ''); return P('Attach', 'cfg', 'radio', `<div class="kvb-it"><div class="kvb-rad">${ATT.map(t => `<span class="${(c[0] || '').includes(t) ? 'on' : ''}">${t}</span>`).join('')}</div><p>${I(c.slice(1).join(' '))}</p></div>`); },
      '하지않은것': L => P('Undone', 'tmp', L, three(L.map(l => { const c = pipe(l); return { a: I(c[0]), b: I(c.slice(1).join(' ')) }; }), '안 한 것', '보여 주는 것')),
      '무의식신호': L => P('Signal', 'bmp', L, three(L.map(l => { const c = pipe(l); return { a: I(c[0]), b: I(c.slice(1).join(' ')) }; }), '신호', '드러내는 것')),
      '스스로에게하는거짓말': L => P('Lies', 'bak', L, three(L.map(l => { const c = arrow(l); return { a: I(c[0]), b: I(c.slice(1).join(' → ')) }; }), '명분', '진실', 1)),
      '만약': L => P('IF', 'sim', 'simulate', L.map(l => { const c = arrow(l); return `<div class="kvb-it kvb-if"><b>${I(c[0])}</b><p>${I(c.slice(1).join(' → '))}</p></div>`; }).join('')),
      '호감도': L => P('Affection', 'ini', 'status', '<table class="kvb-ini">' + L.map(l => { const m = l.match(/^(.+?)\s*[:：]\s*(.*)$/); return m ? `<tr><th>${E(m[1])}</th><td>${I(m[2])}</td></tr>` : `<tr><td colspan="2">${I(l)}</td></tr>`; }).join('') + '</table>', 1),
      '분석관소견': L => P('Analyst', 'memo', L, L.map(l => `<p class="kvb-it">${I(l)}</p>`).join(''), 1),
      '처방': L => { const d = (H['제목'] || '').match(/(\d+)月\s*(\d+)日/) || [];
        return `<div class="kvb-p w" id="kvb-Rx"><div class="kvb-h"><span>Prescription</span><small>${E(NM)}</small></div><div class="kvb-rx"><div>
          <div class="kvb-rxh"><b>Rx.</b><span>処方箋 · 처방전</span><em>No.${d[1] ? d[1].padStart(2, '0') + d[2].padStart(2, '0') : '----'}</em></div>
          <p>${L.map(I).join(' ')}</p>
          <div class="kvb-rxf"><span>쿄냐연구소 심리분석실</span><span class="kvb-seal">分析<br>済</span></div></div></div></div>`; }
    };
    // Notes(총평)를 맨 위에 · 나머지는 양식 순서대로 (두 개씩 둘 땐 빈자리를 채워요)
    const secs = doc.secs.slice().sort((a, b) => (b.key === '한줄총평') - (a.key === '한줄총평'));
    const panels = secs.map(s => (NM = s.name, R[s.key]) ? R[s.key](s.lines) : P(s.name.replace(/\s/g, ''), 'txt', s.lines, s.lines.map(l => `<p class="kvb-it">${I(l)}</p>`).join(''), 1)).join('');
    const stage = kv(sec(o, '호감도'), '현재단계');
    const ids = [...panels.matchAll(/id="kvb-([^"]+)"/g)].map(m => m[1]);
    const files = secs.map((s, i) => `<li><a data-go="kvb-${ids[i]}">${E(s.name)}</a></li>`).join('');
    return `<div class="kvb" data-font="${opt.font}" data-color="${opt.color}" data-bg="${opt.bg}" data-lay="${opt.lay}">
      <div class="kvb-tabs">${o.docs.map((d, i) => `<span class="${i ? '' : 'on'}">${E(d.name)}</span>`).join('')}</div>
      ${rt ? `<div class="kvb-rl"><b>Timeline</b><div class="kvb-rul">${ruler}</div></div>` : ''}
      <div class="kvb-body">
        <aside class="kvb-side">
          <div class="kvb-pic"><b>?</b>SUBJECT<br>photo.bmp</div>
          <div><table class="kvb-info">
            <tr><th>name</th><td>사쿠라바 쿄헤이</td></tr>
            <tr><th>case</th><td>${I(H['제목'] || '')}</td></tr>
            <tr><th>range</th><td>${I(H['분석범위'] || '-')}</td></tr>
            ${lv ? `<tr><th>level</th><td><span class="kvb-lv">${lv[0]} ${lv[1]}</span></td></tr>` : ''}
            ${stage ? `<tr><th>stage</th><td>${I(stage)}</td></tr>` : ''}
          </table>
          ${opt.toc === 'on' ? `<details class="kvb-toc"><summary>目次 · 목차<small></small></summary><ol>${files}</ol></details>` : ''}</div>
        </aside>
        <div class="kvb-grid">${panels}</div>
      </div>
      <div class="kvb-st"><span>KYONYA LAB · 無断閲覧禁止</span><span>${doc.secs.length} files</span></div></div>`;
  }

  window.KV = { B };
  // 목차 누르면 그 칸으로
  document.addEventListener('click', e => { const a = e.target.closest('.kvb [data-go]'); if (!a) return; const t = document.getElementById(a.dataset.go); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
})();
