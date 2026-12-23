(() => {
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('#menu-toggle');
  const navigation = document.querySelector('#site-nav');
  const desktopMenu = window.matchMedia('(min-width: 801px)');

  if (header && menuToggle && navigation) {
    const setMenu = (open) => {
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      header.classList.toggle('is-menu-open', open);
    };

    menuToggle.addEventListener('click', () => {
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    navigation.addEventListener('click', (event) => {
      if (event.target.closest('a[href^="#"]')) setMenu(false);
    });

    document.addEventListener('pointerdown', (event) => {
      if (!header.contains(event.target)) setMenu(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuToggle.focus();
      }
    });

    desktopMenu.addEventListener('change', () => setMenu(false));
    setMenu(false);
  }

  const amountInput = document.querySelector('#bid-amount');
  const totalOutput = document.querySelector('#bid-total');
  const fundOutput = document.querySelector('#fund-total');
  const remainingOutput = document.querySelector('#remaining-total');
  const rubles = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0
  });
  const formatMoney = (value) => rubles.format(value).replace(/\u202f/g, '\u00a0');

  if (amountInput && totalOutput && fundOutput && remainingOutput) {
    const updateAmounts = () => {
      const minimum = Number(amountInput.min);
      const maximum = Number(amountInput.max);
      const amount = Math.min(maximum, Math.max(minimum, Number(amountInput.value)));
      const fundAmount = amount * 0.75;
      const progress = ((amount - minimum) / (maximum - minimum)) * 100;

      totalOutput.textContent = formatMoney(amount);
      fundOutput.textContent = formatMoney(fundAmount);
      remainingOutput.textContent = formatMoney(amount - fundAmount);
      amountInput.style.setProperty('--range-progress', `${progress}%`);
      amountInput.setAttribute('aria-valuetext', formatMoney(amount));
    };

    amountInput.addEventListener('input', updateAmounts);
    updateAmounts();
  }

  const filters = document.querySelector('.lot-filters');
  const lots = [...document.querySelectorAll('#catalog .lot-card')];

  if (filters && lots.length) {
    const selectors = [...filters.querySelectorAll('select')];
    const reset = filters.querySelector('.reset-filters');
    const result = filters.querySelector('.filter-result');
    const matches = (lot, select) => !select.value || lot.dataset[select.id] === select.value;

    const updateCatalog = () => {
      let count = 0;

      lots.forEach((lot) => {
        lot.hidden = !selectors.every((select) => matches(lot, select));
        if (!lot.hidden) count++;
      });

      selectors.forEach((select) => {
        const available = lots.filter((lot) =>
          selectors.every((other) => select === other || matches(lot, other))
        );
        for (const option of select.options) {
          option.disabled = !!option.value && !available.some((lot) =>
            lot.dataset[select.id] === option.value
          );
        }
      });

      reset.disabled = selectors.every((select) => !select.value);
      result.textContent = `Показано лотов: ${count} из ${lots.length}`;
    };

    selectors.forEach((select) => {
      const categories = new Set(lots.map((lot) => lot.dataset[select.id]).filter(Boolean));
      categories.forEach((category) => select.add(new Option(category, category)));
      select.addEventListener('change', updateCatalog);
    });

    reset.addEventListener('click', () => {
      selectors.forEach((select) => { select.value = ''; });
      updateCatalog();
      selectors[0].focus({ preventScroll: true });
    });

    filters.hidden = false;
    updateCatalog();
  }

  const purchaseDialog = document.querySelector('#purchase-dialog');
  const purchaseTitle = document.querySelector('#purchase-title');
  const purchasePurpose = document.querySelector('#purchase-purpose');
  const purchaseTotal = document.querySelector('#purchase-total');
  const purchaseFund = document.querySelector('#purchase-fund');
  const purchaseProject = document.querySelector('#purchase-project');
  const passportDownload = document.querySelector('#passport-download');
  let purchaseTrigger = null;

  if (purchaseDialog && purchaseTitle && purchaseTotal && purchaseFund && purchaseProject && passportDownload) {
    const closePurchase = () => purchaseDialog.close('cancel');

    document.querySelectorAll('.lot-buy[data-lot]').forEach((button) => {
      const passport = `documents/${button.dataset.lot}.pdf`;
      if (typeof purchaseDialog.showModal !== 'function') {
        const link = document.createElement('a');
        link.className = button.className;
        link.href = passport;
        link.download = '';
        link.textContent = 'Скачать паспорт PDF';
        button.replaceWith(link);
        return;
      }

      button.addEventListener('click', () => {
        const price = Number(button.dataset.price);

        purchaseTrigger = button;
        const card = button.closest('.lot-card');
        const fund = card.querySelector('.lot-fund').textContent;
        const purpose = card.querySelector('.lot-purpose').textContent;
        purchaseTitle.textContent = card.querySelector('h3').textContent;
        purchasePurpose.textContent = `${fund} направит деньги ${purpose}`;
        purchaseTotal.textContent = formatMoney(price);
        purchaseFund.textContent = formatMoney(price * 0.75);
        purchaseProject.textContent = formatMoney(price * 0.25);
        passportDownload.href = passport;
        passportDownload.download = `Vazhnye_veshchi_${button.dataset.lot}.pdf`;
        document.body.style.setProperty('--dialog-scrollbar', `${window.innerWidth - document.documentElement.clientWidth}px`);
        document.body.classList.add('has-dialog');
        purchaseDialog.showModal();
        purchaseDialog.querySelector('[data-close-dialog]').focus({ preventScroll: true });
        purchaseDialog.dispatchEvent(new Event('demo-opened'));
      });
    });

    purchaseDialog.querySelectorAll('[data-close-dialog]').forEach((button) => {
      button.addEventListener('click', closePurchase);
    });

    purchaseDialog.addEventListener('click', (event) => {
      if (event.target !== purchaseDialog) return;
      const bounds = purchaseDialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
        closePurchase();
      }
    });

    purchaseDialog.addEventListener('close', () => {
      document.body.classList.remove('has-dialog');
      document.body.style.removeProperty('--dialog-scrollbar');
      purchaseTrigger?.focus({ preventScroll: true });
      purchaseTrigger = null;
    });
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const questions = [...document.querySelectorAll('details[data-faq]')].map((element) => ({
    element,
    summary: element.querySelector('summary'),
    answer: element.querySelector('.faq-answer'),
    expanded: element.open,
    animation: null
  }));

  const finishQuestion = (question) => {
    const animation = question.animation;
    question.animation = null;
    question.element.open = question.expanded;
    question.element.style.removeProperty('height');
    question.element.style.removeProperty('overflow');
    animation?.cancel();
  };

  const setQuestion = (question, expanded) => {
    if (question.expanded === expanded) return;

    const { element, summary, answer } = question;
    const startHeight = element.getBoundingClientRect().height;
    question.animation?.cancel();
    question.animation = null;
    question.expanded = expanded;
    summary.setAttribute('aria-expanded', String(expanded));

    if (reducedMotion.matches || typeof element.animate !== 'function') {
      finishQuestion(question);
      return;
    }

    element.style.height = `${startHeight}px`;
    element.style.overflow = 'hidden';
    element.open = true;

    const styles = getComputedStyle(element);
    const edges = ['borderTopWidth', 'borderBottomWidth', 'paddingTop', 'paddingBottom']
      .reduce((sum, property) => sum + (parseFloat(styles[property]) || 0), 0);
    const endHeight = summary.getBoundingClientRect().height + edges
      + (expanded ? answer.getBoundingClientRect().height : 0);
    const animation = element.animate(
      [{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
      { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
    );

    question.animation = animation;
    animation.onfinish = () => {
      if (question.animation === animation) finishQuestion(question);
    };
  };

  questions.forEach((question) => {
    question.summary.setAttribute('aria-expanded', String(question.expanded));
    question.summary.addEventListener('click', (event) => {
      event.preventDefault();
      const expanded = !question.expanded;
      if (expanded) {
        questions.forEach((other) => {
          if (other !== question) setQuestion(other, false);
        });
      }
      setQuestion(question, expanded);
    });
  });

  const finishQuestionAnimations = () => {
    questions.forEach((question) => {
      if (question.animation) finishQuestion(question);
    });
  };

  let questionViewportWidth = document.documentElement.clientWidth;
  window.addEventListener('resize', () => {
    const width = document.documentElement.clientWidth;
    if (width !== questionViewportWidth) {
      questionViewportWidth = width;
      finishQuestionAnimations();
    }
  }, { passive: true });
  reducedMotion.addEventListener('change', finishQuestionAnimations);

  const parallaxItems = [...document.querySelectorAll('[data-parallax]')];
  const motion = window.matchMedia(
    '(min-width: 1000px) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
  );
  const offsets = new WeakMap();
  let animationFrame = 0;

  const updateParallax = () => {
    animationFrame = 0;
    if (!motion.matches) return;

    const viewportHeight = window.innerHeight;

    parallaxItems.forEach((item) => {
      const bounds = item.getBoundingClientRect();
      const top = bounds.top - (offsets.get(item) || 0);
      const center = top + bounds.height / 2;
      const distance = (viewportHeight / 2 - center) / viewportHeight;
      const offset = Math.max(-12, Math.min(12, distance * 24));

      item.style.translate = `0 ${offset.toFixed(2)}px`;
      offsets.set(item, offset);
    });
  };

  const scheduleParallax = () => {
    if (motion.matches && !animationFrame) {
      animationFrame = window.requestAnimationFrame(updateParallax);
    }
  };

  const resetParallax = () => {
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    parallaxItems.forEach((item) => {
      item.style.removeProperty('translate');
      offsets.delete(item);
    });
    scheduleParallax();
  };

  if (parallaxItems.length) {
    window.addEventListener('scroll', scheduleParallax, { passive: true });
    window.addEventListener('resize', scheduleParallax, { passive: true });
    window.addEventListener('load', scheduleParallax, { once: true });
    motion.addEventListener('change', resetParallax);
    scheduleParallax();
  }
})();
