'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

type Heart = {
  id: number;
  x: number;
  size: number;
  delay: number;
  duration: number;
};

export default function FloatingHearts() {
  const [hearts, setHearts] = useState<Heart[]>([]);

  useEffect(() => {
    // Generate heart parameters on mount to prevent SSR hydration mismatch
    const generated = Array.from({ length: 18 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: Math.random() * 22 + 12,
      delay: Math.random() * 4,
      duration: Math.random() * 9 + 6,
    }));
    setHearts(generated);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {hearts.map((heart) => (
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
