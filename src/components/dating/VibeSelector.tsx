'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ArrowLeft, Shuffle } from 'lucide-react';
import { SiteConfig, VibeOption } from '@/types/dating';
import { DEFAULT_VIBE_OPTIONS } from '@/lib/defaultSiteConfig';

export const VIBE_OPTIONS: VibeOption[] = DEFAULT_VIBE_OPTIONS;

type VibeSelectorProps = {
  config: SiteConfig['vibeSelector'];
  onNext: (selectedVibes: string[]) => void;
  onBack?: () => void;
  initialVibes?: string[];
};

export default function VibeSelector({
  config,
  onNext,
  onBack,
  initialVibes = [],
}: VibeSelectorProps) {
  const activeVibes = config.vibes.filter((v) => v.enabled !== false);
  const validInitial = initialVibes.filter((id) => activeVibes.some((v) => v.id === id));
  const [selected, setSelected] = useState<string[]>(validInitial);

  const toggleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );
  };

  const handleSurprisePick = () => {
    if (activeVibes.length === 0) return;
    const pool = [...activeVibes].sort(() => Math.random() - 0.5);
    const count = Math.min(3, pool.length);
    setSelected(pool.slice(0, count).map((v) => v.id));
  };

  const handleNext = () => {
    if (selected.length > 0) {
      onNext(selected);
    }
  };

  return (
    <div className="flex flex-col items-center p-2 md:p-4">
      <motion.div
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-5"
      >
        <h2 className="text-3xl font-extrabold text-white mb-2 select-none">
          {config.headline}
        </h2>
        <p className="text-zinc-400 text-sm max-w-sm mx-auto select-none">
          {config.subtitle}
        </p>
      </motion.div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full max-w-lg max-h-[300px] overflow-y-auto px-2 py-3 mb-4 border border-white/5 bg-black/20 rounded-2xl">
        {activeVibes.map((option) => {
          const isSelected = selected.includes(option.id);
          return (
            <motion.div
              key={option.id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleSelect(option.id)}
              className={`relative rounded-xl overflow-hidden cursor-pointer aspect-square glass-card select-none group transition-all duration-300 border ${
                isSelected
                  ? 'border-pink-500 ring-2 ring-pink-500/20 shadow-[0_0_15px_rgba(219,39,119,0.3)]'
                  : 'border-white/5'
              }`}
            >
              <img
                src={option.image || '/assets/surprise_me.jpg'}
                alt={option.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-55 group-hover:opacity-80"
                loading="lazy"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-2.5">
                <span className="text-white text-xs font-bold leading-tight">
                  {option.name}
                </span>
              </div>

              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-pink-500 flex items-center justify-center text-white"
                >
                  <Check size={11} strokeWidth={4} />
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Live selection status & quick surprise button */}
      <div className="w-full max-w-lg flex items-center justify-between px-4 py-2.5 mb-5 rounded-xl bg-white/5 border border-white/10 text-xs">
        <span className="text-zinc-300 font-semibold">
          {selected.length === 0
            ? 'Pick at least 1 vibe ✨'
            : `${selected.length} ${selected.length === 1 ? 'vibe' : 'vibes'} locked in ❤️`}
        </span>
        <button
          type="button"
          onClick={handleSurprisePick}
          className="inline-flex items-center gap-1.5 text-[11px] font-bold text-pink-400 hover:text-pink-300 transition-colors cursor-pointer"
        >
          <Shuffle size={12} />
          Pick for me
        </button>
      </div>

      <div className="w-full max-w-xs space-y-2.5">
        <motion.button
          disabled={selected.length === 0}
          whileHover={selected.length > 0 ? { scale: 1.02 } : {}}
          whileTap={selected.length > 0 ? { scale: 0.98 } : {}}
          onClick={handleNext}
          className={`w-full py-3 font-bold rounded-xl tracking-wider text-sm transition-all select-none ${
            selected.length > 0
              ? 'bg-gradient-to-r from-pink-500 to-purple-500 hover:opacity-95 text-white shadow-[0_0_15px_rgba(219,39,119,0.3)] cursor-pointer'
              : 'bg-zinc-800 text-zinc-500 border border-white/5 cursor-not-allowed'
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
            <ArrowLeft size={13} /> CHANGE DATE & TIME
          </button>
        )}

        {selected.length > 0 && (
          <p className="text-[10px] text-zinc-500 italic text-center select-none">
            {config.footerQuote}
          </p>
        )}
      </div>
    </div>
  );
}
