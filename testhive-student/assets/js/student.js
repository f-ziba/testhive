// Student dashboard: invitation-code popup (demo only; the backend will check the code)
(function () {
  var el = document.getElementById('codeModal');
  if (!el) return;
  var input = document.getElementById('code'), btn = document.getElementById('joinBtn');
  var form = document.getElementById('codeForm'), err = document.getElementById('codeErr');
  var VALID = 'QA14-7XK9'; // demo code that works
  function bad(on) {
    input.classList.toggle('is-invalid', on);
    err.hidden = !on;
    btn.disabled = on || !input.value.trim();
  }
  input.addEventListener('input', function () { input.value = input.value.toUpperCase(); bad(false); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (input.value.trim() === VALID) { location.href = el.dataset.next || 'dashboard-not-started.html'; } else { bad(true); }
  });
  el.addEventListener('shown.bs.modal', function () { input.focus(); });
  el.addEventListener('hidden.bs.modal', function () { input.value = ''; bad(false); });
  // review shortcuts: #invite and #invite-error open the popup like the design frames
  var h = location.hash;
  if (h === '#invite' || h === '#invite-error') {
    input.value = h === '#invite' ? VALID : 'QA14-7XK';
    new bootstrap.Modal(el).show();
    bad(h === '#invite-error');
  }
})();

// Global search pages (demo only; the backend will do the real search)
(function () {
  var q = new URLSearchParams(location.search).get('q');
  if (q) document.querySelectorAll('[data-q]').forEach(function (e) { e.textContent = q; });
  var form = document.getElementById('searchForm');
  if (form) {
    var input = form.querySelector('input');
    if (q) input.value = q;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!v) return;
      location.href = 'search.html?q=' + encodeURIComponent(v);
    });
  }
  // DEMO ONLY: the backend replaces this rule. It decides if the word has matches.
  var hit = !q || /selenium|api|automation|test|locator|wait/i.test(q);
  ['resCount', 'resTabs', 'hasResults'].forEach(function (id) { var el = document.getElementById(id); if (el) el.hidden = !hit; });
  var nr = document.getElementById('noResults');
  if (nr) nr.hidden = hit;
  var tabs = document.querySelectorAll('[data-tab]');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (o) { var on = o === t; o.classList.toggle('on', on); o.setAttribute('aria-selected', on); });
      var which = t.dataset.tab;
      document.querySelectorAll('[data-sec]').forEach(function (sec) {
        sec.hidden = which === 'all' ? !sec.hasAttribute('data-all') : sec.dataset.sec !== which;
      });
    });
  });
})();

// Notifications: bell dropdown (every student page) + notifications page views (demo only)
(function () {
  var KEY = 'th_notes_read';
  function read() { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function markRead() {
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    document.querySelectorAll('.nt.unread').forEach(function (n) { n.classList.remove('unread'); });
    document.body.classList.add('no-unread');
    if (window.thNotesRefresh) window.thNotesRefresh();
  }
  if (read()) { document.querySelectorAll('.nt.unread').forEach(function (n) { n.classList.remove('unread'); }); document.body.classList.add('no-unread'); }
  document.querySelectorAll('[data-markall]').forEach(function (b) { b.addEventListener('click', markRead); });

  var btn = document.getElementById('bellBtn'), menu = document.getElementById('bellMenu');
  if (btn && menu) {
    function set(open) { menu.hidden = !open; btn.setAttribute('aria-expanded', open); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); var um = document.getElementById('userMenu'); if (um) um.hidden = true; set(menu.hidden); });
    document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
  }

  var list = document.getElementById('noteList');
  if (!list) return;
  var empty = document.getElementById('noteEmpty'), vList = document.getElementById('viewList'), vPrefs = document.getElementById('viewPrefs');
  var filter = 'all', tabs = document.querySelectorAll('[data-nf]');
  function refresh() {
    var all = location.hash === '#empty' ? [] : list.querySelectorAll('.nt');
    var shown = 0;
    list.querySelectorAll('.nt').forEach(function (n) {
      var ok = location.hash !== '#empty' && (filter === 'all' || n.classList.contains('unread'));
      n.hidden = !ok; if (ok) shown++;
    });
    list.hidden = shown === 0; empty.hidden = shown !== 0;
  }
  window.thNotesRefresh = refresh;
  function route() {
    var p = location.hash === '#preferences';
    vList.hidden = p; vPrefs.hidden = !p;
    window.scrollTo(0, 0);
    refresh();
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      filter = t.dataset.nf;
      tabs.forEach(function (o) { var on = o === t; o.classList.toggle('on', on); o.setAttribute('aria-selected', on); });
      refresh();
    });
  });
  var save = document.getElementById('savePrefs');
  if (save) save.addEventListener('click', function () {
    save.querySelector('span').textContent = 'Saved';
    setTimeout(function () { save.querySelector('span').textContent = 'Save preferences'; location.hash = ''; }, 700);
  });
  window.addEventListener('hashchange', route);
  route();
})();

// Avatar menu (every student page)
(function () {
  var btn = document.getElementById('userBtn'), menu = document.getElementById('userMenu');
  if (!btn || !menu) return;
  function set(open) { menu.hidden = !open; btn.setAttribute('aria-expanded', open); }
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    var bm = document.getElementById('bellMenu'); if (bm) bm.hidden = true;
    set(menu.hidden);
  });
  document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
})();

// Profile page (demo only; the backend will save, upload and sign out for real)
(function () {
  var form = document.getElementById('profForm');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var fields = ['fName', 'fEmail', 'fPhone', 'fCountry'];
  var snap = {}; function take() { fields.forEach(function (f) { snap[f] = $(f).value; }); } take();
  function dirty() { return fields.some(function (f) { return $(f).value !== snap[f]; }); }

  // toast
  var tt;
  function toast(msg, icon) {
    var t = $('toast'); t.querySelector('span').textContent = msg;
    t.querySelector('i').className = 'fa-solid ' + (icon || 'fa-check'); t.hidden = false;
    clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, 3800);
  }
  // one modal at a time
  function show(id) {
    var open = document.querySelector('.modal.show'), el = $(id);
    var go = function () { bootstrap.Modal.getOrCreateInstance(el).show(); };
    if (open && open !== el) { open.addEventListener('hidden.bs.modal', go, { once: true }); bootstrap.Modal.getInstance(open).hide(); } else go();
  }
  function hide(id) { var m = bootstrap.Modal.getInstance($(id)); if (m) m.hide(); }

  // validation
  function err(id, msg) {
    var inp = $(id), e = $(id + 'Err');
    inp.classList.toggle('is-invalid', !!msg);
    if (e) { e.textContent = msg || ''; e.hidden = !msg; }
    return !msg;
  }
  function validate() {
    var ok = true, first = null;
    var n = $('fName').value.trim(), em = $('fEmail').value.trim(), ph = $('fPhone').value.trim();
    var r = [
      ['fName', n ? '' : 'Enter your full name.'],
      ['fEmail', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em) ? '' : 'Enter a full email address.'],
      ['fPhone', !ph || /^\+?[\d\s]{7,18}$/.test(ph) ? '' : 'Use digits only, like +234 803 555 0142.']
    ];
    r.forEach(function (x) { if (!err(x[0], x[1])) { ok = false; first = first || x[0]; } });
    if (first) $(first).focus();
    return ok;
  }
  ['fName', 'fEmail', 'fPhone'].forEach(function (f) { $(f).addEventListener('input', function () { err(f, ''); }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;
    take(); toast('Profile saved');
  });

  // leaving with unsaved changes
  var pending = 'dashboard.html';
  function leave(href) { pending = href || 'dashboard.html'; show('leaveModal'); }
  $('cancelBtn').addEventListener('click', function () { if (dirty()) leave('dashboard.html'); else location.href = 'dashboard.html'; });
  document.querySelectorAll('.topnav a[href]').forEach(function (a) {
    var h = a.getAttribute('href');
    if (h.charAt(0) === '#') return;
    a.addEventListener('click', function (e) { if (dirty()) { e.preventDefault(); leave(h); } });
  });
  $('discardBtn').addEventListener('click', function () { location.href = pending; });

  // photo
  var avatars = document.querySelectorAll('.avatar');
  function setAvatar(url) {
    avatars.forEach(function (a) {
      if (!a.dataset.i) a.dataset.i = a.textContent.trim();
      a.style.backgroundImage = url ? 'url(' + url + ')' : '';
      a.textContent = url ? '' : a.dataset.i;
    });
  }
  $('removeBtn').addEventListener('click', function () { show('removeModal'); });
  $('removeYes').addEventListener('click', function () { setAvatar(null); hide('removeModal'); toast('Photo removed'); });
  var file = $('photoFile'), timer = null, dataUrl = null;
  function upState(mode, msg) {
    $('dropBox').classList.toggle('bad', mode === 'bad');
    $('upBusy').hidden = mode === 'bad';
    $('upErr').hidden = mode !== 'bad';
    $('upAgain').hidden = mode !== 'bad';
    $('upCancel').textContent = mode === 'bad' ? 'Cancel' : 'Cancel upload';
    if (msg) $('upErrTxt').textContent = msg;
  }
  $('uploadBtn').addEventListener('click', function () { file.value = ''; file.click(); });
  $('upAgain').addEventListener('click', function () { file.value = ''; file.click(); });
  $('upModal').addEventListener('hidden.bs.modal', function () { clearInterval(timer); });
  file.addEventListener('change', function () {
    var f = file.files[0]; if (!f) return;
    var okType = /^image\/(jpeg|png)$/.test(f.type), okSize = f.size <= 2 * 1024 * 1024;
    if (!okType || !okSize) {
      upState('bad', okType ? 'This file is too large. Use a JPG or PNG under 2 MB.' : 'This file type is not supported. Use a JPG or PNG under 2 MB.');
      show('upModal'); return;
    }
    var rd = new FileReader(); rd.onload = function () { dataUrl = rd.result; }; rd.readAsDataURL(f);
    var mb = function (n) { return (n / 1048576).toFixed(1); }, p = 0;
    upState('busy'); $('upName').textContent = f.name; show('upModal');
    clearInterval(timer);
    timer = setInterval(function () {
      p = Math.min(100, p + 8);
      $('upBar').style.width = p + '%';
      $('upPct').textContent = p + '% · ' + mb(f.size * p / 100) + ' MB of ' + mb(f.size) + ' MB';
      if (p >= 100) {
        clearInterval(timer);
        setTimeout(function () {
          if (dataUrl) { $('cropImg').src = dataUrl; $('cropImg').hidden = false; $('cropIcon').hidden = true; }
          show('cropModal');
        }, 250);
      }
    }, 140);
  });
  $('cropSave').addEventListener('click', function () { if (dataUrl) setAvatar(dataUrl); hide('cropModal'); toast('Photo updated'); });

  // change password
  var pn = $('pNew'), meter = $('pMeter').firstElementChild;
  function names() { return [$('fName').value, $('fEmail').value]; }
  pn.addEventListener('input', function () {
    var r = TH.passwordRules(pn.value, names()[0], names()[1]), met = (r.len ? 1 : 0) + (r.num ? 1 : 0) + (r.sym ? 1 : 0) + (r.personal ? 1 : 0);
    var n = pn.value ? met : 0;
    meter.style.width = n * 25 + '%'; meter.style.background = n === 4 ? 'var(--ok)' : n === 3 ? 'var(--warn)' : 'var(--bad)';
    err('pNew', ''); chk();
  });
  function chk() { var c = $('pCon'); c.classList.toggle('ok', !!c.value && c.value === pn.value); }
  $('pCon').addEventListener('input', function () { err('pCon', ''); chk(); });
  $('pCur').addEventListener('input', function () { err('pCur', ''); });
  $('pwdBtn').addEventListener('click', function () { $('pwdForm').reset(); meter.style.width = 0; ['pCur', 'pNew', 'pCon'].forEach(function (i) { err(i, ''); }); chk(); show('pwdModal'); });
  $('pwdForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var a = err('pCur', $('pCur').value ? '' : 'Enter your current password.');
    var b = err('pNew', TH.passwordOk(pn.value, names()[0], names()[1]) ? '' : 'Use 10+ characters with a number and a symbol, not your name or email.');
    var c = err('pCon', $('pCon').value === pn.value ? '' : 'Passwords do not match.');
    if (a && b && c) { hide('pwdModal'); toast('Password updated. Other sessions were signed out.', 'fa-lock'); }
  });

  // sessions
  $('sessBtn').addEventListener('click', function () { show('sessModal'); });
  document.querySelectorAll('[data-signout]').forEach(function (b) {
    b.addEventListener('click', function () {
      var o = $('otherSess'); if (o) o.remove();
      $('signoutAll').disabled = true; $('sessSub').textContent = 'This device only';
      hide('sessModal'); toast('Signed out of 1 other session.', 'fa-mobile-screen');
    });
  });

  // review shortcuts: open a state like the design frames
  var h = location.hash.slice(1);
  setTimeout(function () {
    if (h === 'errors') { $('fEmail').value = 'amaka.obi@example'; $('fPhone').value = '0803 abc'; validate(); }
    else if (h === 'saved') toast('Profile saved');
    else if (h === 'leave') leave();
    else if (h === 'remove') show('removeModal');
    else if (h === 'password') $('pwdBtn').click();
    else if (h === 'password-done') toast('Password updated. Other sessions were signed out.', 'fa-lock');
    else if (h === 'sessions') show('sessModal');
    else if (h === 'sessions-done') toast('Signed out of 1 other session.', 'fa-mobile-screen');
    else if (h === 'uploading') { upState('busy'); show('upModal'); }
    else if (h === 'crop') show('cropModal');
    else if (h === 'rejected') { upState('bad'); show('upModal'); }
  }, 0);
})();

