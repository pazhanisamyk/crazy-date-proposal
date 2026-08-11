'use client';

import { useEffect } from 'react';

type ConfettiProps = {
  trigger?: boolean;
};

export default function Confetti({ trigger = true }: ConfettiProps) {
  useEffect(() => {
    if (trigger) {
      // Dynamic import to avoid SSR errors
      import('canvas-confetti').then((confettiModule) => {
        const confetti = confettiModule.default;
        
        // Single initial burst
        confetti({
          particleCount: 140,
          spread: 80,
          origin: { y: 0.65 },
          colors: ['#db2777', '#f43f5e', '#7c3aed', '#ec4899', '#ffffff'],
        });

        // Continuous side bursts
        const duration = 2000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

        const randomInRange = (min: number, max: number) => {
          return Math.random() * (max - min) + min;
        };

        const interval: NodeJS.Timeout = setInterval(() => {
          const timeLeft = animationEnd - Date.now();

          if (timeLeft <= 0) {
            return clearInterval(interval);
          }

          const particleCount = 50 * (timeLeft / duration);
          // since particles fall down, animate a bit higher than random
          confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
          confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
        }, 250);

        return () => clearInterval(interval);
      });
    }
  }, [trigger]);

  return null;
}
