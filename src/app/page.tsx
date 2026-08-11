'use client';

import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DateData, DateStep } from '@/types/dating';
import FloatingHearts from '@/components/dating/FloatingHearts';
import ProgressIndicator from '@/components/dating/ProgressIndicator';
import WelcomeScreen from '@/components/dating/WelcomeScreen';
import YesConfirmation from '@/components/dating/YesConfirmation';
import DatePicker from '@/components/dating/DatePicker';
import VibeSelector from '@/components/dating/VibeSelector';
import DateConfirmation from '@/components/dating/DateConfirmation';
import PaymentScreen from '@/components/dating/PaymentScreen';
import SuccessScreen from '@/components/dating/SuccessScreen';

export default function Home() {
  const [step, setStep] = useState<DateStep>('welcome');
  const [dateData, setDateData] = useState<DateData>({
    date: '',
    time: '',
    vibes: [],
  });

  // Hydrate from localStorage on client side mount
  useEffect(() => {
    const savedStep = localStorage.getItem('dating_step');
    const savedData = localStorage.getItem('dating_data');
    if (savedStep) setStep(savedStep as DateStep);
    if (savedData) {
      try {
        setDateData(JSON.parse(savedData));
      } catch (e) {
        console.error("Error reading storage date data", e);
      }
    }
  }, []);

  const updateStep = (nextStep: DateStep) => {
    setStep(nextStep);
    localStorage.setItem('dating_step', nextStep);
  };

  const updateDateData = (newData: Partial<DateData>) => {
    setDateData((prev) => {
      const updated = { ...prev, ...newData };
      localStorage.setItem('dating_data', JSON.stringify(updated));
      return updated;
    });
  };

  const handleReset = () => {
    setStep('welcome');
    setDateData({ date: '', time: '', vibes: [] });
    localStorage.removeItem('dating_step');
    localStorage.removeItem('dating_data');
  };

  return (
    <main className="min-h-screen w-full flex flex-col justify-center items-center p-4 md:p-6 relative z-10 overflow-hidden">
      {/* Background drifting hearts */}
      <FloatingHearts />

      {/* Unified Progress tracker */}
      <ProgressIndicator currentStep={step} />

      {/* Main glass proposal wrapper card */}
      <div className="w-full max-w-lg glass-card rounded-3xl relative z-10 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-pink-500/10 p-5 md:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
          >
            {step === 'welcome' && (
              <WelcomeScreen onYes={() => updateStep('yes-confirmation')} />
            )}
            {step === 'yes-confirmation' && (
              <YesConfirmation onNext={() => updateStep('date-selection')} />
            )}
            {step === 'date-selection' && (
              <DatePicker
                initialDate={dateData.date}
                initialTime={dateData.time}
                onNext={(date, time) => {
                  updateDateData({ date, time });
                  updateStep('vibe-selection');
                }}
              />
            )}
            {step === 'vibe-selection' && (
              <VibeSelector
                initialVibes={dateData.vibes}
                onNext={(vibes) => {
                  updateDateData({ vibes });
                  updateStep('confirmation');
                }}
              />
            )}
            {step === 'confirmation' && (
              <DateConfirmation
                data={dateData}
                onNext={() => updateStep('payment')}
              />
            )}
            {step === 'payment' && (
              <PaymentScreen
                data={dateData}
                onConfirm={() => updateStep('success')}
                onBack={() => updateStep('confirmation')}
              />
            )}
            {step === 'success' && (
              <SuccessScreen data={dateData} onReset={handleReset} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className="mt-8 text-center text-[10px] text-zinc-600 select-none font-medium tracking-wide">
        "Someone put way too much effort into asking one person on a date." 😌💖
      </footer>
    </main>
  );
}
