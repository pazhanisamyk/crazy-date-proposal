'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HeartHandshake, ArrowLeft, Loader2, CheckCircle2, Sparkles, Check } from 'lucide-react';
import { DateData, SiteConfig, VibeOption } from '@/types/dating';
import {
  formatDisplayDate,
  formatDisplayTime,
  getSelectedVibes,
} from '@/lib/defaultSiteConfig';

type SealDateScreenProps = {
  config: SiteConfig['seal'];
  vibes: VibeOption[];
  data: DateData;
  onConfirm: (result: { proposalId?: string }) => void;
  onBack: () => void;
};

export default function SealDateScreen({
  config,
  vibes,
  data,
  onConfirm,
  onBack,
}: SealDateScreenProps) {
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [isSealed, setIsSealed] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  const rafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);
  const pointerDownTimeRef = useRef<number>(0);
  const autoFillingRef = useRef(false);
  const submittedRef = useRef(false);
  const savedResultRef = useRef<{ proposalId?: string } | null>(null);

  const selectedItems = getSelectedVibes(data.vibes, vibes);
  const processingSteps =
    config.processingSteps.length > 0
      ? config.processingSteps
      : ['Stamping the Official Date Treaty...', 'Officially sealed with love ❤️'];

  const triggerSealCompletion = useCallback(() => {
    if (isSealed) return;
    setIsSealed(true);
    setStepIndex(0);
    submittedRef.current = false;
    savedResultRef.current = null;

    fetch('/api/proposals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: data.date,
        time: data.time,
        vibes: data.vibes,
        note: data.note || '',
      }),
    })
      .then((res) => res.json())
      .then((json) => {
        savedResultRef.current = {
          proposalId: json?.proposal?._id,
        };
      })
      .catch(() => {
        savedResultRef.current = {};
      });
  }, [data.date, data.note, data.time, data.vibes, isSealed]);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const runFillAnimation = useCallback(
    (startProgress: number, durationMs: number) => {
      stopAnimation();
      const startTime = performance.now();
      holdStartRef.current = startTime;

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const next = Math.min(100, startProgress + (elapsed / durationMs) * (100 - startProgress));
        setHoldProgress(next);

        if (next >= 100) {
          stopAnimation();
          setIsHolding(false);
          autoFillingRef.current = false;
          triggerSealCompletion();
          return;
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [stopAnimation, triggerSealCompletion]
  );

  const handlePointerDown = () => {
    if (isSealed || autoFillingRef.current) return;
    pointerDownTimeRef.current = performance.now();
    setIsHolding(true);
    runFillAnimation(holdProgress, 850);
  };

  const handlePointerUpOrLeave = (isTapRelease: boolean) => {
    if (isSealed || autoFillingRef.current) return;
    const heldMs = performance.now() - pointerDownTimeRef.current;

    // Quick tap smoothly completes the seal animation so desktop clicks and mobile taps both work effortlessly
    if (isTapRelease && heldMs < 220) {
      autoFillingRef.current = true;
      runFillAnimation(holdProgress, 450);
      return;
    }

    stopAnimation();
    setIsHolding(false);
    setHoldProgress(0);
  };

  useEffect(() => {
    return () => stopAnimation();
  }, [stopAnimation]);

  useEffect(() => {
    if (!isSealed) return;

    if (stepIndex < processingSteps.length - 1) {
      const timer = setTimeout(() => {
        setStepIndex((prev) => prev + 1);
      }, 1150);
      return () => clearTimeout(timer);
    } else if (!submittedRef.current) {
      const timer = setTimeout(() => {
        submittedRef.current = true;
        onConfirm(savedResultRef.current || {});
      }, 950);
      return () => clearTimeout(timer);
    }
  }, [isSealed, stepIndex, processingSteps.length, onConfirm]);

  return (
    <div className="flex flex-col items-center justify-center p-4 md:p-6 min-h-[380px]">
      <AnimatePresence mode="wait">
        {!isSealed ? (
          <motion.div
            key="treaty"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="w-full flex flex-col items-center"
          >
            <div className="text-center mb-5">
              <h2 className="text-3xl font-extrabold text-white mb-2 select-none text-glow">
                {config.headline}
              </h2>
              <p className="text-zinc-400 text-xs md:text-sm max-w-sm mx-auto select-none leading-relaxed">
                {config.subtitle}
              </p>
            </div>

            {/* Official Date Treaty Card */}
            <div className="w-full max-w-sm bg-gradient-to-br from-zinc-900/90 to-black/90 border border-pink-500/25 rounded-2xl p-5 mb-5 shadow-xl relative overflow-hidden glass-card">
              <div className="absolute -top-6 -right-6 w-28 h-28 bg-pink-500/15 rounded-full blur-2xl pointer-events-none" />

              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-sm font-extrabold text-pink-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles size={14} className="text-pink-400" />
                    {config.treatyTitle}
                  </h3>
                  <p className="text-[10px] text-zinc-400 italic mt-0.5">
                    {config.treatySubtitle}
                  </p>
                </div>
                <HeartHandshake className="text-pink-500 shrink-0" size={24} />
              </div>

              {/* Date summary */}
              <div className="border-t border-b border-white/10 py-3 my-3 space-y-2 text-xs text-zinc-300">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Date:</span>
                  <span className="font-bold text-zinc-100">{formatDisplayDate(data.date)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Time:</span>
                  <span className="font-bold text-zinc-100">{formatDisplayTime(data.time)}</span>
                </div>
                <div className="flex justify-between items-start gap-2">
                  <span className="text-zinc-500 shrink-0">Vibes:</span>
                  <span className="font-semibold text-pink-300 text-right">
                    {selectedItems.map((v) => v.name).join(', ')}
                  </span>
                </div>
              </div>

              {/* Pinky Promise Clauses */}
              <div className="space-y-2 pt-1">
                <p className="text-[10px] uppercase tracking-wider font-extrabold text-zinc-400">
                  Pinky Promise Clauses
                </p>
                <ul className="space-y-1.5">
                  {config.promises.map((promise, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-zinc-200">
                      <span className="mt-0.5 w-4 h-4 rounded-full bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-pink-400 shrink-0">
                        <Check size={10} strokeWidth={3} />
                      </span>
                      <span className="leading-snug">{promise}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Interactive Hold-to-Seal Button */}
            <div className="w-full max-w-sm space-y-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onPointerDown={handlePointerDown}
                onPointerUp={() => handlePointerUpOrLeave(true)}
                onPointerCancel={() => handlePointerUpOrLeave(false)}
                onPointerLeave={() => {
                  if (isHolding) handlePointerUpOrLeave(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    autoFillingRef.current = true;
                    runFillAnimation(holdProgress, 450);
                  }
                }}
                className="relative w-full py-4 rounded-2xl overflow-hidden bg-zinc-900 border border-pink-500/40 text-white font-extrabold tracking-wider text-sm shadow-[0_0_20px_rgba(219,39,119,0.25)] cursor-pointer select-none touch-none"
              >
                {/* Animated fill background */}
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 transition-[width] duration-75"
                  style={{ width: `${holdProgress}%` }}
                />
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {holdProgress > 0
                    ? `SEALING PROMISE... ${Math.round(holdProgress)}%`
                    : config.buttonText}
                </span>
              </motion.button>

              <p className="text-[10px] text-zinc-500 italic text-center select-none">
                {config.holdHint}
              </p>

              <button
                type="button"
                onClick={onBack}
                className="w-full py-2 text-zinc-400 hover:text-white font-semibold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <ArrowLeft size={14} /> GO BACK
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="sealing"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="w-full max-w-sm bg-white/5 border border-pink-500/20 rounded-2xl p-8 flex flex-col items-center justify-center text-center glass-card min-h-[300px]"
          >
            {stepIndex === processingSteps.length - 1 ? (
              <motion.div
                initial={{ scale: 1.8, rotate: -18, opacity: 0 }}
                animate={{ scale: 1, rotate: -6, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                className="mb-5 flex flex-col items-center"
              >
                <CheckCircle2
                  size={54}
                  className="text-emerald-400 drop-shadow-[0_0_12px_rgba(52,211,153,0.55)] mb-3"
                />
                <span className="px-4 py-1.5 rounded-lg border-2 border-pink-500/80 text-pink-400 font-black text-xs tracking-widest uppercase shadow-[0_0_18px_rgba(236,72,153,0.35)]">
                  {config.stampText}
                </span>
              </motion.div>
            ) : (
              <Loader2 className="animate-spin text-pink-500 mb-6" size={52} />
            )}

            <h3 className="text-lg font-bold text-zinc-100 mb-2">Sealing Our Date</h3>

            <div className="h-10 flex items-center justify-center">
              <motion.p
                key={stepIndex}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="text-sm font-semibold text-pink-400 italic"
              >
                {processingSteps[stepIndex]}
              </motion.p>
            </div>

            <div className="w-full bg-white/5 h-1.5 rounded-full mt-8 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-pink-500 to-purple-500"
                initial={{ width: '0%' }}
                animate={{ width: `${((stepIndex + 1) / processingSteps.length) * 100}%` }}
                transition={{ duration: 0.35 }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
