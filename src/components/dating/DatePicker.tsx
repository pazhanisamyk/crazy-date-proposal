'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock } from 'lucide-react';

type DatePickerProps = {
  onNext: (date: string, time: string) => void;
  initialDate?: string;
  initialTime?: string;
};

export default function DatePicker({ onNext, initialDate = '', initialTime = '' }: DatePickerProps) {
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState(initialTime);
  const [minDateStr, setMinDateStr] = useState('');

  useEffect(() => {
    // Lock selection to today or future dates
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    setMinDateStr(`${yyyy}-${mm}-${dd}`);
  }, []);

  const isValid = date !== '' && time !== '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid) {
      onNext(date, time);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 md:p-6 min-h-[380px]">
      <motion.div
        initial={{ y: -15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="text-center mb-6"
      >
        <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-2 select-none">
          So... when are you free? 👀
        </h2>
        <p className="text-zinc-400 text-sm max-w-sm mx-auto select-none leading-relaxed">
          Let's pretend we're both extremely busy and this requires serious scheduling coordinates.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} className="w-full max-w-xs md:max-w-sm space-y-6">
        {/* Date input */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs md:text-sm font-semibold text-zinc-300 select-none">
            <Calendar size={16} className="text-pink-500" />
            Pick a day 📅
          </label>
          <input
            type="date"
            min={minDateStr}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-4 py-3 rounded-xl glass-input text-zinc-200 text-sm focus:ring-2 focus:ring-pink-500/50"
            required
          />
        </div>

        {/* Time input */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs md:text-sm font-semibold text-zinc-300 select-none">
            <Clock size={16} className="text-purple-500" />
            What time? ⏰
          </label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full px-4 py-3 rounded-xl glass-input text-zinc-200 text-sm focus:ring-2 focus:ring-purple-500/50"
            required
          />
          <div className="flex justify-between items-center px-1">
            <span className="text-[10px] text-pink-400 italic select-none">
              "When should I come steal you? 👀"
            </span>
            {date && (
              <span className="text-[10px] text-zinc-500 italic select-none">
                Excellent choice. I knew you had taste. 😌
              </span>
            )}
          </div>
        </div>

        {/* Submit */}
        <motion.button
          disabled={!isValid}
          whileHover={isValid ? { scale: 1.02 } : {}}
          whileTap={isValid ? { scale: 0.98 } : {}}
          type="submit"
          className={`w-full py-3.5 font-bold rounded-xl tracking-wider text-sm transition-all select-none ${
            isValid
              ? 'bg-gradient-to-r from-pink-500 to-purple-500 hover:opacity-95 text-white shadow-[0_0_15px_rgba(219,39,119,0.3)] cursor-pointer'
              : 'bg-zinc-800/80 text-zinc-500 border border-white/5 cursor-not-allowed'
          }`}
        >
          SET THE DATE ❤️
        </motion.button>
      </form>
    </div>
  );
}
