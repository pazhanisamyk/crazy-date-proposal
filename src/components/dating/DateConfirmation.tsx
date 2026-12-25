'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Sparkles, ArrowLeft, MessageSquareHeart } from 'lucide-react';
import { DateData, SiteConfig, VibeOption } from '@/types/dating';
import {
  formatDisplayDate,
  formatDisplayTime,
  getSelectedVibes,
} from '@/lib/defaultSiteConfig';

type DateConfirmationProps = {
  config: SiteConfig['confirmation'];
  vibes: VibeOption[];
  data: DateData;
  onNext: (note: string) => void;
  onBack?: () => void;
};

export default function DateConfirmation({
  config,
  vibes,
  data,
  onNext,
  onBack,
}: DateConfirmationProps) {
  const [note, setNote] = useState(data.note || '');
  const selectedItems = getSelectedVibes(data.vibes, vibes);
  const formattedTime = formatDisplayTime(data.time);
  const subtitleText = config.subtitle.replace('{time}', formattedTime);

  return (
    <div className="flex flex-col items-center justify-center p-4 md:p-6 min-h-[380px]">
      <motion.div
        initial={{ y: -15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-6"
      >
        <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-2 select-none text-glow">
          {config.headline}
        </h2>
        <p className="text-zinc-400 text-sm max-w-xs md:max-w-sm mx-auto select-none leading-relaxed">
          {subtitleText}
        </p>
      </motion.div>

      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="w-full max-w-sm bg-white/5 border border-white/10 rounded-2xl p-5 mb-5 space-y-4 text-left glass-card"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-pink-500/10 rounded-xl text-pink-500">
            <Calendar size={18} />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-extrabold">Selected Date</p>
            <p className="text-sm font-bold text-zinc-200">{formatDisplayDate(data.date)}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-500/10 rounded-xl text-purple-500">
            <Clock size={18} />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-extrabold">Selected Time</p>
            <p className="text-sm font-bold text-zinc-200">{formattedTime}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="p-2 bg-rose-500/10 rounded-xl text-rose-500 mt-0.5">
            <Sparkles size={18} />
          </div>
          <div className="flex-1">
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-extrabold">Selected Vibes</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {selectedItems.map((item) => (
                <span
                  key={item.id}
                  className="px-2.5 py-1 bg-pink-500/10 border border-pink-500/20 rounded-full text-xs text-pink-300 font-bold"
                >
                  {item.name}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-white/5 space-y-1.5">
          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400">
            <MessageSquareHeart size={13} className="text-pink-400" />
            Special request or note? (optional)
          </label>
          <input
            type="text"
            maxLength={200}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g., Extra spicy pani poori please 😌"
            className="w-full px-3 py-2 rounded-xl glass-input text-xs text-zinc-200 placeholder:text-zinc-600"
          />
        </div>
      </motion.div>

      <div className="w-16 h-16 mb-4 flex items-center justify-center">
        <motion.svg
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 2, -2, 0],
          }}
          transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
          viewBox="0 0 100 100"
          className="w-full h-full text-pink-500 fill-current drop-shadow-[0_0_15px_rgba(219,39,119,0.5)]"
        >
          <path d="M50 88.9L16.7 55.6C7.2 46.1 7.2 30.7 16.7 21.2c9.5-9.5 25-9.5 34.5 0L50 20l1.2-1.2C60.7 9.3 76.2 9.3 85.7 18.8c9.5 9.5 9.5 25 0 34.5L50 88.9z" />
          <path d="M30 42 Q35 47 40 42" stroke="white" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M60 42 Q65 47 70 42" stroke="white" strokeWidth="3" strokeLinecap="round" fill="none" />
          <circle cx="28" cy="48" r="4" fill="rgba(255,255,255,0.4)" />
          <circle cx="72" cy="48" r="4" fill="rgba(255,255,255,0.4)" />
          <path d="M47 52 Q50 55 53 52" stroke="white" strokeWidth="3" strokeLinecap="round" fill="none" />
        </motion.svg>
      </div>

      <p className="text-[11px] text-zinc-400 max-w-xs text-center mb-5 select-none italic leading-relaxed">
        {config.quote}
      </p>

      <div className="w-full max-w-xs space-y-2.5">
        <motion.button
          whileHover={{ scale: 1.03, boxShadow: '0 0 20px rgba(219,39,119,0.5)' }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onNext(note)}
          className="w-full py-3.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-extrabold rounded-full tracking-wider text-sm cursor-pointer shadow-lg"
        >
          {config.buttonText}
        </motion.button>

        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="w-full py-2 text-zinc-500 hover:text-zinc-200 font-semibold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <ArrowLeft size={13} /> EDIT VIBES
          </button>
        )}
      </div>
    </div>
  );
}
