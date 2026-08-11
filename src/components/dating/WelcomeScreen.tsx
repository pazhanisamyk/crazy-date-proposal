'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import NoButton from './NoButton';

type WelcomeScreenProps = {
  onYes: () => void;
};

export default function WelcomeScreen({ onYes }: WelcomeScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-4 md:p-8 min-h-[380px] relative">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', duration: 0.8, bounce: 0.4 }}
        className="relative mb-6 md:mb-8"
      >
        {/* Floating background heart animations */}
        <motion.div
          animate={{ scale: [1, 1.2, 1], y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          className="absolute -top-14 -left-10 text-pink-500"
        >
          <Heart size={36} fill="currentColor" className="drop-shadow-[0_0_8px_rgba(219,39,119,0.5)]" />
        </motion.div>
        
        <motion.div
          animate={{ scale: [1, 1.15, 1], y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut', delay: 0.4 }}
          className="absolute -bottom-8 -right-12 text-purple-500 hidden sm:block"
        >
          <Heart size={30} fill="currentColor" className="drop-shadow-[0_0_8px_rgba(124,58,237,0.5)]" />
        </motion.div>

        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-tight bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 bg-clip-text text-transparent pb-4 select-none">
          Will you go on a date with me? ❤️
        </h1>
      </motion.div>

      <p className="text-zinc-400 text-sm md:text-base max-w-sm md:max-w-md mb-10 select-none leading-relaxed">
        Choose wisely. One option leads to premium food and great memories, the other is aggressively self-defending. 😌
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-12 w-full max-w-xs sm:max-w-md">
        {/* YES Button */}
        <motion.button
          whileHover={{ scale: 1.1, boxShadow: '0 0 25px rgba(219,39,119,0.7)' }}
          whileTap={{ scale: 0.95 }}
          onClick={onYes}
          className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-extrabold rounded-full shadow-[0_0_15px_rgba(219,39,119,0.3)] text-lg tracking-wider transition-all z-20 cursor-pointer"
        >
          YES! ❤️
        </motion.button>

        {/* Escape NO Button */}
        <NoButton />
      </div>
    </div>
  );
}