// My Courses list (demo only; the backend will return the real courses)
(function () {
  var grid = document.getElementById('mcGrid');
  if (!grid) return;
  var $ = function (id) { return document.getElementById(id); };
  var cards = [].slice.call(grid.querySelectorAll('.cc'));
  var st = 'all', cat = 'all', forceEmpty = false;
  var tabs = document.querySelectorAll('[data-st]'), chips = document.querySelectorAll('.chip');
  var msg = {
    progress: ['Nothing here yet', 'Courses you are working on appear here.', 'See all courses', 'all'],
    notstarted: ['Nothing here yet', 'Courses you have not started appear here.', 'See in progress', 'progress'],
    done: ['Nothing here yet', 'Courses you finish appear here.', 'See in progress', 'progress']
  };
  function setTab(v) {
    st = v;
    tabs.forEach(function (t) { var on = t.dataset.st === v; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
    apply();
  }
  function apply() {
    var q = $('mcQ').value.trim().toLowerCase(), hide = $('mcHide').checked, n = 0;
    cards.forEach(function (c) {
      var ok = !forceEmpty && (st === 'all' || c.dataset.status === st) && (cat === 'all' || c.dataset.cat === cat) &&
        (!q || c.dataset.text.indexOf(q) > -1) && !(hide && c.dataset.status === 'done');
      c.hidden = !ok; if (ok) n++;
    });
    grid.hidden = n === 0; $('mcEmpty').hidden = n !== 0;
    if (n === 0) {
      $('mcEmptyE').hidden = true;
      var filtered = q || cat !== 'all', m = msg[st];
      var nm = filtered || !m;
      if (nm) { m = [q ? 'No courses match \u201c' + $('mcQ').value.trim() + '\u201d' : 'No courses match', 'Try another word or clear the filters. You can also look in Explore Courses.', q ? 'Clear search' : 'Clear filters', 'clear']; }
      $('mcEmptyE').hidden = !nm;
      $('mcEmptyT').textContent = m[0]; $('mcEmptyP').textContent = m[1];
      var b = $('mcEmptyB'); b.textContent = m[2]; b.dataset.go = m[3];
    }
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { forceEmpty = false; setTab(t.dataset.st); }); });
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      cat = c.dataset.cat; forceEmpty = false;
      chips.forEach(function (o) { o.classList.toggle('on', o === c); }); apply();
    });
  });
  $('mcQ').addEventListener('input', function () { forceEmpty = false; apply(); });
  $('mcHide').addEventListener('change', function () { forceEmpty = false; apply(); });
  $('mcEmptyB').addEventListener('click', function () {
    var go = this.dataset.go; forceEmpty = false;
    if (go === 'clear') { $('mcQ').value = ''; cat = 'all'; chips.forEach(function (o) { o.classList.toggle('on', o.dataset.cat === 'all'); }); $('mcHide').checked = false; setTab('all'); }
    else setTab(go);
  });
  // review shortcuts: #search, #category, #no-matches, #not-enrolled, #empty-tab, plus #invite and #invite-error (popup, handled above)
  var h = location.hash.slice(1);
  if (h === 'not-enrolled' || h === 'invite' || h === 'invite-error') { $('mcList').hidden = true; $('mcNone').hidden = false; }
  if (h === 'empty-tab') { forceEmpty = true; setTab('notstarted'); }
  else if (h === 'search') { $('mcQ').value = 'api'; apply(); }
  else if (h === 'category') { var ch = document.querySelector('.chip[data-cat="Automation"]'); if (ch) ch.click(); }
  else if (h === 'no-matches') { $('mcQ').value = 'kubernetes'; apply(); }
  else apply();
})();

// Course details (demo only; the backend will say if the student is enrolled)
(function () {
  var page = document.getElementById('coursePage');
  if (!page) return;
  var TABS = ['overview', 'modules', 'tasks', 'results', 'live'];
  var panels = page.querySelectorAll('[data-p]'), tabs = page.querySelectorAll('[data-ct]');
  function modal(id) { var m = bootstrap.Modal.getOrCreateInstance(document.getElementById(id)); m.show(); }
  function route() {
    var h = location.hash.slice(1);
    var ne = h === 'not-enrolled' || h === 'enroll' || h === 'already';
    page.classList.toggle('ne', ne);
    var alt = h === 'certificate' ? 'viewCert' : h === 'not-started' ? 'viewNew' : h === 'completed' ? 'viewDone' : '';
    ['viewCourse', 'viewDone', 'viewCert', 'viewNew'].forEach(function (id) { document.getElementById(id).hidden = alt ? id !== alt : id !== 'viewCourse'; });
    var tab = TABS.indexOf(h) > -1 ? h : 'overview';
    if (ne && tab !== 'overview' && tab !== 'modules') tab = 'overview';
    panels.forEach(function (p) { p.hidden = p.dataset.p !== tab; });
    tabs.forEach(function (t) { var on = t.dataset.ct === tab; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
    if (h === 'enroll') modal('enrollModal');
    if (h === 'already') modal('alreadyModal');
    if (h === 'celebrate') modal('celebrateModal');
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { location.hash = t.dataset.ct; }); });
  page.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { location.href = 'course.html#' + b.dataset.go; }); });
  page.querySelectorAll('[data-demo]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });
  window.addEventListener('hashchange', route);
  page.querySelectorAll('.am:not(.plain)').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open); b.classList.toggle('open', open); b.nextElementSibling.hidden = !open;
    });
  });
  var eb = document.getElementById('enrollBtn');
  if (eb) eb.addEventListener('click', function () { modal('enrollModal'); });
  // DEMO ONLY: the first confirm enrolls you; confirming again in the same session shows "already enrolled"
  document.getElementById('enrollYes').addEventListener('click', function () {
    var done = false; try { done = sessionStorage.getItem('th_enrolled') === '1'; } catch (e) {}
    if (!done) { try { sessionStorage.setItem('th_enrolled', '1'); } catch (e) {} location.href = 'course.html'; return; }
    var em = document.getElementById('enrollModal');
    em.addEventListener('hidden.bs.modal', function () { modal('alreadyModal'); }, { once: true });
    bootstrap.Modal.getInstance(em).hide();
  });
  route();
})();

// Explore Courses (demo only; the backend returns the courses this student may browse)
(function () {
  var grid = document.getElementById('exGrid');
  if (!grid) return;
  var $ = function (id) { return document.getElementById(id); };
  var cards = [].slice.call(grid.querySelectorAll('.cc')), cat = 'all';
  var chips = document.querySelectorAll('#exList .chip');
  function apply() {
    var q = $('exQ').value.trim(), ql = q.toLowerCase(), hide = $('exHide').checked, n = 0;
    cards.forEach(function (c) {
      var ok = (cat === 'all' || c.dataset.cat === cat) && (!ql || c.dataset.text.indexOf(ql) > -1) && !(hide && c.dataset.enrolled === 'true');
      c.hidden = !ok; if (ok) n++;
    });
    grid.hidden = n === 0; $('exEmpty').hidden = n !== 0;
    if (n === 0) {
      $('exEmptyT').textContent = q ? 'No courses match \u201c' + q + '\u201d' : 'No courses match';
      $('exClear').lastChild.textContent = q ? ' Clear search' : ' Clear filters';
    }
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { cat = c.dataset.cat; chips.forEach(function (o) { o.classList.toggle('on', o === c); }); apply(); }); });
  $('exQ').addEventListener('input', apply); $('exHide').addEventListener('change', apply);
  $('exClear').addEventListener('click', function () {
    $('exQ').value = ''; cat = 'all'; $('exHide').checked = false;
    chips.forEach(function (o) { o.classList.toggle('on', o.dataset.cat === 'all'); }); apply(); $('exQ').focus();
  });
  // request access to an invitation-only course
  var rm = $('reqModal'), tt;
  function toast(msg) { var t = $('toast'); t.querySelector('span').textContent = msg; t.hidden = false; clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, 4200); }
  document.querySelectorAll('[data-request]').forEach(function (b) {
    b.addEventListener('click', function () { $('reqTitle').textContent = 'Request access to ' + b.dataset.request; $('reqNote').value = ''; bootstrap.Modal.getOrCreateInstance(rm).show(); });
  });
  rm.addEventListener('shown.bs.modal', function () { $('reqNote').focus(); });
  $('reqForm').addEventListener('submit', function (e) {
    e.preventDefault(); bootstrap.Modal.getInstance(rm).hide();
    toast('Request sent. You will see the course here once approved.');
  });
  // review shortcuts: #request (popup), #request-sent (toast), #no-matches and #loading
  var h = location.hash.slice(1);
  if (h === 'no-matches') $('exQ').value = 'kubernetes';
  if (h === 'request') { $('reqNote').value = 'I am in QA Batch 14.'; setTimeout(function () { bootstrap.Modal.getOrCreateInstance(rm).show(); }, 0); }
  if (h === 'request-sent') toast('Request sent. You will see the course here once approved.');
  if (h === 'loading') { $('exList').hidden = true; $('exLoad').hidden = false; $('exSub').textContent = 'Loading courses\u2026'; }
  else apply();
})();

