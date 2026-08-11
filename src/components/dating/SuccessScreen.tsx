'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { DateData } from '@/types/dating';
import Confetti from './Confetti';
import { Sparkles, Calendar, Clock, RotateCcw } from 'lucide-react';
import { VIBE_OPTIONS } from './VibeSelector';

type SuccessScreenProps = {
  data: DateData;
  onReset: () => void;
};

export default function SuccessScreen({ data, onReset }: SuccessScreenProps) {
  const selectedVibeNames = data.vibes.map(
    (id) => VIBE_OPTIONS.find((v) => v.id === id)?.name || id
  ).join(', ');

  return (
    <div className="flex flex-col items-center justify-center text-center p-4 md:p-6 min-h-[380px]">
      {/* Trigger continuous confetti particles */}
      <Confetti trigger={true} />

      <motion.div
        initial={{ scale: 0.2, rotate: 180 }}
        animate={{ scale: 1.1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 13 }}
        className="w-20 h-20 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 rounded-full flex items-center justify-center text-white text-4xl mb-6 shadow-[0_0_25px_rgba(219,39,119,0.5)]"
      >
        🎉
      </motion.div>

      <motion.h2
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-4xl font-black text-white text-glow mb-4 select-none"
      >
        DATE CONFIRMED! 🎉❤️
      </motion.h2>

      <motion.p
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.35 }}
        className="text-zinc-300 text-sm md:text-base max-w-xs mx-auto mb-6 select-none font-medium leading-relaxed"
      >
        Congratulations. You are officially going on a date with me.
      </motion.p>

      {/* Summary voucher */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5 }}
        className="w-full max-w-xs bg-white/5 border border-pink-500/20 rounded-2xl p-5 mb-6 text-left space-y-3 relative overflow-hidden glass-card"
      >
        <div className="absolute top-0 right-0 p-3 text-pink-400">
          <Sparkles size={16} className="animate-pulse" />
        </div>
        
        <div className="flex items-center gap-2.5">
          <Calendar size={14} className="text-pink-500" />
          <span className="text-xs font-bold text-zinc-200">{data.date}</span>
        </div>
        
        <div className="flex items-center gap-2.5">
          <Clock size={14} className="text-purple-500" />
          <span className="text-xs font-bold text-zinc-200">{data.time}</span>
        </div>

        <div className="text-xs border-t border-white/5 pt-3 text-zinc-400 leading-relaxed">
          <span className="font-bold text-pink-400">Vibe:</span> {selectedVibeNames}
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="text-[11px] text-zinc-400 italic mb-8 select-none max-w-xs font-bold"
      >
        "No refunds. No cancellations. No escaping now. 😌❤️"
      </motion.p>

      {/* Restart */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onReset}
        className="flex items-center gap-2 px-6 py-3 bg-zinc-950/80 hover:bg-zinc-900 border border-white/10 text-zinc-300 font-bold rounded-full text-xs transition-all cursor-pointer"
      >
        <RotateCcw size={12} /> START OVER
      </motion.button>
    </div>
  );
}
