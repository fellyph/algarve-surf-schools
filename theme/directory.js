(() => {
  const section = document.querySelector('.directory');
  if (!section) return;

  const cards = [...section.querySelectorAll('.school-card')];
  const toolbar = section.querySelector('.filter-tools');
  const area = toolbar.querySelector('select');
  const buttons = [...toolbar.querySelectorAll('[data-level]')];
  const empty = section.querySelector('.empty');
  const count = toolbar.querySelector('.result-count');
  const { matchesSchool, nextArea, nextLevel } = algarveDirectoryRules;
  const { _n, sprintf } = wp.i18n;
  const numberFormat = new Intl.NumberFormat(document.documentElement.lang || 'en');
  let state = { area: 'all', level: 'all' };

  function applyFilters(action, selected = 'all') {
    state = {
      area: nextArea(state.area, action, selected),
      level: nextLevel(state.level, action, selected),
    };
    area.value = state.area;

    let visible = 0;
    for (const card of cards) {
      card.hidden = !matchesSchool(
        state.area,
        state.level,
        card.classList.contains('area-' + state.area),
        card.classList.contains('teaches-' + state.level),
      );
      if (!card.hidden) visible++;
    }
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.level === state.level));
    }
    /* translators: %s: Number of visible schools. */
    const countFormat = _n('%s school', '%s schools', visible, 'algarve-surf-schools');
    count.textContent = sprintf(countFormat, numberFormat.format(visible));
    empty.hidden = visible !== 0;
  }
  for (const button of buttons) {
    button.addEventListener('click', () => applyFilters('level', button.dataset.level));
  }
  area.addEventListener('change', () => applyFilters('area', area.value));
  for (const link of document.querySelectorAll('.level-list a[data-level]')) {
    link.addEventListener('click', () => {
      applyFilters('guide', link.dataset.level);
      buttons.find(button => button.dataset.level === state.level)?.focus({preventScroll: true});
    });
  }
  empty.querySelector('button').addEventListener('click', () => {
    applyFilters('reset');
    buttons[0].focus();
  });
  applyFilters('reset');
  toolbar.hidden = false;
})();
