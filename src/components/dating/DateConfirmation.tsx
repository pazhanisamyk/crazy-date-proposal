'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { DateData } from '@/types/dating';
import { Calendar, Clock, Sparkles } from 'lucide-react';
import { VIBE_OPTIONS } from './VibeSelector';

type DateConfirmationProps = {
  data: DateData;
  onNext: () => void;
};

export default function DateConfirmation({ data, onNext }: DateConfirmationProps) {
  const selectedVibeNames = data.vibes.map(
    (id) => VIBE_OPTIONS.find((v) => v.id === id)?.name || id
  );

  return (
    <div className="flex flex-col items-center justify-center p-4 md:p-6 min-h-[380px]">
      <motion.div
        initial={{ y: -15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-6"
      >
        <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-2 select-none text-glow">
          Glad you didn't say no. ❤️
        </h2>
        <p className="text-zinc-400 text-sm max-w-xs md:max-w-sm mx-auto select-none leading-relaxed">
          Be ready by 6, I'm coming to get you 😌
        </p>
      </motion.div>

      {/* Summary card */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="w-full max-w-sm bg-white/5 border border-white/10 rounded-2xl p-5 mb-6 space-y-4 text-left glass-card"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-pink-500/10 rounded-xl text-pink-500">
            <Calendar size={18} />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-extrabold">Selected Date</p>
            <p className="text-sm font-bold text-zinc-200">{data.date}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-500/10 rounded-xl text-purple-500">
            <Clock size={18} />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-extrabold">Selected Time</p>
            <p className="text-sm font-bold text-zinc-200">{data.time}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="p-2 bg-rose-500/10 rounded-xl text-rose-500 mt-0.5">
            <Sparkles size={18} />
          </div>
          <div className="flex-1">
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-extrabold">Selected Vibes</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {selectedVibeNames.map((name, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 bg-pink-500/10 border border-pink-500/20 rounded-full text-xs text-pink-400 font-bold"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* SVG Couple Hearts Graphic */}
      <div className="w-20 h-20 mb-6 flex items-center justify-center">
        <motion.svg
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 2, -2, 0]
          }}
          transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
          viewBox="0 0 100 100"
          className="w-full h-full text-pink-500 fill-current drop-shadow-[0_0_15px_rgba(219,39,119,0.5)]"
        >
          {/* Main Heart */}
          <path d="M50 88.9L16.7 55.6C7.2 46.1 7.2 30.7 16.7 21.2c9.5-9.5 25-9.5 34.5 0L50 20l1.2-1.2C60.7 9.3 76.2 9.3 85.7 18.8c9.5 9.5 9.5 25 0 34.5L50 88.9z" />
          
          {/* Happy Eyes */}
          <path d="M30 42 Q35 47 40 42" stroke="white" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M60 42 Q65 47 70 42" stroke="white" strokeWidth="3" strokeLinecap="round" fill="none" />
          
          {/* Blush */}
          <circle cx="28" cy="48" r="4" fill="rgba(255,255,255,0.4)" />
          <circle cx="72" cy="48" r="4" fill="rgba(255,255,255,0.4)" />
          
          {/* Small Smile */}
          <path d="M47 52 Q50 55 53 52" stroke="white" strokeWidth="3" strokeLinecap="round" fill="none" />
        </motion.svg>
      </div>

      <p className="text-[11px] text-zinc-400 max-w-xs text-center mb-6 select-none italic leading-relaxed">
        "You picked the vibes, so I'm trusting your excellent decision-making skills."
      </p>

      {/* Button */}
      <motion.button
        whileHover={{ scale: 1.03, boxShadow: '0 0 20px rgba(219,39,119,0.5)' }}
        whileTap={{ scale: 0.97 }}
        onClick={onNext}
        className="w-full max-w-xs py-3.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-extrabold rounded-full tracking-wider text-sm cursor-pointer shadow-lg"
      >
        OK, I ACCEPT ❤️
      </motion.button>
    </div>
  );
}
