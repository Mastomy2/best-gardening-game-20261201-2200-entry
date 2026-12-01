// Sunpatch Garden — keyboard and mouse input.
// One job: turn DOM events into a small, testable input state (held keys,
// the latest click in canvas coordinates). Game logic reads this, never the DOM.
export function createInput(canvas) {
  const input = {
    keys: new Set(),
    pressed: new Set(), // keys pressed since the last frame was consumed
    click: null, // {x, y} in canvas coordinates, consumed once per frame
    hover: { x: -1, y: -1 },
  };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    input.keys.add(event.key.toLowerCase());
    input.pressed.add(event.key.toLowerCase());
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(event.key.toLowerCase())) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key.toLowerCase());
  });
  canvas.addEventListener('mousemove', (event) => {
    input.hover = canvasPoint(event);
  });
  canvas.addEventListener('click', (event) => {
    input.click = canvasPoint(event);
  });
  return input;
}

/** True once for the frame the key was pressed, then cleared by endFrame. */
export function wasPressed(input, key) {
  return input.pressed.has(key.toLowerCase());
}

export function endFrame(input) {
  input.pressed.clear();
  input.click = null;
}
