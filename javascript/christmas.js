/* Christmas touches, shared by every page: gentle snowfall, a string of fairy
   lights along the top, Santa hats on the navbar logo, and a small greeting with
   a countdown that the visitor can close. Runs only from 1 December to 6 January, so it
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
    '.xmas-hi .when { display: block; margin-bottom: .1rem; font-size: .66rem; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: #FF6B6B; }',
    /* a little snow settled on top of the card */
    '.xmas-hi .cap { position: absolute; left: 12px; top: -7px; width: calc(100% - 24px); height: 12px; pointer-events: none; }',

    /* fairy lights hanging along the top edge of the screen */
    '.xmas-lights { position: fixed; left: 0; right: 0; top: env(safe-area-inset-top); height: 22px; z-index: 9992; pointer-events: none; overflow: visible; }',
    '.xmas-lights .bulb { animation: xmas-twinkle 2.4s ease-in-out infinite; }',
    '@keyframes xmas-twinkle { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }',

    /* Santa hat on the navbar logo */
    '.xmas-hat-wrap { position: relative; display: inline-flex; flex: none; }',
    '.xmas-hat { position: absolute; width: 78%; left: 32%; top: -52%; transform: rotate(18deg); pointer-events: none; filter: drop-shadow(0 2px 3px rgba(0,0,0,.45)); }',

    '@media (prefers-reduced-motion: reduce) { .xmas-hi { transition: none; } .xmas-lights .bulb { animation: none; } }'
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
      '<p></p><button type="button" aria-label="Close the Christmas greeting">&times;</button>' +
      '<svg class="cap" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M0 8C6 2 14 1 22 4s14 1 22-1 16 3 26 3 14-5 24-4 14 5 24 4 14-4 22-3 14 4 22 3 10-3 18-1 10 3 16 2v7H0z" fill="#F4F8FB"/></svg>';
    var p = hi.querySelector('p');
    var when = document.createElement('span');
    when.className = 'when';
    when.textContent = countdown();
    p.appendChild(when);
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

  /* ---------- countdown line for the greeting ---------- */
  function countdown() {
    var today = new Date(now.getFullYear(), m, d);
    var day = 864e5;
    if (m === 11 && d < 25) {
      var n = Math.round((new Date(now.getFullYear(), 11, 25) - today) / day);
      return n === 1 ? 'Christmas is tomorrow' : n + ' days to Christmas';
    }
    if (m === 11 && d === 25) return 'Merry Christmas!';
    if (m === 11) {
      var k = Math.round((new Date(now.getFullYear() + 1, 0, 1) - today) / day);
      return k === 1 ? 'New Year tomorrow' : k + ' days to the New Year';
    }
    if (m === 0) return 'Happy New Year!';
    return 'Season’s greetings';
  }

  /* ---------- fairy lights along the top ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  var lights = document.createElementNS(NS, 'svg');
  lights.setAttribute('class', 'xmas-lights');
  lights.setAttribute('aria-hidden', 'true');
  document.body.appendChild(lights);
  var COLORS = ['#FF4D4D', '#FFD36B', '#34D27B', '#4DA3FF', '#FF8FD1'];
  function drawLights() {
    var w = window.innerWidth, span = w < 640 ? 64 : 88, sag = 9, html = '';
    lights.setAttribute('viewBox', '0 0 ' + w + ' 22');
    lights.setAttribute('width', w);
    var wire = 'M0 1';
    for (var x = 0; x < w + span; x += span) wire += ' Q' + (x + span / 2) + ' ' + (1 + sag * 2) + ' ' + (x + span) + ' 1';
    html += '<path d="' + wire + '" fill="none" stroke="#1E2B22" stroke-width="1.4"/>';
    var i = 0;
    for (var bx = span / 4; bx < w; bx += span / 2, i++) {
      /* the wire's height at this point of the sag */
      var t = ((bx % span) / span), y = 1 + sag * 2 * 2 * t * (1 - t);
      var c = COLORS[i % COLORS.length], delay = ((i * 0.37) % 2.4).toFixed(2);
      html += '<g transform="translate(' + bx.toFixed(1) + ' ' + y.toFixed(1) + ')">' +
        '<rect x="-1.6" y="0" width="3.2" height="3" rx=".6" fill="#2A3A2E"/>' +
        '<g class="bulb" style="animation-delay:-' + delay + 's">' +
        '<ellipse cx="0" cy="6.6" rx="5.5" ry="6.5" fill="' + c + '" opacity=".28"/>' +
        '<ellipse cx="0" cy="6.4" rx="2.6" ry="3.6" fill="' + c + '"/>' +
        '<ellipse cx="-.8" cy="5.2" rx=".7" ry="1.1" fill="#fff" opacity=".7"/></g></g>';
    }
    lights.innerHTML = html;
  }
  drawLights();
  window.addEventListener('resize', drawLights);

  /* ---------- Santa hat on the navbar logo ---------- */
  var HAT = '<svg class="xmas-hat" viewBox="0 0 40 32" aria-hidden="true">' +
    '<path d="M6 25C9 13 17 5 28 4c5 0 8 4 8 9 0 2-1 4-3 5l-3-6c-3 3-6 8-7 13z" fill="#E5343C"/>' +
    '<path d="M28 4c5 0 8 4 8 9l-3 5-3-6c2-3 1-6-2-8z" fill="#B8242B"/>' +
    '<rect x="2" y="22" width="26" height="8" rx="4" fill="#F4F8FB"/>' +
    '<circle cx="33" cy="20" r="4.2" fill="#F4F8FB"/></svg>';
  var logos = document.querySelectorAll('.nav .brand img, .nav .nav-brand img');
  Array.prototype.forEach.call(logos, function (img) {
    var wrap = document.createElement('span');
    wrap.className = 'xmas-hat-wrap';
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);
    wrap.insertAdjacentHTML('beforeend', HAT);
  });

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
