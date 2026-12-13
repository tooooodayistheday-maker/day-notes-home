/* Homepage-only GA4 property. Never reuse a content site's measurement ID. */
(() => {
  if (location.hostname !== 'tooooodayistheday.com' && location.hostname !== 'www.tooooodayistheday.com') return;
  if (window.homeAnalyticsStarted) return;
  window.homeAnalyticsStarted = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', 'G-ZPX0CQWZ8P', {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: location.origin + location.pathname,
    page_referrer: document.referrer ? new URL(document.referrer).origin : ''
  });
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-ZPX0CQWZ8P';
  document.head.append(script);
})();
