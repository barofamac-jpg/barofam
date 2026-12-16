/**
 * 루틴영어 안내 페이지(공지사항·약관·개인정보처리방침·자주 묻는 질문)를 앱 안 웹뷰로 열 때의 모양 (2026-12-17).
 *
 * 앱은 이 페이지들을 열 때 주소에 항상 from=app 을 붙인다(앱 1.0.13~).
 * - from=app 이면 <html>에 in-app 클래스를 붙이고, 위 머리글(header)·아래 꼬리말(footer)을 숨긴다.
 *   (앱 화면에 이미 제목·뒤로 가기가 있고, 다른 안내 페이지는 앱 설정에서 각각 연다)
 * - 페이지 안에서 루틴영어 안내 페이지로 가는 링크를 누르면 from=app 을 이어 붙인다(머리글이 다시 보이지 않게).
 *   약관 본문을 나중에 바꿔 끼우는 링크(policy-loader.js)까지 덮으려고, 미리 고치지 않고 누르는 순간 붙인다.
 *
 * <head> 안에서 다른 스크립트·본문보다 먼저 불러야 머리글이 잠깐 보였다 사라지지 않는다.
 */
(function () {
  if (!/[?&]from=app\b/.test(location.search)) return;
  document.documentElement.classList.add('in-app');

  var style = document.createElement('style');
  style.textContent =
    '.in-app body > .wrap > header, .in-app body > .wrap > footer { display: none; }' +
    '.in-app h1 { margin-top: 4px; }';
  document.head.appendChild(style);

  /** 누른 링크가 루틴영어 안내 페이지(같은 사이트 /routine-english/ 아래)면 from=app 을 붙여 연다. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank') return;
    var url = new URL(a.getAttribute('href'), location.href);
    if (url.origin !== location.origin || url.pathname.indexOf('/routine-english/') !== 0) return;
    if (url.searchParams.get('from') === 'app') return;
    url.searchParams.set('from', 'app');
    a.href = url.toString();
  }, true);
})();
