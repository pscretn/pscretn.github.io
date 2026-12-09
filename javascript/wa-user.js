/* Enquiry and order forms that never show pscretn's phone number.

     <a href="#" data-wa="pscretn" data-wa-form="dj">Check a date</a>
     data-wa-pick="pay:1" on the button ticks an answer in advance (field id : option number)

   The visitor answers a few questions and leaves their own WhatsApp number.
   The request is emailed to the inbox, and pscretn messages the genuine ones
   on WhatsApp, so spammers and ad people never get the number.

   KEY: a free Web3Forms access key (web3forms.com: enter the inbox address and
   the key arrives by email). Until it is set, Send request opens the visitor's
   email app with the request addressed to the inbox instead.
   A page can also send its own request: window.sendRequest(subject, text, callback). */
(function () {
  var KEY = 'db3cbc33-2955-47fd-b170-b0fb5766409e';   /* Web3Forms access keys are meant to be public; it only lets the site send to the inbox */
  var INBOX = 'pscretn@gmail.com';

  /* ---------- sending ---------- */
  /* the request as an email, for when sending from the page isn't possible */
  window.mailRequest = function (subject, text) {
    return 'mailto:' + INBOX + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
  };
  window.sendRequest = function (subject, text, done) {
    if (!KEY) {
      location.href = window.mailRequest(subject, text);
      done('mail');
      return;
    }
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: KEY, subject: subject, from_name: 'Website enquiry', message: text })
    }).then(function (r) { return r.json(); })
      .then(function (j) { done(j && j.success ? 'sent' : 'failed'); }, function () { done('failed'); });
  };

  /* ---------- the questions ---------- */
  var DISTRICTS = ['Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha', 'Kottayam', 'Idukki', 'Ernakulam',
                   'Thrissur', 'Palakkad', 'Malappuram', 'Kozhikode', 'Wayanad', 'Kannur', 'Kasaragod'];
  var PHONE = { id: 'phone', label: 'Your WhatsApp number', type: 'tel', required: true, auto: 'tel', placeholder: '+91 98765 43210' };
  var FORMS = {
    dj: {
      title: 'Check a date',
      intro: 'A few quick details and I’ll message you on WhatsApp with a price. Kerala events only.',
      subject: 'DJ booking request',
      lead: "Hi DJ pscretn, I'd like to check a date.",
      follow: { url: 'https://www.instagram.com/pscretn/', text: 'Just looking? Follow @pscretn on Instagram for gigs and clips' },
      fields: [
        { id: 'name', label: 'Your name', type: 'text', required: true, auto: 'name' },
        PHONE,
        { id: 'event', label: 'Event', type: 'choice', required: true, options: ['Wedding', 'Reception', 'College night', 'Private party', 'Corporate', 'Other'] },
        { id: 'date', label: 'Date', type: 'date', required: true },
        { id: 'district', label: 'District', type: 'select', required: true, options: DISTRICTS, placeholder: 'Choose a district' },
        { id: 'venue', label: 'Venue or place', type: 'text', required: true, placeholder: 'e.g. hall name, town' },
        { id: 'guests', label: 'Roughly how many people', type: 'choice', required: true, options: ['Under 100', '100 to 300', '300 to 700', '700+'] },
        { id: 'notes', label: 'Anything else', type: 'textarea', placeholder: 'Timings, music you like, what the venue has…' }
      ]
    },
    /* WaveLink DMX 2.0: the form follows the stock number in javascript/stock.js */
    wavelink: function () {
      var n = window.STOCK_WL2 || 0, pre = 'Pre-order with ₹2,000 (₹3,000 before shipping)';
      return {
        title: n ? 'Order WaveLink DMX 2.0' : 'Pre-order WaveLink DMX 2.0',
        intro: n ? 'In stock: ' + n + ' left. Pre-release, ₹5,000. Or pre-order with ₹2,000 now and the remaining ₹3,000 before it ships. We message you on WhatsApp to confirm and take payment.'
                 : 'Out of stock right now, back soon. Until then we’re taking pre-orders: ₹2,000 now and the remaining ₹3,000 before it ships (₹5,000 in all). We message you on WhatsApp to confirm and take payment.',
        subject: n ? 'WaveLink DMX 2.0 order' : 'WaveLink DMX 2.0 pre-order',
        lead: n ? "Hi TrilitLabs, I'd like the WaveLink DMX 2.0 pre-release." : "Hi TrilitLabs, I'd like to pre-order WaveLink DMX 2.0.",
        follow: { url: 'https://www.instagram.com/trilitlabs/', text: 'Just looking for details? Follow TrilitLabs on Instagram' },
        /* buying now can't be more than what's in stock */
        check: function (val) {
          if (n && val('pay') !== pre && +val('qty') > n) return { field: 'qty', msg: 'Only ' + n + ' in stock right now. Order ' + n + ', or choose pre-order for more.' };
        },
        fields: [
          { id: 'name', label: 'Your name', type: 'text', required: true, auto: 'name' },
          PHONE
        ].concat(n ? [{ id: 'pay', label: 'Payment', type: 'choice', required: true, options: ['Buy now, ₹5,000', pre] }] : []).concat([
          { id: 'qty', label: 'How many', type: 'number', required: true, min: 1, max: 50, value: '1' },
          { id: 'use', label: 'What will you run it with', hint: 'Pick all that apply', type: 'multi', required: true,
            options: ['WaveLink DMX app', 'WaveLink DMX LightShow', 'QLC+', 'Other lighting software', 'Art-Net', 'Not sure yet'] },
          { id: 'pin', label: 'Delivery PIN code', type: 'pin', required: true, fills: 'place' },
          { id: 'place', label: 'Town or area', type: 'text', required: true, auto: 'address-level2', placeholder: 'Fills in from the PIN code', list: true },
          { id: 'notes', label: 'Anything else', type: 'textarea', placeholder: 'Your fixtures, your setup, questions…' }
        ])
      };
    },
    showcontrol: {
      title: 'Show Control',
      intro: 'Tell us about the show and we’ll message you on WhatsApp.',
      subject: 'Show Control enquiry',
      lead: "Hi TrilitLabs, I'm interested in Show Control.",
      follow: { url: 'https://www.instagram.com/trilitlabs/', text: 'Just looking for details? Follow TrilitLabs on Instagram' },
      fields: [
        { id: 'name', label: 'Your name', type: 'text', required: true, auto: 'name' },
        PHONE,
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
    '.wa-hp { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }',   /* a trap field only bots fill in */
    '.wa-err { margin: .3rem 0 0; font-size: .78rem; color: #FF6B6B; }',
    '.wa-pinfo { margin: .35rem 0 0; font-size: .8rem; color: #3DDC84; min-height: 0; }',
    '.wa-pinfo:empty { display: none; }',
    '.wa-go { display: flex; align-items: center; justify-content: center; gap: .5rem; width: 100%; height: 3rem; margin-top: .4rem; border: 0; border-radius: 99px;',
    '  background: #25D366; color: #062A14; font: inherit; font-size: 1rem; font-weight: 800; cursor: pointer; }',
    '.wa-go:hover { background: #3BE07A; }',
    '.wa-go[disabled] { opacity: .6; cursor: progress; }',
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
    '.wa-ok { padding: .6rem 0 .2rem; text-align: center; }',
    '.wa-ok .tick { display: grid; place-items: center; width: 3.2rem; height: 3.2rem; margin: 0 auto .8rem; border-radius: 50%; background: rgba(37,211,102,.16); color: #25D366; font-size: 1.6rem; font-weight: 800; }',
    '.wa-ok h4 { margin: 0 0 .4rem; font-size: 1.15rem; }',
    '.wa-ok p { margin: 0 0 1rem; color: #C9D0D8; }',
    '.wa-fail { margin: .6rem 0 0; text-align: center; font-size: .82rem; color: #FF6B6B; }',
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
  /* a WhatsApp number: 10 to 13 digits, with or without +91, spaces or dashes */
  window.validWhatsApp = function (v) { var n = String(v || '').replace(/[\s\-().]/g, ''); return /^\+?\d{10,13}$/.test(n); };

  /* India Post's free PIN code lookup. Calls back with the post offices, [] if the PIN
     doesn't exist, or null if the lookup couldn't be reached. */
  var pinCache = {};
  function lookupPin(pin, cb) {
    if (pinCache[pin]) { cb(pinCache[pin]); return; }
    fetch('https://api.postalpincode.in/pincode/' + pin).then(function (r) { return r.json(); }).then(function (j) {
      var res = j && j[0];
      var offices = res && res.Status === 'Success' && res.PostOffice ? res.PostOffice : (res && res.Status === 'Error' ? [] : null);
      if (offices) pinCache[pin] = offices;
      cb(offices);
    }, function () { cb(null); });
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
  function followLink(cfg) {
    return cfg.follow ? '<a class="wa-follow" href="' + cfg.follow.url + '" target="_blank" rel="noopener">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="#E1306C" stroke-width="2" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="#E1306C" stroke="none"/></svg>' +
      esc(cfg.follow.text) + ' →</a>' : '';
  }
  function openForm(key, from) {
    var cfg = typeof FORMS[key] === 'function' ? FORMS[key]() : FORMS[key];   /* a form can be built fresh each time, e.g. from the stock count */
    lastFocus = from;
    var html = '<div class="wa-card" role="dialog" aria-modal="true" aria-labelledby="wa-t">' +
      '<button type="button" class="wa-x" aria-label="Close">&times;</button>' +
      '<h3 id="wa-t">' + esc(cfg.title) + '</h3><div class="wa-body"><p class="intro">' + esc(cfg.intro) + '</p>' + followLink(cfg) +
      '<form novalidate><label class="wa-hp" aria-hidden="true">Leave this empty <input type="text" name="website" tabindex="-1" autocomplete="off"></label>';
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
      } else if (f.type === 'pin') {
        html += '<input id="' + id + '" type="text" inputmode="numeric" maxlength="6" autocomplete="postal-code" placeholder="e.g. 683572"' + req + '>' +
          '<p class="wa-pinfo" aria-live="polite"></p>';
      } else if (f.type === 'textarea') {
        html += '<textarea id="' + id + '" maxlength="600" placeholder="' + esc(f.placeholder || '') + '"></textarea>';
      } else {
        html += '<input id="' + id + '" type="' + f.type + '"' + req +
          (f.type === 'date' ? ' min="' + today() + '"' : '') +
          (f.type === 'tel' ? ' inputmode="tel" maxlength="20"' : '') +
          (f.min != null ? ' min="' + f.min + '"' : '') + (f.max != null ? ' max="' + f.max + '"' : '') +
          (f.value ? ' value="' + esc(f.value) + '"' : '') + (f.auto ? ' autocomplete="' + f.auto + '"' : '') +
          (f.type === 'text' ? ' maxlength="80"' : '') + (f.list ? ' list="' + id + '-list"' : '') + ' placeholder="' + esc(f.placeholder || '') + '">' +
          (f.list ? '<datalist id="' + id + '-list"></datalist>' : '');
      }
      html += '</div>';
    });
    html += '<button type="submit" class="wa-next">Continue</button></form>' +
      /* shown only once every question is answered */
      '<div class="wa-done" hidden><dl class="wa-sum"></dl>' +
      '<button type="button" class="wa-go"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg><span>Send request</span></button>' +
      '<p class="wa-small"></p>' +
      '<button type="button" class="wa-back">Change my answers</button></div></div></div>';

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
    var first = form.querySelector('.wa-f input:not([type=radio]):not([type=checkbox]), .wa-f select, .wa-f textarea');
    if (first) first.focus();

    cfg.fields.forEach(function (f) {
      if (f.type !== 'pin') return;
      var pin = form.querySelector('#wa-' + f.id), info = pin.parentNode.querySelector('.wa-pinfo');
      var place = f.fills && form.querySelector('#wa-' + f.fills), list = f.fills && form.querySelector('#wa-' + f.fills + '-list');
      var lastAuto = '', asked = '';
      pin.addEventListener('input', function () {
        pin.value = pin.value.replace(/\D/g, '').slice(0, 6);
        var v = pin.value;
        if (v.length < 6) { pin.dataset.ok = ''; info.textContent = ''; return; }
        if (v === asked) return;
        asked = v; pin.dataset.ok = ''; info.textContent = 'Looking up ' + v + '\u2026';
        lookupPin(v, function (offices) {
          if (pin.value !== v) return;
          if (offices === null) { info.textContent = ''; return; }                 /* lookup unavailable: they type the place themselves */
          if (!offices.length) { pin.dataset.ok = '0'; info.textContent = ''; return; }
          pin.dataset.ok = '1';
          var o = offices[0], where = o.Name + ', ' + o.District + ', ' + o.State;
          info.textContent = '\uD83D\uDCCD ' + o.District + ', ' + o.State;
          if (list) list.innerHTML = offices.map(function (x) { return '<option value="' + esc(x.Name + ', ' + x.District + ', ' + x.State) + '">'; }).join('');
          if (place && (!place.value || place.value === lastAuto)) { place.value = where; lastAuto = where; }
        });
      });
    });

    modal.querySelector('.wa-x').addEventListener('click', closeForm);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeForm(); });
    modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeForm(); return; }
      if (e.key !== 'Tab') return;                  /* keep Tab inside the form */
      var items = [].filter.call(modal.querySelectorAll('button, a[href], .wa-f input, select, textarea'), function (el) { return el.offsetParent !== null || el.type === 'radio'; });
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
      if (f.type === 'tel' && v && !window.validWhatsApp(v)) return 'Please enter a WhatsApp number we can message, e.g. +91 98765 43210.';
      if (f.type === 'pin' && v) {
        if (!/^[1-9]\d{5}$/.test(v)) return 'Please enter a 6-digit PIN code.';
        if (form.querySelector('#wa-' + f.id).dataset.ok === '0') return 'We couldn\u2019t find this PIN code. Please check it.';
      }
      if (f.type === 'date' && v && v < today()) return 'Please pick a date from today on.';
      if (f.type === 'number' && v && (isNaN(+v) || +v < (f.min || 0) || (f.max && +v > f.max))) return 'Please enter a number from ' + f.min + ' to ' + f.max + '.';
      return '';
    }
    var done = modal.querySelector('.wa-done'), go = done.querySelector('.wa-go'), message = '', subject = '', phone = '';
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var lines = [cfg.lead, ''], rows = '', bad = null, name = '';
      cfg.fields.forEach(function (f) {
        var box = form.querySelector('[data-f="' + f.id + '"]'), v = value(f), msg = problem(f, v), err = box.querySelector('.wa-err');
        if (err) err.remove();
        if (msg) {
          box.insertAdjacentHTML('beforeend', '<p class="wa-err" role="alert">' + msg + '</p>');
          if (!bad) bad = box;
          return;
        }
        if (!v) return;
        if (f.id === 'name') name = v;
        if (f.id === 'phone') phone = v;
        var k = f.label.replace(/^Roughly how many people$/, 'People').replace(/ \(.*\)$/, ''), shown = f.type === 'date' ? niceDate(v) : v;
        lines.push(k + ': ' + shown);
        rows += '<div><dt>' + esc(k) + '</dt><dd>' + esc(shown) + '</dd></div>';
      });
      if (!bad && cfg.check) {                         /* a check across answers, e.g. no more than the stock */
        var c = cfg.check(function (id) { return value(cfg.fields.filter(function (f) { return f.id === id; })[0] || { id: id, type: 'text' }); });
        if (c) { bad = form.querySelector('[data-f="' + c.field + '"]'); bad.insertAdjacentHTML('beforeend', '<p class="wa-err" role="alert">' + c.msg + '</p>'); }
      }
      if (bad) { var el = bad.querySelector('input, select, textarea'); if (el) el.focus(); return; }
      message = lines.join('\n');
      subject = cfg.subject + ': ' + name;
      done.querySelector('.wa-sum').innerHTML = rows;
      done.querySelector('.wa-small').textContent = 'We’ll message you on WhatsApp at ' + phone + '.';
      form.hidden = true; done.hidden = false;
      go.focus();
    });
    go.addEventListener('click', function () {
      var fail = done.querySelector('.wa-fail'); if (fail) fail.remove();
      if (form.querySelector('[name="website"]').value) { finish('sent'); return; }   /* a bot filled the trap: pretend all is well */
      go.disabled = true; go.querySelector('span').textContent = 'Sending…';
      window.sendRequest(subject, message, finish);
    });
    function finish(how) {
      if (!modal) return;
      if (how === 'failed') {
        go.disabled = false; go.querySelector('span').textContent = 'Send request';
        go.insertAdjacentHTML('afterend', '<p class="wa-fail" role="alert">That didn’t go through. Please try again, or <a href="' +
          esc(window.mailRequest(subject, message)) + '" style="color:#fff">email it to us instead</a>.</p>');
        return;
      }
      modal.querySelector('.wa-body').innerHTML = '<div class="wa-ok" role="status"><div class="tick" aria-hidden="true">✓</div>' +
        (how === 'mail'
          ? '<h4>Almost there</h4><p>Your email app has opened with your request. Press send there, and we’ll message you on WhatsApp at ' + esc(phone) + '.</p>'
          : '<h4>Request sent</h4><p>Thanks! We’ll message you on WhatsApp at ' + esc(phone) + ' soon.</p>') +
        '</div>' + followLink(cfg) + '<button type="button" class="wa-next wa-close">Close</button>';
      modal.querySelector('.wa-close').addEventListener('click', closeForm);
      modal.querySelector('.wa-close').focus();
    }
    done.querySelector('.wa-back').addEventListener('click', function () { done.hidden = true; form.hidden = false; if (first) first.focus(); });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-wa-form]');
    if (!a || !FORMS[a.getAttribute('data-wa-form')]) return;
    e.preventDefault();
    openForm(a.getAttribute('data-wa-form'), a);
  });
})();
