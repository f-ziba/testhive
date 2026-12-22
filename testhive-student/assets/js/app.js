// Shared password rules (registration and reset pages)
window.TH = window.TH || {};
TH.passwordRules = function (v, name, email, min) {
  v = v || '';
  var low = v.toLowerCase(), bits = [];
  (name || '').toLowerCase().split(/\s+/).forEach(function (w) { if (w.length >= 3) bits.push(w); });
  email = (email || '').toLowerCase();
  if (email) { bits.push(email); var local = email.split('@')[0]; if (local.length >= 3) bits.push(local); }
  var personal = v !== '' && !bits.some(function (b) { return low.indexOf(b) !== -1; });
  return { len: v.length >= (min || 8), num: /\d/.test(v), sym: /[^A-Za-z0-9]/.test(v), personal: personal };
};
TH.passwordOk = function (v, name, email) {
  var r = TH.passwordRules(v, name, email);
  return r.len && r.num && r.sym && r.personal;
};
(function () {
  // show / hide password
  document.querySelectorAll('[data-pass]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var input = document.getElementById(btn.dataset.pass);
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.querySelector('i').className = 'fa-solid ' + (show ? 'fa-eye-slash' : 'fa-eye');
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  // simple form validation, then go to the next page
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  document.querySelectorAll('form[data-form]').forEach(function (form) {
    form.querySelectorAll('input,select').forEach(function (el) {
      el.addEventListener('input', function () { el.classList.remove('is-invalid'); });
      el.addEventListener('change', function () { el.classList.remove('is-invalid'); });
    });
    // password rules: the checklist is always visible and ticks live while the person types
    var rulesEl = form.querySelector('.rules'), rpw = form.querySelector('#password');
    var rfb = rpw && rpw.parentNode.querySelector('.invalid-feedback'), rfb0 = rfb && rfb.textContent;
    function rulesNow(show) {
      if (!rulesEl || !rpw) return true;
      var n = form.querySelector('#name'), m = form.querySelector('[type=email]');
      var r = TH.passwordRules(rpw.value, n && n.value, m && m.value, +form.dataset.minlen || 0), all = true;
      Object.keys(r).forEach(function (k) {
        var li = rulesEl.querySelector('[data-rule=' + k + ']');
        if (li) { li.classList.toggle('ok', r[k]); if (!r[k]) all = false; }
      });
      if (show && rpw.value !== '') {
        rpw.classList.toggle('is-invalid', !all);
        if (rfb) rfb.textContent = 'This password is too weak. Meet all the rules below.';
      }
      return all;
    }
    // review shortcut: register.html#weak shows the "too weak" state with the form filled in
    if (rulesEl && rpw && location.hash === '#filled') { rpw.value = 'Brand#New2026x'; rulesNow(true); }
    if (rulesEl && rpw && location.hash === '#weak') {
      var wn = form.querySelector('#name'), we = form.querySelector('[type=email]'), wt = form.querySelector('#terms');
      if (wn && !wn.value) wn.value = 'Amaka Obi';
      if (we && !we.value) we.value = 'amaka.obi@example.com';
      if (wt) wt.checked = true;
      rpw.classList.add('is-invalid');
      if (rfb) rfb.textContent = 'This password is too weak. Meet all the rules below.';
    }
    if (rulesEl && rpw) {
      ['password', 'name', 'email'].forEach(function (id) {
        var el = form.querySelector('#' + id);
        if (el) el.addEventListener('input', function () { rulesNow(true); });
      });
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (el) {
        var bad = el.type === 'checkbox' ? !el.checked : !el.value.trim();
        if (!bad && el.type === 'email') bad = !emailRe.test(el.value.trim());
        if (!bad && el.minLength > 0) bad = el.value.length < el.minLength;
        el.classList.toggle('is-invalid', bad);
        if (bad) ok = false;
      });
      if (ok && rulesEl && !rulesNow(true)) { rpw.focus(); return; }
      if (rfb && rpw.value === '') rfb.textContent = rfb0;
      if (!ok) { var first = form.querySelector('.is-invalid'); if (first) first.focus(); return; }
      var pwEl = form.querySelector('#password'), nmEl = form.querySelector('#name'), mail = form.querySelector('[type=email]');
      if (form.dataset.weak && pwEl && !TH.passwordOk(pwEl.value, nmEl && nmEl.value, mail && mail.value)) {
        location.href = form.dataset.weak + '?name=' + encodeURIComponent(nmEl ? nmEl.value.trim() : '') + '&email=' + encodeURIComponent(mail ? mail.value.trim() : ''); // demo: the backend decides this later
        return;
      }
      var next = form.dataset.next;
      if (form.dataset.routes && mail) form.dataset.routes.split(',').forEach(function (r) { var kv = r.split('='); if (mail.value.trim().toLowerCase() === kv[0]) next = kv[1] + (kv[1].indexOf('sign-in-code') === 0 ? '?email=' + encodeURIComponent(mail.value.trim()) : ''); }); // demo only: the backend decides this later
      if (form.dataset.unverified && mail && mail.value.trim().toLowerCase() === form.dataset.unverified) next = 'email-not-verified.html'; // demo only: the backend decides this later
      if (next) location.href = next + (form.dataset.keepEmail && mail ? '?email=' + encodeURIComponent(mail.value.trim()) : '');
      else { var t = document.getElementById('demoTip'); if (t) t.classList.add('show'); }
    });
  });

  // terms modal: "I agree" ticks the box
  var agree = document.getElementById('agreeBtn');
  if (agree) agree.addEventListener('click', function () {
    var box = document.getElementById('terms'); box.checked = true; box.classList.remove('is-invalid');
  });

  // check-inbox page: show the address and handle "Resend link"
  var to = document.getElementById('mailTo'), q = new URLSearchParams(location.search).get('email');
  if (to && q) to.textContent = q;
  var resend = document.getElementById('resend');
  if (resend) resend.addEventListener('click', function () {
    var n = 30, label = resend.textContent;
    document.getElementById('sentTip').classList.add('show');
    resend.disabled = true;
    var t = setInterval(function () {
      n--; resend.textContent = 'Resend link in ' + n + 's';
      if (n <= 0) { clearInterval(t); resend.disabled = false; resend.textContent = label; }
    }, 1000);
    resend.textContent = 'Resend link in ' + n + 's';
  });

  // auto redirect (routing screen) and "Check again"
  document.querySelectorAll('[data-redirect]').forEach(function (el) {
    setTimeout(function () { location.href = el.dataset.redirect; }, +el.dataset.delay || 3000);
  });
  document.querySelectorAll('[data-reload]').forEach(function (b) { b.addEventListener('click', function () { location.reload(); }); });
})();

