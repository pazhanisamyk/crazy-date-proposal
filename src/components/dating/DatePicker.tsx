'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, ArrowLeft } from 'lucide-react';
import { SiteConfig } from '@/types/dating';

type DatePickerProps = {
  config: SiteConfig['datePicker'];
  onNext: (date: string, time: string) => void;
  onBack?: () => void;
  initialDate?: string;
  initialTime?: string;
};

const emptySubscribe = () => () => {};

function getTodayDateString(): string {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export default function DatePicker({
  config,
  onNext,
  onBack,
  initialDate = '',
  initialTime = '',
}: DatePickerProps) {
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState(initialTime);
  const minDateStr = useSyncExternalStore(emptySubscribe, getTodayDateString, () => '');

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
          {config.headline}
        </h2>
        <p className="text-zinc-400 text-sm max-w-sm mx-auto select-none leading-relaxed">
          {config.subtitle}
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} className="w-full max-w-xs md:max-w-sm space-y-6">
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs md:text-sm font-semibold text-zinc-300 select-none">
            <Calendar size={16} className="text-pink-500" />
            {config.dateLabel}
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

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs md:text-sm font-semibold text-zinc-300 select-none">
            <Clock size={16} className="text-purple-500" />
            {config.timeLabel}
          </label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full px-4 py-3 rounded-xl glass-input text-zinc-200 text-sm focus:ring-2 focus:ring-purple-500/50"
            required
          />
          <div className="flex justify-between items-center gap-2 px-1">
            <span className="text-[10px] text-pink-400 italic select-none">
              {config.hintText}
            </span>
            {date && (
              <span className="text-[10px] text-zinc-500 italic select-none text-right">
                {config.selectedHintText}
              </span>
            )}
          </div>
        </div>

        <div className="space-y-2.5">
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
            {config.buttonText}
          </motion.button>

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="w-full py-2 text-zinc-500 hover:text-zinc-200 font-semibold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <ArrowLeft size={13} /> GO BACK
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
