/* ⏱ 시안: 화면이 왜 늦게 뜨는지 재 보기 — 블로그 주소 뒤에 ?mock=perf
   · 이 페이지가 뜨는 데 걸린 시간 + 오래 걸린 파일 10개를 오른쪽 아래 작은 창에 보여 줘요
   · 아무것도 안 바꾸고 보기만 해요 (✕ 누르면 닫혀요) */
(function () {
  function draw() {
    var nav = (performance.getEntriesByType('navigation') || [])[0] || {}, T = window.KY_T || {};
    var ms = function (v) { return v ? Math.round(v) + 'ms' : '-'; };
    var res = performance.getEntriesByType('resource').filter(function (r) { return r.startTime < 8000; })
      .sort(function (a, b) { return b.responseEnd - a.responseEnd; }).slice(0, 10);
    var short = function (u) { try { var x = new URL(u); return x.hostname.replace(/^www\./, '') + ' · ' + decodeURIComponent(x.pathname.split('/').pop() || x.pathname).slice(0, 34); } catch (e) { return u.slice(0, 40); } };
    var box = document.createElement('div');
    box.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:99999;width:400px;max-width:calc(100vw - 20px);max-height:70vh;overflow:auto;background:#fff;border:1px solid #9cc3e4;border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.18);font:12px/1.6 Mona12,sans-serif;color:#222;padding:10px 12px';
    box.innerHTML = '<b>⏱ 화면 뜨는 시간</b> <button style="float:right;border:0;background:none;cursor:pointer">✕</button>' +
      '<div style="margin:6px 0;padding:6px 8px;background:#f4f9fd;border-radius:8px">' +
      '서버 응답 끝: <b>' + ms(nav.responseEnd) + '</b><br>' +
      '가리개 벗김 (화면 보임): <b>' + ms(T.unwait) + '</b><br>' +
      '페이지 다 읽음 (DOMContentLoaded): <b>' + ms(nav.domContentLoadedEventEnd) + '</b><br>' +
      '그림까지 전부 (load): <b>' + ms(nav.loadEventEnd) + '</b></div>' +
      '<b>늦게 끝난 파일 10개</b> <small style="color:#888">(시작 → 끝)</small>' +
      res.map(function (r) { return '<div style="display:flex;gap:6px;border-bottom:1px solid #eef3f8;padding:2px 0"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + short(r.name) + '</span><span style="color:#6f9fc9;white-space:nowrap">' + Math.round(r.startTime) + ' → ' + Math.round(r.responseEnd) + '</span></div>'; }).join('');
    box.querySelector('button').onclick = function () { box.remove(); };
    document.body.appendChild(box);
  }
  if (document.readyState === 'complete') setTimeout(draw, 300); else addEventListener('load', function () { setTimeout(draw, 300); });
})();
