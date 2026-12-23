(() => {
  const rawId = document.documentElement.dataset.metrikaId?.trim();
  const id = Number(rawId);
  if (!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(id)) return;

  window.ym = window.ym || function () {
    (window.ym.a = window.ym.a || []).push(arguments);
  };
  window.ym.l = Date.now();

  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://mc.yandex.ru/metrika/tag.js';
  document.head.append(tag);
  window.ym(id, 'init', { webvisor: false, clickmap: false, trackLinks: false });

  const goal = (name) => window.ym(id, 'reachGoal', name);
  const dialog = document.querySelector('#purchase-dialog');
  const download = dialog.querySelector('#passport-download');
  const cancel = dialog.querySelector('[data-close-dialog="cancel"]');

  dialog.addEventListener('demo-opened', () => {
    if (dialog.open) goal('demo_open');
  });
  download.addEventListener('click', () => goal('passport_click'));
  cancel.addEventListener('click', () => goal('demo_cancel'));

  if ('IntersectionObserver' in window) {
    const catalog = new IntersectionObserver((entries, observer) => {
      if (entries.some((entry) => entry.intersectionRatio >= 0.25)) {
        observer.disconnect();
        goal('catalog_view');
      }
    }, { threshold: 0.25 });
    document.querySelectorAll('#lots .lot-card').forEach((card) => catalog.observe(card));
  }
})();