// Lesson view (demo only; the backend will say which lessons are done or locked)
(function () {
  var lay = document.getElementById('lay');
  if (!lay) return;
  var $ = function (id) { return document.getElementById(id); };
  var LES = {
    what:  { n: 1, t: 'What is Selenium WebDriver', type: 'video', meta: 'Video · 9 min', desc: 'An introduction to Selenium WebDriver and how it drives a browser.' },
    setup: { n: 2, t: 'Setting up your environment', type: 'pdf', meta: 'PDF · 12 pages', pg: [1, 12], head: 'Setting up your environment' },
    pdf:   { n: 3, t: 'Locators and selectors', type: 'pdf', meta: 'PDF · 18 pages', pg: [4, 18], head: 'CSS selectors vs XPath' },
    video: { n: 4, t: 'Handling waits', type: 'video', meta: 'Video · 12 min', desc: 'Learn implicit, explicit and fluent waits and when each one fits.' },
    link:  { n: 4, t: 'Official WebDriver docs', type: 'link', meta: 'External link' },
    text:  { n: 5, t: 'Assertions and reporting', type: 'text', meta: 'Reading · 8 min' },
    quiz:  { n: 5, t: 'Assertions and reporting', type: 'quiz', meta: 'Reading · 8 min' }
  };
  var ORDER = ['what', 'setup', 'pdf', 'video', 'assert'];
  var done = { what: 1, setup: 1, pdf: 1 }, pct = 64, cur = 'video', tt;
  function toast(msg) { var t = $('toast'); t.querySelector('span').textContent = msg; t.hidden = false; clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, 3800); }
  function setPct(v) {
    pct = v;
    $('pctTop').textContent = v + '% complete'; $('pctSide').textContent = v + '%';
    $('barTop').style.width = v + '%'; $('barSide').style.width = v + '%';
  }
  function idx(k) { return k === 'link' || k === 'completed' || k === 'module-complete' ? 3 : (k === 'text' || k === 'quiz' || k === 'locked' || k === 'assert') ? 4 : ORDER.indexOf(k); }
  function go(k) { if (location.hash === '#' + k) route(); else location.hash = k; }
  function outline(k) {
    var base = k === 'completed' || k === 'module-complete' || k === 'link' ? 'video' : (k === 'text' || k === 'quiz' || k === 'locked') ? 'assert' : k;
    document.querySelectorAll('.ols').forEach(function (a) {
      var l = a.dataset.l, st = a.querySelector('.st');
      a.classList.toggle('cur', l === base);
      var isDone = !!done[l], isLock = l === 'assert';
      st.className = 'st ' + (isDone ? 'chk' : isLock ? 'lk' : 'ring');
      st.innerHTML = isDone ? '<i class="fa-solid fa-check"></i>' : isLock ? '<i class="fa-solid fa-lock"></i>' : '';
    });
  }
  function route() {
    var h = location.hash.slice(1) || 'video', k = h;
    if (k === 'assert') k = done.video ? 'quiz' : 'locked';
    if (!LES[k] && k !== 'locked' && k !== 'completed' && k !== 'module-complete') k = 'video';
    if (k === 'completed') { done.video = 1; setPct(68); }
    cur = k;
    var locked = k === 'locked';
    $('vLesson').hidden = locked; $('vLocked').hidden = !locked;
    var L = LES[k === 'completed' || k === 'module-complete' ? 'video' : k] || LES.quiz;
    $('crumbN').textContent = 'Lesson ' + (locked ? 5 : L.n) + ' of 5';
    if (!locked) {
      $('lTitle').textContent = L.t; $('lSub').textContent = 'Lesson ' + L.n + ' · ' + L.meta;
      document.querySelectorAll('.lpane').forEach(function (p) { p.hidden = p.dataset.pane !== L.type; });
      if (L.desc) $('lDesc').textContent = L.desc;
      if (L.pg) { $('pgN').textContent = L.pg[0]; $('pgT').textContent = L.pg[1]; $('pdfT').textContent = L.head; }
      $('banWarn').hidden = L.type !== 'quiz';
      $('banOk').hidden = k !== 'completed';
      var pl = $('player'), fin = k === 'completed' || (L.type === 'video' && done[k]);
      pl.classList.toggle('done', !!fin); pl.querySelector('.bigdone').hidden = !fin;
      var i = idx(k), isDone = L.type === 'quiz' ? false : (k === 'text' ? !!done.text : !!done[k === 'completed' || k === 'module-complete' || k === 'link' ? 'video' : k]);
      $('lnav').hidden = L.type === 'quiz';
      $('prevB').disabled = i === 0;
      var mb = $('markB'); mb.disabled = isDone;
      mb.querySelector('span').textContent = isDone ? 'Completed' : 'Mark as complete';
      $('nextB').innerHTML = '<i class="fa-solid fa-arrow-right"></i> ' + (i === 4 ? 'Finish module' : 'Next lesson');
    }
    outline(k);
    if (k === 'completed') toast('Progress saved');
    if (k === 'module-complete') bootstrap.Modal.getOrCreateInstance($('modDone')).show();
  }
  $('prevB').addEventListener('click', function () { var i = idx(cur); if (i > 0) go(ORDER[i - 1]); });
  $('nextB').addEventListener('click', function () {
    var i = idx(cur);
    if (i === 3) go(done.video ? 'assert' : 'locked');
    else if (i < 3) go(ORDER[i + 1]);
    else location.href = 'course.html#modules';
  });
  $('markB').addEventListener('click', function () {
    if (cur === 'text') { done.text = 1; setPct(72); route(); bootstrap.Modal.getOrCreateInstance($('modDone')).show(); return; }
    if (cur === 'video' || cur === 'link') { go('completed'); }
  });
  document.querySelectorAll('[data-vt]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-vt]').forEach(function (o) { var on = o === b; o.classList.toggle('on', on); o.setAttribute('aria-selected', on); });
      document.querySelectorAll('[data-vp]').forEach(function (p) { p.hidden = p.dataset.vp !== b.dataset.vt; });
    });
  });
  $('olToggle').addEventListener('click', function () {
    var shut = $('ol').classList.toggle('shut'); this.setAttribute('aria-expanded', !shut);
  });
  if (window.matchMedia('(max-width:575px)').matches) { $('ol').classList.add('shut'); $('olToggle').setAttribute('aria-expanded', 'false'); }
  window.addEventListener('hashchange', route);
  route();
})();

