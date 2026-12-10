/* MIP Assist interaction semantics — v3 */
(function () {
  function initDisclosure(trigger, index) {
    var host = trigger.closest('.tool, .disclosure');
    if (!host) return;
    var panel = host.querySelector('.toolbody, .disclosure-panel');
    var open = host.classList.contains('open');
    trigger.setAttribute('aria-expanded', String(open));
    if (panel) {
      if (!panel.id) panel.id = 'mip-disclosure-panel-' + index;
      trigger.setAttribute('aria-controls', panel.id);
      panel.setAttribute('aria-hidden', String(!open));
    }

    var observer = new MutationObserver(function () {
      var isOpen = host.classList.contains('open');
      trigger.setAttribute('aria-expanded', String(isOpen));
      if (panel) panel.setAttribute('aria-hidden', String(!isOpen));
    });
    observer.observe(host, { attributes: true, attributeFilter: ['class'] });
  }

  function normalizeDisclosures() {
    var triggers = document.querySelectorAll('.toolhead, .disclosure > button');
    triggers.forEach(function (trigger, index) {
      initDisclosure(trigger, index + 1);
      var chev = trigger.querySelector('.chev');
      if (chev) {
        chev.textContent = '';
        chev.setAttribute('aria-hidden', 'true');
      }
    });
  }

  function normalizeInteractiveLabels() {
    document.querySelectorAll('.send').forEach(function (button) {
      if (!button.getAttribute('aria-label')) button.setAttribute('aria-label', 'Send message');
      button.textContent = '';
    });

    document.querySelectorAll('[onclick]:not(button):not(a), .answer-table-expand, .entity-span, .qbank-item, .pinned-unpin').forEach(function (node) {
      if (!node.hasAttribute('role')) node.setAttribute('role', 'button');
      if (!node.hasAttribute('tabindex')) node.setAttribute('tabindex', '0');
      if (!node.dataset.mipKeyboardBound) {
        node.addEventListener('keydown', function (event) {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            node.click();
          }
        });
        node.dataset.mipKeyboardBound = 'true';
      }
    });
  }

  function init() {
    normalizeDisclosures();
    normalizeInteractiveLabels();
    document.documentElement.setAttribute('data-mip-interactions', 'ready');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
