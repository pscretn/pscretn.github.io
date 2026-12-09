/* WhatsApp buttons that open a chat without the phone number appearing on the site.

     <a href="#" data-wa="pscretn" data-wa-text="Hi, I'd like to ...">WhatsApp</a>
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

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-wa]');
    if (!a) return;
    e.preventDefault();
    window.waUser(a.getAttribute('data-wa-text') || '');
  });
})();
