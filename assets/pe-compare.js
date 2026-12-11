/* Native range for keyboard/assistive technology; pointer capture for dragging. */
(() => {
  'use strict';
  document.querySelectorAll('[data-pe-compare]').forEach(figure => {
    const stage = figure.querySelector('.pe-compare-stage');
    const range = figure.querySelector('.pe-compare-range');
    const hint = figure.querySelector('.pe-compare-hint');
    if (!stage || !range || !hint) return;
    let pointer = null;
    const render = () => {
      const value = Number(range.value);
      figure.style.setProperty('--pe-position', `${value}%`);
      figure.classList.toggle('hide-left', value < 23);
      figure.classList.toggle('hide-right', value > 77);
      figure.classList.toggle('at-edge', value === 0 || value === 100);
    };
    const fromPointer = event => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width) return;
      range.value = String(Math.round(Math.min(100, Math.max(0, (event.clientX - rect.left) / rect.width * 100))));
      render();
    };
    range.addEventListener('input', render);
    range.addEventListener('change', render);
    range.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || pointer !== null) return;
      event.preventDefault();
      range.focus({preventScroll:true});
      pointer = event.pointerId;
      range.setPointerCapture(pointer);
      figure.classList.add('is-dragging');
      fromPointer(event);
    });
    range.addEventListener('pointermove', event => {
      if (event.pointerId === pointer) fromPointer(event);
    });
    const end = event => {
      if (event.pointerId !== pointer) return;
      if (event.type === 'pointerup') fromPointer(event);
      pointer = null;
      figure.classList.remove('is-dragging');
    };
    ['pointerup','pointercancel','lostpointercapture'].forEach(type => range.addEventListener(type,end));
    range.hidden = false;
    hint.hidden = false;
    figure.classList.add('is-ready');
    render();
  });
})();
