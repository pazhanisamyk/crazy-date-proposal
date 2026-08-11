'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

type VibeOption = {
  id: string;
  name: string;
  image: string;
};

export const VIBE_OPTIONS: VibeOption[] = [
  { id: 'pani-poori', name: 'Pani Poori 😋', image: 'https://png.pngtree.com/png-clipart/20250128/original/pngtree-indian-street-food-pani-puri-golgappa-round-hd-image-png-image_20349512.png' },
  { id: 'kaalan', name: 'Roadside Kaalan 🍄', image: 'https://hemamagesh.com/wp-content/uploads/2021/06/featured-4jpg.jpg' },
  { id: 'fried-rice', name: 'Fried Rice 🍚', image: 'https://www.tilda.com/en-in/wp-content/uploads/sites/21/2021/05/chicken-fried-rice-low-res-2.png' },
  { id: 'coffee', name: 'Coffee ☕', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSyw76QFPnckbtArkBtlTJ22Okl_uT8eauIZK4sV8VOgDLSC5PCxIcOPVQu&s=10' },
  { id: 'pizza', name: 'Pizza 🍕', image: 'https://static.wixstatic.com/media/597497_39dfa709d3d845eeaf43eb692e93b31b~mv2.jpg/v1/fill/w_6240,h_4160,al_c,q_90/Pepperoni%20Pizza_1_compressed.jpg' },
  { id: 'chocolate', name: 'Chocolate 🍫', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRdrQl4-lFfs2ZIt4KakvGxJrtP-doC_zY_VxnJQK51tv3VnW8DzCpqgYzp&s=10' },
  { id: 'biscuit', name: 'Biscuit 🍪', image: 'https://bakewithshivesh.com/wp-content/uploads/2024/02/IMG_5707.jpg' },
  { id: 'ice-cream', name: 'Ice Cream 🍦', image: 'https://i0.wp.com/www.queenofmykitchen.com/wp-content/uploads/2016/06/New-51.jpg?ssl=1' },
  { id: 'burger', name: 'Burger 🍔', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSBXOAbWP3IkZrbNxJVPNsig3QyrZH4JC2sFMt0obb_LUUVVkyxqO1nE_fx&s=10' },
  { id: 'momos', name: 'Momos 🥟', image: 'https://dms.mydukaan.io/original/jpeg/4338846/1f4ed201-cae3-41e6-90b8-319709966f5f/chicken-momo-3b453671-d5a3-45c5-8494-92847dedc6b3.jpeg' },
  { id: 'movie', name: 'Movie 🎬', image: 'https://originserver-static1-uat.pvrcinemas.com/pvrcms/qa/paymodes/company_83289_LbeEVnRZ.png' },
  { id: 'long-drive', name: 'Long Drive 🏍️', image: 'https://www.bikewale.com/n/cw/ec/145655/x440-right-side-view-16.png?isig=0' },
  { id: 'beach-walk', name: 'Beach Walk 🌊', image: 'https://deea5f37acb81f8c11a0-e1b5c6fca8c8b75d961e21f3e05d43ba.ssl.cf1.rackcdn.com/u/_blog/beach-lovers-in-finest-punta-cana.jpg' },
  { id: 'surprise-me', name: 'Surprise Me 🎁', image: 'https://www.fnp.com/images/pr/x/v20240115154642/heart-full-of-goodies-gift-box_1.jpg' },
];

type VibeSelectorProps = {
  onNext: (selectedVibes: string[]) => void;
  initialVibes?: string[];
};

export default function VibeSelector({ onNext, initialVibes = [] }: VibeSelectorProps) {
  const [selected, setSelected] = useState<string[]>(initialVibes);

  const toggleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );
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
        className="text-center mb-6"
      >
        <h2 className="text-3xl font-extrabold text-white mb-2 select-none">
          What are we feeling? 😋
        </h2>
        <p className="text-zinc-400 text-sm max-w-sm mx-auto select-none">
          Pick your vibe. You can choose one or multiple!
        </p>
      </motion.div>

      {/* Vibes scrollable grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full max-w-lg max-h-[300px] overflow-y-auto px-2 py-3 mb-6 border border-white/5 bg-black/20 rounded-2xl">
        {VIBE_OPTIONS.map((option) => {
          const isSelected = selected.includes(option.id);
          return (
            <motion.div
              key={option.id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleSelect(option.id)}
              className={`relative rounded-xl overflow-hidden cursor-pointer aspect-square glass-card select-none group transition-all duration-300 border ${isSelected
                ? 'border-pink-500 ring-2 ring-pink-500/20 shadow-[0_0_15px_rgba(219,39,119,0.3)]'
                : 'border-white/5'
                }`}
            >
              {/* Image */}
              <img
                src={option.image}
                alt={option.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-50 group-hover:opacity-75"
                loading="lazy"
              />

              {/* Overlay Text */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-2.5">
                <span className="text-white text-xs font-bold leading-tight">
                  {option.name}
                </span>
              </div>

              {/* Checkmark */}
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

      <div className="w-full max-w-xs space-y-3">
        <motion.button
          disabled={selected.length === 0}
          whileHover={selected.length > 0 ? { scale: 1.02 } : {}}
          whileTap={selected.length > 0 ? { scale: 0.98 } : {}}
          onClick={handleNext}
          className={`w-full py-3 font-bold rounded-xl tracking-wider text-sm transition-all select-none ${selected.length > 0
            ? 'bg-gradient-to-r from-pink-500 to-purple-500 hover:opacity-95 text-white shadow-[0_0_15px_rgba(219,39,119,0.3)] cursor-pointer'
            : 'bg-zinc-800 text-zinc-500 border border-white/5 cursor-not-allowed'
            }`}
        >
          THAT'S THE VIBE ❤️
        </motion.button>
        {selected.length > 0 && (
          <p className="text-[10px] text-zinc-500 italic text-center select-none">
            "Okay, this is getting serious."
          </p>
        )}
      </div>
    </div>
  );
}
