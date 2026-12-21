// input.js — 键盘 WASD/方向键移动，鼠标指向手电，E 互动，X 划掉假守则，F 开关手电
export function createInput(canvas) {
  const keys = new Set();
  const state = { mouseX: 480, mouseY: 270, interact: false, crossOut: false, toggleLight: false, anyKey: false };
  addEventListener('keydown', (e) => {
    keys.add(e.code); state.anyKey = true;
    if (e.code === 'KeyE') state.interact = true;
    if (e.code === 'KeyX') state.crossOut = true;
    if (e.code === 'KeyF') state.toggleLight = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    state.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
    state.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', () => { state.interact = true; state.anyKey = true; });
  return {
    state,
    moveVector() {
      let x = 0, y = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
      const len = Math.hypot(x, y) || 1;
      return { x: x / len, y: y / len, moving: x !== 0 || y !== 0 };
    },
    consume(name) { const v = state[name]; state[name] = false; return v; },
  };
}
