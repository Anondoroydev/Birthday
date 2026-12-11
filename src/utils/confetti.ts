import confetti from 'canvas-confetti';

export function triggerConfettiBurst() {
  const count = 160;
  const defaults = {
    origin: { y: 0.7 },
    zIndex: 9999,
  };

  function fire(particleRatio: number, opts: confetti.Options) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
      colors: ['#f472b6', '#ec4899', '#db2777', '#c084fc', '#a855f7', '#fbbf24', '#fda4af', '#ffffff'],
    });
  }

  fire(0.25, {
    spread: 26,
    startVelocity: 55,
  });
  fire(0.2, {
    spread: 60,
  });
  fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8,
  });
  fire(0.1, {
    spread: 120,
    startVelocity: 25,
    decay: 0.92,
    scalar: 1.2,
  });
  fire(0.1, {
    spread: 120,
    startVelocity: 45,
  });
}

export function triggerHeartRain() {
  // Create heart shape for confetti
  const heartPath = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
  const heartShape = confetti.shapeFromPath({ path: heartPath });

  confetti({
    shapes: [heartShape],
    scalar: 2.2,
    particleCount: 50,
    spread: 80,
    origin: { y: 0.6 },
    colors: ['#f43f5e', '#ec4899', '#f472b6', '#fda4af', '#f43f5e'],
    zIndex: 9999,
  });
}

export function triggerFireworksShow(durationMs = 3000) {
  const animationEnd = Date.now() + durationMs;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

  function randomInRange(min: number, max: number) {
    return Math.random() * (max - min) + min;
  }

  const interval: any = setInterval(function () {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / durationMs);

    // Left cannon
    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      colors: ['#f472b6', '#c084fc', '#fbbf24', '#60a5fa', '#f43f5e', '#fbcfe8'],
    });
    // Right cannon
    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      colors: ['#ec4899', '#a855f7', '#fde047', '#38bdf8', '#fb7185', '#e9d5ff'],
    });
  }, 250);
}
