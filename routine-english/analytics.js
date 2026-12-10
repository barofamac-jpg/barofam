/**
 * 루틴영어 소개 페이지 전용 Google Analytics 4 (앱 소개 웹, 한국어만).
 *
 * ── 설정 방법 ──────────────────────────────────────────────
 * GA_ID 는 웹 전용 GA4 속성 "루틴영어 웹"의 측정 ID 입니다.
 * 2026-12-11 앱 속성(Firebase momeng)에서 분리 — 웹에 로그인이 없어 합쳐도 이점이 적고,
 * 앱 활성 사용자 보기가 섞여서(기획자 결정). 이전 웹 기록은 앱 속성의 웹 스트림(G-HF4B9M21DX)에 남아 있음.
 * GA_ID 가 비어 있으면(placeholder) 아무 것도 로드하지 않습니다.
 * ──────────────────────────────────────────────────────────
 *
 * 한국 서비스라 EU 동의 배너 없이 바로 통계를 시작합니다(기획자 결정 2026-11-29).
 * 스토어 버튼 클릭은 이벤트 store_download_click 으로 남깁니다(기획자 지정 2026-11-29):
 *   store_type      app_store / google_play
 *   button_location hero_top(상단 버튼) / bottom_cta(하단 버튼) / auto_open(아이폰 자동 이동) / app_link(짧은 주소 /app)
 */
(function () {
  var GA_ID = 'G-JVPDWGZ4CT'; // 루틴영어 웹(웹 전용 속성) 측정 ID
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