// Quiz (demo only; the backend will serve the questions, save answers and score the attempt)
(function () {
  var root = document.getElementById('qz');
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var TF = ['True', 'False'];
  var Q = [
    { t: 'mc', topic: 'Locator strategies', q: 'Which locator is fastest?', o: ['XPath', 'ID', 'CSS selector', 'Link text'], c: 1 },
    { t: 'mc', topic: 'Implicit waits', q: 'What does an implicit wait do?', o: ['Sets a default polling time', 'Pauses for a fixed time', 'Waits for one condition only', 'Turns off all waits'], c: 0 },
    { t: 'mc', topic: 'Fastest locator', q: 'Which locator strategy is generally the fastest and most reliable in Selenium WebDriver?', o: ['XPath with index', 'ID', 'Link text', 'Absolute CSS path'], c: 1 },
    { t: 'tf', topic: 'Explicit waits', q: 'An explicit wait pauses the script for a fixed time regardless of page state.', o: TF, c: 1 },
    { t: 'mc', topic: 'Implicit vs explicit waits', q: 'Which statement about implicit and explicit waits is correct?', o: ['Explicit waits apply to every element search', 'Implicit waits apply to every element search', 'Both always wait a fixed time', 'Neither can time out'], c: 1 },
    { t: 'tf', topic: 'Waits and timing', q: 'A fluent wait lets you set how often the condition is checked.', o: TF, c: 0 },
    { t: 'mc', topic: 'Page Object Model', q: 'What is the main goal of the Page Object Model?', o: ['Keep page details out of the test logic', 'Make every test run faster', 'Replace all locators', 'Skip assertions'], c: 0 },
    { t: 'mc', topic: 'Test setup', q: 'Which TestNG annotation runs before each test method?', o: ['@BeforeMethod', '@Test', '@AfterClass', '@DataProvider'], c: 0 },
    { t: 'tf', topic: 'TestNG annotations', q: 'TestNG runs any method marked with @Test.', o: TF, c: 0 },
    { t: 'mc', topic: 'Assertions', q: 'Which call checks that two values are equal?', o: ['Assert.assertEquals', 'Assert.assertNull', 'Assert.fail', 'Assert.assertNotNull'], c: 0 }
  ];
  var KEY = 'th_quiz', S = { cur: 0, ans: [], flag: {}, used: 1, timed: false, left: 18 * 60 + 42, view: 'vIntro', start: Date.now(), res: null }, tick = null, pending = 'course.html', inAttempt = false;
  function clear() { S.ans = []; for (var i = 0; i < 10; i++) S.ans.push(null); S.flag = {}; S.cur = 0; }
  clear();
  function persist() { try { sessionStorage.setItem(KEY, JSON.stringify({ ans: S.ans, flag: S.flag, cur: S.cur })); } catch (e) {} }
  function wipe() { try { sessionStorage.removeItem(KEY); } catch (e) {} }
  function saved() { try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function cnt() { return S.ans.filter(function (a) { return a !== null; }).length; }
  function view(id) {
    S.view = id; inAttempt = id === 'vQ' || id === 'vRev';
    document.querySelectorAll('.qz-view').forEach(function (v) { v.hidden = v.id !== id; });
    window.scrollTo(0, 0);
  }
  function modal(id) { bootstrap.Modal.getOrCreateInstance($(id)).show(); }
  function hideModal(id) { var m = bootstrap.Modal.getInstance($(id)); if (m) m.hide(); }
  function toast(msg, icon) { var t = $('toast'); t.querySelector('span').textContent = msg; t.querySelector('i').className = 'fa-solid ' + icon; t.hidden = false; }

  // palette
  function pal(id, inQ) {
    var h = '';
    for (var i = 0; i < 10; i++) {
      var c = (S.ans[i] !== null ? 'ans ' : '') + (S.flag[i] ? 'flag ' : '') + (inQ && i === S.cur ? 'cur' : '');
      h += '<button type="button" class="' + c + '" data-i="' + i + '" aria-label="Question ' + (i + 1) + '">' + (i + 1) + '</button>';
    }
    var el = $(id); el.innerHTML = h;
    el.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { S.cur = +b.dataset.i; showQ(); }); });
  }
  function showQ() {
    view('vQ');
    var q = Q[S.cur];
    $('qNum').textContent = 'Question ' + (S.cur + 1) + ' of 10';
    $('qBar').style.width = (S.cur + 1) * 10 + '%';
    $('qType').textContent = q.t === 'tf' ? 'True / false' : 'Multiple choice';
    $('qText').textContent = q.q;
    var box = $('qOpts'); box.className = 'qz-opts' + (q.t === 'tf' ? ' tf' : '');
    box.innerHTML = q.o.map(function (o, i) { return '<button type="button" role="radio" aria-checked="' + (S.ans[S.cur] === i) + '" class="qo' + (S.ans[S.cur] === i ? ' sel' : '') + '" data-o="' + i + '"><i class="rd"></i><span></span></button>'; }).join('');
    box.querySelectorAll('.qo').forEach(function (b, i) { b.querySelector('span').textContent = q.o[i]; b.addEventListener('click', function () { S.ans[S.cur] = i; persist(); showQ(); }); });
    $('flagB').classList.toggle('on', !!S.flag[S.cur]);
    $('flagB').querySelector('i').className = (S.flag[S.cur] ? 'fa-solid' : 'fa-regular') + ' fa-flag';
    $('qPrev').disabled = S.cur === 0;
    $('qNext').querySelector('span').textContent = S.cur === 9 ? 'Review and submit' : 'Next';
    $('qTimer').hidden = !S.timed;
    $('legF').hidden = !Object.keys(S.flag).some(function (k) { return S.flag[k]; });
    $('qAtt').textContent = S.used + ' of 2 used';
    pal('qPal', true);
  }
  $('flagB').addEventListener('click', function () { S.flag[S.cur] = !S.flag[S.cur]; persist(); showQ(); });
  $('qPrev').addEventListener('click', function () { if (S.cur > 0) { S.cur--; persist(); showQ(); } });
  $('qNext').addEventListener('click', function () { if (S.cur < 9) { S.cur++; persist(); showQ(); } else showRev(); });

  // review before submit
  function showRev() {
    view('vRev');
    var un = 10 - cnt();
    $('revWarn').hidden = un === 0;
    $('revWarn').querySelector('span').innerHTML = 'You have <b>' + un + ' unanswered question' + (un === 1 ? '' : 's') + '</b>. You can still go back.';
    $('revBody').innerHTML = Q.map(function (q, i) {
      var a = S.ans[i] !== null;
      return '<tr><td>' + (i + 1) + '</td><td>' + q.topic + '</td><td><span class="bdg ' + (a ? 'ok' : 'bad') + '">' + (a ? 'Answered' : 'Unanswered') + '</span></td></tr>';
    }).join('');
    document.querySelectorAll('.qAtt').forEach(function (e) { e.textContent = S.used + ' of 2 used'; });
    pal('revPal', false);
  }
  $('revBack').addEventListener('click', function () { S.cur = 9; showQ(); });
  function askSubmit() {
    $('mSubP').textContent = 'You answered ' + cnt() + ' of 10 questions. You cannot change answers after submitting. This uses attempt ' + (S.used + 1) + ' of 2.';
    modal('mSubmit');
  }
  $('revSubmit').addEventListener('click', askSubmit);
  $('mSubYes').addEventListener('click', function () { hideModal('mSubmit'); finalize(); });

  // results
  function canned(wrong) { return Q.map(function (q, i) { return wrong.indexOf(i) > -1 ? (q.c === 0 ? 1 : 0) : q.c; }); }
  function build(ans, o) {
    var rows = Q.map(function (q, i) { return { i: i, topic: q.topic, ans: ans[i], ok: ans[i] === q.c }; });
    var ok = rows.filter(function (r) { return r.ok; }).length;
    return { rows: rows, correct: o.correct != null ? o.correct : ok, pct: o.pct != null ? o.pct : ok * 10, num: o.num, when: o.when, time: o.time || '14 min' };
  }
  var PASS = function () { return build(canned([3]), { pct: 86, correct: 9, num: 1, when: 'today 10:42' }); };
  var FAIL = function () { return build(canned([1, 3, 5, 8]), { pct: 58, correct: 6, num: 1, when: '10 Nov' }); };
  function finalize() {
    clearInterval(tick); S.used++; wipe();
    var mins = Math.max(1, Math.round((Date.now() - S.start) / 60000));
    S.res = build(S.ans.slice(), { num: S.used, when: 'today ' + new Date().toTimeString().slice(0, 5), time: mins + ' min' });
    showRes(S.res);
  }
  function ansText(r) { return r.ans === null ? '\u2014' : Q[r.i].o[r.ans]; }
  function showRes(R) {
    view('vRes'); S.res = R;
    var pass = R.pct >= 70, left = 2 - R.num;
    $('rSub').textContent = 'Selenium basics quiz \u00b7 submitted ' + R.when;
    var ring = $('rRing'); ring.style.setProperty('--p', R.pct); ring.style.setProperty('--c', pass ? '#12805C' : '#C2312D'); $('rPct').textContent = R.pct + '%';
    var b = $('rBadge'); b.className = 'bdg ' + (pass ? 'ok' : 'bad'); b.textContent = pass ? 'Passed' : 'Not passed';
    $('rHead').textContent = pass ? 'Great work, Amaka' : 'You are ' + (70 - R.pct) + ' points short';
    $('rText').textContent = pass ? 'You scored ' + (R.pct / 10).toFixed(1) + ' of 10 and cleared the 70% passing score.' : 'The passing score is 70%. ' + (left > 0 ? 'You have ' + left + ' attempt' + (left > 1 ? 's' : '') + ' left.' : 'You have no attempts left.');
    var cta = $('rCta'), canRetake = !pass && left > 0;
    cta.dataset.mode = pass ? 'go' : canRetake ? 'retake' : 'go';
    cta.querySelector('i').className = 'fa-solid ' + (canRetake ? 'fa-rotate' : 'fa-arrow-right');
    cta.querySelector('span').textContent = pass ? 'Continue course' : canRetake ? 'Retake quiz' : 'Back to course';
    cta.setAttribute('href', canRetake ? '#retake' : 'course.html#tasks');
    $('sScore').textContent = R.pct + '%'; $('sCorrect').textContent = R.correct + ' of 10'; $('sAtt').textContent = R.num + ' of 2'; 
    document.querySelector('#vRes .kv:last-child b').textContent = R.time;
    $('viewAns').hidden = !pass; $('rNote').hidden = pass;
    $('rBody').innerHTML = R.rows.map(function (r) {
      var bd = r.ans === null ? '<span class="bdg bad">Unanswered</span>' : '<span class="bdg ' + (r.ok ? 'ok' : 'bad') + '">' + (r.ok ? 'Correct' : 'Incorrect') + '</span>';
      return '<tr><td>' + (r.i + 1) + '</td><td>' + r.topic + '</td><td>' + ansText(r) + '</td><td>' + bd + '</td></tr>';
    }).join('');
  }
  $('rCta').addEventListener('click', function (e) { if (this.dataset.mode === 'retake') { e.preventDefault(); restart(); } });
  $('viewAns').addEventListener('click', function () { showAns(S.res || PASS()); });

  // your answers (review)
  function showAns(R) {
    view('vAns'); S.res = R;
    $('aSub').textContent = 'Attempt ' + R.num + ' \u00b7 ' + R.pct + '% \u00b7 submitted ' + R.when;
    var el = $('aList'); el.innerHTML = '';
    R.rows.forEach(function (r) {
      var q = Q[r.i], card = document.createElement('section'); card.className = 'card-th qz-ac';
      var bd = r.ans === null ? '<span class="bdg bad">Unanswered</span>' : '<span class="bdg ' + (r.ok ? 'ok' : 'bad') + '">' + (r.ok ? 'Correct' : 'Incorrect') + '</span>';
      card.innerHTML = '<div class="hd"><b></b>' + bd + '</div><div class="qz-lab">Your answer</div><div class="qa ' + (r.ok ? 'ok' : 'bad') + '"><i class="fa-solid ' + (r.ok ? 'fa-check' : 'fa-xmark') + '"></i><span></span></div>' + (r.ok ? '' : '<div class="qz-lab">Correct answer</div><div class="qa ok"><i class="fa-solid fa-check"></i><span class="c"></span></div>');
      card.querySelector('b').textContent = (r.i + 1) + '. ' + q.q;
      card.querySelector('.qa span').textContent = r.ans === null ? 'Not answered' : q.o[r.ans];
      var c = card.querySelector('.c'); if (c) c.textContent = q.o[q.c];
      el.appendChild(card);
    });
  }
  $('aBack').addEventListener('click', function () { showRes(S.res || FAIL()); });

  // blocked and message pages
  function blk(kind) {
    view('vBlk');
    var d = {
      noatt: ['warn', 'fa-rotate', 'No attempts left', 'You used 2 of 2 attempts. Your best score is 58%. Ask your instructor if you need another try.', '<button type="button" class="linkbtn" id="b1"><i class="fa-solid fa-chart-simple"></i> View result</button>', function () { showRes(FAIL()); }],
      closed: ['info', 'fa-regular fa-clock', 'This quiz opens on Mon 16 Nov', 'You can start it from 09:00. It closes on Fri 20 Nov at 17:00.', '<a class="linkbtn" href="course.html#tasks"><i class="fa-solid fa-chevron-left"></i> Back to course</a>', null],
      dup: ['ok', 'fa-solid fa-check', 'Already submitted', 'This attempt was submitted at 10:42. Your result was saved once and will not be counted twice.', '<button type="button" class="btn-th sm" id="b1"><i class="fa-solid fa-chart-simple"></i> View result</button>', function () { showRes(PASS()); }],
      hidden: ['warn', 'fa-solid fa-lock', 'Answers are hidden for this quiz', 'Your instructor chose not to show correct answers. Your score and attempt history are still available.', '<button type="button" class="btn-th sm" id="b1"><i class="fa-solid fa-chevron-left"></i> Back to result</button>', function () { showRes(FAIL()); }]
    }[kind];
    $('bIcon').className = 'sico ' + d[0]; $('bIcon').innerHTML = '<i class="' + (d[1].indexOf('fa-regular') === 0 ? d[1] : 'fa-solid ' + d[1].replace('fa-solid ', '')) + '"></i>';
    $('bT').textContent = d[2]; $('bP').textContent = d[3]; $('bAct').innerHTML = d[4];
    var b1 = $('b1'); if (b1 && d[5]) b1.addEventListener('click', d[5]);
  }

  // intro, resume, restart
  function intro() { view('vIntro'); $('iUsed').textContent = S.used + ' used'; }
  function begin() { clear(); S.start = Date.now(); wipe(); showQ(); }
  function restart() { begin(); }
  $('startB').addEventListener('click', begin);
  function resumeAt(n, wording) {
    $('mResP').textContent = 'You answered ' + n + ' of 10 questions ' + wording + '. Resuming continues the same attempt.';
    $('mResYes').querySelector('span').textContent = 'Resume at question ' + (S.cur + 1);
    modal('mResume');
  }
  $('mResYes').addEventListener('click', function () { hideModal('mResume'); showQ(); });

  // save and exit, leave warning, timer, offline
  function askSave() { $('mSaveP').textContent = 'Your answers are saved. You can come back and carry on from question ' + (S.cur + 1) + '.'; modal('mSave'); }
  $('saveB').addEventListener('click', askSave);
  document.querySelectorAll('[data-save]').forEach(function (b) { b.addEventListener('click', askSave); });
  $('mSaveYes').addEventListener('click', function () { persist(); location.href = 'course.html#tasks'; });
  document.querySelectorAll('.topnav a[href]').forEach(function (a) {
    var h = a.getAttribute('href'); if (h.charAt(0) === '#') return;
    a.addEventListener('click', function (e) { if (inAttempt) { e.preventDefault(); pending = h; modal('mLeave'); } });
  });
  $('mLeaveYes').addEventListener('click', function () { persist(); location.href = pending; });
  function fmt(s) { var m = Math.floor(s / 60), r = s % 60; return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }
  function startTimer() {
    clearInterval(tick); $('qTimeT').textContent = fmt(S.left);
    tick = setInterval(function () {
      if (S.view !== 'vQ') return;
      S.left--; $('qTimeT').textContent = fmt(Math.max(S.left, 0));
      if (S.left <= 0) timeUp();
    }, 1000);
  }
  function timeUp() {
    clearInterval(tick);
    $('mTimeP').textContent = 'Your answers were submitted automatically. You answered ' + cnt() + ' of 10 questions.';
    modal('mTime');
  }
  $('mTimeYes').addEventListener('click', function () { hideModal('mTime'); finalize(); });
  window.addEventListener('offline', function () { toast('Offline. Answers saved on this device and will sync.', 'fa-wifi'); });
  window.addEventListener('online', function () { $('toast').hidden = true; });

  // review shortcuts for the design frames
  function seed(n, cur, skip) { for (var i = 0; i < n; i++) if (!skip || skip.indexOf(i) < 0) S.ans[i] = Q[i].c; S.cur = cur; }
  var h = location.hash.slice(1);
  var after = null;
  if (h === 'resume') { intro(); S.cur = 4; seed(4, 4); setTimeout(function () { resumeAt(4, 'yesterday'); }, 0); }
  else if (h === 'question') { seed(3, 2); showQ(); }
  else if (h === 'tf') { seed(4, 3); showQ(); }
  else if (h === 'timed') { S.timed = true; seed(6, 5); startTimer(); showQ(); }
  else if (h === 'review') { seed(10, 9, [6, 8]); showRev(); }
  else if (h === 'submit') { seed(10, 9, [6, 8]); showQ(); setTimeout(askSubmit, 0); }
  else if (h === 'offline') { seed(5, 4); showQ(); toast('Offline. Answers saved on this device and will sync.', 'fa-wifi'); }
  else if (h === 'save-exit') { seed(3, 2); S.flag[4] = true; showQ(); setTimeout(askSave, 0); }
  else if (h === 'leave') { seed(3, 2); S.flag[4] = true; showQ(); setTimeout(function () { modal('mLeave'); }, 0); }
  else if (h === 'time-up') { S.timed = true; seed(8, 5, [6]); S.flag[5] = true; showQ(); setTimeout(timeUp, 0); }
  else if (h === 'passed') showRes(PASS());
  else if (h === 'failed') showRes(FAIL());
  else if (h === 'answers') showAns(FAIL());
  else if (h === 'answers-hidden') blk('hidden');
  else if (h === 'no-attempts') blk('noatt');
  else if (h === 'not-open') blk('closed');
  else if (h === 'submitted') blk('dup');
  else {
    intro();
    var sv = saved();
    if (sv && sv.ans && sv.ans.some(function (a) { return a !== null; })) { S.ans = sv.ans; S.flag = sv.flag || {}; S.cur = Math.min(sv.cur || 0, 9); setTimeout(function () { resumeAt(cnt(), 'earlier'); }, 0); }
  }
})();

