import React from 'react';
import { motion } from 'motion/react';
import { CardData, Suit, Rank } from '../types';
import { SUIT_SYMBOLS, SUIT_COLORS } from '../constants';

interface CardProps {
  card: CardData;
  isFaceUp?: boolean;
  onClick?: () => void;
  isPlayable?: boolean;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ 
  card, 
  isFaceUp = true, 
  onClick, 
  isPlayable = false,
  className = ""
}) => {
  const { suit, rank, id } = card;

  // Generate a unique image URL for each card using its ID as a seed
  const imageUrl = `https://picsum.photos/seed/${id}-us-travel/200/300`;

  return (
    <motion.div
      layout
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={isPlayable ? { y: -10, scale: 1.05 } : {}}
      onClick={isPlayable ? onClick : undefined}
      className={`
        relative w-20 h-28 sm:w-24 sm:h-36 rounded-lg shadow-md border-2 overflow-hidden
        ${isFaceUp ? 'bg-white border-slate-200' : 'bg-indigo-950 border-indigo-800'}
        ${isPlayable ? 'cursor-pointer border-emerald-400 ring-2 ring-emerald-200' : ''}
        flex flex-col items-center justify-center select-none
        ${className}
      `}
    >
      {isFaceUp ? (
        <>
          <div className={`absolute top-1 left-2 text-sm sm:text-lg font-bold ${SUIT_COLORS[suit]}`}>
            {rank}
          </div>
          <div className={`text-3xl sm:text-5xl ${SUIT_COLORS[suit]}`}>
            {SUIT_SYMBOLS[suit]}
          </div>
          <div className={`absolute bottom-1 right-2 text-sm sm:text-lg font-bold rotate-180 ${SUIT_COLORS[suit]}`}>
            {rank}
          </div>
        </>
      ) : (
        <div className="w-full h-full relative group bg-indigo-950">
          <img 
            src={imageUrl} 
            alt="Card Back"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <div className="absolute bottom-2 left-0 w-full text-center">
            <span className="text-[8px] sm:text-[10px] font-bold text-white/90 uppercase tracking-widest drop-shadow-md">
              USA TRAVEL
            </span>
          </div>
        </div>
      )}
    </motion.div>
  );
};
