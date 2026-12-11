(() => {
  'use strict';
  const story = document.querySelector('[data-story]');
  const stage = story.querySelector('.story-stage');
  const steps = [...story.querySelectorAll('[data-story-step]')];
  const preference = matchMedia('(prefers-reduced-motion: no-preference)');
  const wide = matchMedia('(min-width: 64em) and (min-height: 39em)');
  const screens = steps.map(step => {
    const visual = step.querySelector('.screen, [data-workflow-visual]').cloneNode(true);
    visual.hidden = true;
    stage.append(visual);
    return visual;
  });
  function update() {
    const staged = wide.matches && preference.matches &&
      parseFloat(getComputedStyle(story.querySelector('.story-description')).fontSize) < 30;
    story.classList.toggle('shared-phone', staged);
    stage.hidden = !staged;
    const end = steps.findIndex(step => step.getBoundingClientRect().bottom > innerHeight * .43);
    const active = end < 0 ? steps.length - 1 : end;
    story.dataset.activeStep = String(active);
    screens.forEach((screen, index) => {
      screen.hidden = index !== active;
      if (staged && index === active) steps[index].setAttribute('aria-current', 'step');
      else steps[index].removeAttribute('aria-current');
    });
  }
  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  preference.addEventListener('change', schedule);
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(story);
  update();
  const csvAnswer = document.getElementById('faq-csv');
  function revealCsvAnswer() {
    if (location.hash === '#faq-csv') csvAnswer.open = true;
  }
  document.querySelector('.csv-callout a[href="#faq-csv"]').addEventListener('click', () => {
    csvAnswer.open = true;
  });
  window.addEventListener('hashchange', revealCsvAnswer);
  revealCsvAnswer();

  // Preserve attribution on the existing, explicitly tagged U.S. campaign route.
  const sources = new URLSearchParams(location.search).getAll('src');
  if (location.pathname === '/en/consignment-note/' &&
      sources.length === 1 && sources[0] === 'ig_us_v115_p01') {
    document.querySelectorAll('[data-en-consignment-store-link]').forEach(link => {
      const url = new URL(link.href);
      url.search = '?pt=129293983&ct=ig_us_v115_p01&mt=8';
      link.href = url;
    });
  }

  // Keep the existing reveal outside the workflow.
  if ('IntersectionObserver' in window && 'animate' in Element.prototype) {
    const reveals = new IntersectionObserver((entries, observer) => {
      if (!preference.matches) return;
      entries.filter(entry => entry.isIntersecting).forEach(entry => {
        observer.unobserve(entry.target);
        const animation = entry.target.animate(
          [{ transform: 'translateY(8px)', opacity: .92 }, { transform: 'none', opacity: 1 }],
          { duration: 360, easing: 'cubic-bezier(.2,.7,.2,1)' }
        );
        const onPreferenceChange = () => { if (!preference.matches) animation.cancel(); };
        preference.addEventListener('change', onPreferenceChange);
        animation.finished.catch(() => {}).finally(() => preference.removeEventListener('change', onPreferenceChange));
      });
    }, { threshold: .12 });
    document.querySelectorAll('[data-reveal]').forEach(node => reveals.observe(node));
  }
})();