// My Tasks and calendar (demo only; the backend will supply the tasks and due dates)
(function () {
  var root = document.getElementById('tk');
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var DOC = 'fa-regular fa-file-lines', QZ = 'fa-solid fa-list-ul';
  var T = {
    todo: [
      { n: 'Locator strategy report', t: 'Assignment', c: 'Automation Testing', d: 'Fri 13 Nov, 17:00', s: ['warn', 'Not submitted'], a: ['Open assignment', 'assignment.html', 'soft'] },
      { n: 'Bug report: checkout flow', t: 'Assignment', c: 'Manual Testing', d: 'Mon 16 Nov, 12:00', s: ['plain', 'Draft saved'], a: ['Open assignment', 'assignment.html', 'soft'] },
      { n: 'Postman collection', t: 'Assignment', c: 'API Testing', d: 'Thu 19 Nov, 17:00', s: ['warn', 'Not submitted'], a: ['Open assignment', 'assignment.html', 'soft'] },
      { n: 'REST fundamentals quiz', t: 'Quiz', c: 'API Testing', d: 'Mon 23 Nov', s: ['bad', 'Retake available'], a: ['Open quiz', 'quiz.html', 'soft'] }
    ],
    sub: [
      { n: 'Locator strategy report', t: 'Assignment', c: 'Automation Testing', d: 'Today 10:14', s: ['warn', 'Waiting for grade'], a: ['Open assignment', 'assignment.html#submitted', 'ghost'] },
      { n: 'Bug report basics', t: 'Assignment', c: 'Manual Testing', d: 'Mon 09 Nov', s: ['warn', 'Waiting for grade'], a: ['Open assignment', 'assignment.html#submitted', 'ghost'] }
    ],
    done: [
      { n: 'Selenium basics quiz', t: 'Quiz', c: 'Automation Testing', d: 'Mon 02 Nov', s: ['ok', 'Passed 86%'], a: ['View result', 'quiz.html#passed', 'ghost'] },
      { n: 'Test case design', t: 'Quiz', c: 'Manual Testing', d: 'Fri 30 Oct', s: ['ok', 'Passed 92%'], a: ['View result', 'quiz.html#passed', 'ghost'] },
      { n: 'Selenium setup check', t: 'Assignment', c: 'Automation Testing', d: 'Wed 28 Oct', s: ['ok', 'Graded 18/20'], a: ['View feedback', 'assignment.html#graded', 'ghost'] },
      { n: 'Test plan template', t: 'Assignment', c: 'Manual Testing', d: 'Mon 26 Oct', s: ['ok', 'Graded 17/20'], a: ['View feedback', 'assignment.html#graded', 'ghost'] }
    ]
  };
  var DH = { todo: 'Due', sub: 'Submitted', done: 'Completed' };
  var tab = 'todo', crs = 'all';
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function renderList() {
    var rows = T[tab].filter(function (r) { return crs === 'all' || r.c === crs; });
    $('tkDueH').textContent = DH[tab];
    $('tkBody').innerHTML = rows.map(function (r) {
      return '<tr><td data-l="Task"><b>' + esc(r.n) + '</b></td><td>' + r.t + '</td><td>' + r.c + '</td><td>' + r.d + '</td><td><span class="bdg ' + r.s[0] + '">' + r.s[1] + '</span></td><td class="ac"><a class="btn-th ' + r.a[2] + ' sm xs" href="' + r.a[1] + '">' + r.a[0] + '</a></td></tr>';
    }).join('');
    $('tkEmpty').hidden = rows.length > 0;
    document.querySelector('#vList .tbl-w').hidden = rows.length === 0;
  }
  document.querySelectorAll('#tkTabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      tab = b.dataset.t;
      document.querySelectorAll('#tkTabs button').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
      renderList();
    });
  });
  document.querySelectorAll('#tkChips .chip').forEach(function (b) {
    b.addEventListener('click', function () {
      crs = b.dataset.c;
      document.querySelectorAll('#tkChips .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
      renderList();
    });
  });

  // calendar
  var EV = [
    { d: 13, n: 'Locator strategy report', short: 'Locator report', c: 'Automation Testing', tm: '17:00', s: ['warn', 'Not submitted'], k: 'warn', href: 'assignment.html', go: 'Open assignment', ic: DOC },
    { d: 16, n: 'Bug report: checkout flow', short: 'Bug report', c: 'Manual Testing', tm: '12:00', s: ['plain', 'Draft saved'], k: '', href: 'assignment.html', go: 'Open assignment', ic: DOC },
    { d: 19, n: 'Postman collection', short: 'Postman', c: 'API Testing', tm: '17:00', s: ['warn', 'Not submitted'], k: '', href: 'assignment.html', go: 'Open assignment', ic: DOC },
    { d: 20, n: 'REST fundamentals quiz closes', short: 'Quiz closes', c: 'API Testing', tm: '', s: ['info', 'Quiz'], k: 'info', href: 'quiz.html', go: 'Open quiz', ic: QZ }
  ];
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function dayName(d) { return WD[new Date(2026, 10, d).getDay()] + ' ' + d + ' Nov'; }
  function buildCal() {
    var cells = '', i;
    for (i = 26; i <= 31; i++) cells += '<div class="cal-d dim"><span class="cal-n">' + i + '</span></div>';
    for (i = 1; i <= 30; i++) {
      var ev = EV.filter(function (e) { return e.d === i; });
      cells += '<div class="cal-d' + (i === 11 ? ' today' : '') + '"><span class="cal-n">' + i + '</span><div class="cal-e">' +
        ev.map(function (e) { return '<button type="button" class="ev ' + e.k + '" data-d="' + e.d + '" aria-label="' + esc(e.n) + ', ' + dayName(e.d) + '">' + e.short + '</button>'; }).join('') + '</div></div>';
    }
    for (i = 1; i <= 6; i++) cells += '<div class="cal-d dim"><span class="cal-n">' + i + '</span></div>';
    $('calG').innerHTML = cells;
    $('calG').querySelectorAll('.ev').forEach(function (b) { b.addEventListener('click', function () { openDay(+b.dataset.d); }); });
    $('clBody').innerHTML = EV.map(function (e) {
      return '<tr><td data-l="Due">' + dayName(e.d).replace(/^\w+ /, function (m) { return m; }) + '</td><td><a href="' + e.href + '" style="color:var(--ink)">' + esc(e.n) + '</a></td><td>' + e.c + '</td><td><span class="bdg ' + e.s[0] + '">' + e.s[1] + '</span></td></tr>';
    }).join('');
  }
  function openDay(d) {
    var ev = EV.filter(function (e) { return e.d === d; });
    if (!ev.length) return;
    $('mDayT').textContent = dayName(d);
    $('mDayN').textContent = ev.length + ' item' + (ev.length > 1 ? 's' : '') + ' due';
    $('mDayL').innerHTML = ev.map(function (e) {
      return '<div class="lv-mat"><span class="sq"><i class="' + e.ic + '"></i></span><div class="t"><b>' + esc(e.n) + '</b><span>' + e.c + (e.tm ? ' · ' + e.tm : '') + '</span></div><span class="bdg ' + e.s[0] + '">' + e.s[1] + '</span></div>';
    }).join('');
    $('mDayGo').href = ev[0].href; $('mDayGo').querySelector('span').textContent = ev[0].go;
    bootstrap.Modal.getOrCreateInstance($('mDay')).show();
  }
  function showCal(mode) {
    $('vList').hidden = true; $('vCal').hidden = false;
    var list = mode === 'list';
    $('calMonth').hidden = list; $('calList').hidden = !list;
    document.querySelectorAll('.seg button').forEach(function (b) { var on = (b.dataset.v === 'list') === list; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('calSub').textContent = list ? 'November 2026' : 'Due dates for November 2026';
  }
  function showList() { $('vCal').hidden = true; $('vList').hidden = false; }
  $('toCal').addEventListener('click', function () { showCal('month'); });
  $('calBack').addEventListener('click', function (e) { e.preventDefault(); showList(); });
  document.querySelectorAll('.seg button').forEach(function (b) { b.addEventListener('click', function () { showCal(b.dataset.v); }); });

  buildCal(); renderList();
  var h = location.hash.slice(1);
  if (h === 'submitted' || h === 'completed') {
    var key = h === 'submitted' ? 'sub' : 'done';
    document.querySelector('#tkTabs [data-t="' + key + '"]').click();
  } else if (h === 'calendar') showCal('month');
  else if (h === 'calendar-list') showCal('list');
  else if (h === 'day') { showCal('month'); setTimeout(function () { openDay(13); }, 0); }
  else if (h === 'empty') { document.querySelector('#tkTabs [data-t="done"]').click(); document.querySelector('#tkChips [data-c="API Testing"]').click(); }
})();

// Assignment (demo only; the backend will hold the draft, upload the file and set the state)
(function () {
  var root = document.getElementById('as');
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var TXT = 'Locators are the way Selenium finds elements on a page. For the login button I would use the ID because\u2026';
  var S = { phase: 'edit', mode: 'text', text: TXT, link: '', file: null, sentAt: '10:52', wasLate: false }, tm = null, toastT = null;
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function words(t) { var m = t.trim().match(/\S+/g); return m ? m.length : 0; }
  function modal(id) { bootstrap.Modal.getOrCreateInstance($(id)).show(); }
  function hide(id) { var m = bootstrap.Modal.getInstance($(id)); if (m) m.hide(); }
  function toast(msg, icon) {
    var t = $('toast'); t.querySelector('span').textContent = msg; t.querySelector('i').className = 'fa-solid ' + (icon || 'fa-check'); t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 3500);
  }
  var BADGE = { edit: ['warn', 'Due Fri 13 Nov, 17:00'], late: ['bad', 'Overdue'], sent: ['info', 'Submitted'], graded: ['ok', 'Graded 18/20'], resub: ['warn', 'Resubmission open'], closed: ['bad', 'Closed'], notopen: ['plain', 'Upcoming'] };
  function fileRow(f, right) {
    return '<div class="as-file"><span class="sq"><i class="fa-regular fa-file-lines"></i></span><div class="t"><b>' + esc(f.name) + '</b><span>' + f.sub + '</span></div>' + right + '</div>';
  }
  function canSubmit() {
    if (S.mode === 'text') return words(S.text) > 0;
    if (S.mode === 'file') return !!S.file && S.file.st === 'ready';
    return S.link.trim().length > 0;
  }
  function render() {
    var b = BADGE[S.phase], bd = $('asBadge'); bd.className = 'bdg ' + b[0]; bd.textContent = b[1];
    var c = $('asCard'), h = '';
    if (S.phase === 'edit' || S.phase === 'late') {
      var late = S.phase === 'late', btn = late ? 'Submit late' : 'Submit';
      h += '<h2 class="ph">Your submission</h2>';
      h += '<div class="tabs" role="tablist">' + [['text', 'Text'], ['file', 'File'], ['link', 'Link']].map(function (m) { return '<button type="button" role="tab" data-m="' + m[0] + '" class="' + (S.mode === m[0] ? 'on' : '') + '" aria-selected="' + (S.mode === m[0]) + '">' + m[1] + '</button>'; }).join('') + '</div>';
      if (late) h += '<div class="ban warn"><i class="fa-solid fa-triangle-exclamation"></i><span>This assignment is overdue by 1 day. Late work is accepted with a 10% penalty.</span></div>';
      var sub = '<button type="button" class="btn-th sm" data-a="submit"' + (canSubmit() ? '' : ' disabled') + '><i class="fa-regular fa-paper-plane"></i> ' + btn + '</button>';
      var save = '<button type="button" class="linkbtn" data-a="save">Save draft</button>';
      if (S.mode === 'text') {
        h += '<label class="as-lab" for="asTa">Your report</label><textarea class="as-ta" id="asTa" placeholder="Write your report here">' + esc(S.text) + '</textarea>';
        h += '<div class="as-foot"><span class="as-meta" id="asWc"><span id="asWcN">' + words(S.text) + ' words</span>' + (late ? '' : ' \u00b7 draft saved 10:41 <button type="button" data-a="del">Delete draft</button>') + '</span><div class="as-acts">' + (late ? '' : save) + sub + '</div></div>';
      } else if (S.mode === 'file') {
        var f = S.file;
        if (!f || f.st === 'up') h += '<button type="button" class="as-drop" id="asDrop"><i class="fa-solid fa-arrow-up-from-bracket"></i><b>Drag a file here or browse</b>PDF or DOCX, up to 10 MB</button>';
        if (f && f.st === 'err') h += '<div class="ban bad"><i class="fa-solid fa-triangle-exclamation"></i><span>This file is ' + f.mb + ' MB. Files must be under 10 MB, and only PDF or DOCX are accepted.</span></div>';
        if (f && f.st === 'up') h += fileRow(f, '<div class="as-pr"><i style="width:' + f.pct + '%"></i></div>');
        if (f && f.st === 'err') h += fileRow(f, '<span class="bdg bad">Rejected</span>');
        if (f && f.st === 'ready') h += fileRow(f, '<span class="bdg ok">Uploaded</span>');
        if (f && f.st === 'err') h += '<div class="as-foot"><span></span><div class="as-acts"><button type="button" class="btn-th sm" data-a="pick"><i class="fa-solid fa-arrow-up-from-bracket"></i> Choose another file</button></div></div>';
        else if (f && f.st === 'ready') h += '<div class="as-foot"><div class="as-acts" style="margin-left:0"><button type="button" class="btn-th ghost sm xs" data-a="pick"><i class="fa-solid fa-arrow-up-from-bracket"></i> Replace file</button><button type="button" class="btn-th ghost sm xs" data-a="rem"><i class="fa-regular fa-trash-can"></i> Remove</button></div><div class="as-acts">' + (late ? '' : save) + sub + '</div></div>';
        else h += '<div class="as-foot"><span></span><div class="as-acts">' + sub + '</div></div>';
      } else {
        h += '<label class="as-lab" for="asLink">Link to your work</label><div class="as-in" id="asInW"><i class="fa-solid fa-link"></i><input type="url" id="asLink" value="' + esc(S.link) + '" placeholder="https://"></div><p class="as-hint" id="asHint">Make sure the link is viewable by your instructor.</p>';
        h += '<div class="as-foot"><span></span><div class="as-acts">' + sub + '</div></div>';
      }
    } else if (S.phase === 'sent') {
      h += '<h2 class="ph">Your submission</h2><div class="ban ok"><i class="fa-solid fa-check"></i><span>Submitted today at ' + S.sentAt + '. Your instructor will review it.</span></div>';
      var fl = S.file && S.file.st === 'ready' && S.mode === 'file' ? S.file : { name: 'locator-report.pdf', sub: '4.2 MB' };
      if (S.mode === 'text') fl = { name: 'Text report', sub: words(S.text) + ' words' };
      if (S.mode === 'link') fl = { name: S.link, sub: 'Link' };
      h += fileRow(fl, S.mode === 'file' ? '<a class="linkbtn" href="#" data-demo><i class="fa-solid fa-download"></i> Download</a>' : '');
      h += '<div class="as-tl"><div class="as-tr"><span class="dt"><i class="fa-solid fa-check"></i></span><div><b>Submitted</b><span>Today ' + S.sentAt + '</span></div></div><div class="as-tr"><span class="dt w"><i class="fa-regular fa-clock"></i></span><div><b>Awaiting grade</b><span>Typically within 3 days</span></div></div></div>';
      h += '<div class="as-end"><button type="button" class="linkbtn" data-a="resub"><i class="fa-solid fa-rotate"></i> Resubmit</button></div>';
    } else if (S.phase === 'graded') {
      h += '<h2 class="ph">Result</h2><div class="as-res"><div class="as-ring" style="--p:90"><span>18/20</span></div><div><span class="bdg ok">Graded</span><p>Graded by Tunde Adeyemi on 12 Nov. Only you can see this feedback.</p></div></div>';
      h += '<span class="label">Feedback</span><div class="as-fb">Clear reasoning and good examples. Add one sentence on XPath performance next time.</div>';
      h += '<div class="lv-mat" style="border:0;padding:0"><span class="sq"><i class="fa-regular fa-file-lines"></i></span><div class="t"><b>Rubric breakdown</b><span>Accuracy 7/8 · Reasoning 8/8 · Clarity 3/4</span></div></div>';
    } else if (S.phase === 'resub') {
      h += '<h2 class="ph">Resubmit</h2><div class="note-th"><i class="fa-solid fa-circle-info"></i>Your instructor allows one resubmission. Your first grade stays on record.</div>';
      h += fileRow({ name: 'locator-report-v2.pdf', sub: '3.9 MB \u00b7 ready' }, '<span class="bdg ok">Attached</span>');
      h += '<div class="as-foot"><span></span><div class="as-acts"><button type="button" class="btn-th sm" data-a="submit"><i class="fa-regular fa-paper-plane"></i> Submit new version</button></div></div>';
    } else if (S.phase === 'closed') {
      h += '<h2 class="ph">Submissions closed</h2><div class="ban bad"><i class="fa-solid fa-lock"></i><span>The due date passed on Fri 13 Nov and this assignment does not accept late work.</span></div><button type="button" class="btn-th ghost sm block" disabled><i class="fa-solid fa-lock"></i> Submission closed</button>';
    } else {
      h += '<h2 class="ph">Opens Mon 16 Nov</h2><div class="note-th"><i class="fa-regular fa-clock"></i>You can start this assignment from Mon 16 Nov, 09:00.</div><button type="button" class="btn-th ghost sm block" disabled><i class="fa-regular fa-clock"></i> Not open yet</button>';
    }
    c.innerHTML = h; bind();
  }
  function bind() {
    var c = $('asCard');
    c.querySelectorAll('[data-m]').forEach(function (b) { b.addEventListener('click', function () { S.mode = b.dataset.m; render(); }); });
    var ta = $('asTa');
    if (ta) ta.addEventListener('input', function () { S.text = ta.value; $('asWcN').textContent = words(S.text) + ' words'; c.querySelector('[data-a="submit"]').disabled = !canSubmit(); });
    var li = $('asLink');
    if (li) li.addEventListener('input', function () { S.link = li.value; c.querySelector('[data-a="submit"]').disabled = !canSubmit(); $('asInW').classList.remove('bad'); $('asHint').className = 'as-hint'; $('asHint').textContent = 'Make sure the link is viewable by your instructor.'; });
    var dr = $('asDrop');
    if (dr) {
      dr.addEventListener('click', pick);
      dr.addEventListener('dragover', function (e) { e.preventDefault(); dr.classList.add('over'); });
      dr.addEventListener('dragleave', function () { dr.classList.remove('over'); });
      dr.addEventListener('drop', function (e) { e.preventDefault(); dr.classList.remove('over'); if (e.dataTransfer.files[0]) take(e.dataTransfer.files[0]); });
    }
    c.querySelectorAll('[data-a]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.dataset.a;
        if (a === 'pick') pick();
        else if (a === 'save') toast('Draft saved. You can finish later.');
        else if (a === 'del') modal('mDel');
        else if (a === 'rem') { $('mRemN').textContent = S.file.name; modal('mRem'); }
        else if (a === 'resub') { S.phase = 'resub'; render(); }
        else if (a === 'submit') {
          if (S.mode === 'link' && S.phase !== 'resub' && !/^https?:\/\/\S+\.\S+/i.test(S.link.trim())) {
            $('asInW').classList.add('bad'); $('asHint').className = 'as-hint bad'; $('asHint').textContent = 'Enter a full link that starts with https://'; return;
          }
          modal('mConfirm');
        }
      });
    });
    c.querySelectorAll('[data-demo]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });
  }
  function pick() { $('asFile').value = ''; $('asFile').click(); }
  function take(f) {
    clearInterval(tm);
    var ok = /\.(pdf|docx)$/i.test(f.name) && f.size <= 10 * 1048576;
    var mb = Math.round(f.size / 104857.6) / 10;
    var sz = f.size < 102400 ? Math.max(1, Math.round(f.size / 1024)) + ' KB' : mb + ' MB';
    if (!ok) { S.file = { name: f.name, sub: sz, st: 'err', mb: Math.max(mb, 0.1) }; render(); return; }
    S.file = { name: f.name, sub: sz + ' \u00b7 uploading 0%', st: 'up', pct: 0, size: sz }; render();
    tm = setInterval(function () {
      S.file.pct += 20; if (S.file.pct >= 100) { clearInterval(tm); S.file.st = 'ready'; S.file.sub = S.file.size + ' \u00b7 uploaded ' + now(); } else S.file.sub = S.file.size + ' \u00b7 uploading ' + S.file.pct + '%';
      render();
    }, 350);
  }
  function now() { return new Date().toTimeString().slice(0, 5); }
  $('asFile').addEventListener('change', function () { if (this.files[0]) take(this.files[0]); });
  $('mConfYes').addEventListener('click', function () {
    hide('mConfirm'); S.phase = 'sent'; S.sentAt = now(); render(); window.scrollTo(0, 0);
    toast('Submitted. Your instructor can now grade it.');
  });
  $('mDelYes').addEventListener('click', function () { hide('mDel'); S.text = ''; S.mode = 'text'; render(); toast('Draft deleted.', 'fa-trash-can'); });
  $('mRemYes').addEventListener('click', function () { hide('mRem'); S.file = null; render(); });

  var h = location.hash.slice(1);
  var ready = { name: 'locator-report.pdf', sub: '4.2 MB \u00b7 uploaded 10:52', st: 'ready', size: '4.2 MB' };
  if (h === 'draft-saved') { render(); toast('Draft saved. You can finish later.'); }
  else if (h === 'draft-deleted') { S.text = ''; render(); toast('Draft deleted.', 'fa-trash-can'); }
  else if (h === 'delete-draft') { render(); setTimeout(function () { modal('mDel'); }, 0); }
  else if (h === 'file-uploading') { S.mode = 'file'; S.file = { name: 'locator-report.pdf', sub: '4.2 MB \u00b7 uploading 62%', st: 'up', pct: 62 }; render(); }
  else if (h === 'file-error') { S.mode = 'file'; S.file = { name: 'screens.mov', sub: '18 MB', st: 'err', mb: 18 }; render(); }
  else if (h === 'file-ready') { S.mode = 'file'; S.file = ready; render(); }
  else if (h === 'remove') { S.mode = 'file'; S.file = ready; render(); setTimeout(function () { $('mRemN').textContent = 'locator-report.pdf'; modal('mRem'); }, 0); }
  else if (h === 'link') { S.mode = 'link'; S.link = 'https://docs.example.com/locator-report'; render(); }
  else if (h === 'confirm') { render(); setTimeout(function () { modal('mConfirm'); }, 0); }
  else if (h === 'submitted') { S.phase = 'sent'; S.mode = 'file'; S.file = ready; render(); }
  else if (h === 'success') { S.phase = 'sent'; S.mode = 'file'; S.file = ready; render(); toast('Submitted. Your instructor can now grade it.'); }
  else if (h === 'late') { S.phase = 'late'; S.text = 'Locators are the way Selenium finds\u2026'; render(); }
  else if (h === 'graded') { S.phase = 'graded'; render(); }
  else if (h === 'resubmit') { S.phase = 'resub'; render(); }
  else if (h === 'closed') { S.phase = 'closed'; render(); }
  else if (h === 'not-open') { S.phase = 'notopen'; render(); }
  else render();
})();

