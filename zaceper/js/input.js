export const input = {
  left: false,
  right: false,
  up: false,
  down: false,
  jump: false,
  jumpPressed: false,
  grabCycle: false,
};

export function initInput() {
  // Клавиатура
  addEventListener('keydown', (e) => {
    switch (e.code) {
      case 'ArrowLeft':  case 'KeyA': input.left = true;  break;
      case 'ArrowRight': case 'KeyD': input.right = true; break;
      case 'ArrowUp':    case 'KeyW': input.up = true;    break;
      case 'ArrowDown':  case 'KeyS': input.down = true;  break;
      case 'Space':
        if (!input.jump) input.jumpPressed = true;
        input.jump = true;
        break;
      case 'KeyE':
        if (!input.grabCycle) input.grabCycle = true;
        break;
    }
  });
  addEventListener('keyup', (e) => {
    switch (e.code) {
      case 'ArrowLeft':  case 'KeyA': input.left = false; break;
      case 'ArrowRight': case 'KeyD': input.right = false; break;
      case 'ArrowUp':    case 'KeyW': input.up = false; break;
      case 'ArrowDown':  case 'KeyS': input.down = false; break;
      case 'Space':                   input.jump = false; break;
      case 'KeyE':                    input.grabCycle = false; break;
    }
  });

  // Экранные кнопки
  const bind = (id, prop, isTap = false) => {
    const el = document.getElementById(id);
    if (!el) return;
    const down = (e) => {
      e.preventDefault();
      if (isTap && !input[prop]) {
        if (prop === 'jump') input.jumpPressed = true;
        if (prop === 'grabCycle') input.grabCycle = true;
      }
      input[prop] = true;
    };
    const up = (e) => { e.preventDefault(); input[prop] = false; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  };
  bind('btn-left', 'left');
  bind('btn-right', 'right');
  bind('btn-jump', 'jump', true);
  bind('btn-grab', 'grabCycle', true);

  // Свайпы — только вверх (прыжок) и вниз (ничего)
  let sx = 0, sy = 0, active = false;
  const canvas = document.getElementById('game');

  canvas.addEventListener('pointerdown', (e) => {
    active = true;
    sx = e.clientX; sy = e.clientY;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!active) return;
    const dy = e.clientY - sy;
    const TH = 30;
    if (dy < -TH) { input.jumpPressed = true; sy = e.clientY; }
    if (dy > TH)  { sy = e.clientY; }
  });
  canvas.addEventListener('pointerup', () => { active = false; });
  canvas.addEventListener('pointercancel', () => { active = false; });
}