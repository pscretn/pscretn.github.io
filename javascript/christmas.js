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
    '.xmas-hi a { color: #3DDC84; font-weight: 600; text-decoration: none; }',
    '.xmas-hi a:hover { text-decoration: underline; }',
    '.xmas-hi button { flex: none; width: 1.9rem; height: 1.9rem; border-radius: 50%; border: 1px solid rgba(255,255,255,.16);',
    '  background: rgba(255,255,255,.06); color: #C9D0D8; font-size: 1rem; line-height: 1; cursor: pointer; }',
    '.xmas-hi button:hover { color: #fff; border-color: rgba(255,255,255,.4); }',
    '.xmas-hi .when { display: block; margin-bottom: .1rem; font-size: .66rem; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: #FF4D4D; }',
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
    '  .xmas-tree { width: 52px; height: 71px; right: 6px; }',
    '  .xmas-hi .tree { display: none; }',
    '  .xmas-sleigh { width: 190px; height: 57px; top: calc(70px + env(safe-area-inset-top)); }',
    '  .xmas-hi { max-width: calc(100vw - 32px - 52px); }',
    '}',
    'body:has(.drawer.open) .xmas-tree, body:has(.drawer.open) .xmas-sleigh { opacity: 0; }',

    /* the music button, just above the tree */
    '.xmas-music { position: fixed; right: max(16px, env(safe-area-inset-right)); bottom: calc(132px + env(safe-area-inset-bottom)); z-index: 9991;',
    '  display: inline-flex; align-items: center; gap: .45rem; height: 2.5rem; padding: 0 .95rem 0 .75rem; border-radius: 99px; cursor: pointer;',
    '  font: 600 .8rem/1 ui-sans-serif, -apple-system, "Segoe UI", Roboto, sans-serif; color: #F4F6F8;',
    '  background: rgba(12, 16, 20, .82); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);',
    '  border: 1px solid rgba(255,255,255,.16); box-shadow: 0 12px 30px -14px rgba(0,0,0,.8); }',
    '.xmas-music:hover { border-color: rgba(61,220,132,.6); }',
    '.xmas-music svg { width: 1.1rem; height: 1.1rem; }',
    '.xmas-music[aria-pressed="true"] { border-color: #3DDC84; box-shadow: 0 0 22px -6px rgba(61,220,132,.7); }',
    '.xmas-music[aria-pressed="true"] svg { animation: xmas-bob .6s ease-in-out infinite; }',
    '@media (max-width: 40rem) { .xmas-music { bottom: calc(80px + env(safe-area-inset-bottom)); right: 10px; padding: 0; width: 2.5rem; justify-content: center; } .xmas-music span { display: none; } }',
    'body:has(.drawer.open) .xmas-music { opacity: 0; pointer-events: none; }',

    '@media (prefers-reduced-motion: reduce) { .xmas-hi { transition: none; } .xmas-lights .bulb, .xmas-tree .bulb, .xmas-tree .star { animation: none; } }'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- the season's colours ----------
     For the season each page swaps its own accent colours for red, green,
     white, an icy blue and gold. Every page keeps its colours in CSS variables, so this only changes
     those variables plus the few places where a colour is typed in directly.
     A colour that fills a box under white text gets green, red or blue, never white. */
  var R = '#E5343C', G = '#1FB75A', W = '#F4F8FB', B = '#3AA8F0', Y = '#F5C542';   /* red, green, white, an icy blue and gold */
  var page = /dj_pscretn/.test(location.pathname) ? 'dj' : /trilitlabs/.test(location.pathname) ? 'tl' : 'home';
  document.documentElement.classList.add('xmas-theme', 'xmas-' + page);
  var theme = document.createElement('style');
  theme.textContent = ({
    home: [
      'html.xmas-home { --red: ' + R + '; --green: ' + G + '; --blue: ' + B + '; --hot: ' + R + ';',
      '  --rgb: linear-gradient(90deg, ' + R + ' 0 33.34%, ' + G + ' 33.34% 66.67%, ' + B + ' 66.67% 100%); }',
      /* the big coloured word in the hero gets its colours letter by letter */
      '.xmas-home .grad [style*="rgb(240, 48, 53)"] { color: ' + R + ' !important; }',
      '.xmas-home .grad [style*="rgb(0, 208, 128)"] { color: ' + G + ' !important; }',
      '.xmas-home .grad [style*="rgb(26, 130, 226)"] { color: ' + B + ' !important; }',
      '.xmas-home .aurora i:nth-child(1) { background: ' + R + '; }',
      '.xmas-home .aurora i:nth-child(2) { background: ' + G + '; }',
      '.xmas-home .aurora i:nth-child(3) { background: ' + B + '; }',
      '.xmas-home .panel .badge { background: rgba(255,255,255,.14); }',
      '.xmas-home .eyebrow { color: ' + Y + '; }',
      '.xmas-home .sgrid .prod:nth-child(2), .xmas-home .ccard[style*="#00A866"] { --c: ' + G + ' !important; }',
      /* the white buttons turn red */
      '.xmas-home .btn-w, .xmas-home .btn-w:hover { background: ' + R + '; color: #fff; }',
      /* no fade on these: this script runs after the page has drawn, and a fade from white would hide the white text for a moment */
      '.xmas-home .call { background: ' + R + '; color: #fff; transition: none; }',
      '.xmas-home .call:hover { background: ' + G + '; }',
      '.xmas-home .nav-pill a:hover { background: rgba(229,52,60,.22); }',
      '.xmas-home .f-links a:hover { color: #3DDC84; }'
    ],
    tl: [
      'html.xmas-tl { --amber: ' + R + '; --mint: ' + G + '; --blue: ' + B + ';',
      '  --tri: linear-gradient(90deg, ' + R + ', ' + W + ' 33%, ' + B + ' 66%, ' + G + '); }',
      'html.xmas-tl .r20 { --accent: ' + R + '; --accent2: #FF6B70; --mint: ' + G + '; --blue: ' + B + '; }',
      '.xmas-tl .mega { background-image: linear-gradient(100deg, ' + R + ' 5%, ' + Y + ' 25%, ' + W + ' 44%, ' + B + ' 66%, ' + G + ' 88%); }',
      '.xmas-tl .wl-price b { color: ' + Y + '; }',
      /* the moving silk background is drawn in orange, teal and blue; turning its hue moves those to red and green */
      '.xmas-tl #silk { filter: hue-rotate(-38deg); }',
      '.xmas-tl .silk-fallback { background: radial-gradient(60rem 30rem at 80% 10%, rgba(229,52,60,.16), transparent 60%),',
      '  radial-gradient(50rem 28rem at 10% 60%, rgba(31,183,90,.12), transparent 60%), var(--bg); }',
      '.xmas-tl .next { box-shadow: 0 10px 30px -12px rgba(31,183,90,.7); }',
      '.xmas-tl .announce { border-color: rgba(229,52,60,.45); background: rgba(229,52,60,.08); }',
      '.xmas-tl .announce:hover { background: rgba(229,52,60,.16); border-color: ' + R + '; }',
      '.xmas-tl .index-l a:hover, .xmas-tl .row-i:hover { border-color: rgba(229,52,60,.5); }',
      '.xmas-tl .index-l a:hover { background: rgba(229,52,60,.06); }',
      '.xmas-tl .body p.d2-note { border-color: rgba(229,52,60,.35); background: rgba(229,52,60,.06); }',
      '.xmas-tl .wl-node.me { border-color: rgba(229,52,60,.55); }',
      '.xmas-tl .wl-node.me .bar::before, .xmas-tl .wl-node.me .bar::after { border-top-color: rgba(229,52,60,.7); }',
      '.xmas-tl .btn-hot { background: ' + R + '; color: #fff; transition: transform .3s; }',
      '.xmas-tl .menu a:hover, .xmas-tl .menu a.on { background: rgba(229,52,60,.2); }'
    ],
    dj: [
      /* a deeper green here, because the buttons carry white text on it */
      'html.xmas-dj { --violet: #179E4E; --pink: ' + R + '; --cyan: ' + B + '; }',
      '.xmas-dj .hero-glow { background: radial-gradient(ellipse at 35% 40%, rgba(31,183,90,.26), transparent 58%),',
      '  radial-gradient(ellipse at 68% 55%, rgba(229,52,60,.22), transparent 60%); }',
      '.xmas-dj .laser { background: linear-gradient(to bottom, rgba(31,183,90,.2), transparent 62%); }',
      '.xmas-dj .laser.b { background: linear-gradient(to bottom, rgba(229,52,60,.18), transparent 62%); }',
      '.xmas-dj .laser.c { background: linear-gradient(to bottom, rgba(58,168,240,.14), transparent 58%); }',
      '.xmas-dj .card::before, .xmas-dj .deck::before { background-image: linear-gradient(115deg, transparent 35%, rgba(31,183,90,.14) 50%, transparent 65%); }',
      '.xmas-dj .btn:hover, .xmas-dj .crow:hover { background: rgba(31,183,90,.12); }',
      '.xmas-dj .btn-hot:hover { background: linear-gradient(100deg, var(--pink), var(--violet)); }',
      '.xmas-dj .btn-hot { box-shadow: 0 6px 30px -8px rgba(229,52,60,.6); }',
      '.xmas-dj .jog-centre { box-shadow: 0 0 26px -4px rgba(229,52,60,.7); }',
      '.xmas-dj .jog-rim { box-shadow: 0 20px 60px -20px rgba(31,183,90,.5), inset 0 0 0 1px #3A3A50; }',
      '.xmas-dj .jog.locked .jog-rim { box-shadow: 0 20px 70px -18px rgba(58,168,240,.75), inset 0 0 0 1px var(--cyan); }',
      '.xmas-dj .card:hover, .xmas-dj .gig:hover { border-color: rgba(31,183,90,.5); }',
      '.xmas-dj .gig.next { background: linear-gradient(100deg, rgba(31,183,90,.16), rgba(229,52,60,.06) 60%, var(--raised)); border-color: rgba(31,183,90,.5); }',
      '.xmas-dj .book { background: linear-gradient(160deg, rgba(31,183,90,.14), rgba(229,52,60,.08) 55%, transparent); }',
      '.xmas-dj .hero-name .dj { color: ' + Y + '; }',
      '.xmas-dj .hero-name .word { background-image: linear-gradient(100deg, #fff 8%, ' + Y + ' 32%, ' + G + ' 54%, ' + R + ' 76%, ' + B + '); }',
      '.xmas-dj .nav-links a:hover { color: #3DDC84; }'
    ]
  })[page].concat([
    /* on every page: a red and green scrollbar, a candy-cane stripe on top of the footer,
       and soft red, blue and green glows in the corners */
    'html.xmas-theme { scrollbar-color: ' + R + ' #0B0B0F; }',
    'html.xmas-theme::-webkit-scrollbar { width: 11px; background: #0B0B0F; }',
    'html.xmas-theme::-webkit-scrollbar-thumb { border-radius: 99px; border: 2px solid #0B0B0F; background: linear-gradient(' + R + ', ' + G + '); }',
    'html.xmas-theme footer { border-top: 5px solid transparent;',
    '  border-image: repeating-linear-gradient(90deg, ' + R + ' 0 18px, ' + W + ' 18px 36px, ' + G + ' 36px 54px, ' + W + ' 54px 72px, ' + B + ' 72px 90px, ' + W + ' 90px 108px, ' + Y + ' 108px 126px, ' + W + ' 126px 144px) 1; }',
    '.xmas-edge { position: fixed; inset: 0; z-index: 9987; pointer-events: none; mix-blend-mode: screen;',
    '  background: radial-gradient(70vmax 45vmax at 0% 0%, rgba(229,52,60,.11), transparent 62%),',
    '  radial-gradient(55vmax 35vmax at 100% 0%, rgba(58,168,240,.08), transparent 60%),',
    '  radial-gradient(70vmax 45vmax at 100% 100%, rgba(31,183,90,.11), transparent 62%); }'
  ]).join('\n');
  document.head.appendChild(theme);
  var edge = document.createElement('div');
  edge.className = 'xmas-edge';
  edge.setAttribute('aria-hidden', 'true');
  document.body.appendChild(edge);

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
      '<path d="m16 .8 1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="#F4F8FB"/>' +
      '<circle cx="13" cy="15" r="1.3" fill="#F03035"/><circle cx="19.5" cy="19" r="1.3" fill="#F4F8FB"/>' +
      '<circle cx="12" cy="24" r="1.3" fill="#F4F8FB"/><circle cx="20" cy="25" r="1.3" fill="#F03035"/></svg>' +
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
  var COLORS = ['#FF3B3B', '#2FD46B', '#FFD24D', '#F4F8FB', '#4DB5FF'];  /* red, green, gold, white, blue */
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
    '<path d="M27 40q17 8 33-2M19 62q25 11 50-3M12 88q32 13 64-4" fill="none" stroke="#F4F8FB" stroke-width="1.4" opacity=".75"/>' +
    '<rect x="38" y="98" width="12" height="11" rx="1.5" fill="#7A4A24"/>' +
    /* baubles */
    '<circle class="bulb" cx="34" cy="38" r="2.6" fill="#FF3B3B"/>' +
    '<circle class="bulb" cx="53" cy="42" r="2.4" fill="#F4F8FB" style="animation-delay:-.6s"/>' +
    '<circle class="bulb" cx="27" cy="60" r="2.8" fill="#F4F8FB" style="animation-delay:-1.1s"/>' +
    '<circle class="bulb" cx="47" cy="63" r="2.6" fill="#FF3B3B" style="animation-delay:-.3s"/>' +
    '<circle class="bulb" cx="62" cy="58" r="2.4" fill="#F4F8FB" style="animation-delay:-1.4s"/>' +
    '<circle class="bulb" cx="20" cy="85" r="2.8" fill="#FF3B3B" style="animation-delay:-.9s"/>' +
    '<circle class="bulb" cx="40" cy="88" r="2.8" fill="#F4F8FB" style="animation-delay:-1.6s"/>' +
    '<circle class="bulb" cx="60" cy="84" r="2.8" fill="#FF3B3B" style="animation-delay:-.2s"/>' +
    '<circle class="bulb" cx="72" cy="92" r="2.4" fill="#F4F8FB" style="animation-delay:-1.2s"/>' +
    /* the star */
    '<path class="star" d="m44 2 3.3 6.8 7.5 1-5.5 5.2 1.4 7.4L44 18.8l-6.7 3.6 1.4-7.4-5.5-5.2 7.5-1z" fill="#FFD24D" stroke="#FFF1B8" stroke-width=".8"/>' +
    /* gifts */
    '<rect x="8" y="102" width="22" height="16" rx="2" fill="#E5343C"/><rect x="17" y="102" width="4" height="16" fill="#F4F8FB"/><rect x="8" y="108" width="22" height="4" fill="#F4F8FB"/>' +
    '<rect x="58" y="105" width="20" height="13" rx="2" fill="#1FA35C"/><rect x="66" y="105" width="4" height="13" fill="#F4F8FB"/><rect x="58" y="109.5" width="20" height="3.5" fill="#F4F8FB"/>' +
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
    '<circle class="spark" cx="-22" cy="60" r="1.6" fill="#F4F8FB"/>' +
    '<circle class="spark" cx="-10" cy="52" r="1.2" fill="#FF3B3B" style="animation-delay:-.3s"/>' +
    '<circle class="spark" cx="-16" cy="44" r="1" fill="#F4F8FB" style="animation-delay:-.5s"/>' +
    '<circle class="spark" cx="-4" cy="64" r="1.3" fill="#2FD46B" style="animation-delay:-.15s"/>' +
    /* reins from Santa to the reindeer */
    '<path d="M70 40Q115 26 140 46T246 38" fill="none" stroke="#F4F8FB" stroke-width="1.2" opacity=".85"/>' +
    /* the sack of presents */
    '<path d="M8 50q-6-16 6-24 4-4 8 0 12 8 6 24z" fill="#2E7D46"/><path d="M12 27q2 4 8 0" stroke="#F4F8FB" stroke-width="2" fill="none"/>' +
    '<rect x="16" y="20" width="9" height="8" rx="1.5" fill="#FF3B3B" transform="rotate(-12 20 24)"/>' +
    /* Santa */
    '<ellipse cx="56" cy="40" rx="12" ry="12" fill="#E5343C"/>' +
    '<rect x="44" y="40" width="24" height="4" fill="#2A1A10"/><rect x="54" y="40" width="5" height="4" fill="#F4F8FB"/>' +
    '<path d="M64 36q8-2 10-8" stroke="#E5343C" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="74" cy="28" r="2.6" fill="#2A1A10"/>' +
    '<circle cx="58" cy="22" r="6.5" fill="#F2C9A0"/>' +
    '<path d="M51 24q7 13 14 0-3 4-7 4t-7-4z" fill="#F4F8FB"/>' +
    '<path d="M51 19q1-9 9-9 5 0 7 5l-5 4z" fill="#E5343C"/><path d="M60 10q-8-2-12 5" stroke="#E5343C" stroke-width="4" stroke-linecap="round" fill="none"/>' +
    '<circle cx="47" cy="16" r="2.6" fill="#F4F8FB"/><rect x="50" y="17" width="17" height="3.6" rx="1.8" fill="#F4F8FB"/>' +
    /* the sleigh */
    '<path d="M4 46h76q10 0 12 10l1 6H14q-12 0-10-16z" fill="#C8202B"/>' +
    '<path d="M4 46h76q10 0 12 10" fill="none" stroke="#F4F8FB" stroke-width="2"/>' +
    '<path d="M16 62v8M78 62v8" stroke="#F4F8FB" stroke-width="2"/>' +
    '<path d="M2 72h86q12 0 12-10 0-5-5-5" fill="none" stroke="#F4F8FB" stroke-width="2.6" stroke-linecap="round"/>' +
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

  /* ---------- Christmas music ----------
     Two public-domain carols, Jingle Bells and We Wish You a Merry Christmas,
     played by a small music-box synth in the browser: no audio file, nothing to
     license. Browsers only allow sound after the visitor does something, so it
     starts from the button. If they turned it on, the next page carries on at
     their first tap, click or key press. */
  var MKEY = 'xmas-music-on';
  var music = document.createElement('button');
  music.type = 'button';
  music.className = 'xmas-music';
  music.setAttribute('aria-pressed', 'false');
  music.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#FF3B3B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3" fill="#FF3B3B"/><circle cx="18" cy="16" r="3" fill="#FF3B3B"/></svg><span>Music</span>';
  music.setAttribute('aria-label', 'Play Christmas music');
  document.body.appendChild(music);

  var AC = window.AudioContext || window.webkitAudioContext;
  var actx = null, master = null, verb = null, playing = false, songTimer = 0, songIndex = 0;
  var onMusic = null;                       /* set by the DJ page's bell keyboard, so the two never play over each other */

  function hz(name) {                       /* "F#5" -> frequency */
    var mm = /^([A-G])(#?)(\d)$/.exec(name);
    var semi = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[mm[1]] + (mm[2] ? 1 : 0);
    return 440 * Math.pow(2, ((+mm[3] + 1) * 12 + semi - 69) / 12);
  }
  /* melody and bass as [note, beats]; '-' is a rest */
  var SONGS = [
    { bpm: 132, jingle: true,
      melody: 'E5 1,E5 1,E5 2,E5 1,E5 1,E5 2,E5 1,G5 1,C5 1.5,D5 .5,E5 4,F5 1,F5 1,F5 1.5,F5 .5,F5 1,E5 1,E5 1,E5 .5,E5 .5,E5 1,D5 1,D5 1,E5 1,D5 2,G5 2,' +
              'E5 1,E5 1,E5 2,E5 1,E5 1,E5 2,E5 1,G5 1,C5 1.5,D5 .5,E5 4,F5 1,F5 1,F5 1.5,F5 .5,F5 1,E5 1,E5 1,E5 .5,E5 .5,G5 1,G5 1,F5 1,D5 1,C5 4',
      bass: 'C3 4,C3 4,C3 4,C3 4,F3 4,C3 4,D3 4,G3 4,C3 4,C3 4,C3 4,C3 4,F3 4,C3 4,G3 4,C3 4' },
    { bpm: 150, jingle: false,
      melody: 'D5 1,G5 1,G5 .5,A5 .5,G5 .5,F#5 .5,E5 1,E5 1,E5 1,A5 1,A5 .5,B5 .5,A5 .5,G5 .5,F#5 1,D5 1,D5 1,B5 1,B5 .5,C6 .5,B5 .5,A5 .5,G5 1,E5 1,D5 .5,D5 .5,E5 1,A5 1,F#5 1,G5 2,' +
              'D5 1,G5 1,G5 1,G5 1,F#5 2,F#5 1,G5 1,F#5 1,E5 1,D5 2,A5 1,B5 1,A5 1,G5 1,D6 1,D5 1,D5 .5,D5 .5,E5 1,A5 1,F#5 1,G5 3',
      bass: '- 1,G3 3,C3 3,A3 3,D3 3,B3 3,E3 3,C3 2,D3 1,G3 3,G3 3,D3 3,A3 3,D3 3,G3 3,B3 3,C3 2,D3 1,G3 3' }
  ];
  function parse(s) { return s.split(',').map(function (x) { var p = x.trim().split(' '); return [p[0], +p[1]]; }); }

  function setup() {
    actx = new AC();
    master = actx.createGain();
    master.gain.value = 0.16;
    /* a little room: a short, generated reverb */
    verb = actx.createConvolver();
    var len = Math.round(actx.sampleRate * 1.8), ir = actx.createBuffer(2, len, actx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var data = ir.getChannelData(ch);
      for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    verb.buffer = ir;
    var wet = actx.createGain(); wet.gain.value = 0.32;
    master.connect(actx.destination);
    master.connect(verb); verb.connect(wet); wet.connect(actx.destination);
  }
  function bell(f, t, vol, len) {           /* a music-box note: a few sine partials, fast attack, long ring */
    [[1, 1], [2.01, 0.28], [3.98, 0.07]].forEach(function (pt) {
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.value = f * pt[0];
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * pt[1], t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len / pt[0]);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + len + 0.05);
    });
  }
  function bassNote(f, t, len) {
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.32, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(len, 1.4));
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + len + 0.05);
  }
  var noise = null;
  function jingle(t) {                      /* a soft sleigh-bell shake */
    if (!noise) {
      noise = actx.createBuffer(1, Math.round(actx.sampleRate * 0.25), actx.sampleRate);
      var nd = noise.getChannelData(0);
      for (var i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    }
    var s = actx.createBufferSource(), bp = actx.createBiquadFilter(), g = actx.createGain();
    s.buffer = noise; bp.type = 'bandpass'; bp.frequency.value = 7500; bp.Q.value = 1.2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    s.connect(bp); bp.connect(g); g.connect(master);
    s.start(t); s.stop(t + 0.25);
  }
  function playSong() {
    if (!playing) return;
    var song = SONGS[songIndex % SONGS.length], beat = 60 / song.bpm;
    var t0 = actx.currentTime + 0.15, t = t0, total = 0;
    parse(song.melody).forEach(function (n) {
      if (n[0] !== '-') bell(hz(n[0]), t, 0.5, Math.max(1.2, n[1] * beat * 1.6));
      t += n[1] * beat;
    });
    total = t - t0;
    t = t0;
    parse(song.bass).forEach(function (n) {
      if (n[0] !== '-') bassNote(hz(n[0]), t, n[1] * beat);
      t += n[1] * beat;
    });
    if (song.jingle) for (var b = 0; b < total / beat; b++) jingle(t0 + b * beat);
    songIndex++;
    songTimer = setTimeout(playSong, (total + 1.5) * 1000);   /* a short breath, then the next carol */
  }
  function cutAll() {                       /* fade out, then cut every note already scheduled */
    master.gain.setTargetAtTime(0, actx.currentTime, 0.08);
    var old = master;
    setTimeout(function () { old.disconnect(); }, 400);
    master = actx.createGain();
    master.gain.value = 0.16;
    master.connect(actx.destination); master.connect(verb);
  }
  function start() {
    if (!AC) return;
    if (!actx) setup();
    if (actx.state === 'suspended') actx.resume();
    if (playing) return;
    playing = true;
    if (onMusic) onMusic();
    master.gain.cancelScheduledValues(actx.currentTime);
    master.gain.setValueAtTime(0.16, actx.currentTime);
    playSong();
    music.setAttribute('aria-pressed', 'true');
    music.setAttribute('aria-label', 'Pause Christmas music');
    music.querySelector('span').textContent = 'Pause';
  }
  function stop(remember) {
    if (playing && actx) {
      playing = false;
      clearTimeout(songTimer);
      cutAll();
    }
    playing = false;
    music.setAttribute('aria-pressed', 'false');
    music.setAttribute('aria-label', 'Play Christmas music');
    music.querySelector('span').textContent = 'Music';
    if (remember) { try { localStorage.setItem(MKEY, '0'); } catch (e) {} }
  }
  music.addEventListener('click', function () {
    if (playing) { stop(true); return; }
    start();
    try { localStorage.setItem(MKEY, '1'); } catch (e) {}
  });
  /* they had it on: carry on at their first gesture on this page */
  var wasOn = false;
  try { wasOn = localStorage.getItem(MKEY) === '1'; } catch (e) {}
  if (wasOn) {
    var resume = function (e) {
      if (e && e.target && e.target.closest && e.target.closest('.xmas-music, .xk-sec')) return;   /* the button handles itself; so does the bell keyboard */
      if (e && e.type === 'keydown' && keysLive && KEYMAP[(e.key || '').toLowerCase()]) return;  /* a key played on the bell keyboard */
      ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { window.removeEventListener(ev, resume, true); });
      start();
    };
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, resume, true); });
  }
  /* step aside when a video or sound with audio starts (e.g. a reel's Sound on) */
  function mediaSound(e) {
    var el = e.target;
    if (playing && el && (el.tagName === 'VIDEO' || el.tagName === 'AUDIO') && !el.muted && el.volume > 0 && !el.paused) stop(false);
  }
  document.addEventListener('play', mediaSound, true);
  document.addEventListener('volumechange', mediaSound, true);
  document.addEventListener('visibilitychange', function () {
    if (!actx) return;
    if (document.hidden) actx.suspend(); else if (playing) actx.resume();
  });

  /* ---------- the jingle bell keyboard (DJ page only) ----------
     A small keyboard from C to E an octave up, played with the same music-box
     bells as the music button. Tap or click the keys, or use the computer
     keyboard while the section is on screen. Play performs a carol and lights
     each key as it sounds; Learn it lights the next key and waits for you. */
  var KEYMAP = {}, keysLive = false;
  if (page === 'dj' && AC) (function () {
    var WHITE = ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6'];
    var WKEYS = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'];
    var BLACK = [['C#5', 0, 'w'], ['D#5', 1, 'e'], ['F#5', 3, 't'], ['G#5', 4, 'y'], ['A#5', 5, 'u'], ['C#6', 7, 'o'], ['D#6', 8, 'p']];  /* [note, sits after white key n, computer key] */
    var NAMES = ['Jingle Bells', 'We Wish You a Merry Christmas'];
    var BELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a1.6 1.6 0 0 1 1.6 1.6v.5A6 6 0 0 1 18 11v4l2 2.2V18H4v-.8L6 15v-4a6 6 0 0 1 4.4-5.9v-.5A1.6 1.6 0 0 1 12 3z" fill="#F4F8FB"/>' +
      '<path d="M9.6 19.2a2.4 2.4 0 0 0 4.8 0z" fill="#F4F8FB"/><path d="M5.5 13.5h13" stroke="#E5343C" stroke-width="2.2"/></svg>';

    var st = document.createElement('style');
    st.textContent = [
      '.xk-sec { position: relative; overflow: hidden;',
      '  background: radial-gradient(42rem 22rem at 12% 0%, rgba(229,52,60,.13), transparent 70%), radial-gradient(42rem 22rem at 88% 100%, rgba(31,183,90,.13), transparent 70%); }',
      '.xk-panel { margin-top: 2.5rem; padding: clamp(.9rem, 3vw, 1.75rem); border: 1px solid rgba(255,255,255,.09); border-radius: 22px;',
      '  background: linear-gradient(180deg, #13131D, #0B0B12); box-shadow: 0 30px 80px -40px rgba(0,0,0,.9), inset 0 1px 0 rgba(255,255,255,.06); }',
      '.xk-bar { display: flex; flex-wrap: wrap; gap: .75rem; justify-content: space-between; align-items: center; }',
      '.xk-songs, .xk-actions { display: flex; flex-wrap: wrap; gap: .5rem; }',
      '.xk-sec button { font-family: inherit; -webkit-tap-highlight-color: transparent; }',
      '.xk-chip { padding: .55rem .95rem; border-radius: 99px; border: 1px solid rgba(255,255,255,.14); background: transparent; color: var(--muted, #8A88A0);',
      '  font-size: .82rem; font-weight: 600; cursor: pointer; transition: color .2s, border-color .2s, background .2s; }',
      '.xk-chip:hover { color: #fff; }',
      '.xk-chip[aria-pressed="true"] { color: #fff; border-color: #1FB75A; background: rgba(31,183,90,.14); }',
      '.xk-btn { display: inline-flex; align-items: center; gap: .45rem; height: 2.5rem; padding: 0 1.15rem; border-radius: 99px; border: 0; cursor: pointer;',
      '  font-size: .88rem; font-weight: 700; color: #fff; background: linear-gradient(100deg, #179E4E, #E5343C); box-shadow: 0 8px 26px -10px rgba(229,52,60,.7); }',
      '.xk-btn.alt { background: transparent; border: 1px solid rgba(255,255,255,.2); box-shadow: none; }',
      '.xk-btn.alt[aria-pressed="true"] { border-color: #1FB75A; background: rgba(31,183,90,.16); }',
      '.xk-bells { display: inline-flex; align-items: center; gap: .45rem; height: 2.5rem; padding: 0 .85rem; border-radius: 99px; cursor: pointer;',
      '  border: 1px solid rgba(229,52,60,.45); background: rgba(229,52,60,.1); color: #fff; font-size: .85rem; font-weight: 600; }',
      '.xk-bells svg { width: 1.15rem; height: 1.15rem; transform-origin: 50% 10%; }',
      '.xk-bells.shake svg { animation: xk-shake .4s ease-in-out; }',
      '@keyframes xk-shake { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(-22deg); } 60% { transform: rotate(18deg); } 85% { transform: rotate(-8deg); } }',
      '.xk-sec kbd { font: 600 .66rem/1 var(--mono, ui-monospace, monospace); padding: .2rem .35rem; border-radius: 5px; border: 1px solid rgba(255,255,255,.2); color: var(--muted, #8A88A0); }',
      '.xk-guide { display: flex; align-items: center; flex-wrap: wrap; gap: .4rem; min-height: 2.6rem; margin: 1.1rem 0 1rem; font-size: .9rem; color: var(--muted, #8A88A0); }',
      '.xk-guide b { display: inline-grid; place-items: center; min-width: 2rem; height: 2rem; padding: 0 .35rem; border-radius: 8px; background: rgba(255,255,255,.06);',
      '  color: #F4F8FB; font: 700 .82rem/1 var(--mono, ui-monospace, monospace); transition: transform .15s; }',
      '.xk-guide b.now { background: #1FB75A; color: #04170B; transform: scale(1.12); }',
      '.xk-guide .count { margin-left: auto; font-size: .78rem; }',
      '.xk-guide .yay { color: #fff; font-weight: 700; }',
      '.xk-keys { position: relative; display: flex; gap: 4px; height: clamp(150px, 22vw, 230px); user-select: none; -webkit-user-select: none; touch-action: pan-y; }',
      '.xk-w { position: relative; flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: .3rem; padding: 0 0 .8rem;',
      '  border: 0; border-radius: 0 0 10px 10px; cursor: pointer; color: #5B6470; font-size: .8rem; font-weight: 700;',
      '  background: linear-gradient(180deg, #DDE3E8, #FFFFFF 22%, #F3F6F9); box-shadow: inset 0 -7px 0 #C6CFD7, 0 8px 16px -8px rgba(0,0,0,.7);',
      '  transition: transform .08s, background .12s, box-shadow .12s, color .12s; }',
      '.xk-w kbd { color: #8B95A1; border-color: #CBD3DB; }',
      '.xk-w.on { color: #fff; transform: translateY(3px); background: linear-gradient(180deg, #FF7A7F, #E5343C); box-shadow: inset 0 -3px 0 #A3232A, 0 0 30px -4px rgba(229,52,60,.85); }',
      '.xk-w.on kbd { color: #fff; border-color: rgba(255,255,255,.6); }',
      '.xk-b { position: absolute; top: 0; z-index: 2; width: 6.2%; height: 60%; display: flex; align-items: flex-end; justify-content: center; padding: 0 0 .6rem;',
      '  border: 0; border-radius: 0 0 8px 8px; cursor: pointer; background: linear-gradient(180deg, #2C2C3A, #0E0E14);',
      '  box-shadow: inset 0 -6px 0 #000, 0 8px 12px -5px rgba(0,0,0,.85); transition: transform .08s, background .12s, box-shadow .12s; }',
      '.xk-b kbd { border-color: rgba(255,255,255,.14); }',
      '.xk-b.on { transform: translateY(2px); background: linear-gradient(180deg, #3CDB82, #179E4E); box-shadow: inset 0 -3px 0 #0C5E2D, 0 0 26px -4px rgba(31,183,90,.95); }',
      '.xk-b.on kbd { color: #fff; }',
      /* the key to play next in Learn it */
      '.xk-w.next, .xk-b.next { animation: xk-pulse 1s ease-in-out infinite; }',
      '.xk-w.next { background: linear-gradient(180deg, #CFF3DD, #FFFFFF 40%); }',
      '.xk-b.next { background: linear-gradient(180deg, #1C6B3C, #0E0E14); }',
      '@keyframes xk-pulse { 0%, 100% { box-shadow: inset 0 -7px 0 #C6CFD7, 0 0 0 0 rgba(31,183,90,.0); } 50% { box-shadow: inset 0 -7px 0 #C6CFD7, 0 0 0 4px rgba(31,183,90,.9); } }',
      '.xk-fx { position: absolute; z-index: 3; bottom: 64%; font: 700 1.5rem/1 "Segoe UI Symbol", ui-sans-serif, sans-serif; pointer-events: none; transform: translateX(-50%); animation: xk-float 1s ease-out forwards; }',
      '@keyframes xk-float { from { opacity: 1; transform: translate(-50%, 0) scale(.8); } to { opacity: 0; transform: translate(-50%, -110px) scale(1.25) rotate(14deg); } }',
      '.xk-tip { margin: 1rem 0 0; font-size: .8rem; color: var(--muted, #8A88A0); }',
      '.xk-tip .touch { display: none; }',
      '@media (hover: none) { .xk-sec kbd, .xk-tip .desk { display: none; } .xk-tip .touch { display: inline; } }',
      '@media (max-width: 40rem) {',
      '  .xk-keys { gap: 2px; height: 160px; }',
      '  .xk-w { border-radius: 0 0 6px 6px; font-size: .7rem; padding-bottom: .55rem; }',
      '  .xk-b { width: 7.4%; }',
      '  .xk-sec kbd { display: none; }',
      '  .xk-chip { font-size: .76rem; padding: .5rem .8rem; }',
      '  .xk-bar { flex-direction: column; align-items: stretch; }',
      '  .xk-guide b { min-width: 1.7rem; height: 1.7rem; }',
      '  .xk-guide b:nth-of-type(n+9) { display: none; }',
      '}',
      '@media (prefers-reduced-motion: reduce) { .xk-w.next, .xk-b.next { animation: none; box-shadow: 0 0 0 3px #1FB75A; } }'
    ].join('\n');
    document.head.appendChild(st);

    var sec = document.createElement('section');
    sec.id = 'jingle';
    sec.className = 'xk-sec';
    sec.setAttribute('aria-labelledby', 'xk-h');
    var keysHTML = WHITE.map(function (n, i) {
      return '<button type="button" class="xk-w" data-note="' + n + '" aria-label="' + n.charAt(0) + '"><span>' + n.charAt(0) + '</span><kbd>' + WKEYS[i].toUpperCase() + '</kbd></button>';
    }).join('') + BLACK.map(function (b) {
      return '<button type="button" class="xk-b" data-note="' + b[0] + '" aria-label="' + b[0].slice(0, 2) + '" style="left: calc(' + (b[1] + 1) * 10 + '% - 3.4%)"><kbd>' + b[2].toUpperCase() + '</kbd></button>';
    }).join('');
    sec.innerHTML =
      '<div class="wrap">' +
      '  <p class="eyebrow">Christmas special</p>' +
      '  <h2 id="xk-h">Jingle bell keyboard.</h2>' +
      '  <p class="lede">Tap the keys and play a carol. Press Play to hear it, or Learn it and follow the glowing keys.</p>' +
      '  <div class="xk-panel">' +
      '    <div class="xk-bar">' +
      '      <div class="xk-songs" role="group" aria-label="Carol">' +
      '        <button type="button" class="xk-chip" data-song="0" aria-pressed="true">' + NAMES[0] + '</button>' +
      '        <button type="button" class="xk-chip" data-song="1" aria-pressed="false">' + NAMES[1] + '</button>' +
      '      </div>' +
      '      <div class="xk-actions">' +
      '        <button type="button" class="xk-btn xk-play" aria-pressed="false">&#9654; Play</button>' +
      '        <button type="button" class="xk-btn alt xk-learn" aria-pressed="false">Learn it</button>' +
      '        <button type="button" class="xk-bells" aria-label="Shake the sleigh bells">' + BELL + '<span>Bells</span><kbd>B</kbd></button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="xk-guide" aria-live="polite"></div>' +
      '    <div class="xk-keys" role="group" aria-label="Keyboard">' + keysHTML + '</div>' +
      '    <p class="xk-tip"><span class="desk">Or use your computer keyboard: A S D F G H J K L ; for the white keys, W E T Y U O P for the black ones, B for the bells.</span>' +
      '<span class="touch">Slide a finger along the keys for a glissando.</span></p>' +
      '  </div>' +
      '</div>';
    var after = document.getElementById('deck') || document.getElementById('gigs');
    if (after && after.parentNode) after.parentNode.insertBefore(sec, after.nextSibling); else document.body.appendChild(sec);

    var keysEl = sec.querySelector('.xk-keys'), guide = sec.querySelector('.xk-guide');
    var playBtn = sec.querySelector('.xk-play'), learnBtn = sec.querySelector('.xk-learn'), bellsBtn = sec.querySelector('.xk-bells');
    var keyFor = {};
    [].forEach.call(sec.querySelectorAll('[data-note]'), function (k) { keyFor[k.getAttribute('data-note')] = k; });
    WHITE.forEach(function (n, i) { KEYMAP[WKEYS[i]] = n; });
    BLACK.forEach(function (b) { KEYMAP[b[2]] = b[0]; });
    KEYMAP.b = 'bells';

    var song = 0, tuneOn = false, tuneTimers = [], learning = false, seq = [], at = 0;

    function audio() {
      if (!actx) setup();
      if (actx.state === 'suspended') actx.resume();
      if (playing) stop(false);             /* the background carols make way */
    }
    function flash(note, ms) {
      var k = keyFor[note]; if (!k) return;
      k.classList.add('on');
      clearTimeout(k._t);
      k._t = setTimeout(function () { k.classList.remove('on'); }, ms || 200);
    }
    var fxN = 0;
    function sparkle(note) {
      if (reduce) return;
      var k = keyFor[note]; if (!k) return;
      var fx = document.createElement('span');
      fx.className = 'xk-fx';
      fx.textContent = ['♪', '❄', '♫', '★'][fxN++ % 4] + '︎';   /* FE0E: draw as text, not as an emoji */
      fx.style.color = ['#E5343C', '#F5C542', '#1FB75A', '#F4F8FB', '#3AA8F0'][fxN % 5];
      fx.style.left = (k.offsetLeft + k.offsetWidth / 2) + 'px';
      keysEl.appendChild(fx);
      fx.addEventListener('animationend', function () { fx.remove(); });
    }
    function shakeBells() {
      audio();
      var t = actx.currentTime;
      jingle(t); jingle(t + 0.07); jingle(t + 0.15);
      bellsBtn.classList.remove('shake'); void bellsBtn.offsetWidth; bellsBtn.classList.add('shake');
    }

    function press(note) {
      if (note === 'bells') { shakeBells(); return; }
      audio();
      bell(hz(note), actx.currentTime, 0.6, 1.8);
      flash(note); sparkle(note);
      if (learning) {
        if (note === seq[at]) {
          at++;
          if (at >= seq.length) { learning = false; at = 0; jingle(actx.currentTime + 0.1); jingle(actx.currentTime + 0.25); learnBtn.setAttribute('aria-pressed', 'false'); showLearn(true); }
          else showLearn();
        }
      }
    }

    function melody() { return parse(SONGS[song].melody).filter(function (n) { return n[0] !== '-'; }); }
    function idle() { guide.innerHTML = '<span>Pick a carol, then press Play to hear it or Learn it to play along.</span>'; }
    function showLearn(done) {
      [].forEach.call(sec.querySelectorAll('.next'), function (k) { k.classList.remove('next'); });
      if (done) { guide.innerHTML = '<span class="yay">Well played! That was ' + NAMES[song] + '.</span>'; setTimeout(function () { if (!learning && !tuneOn) idle(); }, 4000); return; }
      if (!learning) { idle(); return; }
      var next = keyFor[seq[at]]; if (next) next.classList.add('next');
      var html = '';
      for (var i = at; i < Math.min(seq.length, at + 10); i++) html += '<b class="' + (i === at ? 'now' : '') + '">' + seq[i].replace(/\d/, '') + '</b>';
      guide.innerHTML = html + '<span class="count">' + (at + 1) + ' / ' + seq.length + '</span>';
    }
    function learn(on) {
      if (on) stopTune();
      learning = on; at = 0; seq = melody().map(function (n) { return n[0]; });
      learnBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      showLearn();
    }

    function stopTune() {
      if (!tuneOn) return;
      tuneOn = false;
      tuneTimers.forEach(clearTimeout); tuneTimers = [];
      if (actx) cutAll();
      playBtn.innerHTML = '&#9654; Play'; playBtn.setAttribute('aria-pressed', 'false');
      if (!learning) idle();
    }
    function playTune() {
      learn(false);
      audio();
      tuneOn = true;
      playBtn.innerHTML = '&#9632; Stop'; playBtn.setAttribute('aria-pressed', 'true');
      guide.innerHTML = '<span>Playing ' + NAMES[song] + '…</span>';
      var sg = SONGS[song], beat = 60 / sg.bpm, t0 = actx.currentTime + 0.12, t = t0, now = actx.currentTime;
      parse(sg.melody).forEach(function (n) {
        if (n[0] !== '-') {
          var note = n[0], len = n[1] * beat;
          bell(hz(note), t, 0.5, Math.max(1.2, len * 1.6));
          tuneTimers.push(setTimeout(function () { flash(note, Math.max(140, len * 850)); sparkle(note); }, (t - now) * 1000));
        }
        t += n[1] * beat;
      });
      var total = t - t0; t = t0;
      parse(sg.bass).forEach(function (n) { if (n[0] !== '-') bassNote(hz(n[0]), t, n[1] * beat); t += n[1] * beat; });
      if (sg.jingle) for (var b = 0; b < total / beat; b++) jingle(t0 + b * beat);
      tuneTimers.push(setTimeout(function () { tuneOn = false; stopTune(); playBtn.innerHTML = '&#9654; Play'; playBtn.setAttribute('aria-pressed', 'false'); idle(); }, (total + 1.2) * 1000));
    }
    onMusic = function () { stopTune(); if (learning) learn(false); };

    /* pointer: press, and slide along the keys for a glissando */
    var down = false, lastKey = null;
    function keyAt(x, y) { var el = document.elementFromPoint(x, y); return el && el.closest ? el.closest('[data-note]') : null; }
    keysEl.addEventListener('pointerdown', function (e) {
      var k = e.target.closest('[data-note]'); if (!k) return;
      down = true; lastKey = k;
      press(k.getAttribute('data-note'));
    });
    keysEl.addEventListener('pointermove', function (e) {
      if (!down) return;
      var k = keyAt(e.clientX, e.clientY);
      if (k && k !== lastKey && keysEl.contains(k)) { lastKey = k; press(k.getAttribute('data-note')); }
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) { window.addEventListener(ev, function () { down = false; lastKey = null; }); });
    keysEl.addEventListener('pointerleave', function () { lastKey = null; });
    /* a key focused and pressed with Enter or Space (a click with no pointer) */
    keysEl.addEventListener('click', function (e) {
      var k = e.target.closest('[data-note]');
      if (k && e.detail === 0) press(k.getAttribute('data-note'));
    });

    /* the computer keyboard, while the section is on screen */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { keysLive = en[0].isIntersecting; }, { threshold: 0.25 }).observe(keysEl);
    }
    window.addEventListener('keydown', function (e) {
      if (!keysLive || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      var note = KEYMAP[(e.key || '').toLowerCase()];
      if (!note) return;
      e.preventDefault();
      press(note);
    });

    playBtn.addEventListener('click', function () { if (tuneOn) stopTune(); else playTune(); });
    learnBtn.addEventListener('click', function () { learn(!learning); });
    bellsBtn.addEventListener('click', shakeBells);
    [].forEach.call(sec.querySelectorAll('.xk-chip'), function (c) {
      c.addEventListener('click', function () {
        song = +c.getAttribute('data-song');
        [].forEach.call(sec.querySelectorAll('.xk-chip'), function (o) { o.setAttribute('aria-pressed', o === c ? 'true' : 'false'); });
        var was = learning;
        stopTune();
        if (was) learn(true); else idle();
      });
    });
    idle();
  })();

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
