const doors = [...document.querySelectorAll('.doors button')];
const sheep = Math.floor(Math.random() * doors.length);
const message = document.querySelector('[role="status"]');
doors.forEach((door, i) => {
  door.addEventListener('click', () => {
    if (door.classList.contains('open')) return;
    const found = i === sheep;
    door.classList.add('open');
    door.textContent = found ? '🐑' : '🕯️';
    door.setAttribute('aria-label', 'Door ' + (i+1) + (found ? ', sheep found' : ', candle'));
    message.textContent = found ? 'You found the lost sheep! Merry Christmas!' : 'Just a candle. Try another door!';
    if (found) doors.forEach(other => other.disabled = true);
  });
});
