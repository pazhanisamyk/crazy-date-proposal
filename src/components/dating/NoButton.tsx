'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';

const DEFAULT_NO_TEXTS = [
  'No 😭',
  'Are you sure? 🤔',
  'Think again! 😳',
  'Really? 💔',
  'Please? 🥺',
  "Don't do this! 😭",
  'Wrong button! ❌',
  'Nice try! 😏',
  "You can't escape love ❤️",
];

type NoButtonProps = {
  texts?: string[];
};

export default function NoButton({ texts }: NoButtonProps) {
  const noTexts = texts && texts.length > 0 ? texts : DEFAULT_NO_TEXTS;
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const positionRef = useRef({ x: 0, y: 0 });
  const [textIndex, setTextIndex] = useState(0);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const isEvadingRef = useRef(false);

  const updatePosition = useCallback((newPos: { x: number; y: number }) => {
    positionRef.current = newPos;
    setPosition(newPos);
  }, []);

  const triggerEvasion = useCallback(() => {
    if (isEvadingRef.current || !buttonRef.current) return;

    const cardElement = buttonRef.current.closest('.glass-card');
    if (!cardElement) return;

    isEvadingRef.current = true;
    setTimeout(() => {
      isEvadingRef.current = false;
    }, 320);

    const cardRect = cardElement.getBoundingClientRect();
    const btnRect = buttonRef.current.getBoundingClientRect();

    const baseLeft = btnRect.left - positionRef.current.x;
    const baseTop = btnRect.top - positionRef.current.y;

    const padding = 24;
    const rawMinX = cardRect.left + padding - baseLeft;
    const rawMaxX = cardRect.right - padding - btnRect.width - baseLeft;
    const rawMinY = cardRect.top + padding - baseTop;
    const rawMaxY = cardRect.bottom - padding - btnRect.height - baseTop;

    const minX = Math.min(rawMinX, rawMaxX);
    const maxX = Math.max(rawMinX, rawMaxX);
    const minY = Math.min(rawMinY, rawMaxY);
    const maxY = Math.max(rawMinY, rawMaxY);

    const otherButtons = Array.from(cardElement.querySelectorAll('button')).filter(
      (btn) => btn !== buttonRef.current
    );
    const otherRects = otherButtons.map((btn) => btn.getBoundingClientRect());
    const buffer = 16;

    let targetX = positionRef.current.x;
    let targetY = positionRef.current.y;
    let attempts = 0;

    while (attempts < 50) {
      const tempX = Math.random() * (maxX - minX) + minX;
      const tempY = Math.random() * (maxY - minY) + minY;

      const delta = Math.hypot(tempX - positionRef.current.x, tempY - positionRef.current.y);

      const tempLeft = baseLeft + tempX;
      const tempRight = tempLeft + btnRect.width;
      const tempTop = baseTop + tempY;
      const tempBottom = tempTop + btnRect.height;

      const overlaps = otherRects.some((rect) => {
        return !(
          tempLeft > rect.right + buffer ||
          tempRight < rect.left - buffer ||
          tempTop > rect.bottom + buffer ||
          tempBottom < rect.top - buffer
        );
      });

      if ((delta > 60 && !overlaps) || attempts === 49) {
        targetX = tempX;
        targetY = tempY;
        break;
      }
      attempts++;
    }

    updatePosition({ x: targetX, y: targetY });
    setTextIndex((prev) => (prev + 1) % noTexts.length);
  }, [noTexts.length, updatePosition]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!buttonRef.current) return;

      const rect = buttonRef.current.getBoundingClientRect();
      const btnCenterX = rect.left + rect.width / 2;
      const btnCenterY = rect.top + rect.height / 2;

      const distance = Math.hypot(e.clientX - btnCenterX, e.clientY - btnCenterY);

      if (distance < 85) {
        triggerEvasion();
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [triggerEvasion]);

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      className="px-6 py-3 min-w-[140px] text-sm md:text-base font-semibold bg-zinc-900/60 hover:bg-zinc-800/80 text-zinc-300 rounded-full border border-white/10 backdrop-blur-md shadow-lg select-none touch-none relative z-10 cursor-default"
      animate={{ x: position.x, y: position.y }}
      transition={{ type: 'spring', stiffness: 220, damping: 22 }}
      onMouseEnter={() => triggerEvasion()}
      onTouchStart={(e) => {
        e.preventDefault();
        triggerEvasion();
      }}
      onClick={(e) => {
        e.preventDefault();
        triggerEvasion();
      }}
    >
      {noTexts[textIndex % noTexts.length]}
    </motion.button>
  );
}
