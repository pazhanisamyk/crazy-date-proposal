'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DateData } from '@/types/dating';
import { CreditCard, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { VIBE_OPTIONS } from './VibeSelector';

type PaymentScreenProps = {
  data: DateData;
  onConfirm: () => void;
  onBack: () => void;
};

const PROCESSING_STEPS = [
  "Connecting to extremely serious date authorities...",
  "Checking romantic eligibility...",
  "Calculating compatibility...",
  "Payment approved ❤️"
];

export default function PaymentScreen({ data, onConfirm, onBack }: PaymentScreenProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  const selectedVibeNames = data.vibes.map(
    (id) => VIBE_OPTIONS.find((v) => v.id === id)?.name || id
  ).join(', ');

  const handlePay = () => {
    setIsProcessing(true);
    setStepIndex(0);
  };

  useEffect(() => {
    if (!isProcessing) return;

    if (stepIndex < PROCESSING_STEPS.length - 1) {
      const timer = setTimeout(() => {
        setStepIndex((prev) => prev + 1);
      }, 1500);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        onConfirm();
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [isProcessing, stepIndex]);

  return (
    <div className="flex flex-col items-center justify-center p-4 md:p-6 min-h-[380px]">
      <AnimatePresence mode="wait">
        {!isProcessing ? (
          <motion.div
            key="details"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="w-full flex flex-col items-center"
          >
            <div className="text-center mb-6">
              <h2 className="text-3xl font-extrabold text-white mb-2 select-none text-glow">
                One Small Fee 💸
              </h2>
              <p className="text-zinc-400 text-xs md:text-sm max-w-sm mx-auto select-none leading-relaxed">
                To confirm your acceptance of this date, please complete the following transaction. Totally normal. Everyone does this. Trust me. 😌
              </p>
            </div>

            {/* Payment card */}
            <div className="w-full max-w-sm bg-gradient-to-br from-zinc-900 to-black border border-pink-500/20 rounded-2xl p-6 mb-6 shadow-xl relative overflow-hidden glass-card">
              <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/10 rounded-full blur-2xl" />
              
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Date Agreement</h3>
                  <p className="text-[10px] text-zinc-500 italic mt-0.5">One-time fee • Non-refundable • Absolutely worth it ❤️</p>
                </div>
                <CreditCard className="text-pink-500" size={24} />
              </div>

              <div className="border-t border-b border-white/5 py-4 my-4 space-y-2.5 text-xs text-zinc-300">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Date coordinate:</span>
                  <span className="font-semibold text-zinc-200">{data.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Time slot:</span>
                  <span className="font-semibold text-zinc-200">{data.time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Selected vibe(s):</span>
                  <span className="font-semibold text-zinc-200 text-right max-w-[200px] truncate">{selectedVibeNames}</span>
                </div>
              </div>

              <div className="flex justify-between items-baseline mt-4">
                <span className="text-zinc-400 text-xs font-semibold">Total Amount:</span>
                <span className="text-3xl font-black text-pink-500 text-glow">₹200</span>
              </div>

              <p className="text-[9px] text-zinc-500 mt-4 leading-relaxed italic text-center select-none">
                Disclaimer: Don't worry. ₹200 is basically emotional insurance.
              </p>
            </div>

            {/* Action buttons */}
            <div className="w-full max-w-sm space-y-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handlePay}
                className="w-full py-3.5 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 text-white font-extrabold rounded-xl tracking-wider text-sm shadow-[0_0_15px_rgba(219,39,119,0.3)] cursor-pointer"
              >
                PAY ₹200 & CONFIRM ❤️
              </motion.button>
              
              <button
                onClick={onBack}
                className="w-full py-2.5 text-zinc-400 hover:text-white font-semibold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <ArrowLeft size={14} /> GO BACK
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="processing"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="w-full max-w-sm bg-white/5 border border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center text-center glass-card min-h-[300px]"
          >
            {stepIndex === PROCESSING_STEPS.length - 1 ? (
              <motion.div
                initial={{ scale: 0.5 }}
                animate={{ scale: [1, 1.2, 1] }}
                className="text-emerald-400 mb-6"
              >
                <CheckCircle2 size={56} className="drop-shadow-[0_0_10px_rgba(52,211,153,0.5)]" />
              </motion.div>
            ) : (
              <Loader2 className="animate-spin text-pink-500 mb-6" size={56} />
            )}

            <h3 className="text-lg font-bold text-zinc-200 mb-2">Simulating Secure Payment</h3>
            
            <div className="h-10 flex items-center justify-center">
              <motion.p
                key={stepIndex}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="text-sm font-semibold text-pink-400 italic"
              >
                {PROCESSING_STEPS[stepIndex]}
              </motion.p>
            </div>

            <div className="w-full bg-white/5 h-1.5 rounded-full mt-8 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-pink-500 to-purple-500"
                initial={{ width: '0%' }}
                animate={{ width: `${((stepIndex + 1) / PROCESSING_STEPS.length) * 100}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
