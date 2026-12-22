// Set-new-password page: live rule checks, strength bar, confirm match
(function () {
  var form = document.getElementById('resetForm');
  if (!form) return;
  var pw = document.getElementById('password'), cf = document.getElementById('confirm');
  var bar = form.querySelector('.strength'), msg = document.getElementById('matchMsg');
  var fb = pw.parentNode.querySelector('.invalid-feedback'), btn = form.querySelector('button[type=submit]');
  // demo only: earlier passwords. The backend checks the real password history and replaces this list.
  var USED = ['testhive#2025', 'welcome#12345'];
  var tests = {
    len: function (v) { return v.length >= 8; },
    num: function (v) { return /\d/.test(v); },
    sym: function (v) { return /[^A-Za-z0-9]/.test(v); },
    fresh: function (v) { return v !== '' && USED.indexOf(v.toLowerCase()) === -1; }
  };
  function check() {
    var v = pw.value, met = 0, shape = 0;
    Object.keys(tests).forEach(function (k) {
      var ok = tests[k](v), li = form.querySelector('[data-rule=' + k + ']');
      li.classList.toggle('ok', ok);
      if (ok) { met++; if (k !== 'fresh') shape++; }
    });
    bar.dataset.level = met;
    var reused = v !== '' && !tests.fresh(v);
    var bad = v !== '' && (shape < 3 || reused);
    pw.classList.toggle('is-invalid', bad);
    if (fb) fb.textContent = reused && shape === 3 ? 'You have used this password before. Choose a new one.' : 'This password is too weak.';
    var same = cf.value === v;
    if (cf.value) {
      msg.textContent = same ? 'Passwords match' : 'Passwords do not match';
      msg.className = 'match ' + (same ? 'ok' : 'bad');
      cf.classList.toggle('is-invalid', !same);
    } else { msg.textContent = ''; msg.className = 'match'; }
    var valid = met === 4 && same;
    btn.disabled = !valid;
    return valid;
  }
  pw.addEventListener('input', check);
  cf.addEventListener('input', check);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (check()) location.href = 'password-updated.html';
  });
  // review shortcuts: set-new-password.html#weak and #mismatch
  if (location.hash === '#weak') pw.value = 'pass1234';
  if (location.hash === '#mismatch') { pw.value = 'Brand#New2026x'; cf.value = 'Brand#New20'; }
  check();
})();
