/* GAMBA HK | Global Enquiry System v1.3
 * Single runtime configuration. Static v1.2 links remain as a no-JS fallback.
 * Update displayNumber / messages here; regenerate HTML fallbacks if the number changes.
 * No tracking, cookies, external requests, or click interception.
 */
(function () {
  'use strict';
  const config = {
  "displayNumber": "+852 5401 8023",
  "messages": {
    "en": "Hi GAMBA HK, I came across your website and would like to enquire about your marketing services.",
    "zh": "你好，我透過 GAMBA HK 網站了解到你們的服務，希望查詢營銷推廣方案。"
  }
};
  const phone = config.displayNumber.replace(/\D/g, '');
  if (!/^[1-9]\d{6,14}$/.test(phone)) return; // preserve fallback on invalid config
  const zh = /^zh(?:-|$)/i.test(document.documentElement.lang || '');
  const message = config.messages[zh ? 'zh' : 'en'];
  if (typeof message !== 'string' || !message.trim()) return;
  const href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);
  document.querySelectorAll('a[data-gamba-whatsapp]').forEach(function (link) {
    const role = link.getAttribute('data-gamba-whatsapp');
    if (role !== 'footer' && role !== 'floating') return;
    link.setAttribute('href', href);
    if (role === 'footer') {
      const label = link.querySelector('span');
      if (label) label.textContent = config.displayNumber;
      link.setAttribute('aria-label', (zh ? '透過 WhatsApp 聯絡 GAMBA HK：' : 'WhatsApp GAMBA HK on ') + config.displayNumber);
    }
  });
})();
