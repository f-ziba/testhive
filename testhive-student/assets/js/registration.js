// Registration states: weak-password page and "Creating your account" page
(function () {
  var q = new URLSearchParams(location.search);

  // "Creating your account": show the email that was typed and carry it to the next page
  var busy = document.getElementById('submittingForm');
  if (busy) {
    var e = q.get('email');
    if (e) {
      document.getElementById('email').value = e;
      busy.dataset.redirect = 'check-inbox.html?email=' + encodeURIComponent(e);
    }
    var n = q.get('name'); if (n) document.getElementById('name').value = n;
    return;
  }

  // Weak password page: live rule checks
  var form = document.getElementById('registerForm');
  if (!form) return;
  var pw = document.getElementById('password'), nm = document.getElementById('name'), em = document.getElementById('email');
  var terms = document.getElementById('terms');
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (q.get('email')) {                       // came from the register form
    em.value = q.get('email');
    if (q.get('name')) nm.value = q.get('name');
    pw.value = '';
  }
  function check() {
    var r = TH.passwordRules(pw.value, nm.value, em.value), ok = true;
    Object.keys(r).forEach(function (k) {
      form.querySelector('[data-rule=' + k + ']').classList.toggle('ok', r[k]);
      if (!r[k]) ok = false;
    });
    pw.classList.toggle('is-invalid', !ok);
    return ok;
  }
  [pw, nm, em].forEach(function (el) { el.addEventListener('input', check); });
  check();
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var good = true;
    if (!nm.value.trim()) { nm.classList.add('is-invalid'); good = false; }
    if (!emailRe.test(em.value.trim())) { em.classList.add('is-invalid'); good = false; }
    if (!terms.checked) { terms.classList.add('is-invalid'); good = false; }
    if (!check()) good = false;
    if (!good) { var f = form.querySelector('.is-invalid'); if (f) f.focus(); return; }
    location.href = 'register-submitting.html?name=' + encodeURIComponent(nm.value.trim()) + '&email=' + encodeURIComponent(em.value.trim());
  });
  [nm, em].forEach(function (el) { el.addEventListener('input', function () { el.classList.remove('is-invalid'); }); });
  terms.addEventListener('change', function () { terms.classList.remove('is-invalid'); });
})();