// Auth pages: plain layout (no image panel), views switched by #hash, toast buttons, temporary-password form
(function () {
  var q = new URLSearchParams(location.search);
  try {
    if (q.get('layout') === 'plain') sessionStorage.setItem('th_plain', '1');       // demo switch: the organization setting decides this later
    if (q.get('layout') === 'image') sessionStorage.removeItem('th_plain');
    if (sessionStorage.getItem('th_plain')) {
      var hb = document.querySelector('.auth .hero .brand'), pane = document.querySelector('.auth .pane');
      if (hb && pane) {
        document.body.classList.add('plain');
        var pb = hb.cloneNode(true); pb.className = 'brand plain-brand'; pane.insertBefore(pb, pane.firstChild);
      }
    }
  } catch (e) {}

  document.querySelectorAll('[data-views]').forEach(function (box) {
    var def = box.getAttribute('data-views');
    function go() {
      var h = location.hash.slice(1), views = box.querySelectorAll('[data-view]'), hit = false;
      function is(v, n) { return !!n && (v.getAttribute('data-view') === n || (v.getAttribute('data-alias') || '').split(' ').indexOf(n) > -1); }
      views.forEach(function (v) { if (is(v, h)) hit = true; });
      views.forEach(function (v) { v.hidden = !is(v, hit ? h : def); v.style.display = v.hidden ? 'none' : ''; }); // inline too, so a view stays hidden even if an older style.css is in use
    }
    window.addEventListener('hashchange', go); go();
  });

  var toastTimer;
  function toast(text) {
    var t = document.getElementById('thToast');
    if (!t) { t = document.createElement('div'); t.id = 'thToast'; t.className = 'toast-th'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = text; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 3500);
  }
  TH.toast = toast;
  document.querySelectorAll('[data-toast]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault(); toast(el.getAttribute('data-toast'));
      if (el.hasAttribute('data-once')) { el.disabled = true; el.innerHTML = '<i class="fa-solid fa-check"></i> ' + el.getAttribute('data-once'); }
    });
  });

  // Change your temporary password
  var tf = document.getElementById('tempForm');
  if (tf) {
    var tp = tf.querySelector('#temp'), np = tf.querySelector('#password'), cp = tf.querySelector('#confirm'), go = tf.querySelector('button[type=submit]');
    var nfb = np.parentNode.querySelector('.invalid-feedback'), cfb = cp.parentNode.querySelector('.invalid-feedback');
    function chk() {
      var v = np.value, r = TH.passwordRules(v, '', '');
      var set = { len: r.len, num: r.num, sym: r.sym, diff: v !== '' && v !== tp.value };
      var all = true;
      Object.keys(set).forEach(function (k) { tf.querySelector('[data-rule=' + k + ']').classList.toggle('ok', set[k]); if (!set[k]) all = false; });
      np.classList.toggle('is-invalid', v !== '' && !all);
      if (nfb) nfb.textContent = set.diff ? 'This password is too weak. Meet all the rules below.' : 'Choose a password that is different from the temporary one.';
      var same = cp.value === v;
      cp.classList.toggle('is-invalid', cp.value !== '' && !same);
      if (cfb) cfb.textContent = 'Passwords do not match.';
      var ok = tp.value !== '' && all && cp.value !== '' && same;
      go.disabled = !ok; return ok;
    }
    [tp, np, cp].forEach(function (el) { el.addEventListener('input', chk); });
    if (location.hash === '#filled') { tp.value = 'Temp#Pass2026'; np.value = 'Brand#New2026x'; cp.value = 'Brand#New2026x'; }
    chk();
    tf.addEventListener('submit', function (e) { e.preventDefault(); if (chk()) location.href = 'redirecting.html'; });
  }
})();

