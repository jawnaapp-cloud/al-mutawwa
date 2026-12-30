(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, service, timer, busy, loading, ready = false, before = null, items = new Map(), pending;
  function L(ar, en) { return document.documentElement.lang === 'en' ? en : ar; }
  function set(id, ar, en) { $(id).textContent = L(ar, en); }
  function labels() {
    set('contact-title', 'تواصل معي', 'Contact me'); document.title = L('تواصل معي · المطوع', 'Contact me · Al Mutawwa');  
    set('contact-back-t', 'الإعدادات', 'Settings');
    set('email-label', 'البريد الإلكتروني', 'Email');
    set('contact-intro', 'أرسل رسالتك هنا. سيظهر الرد في هذه المحادثة، دون تسجيل دخول.', 'Send me a message. My reply will appear here. No sign-in needed.');
    set('name-summary', 'اسمك (اختياري)', 'Your name (optional)'); set('name-label', 'كيف أناديك؟ يُحفظ مرة واحدة.', 'What should I call you? Saved once.'); set('name-save', 'حفظ', 'Save');
    set('contact-empty', 'أرسل اقتراحك أو سؤالك، وسأرد هنا دون تسجيل دخول.', 'Send your idea or question. I’ll reply right here, no sign-in needed.');   set('contact-older', 'رسائل أقدم', 'Older messages');
    set('message-label', 'رسالتك', 'Your message'); $('contact-message').placeholder = L('اكتب رسالتك…', 'Write a message…'); $('contact-send').setAttribute('aria-label', L('إرسال', 'Send'));
  }
  function status(text) { $('contact-status').textContent = text || ''; $('contact-status').hidden = !text; }
  function failure(e) {
    if (!navigator.onLine || e.name === 'TypeError' || e.name === 'AbortError') return L('تعذر الاتصال. رسالتك محفوظة هنا؛ اضغط إرسال للمحاولة مجدداً.', 'Couldn’t connect. Your draft is saved here; tap Send to retry.');
    if (e.status === 429) return L('تم بلوغ حد الرسائل. انتظر دقيقة ثم حاول مجدداً.', 'Message limit reached. Wait a minute, then try again.');
    if (e.code === 'SUPPORT_ABUSE') return L('يرجى تعديل صياغة الرسالة.', 'Please reword your message.');
    if (e.status === 403) return L('هذه المحادثة غير متاحة. يمكنك التواصل بالبريد الإلكتروني.', 'This conversation is unavailable. You can use email.');
    if (e.status === 400) return L('أدخل رسالة بين 1 و1000 حرف دون رموز تحكم.', 'Enter 1–1000 characters without control characters.');
    return L('تعذر فتح المحادثة الآن. حاول مجدداً أو استخدم البريد الإلكتروني.', 'Couldn’t open the conversation. Try again or use email.');
  }
  function store(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (_) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }
  var draftRevision = 0;
  function count() {
    var input = $('contact-message'), n = Array.from(input.value).length;
    $('contact-count').textContent = n + ' / 1000'; $('contact-count').style.visibility = n >= 800 ? '' : 'hidden';   $('contact-send').disabled = busy || !input.value.trim() || n > 1000;
    input.style.height = 'auto'; input.style.height = Math.min(140, input.scrollHeight) + 'px';
  }
  function render(messages, prepend) {
    var chat = $('contact-chat'), bottom = chat.scrollHeight - chat.clientHeight - chat.scrollTop < 90, oldHeight = chat.scrollHeight;
    messages.forEach(function (m) { items.set(m.id, m); });
    var box = $('contact-messages');
    Array.from(items.values()).sort(function (a, b) { return a.sequence - b.sequence; }).forEach(function (m) {
      var node = box.querySelector('[data-message="' + m.id + '"]');
      if (!node) { node = document.createElement('article'); node.dataset.message = m.id; node.className = 'support-message' + (m.mine ? ' mine' : ''); var p = document.createElement('p'); p.dir = 'auto'; node.appendChild(p); node.appendChild(document.createElement('time')); box.appendChild(node); }
      node.firstChild.textContent = m.deleted ? L('حُذفت الرسالة', 'Message deleted') : m.body;
      node.lastChild.dateTime = m.at;
      var date = new Date(m.at);
      node.lastChild.textContent = date.toLocaleString(document.documentElement.lang === 'ar' ? 'ar-AE-u-nu-latn' : 'en-GB', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      box.appendChild(node);
    });
    $('contact-empty').hidden = items.size > 0;
    if (prepend) chat.scrollTop += chat.scrollHeight - oldHeight;
    else if (bottom) chat.scrollTop = chat.scrollHeight;
  }
  async function markRead() {
    if (document.hidden || !items.size) return;
    var last = Array.from(items.values()).sort(function (a, b) { return b.sequence - a.sequence; })[0];
    await service.request('read', { messageId: last.id }); service.badge(0);
  }
  async function refresh(older) {
    if (loading || document.hidden) return; loading = true;
    try {
      var result = await service.request('messages' + (older ? '?before=' + before : ''));
      render(result.items, older); if (older || !items.size || before === null) { before = result.before; $('contact-older').hidden = !before; }
      await markRead(); if (!busy) status('');
    } catch (e) { if (e.status !== 429) status(failure(e)); }  
    finally { loading = false; clearTimeout(timer); timer = setTimeout(function () { refresh(false); }, 8000); }
  }
  async function start() {
    if (ready) return; ready = true; service = window.FawzSupport;
    try { var info = await service.request('session', {}); service.ready(); $('name-details').hidden = !!info.name; await refresh(false); }
    catch (e) { ready = false; if (e.status === 429) { setTimeout(start, 15000); return; } status(failure(e)); }  
  }
  labels();
  $('contact-message').value = load('fawz.support.draft') || '';
  try { pending = JSON.parse(load('fawz.support.pending') || 'null'); } catch (_) {}
  count();
  $('contact-message').addEventListener('input', function () {
    draftRevision++; store('fawz.support.draft', this.value); count();
  });
  $('contact-form').addEventListener('submit', async function (event) {
    event.preventDefault(); if (busy || !$('contact-message').value.trim()) return;
    if (!service) return; busy = true; count();
    var revision = draftRevision, draft = $('contact-message').value, body = draft.trim();
    if (!pending || pending.body !== body) pending = { body: body, clientId: crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, function (c) { return (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16); }) };
    store('fawz.support.pending', JSON.stringify(pending));
    try {
      if (!ready) { await start(); if (!ready) return; }
      var sent = await service.request('messages', pending);
      render([sent.message]);
      if (revision === draftRevision && $('contact-message').value === draft) {
        $('contact-message').value = '';
        if (load('fawz.support.draft') === draft) store('fawz.support.draft', null);
      }
      if (load('fawz.support.pending') === JSON.stringify(pending)) store('fawz.support.pending', null);
      pending = null; status('');
      $('contact-chat').scrollTop = $('contact-chat').scrollHeight; await refresh(false);
    } catch (e) { status(failure(e)); }
    finally { busy = false; count(); }
  });
  $('name-form').addEventListener('submit', async function (e) {
    e.preventDefault(); var name = $('contact-name').value.trim(); if (!name || !service) return;
    try { await service.request('session', { name: name }); $('name-details').hidden = true; status(L('تم حفظ الاسم.', 'Name saved.')); }
    catch (e) { status(failure(e)); }
  });
  $('contact-older').addEventListener('click', function () { refresh(true); });
  window.addEventListener('fawz:support-ready', start);
  if (window.FawzSupport) start();
  document.addEventListener('visibilitychange', function () { clearTimeout(timer); if (!document.hidden) { if (ready) refresh(false); else start(); } });
  window.addEventListener('online', function () { if (ready) refresh(false); else start(); });
  window.addEventListener('pagehide', function () { clearTimeout(timer); });
  new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (window.visualViewport) { var resize = function () { document.body.style.height = visualViewport.height + 'px'; }; visualViewport.addEventListener('resize', resize); resize(); }
})();
