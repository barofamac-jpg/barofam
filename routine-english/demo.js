/**
 * 루틴영어 소개 페이지 맨 위 '사용 흐름' 애니메이션 (2026-12-12 기획자 요청).
 *
 * 실제 앱 화면 사진(img/demo/01~21.webp, 시뮬레이터에서 찍음 · 출판사 표지는 숨김) 위에
 * 손가락 이동·누름 효과·화면 전환·카드 뒤집기·글자 입력을 코드로 움직여 앱을 쓰는 모습처럼 보여준다.
 *
 * - 좌표는 앱 화면 기준 포인트(가로 440 × 세로 956)로 적는다. 사진 크기가 바뀌어도 비율로 맞춰진다.
 * - 화면에서 안 보이거나 다른 탭으로 가면 멈춘다(배터리 절약).
 * - 휴대폰 '동작 줄이기'를 켠 사람에게는 움직임 없이 첫 화면만 보여주고, 아래 점으로만 넘긴다.
 * - 아래 점(단계)을 누르면 그 단계 첫 화면으로 바로 간다.
 */
(function () {
  var root = document.getElementById('demo');
  if (!root) return;

  /** 단계별 아래 설명. 화면(frames)의 step 번호와 짝이 맞아야 한다. */
  var STEPS = [
    '오늘 읽을 책이 자동으로',
    '읽을 책을 검색해서 담고',
    '읽은 뒤 체크, 이해도까지',
    '몇 번 읽었는지 한눈에',
    '모르는 단어는 단어장에',
    '플래시카드로 복습',
    '쌓이는 기록으로 성장 확인'
  ];

  /**
   * 화면 순서. img = 사진 번호, step = 단계(0부터), tap = 누를 곳[x, y],
   * go = 다음 화면으로 넘어가는 방식(fade 겹치기 · push 오른쪽에서 · pop 왼쪽에서 · up 아래에서 · flip 카드 뒤집기),
   * hold = 손이 움직이기 전 머무는 시간(ms), type = 입력할 글자[[x, y, 글자], ...].
   */
  var FRAMES = [
    { img: 1, step: 0, hold: 1600, tap: [395, 791], go: 'fade' },
    { img: 2, step: 0, tap: [395, 666], go: 'push' },
    { img: 3, step: 1, tap: [220, 428], go: 'push' },
    { img: 4, step: 1, tap: [200, 155], go: 'fade' },
    { img: 5, step: 1, tap: [220, 570], go: 'pop' },
    { img: 6, step: 1, tap: [220, 883], go: 'pop' },
    { img: 7, step: 2, hold: 1200, tap: [42, 317], go: 'up' },
    { img: 8, step: 2, tap: [220, 803], go: 'up' },
    { img: 9, step: 2, tap: [322, 880], go: 'fade' },
    { img: 10, step: 2, tap: [220, 876], go: 'fade' },
    { img: 11, step: 3, hold: 1300, tap: [160, 310], go: 'up' },
    { img: 12, step: 3, tap: [100, 764], go: 'push' },
    { img: 13, step: 3, hold: 1900, tap: [220, 598], go: 'push' },
    { img: 14, step: 4, hold: 1300, tap: [379, 879], go: 'up' },
    { img: 15, step: 4, type: [[24, 166, 'book'], [24, 256, '책']], go: 'fade' },
    { img: 16, step: 5, tap: [220, 450], go: 'flip' },
    { img: 17, step: 5, hold: 1300, tap: [290, 896], go: 'push' },
    { img: 18, step: 5, tap: [290, 896], go: 'fade' },
    { img: 19, step: 5, hold: 1400, go: 'fade' },
    { img: 20, step: 6, hold: 1700, tap: [220, 512], go: 'up' },
    { img: 21, step: 6, hold: 2600, go: 'fade' }
  ];

  var W = 440, H = 956; // 앱 화면 크기(포인트)
  /** 플래시카드 카드 칸(뒤집기 효과가 이 칸만 돈다). 포인트 기준 [x, y, 너비, 높이]. */
  var CARD = [24, 184, 392, 559];

  var screen = root.querySelector('.screen');
  var imgA = root.querySelector('.fr.a');
  var imgB = root.querySelector('.fr.b');
  var hand = root.querySelector('.hand');
  var typing = root.querySelector('.typing');
  var cap = root.querySelector('.demo-cap span');
  var capNo = root.querySelector('.demo-cap b');
  var dots = root.querySelector('.dots');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** 사진 번호 [n] → 파일 주소. */
  function src(n) { return 'img/demo/' + (n < 10 ? '0' : '') + n + '.webp'; }
  /** 포인트 좌표를 화면 안 % 위치로. */
  function px(x) { return (x / W * 100) + '%'; }
  function py(y) { return (y / H * 100) + '%'; }

  // 아래 점(단계 바로가기)
  STEPS.forEach(function (t, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', (i + 1) + '단계: ' + t);
    b.addEventListener('click', function () { jump(i); });
    dots.appendChild(b);
  });

  // 화면 크기에 맞춰 글자 크기 단위(--s) 갱신(입력 글자를 앱 글자 크기와 맞추려고)
  function fit() { screen.style.setProperty('--s', (screen.clientWidth / W) + 'px'); }
  fit();
  window.addEventListener('resize', fit);

  var idx = 0, timer = null, running = false, visible = true, token = 0;

  /** [i]번째 화면을 바로 보여준다(설명·점도 맞춘다). */
  function show(i) {
    idx = i;
    var f = FRAMES[i];
    imgA.src = src(f.img);
    typing.innerHTML = '';
    capNo.textContent = f.step + 1;
    cap.textContent = STEPS[f.step];
    Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === f.step); });
  }

  /** [ms] 뒤에 [fn]을 부른다. 멈추거나 바로가기를 누르면 이전 예약은 무시된다. */
  function later(fn, ms) {
    var my = token;
    timer = setTimeout(function () { if (my === token && running) fn(); }, ms);
  }

  /** 현재 화면의 동작(머무름 → 입력 → 손 이동·누름 → 전환)을 차례로 한다. */
  function play() {
    var f = FRAMES[idx];
    later(function () {
      if (f.type) return typeAll(f.type, 0, function () { later(next, 700); });
      if (f.tap) return tapAt(f.tap, next);
      next();
    }, f.hold || 900);
  }

  /** 손을 [p] 위치로 옮겨 누른 뒤 [done]. */
  function tapAt(p, done) {
    hand.classList.add('show');
    hand.style.left = px(p[0]);
    hand.style.top = py(p[1]);
    later(function () {
      hand.classList.add('press');
      later(function () { hand.classList.remove('press'); done(); }, 320);
    }, 520);
  }

  /** 입력칸에 글자를 한 자씩 친다. [list] = [[x, y, 글자], ...]. */
  function typeAll(list, k, done) {
    if (k >= list.length) return done();
    var it = list[k];
    var box = document.createElement('span');
    box.className = 'field';
    box.style.left = px(it[0]);
    box.style.top = py(it[1]);
    typing.appendChild(box);
    hand.classList.remove('show');
    var n = 0;
    (function step() {
      box.textContent = it[2].slice(0, ++n);
      if (n < it[2].length) later(step, 170); else later(function () { typeAll(list, k + 1, done); }, 350);
    })();
  }

  /** 다음 화면으로 넘어간다(마지막이면 처음으로). */
  function next() {
    var f = FRAMES[idx];
    var ni = (idx + 1) % FRAMES.length;
    var nf = FRAMES[ni];
    if (ni === 0) hand.classList.remove('show');
    if (f.go === 'flip') return flip(f.img, nf.img, function () { show(ni); play(); });
    imgB.src = src(nf.img);
    imgB.className = 'fr b in-' + f.go;
    later(function () {
      show(ni);
      imgB.className = 'fr b';
      imgB.removeAttribute('src');
      play();
    }, 460);
  }

  /** 플래시카드 칸만 뒤집는다: 앞면(사진 [from])이 돌아가고 뒷면(사진 [to])이 나온다. */
  function flip(from, to, done) {
    var c = document.createElement('div');
    c.className = 'cardflip';
    c.style.left = px(CARD[0]); c.style.top = py(CARD[1]);
    c.style.width = px(CARD[2]); c.style.height = py(CARD[3]);
    ['front', 'back'].forEach(function (side, k) {
      var face = document.createElement('div');
      face.className = 'face ' + side;
      face.style.backgroundImage = 'url(' + src(k ? to : from) + ')';
      face.style.backgroundSize = (W / CARD[2] * 100) + '% ' + (H / CARD[3] * 100) + '%';
      face.style.backgroundPosition = (CARD[0] / (W - CARD[2]) * 100) + '% ' + (CARD[1] / (H - CARD[3]) * 100) + '%';
      c.appendChild(face);
    });
    screen.appendChild(c);
    hand.classList.remove('show');
    requestAnimationFrame(function () { c.classList.add('go'); });
    later(function () { done(); later(function () { c.remove(); }, 50); }, 650);
  }

  /** 단계 [s]의 첫 화면으로 바로 간다(점 누름). */
  function jump(s) {
    for (var i = 0; i < FRAMES.length; i++) if (FRAMES[i].step === s) break;
    token++;
    clearTimeout(timer);
    hand.classList.remove('show', 'press');
    Array.prototype.forEach.call(screen.querySelectorAll('.cardflip'), function (e) { e.remove(); });
    show(i);
    if (running) play();
  }

  /** 보일 때만 움직인다. */
  function update() {
    var should = visible && !document.hidden && !reduce;
    if (should === running) return;
    running = should;
    token++;
    clearTimeout(timer);
    if (running) play();
  }

  show(0);
  if (reduce) return; // 동작 줄이기: 첫 화면 + 점으로만 넘기기

  // 다음 사진들은 첫 화면이 뜬 뒤 미리 받아 둔다(전환 때 깜빡이지 않게)
  window.addEventListener('load', function () {
    FRAMES.forEach(function (f) { var im = new Image(); im.src = src(f.img); });
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; update(); }, { threshold: 0.3 }).observe(root);
  }
  document.addEventListener('visibilitychange', update);
  update();
})();