// Sign in with a code: method choice and the six-digit code entry (demo rules; the backend checks the real code)
(function () {
  var mail = new URLSearchParams(location.search).get('email');
  if (mail) document.querySelectorAll('.mailTo').forEach(function (m) { m.textContent = mail; });
  var mf = document.getElementById('methodForm');
  if (mf) {
    mf.addEventListener('change', function () {
      mf.querySelectorAll('.opt').forEach(function (o) { o.classList.toggle('on', o.querySelector('input').checked); });
    });
    mf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (mf.querySelector('input:checked').value === 'password') location.href = 'login.html';
      else { location.hash = 'code'; var f = document.querySelector('#otp input'); if (f) f.focus(); }
    });
  }
  var box = document.getElementById('otp');
  if (!box) return;
  var ins = Array.prototype.slice.call(box.querySelectorAll('input')), msg = document.getElementById('codeMsg'), go = document.getElementById('codeGo');
  var resend = document.getElementById('resend'), row = document.getElementById('resendRow'), note = document.getElementById('waitNote'), sec = document.getElementById('waitSec');
  var tries = 3, expired = false, timer;
  function val() { return ins.map(function (i) { return i.value; }).join(''); }
  function fill(c) { ins.forEach(function (i, k) { i.value = c[k] || ''; }); }
  function mark(kind, text) {
    ins.forEach(function (i) { i.classList.toggle('bad', !!kind); });
    msg.hidden = !kind; if (!kind) return;
    msg.className = 'alert-th mt-3' + (kind === 'warn' ? ' warn' : '');
    msg.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i><span></span>'; msg.lastChild.textContent = text;
  }
  function label() { go.querySelector('span').textContent = expired ? 'Request a new code' : 'Sign in'; }
  function startWait(n) {
    clearInterval(timer); row.hidden = true; note.hidden = false; sec.textContent = n;
    timer = setInterval(function () {
      n--; sec.textContent = n;
      if (n <= 0) { clearInterval(timer); note.hidden = true; row.hidden = false; }
    }, 1000);
  }
  function sendNew() {
    if (!note.hidden) return;
    expired = false; label(); mark(null); fill(''); ins[0].focus(); TH.toast('A new code was sent.'); startWait(45);
  }
  ins.forEach(function (el, i) {
    el.addEventListener('input', function () {
      el.value = el.value.replace(/\D/g, '').slice(-1); mark(null);
      if (el.value && ins[i + 1]) ins[i + 1].focus();
    });
    el.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !el.value && ins[i - 1]) ins[i - 1].focus(); });
    el.addEventListener('paste', function (e) {
      var d = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
      if (!d) return; e.preventDefault(); fill(d); mark(null); ins[Math.min(d.length, 5)].focus();
    });
  });
  go.addEventListener('click', function () {
    if (expired) { sendNew(); return; }
    var c = val();
    if (c.length < 6) { mark('bad', 'Enter the 6-digit code.'); return; }
    if (c === '482916') { location.href = 'redirecting.html'; return; }                     // demo: the right code
    if (c === '000000') { expired = true; label(); mark('warn', 'This code has expired. Request a new one.'); return; } // demo: an expired code
    tries--;
    if (tries <= 0) { tries = 3; location.hash = 'locked'; return; }
    mark('bad', 'That code is not correct. ' + tries + (tries === 1 ? ' attempt' : ' attempts') + ' left.');
  });
  resend.addEventListener('click', function (e) { e.preventDefault(); sendNew(); });
  // review shortcuts: sign-in-code.html#invalid, #expired, #wait
  if (location.hash === '#invalid') { fill('482915'); tries = 2; mark('bad', 'That code is not correct. 2 attempts left.'); }
  if (location.hash === '#expired') { fill('482916'); expired = true; label(); mark('warn', 'This code has expired. Request a new one.'); }
  if (location.hash === '#wait') { fill('482916'); startWait(45); }
  window.addEventListener('hashchange', function () {
    if (['#invalid', '#expired', '#wait'].indexOf(location.hash) > -1) location.reload();
    else if (location.hash === '#code') ins[0].focus();
  });
})();
