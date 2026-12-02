(() => {
  const game = document.querySelector('.chase');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!game || game.closest('fieldset').disabled || motion.matches) return;

  const note = game.querySelector('.chase-note');
  const score = note.querySelector('.chase-score');
  const toggle = note.querySelector('button');
  const fields = [...game.querySelectorAll('.field')];

  function update() {
    const caught = fields.filter(field => field.hasAttribute('data-caught')).length;
    const paused = game.dataset.mode === 'pause';
    score.textContent = paused ? 'Движение выключено' : `Поймано: ${caught} из ${fields.length}`;
    toggle.textContent = paused ? 'Включить игру' : 'Остановить оба';
    toggle.disabled = caught === fields.length;
  }

  function catchField(event) {
    const field = event.target.closest('.field');
    if (!field || field.hasAttribute('data-caught')) return;
    field.dataset.caught = '';
    update();
  }

  // Freeze the actual target before the browser places the caret or opens the keyboard.
  for (const type of ['pointerdown', 'focusin', 'input']) game.addEventListener(type, catchField);
  toggle.addEventListener('click', () => {
    game.dataset.mode = game.dataset.mode === 'play' ? 'pause' : 'play';
    update();
  });
  for (const field of fields) {
    const input = field.querySelector('input');
    if (input.value || input === document.activeElement) field.dataset.caught = '';
  }
  game.dataset.mode = 'play';
  note.hidden = false;
  update();

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      game.toggleAttribute('data-visible', entry.isIntersecting);
    });
    observer.observe(game);
  } else {
    game.dataset.visible = '';
  }
  function finish() {
    delete game.dataset.mode;
    note.hidden = true;
  }
  game.closest('form').addEventListener('reset', finish);
  motion.addEventListener('change', event => { if (event.matches) finish(); });
})();
