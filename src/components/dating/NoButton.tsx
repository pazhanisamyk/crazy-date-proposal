'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

const NO_TEXTS = [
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

export default function NoButton() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const positionRef = useRef({ x: 0, y: 0 });
  const [textIndex, setTextIndex] = useState(0);
  
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isEvadingRef = useRef(false);

  // Sync state and ref to avoid stale event listener closures during rapid mousemove ticks
  const updatePosition = (newPos: { x: number; y: number }) => {
    positionRef.current = newPos;
    setPosition(newPos);
  };

  const triggerEvasion = (mouseX?: number, mouseY?: number) => {
    if (isEvadingRef.current || !buttonRef.current) return;

    // Find the parent glass card to keep the button fully inside
    const cardElement = buttonRef.current.closest('.glass-card');
    if (!cardElement) return;

    isEvadingRef.current = true;
    setTimeout(() => {
      isEvadingRef.current = false;
    }, 320); // Cooldown to let the spring animation settle smoothly

    const cardRect = cardElement.getBoundingClientRect();
    const btnRect = buttonRef.current.getBoundingClientRect();

    // Get the base position of the button relative to the viewport (where x:0, y:0 is)
    // We use positionRef.current to get the actual active translation without stale closure issues!
    const baseLeft = btnRect.left - positionRef.current.x;
    const baseTop = btnRect.top - positionRef.current.y;

    // Define safe padding inside the card container to prevent borders clipping
    const padding = 28;

    // Calculate boundary offsets for translation relative to base position
    const minX = cardRect.left + padding - baseLeft;
    const maxX = cardRect.right - padding - btnRect.width - baseLeft;
    const minY = cardRect.top + padding - baseTop;
    const maxY = cardRect.bottom - padding - btnRect.height - baseTop;

    // Get all other buttons in the card to avoid overlapping with them
    const otherButtons = Array.from(cardElement.querySelectorAll('button')).filter(
      (btn) => btn !== buttonRef.current
    );
    const otherRects = otherButtons.map((btn) => btn.getBoundingClientRect());
    const buffer = 16; // 16px safety buffer around other buttons

    let targetX = positionRef.current.x;
    let targetY = positionRef.current.y;
    let attempts = 0;

    // Select a random position that stays completely within card borders,
    // is at least 70px away from the current location, and doesn't overlap other buttons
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

      if ((delta > 70 && !overlaps) || attempts === 49) {
        targetX = tempX;
        targetY = tempY;
        break;
      }
      attempts++;
    }

    updatePosition({ x: targetX, y: targetY });
    setTextIndex((prev) => (prev + 1) % NO_TEXTS.length);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!buttonRef.current) return;

      const rect = buttonRef.current.getBoundingClientRect();
      const btnCenterX = rect.left + rect.width / 2;
      const btnCenterY = rect.top + rect.height / 2;

      const distance = Math.hypot(e.clientX - btnCenterX, e.clientY - btnCenterY);

      // Trigger evasion when cursor gets within 85px of button center
      if (distance < 85) {
        triggerEvasion(e.clientX, e.clientY);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []); // Empty dependency array as we read position from positionRef.current

  return (
    <motion.button
      ref={buttonRef}
      className="px-6 py-3 min-w-[140px] text-sm md:text-base font-semibold bg-zinc-900/60 hover:bg-zinc-800/80 text-zinc-300 rounded-full border border-white/10 backdrop-blur-md shadow-lg select-none touch-none relative z-10 cursor-default"
      animate={{ x: position.x, y: position.y }}
      transition={{ type: 'spring', stiffness: 220, damping: 22 }}
      onMouseEnter={(e) => triggerEvasion(e.clientX, e.clientY)}
      onTouchStart={(e) => {
        e.preventDefault();
        triggerEvasion();
      }}
      onClick={(e) => {
        e.preventDefault();
        triggerEvasion();
      }}
    >
      {NO_TEXTS[textIndex]}
    </motion.button>
  );
}
