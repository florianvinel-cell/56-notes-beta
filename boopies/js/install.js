/* On a phone, in the browser, when the app is not installed: ask to install it.
   Browsers only open their own install dialog after a tap, and Chrome only allows it once the page
   has been used for about 30 s: until then, the panel shows the two gestures to do by hand. */
(function () {
  'use strict';
  var B = window.B, ua = navigator.userAgent, deferred = null, closePanel = null, showing = '';
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var phone = ios || /Android/.test(ua);
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  /* opened as an app: remember it, the browser on the same phone will not ask again */
  if (standalone) B.store.set('installed', true);

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    B.store.set('installed', false); /* the browser says it is not installed (any more) */
    if (showing === 'steps') steps(); else ask();
  });
  window.addEventListener('appinstalled', function () {
    deferred = null; B.store.set('installed', true); close();
  });

  function close() { if (closePanel) closePanel(); closePanel = null; showing = ''; }
  function picture() {
    var box = document.createElement('div'), i = document.createElement('img');
    box.className = 'app-icon'; i.src = 'icones/icone-192.png'; i.alt = ''; i.width = i.height = 88; box.appendChild(i); return box;
  }
  function native() {
    var e = deferred; deferred = null; close();
    if (!e) return steps();
    e.prompt();
  }
  function lines() {
    if (ios) return ['Touche le bouton Partager (un carré avec une flèche vers le haut).', 'Choisis « Sur l’écran d’accueil », puis « Ajouter ».'];
    if (/; wv\)|FBAN|FBAV|Instagram/.test(ua)) return ['Ouvre d’abord ce lien dans Chrome.', 'Puis touche ⋮ et « Installer l’application ».'];
    if (/SamsungBrowser/.test(ua)) return ['Touche le menu ☰ en bas à droite.', 'Choisis « Ajouter la page à », puis « Écran d’accueil ».'];
    if (/Firefox/.test(ua)) return ['Touche le menu ⋮.', 'Choisis « Installer » ou « Ajouter à l’écran d’accueil ».'];
    return ['Touche ⋮ en haut à droite.', 'Choisis « Installer l’application » ou « Ajouter à l’écran d’accueil ».'];
  }
  function steps() {
    close(); showing = 'steps';
    var list = document.createElement('ol'); list.className = 'steps';
    lines().forEach(function (t) { B.ui.el('li', '', t, list); });
    var buttons = [
      { text: 'C’est fait', primary: !deferred, onClick: function () { showing = ''; B.store.set('installed', true); } },
      { text: 'Plus tard', onClick: function () { showing = ''; } }
    ];
    if (deferred) buttons = [{ text: 'Installer', primary: true, onClick: native }, buttons[1]];
    closePanel = B.ui.panel({ title: 'Installer Boopies', content: deferred ? picture() : list, buttons: buttons });
  }
  var asked = false;
  function ask() {
    if (asked || !phone || standalone || B.store.get('installed', false)) return;
    if (B.sceneName() !== 'home' || document.querySelector('.veil')) return; /* never in the middle of a game */
    asked = true; showing = 'ask';
    closePanel = B.ui.panel({
      title: 'Installer Boopies ?', content: picture(),
      text: 'Tu l’ouvriras depuis ton écran d’accueil, même sans réseau.',
      buttons: [
        { text: 'Installer', primary: true, onClick: function () { showing = ''; if (deferred) native(); else steps(); } },
        { text: 'Plus tard', onClick: function () { showing = ''; } }
      ]
    });
  }
  setTimeout(ask, 900);
})();
