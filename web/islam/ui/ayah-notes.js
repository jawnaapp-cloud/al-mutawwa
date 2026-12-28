

(function () {
  'use strict';
  var NK = 'jawna.ayahnotes.v1', LK = 'jawna.ayahlists.v1', DK = 'jawna.ayahnotes.draft';
  var MAXC = 2000, MAXL = 500, MAXLISTS = 100, KEYRE = /^\d{1,3}:\d{1,3}$/;
  var ls; try { ls = window.localStorage; } catch (_) { ls = null; }
  if (!ls || !document.getElementById('sheet')) return;

  function en() { try { return !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() !== 'ar'); } catch (_) { return false; } }
  function tx(ar, e) { return en() ? e : ar; }
  function Q() { return window.FawzQuran || null; }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; n.setAttribute('data-no-i18n', ''); return n; }
  function num(n) { try { return Number(n).toLocaleString(en() ? 'en' : 'ar-EG'); } catch (_) { return String(n); } }
  function toast(t, ms, undo) { var q = Q(); if (q && q.toast) q.toast(t, ms, undo); }
  function clean(t) { return String(t == null ? '' : t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').slice(0, MAXC); }
  function keyOk(k) { if (!KEYRE.test(k || '')) return false; var p = k.split(':'), s = +p[0], a = +p[1]; return s >= 1 && s <= 114 && a >= 1 && a <= 286; }

   
  function readArr(k) {
    var raw = null; try { raw = ls.getItem(k); } catch (_) {}
    var v = parse(raw);
    if (v) return v;
    if (raw) { var b = null; try { b = ls.getItem(k + '.bak'); } catch (_) {} v = parse(b); if (v) return v; }  
    return [];
  }
  function parse(raw) { if (!raw) return null; try { var v = JSON.parse(raw); return Array.isArray(v) ? v : null; } catch (_) { return null; } }
  function writeArr(k, arr) {
    var text = JSON.stringify(arr), old = null;
    try { old = ls.getItem(k); } catch (_) {}
    try {
      if (old && parse(old)) ls.setItem(k + '.bak', old);  
    } catch (_) {   }
    var ok = false;
    try { ls.setItem(k, text); } catch (_) {}
    try { ok = ls.getItem(k) === text; } catch (_) { ok = false; }
     
    return ok;
  }
  function persistAsk() { try { if (navigator.storage && navigator.storage.persist && !ls.getItem('jawna.ayahnotes.persist')) { ls.setItem('jawna.ayahnotes.persist', '1'); navigator.storage.persist().catch(function () {}); } } catch (_) {} }

  function notes() { return readArr(NK).filter(function (n) { return n && keyOk(n.key) && typeof n.text === 'string'; }); }
  function noteFor(key) { var all = notes(); for (var i = 0; i < all.length; i++) if (all[i].key === key) return all[i]; return null; }
  function setNote(key, text, draft) {
    if (!keyOk(key)) return true;
    text = clean(text);
    var all = readArr(NK), now = Date.now(), found = null, out = [];
    all.forEach(function (n) { if (n && n.id === key) found = n; else out.push(n); });
    if (found && found.text === text) return true;
    if (draft && ((found && found.u > draft.u) || (draft.existed && !found))) {
      toast(tx('تغيّرت الملاحظة في صفحة أخرى', 'Note changed in another tab. Edit again to save.'), 6000);
      return null;
    }
    if (text.trim()) { out.push({ id: key, key: key, text: text, at: found && found.at || now, u: now }); persistAsk(); }
    else if (!found) return true;
    return writeArr(NK, out);
  }
  function lists() { return readArr(LK).filter(function (l) { return l && typeof l.id === 'string' && Array.isArray(l.keys); }); }
  function saveLists(all) { return writeArr(LK, all); }
  function newId() { return 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function sortAyah(a, b) { var x = a.split(':'), y = b.split(':'); return x[0] - y[0] || x[1] - y[1]; }

   
  var commitTimer = 0, pendingDraft = null;
  function draftPut(key, text, existing) {
    pendingDraft = { key: key, text: clean(text), u: Date.now(), existed: !!existing };
    try { ls.setItem(DK, JSON.stringify(pendingDraft)); } catch (_) {}
    clearTimeout(commitTimer); commitTimer = setTimeout(commit, 1200);
  }
  function commit(recover) {
    clearTimeout(commitTimer);
    var d = pendingDraft;
    if (!d && recover !== true) return true;
    if (!d) try { d = JSON.parse(ls.getItem(DK) || 'null'); } catch (_) { d = null; }
    if (!d || !keyOk(d.key)) { try { ls.removeItem(DK); } catch (_) {} return true; }
    pendingDraft = d;
    var ok = setNote(d.key, d.text || '', d);
    if (ok === null) return false;
    if (ok) { pendingDraft = null; try { var now = JSON.parse(ls.getItem(DK) || 'null'); if (now && now.key === d.key && now.u <= d.u) ls.removeItem(DK); } catch (_) {} }
    else toast(tx('لم تُحفظ الملاحظة: مساحة الجهاز ممتلئة', 'Note not saved: phone storage is full'), 6000);
    if (ok) setHint(tx('حُفظت', 'Saved'));
    return ok;
  }
  window.addEventListener('pagehide', commit);
  document.addEventListener('visibilitychange', function () { if (document.hidden) commit(); });

   
  var sheet = $('sheet'), acts = sheet.querySelector('.sheet-actions');
  var row = el('div', 'sheet-actions an-acts');
  var bNote = el('button'); bNote.type = 'button'; bNote.id = 'sheet-note';
  bNote.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5h4l10-10a2.1 2.1 0 0 0-3-3l-10 10v3Z"/><path d="M13.5 8.5l3 3"/></svg><span data-no-i18n></span>';
  var bList = el('button'); bList.type = 'button'; bList.id = 'sheet-tolist';
  bList.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h10M4 11.5h10M4 16.5h6"/><path d="M18 13.5v6M15 16.5h6"/></svg><span data-no-i18n></span>';
  row.appendChild(bNote); row.appendChild(bList);
  var box = el('div', 'an-box'); box.hidden = true;
  var area = el('textarea', 'an-text'); area.maxLength = MAXC; area.rows = 3; area.setAttribute('dir', 'auto');
  var hint = el('small', 'an-hint');
  box.appendChild(area); box.appendChild(hint);
  var pick = el('div', 'an-pick'); pick.hidden = true;
  if (acts && acts.parentNode) { acts.parentNode.insertBefore(row, acts.nextSibling); row.parentNode.insertBefore(box, row.nextSibling); box.parentNode.insertBefore(pick, box.nextSibling); }
  var hintTimer = 0;
  function setHint(t) { hint.textContent = t; clearTimeout(hintTimer); hintTimer = setTimeout(function () { hint.textContent = ''; }, 1800); }

  var shownKey = '';
  function sheetKey() { var s = sheet.getAttribute('data-surah'), a = sheet.getAttribute('data-ayah'); var k = s + ':' + a; return keyOk(k) ? k : ''; }
  function labels() {
    bNote.querySelector('span').textContent = tx('ملاحظة', 'Note');
    bList.querySelector('span').textContent = tx('إلى قائمة', 'Add to list');
    area.placeholder = tx('اكتب ملاحظتك الخاصة… تبقى لك وحدك', 'Write a private note… only you see it');
    area.setAttribute('aria-label', tx('ملاحظة', 'Note'));
  }
  function inLists(key) { return lists().filter(function (l) { return l.keys.indexOf(key) >= 0; }).length; }
  function refreshSheet() {
    var key = sheetKey();
    if (key !== shownKey) { commit(); shownKey = key; pick.hidden = true; }
    labels();
    var n = pendingDraft && pendingDraft.key === key ? pendingDraft : key ? noteFor(key) : null;
    bNote.setAttribute('aria-pressed', n ? 'true' : 'false');
    bList.setAttribute('aria-pressed', key && inLists(key) ? 'true' : 'false');
    if (document.activeElement !== area) { area.value = n ? n.text : ''; box.hidden = !n; }
    if (!pick.hidden) renderPick();
  }
  bNote.addEventListener('click', function () {
    if (!sheetKey()) return;
    if (box.hidden) { box.hidden = false; pick.hidden = true; try { area.focus({ preventScroll: true }); } catch (_) { area.focus(); } }
    else if (!area.value.trim()) { box.hidden = true; }
    else { try { area.focus({ preventScroll: true }); } catch (_) { area.focus(); } }
  });
  area.addEventListener('input', function () { var k = sheetKey(); if (k) draftPut(k, area.value, noteFor(k)); });
  area.addEventListener('blur', function () { commit(); refreshSheet(); });
  bList.addEventListener('click', function () { if (!sheetKey()) return; pick.hidden = !pick.hidden; if (!pick.hidden) renderPick(); });

  function renderPick() {
    var key = sheetKey(); pick.textContent = ''; if (!key) return;
    var all = lists().sort(function (a, b) { return (b.u || 0) - (a.u || 0); });
    all.forEach(function (l) {
      var b = el('button', 'an-chip', l.name); b.type = 'button'; var on = l.keys.indexOf(key) >= 0; b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.addEventListener('click', function () { toggleInList(l.id, key); renderPick(); refreshSheet(); });
      pick.appendChild(b);
    });
    var add = el('button', 'an-chip an-new', tx('+ قائمة جديدة', '+ New list')); add.type = 'button';
    add.addEventListener('click', function () { nameForm(pick, add, '', function (name) { var id = makeList(name, [key]); if (id) toast(tx('أُضيفت إلى «' + name + '»', 'Added to "' + name + '"')); renderPick(); refreshSheet(); }); });
    pick.appendChild(add);
  }
  function nameForm(parent, before, value, done) {
    var f = el('form', 'an-name'), inp = el('input'); inp.type = 'text'; inp.maxLength = 60; inp.value = value || ''; inp.setAttribute('dir', 'auto');
    inp.placeholder = tx('اسم القائمة', 'List name'); inp.setAttribute('aria-label', inp.placeholder);
    var ok = el('button', '', value ? tx('حفظ', 'Save') : tx('إنشاء', 'Create')); ok.type = 'submit';
    f.appendChild(inp); f.appendChild(ok);
    f.addEventListener('submit', function (e) { e.preventDefault(); var n = inp.value.replace(/\s+/g, ' ').trim().slice(0, 60); if (!n) { inp.focus(); return; } done(n); });
    if (before && before.parentNode === parent) parent.replaceChild(f, before); else parent.appendChild(f);
    try { inp.focus({ preventScroll: true }); } catch (_) { inp.focus(); }
    return f;
  }
  function makeList(name, keys) {
    var all = lists(); if (all.length >= MAXLISTS) { toast(tx('وصلت إلى ١٠٠ قائمة', 'You have 100 lists already')); return null; }
    var now = Date.now(), id = newId();
    all.push({ id: id, name: name, keys: (keys || []).filter(keyOk), at: now, u: now });
    if (!saveLists(all)) { toast(tx('لم تُحفظ: مساحة الجهاز ممتلئة', 'Not saved: phone storage is full'), 6000); return null; }
    persistAsk(); return id;
  }
  function editList(id, fn) {
    var all = lists(), hit = null;
    all.forEach(function (l) { if (l.id === id) hit = l; });
    if (!hit) return false;
    if (fn(hit) === false) return false;
    hit.u = Date.now();
    if (!saveLists(all)) { toast(tx('لم تُحفظ: مساحة الجهاز ممتلئة', 'Not saved: phone storage is full'), 6000); return false; }
    return true;
  }
  function toggleInList(id, key) {
    var added = false, name = '';
    if (!editList(id, function (l) { name = l.name; var i = l.keys.indexOf(key); if (i >= 0) l.keys.splice(i, 1); else { if (l.keys.length >= MAXL) { toast(tx('القائمة ممتلئة (٥٠٠ آية)', 'List is full (500 ayahs)')); return false; } l.keys.push(key); added = true; } })) return;
    toast(added ? tx('أُضيفت إلى «' + name + '»', 'Added to "' + name + '"') : tx('أُزيلت من «' + name + '»', 'Removed from "' + name + '"'));
  }

   
  var query = '', openList = '';
  function tabLabels() {
    var n = document.querySelector('[data-mtab="notes"]'), l = document.querySelector('[data-mtab="lists"]');
    if (n) { n.textContent = tx('الملاحظات', 'Notes'); n.setAttribute('data-no-i18n', ''); }
    if (l) { l.textContent = tx('القوائم', 'Lists'); l.setAttribute('data-no-i18n', ''); }
  }
  function empty(out, ar, e) { out.appendChild(el('li', 'mk-empty', tx(ar, e))); }
  function dateText(t) { try { return new Intl.DateTimeFormat(en() ? 'en' : 'ar', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(t)); } catch (_) { return ''; } }
  function swapDel(li, label, fn) {
    var del = li.querySelector('.mk-del'); if (!del) return;
    var fresh = del.cloneNode(true); fresh.setAttribute('aria-label', label); fresh.addEventListener('click', fn);
    del.parentNode.replaceChild(fresh, del);
  }
  function renderNotes(out) {
    out.textContent = '';
    var all = notes();
    if (!all.length) { empty(out, 'لا ملاحظات بعد.\nافتح أي آية واضغط «ملاحظة».', 'No notes yet.\nOpen any ayah and tap Note.'); return; }
    var sli = el('li', 'an-search'), inp = el('input'); inp.type = 'search'; inp.value = query; inp.setAttribute('dir', 'auto');
    inp.placeholder = tx('ابحث في ملاحظاتك', 'Search your notes'); inp.setAttribute('aria-label', inp.placeholder);
    sli.appendChild(inp); out.appendChild(sli);
    inp.addEventListener('input', function () { query = inp.value; fill(); });
    function fill() {
      while (sli.nextSibling) out.removeChild(sli.nextSibling);
      var q = query.trim().toLowerCase(), qn = (Q() && Q().name) || null;
      var rows = all.filter(function (n) {
        if (!q) return true;
        if (n.text.toLowerCase().indexOf(q) >= 0) return true;
        var s = +n.key.split(':')[0], nm = ''; try { nm = qn ? String(Q().name(s) || '') : ''; } catch (_) {}
        return nm && nm.toLowerCase().indexOf(q) >= 0;
      }).sort(function (a, b) { return (b.u || 0) - (a.u || 0); });
      if (!rows.length) { empty(out, 'لا ملاحظة فيها هذه الكلمة.', 'No note has these words.'); return; }
      rows.forEach(function (n) {
        var li = Q() && Q().item ? Q().item(n.key) : null; if (!li) return;
        li.classList.add('an-item');
        var span = li.querySelector('.mk-go span');
        if (span) { var p = el('p', 'an-note', n.text); span.appendChild(p); span.appendChild(el('small', '', dateText(n.u || n.at))); }
        swapDel(li, tx('حذف الملاحظة', 'Delete note'), function () {
          var old = n.text; if (!setNote(n.key, '')) return; renderNotes(out); refreshSheet();
          toast(tx('حُذفت الملاحظة', 'Note deleted'), 6000, function () { setNote(n.key, old); renderNotes(out); refreshSheet(); });
        });
        out.appendChild(li);
      });
    }
    fill();
  }
  function headRow(out, text) { var h = el('li', 'mk-head', text); out.appendChild(h); return h; }
  function renderLists(out) {
    out.textContent = '';
    var all = lists();
    var cur = null; all.forEach(function (l) { if (l.id === openList) cur = l; });
    if (cur) return renderList(out, cur);
    openList = '';
    var top = el('li', 'an-tools'), nb = el('button', 'an-btn', tx('+ قائمة جديدة', '+ New list')); nb.type = 'button';
    top.appendChild(nb); out.appendChild(top);
    nb.addEventListener('click', function () { nameForm(top, nb, '', function (name) { var id = makeList(name, []); if (id) { openList = id; } renderLists(out); }); });
    if (!all.length) { empty(out, 'لا قوائم بعد.\nافتح أي آية واضغط «إلى قائمة»، أو أنشئ قائمة هنا.', 'No lists yet.\nOpen any ayah and tap Add to list, or make one here.'); return; }
    all.sort(function (a, b) { return (b.u || 0) - (a.u || 0); }).forEach(function (l) {
      var li = el('li', 'an-list'), go = el('button', 'mk-go'); go.type = 'button';
      var dot = el('i', 'mk-dot'); go.appendChild(dot);
      var sp = el('span'); sp.appendChild(el('b', '', l.name)); sp.appendChild(el('small', '', tx('آيات: ' + num(l.keys.length), l.keys.length + (l.keys.length === 1 ? ' ayah' : ' ayahs'))));
      go.appendChild(sp); li.appendChild(go);
      go.addEventListener('click', function () { openList = l.id; renderLists(out); });
      out.appendChild(li);
    });
  }
  function renderList(out, l) {
    var bar = el('li', 'an-tools');
    var back = el('button', 'an-btn', tx('› القوائم', '‹ Lists')); back.type = 'button';
    back.addEventListener('click', function () { openList = ''; renderLists(out); });
    var play = el('button', 'an-btn an-main', tx('تشغيل', 'Play')); play.type = 'button'; play.disabled = !l.keys.length;
    play.addEventListener('click', function () { var q = Q(); if (q && q.playList) q.playList(l.keys.slice()); });
    var share = el('button', 'an-btn', tx('مشاركة', 'Share')); share.type = 'button'; share.disabled = !l.keys.length;
    share.addEventListener('click', function () { shareList(l); });
    var ren = el('button', 'an-btn', tx('تسمية', 'Rename')); ren.type = 'button';
    var del = el('button', 'an-btn an-danger', tx('حذف', 'Delete')); del.type = 'button';
    [back, play, share, ren, del].forEach(function (b) { bar.appendChild(b); });
    out.appendChild(bar);
    headRow(out, l.name + ' · ' + (en() ? l.keys.length : num(l.keys.length)));
    ren.addEventListener('click', function () {
      var holder = el('li', 'an-tools'); bar.parentNode.insertBefore(holder, bar.nextSibling);
      nameForm(holder, null, l.name, function (name) { editList(l.id, function (x) { x.name = name; }); renderLists(out); });
    });
    del.addEventListener('click', function () {
      var all = lists(), keep = all.filter(function (x) { return x.id !== l.id; }), gone = all.filter(function (x) { return x.id === l.id; })[0];
      if (!saveLists(keep)) return toast(tx('لم تُحفظ: مساحة الجهاز ممتلئة', 'Not saved: phone storage is full'), 6000); openList = ''; renderLists(out); refreshSheet();
      toast(tx('حُذفت القائمة «' + l.name + '»', 'List "' + l.name + '" deleted'), 6000, function () { var now = lists(); if (gone) { now.push(gone); if (!saveLists(now)) return toast(tx('لم تُحفظ: مساحة الجهاز ممتلئة', 'Not saved: phone storage is full'), 6000); } openList = l.id; renderLists(out); refreshSheet(); });
    });
    if (!l.keys.length) { empty(out, 'القائمة فارغة.\nافتح أي آية واضغط «إلى قائمة».', 'This list is empty.\nOpen any ayah and tap Add to list.'); return; }
    l.keys.forEach(function (key, i) {
      var li = Q() && Q().item ? Q().item(key) : null; if (!li) return;
      swapDel(li, tx('إزالة من القائمة', 'Remove from list'), function () {
        if (!editList(l.id, function (x) { var j = x.keys.indexOf(key); if (j >= 0) x.keys.splice(j, 1); })) return; renderLists(out); refreshSheet();
        toast(tx('أُزيلت من القائمة', 'Removed from the list'), 6000, function () { editList(l.id, function (x) { if (x.keys.indexOf(key) < 0) x.keys.splice(Math.min(i, x.keys.length), 0, key); }); renderLists(out); refreshSheet(); });
      });
      out.appendChild(li);
    });
  }
  function shareList(l) {
     
    var lines = [l.name].concat(l.keys.map(function (k) { return 'https://jawna.app/islam/quran/#' + k; })), text = lines.join('\n');
    function failed(e) { if (!e || e.name !== 'AbortError') toast(tx('تعذّرت المشاركة', 'Could not share')); }
    if (navigator.share) { navigator.share({ title: l.name, text: text }).catch(failed); return; }
    var done = function () { toast(tx('نُسخت روابط القائمة', 'List links copied')); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, failed);
    else failed();
  }

  function render(tab, out) {
    tabLabels();
    if (!out) return;
    if (tab === 'notes') { commit(); renderNotes(out); } else renderLists(out);
  }
  function changed() { refreshSheet(); var q = Q(); if (q && q.rerender) q.rerender(); }

   
  commit(true);
  tabLabels(); labels();
  new MutationObserver(function () { if (sheet.hidden) { commit(); return; } refreshSheet(); }).observe(sheet, { attributes: true, attributeFilter: ['data-surah', 'data-ayah', 'hidden'] });
  if (!sheet.hidden) refreshSheet();
  window.addEventListener('storage', function (e) { if (e.key === NK || e.key === LK) changed(); });
  window.addEventListener('jawna-settings', function () { tabLabels(); labels(); });

  window.FawzAyahNotes = { render: render, changed: changed, notes: notes, lists: lists, commit: commit, _set: setNote };
  var q0 = Q(); if (q0 && q0.rerender) q0.rerender();
})();