// Live classes (demo only; the backend will supply the class, the join link and the attendance rules)
(function () {
  var root = document.getElementById('lv');
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var VIEWS = ['vDet', 'vLobby', 'vRoom', 'vNA', 'vSync'], att = 'ask', toastT = null, timers = [];
  function modal(id) { bootstrap.Modal.getOrCreateInstance($(id)).show(); }
  function toast(msg, icon) {
    var t = $('toast'); t.querySelector('span').textContent = msg; t.querySelector('i').className = 'fa-solid ' + (icon || 'fa-check'); t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 3500);
  }
  function view(id) { VIEWS.forEach(function (v) { $(v).hidden = v !== id; }); window.scrollTo(0, 0); timers.forEach(clearInterval); timers = []; }
  var ATT = {
    ask: ['fa-xmark', 'Cannot attend?', 'Ask your instructor to excuse you. You can ask until the class starts.', '<button type="button" class="btn-th ghost sm xs" data-x="send">Request to be excused</button>'],
    sent: ['fa-regular fa-clock', 'Excuse request sent', 'Waiting for Tunde Adeyemi to reply.', '<button type="button" class="btn-th ghost sm xs" data-x="cancel">Cancel request</button>'],
    closed: ['fa-solid fa-lock', 'Requests are closed', 'You can only ask to be excused before the class starts.', ''],
    ok: ['fa-solid fa-check', 'You are excused', 'Tunde Adeyemi approved your request. This session does not count against your attendance.', ''],
    no: ['fa-solid fa-circle-info', 'Request not approved', 'Tunde Adeyemi asked you to join if you can. This session counts as normal.', '']
  };
  function setAtt(k) {
    att = k; var a = ATT[k], ic = a[0].indexOf('fa-') === 0 && a[0].indexOf(' ') > -1 ? a[0] : 'fa-solid ' + a[0];
    $('dAtt').innerHTML = '<h2 class="ph">Attendance</h2><div class="lv-att"><span class="sq"><i class="' + ic + '"></i></span><div class="t"><b>' + a[1] + '</b><span>' + a[2] + '</span></div>' + (k === 'sent' ? a[3] : '') + '</div>' + (k === 'ask' ? '<div style="margin-top:12px">' + a[3] + '</div>' : '') + '<p class="lv-fn">Shown only when your organization has attendance on.</p>';
    var b = $('dAtt').querySelector('[data-x]');
    if (b) b.addEventListener('click', function () { if (b.dataset.x === 'send') { setAtt('sent'); toast('Excuse request sent.'); } else { setAtt('ask'); toast('Request cancelled.', 'fa-xmark'); } });
  }
  function hero(st, cls) { var e = $('dSt'); e.className = 'lv-st' + (cls ? ' ' + cls : ''); e.innerHTML = st; }
  function details() { view('vDet'); }
  function lobby() {
    view('vLobby'); var s = 4 * 60 + 12;
    function t() { var m = Math.floor(s / 60), r = s % 60; $('lbSt').textContent = 'Starts in ' + (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }
    t(); timers.push(setInterval(function () { if (s > 0) { s--; t(); } }, 1000));
  }
  function room() {
    view('vRoom'); var s = 38 * 60 + 12;
    function t() { var m = Math.floor(s / 60), r = s % 60; $('rmT').textContent = (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }
    t(); timers.push(setInterval(function () { s++; t(); }, 1000));
  }
  function sync() { view('vSync'); }
  $('dJoin').addEventListener('click', lobby);
  $('dCal').addEventListener('click', sync);
  $('syBack').addEventListener('click', function (e) { e.preventDefault(); details(); });
  $('lbJoin').addEventListener('click', room);
  $('rmLeave').addEventListener('click', details);
  function toggle(sw, txt, icBtn, on, off, iOn, iOff) {
    function upd() { var v = $(sw).checked; $(txt).textContent = v ? on : off; var b = $(icBtn); b.classList.toggle('on', v); b.querySelector('i').className = 'fa-solid ' + (v ? iOn : iOff); }
    $(sw).addEventListener('change', upd); $(icBtn).addEventListener('click', function () { $(sw).checked = !$(sw).checked; upd(); });
  }
  toggle('lbMic', 'lbMicT', 'lbMicB', 'On when you join', 'Muted when you join', 'fa-microphone', 'fa-microphone-slash');
  toggle('lbCam', 'lbCamT', 'lbCamB', 'On when you join', 'Off when you join', 'fa-video', 'fa-video-slash');
  [['rmMic', 'fa-microphone', 'fa-microphone-slash'], ['rmCam', 'fa-video', 'fa-video-slash']].forEach(function (x) {
    $(x[0]).addEventListener('click', function () { var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', on); this.classList.toggle('on', on); this.querySelector('i').className = 'fa-solid ' + (on ? x[1] : x[2]); });
  });
  $('rmHand').addEventListener('click', function () { var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', on); this.classList.toggle('on', on); if (on) toast('Hand raised.', 'fa-hand'); });
  $('rmShare').addEventListener('click', function () { toast('Screen sharing is handled in Zoom.', 'fa-circle-info'); });
  $('mEndClose').addEventListener('click', details);
  root.querySelectorAll('[data-demo]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });
  document.querySelectorAll('[data-cal]').forEach(function (b) {
    b.addEventListener('click', function () {
      var row = b.closest('.lv-cr'), s = row.querySelector('[data-s]'), on = b.textContent.trim() === 'Connect';
      s.textContent = on ? 'Connected' : 'Not connected'; s.className = on ? 'ok' : ''; b.textContent = on ? 'Disconnect' : 'Connect';
      toast(on ? 'Calendar connected. Sessions now appear in your calendar.' : 'Calendar disconnected.', on ? 'fa-check' : 'fa-xmark');
    });
  });

  setAtt('ask');
  var h = location.hash.slice(1);
  if (h === 'excuse-sent') setAtt('sent');
  else if (h === 'started') { setAtt('closed'); hero('Started 12 minutes ago'); }
  else if (h === 'excused') { setAtt('ok'); hero('<i class="fa-solid fa-circle" style="font-size:6px;vertical-align:middle"></i> Excused', 'ok'); }
  else if (h === 'declined') setAtt('no');
  else if (h === 'lobby') lobby();
  else if (h === 'room') room();
  else if (h === 'ended') { lobby(); setTimeout(function () { modal('mEnd'); }, 0); }
  else if (h === 'unavailable') view('vNA');
  else if (h === 'calendar') sync();
  else if (h === 'calendar-connected') { sync(); var b = document.querySelector('[data-cal="Google Calendar"]'); b.click(); }
})();

// Certificates (demo only; the backend will issue, store and serve the certificate PDF)
(function () {
  var root = document.getElementById('ce');
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var S = { name: 'Amaka Obi', issued: false }, toastT = null;
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function cert(course) {
    return '<div class="ct"><div class="ct-in"><div class="ct-logo"><img src="../assets/img/TestHive_iconmark.png" alt="">TestHive Academy</div><div class="ct-mid"><p class="ct-s">This certifies that</p><div class="ct-n">' + esc(S.name) + '</div><p class="ct-s">has successfully completed</p><div class="ct-c">' + esc(course) + '</div><p class="ct-s">Issued 20 October 2026' + (S.issued ? ' · ID TH-2026-000418' : '') + '</p></div><div class="ct-sg"><span>Program director</span><span>Instructor: Tunde Adeyemi</span></div></div></div>';
  }
  function paint() { root.querySelectorAll('[data-cert]').forEach(function (e) { e.innerHTML = cert(e.dataset.cert); }); }
  function modal(id) { bootstrap.Modal.getOrCreateInstance($(id)).show(); }
  function hide(id) { var m = bootstrap.Modal.getInstance($(id)); if (m) m.hide(); }
  function toast(msg, icon) {
    var t = $('toast'); t.querySelector('span').textContent = msg; t.querySelector('i').className = 'fa-solid ' + (icon || 'fa-check'); t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 3500);
  }
  var VIEWS = ['vList', 'vEmpty', 'vDet', 'vNot', 'vName'];
  function view(id) { VIEWS.forEach(function (v) { $(v).hidden = v !== id; }); window.scrollTo(0, 0); }
  function detail(issued) {
    S.issued = issued; paint(); view('vDet');
    $('sRec').hidden = issued; $('sNote').hidden = issued; $('sShare').hidden = !issued;
    $('dSub').textContent = issued ? 'Issued 20 Oct 2026 · ID TH-2026-000418' : 'Issued 20 Oct 2026 · Certificate ID TH-2026-000418';
    $('prn').hidden = issued; $('shr').hidden = issued;
  }
  // download with a short "preparing" step (demo: no real file is created)
  var gt = null;
  function download() {
    clearInterval(gt); var w = 10; $('genBar').style.width = w + '%'; modal('mGen');
    gt = setInterval(function () {
      w += 18; $('genBar').style.width = Math.min(w, 100) + '%';
      if (w >= 100) { clearInterval(gt); setTimeout(function () { hide('mGen'); toast('Certificate downloaded', 'fa-download'); }, 250); }
    }, 350);
  }
  root.querySelectorAll('[data-dl]').forEach(function (b) { b.addEventListener('click', download); });
  root.querySelectorAll('[data-go]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault(); var g = b.dataset.go;
      if (g === 'list') view('vList'); else if (g === 'view') detail(false); else if (g === 'not-eligible') view('vNot');
    });
  });
  $('prn').addEventListener('click', function () { window.print(); });
  $('shr').addEventListener('click', function () { modal('mShare'); });
  $('failRetry').addEventListener('click', function () { hide('mFail'); setTimeout(download, 350); });
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      try { navigator.clipboard.writeText('https://testhive.app/verify/TH-2026-000418'); } catch (e) {}
      toast('Link copied', 'fa-copy');
    });
  });
  $('corr').addEventListener('click', function () { toast('Request sent to your admin.', 'fa-paper-plane'); });
  $('nmIn').addEventListener('input', function () { this.classList.remove('bad'); $('nmErr').hidden = true; });
  $('issue').addEventListener('click', function () {
    var v = $('nmIn').value.trim();
    if (!v) { $('nmIn').classList.add('bad'); $('nmErr').hidden = false; $('nmIn').focus(); return; }
    S.name = v; detail(true); toast('Certificate issued', 'fa-check');
  });

  window.addEventListener('hashchange', function () { location.reload(); });
  paint();
  var h = location.hash.slice(1);
  if (h === 'empty') view('vEmpty');
  else if (h === 'view') detail(false);
  else if (h === 'issued') { detail(true); toast('Certificate issued', 'fa-check'); }
  else if (h === 'not-eligible') view('vNot');
  else if (h === 'confirm-name') view('vName');
  else if (h === 'name-error') { view('vName'); $('nmIn').value = ''; $('nmIn').classList.add('bad'); $('nmErr').hidden = false; }
  else if (h === 'generating') { detail(false); $('genBar').style.width = '40%'; modal('mGen'); }
  else if (h === 'download-failed') { detail(false); setTimeout(function () { modal('mFail'); }, 0); }
  else if (h === 'downloaded') { detail(false); toast('Certificate downloaded', 'fa-download'); }
  else if (h === 'share') { detail(false); setTimeout(function () { modal('mShare'); }, 0); }
  else view('vList');
})();

