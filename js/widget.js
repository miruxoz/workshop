/* =========================================================
   📌 로그 현황 · 📝 메모 위젯 (새 틀의 🧩 위젯 칸에 그려요)
   ---------------------------------------------------------
   · 칸은 js/desk.js 가 만들어 두고, 여기서는 내용만 채워요
   · 📅 마지막 백업일 = ★ 기본 채팅방의 STOP 문장을 저장한 날
   · 📌 STOP 문장 (복사 / ✎ 새 문장 저장)
   · 🗂 보관함 글 수 · 🔖 책갈피 꽂힌(미완료) 글 수
   · 📝 메모 (보관함 meta.json 에 같이 저장)
   ========================================================= */
(function () {
  const box = document.getElementById('dkStatus'), memo = document.getElementById('dkMemo');
  if (!box || window.__dkWidget) return;
  window.__dkWidget = 1;

  box.innerHTML = `
    <div class="dk-st-row"><span>마지막 백업</span><b id="wgLast"></b></div>
    <div class="dk-st-row"><span>진행 중</span><b id="wgCat"></b></div>
    <div class="dk-stop"><small>STOP 문장</small><span id="wgStop"></span>
      <span class="dk-stop-b"><button class="dk-mini" id="wgStopEdit">✎ 새로</button><button class="dk-mini pri" id="wgStopCopy">복사</button></span></div>
    <div class="dk-num"><button id="wgVault" title="보관함 열기"><b>-</b>보관함</button><button id="wgMarks" title="책갈피 꽂힌 글 보기"><b>0</b>미완료 🔖</button></div>`;
  const $ = id => document.getElementById(id);
  const drawerItems = () => (typeof Drawer !== 'undefined' ? Drawer.all() : store.json('wb.drawer', []) || []);

  function render() {
    const cat = Meta.defaultCat(), stop = Meta.stop(cat);
    $('wgLast').innerHTML = stop ? `${fmt.date(stop.date).slice(5)} <small>(${fmt.ago(stop.date)})</small>` : '<small>아직 없어요</small>';
    $('wgCat').textContent = Meta.catName(cat);
    $('wgStop').textContent = stop && stop.text ? stop.text : (stop ? '(비어 있음 → 처음부터 백업)' : '✎ 새로 를 눌러 STOP 문장을 저장하세요');
    $('wgStop').classList.toggle('none', !(stop && stop.text));
    $('wgVault').querySelector('b').textContent = Vault.configured() ? Vault.cachedIndex().posts.length : '-';
    $('wgMarks').querySelector('b').textContent = drawerItems().filter(x => x.bookmark != null).length;
    if (memo && document.activeElement !== memo) memo.value = Meta.get().memo || '';
  }

  $('wgStopCopy').onclick = async () => {
    const s = Meta.stop(Meta.defaultCat());
    if (!s || !s.text) return toast('저장된 STOP 문장이 없어요');
    toast(await copyText(s.text) ? '📌 STOP 문장 복사 완료!' : '⚠️ 복사 실패');
  };
  $('wgStopEdit').onclick = async () => {
    const r = await Modal.prompt('📌 새 STOP 문장 저장', [
      { name: 'text', label: '백업 패널의 「다음 STOP 문장」을 붙여넣어 주세요', type: 'textarea', rows: 3 }
    ], { msg: `<b>${esc(Meta.catName(Meta.defaultCat()))}</b> 채팅방<br><small>저장한 날이 '마지막 백업일'이 돼요</small>` });
    if (!r || !r.text.trim()) return;
    Meta.setStop(Meta.defaultCat(), r.text.trim());
    toast('📌 STOP 문장을 저장했어요!');
  };
  $('wgVault').onclick = () => { location.href = 'vault.html'; };
  $('wgMarks').onclick = async () => {
    const marks = drawerItems().filter(x => x.bookmark != null);
    if (!marks.length) return Modal.alert('🔖 책갈피 꽂힌 글이 없어요<br><small>작업대 ② 편집에서 🔖 책갈피 로 꽂을 수 있어요</small>');
    const pick = await Modal.choose('🔖 미완료 글 (책갈피)', marks.map(m => ({ value: m.id, label: `🔖 ${m.base || '제목 없음'}` })), marks[0].id, { ok: '이어서 편집 ♡' });
    if (!pick) return;
    if (window.Steps) { Steps.go(2, pick); setTimeout(() => document.getElementById('edGoBm').click(), 200); }
    else { store.set('wb.pick', pick); location.href = 'workbench.html#bookmark'; }
  };

  if (memo) {
    let t;
    memo.addEventListener('input', () => {
      $('dkMemoState').textContent = '…';
      clearTimeout(t);
      t = setTimeout(() => { Meta.setMemo(memo.value); $('dkMemoState').textContent = '저장됨 ♡'; }, 800);
    });
  }

  ['meta-changed', 'vault-changed', 'drawer-changed', 'storage'].forEach(ev => window.addEventListener(ev, render));
  render();
  Meta.sync();   // 깃허브 보관함의 설정(카테고리·STOP·링크·메모)과 맞추기
  if (Vault.configured() && !/vault\.html/.test(location.pathname)) Vault.loadIndex().catch(() => {});
})();
