/**
 * 루틴영어 소개 페이지 전용 Google Analytics 4 (앱 소개 웹, 한국어만).
 *
 * ── 설정 방법 ──────────────────────────────────────────────
 * 아래 GA_ID 를 "루틴영어 웹" 데이터 스트림의 측정 ID(G-XXXXXXXXXX)로 바꾸세요.
 * 권장: 앱(Firebase momeng)과 "같은 GA4 속성"에 웹 데이터 스트림을 추가하면
 *       웹 방문 → 설치 → 앱 사용까지 한 속성에서 볼 수 있습니다.
 * GA_ID 가 비어 있으면(placeholder) 아무 것도 로드하지 않습니다.
 * ──────────────────────────────────────────────────────────
 *
 * 한국 서비스라 EU 동의 배너 없이 바로 통계를 시작합니다(기획자 결정 2026-11-29).
 * 스토어 이동은 index.html 에서 window.reGa('store_click', {...}) 로 남깁니다.
 */
(function () {
  var GA_ID = 'G-XXXXXXXXXX'; // TODO: 루틴영어 웹 데이터 스트림 측정 ID
  window.reGa = function () {}; // GA가 없으면 아무것도 안 함
  if (!GA_ID || GA_ID.indexOf('XXXX') !== -1) return;
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', GA_ID);
  /** 이벤트 하나를 보낸다. [name] 이벤트 이름, [params] 값. */
  window.reGa = function (name, params) { gtag('event', name, params || {}); };
})();
