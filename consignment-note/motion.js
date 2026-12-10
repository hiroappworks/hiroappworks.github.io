(() => {
  'use strict';
  const story = document.querySelector('[data-story]');
  const stage = story.querySelector('.story-stage');
  const steps = [...story.querySelectorAll('[data-story-step]')];
  const preference = matchMedia('(prefers-reduced-motion: no-preference)');
  const wide = matchMedia('(min-width: 64em) and (min-height: 45em)');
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
  const csvLink = document.querySelector('.csv-callout a[href="#faq-csv"]');
  const csvAnswer = document.getElementById('faq-csv').closest('details');
  csvLink.addEventListener('click', () => { csvAnswer.open = true; });
  function revealCsvAnswer() {
    if (location.hash === '#faq-csv') csvAnswer.open = true;
  }
  window.addEventListener('hashchange', revealCsvAnswer);
  revealCsvAnswer();

  const beacon = document.getElementById('web-analytics')?.content.querySelector('script');
  if (beacon && location.origin === 'https://hiroappworks.com') {
    const script = document.createElement('script');
    for (const { name, value } of beacon.attributes) script.setAttribute(name, value);
    document.body.append(script);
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
