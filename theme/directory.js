(() => {
  const section = document.querySelector('.directory');
  if (!section) return;

  const cards = [...section.querySelectorAll('.school-card')];
  const toolbar = section.querySelector('.filter-tools');
  const area = toolbar.querySelector('select');
  const buttons = [...toolbar.querySelectorAll('[data-level]')];
  const empty = section.querySelector('.empty');
  const count = toolbar.querySelector('.result-count');
  let level = 'all';

  function applyFilters() {
    let visible = 0;
    for (const card of cards) {
      const matchLevel = level === 'all' || card.classList.contains('teaches-' + level);
      const matchArea = area.value === 'all' || card.classList.contains('area-' + area.value);
      card.hidden = !(matchLevel && matchArea);
      if (!card.hidden) visible++;
    }
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.level === level));
    }
    const countFormat = visible === 1 ? count.dataset.singular : count.dataset.plural;
    count.textContent = countFormat.replace('%d', visible);
    empty.hidden = visible !== 0;
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      level = button.dataset.level;
      applyFilters();
    });
  }
  area.addEventListener('change', applyFilters);
  for (const link of document.querySelectorAll('.level-list a[data-level]')) {
    link.addEventListener('click', () => {
      level = link.dataset.level;
      area.value = 'all';
      applyFilters();
      buttons.find(button => button.dataset.level === level)?.focus({preventScroll: true});
    });
  }
  empty.querySelector('button').addEventListener('click', () => {
    level = 'all';
    area.value = 'all';
    applyFilters();
    buttons[0].focus();
  });
  area.value = 'all';
  applyFilters();
  toolbar.hidden = false;
})();
