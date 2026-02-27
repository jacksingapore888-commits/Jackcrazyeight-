import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameStatus } from '../types';

interface MascotProps {
  status: GameStatus;
  turn: 'player' | 'ai';
  message: string;
}

export const Mascot: React.FC<MascotProps> = ({ status, turn, message }) => {
  // Determine mascot expression based on game state
  const getExpression = () => {
    if (status === 'player_won') return '◕‿◕';
    if (status === 'ai_won') return '⊙﹏⊙';
    if (turn === 'ai') return '●_●';
    return '•‿•';
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      className="fixed bottom-24 right-8 z-40 hidden lg:flex flex-col items-end gap-3 pointer-events-none"
    >
      {/* Speech Bubble */}
      <AnimatePresence mode="wait">
        <motion.div
          key={message}
          initial={{ opacity: 0, scale: 0.8, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 10 }}
          className="bg-white/90 backdrop-blur-md border border-white/20 px-4 py-2 rounded-2xl rounded-br-none shadow-xl max-w-[200px]"
        >
          <p className="text-xs font-bold text-indigo-900 leading-tight">
            {message}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Mascot Body */}
      <motion.div
        animate={{
          y: [0, -15, 0],
          rotate: [0, 2, -2, 0]
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="relative"
      >
        {/* Shadow */}
        <motion.div 
          animate={{ scale: [1, 0.8, 1], opacity: [0.2, 0.1, 0.2] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-12 h-2 bg-black rounded-full blur-sm"
        />

        {/* Chinese Landmark Mascot */}
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-rose-500 to-rose-700 shadow-2xl border-4 border-white/50 flex items-center justify-center relative overflow-hidden group">
          <img 
            src="https://images.unsplash.com/photo-1529921879218-f996677a73e3?auto=format&fit=crop&w=200&h=200&q=80" 
            alt="Forbidden City" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          
          {/* Expression Overlay */}
          <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
            <motion.div 
              key={getExpression()}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg shadow-lg border border-white/20"
            >
              <span className="text-rose-600 font-mono text-sm font-bold tracking-tighter">
                {getExpression()}
              </span>
            </motion.div>
          </div>

          {/* Glow Effect */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent pointer-events-none" />
        </div>

        {/* Floating Particles */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              y: [0, -40],
              x: [0, (i - 1) * 20],
              opacity: [0, 1, 0],
              scale: [0, 1, 0]
            }}
            transition={{
              duration: 2 + i,
              repeat: Infinity,
              delay: i * 0.5
            }}
            className="absolute top-1/2 left-1/2 w-1 h-1 bg-indigo-300 rounded-full"
          />
        ))}
      </motion.div>
    </motion.div>
  );
};
