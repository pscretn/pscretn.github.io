/* WhatsApp buttons that open a chat without the phone number appearing on the site.

     <a href="#" data-wa="pscretn" data-wa-text="Hi, I'd like to ...">WhatsApp</a>
     <a href="#" data-wa="pscretn" data-wa-form="dj">WhatsApp</a>   (asks a few questions first; see FORMS)
     data-wa-pick="pay:1" on the button ticks an answer in advance (field id : option number)
   A page can also call window.waUser('message') itself, e.g. after an order form.

   The number is kept here as scrambled digits and the wa.me link is only put
   together at the moment of the tap, so it isn't in the page's text or HTML and
   number-collecting bots don't find it. (WhatsApp itself shows it once the chat opens.)

   CHAT: a link from WhatsApp that opens a chat without showing the number:
   Settings > QR code > Share (https://wa.me/qr/...), or in WhatsApp Business,
   Business tools > Short link (https://wa.me/message/...). When it is set, the
   buttons open the chat and copy the message so it can be pasted in. Leave it
   empty and they only copy, with the @username instructions. */
(function () {
  var USER = 'pscretn';
  var CHAT = '';
  var D = [8, 6, 5, 1, 3, 1, 6, 5, 3, 7, 1, 9];   /* backwards */
  function number() { return D.slice().reverse().join(''); }

  var css = document.createElement('style');
  css.textContent = [
    '.wa-tip { position: fixed; left: 50%; bottom: max(20px, env(safe-area-inset-bottom)); z-index: 10000; width: min(25rem, calc(100vw - 24px));',
    '  display: flex; gap: .8rem; align-items: flex-start; padding: .9rem .9rem .9rem 1rem; border-radius: 16px;',
    '  font: 500 .9rem/1.45 ui-sans-serif, -apple-system, "Segoe UI", Roboto, sans-serif; color: #F4F6F8;',
    '  background: rgba(12, 16, 20, .94); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);',
    '  border: 1px solid rgba(37,211,102,.45); box-shadow: 0 22px 50px -18px rgba(0,0,0,.85);',
    '  transform: translate(-50%, 30px); opacity: 0; transition: transform .35s cubic-bezier(.2,.8,.2,1), opacity .35s; }',
    '.wa-tip.on { transform: translate(-50%, 0); opacity: 1; }',
    '.wa-tip svg { flex: none; width: 1.6rem; height: 1.6rem; margin-top: .1rem; }',
    '.wa-tip p { margin: 0; }',
    '.wa-tip b { display: block; color: #25D366; font-size: .95rem; }',
    '.wa-tip button { flex: none; width: 1.8rem; height: 1.8rem; margin-left: auto; border-radius: 50%; border: 1px solid rgba(255,255,255,.16);',
    '  background: transparent; color: #C9D0D8; font-size: 1rem; line-height: 1; cursor: pointer; }',
    '@media (prefers-reduced-motion: reduce) { .wa-tip { transition: none; } }'
  ].join('\n');
  document.head.appendChild(css);

  function copy(text, then) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      ta.remove();
      then(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { then(true); }, fallback);
    else fallback();
  }

  var tip = null, timer = 0;
  function show(html) {
    if (!tip) {
      tip = document.createElement('div');
      tip.className = 'wa-tip';
      tip.setAttribute('role', 'status');
      document.body.appendChild(tip);
    }
    tip.innerHTML = '<svg viewBox="0 0 24 24" fill="#25D366" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>' +
      '<p>' + html + '</p><button type="button" aria-label="Close">&times;</button>';
    tip.querySelector('button').addEventListener('click', hide);
    void tip.offsetWidth;
    tip.classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(hide, 12000);
  }
  function hide() { if (tip) tip.classList.remove('on'); }

  window.waUser = function (message) {
    var at = '@' + USER;
    if (CHAT) {
      window.open(CHAT, '_blank', 'noopener');   /* straight away, while the click still counts, or it gets blocked */
      if (message) copy(message, function (ok) {
        show('<b>Opening WhatsApp…</b>' + (ok ? 'Your message is copied: paste it into the chat.' : 'Say hello and tell us what you need.'));
      });
      return;
    }
    if (D.length) {
      window.open('https://wa.me/' + number() + (message ? '?text=' + encodeURIComponent(message) : ''), '_blank', 'noopener');
      return;
    }
    copy(message || at, function (ok) {
      if (message) {
        show('<b>WhatsApp ' + at + '</b>' + (ok ? 'Your message is copied. ' : '') +
          'Open WhatsApp, start a new chat with <strong>' + at + '</strong> and ' + (ok ? 'paste it.' : 'send your message.'));
      } else {
        show('<b>WhatsApp ' + at + '</b>' + (ok ? 'Copied. ' : '') + 'Open WhatsApp and start a new chat with <strong>' + at + '</strong>.');
      }
    });
  };

  /* ---------- a few questions first ----------
     A button with data-wa-form="dj" (or "wavelink", "showcontrol") opens a short
     form. Only when every question is answered does the WhatsApp button appear;
     the answers are written into the message, so the chat opens with everything
     needed to reply properly. People who only want details are pointed to Instagram. */
  var DISTRICTS = ['Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha', 'Kottayam', 'Idukki', 'Ernakulam',
                   'Thrissur', 'Palakkad', 'Malappuram', 'Kozhikode', 'Wayanad', 'Kannur', 'Kasaragod'];
  var FORMS = {
    dj: {
      title: 'Check a date',
      intro: 'A few quick details so I can reply with a price. Kerala events only.',
      lead: "Hi DJ pscretn, I'd like to check a date.",
      follow: { url: 'https://www.instagram.com/pscretn/', text: 'Just looking? Follow @pscretn on Instagram for gigs and clips' },
      fields: [
        { id: 'name', label: 'Your name', type: 'text', required: true, auto: 'name' },
        { id: 'event', label: 'Event', type: 'choice', required: true, options: ['Wedding', 'Reception', 'College night', 'Private party', 'Corporate', 'Other'] },
        { id: 'date', label: 'Date', type: 'date', required: true },
        { id: 'district', label: 'District', type: 'select', required: true, options: DISTRICTS, placeholder: 'Choose a district' },
        { id: 'venue', label: 'Venue or place', type: 'text', required: true, placeholder: 'e.g. hall name, town' },
        { id: 'guests', label: 'Roughly how many people', type: 'choice', required: true, options: ['Under 100', '100 to 300', '300 to 700', '700+'] },
        { id: 'notes', label: 'Anything else', type: 'textarea', placeholder: 'Timings, music you like, what the venue has…' }
      ]
    },
    wavelink: {
      title: 'Order WaveLink DMX 2.0',
      intro: 'Pre-release, ₹5,000. Or pre-order with ₹2,000 now and the remaining ₹3,000 before it ships. We confirm everything on WhatsApp.',
      lead: "Hi TrilitLabs, I'd like the WaveLink DMX 2.0 pre-release.",
      follow: { url: 'https://www.instagram.com/trilitlabs/', text: 'Just looking for details? Follow TrilitLabs on Instagram' },
      fields: [
        { id: 'name', label: 'Your name', type: 'text', required: true, auto: 'name' },
        { id: 'pay', label: 'Payment', type: 'choice', required: true, options: ['Buy now, ₹5,000', 'Pre-order with ₹2,000 (₹3,000 before shipping)'] },
        { id: 'qty', label: 'How many', type: 'number', required: true, min: 1, max: 50, value: '1' },
        { id: 'use', label: 'What will you run it with', hint: 'Pick all that apply', type: 'multi', required: true,
          options: ['WaveLink DMX app', 'WaveLink DMX LightShow', 'QLC+', 'Other lighting software', 'Art-Net', 'Not sure yet'] },
        { id: 'place', label: 'Deliver to (town or city)', type: 'text', required: true, auto: 'address-level2' },
        { id: 'notes', label: 'Anything else', type: 'textarea', placeholder: 'Your fixtures, your setup, questions…' }
      ]
    },
    showcontrol: {
      title: 'Show Control',
      intro: 'Tell us about the show and we will take it from there on WhatsApp.',
      lead: "Hi TrilitLabs, I'm interested in Show Control.",
      follow: { url: 'https://www.instagram.com/trilitlabs/', text: 'Just looking for details? Follow TrilitLabs on Instagram' },
      fields: [
        { id: 'name', label: 'Your name', type: 'text', required: true, auto: 'name' },
        { id: 'for', label: 'It is for', type: 'choice', required: true, options: ['An event', 'A venue', 'A stage or church', 'Something else'] },
        { id: 'place', label: 'Place', type: 'text', required: true, placeholder: 'Town or city' },
        { id: 'notes', label: 'Tell us more', type: 'textarea', placeholder: 'What you want to control, when you need it…' }
      ]
    }
  };

  var fcss = document.createElement('style');
  fcss.textContent = [
    '.wa-modal { position: fixed; inset: 0; z-index: 10001; display: flex; align-items: center; justify-content: center; padding: 16px;',
    '  background: rgba(0,0,0,.66); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); opacity: 0; transition: opacity .25s; }',
    '.wa-modal.on { opacity: 1; }',
    '.wa-card { position: relative; width: min(30rem, 100%); max-height: calc(100vh - 32px); max-height: calc(100dvh - 32px); overflow: auto; overscroll-behavior: contain;',
    '  padding: 1.4rem 1.3rem 1.2rem; border-radius: 20px; background: #101318; border: 1px solid rgba(255,255,255,.1); color: #F4F6F8;',
    '  font: 500 .92rem/1.45 ui-sans-serif, -apple-system, "Segoe UI", Roboto, sans-serif; box-shadow: 0 40px 90px -30px rgba(0,0,0,.9);',
    '  transform: translateY(16px); transition: transform .3s cubic-bezier(.2,.8,.2,1); }',
    '.wa-modal.on .wa-card { transform: none; }',
    '.wa-card h3 { margin: 0 2.2rem .3rem 0; font-size: 1.3rem; font-weight: 800; letter-spacing: -.02em; }',
    '.wa-card .intro { margin: 0 0 1rem; color: #9AA3AD; font-size: .88rem; }',
    '.wa-x { position: absolute; top: .9rem; right: .9rem; width: 2rem; height: 2rem; border-radius: 50%; border: 1px solid rgba(255,255,255,.16);',
    '  background: transparent; color: #C9D0D8; font-size: 1.1rem; line-height: 1; cursor: pointer; }',
    '.wa-f { margin: 0 0 .85rem; border: 0; padding: 0; min-width: 0; }',
    '.wa-f > label, .wa-f > legend { display: block; margin: 0 0 .35rem; padding: 0; font-size: .78rem; font-weight: 700; letter-spacing: .04em; color: #C9D0D8; }',
    '.wa-f .req { color: #25D366; }',
    '.wa-f .hint { font-weight: 500; letter-spacing: 0; color: #7D8792; }',
    '.wa-f input, .wa-f select, .wa-f textarea { width: 100%; box-sizing: border-box; padding: .7rem .8rem; border-radius: 12px; border: 1px solid rgba(255,255,255,.14);',
    '  background: #0A0C10; color: #F4F6F8; font: inherit; font-size: 16px; color-scheme: dark; }',   /* 16px stops phones zooming in */
    '.wa-f textarea { min-height: 4.5rem; resize: vertical; }',
    '.wa-f input:focus, .wa-f select:focus, .wa-f textarea:focus { outline: none; border-color: #25D366; box-shadow: 0 0 0 3px rgba(37,211,102,.2); }',
    '.wa-chips { display: flex; flex-wrap: wrap; gap: .4rem; }',
    '.wa-chips label { position: relative; cursor: pointer; }',
    '.wa-chips input { position: absolute; opacity: 0; width: 1px; height: 1px; }',
    '.wa-chips span { display: inline-block; padding: .5rem .85rem; border-radius: 99px; border: 1px solid rgba(255,255,255,.16); color: #C9D0D8; font-size: .85rem; }',
    '.wa-chips input:checked + span { border-color: #25D366; background: rgba(37,211,102,.16); color: #fff; }',
    '.wa-chips input:focus-visible + span { box-shadow: 0 0 0 3px rgba(37,211,102,.35); }',
    '.wa-err { margin: .3rem 0 0; font-size: .78rem; color: #FF6B6B; }',
    '.wa-go { display: flex; align-items: center; justify-content: center; gap: .5rem; width: 100%; height: 3rem; margin-top: .4rem; border: 0; border-radius: 99px;',
    '  background: #25D366; color: #062A14; font: inherit; font-size: 1rem; font-weight: 800; cursor: pointer; }',
    '.wa-go:hover { background: #3BE07A; }',
    '.wa-go svg { width: 1.25rem; height: 1.25rem; }',
    '.wa-small { margin: .7rem 0 0; text-align: center; font-size: .75rem; color: #7D8792; }',
    '.wa-follow { display: flex; align-items: center; gap: .55rem; margin: -.3rem 0 1.1rem; padding: .6rem .8rem; border-radius: 12px;',
    '  border: 1px solid rgba(255,255,255,.1); background: rgba(255,255,255,.03); color: #C9D0D8; font-size: .84rem; text-decoration: none; }',
    '.wa-follow:hover { border-color: rgba(225,48,108,.6); color: #fff; }',
    '.wa-follow svg { flex: none; width: 1.15rem; height: 1.15rem; }',
    '.wa-next { display: flex; align-items: center; justify-content: center; width: 100%; height: 3rem; margin-top: .4rem; border: 0; border-radius: 99px;',
    '  background: #F4F6F8; color: #0A0C10; font: inherit; font-size: 1rem; font-weight: 800; cursor: pointer; }',
    '.wa-next:hover { background: #fff; }',
    '.wa-sum { margin: 0 0 1rem; padding: .8rem .95rem; border-radius: 14px; background: #0A0C10; border: 1px solid rgba(255,255,255,.1); }',
    '.wa-sum div { display: flex; gap: .8rem; padding: .28rem 0; font-size: .86rem; }',
    '.wa-sum dt { flex: none; width: 7.5rem; color: #8D97A3; }',
    '.wa-sum dd { margin: 0; color: #F4F6F8; overflow-wrap: anywhere; }',
    '.wa-back { display: block; margin: .6rem auto 0; padding: .4rem .8rem; border: 0; background: none; color: #9AA3AD; font: inherit; font-size: .85rem; text-decoration: underline; cursor: pointer; }',
    '@media (max-width: 30rem) { .wa-modal { align-items: flex-end; padding: 0; } .wa-card { border-radius: 20px 20px 0 0; max-height: 92vh; max-height: 92dvh; padding-bottom: max(1.2rem, env(safe-area-inset-bottom)); } }',
    '@media (prefers-reduced-motion: reduce) { .wa-modal, .wa-card { transition: none; } }'
  ].join('\n');
  document.head.appendChild(fcss);

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function today() { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
  function niceDate(v) {
    var p = v.split('-'); if (p.length !== 3) return v;
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }

  var modal = null, lastFocus = null;
  function closeForm() {
    if (!modal) return;
    var m = modal; modal = null;
    m.classList.remove('on');
    document.documentElement.style.overflow = '';
    setTimeout(function () { m.remove(); }, 260);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function openForm(key, from) {
    var cfg = FORMS[key];
    lastFocus = from;
    var html = '<div class="wa-card" role="dialog" aria-modal="true" aria-labelledby="wa-t">' +
      '<button type="button" class="wa-x" aria-label="Close">&times;</button>' +
      '<h3 id="wa-t">' + esc(cfg.title) + '</h3><p class="intro">' + esc(cfg.intro) + '</p>' +
      (cfg.follow ? '<a class="wa-follow" href="' + cfg.follow.url + '" target="_blank" rel="noopener">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="#E1306C" stroke-width="2" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="#E1306C" stroke="none"/></svg>' +
        esc(cfg.follow.text) + ' →</a>' : '') +
      '<form novalidate>';
    cfg.fields.forEach(function (f) {
      var id = 'wa-' + f.id, star = f.required ? ' <span class="req" aria-hidden="true">*</span>' : '', req = f.required ? ' required' : '';
      if (f.type === 'choice' || f.type === 'multi') {
        var kind = f.type === 'multi' ? 'checkbox' : 'radio';
        html += '<fieldset class="wa-f" data-f="' + f.id + '"><legend>' + esc(f.label) + star +
          (f.hint ? ' <span class="hint">' + esc(f.hint) + '</span>' : '') + '</legend><div class="wa-chips">' +
          f.options.map(function (o) { return '<label><input type="' + kind + '" name="' + id + '" value="' + esc(o) + '"><span>' + esc(o) + '</span></label>'; }).join('') +
          '</div></fieldset>';
        return;
      }
      html += '<div class="wa-f" data-f="' + f.id + '"><label for="' + id + '">' + esc(f.label) + star + '</label>';
      if (f.type === 'select') {
        html += '<select id="' + id + '"' + req + '><option value="">' + esc(f.placeholder || 'Choose') + '</option>' +
          f.options.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select>';
      } else if (f.type === 'textarea') {
        html += '<textarea id="' + id + '" maxlength="600" placeholder="' + esc(f.placeholder || '') + '"></textarea>';
      } else {
        html += '<input id="' + id + '" type="' + f.type + '"' + req +
          (f.type === 'date' ? ' min="' + today() + '"' : '') +
          (f.min != null ? ' min="' + f.min + '"' : '') + (f.max != null ? ' max="' + f.max + '"' : '') +
          (f.value ? ' value="' + esc(f.value) + '"' : '') + (f.auto ? ' autocomplete="' + f.auto + '"' : '') +
          (f.type === 'text' ? ' maxlength="80"' : '') + ' placeholder="' + esc(f.placeholder || '') + '">';
      }
      html += '</div>';
    });
    html += '<button type="submit" class="wa-next">Continue</button></form>' +
      /* shown only once every question is answered */
      '<div class="wa-done" hidden><dl class="wa-sum"></dl>' +
      '<button type="button" class="wa-go"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>Open WhatsApp chat</button>' +
      '<p class="wa-small">Your answers are written out in the chat. Nothing is sent until you press send there.</p>' +
      '<button type="button" class="wa-back">Change my answers</button></div></div>';

    modal = document.createElement('div');
    modal.className = 'wa-modal';
    modal.setAttribute('data-lenis-prevent', '');   /* let the form scroll on pages that use smooth scrolling */
    modal.innerHTML = html;
    document.body.appendChild(modal);
    document.documentElement.style.overflow = 'hidden';
    void modal.offsetWidth;
    modal.classList.add('on');
    var form = modal.querySelector('form');
    var pick = /^(\w+):(\d+)$/.exec((from && from.getAttribute('data-wa-pick')) || '');   /* e.g. data-wa-pick="pay:1" ticks the 2nd answer */
    if (pick) { var opt = form.querySelectorAll('input[name="wa-' + pick[1] + '"]')[+pick[2]]; if (opt) opt.checked = true; }
    var first = form.querySelector('input:not([type=radio]):not([type=checkbox]), select, textarea');
    if (first) first.focus();

    modal.querySelector('.wa-x').addEventListener('click', closeForm);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeForm(); });
    modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeForm(); return; }
      if (e.key !== 'Tab') return;                  /* keep Tab inside the form */
      var items = [].filter.call(modal.querySelectorAll('button, input, select, textarea'), function (el) { return el.offsetParent !== null || el.type === 'radio'; });
      var a = items[0], z = items[items.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });

    function value(f) {
      if (f.type === 'choice' || f.type === 'multi') {
        return [].map.call(form.querySelectorAll('input[name="wa-' + f.id + '"]:checked'), function (c) { return c.value; }).join(', ');
      }
      return (form.querySelector('#wa-' + f.id).value || '').trim();
    }
    function problem(f, v) {
      if (f.required && !v) return f.type === 'multi' ? 'Please choose at least one.' : f.type === 'choice' || f.type === 'select' ? 'Please choose one.' : 'Please fill this in.';
      if (f.type === 'date' && v && v < today()) return 'Please pick a date from today on.';
      if (f.type === 'number' && v && (isNaN(+v) || +v < (f.min || 0) || (f.max && +v > f.max))) return 'Please enter a number from ' + f.min + ' to ' + f.max + '.';
      return '';
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var lines = [cfg.lead, ''], rows = '', bad = null;
      cfg.fields.forEach(function (f) {
        var box = form.querySelector('[data-f="' + f.id + '"]'), v = value(f), msg = problem(f, v), err = box.querySelector('.wa-err');
        if (err) err.remove();
        if (msg) {
          box.insertAdjacentHTML('beforeend', '<p class="wa-err" role="alert">' + msg + '</p>');
          if (!bad) bad = box;
          return;
        }
        if (!v) return;
        var k = f.label.replace(/^Roughly how many people$/, 'People').replace(/ \(.*\)$/, ''), shown = f.type === 'date' ? niceDate(v) : v;
        lines.push(k + ': ' + shown);
        rows += '<div><dt>' + esc(k) + '</dt><dd>' + esc(shown) + '</dd></div>';
      });
      if (bad) { var el = bad.querySelector('input, select, textarea'); if (el) el.focus(); return; }
      message = lines.join('\n');
      done.querySelector('.wa-sum').innerHTML = rows;
      form.hidden = true; done.hidden = false;
      done.querySelector('.wa-go').focus();
    });
    var done = modal.querySelector('.wa-done'), message = '';
    done.querySelector('.wa-go').addEventListener('click', function () { window.waUser(message); closeForm(); });
    done.querySelector('.wa-back').addEventListener('click', function () { done.hidden = true; form.hidden = false; if (first) first.focus(); });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-wa]');
    if (!a) return;
    e.preventDefault();
    var form = a.getAttribute('data-wa-form');
    if (form && FORMS[form]) openForm(form, a);
    else window.waUser(a.getAttribute('data-wa-text') || '');
  });
})();
