'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Calendar,
  Clock,
  RotateCcw,
  Copy,
  Check,
  CalendarPlus,
  HeartHandshake,
} from 'lucide-react';
import { DateData, SiteConfig, VibeOption } from '@/types/dating';
import {
  formatDisplayDate,
  formatDisplayTime,
  getSelectedVibes,
} from '@/lib/defaultSiteConfig';
import Confetti from './Confetti';

type SuccessScreenProps = {
  config: SiteConfig['success'];
  vibes: VibeOption[];
  data: DateData;
  onReset: () => void;
};

export default function SuccessScreen({
  config,
  vibes,
  data,
  onReset,
}: SuccessScreenProps) {
  const [copied, setCopied] = useState(false);

  const selectedItems = getSelectedVibes(data.vibes, vibes);
  const formattedDate = formatDisplayDate(data.date);
  const formattedTime = formatDisplayTime(data.time);

  const handleCopySummary = async () => {
    const lines = [
      '💖 OFFICIAL DATE PASS 💖',
      `📅 Date: ${formattedDate}`,
      `⏰ Time: ${formattedTime}`,
      `✨ Vibes: ${selectedItems.map((i) => i.name).join(', ')}`,
      data.note ? `📝 Note: ${data.note}` : '',
      '🤝 Status: Pinky Promise Sealed ❤️',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const googleCalendarUrl = useMemo(() => {
    if (!data.date || !data.time) return '';
    const [year, month, day] = data.date.split('-').map(Number);
    const [hh, mm] = data.time.split(':').map(Number);
    if ([year, month, day, hh, mm].some((n) => Number.isNaN(n))) return '';

    const pad = (n: number) => String(n).padStart(2, '0');
    const formatCalStamp = (d: Date) =>
      `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;

    const startDate = new Date(year, month - 1, day, hh, mm);
    const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000);

    const details = [
      `Selected Vibes: ${selectedItems.map((i) => i.name).join(', ')}`,
      data.note ? `Note: ${data.note}` : '',
      'Status: Official Pinky Promise Sealed ❤️',
    ]
      .filter(Boolean)
      .join('\n');

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: 'Our Confirmed Date ❤️',
      dates: `${formatCalStamp(startDate)}/${formatCalStamp(endDate)}`,
      details,
    });

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }, [data.date, data.time, data.note, selectedItems]);

  return (
    <div className="flex flex-col items-center justify-center text-center p-4 md:p-6 min-h-[380px]">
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
        {config.headline}
      </motion.h2>

      <motion.p
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.35 }}
        className="text-zinc-300 text-sm md:text-base max-w-xs mx-auto mb-6 select-none font-medium leading-relaxed"
      >
        {config.subtitle}
      </motion.p>

      {/* VIP Date Pass */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5 }}
        className="w-full max-w-xs bg-white/5 border border-pink-500/25 rounded-2xl p-5 mb-5 text-left space-y-3 relative overflow-hidden glass-card"
      >
        <div className="flex items-center justify-between border-b border-dashed border-white/15 pb-3">
          <span className="text-[10px] font-black uppercase tracking-widest text-pink-400">
            Official VIP Date Pass
          </span>
          <Sparkles size={15} className="text-pink-400 animate-pulse" />
        </div>

        <div className="flex items-center gap-2.5">
          <Calendar size={14} className="text-pink-500" />
          <span className="text-xs font-bold text-zinc-200">{formattedDate}</span>
        </div>

        <div className="flex items-center gap-2.5">
          <Clock size={14} className="text-purple-500" />
          <span className="text-xs font-bold text-zinc-200">{formattedTime}</span>
        </div>

        <div className="text-xs border-t border-white/5 pt-3 text-zinc-400 leading-relaxed space-y-1.5">
          <span className="font-bold text-pink-400 block">Locked-in Vibes:</span>
          <div className="flex flex-wrap gap-1.5">
            {selectedItems.map((item) => (
              <span
                key={item.id}
                className="px-2.5 py-0.5 rounded-full bg-pink-500/15 border border-pink-500/25 text-[11px] font-semibold text-pink-200"
              >
                {item.name}
              </span>
            ))}
          </div>
        </div>

        {data.note && (
          <div className="text-[11px] border-t border-white/5 pt-2.5 text-zinc-300 italic">
            Note: &ldquo;{data.note}&rdquo;
          </div>
        )}

        <div className="border-t border-dashed border-white/15 pt-3 flex items-center justify-between">
          <span className="text-[11px] text-zinc-400 flex items-center gap-1.5">
            <HeartHandshake size={13} className="text-emerald-400" />
            Treaty Status
          </span>
          <span className="text-[11px] font-black text-emerald-400 uppercase tracking-wider">
            Sealed ❤️
          </span>
        </div>

        {data.proposalId && (
          <p className="text-[9px] text-zinc-500 font-mono truncate">
            Pass ID: {data.proposalId}
          </p>
        )}
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="text-[11px] text-zinc-400 italic mb-6 select-none max-w-xs font-bold"
      >
        {config.quote}
      </motion.p>

      <div className="flex flex-wrap items-center justify-center gap-2.5 mb-5">
        <button
          type="button"
          onClick={handleCopySummary}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-200 transition-colors cursor-pointer"
        >
          {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
          {copied ? 'COPIED!' : 'COPY PASS'}
        </button>

        {googleCalendarUrl && (
          <a
            href={googleCalendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-200 transition-colors cursor-pointer"
          >
            <CalendarPlus size={13} className="text-pink-400" />
            ADD TO GOOGLE CALENDAR
          </a>
        )}
      </div>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onReset}
        className="flex items-center gap-2 px-6 py-3 bg-zinc-950/80 hover:bg-zinc-900 border border-white/10 text-zinc-300 font-bold rounded-full text-xs transition-all cursor-pointer"
      >
        <RotateCcw size={12} /> {config.resetButtonText}
      </motion.button>
    </div>
  );
}
