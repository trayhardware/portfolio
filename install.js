/* Install-app button.
   Chrome / Edge (Android + desktop): beforeinstallprompt -> native install dialog.
   iPhone / iPad (Safari): shows the Add to Home Screen steps.
   Anything without install support: the button stays hidden. */
(function () {
  'use strict';

  var btn = document.getElementById('install-app');

  if (!btn) {
    var nav = document.querySelector('header nav');
    if (!nav) return;
    btn = document.createElement('button');
    btn.className = 'nav-install';
    btn.id = 'install-app';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'ثبّت الموقع كتطبيق');
    btn.title = 'ثبّت الموقع كتطبيق';
    btn.hidden = true;
    btn.innerHTML =
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/></svg>';
    if (nav.lastElementChild) nav.insertBefore(btn, nav.lastElementChild);
    else nav.appendChild(btn);
  }

  var standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  if (standalone) {
    btn.hidden = true;
    return;
  }

  var ua = navigator.userAgent || '';
  var isIOS =
    /iphone|ipad|ipod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  var deferred = null;

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    btn.hidden = false;
  });

  window.addEventListener('appinstalled', function () {
    deferred = null;
    btn.hidden = true;
  });

  if (isIOS) btn.hidden = false;

  btn.addEventListener('click', function () {
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function (choice) {
        deferred = null;
        if (choice && choice.outcome === 'accepted') btn.hidden = true;
      });
      return;
    }
    if (isIOS) showIOSSteps();
  });

  function showIOSSteps() {
    if (document.getElementById('ios-install-sheet')) return;

    var wrap = document.createElement('div');
    wrap.id = 'ios-install-sheet';
    wrap.setAttribute('dir', 'rtl');
    wrap.style.cssText =
      'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.55);' +
      'display:flex;align-items:flex-end;justify-content:center;padding:16px;';

    var card = document.createElement('div');
    card.style.cssText =
      'background:#fff;color:#111;border-radius:16px;padding:20px;max-width:420px;' +
      'width:100%;line-height:1.9;box-shadow:0 10px 40px rgba(0,0,0,.25);';

    card.innerHTML =
      '<div style="font-weight:700;font-size:18px;margin-bottom:12px">ثبّت الموقع على شاشتك</div>' +
      '<div>1 — اضغط زرار <b>مشاركة</b> في Safari (المربع اللي فيه سهم لفوق).</div>' +
      '<div>2 — اختار <b>إضافة إلى الشاشة الرئيسية</b>.</div>' +
      '<div>3 — اضغط <b>إضافة</b>، وهتلاقي أيقونة الموقع على الشاشة.</div>' +
      '<button type="button" id="ios-install-close" style="margin-top:16px;width:100%;' +
      'padding:12px;border:0;border-radius:10px;background:#111;color:#fff;font-size:16px">تم</button>';

    wrap.appendChild(card);
    document.body.appendChild(wrap);

    function close() {
      wrap.remove();
    }

    document.getElementById('ios-install-close').addEventListener('click', close);
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap) close();
    });
  }
})();
