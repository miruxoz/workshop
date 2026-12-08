/* =========================================================
   📮 메일 책상 (mail-desk.html)
   ---------------------------------------------------------
   ① 종류 고르기 → 메일 ㅇㅇㄷ 복사 → 롤플 AI
   ② AI 결과를 붙여 넣으면 메일마다 「제목 / 태그 / 본문」으로 나눠서 하나씩 복사
   ③ 티스토리 メール 카테고리에 글로 올리면 쿄냐메일에 떠요
   ========================================================= */
(() => {
  const $ = id => document.getElementById(id);
  const KEY = 'maildesk';
  const TYPES = {
    letter: { ic: '💌', name: '편지', desc: '쿄헤이 → 세이 · 긴 편지 · 📎 사진 첨부 · 추신' },
    fan:    { ic: '💐', name: '팬레터', desc: '팬 → 쿄헤이 (to:kyohei)' },
    draft:  { ic: '💾', name: '임시보관함', desc: '쿄헤이가 써 놓고 안 보낸 메일' },
    spam:   { ic: '🗑', name: '스팸', desc: '2000년대 스팸 메일 패러디' }
  };
  let D = store.json(KEY, null) || { mode: 'mix', pick: 'letter', n: 2, list: [] };
  const save = () => store.setJson(KEY, D);

  /* ---------- 고르기 ---------- */
  function drawPick() {
    $('mdTypes').innerHTML = Object.entries(TYPES).map(([k, t]) =>
      `<label class="mk-type"><input type="radio" name="mdPick" value="${k}" ${D.pick === k ? 'checked' : ''}><span><b>${t.ic} ${t.name}</b><small>${t.desc}</small></span></label>`).join('');
    document.querySelectorAll('input[name=mdMode]').forEach(r => r.checked = r.value === D.mode);
    $('mdTypes').hidden = D.mode !== 'one';
    $('mdN').value = D.n;
    $('mdNRow').hidden = D.mode !== 'one';
    $('mdOoc').value = OOC();
  }
  document.addEventListener('change', e => {
    if (e.target.name === 'mdMode') D.mode = e.target.value;
    else if (e.target.name === 'mdPick') D.pick = e.target.value;
    else if (e.target.id === 'mdN') D.n = Math.max(1, Math.min(3, +e.target.value || 1));
    else if (e.target.id === 'mdStage') store.set('maildesk.stage', e.target.value.trim());
    else return;
    save(); drawPick();
  });
  $('mdStage').value = store.get('maildesk.stage', '') || ((store.json('chatseal', null) || {}).cur || '');
  $('mdStage').addEventListener('input', () => { $('mdOoc').value = OOC(); });

  /* ---------- ㅇㅇㄷ ---------- */
  const RULE = {
    letter: `💌 편지: 쿄헤이가 세이에게 보내는 메일. 쿄냐톡보다 훨씬 긴 편지(문단 4~8개). 쿄헤이 문자 말투 그대로 — 이모지 듬뿍, 카오모지도 섞고, ㅋㅋ·ㅎㅎ 같은 자음 웃음은 쓰지 않는다. 본문 중간에 [📎 첨부: 파일명.jpg — 사진 설명] 줄을 1~2개 넣고, 끝에 P.S.를 여러 개 붙인다. 받는이 sei.`,
    fan: `💐 팬레터: 블루윙스 팬이 쿄헤이에게 보내는 응원 메일. 보낸이는 팬 닉네임(매번 다르게). 팬 시점의 말투로, 경기·연습경기·팬 이벤트에서 본 모습, 응원, 선물·편지 이야기 등. 아래 [모브가 아는 것]을 지킨다. 받는이 kyohei.`,
    draft: `💾 임시보관함: 쿄헤이가 세이에게 쓰다가 보내지 않은 메일. 지우다 만 문장, 망설임, 끝맺지 못한 글이 있어도 된다. 현재 호감도 단계에서 쿄헤이가 실제로 느낄 수 있는 만큼만 쓰고, 자각하지 못한 감정을 자각한 것처럼 쓰지 않는다. 보낸이 쿄헤이, 받는이 sei.`,
    spam: `🗑 스팸: 2000년대 스팸 메일 패러디. ★☆★ 같은 특수문자, 과장된 광고 문구, 수상한 당첨·할인·행운의 편지 등. 블루윙스 굿즈, 401채널, 쿄냐통신 세계관 소재를 섞어서 웃기게. 아래 [모브가 아는 것]을 지킨다. 보낸이는 수상한 이름. 받는이 all.`
  };
  function OOC() {
    const stage = $('mdStage').value.trim();
    const kinds = D.mode === 'mix' ? Object.keys(TYPES) : [D.pick];
    const count = D.mode === 'mix' ? '3~5통. 아래 종류를 골고루 섞는다.' : `${D.n}통. 모두 아래 종류로.`;
    const mob = kinds.some(k => k === 'fan' || k === 'spam') ? `
- [모브가 아는 것 — 팬레터·스팸에 꼭 적용]
  · 알 수 있는 것: 공식 일정(경기·연습경기·캠프 공개 훈련·팬 이벤트·사인회·방송 출연), 구단 공식 발표, 언론 보도·기록, 누구나 볼 수 있는 공개된 자리에서 벌어진 일
  · 모르는 것: 선수끼리의 다툼·말싸움·신경전, 라커룸·숙소·버스·식당 같은 비공개 장소의 일, 사적인 대화·연락·관계, 속마음. 롤플에서 실제로 일어난 일이라도 공개된 자리가 아니었으면 절대 모른다
  · 세이 비중은 거의 0: 세이 이야기는 쓰지 않는 것이 기본` : '';
    return `[OOC: 쿄냐메일 메일 뽑기 — 롤플 진행 멈추고 메일만 출력]
- 상황: 가짜 포털 「쿄냐통신」의 메일 서비스 「쿄냐메일」에 도착하는 메일을 쓴다.
- 분량: ${count}
- 종류:
${kinds.map(k => '  · ' + RULE[k]).join('\n')}
- 날짜: 지금 롤플 속 날짜(가장 최근 장면의 날짜)를 기준으로, 메일마다 그 무렵의 날짜를 자연스럽게 정한다. 아래 형식은 모양만 보여 주는 것이니 숫자를 따라 쓰지 않는다.${stage ? `\n- 현재 관계·호감도 단계: ${stage}` : ''}
- 지금까지 롤플에서 나온 관계, 사건, 호칭, 말버릇을 반영한다. 아직 일어나지 않은 관계 변화나 고백을 앞서 쓰지 않는다.${mob}
- 본문: 문단, [📎 첨부] 줄, P.S. 줄 사이마다 빈 줄을 하나씩 넣는다.
- 출력 형식: 메일마다 아래 모양 그대로. 앞뒤 설명 없이 이 덩어리들만 쓴다.
=== MAIL ===
종류: 편지 / 팬레터 / 임시보관함 / 스팸 중 하나
날짜: 월/일 (숫자 두 자리씩, 예: 월이 3이면 03)
보낸이: 이름
받는이: sei 또는 kyohei 또는 all
제목: 메일 제목
본문:
본문 여러 줄 (문단 사이는 빈 줄)
=== END ===
- 다음 표현 사용 금지: 4차원, 순한 4차원, 궤적 계산, 필드 디렉터, 빙썅`;
  }
  $('mdCopy').onclick = async () => toast(await copyText($('mdOoc').value) ? '📋 메일 ㅇㅇㄷ 복사했어요' : '⚠️ 복사 실패');

  /* ---------- 붙여넣기 → 메일 나누기 ---------- */
  const KIND = { '편지': 'letter', '팬레터': 'fan', '임시보관함': 'draft', '임시': 'draft', '스팸': 'spam' };   // 종류를 빼거나 더하려면 위 TYPES · RULE 와 여기
  function parse(text) {
    const out = [];
    String(text || '').replace(/\r/g, '').split(/^\s*=+\s*MAIL\s*=+\s*$/mi).slice(1).forEach(chunk => {
      chunk = chunk.split(/^\s*=+\s*END\s*=+\s*$/mi)[0];
      const get = k => { const m = chunk.match(new RegExp('^\\s*' + k + '\\s*[:：]\\s*(.*)$', 'm')); return m ? m[1].trim() : ''; };
      const bi = chunk.search(/^\s*본문\s*[:：]/m);
      const body = bi < 0 ? '' : chunk.slice(bi).replace(/^\s*본문\s*[:：]\s*/, '').trim();
      const kind = KIND[(get('종류').match(/편지|팬레터|임시보관함|임시|스팸/) || [''])[0]] || 'letter';
      const dm = get('날짜').match(/(\d{1,2})\s*[\/.\-월]\s*(\d{1,2})/);
      let to = get('받는이').toLowerCase().replace(/세이/g, 'sei').replace(/쿄헤이/g, 'kyohei').replace(/전체/g, 'all');
      to = (to.match(/sei|kyohei|all/g) || [kind === 'fan' ? 'kyohei' : kind === 'spam' ? 'all' : 'sei']);
      if (!body && !get('제목')) return;
      out.push({ id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), kind,
        date: dm ? `${dm[1].padStart(2, '0')}/${dm[2].padStart(2, '0')}` : '', from: get('보낸이') || (kind === 'spam' ? '???' : '쿄헤이'),
        to: [...new Set(to)], sub: get('제목') || '(제목 없음)', body, done: false, at: Date.now() });
    });
    return out;
  }
  const titleOf = m => (m.date ? `{${m.date}} ` : '') + m.sub;
  const tagsOf = m => [`from:${m.from}`, ...m.to.map(t => `to:${t}`), ...(m.kind === 'spam' ? ['spam'] : m.kind === 'draft' ? ['draft'] : [])].join(', ');
  // 본문 → 티스토리 HTML (문단 · 줄바꿈 · 📎 첨부 줄은 상자로)
  const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // 줄마다 따로 문단 · 문단 · 📎 첨부 · P.S. 사이마다 빈 줄 하나 (티스토리에 엔터 친 것처럼)
  const parts = m => m.body.split(/\n/).map(l => l.trim()).filter(Boolean);
  const htmlOf = m => parts(m).map(p => {
    if (/^\[?📎/.test(p)) return `<p><span style="display:inline-block;padding:4px 10px;border:1px dashed #cbc5c2;font-size:11px;color:#666">${escH(p.replace(/^\[|\]$/g, ''))}</span></p>`;
    return '<p>' + escH(p) + '</p>';
  }).join('\n<p>&nbsp;</p>\n');
  const textOf = m => parts(m).join('\n\n');

  const box = $('mdPaste');
  box.addEventListener('paste', e => { setTimeout(take, 0); });
  $('mdTake').onclick = take;
  function take() {
    const got = parse(box.value);
    if (!got.length) return Modal.alert('메일 덩어리를 못 찾았어요 (｡•́︿•̀｡)<br><small>=== MAIL === 로 시작하는 결과를 통째로 붙여 넣어 주세요</small>');
    D.list = got.concat(D.list); save(); box.value = ''; drawList(); toast(`📮 메일 ${got.length}통을 나눴어요`);
  }

  /* ---------- 메일 카드 ---------- */
  function drawList() {
    const L = D.list, left = L.filter(m => !m.done).length;
    $('mdCount').textContent = L.length ? `(${left}통 남음 · 올린 것 ${L.length - left}통)` : '';
    $('mdList').innerHTML = L.length ? L.map(m => {
      const t = TYPES[m.kind] || TYPES.letter;
      return `<div class="mk-mail${m.done ? ' done' : ''}" data-id="${m.id}">
        <div class="mk-mh"><span class="mk-k">${t.ic} ${t.name}</span><b>${esc(m.sub)}</b><label class="mk-done"><input type="checkbox" data-done ${m.done ? 'checked' : ''}> 올렸어요</label></div>
        <div class="mk-row"><span>제목</span><code>${esc(titleOf(m))}</code><button class="btn mini" data-cp="title">📋</button></div>
        <div class="mk-row"><span>태그</span><code>${esc(tagsOf(m))}</code><button class="btn mini" data-cp="tags">📋</button></div>
        <div class="mk-row mk-b"><span>본문</span><div class="mk-body">${htmlOf(m)}</div>
          <div class="mk-bb"><button class="btn mini pink" data-cp="html" title="티스토리 HTML 모드에 붙여넣기">📋 HTML</button><button class="btn mini white" data-cp="text" title="기본 모드에 붙여넣기">📋 글자만</button></div></div>
        <div class="mk-ft"><button class="btn mini white" data-edit>✎ 고치기</button><button class="btn mini white" data-del>🗑</button></div>
      </div>`; }).join('') : '<div class="empty">아직 나눈 메일이 없어요 ✉<br><small>위에 AI 결과를 붙여 넣어 주세요</small></div>';
  }
  $('mdList').addEventListener('click', async e => {
    const c = e.target.closest('.mk-mail'); if (!c) return;
    const m = D.list.find(x => x.id === c.dataset.id); if (!m) return;
    const b = e.target.closest('[data-cp]');
    if (b) {
      const v = { title: titleOf(m), tags: tagsOf(m), html: htmlOf(m), text: textOf(m) }[b.dataset.cp];
      toast(await copyText(v) ? '📋 복사했어요' : '⚠️ 복사 실패'); return;
    }
    if (e.target.closest('[data-del]')) {
      if (!await Modal.confirm('이 메일을 책상에서 지울까요?', { ok: '지울래요' })) return;
      D.list = D.list.filter(x => x !== m); save(); drawList(); return;
    }
    if (e.target.closest('[data-edit]')) {
      const r = await Modal.open({ title: '✎ 메일 고치기', html: `
        <label class="md-field"><span>날짜 (월/일)</span><input class="tx" name="date" value="${esc(m.date)}"></label>
        <label class="md-field"><span>보낸이</span><input class="tx" name="from" value="${esc(m.from)}"></label>
        <label class="md-field"><span>받는이 (sei / kyohei / all · 쉼표로 여러 명)</span><input class="tx" name="to" value="${esc(m.to.join(', '))}"></label>
        <label class="md-field"><span>제목</span><input class="tx" name="sub" value="${esc(m.sub)}"></label>
        <label class="md-field"><span>본문</span><textarea class="tx" name="body" rows="10">${esc(m.body)}</textarea></label>`,
        buttons: [{ label: '취소', value: null, cls: 'white' }, { label: '고치기', value: 'form', cls: 'pink', primary: true }] });
      if (!r) return;
      Object.assign(m, { date: r.date.trim(), from: r.from.trim() || m.from, to: (r.to.match(/sei|kyohei|all/gi) || m.to).map(x => x.toLowerCase()), sub: r.sub.trim() || m.sub, body: r.body.trim() });
      save(); drawList(); toast('✎ 고쳤어요');
    }
  });
  $('mdList').addEventListener('change', e => {
    if (!e.target.matches('[data-done]')) return;
    const m = D.list.find(x => x.id === e.target.closest('.mk-mail').dataset.id); if (!m) return;
    m.done = e.target.checked; save(); drawList();
  });
  $('mdClean').onclick = async () => {
    const n = D.list.filter(m => m.done).length; if (!n) return toast('올렸어요 표시한 메일이 없어요');
    if (!await Modal.confirm(`올린 메일 ${n}통을 책상에서 치울까요?`, { ok: '치울래요' })) return;
    D.list = D.list.filter(m => !m.done); save(); drawList();
  };

  drawPick(); drawList();
})();
