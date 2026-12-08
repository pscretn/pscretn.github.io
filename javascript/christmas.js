/* Christmas touches, shared by every page: gentle snowfall and a small greeting
   that the visitor can close. Runs only from 1 December to 6 January, so it
   switches itself off after the season. Add ?xmas=1 to the address to see it
   on any other day.

   Each page sets its greeting on the script tag:
     <script src="javascript/christmas.js" defer
             data-msg="Merry Christmas from pscretn"
             data-link="#contact" data-link-text="Say hello"
             data-delay="2200"></script>
   data-delay is how long the greeting waits before it slides in (ms). */
(function () {
  var now = new Date(), m = now.getMonth(), d = now.getDate();
  var season = (m === 11) || (m === 0 && d <= 6);
  if (!season && !/[?&]xmas=1/.test(location.search)) return;

  var me = document.currentScript;
  var msg = (me && me.getAttribute('data-msg')) || 'Merry Christmas & a happy new year';
  var link = me && me.getAttribute('data-link');
  var linkText = (me && me.getAttribute('data-link-text')) || '';
  var delay = parseInt((me && me.getAttribute('data-delay')) || '2200', 10);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEY = 'xmas-greeting-closed-' + (m === 0 ? now.getFullYear() - 1 : now.getFullYear());

  var css = document.createElement('style');
  css.textContent = [
    '.xmas-snow { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 9990; }',
    '.xmas-hi { position: fixed; left: max(16px, env(safe-area-inset-left)); bottom: max(16px, env(safe-area-inset-bottom)); z-index: 9991;',
    '  display: flex; align-items: center; gap: .7rem; max-width: min(26rem, calc(100vw - 32px)); padding: .55rem .55rem .55rem .9rem;',
    '  font: 500 .88rem/1.35 ui-sans-serif, -apple-system, "Segoe UI", Roboto, sans-serif; color: #F4F6F8;',
    '  background: rgba(12, 16, 20, .82); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);',
    '  border: 1px solid rgba(255,255,255,.14); border-radius: 16px; box-shadow: 0 18px 40px -18px rgba(0,0,0,.8);',
    '  transform: translateY(140%); opacity: 0; transition: transform .6s cubic-bezier(.2,.8,.2,1), opacity .6s; }',
    '.xmas-hi.on { transform: none; opacity: 1; }',
    /* step aside while a phone menu is open */
    'body:has(.drawer.open) .xmas-hi { opacity: 0; pointer-events: none; }',
    '.xmas-hi .tree { flex: none; width: 1.9rem; height: 1.9rem; }',
    '.xmas-hi p { margin: 0; }',
    '.xmas-hi a { color: #FFD36B; font-weight: 600; text-decoration: none; white-space: nowrap; }',
    '.xmas-hi a:hover { text-decoration: underline; }',
    '.xmas-hi button { flex: none; width: 1.9rem; height: 1.9rem; border-radius: 50%; border: 1px solid rgba(255,255,255,.16);',
    '  background: rgba(255,255,255,.06); color: #C9D0D8; font-size: 1rem; line-height: 1; cursor: pointer; }',
    '.xmas-hi button:hover { color: #fff; border-color: rgba(255,255,255,.4); }',
    '@media (prefers-reduced-motion: reduce) { .xmas-hi { transition: none; } }'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- the greeting ---------- */
  var closed = false;
  try { closed = localStorage.getItem(KEY) === '1'; } catch (e) {}
  if (!closed) {
    var hi = document.createElement('div');
    hi.className = 'xmas-hi';
    hi.setAttribute('role', 'status');
    hi.innerHTML =
      '<svg class="tree" viewBox="0 0 32 32" aria-hidden="true">' +
      '<path d="M16 3 9 13h4l-6 8h5l-6 7h20l-6-7h5l-6-8h4z" fill="#1FA35C"/>' +
      '<rect x="14" y="28" width="4" height="3" rx="1" fill="#8B5A2B"/>' +
      '<path d="m16 .8 1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="#FFD36B"/>' +
      '<circle cx="13" cy="15" r="1.3" fill="#F03035"/><circle cx="19.5" cy="19" r="1.3" fill="#FFD36B"/>' +
      '<circle cx="12" cy="24" r="1.3" fill="#1A82E2"/><circle cx="20" cy="25" r="1.3" fill="#F03035"/></svg>' +
      '<p></p><button type="button" aria-label="Close the Christmas greeting">&times;</button>';
    var p = hi.querySelector('p');
    p.appendChild(document.createTextNode(msg + (link ? ' ' : '')));
    if (link) {
      var a = document.createElement('a');
      a.href = link;
      a.textContent = linkText + ' →';
      p.appendChild(a);
    }
    hi.querySelector('button').addEventListener('click', function () {
      hi.classList.remove('on');
      setTimeout(function () { hi.remove(); }, 650);
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
    });
    document.body.appendChild(hi);
    setTimeout(function () { hi.classList.add('on'); }, delay);
  }

  /* ---------- the snow ---------- */
  if (reduce) return;
  var canvas = document.createElement('canvas');
  canvas.className = 'xmas-snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var W = 0, H = 0, dpr = 1, flakes = [];
  function flake(anywhere) {
    var z = Math.random();                       /* depth: far flakes are small, faint and slow */
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -10,
      r: 0.8 + z * 2.2,
      a: 0.35 + z * 0.5,
      vy: 0.25 + z * 0.75,
      sway: 0.4 + Math.random() * 0.8,
      ph: Math.random() * Math.PI * 2
    };
  }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.round(Math.min(90, Math.max(28, W * H / 16000)));
    while (flakes.length < want) flakes.push(flake(true));
    flakes.length = want;
  }
  size();
  window.addEventListener('resize', size);

  var running = true, last = 0;
  document.addEventListener('visibilitychange', function () {
    running = !document.hidden;
    if (running) { last = 0; requestAnimationFrame(tick); }
  });
  function tick(t) {
    if (!running) return;
    var dt = last ? Math.min(3, (t - last) / 16.7) : 1;
    last = t;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.ph += 0.012 * dt;
      f.y += f.vy * dt;
      f.x += Math.sin(f.ph) * f.sway * 0.35 * dt;
      if (f.y > H + 10) { flakes[i] = flake(false); continue; }
      if (f.x < -10) f.x = W + 10; else if (f.x > W + 10) f.x = -10;
      ctx.globalAlpha = f.a;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
