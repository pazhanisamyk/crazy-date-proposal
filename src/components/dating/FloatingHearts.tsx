'use client';

import React, { useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';

type Heart = {
  id: number;
  x: number;
  size: number;
  delay: number;
  duration: number;
};

const HEARTS: Heart[] = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: ((i * 37 + 13) % 96) + 2,
  size: ((i * 11) % 20) + 12,
  delay: ((i * 7) % 10) * 0.4,
  duration: ((i * 5) % 9) + 6,
}));

const emptySubscribe = () => () => {};

export default function FloatingHearts() {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {HEARTS.map((heart) => (
        <motion.div
          key={heart.id}
          className="absolute bottom-[-50px] text-pink-500/15 select-none"
          style={{
            left: `${heart.x}%`,
            fontSize: heart.size,
          }}
          initial={{ y: 0, opacity: 0, scale: 0.5 }}
          animate={{
            y: '-110vh',
            opacity: [0, 0.5, 0.5, 0],
            scale: [0.5, 1.1, 1.1, 0.7],
            x: [0, Math.sin(heart.id) * 40, -Math.sin(heart.id) * 20],
          }}
          transition={{
            duration: heart.duration,
            delay: heart.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          ❤️
        </motion.div>
      ))}
    </div>
  );
}
