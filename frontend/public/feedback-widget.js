/* Transporter-Pro — Feedback widget
 * Bouton flottant + formulaire, sans dépendance, sans cookie, sans outil de mesure.
 * Envoi : POST {page, message} vers /api/feedback (endpoint backend), repli mailto.
 * Point de mount attendu dans public/index.html :
 *   <script defer src="/feedback-widget.js"></script>
 */
(function () {
  'use strict';
  if (window.__tpFeedbackWidgetLoaded) return;
  window.__tpFeedbackWidgetLoaded = true;

  var ENDPOINT = window.location.origin + '/api/feedback';
  var MAILTO = 'mailto:support@transporter-pro.com?subject=[Transporter-Pro] Feedback';

  function mount() {
    if (document.getElementById('tp-feedback-root')) return;

    var root = document.createElement('div');
    root.id = 'tp-feedback-root';
    root.setAttribute('data-testid', 'feedback-widget');
    root.innerHTML =
      '<button id="tp-feedback-btn" aria-label="Donner votre avis" ' +
      'style="position:fixed;bottom:1.25rem;left:1rem;z-index:60;width:2.75rem;height:2.75rem;' +
      'border-radius:1rem;border:1px solid #27272A;background:rgba(18,18,22,.95);color:#e4e4e7;' +
      'cursor:pointer;display:flex;align-items:center;justify-content:center;' +
      'box-shadow:0 10px 30px rgba(0,0,0,.45);backdrop-filter:blur(12px);">' +
      '&#9993;</button>' +
      '<div id="tp-feedback-panel" hidden style="position:fixed;bottom:4.75rem;left:1rem;z-index:60;' +
      'width:16rem;max-width:calc(100vw - 2rem);background:rgba(18,18,22,.97);border:1px solid #27272A;' +
      'border-radius:1.25rem;padding:1rem;color:#e4e4e7;box-shadow:0 10px 30px rgba(0,0,0,.5);' +
      'backdrop-filter:blur(12px);font:13px/1.5 Inter,system-ui,sans-serif;">' +
      '<div style="font-weight:700;color:#fff;margin-bottom:.5rem;">Donner votre avis</div>' +
      '<textarea id="tp-feedback-msg" rows="3" placeholder="Votre commentaire (optionnel)…" ' +
      'style="width:100%;box-sizing:border-box;resize:none;background:#0a0a0b;color:#e4e4e7;' +
      'border:1px solid #27272A;border-radius:.6rem;padding:.5rem;"></textarea>' +
      '<div style="display:flex;gap:.5rem;margin-top:.6rem;">' +
      '<button id="tp-feedback-send" style="flex:1;background:#0066FF;color:#fff;font-weight:600;' +
      'border:none;border-radius:.5rem;padding:.45rem .75rem;cursor:pointer;">Envoyer</button>' +
      '<button id="tp-feedback-cancel" style="background:transparent;color:#a1a1aa;border:none;' +
      'cursor:pointer;padding:.45rem .5rem;">Fermer</button>' +
      '</div>' +
      '<div id="tp-feedback-status" style="margin-top:.4rem;font-size:11px;color:#a1a1aa;"></div>' +
      '</div>';

    document.body.appendChild(root);

    var btn = root.querySelector('#tp-feedback-btn');
    var panel = root.querySelector('#tp-feedback-panel');
    var send = root.querySelector('#tp-feedback-send');
    var cancel = root.querySelector('#tp-feedback-cancel');
    var status = root.querySelector('#tp-feedback-status');
    var msg = root.querySelector('#tp-feedback-msg');

    btn.addEventListener('click', function () {
      panel.hidden = !panel.hidden;
      if (!panel.hidden) msg.focus();
    });
    cancel.addEventListener('click', function () { panel.hidden = true; });

    send.addEventListener('click', function () {
      status.textContent = 'Envoi en cours…';
      var body = JSON.stringify({
        page: window.location.href,
        message: msg.value.slice(0, 2000)
      });
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body
      })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          panel.hidden = true;
          msg.value = '';
          status.textContent = '';
        })
        .catch(function () {
          // Repli : pré-remplir un e-mail, sans cookie ni suivi
          var subject = encodeURIComponent('Feedback Transporter-Pro');
          var text = encodeURIComponent(
            'Page : ' + window.location.href + '\n\n' + (msg.value || '(pas de commentaire)')
          );
          window.location.href = MAILTO + '&subject=' + subject + '&body=' + text;
          panel.hidden = true;
          status.textContent = '';
        });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
