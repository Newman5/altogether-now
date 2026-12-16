export function startTimer(seconds, onTick, onComplete) {
  const endTime = Date.now() + seconds * 1000;
  let interval;

  function tick() {
    const remaining = Math.max(
      0,
      Math.ceil((endTime - Date.now()) / 1000)
    );

    onTick(remaining);

    if (remaining === 0) {
      clearInterval(interval);
      onComplete();
    }
  }

  interval = setInterval(tick, 250);
  tick();

  return () => clearInterval(interval);
}

export function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;

  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}