// Course "awaiting approval" and Explore "first visit" (demo review states, reached by link hash)
(function () {
  var page = document.getElementById('coursePage'), w = document.getElementById('viewWait');
  if (page && w) {
    var sync = function () {
      if (location.hash !== '#awaiting') { w.hidden = true; return; }
      [].slice.call(page.children).forEach(function (v) { if (v.id && v.id.indexOf('view') === 0) v.hidden = v !== w; });
    };
    sync(); window.addEventListener('hashchange', function () { setTimeout(sync, 0); });
  }
  var ex = document.getElementById('exPage'), banner = document.getElementById('exFirst');
  if (ex && banner && location.hash === '#first-visit') {
    banner.hidden = false;
    var hide = document.getElementById('exHide'); hide.checked = true; hide.dispatchEvent(new Event('change', { bubbles: true }));
    document.querySelector('#exPage .hide-done').hidden = true;
    document.getElementById('exSub').textContent = 'Find a course that fits your goals.';
  }
})();

// Help and support accordion, and the sign-out confirmation (demo only; the backend will end the session)
(function () {
  var hp = document.getElementById('hp');
  if (hp) hp.querySelectorAll('.hp-q > button').forEach(function (b) {
    b.addEventListener('click', function () {
      var q = b.parentNode, open = !q.classList.contains('open');
      hp.querySelectorAll('.hp-q').forEach(function (x) {
        var on = x === q && open; x.classList.toggle('open', on);
        x.querySelector('button').setAttribute('aria-expanded', on); x.querySelector('p').hidden = !on;
        x.querySelector('i').className = 'fa-solid fa-chevron-' + (on ? 'down' : 'right');
      });
    });
  });
  var out = document.querySelector('#userMenu .um-f a');
  if (!out || !window.bootstrap) return;
  var m = document.getElementById('mSignOut');
  if (!m) {
    m = document.createElement('div');
    m.className = 'modal fade'; m.id = 'mSignOut'; m.tabIndex = -1; m.setAttribute('aria-labelledby', 'mSignOutT'); m.setAttribute('aria-hidden', 'true');
    m.innerHTML = '<div class="modal-dialog modal-dialog-centered"><div class="modal-content"><div class="modal-header pb-0"><h2 class="modal-title" id="mSignOutT">Sign out?</h2></div><div class="modal-body"><p class="m-0">You will need to sign in again. Your drafts and progress are saved.</p></div><div class="modal-footer pt-0"><button type="button" class="btn-th ghost sm" data-bs-dismiss="modal" style="border:0">Cancel</button><a class="btn-th sm dark" id="mSignOutYes" href="' + out.getAttribute('href') + '"><i class="fa-solid fa-arrow-right-from-bracket"></i> Sign out</a></div></div></div>';
    document.body.appendChild(m);
  }
  out.addEventListener('click', function (e) {
    e.preventDefault(); e.stopImmediatePropagation();
    var um = document.getElementById('userMenu'); if (um) um.hidden = true;
    bootstrap.Modal.getOrCreateInstance(m).show();
  }, true);
  if (location.hash === '#sign-out') setTimeout(function () { bootstrap.Modal.getOrCreateInstance(m).show(); }, 0);
})();

// Phone bottom tab bar (Home, Courses, Tasks, Explore), built from the top-bar links so there is one source of truth
(function () {
  var nl = document.querySelector('.topnav .nav-links');
  if (!nl || document.querySelector('.tabbar')) return;
  var names = ['Home', 'Courses', 'Tasks', 'Explore'];
  var links = nl.querySelectorAll('.nav-link');
  var anyActive = !!nl.querySelector('.nav-link.active') || /certificates|profile/.test(location.pathname); // those pages show no highlighted tab in the frames
  var bar = document.createElement('nav');
  bar.className = 'tabbar'; bar.setAttribute('aria-label', 'Main');
  links.forEach(function (a, i) {
    var t = document.createElement('a');
    t.href = a.getAttribute('href');
    t.innerHTML = a.querySelector('i').outerHTML + '<span>' + (names[i] || a.textContent.trim()) + '</span>';
    if (anyActive ? a.classList.contains('active') : i === 0) { t.className = 'on'; t.setAttribute('aria-current', 'page'); }
    bar.appendChild(t);
  });
  document.body.appendChild(bar);
  document.body.classList.add('has-tabbar');
})();
