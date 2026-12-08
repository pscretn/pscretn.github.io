/* Christmas touches, shared by every page: gentle snowfall, a string of fairy
   lights along the top, a little Christmas tree in the bottom-right corner,
   Santa's sleigh and reindeer running across the top now and then, and a small
   greeting with a countdown that the visitor can close. Runs only from 1 December to 6 January, so it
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

    /* a little Christmas tree standing in the bottom-right corner */
    '.xmas-tree { position: fixed; right: max(14px, env(safe-area-inset-right)); bottom: env(safe-area-inset-bottom); width: 88px; height: 120px;',
    '  z-index: 9989; pointer-events: none; filter: drop-shadow(0 6px 14px rgba(0,0,0,.55)); }',
    '.xmas-tree .bulb { animation: xmas-twinkle 1.8s ease-in-out infinite; }',
    '.xmas-tree .star { animation: xmas-glow 2.6s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }',
    '@keyframes xmas-glow { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .75; transform: scale(.88); } }',

    /* Santa and his reindeer running across the top of the screen */
    '.xmas-sleigh { position: fixed; left: 0; top: calc(78px + env(safe-area-inset-top)); width: 280px; height: 84px; z-index: 9989;',
    '  pointer-events: none; transform: translateX(-360px); will-change: transform; }',
    '.xmas-sleigh svg { width: 100%; height: 100%; overflow: visible; animation: xmas-bob 1.1s ease-in-out infinite; filter: drop-shadow(0 4px 8px rgba(0,0,0,.5)); }',
    '@keyframes xmas-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }',
    '.xmas-sleigh .leg { transform-box: fill-box; transform-origin: 50% 0; animation: xmas-gallop .42s ease-in-out infinite alternate; }',
    '.xmas-sleigh .leg.b { animation-delay: -.21s; }',
    '@keyframes xmas-gallop { from { transform: rotate(-32deg); } to { transform: rotate(30deg); } }',
    '.xmas-sleigh .nose { animation: xmas-twinkle .9s ease-in-out infinite; }',
    '.xmas-sleigh .spark { animation: xmas-twinkle .7s ease-in-out infinite; }',

    /* phones: smaller tree and sleigh, and the greeting leaves room for the tree */
    '@media (max-width: 40rem) {',
    '  .xmas-tree { width: 62px; height: 84px; right: 8px; }',
    '  .xmas-sleigh { width: 190px; height: 57px; top: calc(70px + env(safe-area-inset-top)); }',
    '  .xmas-hi { max-width: calc(100vw - 32px - 64px); }',
    '}',
    'body:has(.drawer.open) .xmas-tree, body:has(.drawer.open) .xmas-sleigh { opacity: 0; }',

    '@media (prefers-reduced-motion: reduce) { .xmas-hi { transition: none; } .xmas-lights .bulb, .xmas-tree .bulb, .xmas-tree .star { animation: none; } }'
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

  /* ---------- a Christmas tree in the bottom-right corner ---------- */
  var tree = document.createElement('div');
  tree.className = 'xmas-tree';
  tree.setAttribute('aria-hidden', 'true');
  tree.innerHTML =
    '<svg viewBox="0 0 88 120" width="100%" height="100%">' +
    /* three tiers of branches, darker towards the bottom, with snow on the tips */
    '<path d="M44 14 21 46h46z" fill="#22A055"/>' +
    '<path d="M44 30 14 70h60z" fill="#1C8C4A"/>' +
    '<path d="M44 50 6 98h76z" fill="#17773F"/>' +
    '<path d="M21 46q4-3 8 0t8 0 8 0 8 0 8 0 6 0M14 70q5-3 10 0t10 0 10 0 10 0 10 0 10 0M6 98q6-3 12 0t12 0 13 0 13 0 13 0 13 0" fill="none" stroke="#EAF3F7" stroke-width="2.4" stroke-linecap="round"/>' +
    /* a gold garland */
    '<path d="M27 40q17 8 33-2M19 62q25 11 50-3M12 88q32 13 64-4" fill="none" stroke="#F2C14E" stroke-width="1.4" opacity=".9"/>' +
    '<rect x="38" y="98" width="12" height="11" rx="1.5" fill="#7A4A24"/>' +
    /* baubles */
    '<circle class="bulb" cx="34" cy="38" r="2.6" fill="#FF4D4D"/>' +
    '<circle class="bulb" cx="53" cy="42" r="2.4" fill="#4DA3FF" style="animation-delay:-.6s"/>' +
    '<circle class="bulb" cx="27" cy="60" r="2.8" fill="#FFD36B" style="animation-delay:-1.1s"/>' +
    '<circle class="bulb" cx="47" cy="63" r="2.6" fill="#FF8FD1" style="animation-delay:-.3s"/>' +
    '<circle class="bulb" cx="62" cy="58" r="2.4" fill="#FF4D4D" style="animation-delay:-1.4s"/>' +
    '<circle class="bulb" cx="20" cy="85" r="2.8" fill="#4DA3FF" style="animation-delay:-.9s"/>' +
    '<circle class="bulb" cx="40" cy="88" r="2.8" fill="#FF4D4D" style="animation-delay:-1.6s"/>' +
    '<circle class="bulb" cx="60" cy="84" r="2.8" fill="#FFD36B" style="animation-delay:-.2s"/>' +
    '<circle class="bulb" cx="72" cy="92" r="2.4" fill="#34D27B" style="animation-delay:-1.2s"/>' +
    /* the star */
    '<path class="star" d="m44 2 3.3 6.8 7.5 1-5.5 5.2 1.4 7.4L44 18.8l-6.7 3.6 1.4-7.4-5.5-5.2 7.5-1z" fill="#FFD36B" stroke="#FFF2C4" stroke-width=".8"/>' +
    /* gifts */
    '<rect x="8" y="102" width="22" height="16" rx="2" fill="#E5343C"/><rect x="17" y="102" width="4" height="16" fill="#FFD36B"/><rect x="8" y="108" width="22" height="4" fill="#FFD36B"/>' +
    '<rect x="58" y="105" width="20" height="13" rx="2" fill="#2F7DE1"/><rect x="66" y="105" width="4" height="13" fill="#F4F8FB"/><rect x="58" y="109.5" width="20" height="3.5" fill="#F4F8FB"/>' +
    '</svg>';
  document.body.appendChild(tree);

  /* ---------- Santa and his reindeer, running across now and then ---------- */
  function reindeer(x, y, rudolph) {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      /* legs first, so the body sits over their tops */
      '<g class="leg b"><path d="M-12 3v13" stroke="#6E4524" stroke-width="2.6" stroke-linecap="round"/></g>' +
      '<g class="leg"><path d="M-7 3v13" stroke="#5C391E" stroke-width="2.6" stroke-linecap="round"/></g>' +
      '<g class="leg"><path d="M8 3v13" stroke="#6E4524" stroke-width="2.6" stroke-linecap="round"/></g>' +
      '<g class="leg b"><path d="M12 3v13" stroke="#5C391E" stroke-width="2.6" stroke-linecap="round"/></g>' +
      '<ellipse cx="0" cy="0" rx="16" ry="7.5" fill="#8B5A2B"/>' +
      '<ellipse cx="-1" cy="3" rx="11" ry="3.5" fill="#B07A45"/>' +
      '<path d="M-16-2q-5-2-4-6 3 1 5 4z" fill="#F4E6D2"/>' +
      '<path d="M9-4 15-16l6 2-5 11z" fill="#8B5A2B"/>' +
      '<ellipse cx="22" cy="-17" rx="7" ry="4" fill="#8B5A2B" transform="rotate(12 22 -17)"/>' +
      '<path d="M15-21l-3-3 4 1z" fill="#6E4524"/>' +
      '<circle cx="21" cy="-18.5" r="1" fill="#111"/>' +
      '<path d="M17-21q-2-7-7-9M14-26l-4-1M19-21q2-7 0-11M19.5-27l4-2" fill="none" stroke="#D9B98C" stroke-width="1.6" stroke-linecap="round"/>' +
      (rudolph
        ? '<circle class="nose" cx="29" cy="-15.5" r="5" fill="#FF3B3B" opacity=".35"/><circle cx="29" cy="-15.5" r="2.4" fill="#FF3B3B"/>'
        : '<circle cx="29" cy="-15.5" r="1.8" fill="#2A1A10"/>') +
      '<path d="M-6-6q8 3 16 0" fill="none" stroke="#C8202B" stroke-width="2"/>' +
      '</g>';
  }
  var sleigh = document.createElement('div');
  sleigh.className = 'xmas-sleigh';
  sleigh.setAttribute('aria-hidden', 'true');
  sleigh.innerHTML =
    '<svg viewBox="-30 0 330 84">' +
    /* a trail of gold sparkles behind the sleigh */
    '<circle class="spark" cx="-22" cy="60" r="1.6" fill="#FFD36B"/>' +
    '<circle class="spark" cx="-10" cy="52" r="1.2" fill="#FFF2C4" style="animation-delay:-.3s"/>' +
    '<circle class="spark" cx="-16" cy="44" r="1" fill="#FFD36B" style="animation-delay:-.5s"/>' +
    '<circle class="spark" cx="-4" cy="64" r="1.3" fill="#FFF2C4" style="animation-delay:-.15s"/>' +
    /* reins from Santa to the reindeer */
    '<path d="M70 40Q115 26 140 46T246 38" fill="none" stroke="#F2C14E" stroke-width="1.2"/>' +
    /* the sack of presents */
    '<path d="M8 50q-6-16 6-24 4-4 8 0 12 8 6 24z" fill="#2E7D46"/><path d="M12 27q2 4 8 0" stroke="#F2C14E" stroke-width="2" fill="none"/>' +
    '<rect x="16" y="20" width="9" height="8" rx="1.5" fill="#4DA3FF" transform="rotate(-12 20 24)"/>' +
    /* Santa */
    '<ellipse cx="56" cy="40" rx="12" ry="12" fill="#E5343C"/>' +
    '<rect x="44" y="40" width="24" height="4" fill="#2A1A10"/><rect x="54" y="40" width="5" height="4" fill="#F2C14E"/>' +
    '<path d="M64 36q8-2 10-8" stroke="#E5343C" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="74" cy="28" r="2.6" fill="#2A1A10"/>' +
    '<circle cx="58" cy="22" r="6.5" fill="#F2C9A0"/>' +
    '<path d="M51 24q7 13 14 0-3 4-7 4t-7-4z" fill="#F4F8FB"/>' +
    '<path d="M51 19q1-9 9-9 5 0 7 5l-5 4z" fill="#E5343C"/><path d="M60 10q-8-2-12 5" stroke="#E5343C" stroke-width="4" stroke-linecap="round" fill="none"/>' +
    '<circle cx="47" cy="16" r="2.6" fill="#F4F8FB"/><rect x="50" y="17" width="17" height="3.6" rx="1.8" fill="#F4F8FB"/>' +
    /* the sleigh */
    '<path d="M4 46h76q10 0 12 10l1 6H14q-12 0-10-16z" fill="#C8202B"/>' +
    '<path d="M4 46h76q10 0 12 10" fill="none" stroke="#F2C14E" stroke-width="2"/>' +
    '<path d="M16 62v8M78 62v8" stroke="#F2C14E" stroke-width="2"/>' +
    '<path d="M2 72h86q12 0 12-10 0-5-5-5" fill="none" stroke="#F2C14E" stroke-width="2.6" stroke-linecap="round"/>' +
    reindeer(140, 52, false) + reindeer(192, 46, false) + reindeer(244, 40, true) +
    '</svg>';
  document.body.appendChild(sleigh);
  /* one run across the screen, rising a little in the middle; it waits while
     the tab is hidden, and never runs for visitors who turn off animations */
  var GAP = 4000;   /* pause between one run ending and the next starting */
  function fly() {
    if (reduce || !sleigh.animate) return;
    if (document.hidden) { setTimeout(fly, GAP); return; }
    var w = window.innerWidth, sw = sleigh.offsetWidth;
    var run = sleigh.animate([
      { transform: 'translate(' + (-sw - 40) + 'px, 24px)' },
      { transform: 'translate(' + Math.round(w / 2 - sw / 2) + 'px, -8px)' },
      { transform: 'translate(' + (w + 40) + 'px, 18px)' }
    ], { duration: Math.max(7000, w * 8), easing: 'linear' });
    run.onfinish = function () { setTimeout(fly, GAP); };
  }
  setTimeout(fly, delay + 2500);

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
