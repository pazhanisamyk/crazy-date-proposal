'use client';

import React from 'react';
import { DateStep } from '@/types/dating';
import { motion } from 'framer-motion';

type ProgressIndicatorProps = {
  currentStep: DateStep;
};

const steps: { key: DateStep[]; label: string; icon: string }[] = [
  { key: ['welcome', 'yes-confirmation'], label: 'Question', icon: '❤️' },
  { key: ['date-selection'], label: 'Date', icon: '📅' },
  { key: ['vibe-selection'], label: 'Vibe', icon: '🍕' },
  { key: ['confirmation'], label: 'Confirm', icon: '💌' },
  { key: ['payment', 'success'], label: 'Agreement', icon: '💸' },
];

export default function ProgressIndicator({ currentStep }: ProgressIndicatorProps) {
  const activeIndex = steps.findIndex((step) => step.key.includes(currentStep));

  return (
    <div className="w-full max-w-md mx-auto mb-8 px-4 select-none">
      <div className="flex justify-between items-center relative">
        {/* Track Wrapper */}
        <div className="absolute left-[18px] right-[18px] top-[18px] -translate-y-1/2 h-[2px] z-0 pointer-events-none">
          {/* Track Line */}
          <div className="w-full h-full bg-white/10" />

          {/* Animated Progress Fill */}
          <motion.div
            className="absolute left-0 top-0 h-full bg-gradient-to-r from-pink-500 to-purple-500"
            initial={{ width: '0%' }}
            animate={{
              width: activeIndex >= 0 ? `${(activeIndex / (steps.length - 1)) * 100}%` : '0%',
            }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
          />
        </div>

        {steps.map((step, idx) => {
          const isActive = step.key.includes(currentStep);
          const isCompleted = steps.findIndex((s) => s.key.includes(currentStep)) > idx;

          return (
            <div key={idx} className="flex flex-col items-center z-10">
              <motion.div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-base transition-colors duration-300 ${isActive
                    ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-[0_0_15px_rgba(236,72,153,0.5)] border border-pink-400'
                    : isCompleted
                      ? 'bg-pink-600/50 text-white border border-pink-500/30'
                      : 'bg-zinc-900/90 text-zinc-500 border border-white/5'
                  }`}
                animate={{
                  scale: isActive ? 1.12 : 1.0,
                }}
              >
                <span>{step.icon}</span>
              </motion.div>
              <span
                className={`text-[10px] mt-1.5 font-medium tracking-wide uppercase transition-colors duration-300 ${isActive ? 'text-pink-400 font-bold' : isCompleted ? 'text-zinc-300' : 'text-zinc-500'
                  }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
