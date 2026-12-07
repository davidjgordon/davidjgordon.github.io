/* Optional website analytics: no Google script or network request before opt-in. */
(function () {
  'use strict';
  const MEASUREMENT_ID = 'G-EZXYL4QSPE';
  const STORAGE_KEY = 'djg-analytics-consent-v1';
  const GOOGLE_SCRIPT = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(MEASUREMENT_ID);
  let activated = false;

  function getChoice() {
    try { return window.localStorage.getItem(STORAGE_KEY); }
    catch (_) { return null; }
  }
  function saveChoice(choice) {
    try { window.localStorage.setItem(STORAGE_KEY, choice); }
    catch (_) { /* Consent applies to this page if storage is unavailable. */ }
  }
  function activateAnalytics() {
    if (activated) return;
    activated = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', MEASUREMENT_ID, { 'anonymize_ip': true });
    const script = document.createElement('script');
    script.async = true;
    script.src = GOOGLE_SCRIPT;
    script.referrerPolicy = 'strict-origin-when-cross-origin';
    document.head.appendChild(script);
  }
  function buildInterface() {
    const notice = document.createElement('aside');
    notice.className = 'analytics-notice';
    notice.setAttribute('role', 'region');
    notice.setAttribute('aria-label', 'Optional website analytics');
    notice.hidden = true;
    notice.innerHTML = '<div class="analytics-notice-copy"><strong>Optional website analytics</strong><p>With your permission, this site uses Google Analytics to understand visits and improve its pages. Analytics is off unless you choose to allow it. <a href="privacy.html">Privacy information</a></p></div><div class="analytics-notice-actions"><button type="button" data-analytics-choice="reject">Decline</button><button type="button" data-analytics-choice="accept">Allow analytics</button></div>';
    document.body.appendChild(notice);

    const footer = document.querySelector('footer .footer-inner') || document.querySelector('footer');
    if (footer) {
      const link = document.createElement('a');
      link.href = 'privacy.html';
      link.textContent = 'Privacy';
      link.className = 'analytics-footer-link';
      footer.appendChild(link);
      const change = document.createElement('button');
      change.type = 'button';
      change.className = 'analytics-footer-link analytics-settings-button';
      change.textContent = 'Analytics settings';
      change.addEventListener('click', () => {
        notice.hidden = false;
        notice.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
      footer.appendChild(change);
    }

    notice.addEventListener('click', (event) => {
      const button = event.target.closest('[data-analytics-choice]');
      if (!button) return;
      const choice = button.getAttribute('data-analytics-choice');
      if (choice === 'accept') {
        saveChoice('accepted');
        activateAnalytics();
      } else {
        saveChoice('rejected');
        if (activated) {
          // Reload to prevent any further GA events on this page after withdrawal.
          window.location.reload();
          return;
        }
      }
      notice.hidden = true;
    });

    const stored = getChoice();
    if (stored === 'accepted') activateAnalytics();
    else if (stored !== 'rejected') notice.hidden = false;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildInterface);
  else buildInterface();
}());
