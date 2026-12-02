(() => {
  const game = document.querySelector('.chase');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!game || game.closest('fieldset').disabled || motion.matches) return;

  const note = game.querySelector('.chase-note');
  const score = note.querySelector('.chase-score');
  const fields = [...game.querySelectorAll('.field')];

  function update() {
    const caught = fields.filter(field => field.hasAttribute('data-caught')).length;
    score.textContent = `Поймано: ${caught} из ${fields.length}`;
  }

  function catchField(event) {
    const field = event.target.closest('.field');
    if (!field || field.hasAttribute('data-caught')) return;
    field.dataset.caught = '';
    update();
  }

  // Freeze the actual target before the browser places the caret or opens the keyboard.
  for (const type of ['pointerdown', 'focusin', 'input']) game.addEventListener(type, catchField);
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
