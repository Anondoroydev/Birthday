import React, { useMemo } from 'react';

export const FloatingHearts: React.FC = () => {
  // Generate floating hearts, petals, and twinkling stars
  const particles = useMemo(() => {
    const items = [];
    const elements = ['💖', '💕', '🌸', '🌷', '🍓', '🎀', '⭐', '🌹', '🍰'];
    for (let i = 0; i < 28; i++) {
      const left = Math.random() * 100;
      const delay = Math.random() * 8;
      const duration = 6 + Math.random() * 7;
      const size = 16 + Math.random() * 18;
      const element = elements[Math.floor(Math.random() * elements.length)];
      items.push({ id: i, left, delay, duration, size, element });
    }
    return items;
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* Dreamy radial glow accents */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-pink-300/35 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute top-1/3 -right-32 w-96 h-96 bg-purple-300/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 left-1/4 w-[500px] h-[500px] bg-rose-200/35 rounded-full blur-3xl pointer-events-none" />

      {/* Floating particles */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="floating-heart absolute select-none opacity-0 drop-shadow-xs"
          style={{
            left: `${p.left}%`,
            bottom: '-40px',
            fontSize: `${p.size}px`,
            ['--delay' as any]: `${p.delay}s`,
            ['--duration' as any]: `${p.duration}s`,
          }}
        >
          {p.element}
        </span>
      ))}
    </div>
  );
};
