import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Star, Sparkles } from 'lucide-react';

import { GameStatus } from '../types';

interface CuteMascotProps {
  status: GameStatus;
}

export const CuteMascot: React.FC<CuteMascotProps> = ({ status }) => {
  const [isActingCute, setIsActingCute] = useState(false);
  const [expression, setExpression] = useState('•‿•');
  const [message, setMessage] = useState('');

  const cuteMessages = [
    '啾咪~ ❤️',
    '你最棒啦！✨',
    '加油加油！(๑•̀ㅂ•́)و✧',
    '贴贴~ (づ｡◕‿‿◕｡)づ',
    '好厉害呀！✿',
    '爱你哟~ ฅ^•ﻌ•^ฅ'
  ];

  const winMessages = [
    '哇！你赢了！太强啦！🏆',
    '不愧是你！简直是牌神！✨',
    '太厉害了！我也要向你学习！👏',
    '大获全胜！你是我的偶像！❤️',
    '恭喜恭喜！今晚加鸡腿！🍗'
  ];

  const loseMessages = [
    '呜呜，差一点点就赢了... 🥺',
    '没关系，下次一定能赢回来的！💪',
    '别难过，摸摸头~ ( T_T)＼(^-^ )',
    '你是最棒的，这局只是运气不好！✨',
    '再来一局吧，我陪着你！❤️'
  ];

  // Auto-praise or comfort when game ends
  useEffect(() => {
    if (status === 'player_won') {
      const triggerWinPraise = () => {
        setIsActingCute(true);
        setExpression('(๑˃̵ᴗ˂̵)و');
        setMessage(winMessages[Math.floor(Math.random() * winMessages.length)]);
        
        setTimeout(() => {
          setIsActingCute(false);
          setExpression('•‿•');
          setMessage('');
        }, 4000);
      };
      const timer = setTimeout(triggerWinPraise, 500);
      return () => clearTimeout(timer);
    } else if (status === 'ai_won') {
      const triggerComfort = () => {
        setIsActingCute(true);
        setExpression('🥺');
        setMessage(loseMessages[Math.floor(Math.random() * loseMessages.length)]);
        
        setTimeout(() => {
          setIsActingCute(false);
          setExpression('•‿•');
          setMessage('');
        }, 4000);
      };
      const timer = setTimeout(triggerComfort, 500);
      return () => clearTimeout(timer);
    }
  }, [status]);

  const handleInteraction = () => {
    if (isActingCute) return;

    setIsActingCute(true);
    setExpression('(>‿<✿)');
    setMessage(cuteMessages[Math.floor(Math.random() * cuteMessages.length)]);

    // Reset after 2 seconds
    setTimeout(() => {
      setIsActingCute(false);
      setExpression('•‿•');
      setMessage('');
    }, 2000);
  };

  return (
    <div className="fixed bottom-8 left-8 z-50 flex flex-col items-start gap-2 pointer-events-auto">
      {/* Speech Bubble */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 20, x: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 20, x: -20 }}
            className="bg-white/90 backdrop-blur-md border border-pink-200 px-4 py-2 rounded-2xl rounded-bl-none shadow-lg mb-2"
          >
            <p className="text-sm font-bold text-pink-500 whitespace-nowrap">
              {message}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={handleInteraction}
        className="relative cursor-pointer group"
      >
        {/* Particles when acting cute */}
        <AnimatePresence>
          {isActingCute && (
            <>
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ 
                    opacity: [0, 1, 0], 
                    scale: [0, 1.5, 0],
                    y: -50 - Math.random() * 50,
                    x: (Math.random() - 0.5) * 100
                  }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className="absolute top-0 left-1/2 text-pink-400"
                >
                  {i % 2 === 0 ? <Heart size={16} fill="currentColor" /> : <Star size={16} fill="currentColor" />}
                </motion.div>
              ))}
            </>
          )}
        </AnimatePresence>

        {/* Mascot Body (A cute panda-like creature) */}
        <motion.div
          animate={isActingCute ? {
            rotate: [0, -10, 10, -10, 10, 0],
            scale: [1, 1.1, 1]
          } : {
            y: [0, -8, 0]
          }}
          transition={isActingCute ? { duration: 0.5 } : { duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="w-16 h-16 bg-white rounded-full shadow-xl border-4 border-pink-100 flex items-center justify-center relative overflow-hidden"
        >
          {/* Panda Ears */}
          <div className="absolute -top-1 -left-1 w-6 h-6 bg-slate-800 rounded-full" />
          <div className="absolute -top-1 -right-1 w-6 h-6 bg-slate-800 rounded-full" />
          
          {/* Face Container */}
          <div className="flex flex-col items-center justify-center gap-1">
            {/* Eyes */}
            <div className="flex gap-4">
              <motion.div 
                animate={isActingCute ? { scaleY: 0.1 } : { scaleY: [1, 1, 0.1, 1, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-2 h-2 bg-slate-800 rounded-full" 
              />
              <motion.div 
                animate={isActingCute ? { scaleY: 0.1 } : { scaleY: [1, 1, 0.1, 1, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-2 h-2 bg-slate-800 rounded-full" 
              />
            </div>
            
            {/* Expression */}
            <motion.span 
              className={`text-xs font-bold ${isActingCute ? 'text-pink-500' : 'text-slate-600'}`}
            >
              {expression}
            </motion.span>
          </div>

          {/* Blush */}
          <motion.div 
            animate={{ opacity: isActingCute ? 0.8 : 0.2 }}
            className="absolute bottom-4 left-2 w-3 h-1.5 bg-pink-300 rounded-full blur-[1px]" 
          />
          <motion.div 
            animate={{ opacity: isActingCute ? 0.8 : 0.2 }}
            className="absolute bottom-4 right-2 w-3 h-1.5 bg-pink-300 rounded-full blur-[1px]" 
          />
        </motion.div>

        {/* Click Hint */}
        {!isActingCute && (
          <motion.div
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
            className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-2 py-1 rounded-md whitespace-nowrap"
          >
            点我卖萌~
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
