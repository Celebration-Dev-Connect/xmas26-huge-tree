// Keep the snowfall outside the shell so navigation doesn't restart the animation.
const snowfall = (() => {
  const key = 'pilgrim-snow';
  const layer = document.createElement('div');
  layer.className = 'snowfall';
  layer.setAttribute('aria-hidden', 'true');

  function show(enabled) {
    if (!enabled) {
      layer.remove();
      layer.replaceChildren();
      return;
    }
    if (layer.isConnected) return;
    for (let i = 0; i < 72; i++) {
      const flake = document.createElement('span');
      const depth = Math.random();
      const duration = 16 - depth * 9;
      flake.textContent = ['❄','❅','❆'][i % 3];
      flake.style.left = Math.random() * 100 + '%';
      flake.style.fontSize = (10 + depth * 12) + 'px';
      flake.style.opacity = String(.42 + depth * .41);
      flake.style.animationDuration = duration + 's';
      flake.style.animationDelay = -Math.random() * duration + 's';
      flake.style.setProperty('--drift', (Math.random() * 96 - 48) + 'px');
      flake.style.setProperty('--rest', Math.random() * 100 + '%');
      layer.append(flake);
    }
    document.body.append(layer);
  }

  try { show(localStorage.getItem(key) === 'on'); } catch { /* Storage is optional. */ }
  function sync(button) {
    button.setAttribute('aria-pressed', String(layer.isConnected));
    button.title = layer.isConnected ? 'Stop snow' : 'Let it snow';
  }
  document.querySelectorAll('[data-snow]').forEach(sync);
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-snow]');
    if (!button) return;
    show(!layer.isConnected);
    sync(button);
    try { localStorage.setItem(key, layer.isConnected ? 'on' : 'off'); } catch { /* This page only. */ }
  });
  return { sync };
})();
