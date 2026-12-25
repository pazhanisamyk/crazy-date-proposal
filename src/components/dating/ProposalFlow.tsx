'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import { DateData, DateStep, SiteConfig } from '@/types/dating';
import FloatingHearts from '@/components/dating/FloatingHearts';
import ProgressIndicator from '@/components/dating/ProgressIndicator';
import WelcomeScreen from '@/components/dating/WelcomeScreen';
import YesConfirmation from '@/components/dating/YesConfirmation';
import DatePicker from '@/components/dating/DatePicker';
import VibeSelector from '@/components/dating/VibeSelector';
import DateConfirmation from '@/components/dating/DateConfirmation';
import SealDateScreen from '@/components/dating/SealDateScreen';
import SuccessScreen from '@/components/dating/SuccessScreen';

type ProposalFlowProps = {
  initialConfig: SiteConfig;
};

const EMPTY_DATA: DateData = {
  date: '',
  time: '',
  vibes: [],
  note: '',
};

export default function ProposalFlow({ initialConfig }: ProposalFlowProps) {
  const [config, setConfig] = useState<SiteConfig>(initialConfig);
  const [step, setStep] = useState<DateStep>('welcome');
  const [dateData, setDateData] = useState<DateData>(EMPTY_DATA);

  useEffect(() => {
    let active = true;

    Promise.resolve().then(() => {
      if (!active) return;
      const savedStep = localStorage.getItem('dating_step');
      const savedData = localStorage.getItem('dating_data');
      if (savedStep) {
        const normalized = savedStep === 'payment' ? 'seal' : savedStep;
        setStep(normalized as DateStep);
      }
      if (savedData) {
        try {
          setDateData(JSON.parse(savedData));
        } catch (e) {
          console.error('Error reading storage date data', e);
        }
      }
    });

    fetch('/api/site-config', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.config) setConfig(json.config);
      })
      .catch(() => {
        // Keep server-rendered initialConfig
      });

    return () => {
      active = false;
    };
  }, []);

  const updateStep = useCallback((nextStep: DateStep) => {
    setStep(nextStep);
    localStorage.setItem('dating_step', nextStep);
  }, []);

  const updateDateData = useCallback((newData: Partial<DateData>) => {
    setDateData((prev) => {
      const updated = { ...prev, ...newData };
      localStorage.setItem('dating_data', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const handleReset = useCallback(() => {
    setStep('welcome');
    setDateData(EMPTY_DATA);
    localStorage.removeItem('dating_step');
    localStorage.removeItem('dating_data');
  }, []);

  return (
    <main className="min-h-screen w-full flex flex-col justify-center items-center p-4 md:p-6 relative z-10 overflow-hidden">
      <FloatingHearts />

      <ProgressIndicator currentStep={step} />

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
              <WelcomeScreen
                config={config.welcome}
                onYes={() => updateStep('yes-confirmation')}
              />
            )}
            {step === 'yes-confirmation' && (
              <YesConfirmation
                config={config.yesConfirmation}
                onNext={() => updateStep('date-selection')}
              />
            )}
            {step === 'date-selection' && (
              <DatePicker
                config={config.datePicker}
                initialDate={dateData.date}
                initialTime={dateData.time}
                onBack={() => updateStep('yes-confirmation')}
                onNext={(date, time) => {
                  updateDateData({ date, time });
                  updateStep('vibe-selection');
                }}
              />
            )}
            {step === 'vibe-selection' && (
              <VibeSelector
                config={config.vibeSelector}
                initialVibes={dateData.vibes}
                onBack={() => updateStep('date-selection')}
                onNext={(vibes) => {
                  updateDateData({ vibes });
                  updateStep('confirmation');
                }}
              />
            )}
            {step === 'confirmation' && (
              <DateConfirmation
                config={config.confirmation}
                vibes={config.vibeSelector.vibes}
                data={dateData}
                onBack={() => updateStep('vibe-selection')}
                onNext={(note) => {
                  updateDateData({ note });
                  updateStep('seal');
                }}
              />
            )}
            {step === 'seal' && (
              <SealDateScreen
                config={config.seal}
                vibes={config.vibeSelector.vibes}
                data={dateData}
                onConfirm={({ proposalId }) => {
                  updateDateData({ proposalId });
                  updateStep('success');
                }}
                onBack={() => updateStep('confirmation')}
              />
            )}
            {step === 'success' && (
              <SuccessScreen
                config={config.success}
                vibes={config.vibeSelector.vibes}
                data={dateData}
                onReset={handleReset}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className="mt-8 flex flex-col items-center gap-2 text-center text-[10px] text-zinc-600 select-none font-medium tracking-wide z-10">
        <p>{config.general.footerText}</p>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1 text-zinc-700 hover:text-pink-400 transition-colors"
          title="Admin Panel"
        >
          <Shield size={10} />
          <span>Admin</span>
        </Link>
      </footer>
    </main>
  );
}
