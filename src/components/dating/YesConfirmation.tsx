'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Confetti from './Confetti';

type YesConfirmationProps = {
  onNext: () => void;
};

export default function YesConfirmation({ onNext }: YesConfirmationProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-4 md:p-8 min-h-[380px]">
      {/* Fires confetti on mount */}
      <Confetti />

      <motion.div
        initial={{ scale: 0.2, rotate: -25, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 14 }}
        className="text-7xl md:text-8xl mb-6 select-none"
      >
        😳❤️🎉
      </motion.div>

      <motion.h2
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-3xl md:text-4xl font-black text-white text-glow mb-4 select-none"
      >
        Wait... you actually said YES??
      </motion.h2>

      <motion.p
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-zinc-400 text-sm md:text-base mb-10 select-none max-w-sm italic leading-relaxed"
      >
        "I was so ready for you to say no 😭, now I actually have to step up and make this happen!"
      </motion.p>

      <motion.button
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.6, type: 'spring' }}
        whileHover={{ scale: 1.06, boxShadow: '0 0 20px rgba(124,58,237,0.5)' }}
        whileTap={{ scale: 0.96 }}
        onClick={onNext}
        className="px-8 py-3.5 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 hover:opacity-95 text-white font-extrabold rounded-full tracking-wide transition-all z-20 cursor-pointer shadow-lg"
      >
        OKAY, LET'S PLAN IT! 👀
      </motion.button>
    </div>
  );
}
