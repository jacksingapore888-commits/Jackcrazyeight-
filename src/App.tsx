/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RotateCcw, Info, User, Cpu, Layers } from 'lucide-react';
import { CardData, Suit, Rank, GameState, GameStatus } from './types';
import { createDeck, SUIT_SYMBOLS, SUIT_COLORS, SUIT_NAMES } from './constants';
import { Card } from './components/Card';
import { SuitPicker } from './components/SuitPicker';
import { StarryBackground } from './components/StarryBackground';
import { Mascot } from './components/Mascot';
import { CuteMascot } from './components/CuteMascot';

const INITIAL_HAND_SIZE = 8;

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [gameState, setGameState] = useState<GameState>({
    deck: [],
    playerHand: [],
    aiHand: [],
    discardPile: [],
    currentSuit: null,
    currentRank: null,
    turn: 'player',
    status: 'playing',
    isSuitPickerOpen: false,
  });

  const [message, setMessage] = useState<string>("欢迎来到 Jack 的疯狂 8 点！");

  const initGame = useCallback(() => {
    const deck = createDeck();
    const playerHand = deck.splice(0, INITIAL_HAND_SIZE);
    const aiHand = deck.splice(0, INITIAL_HAND_SIZE);
    
    // Find a non-8 card for the start of the discard pile
    let firstCardIndex = deck.findIndex(c => c.rank !== Rank.EIGHT);
    if (firstCardIndex === -1) firstCardIndex = 0;
    const firstCard = deck.splice(firstCardIndex, 1)[0];

    setGameState({
      deck,
      playerHand,
      aiHand,
      discardPile: [firstCard],
      currentSuit: firstCard.suit,
      currentRank: firstCard.rank,
      turn: 'player',
      status: 'playing',
      isSuitPickerOpen: false,
    });
    setMessage("轮到你了！请匹配花色或点数。");
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const isPlayable = (card: CardData) => {
    if (card.rank === Rank.EIGHT) return true;
    return card.suit === gameState.currentSuit || card.rank === gameState.currentRank;
  };

  const handleDraw = () => {
    if (gameState.turn !== 'player' || gameState.status !== 'playing' || gameState.isSuitPickerOpen) return;

    if (gameState.deck.length === 0) {
      setMessage("摸牌堆已空！跳过回合。");
      setGameState(prev => ({ ...prev, turn: 'ai' }));
      return;
    }

    const newDeck = [...gameState.deck];
    const drawnCard = newDeck.pop()!;
    
    setGameState(prev => ({
      ...prev,
      deck: newDeck,
      playerHand: [...prev.playerHand, drawnCard],
      turn: isPlayable(drawnCard) ? 'player' : 'ai'
    }));

    if (!isPlayable(drawnCard)) {
      setMessage("没有可出的牌，轮到 AI 了。");
    } else {
      setMessage("你抽到了一张可以出的牌！");
    }
  };

  const playCard = (card: CardData, isPlayer: boolean, chosenSuit?: Suit) => {
    setGameState(prev => {
      const hand = isPlayer ? prev.playerHand : prev.aiHand;
      const newHand = hand.filter(c => c.id !== card.id);
      const newDiscard = [...prev.discardPile, card];
      
      const nextTurn = card.rank === Rank.EIGHT && isPlayer && !chosenSuit ? 'player' : (isPlayer ? 'ai' : 'player');
      
      return {
        ...prev,
        [isPlayer ? 'playerHand' : 'aiHand']: newHand,
        discardPile: newDiscard,
        currentSuit: chosenSuit || card.suit,
        currentRank: card.rank,
        turn: nextTurn,
        isSuitPickerOpen: card.rank === Rank.EIGHT && isPlayer && !chosenSuit,
      };
    });

    if (card.rank === Rank.EIGHT) {
      if (isPlayer && !chosenSuit) {
        setMessage("疯狂 8 点！请选择一个新花色。");
      } else {
        setMessage(`${isPlayer ? '你' : 'AI'} 出了一张 8 并选择了 ${SUIT_NAMES[chosenSuit || card.suit]}！`);
      }
    } else {
      setMessage(`${isPlayer ? '你' : 'AI'} 出了 ${SUIT_NAMES[card.suit]} ${card.rank}。`);
    }
  };

  // AI Logic
  useEffect(() => {
    if (gameState.turn === 'ai' && gameState.status === 'playing') {
      const timer = setTimeout(() => {
        const playableCards = gameState.aiHand.filter(isPlayable);
        
        if (playableCards.length > 0) {
          // AI Strategy: Play non-8 first, then 8
          const nonEight = playableCards.find(c => c.rank !== Rank.EIGHT);
          const cardToPlay = nonEight || playableCards[0];
          
          if (cardToPlay.rank === Rank.EIGHT) {
            // AI chooses suit it has most of
            const suitCounts: Record<Suit, number> = {
              [Suit.HEARTS]: 0, [Suit.DIAMONDS]: 0, [Suit.CLUBS]: 0, [Suit.SPADES]: 0
            };
            gameState.aiHand.forEach(c => {
              if (c.id !== cardToPlay.id) suitCounts[c.suit]++;
            });
            const bestSuit = (Object.keys(suitCounts) as Suit[]).reduce((a, b) => suitCounts[a] > suitCounts[b] ? a : b);
            playCard(cardToPlay, false, bestSuit);
          } else {
            playCard(cardToPlay, false);
          }
        } else {
          // AI must draw
          if (gameState.deck.length > 0) {
            const newDeck = [...gameState.deck];
            const drawnCard = newDeck.pop()!;
            const canPlayDrawn = drawnCard.rank === Rank.EIGHT || 
                                drawnCard.suit === gameState.currentSuit || 
                                drawnCard.rank === gameState.currentRank;
            
            setGameState(prev => ({
              ...prev,
              deck: newDeck,
              aiHand: [...prev.aiHand, drawnCard],
              turn: canPlayDrawn ? 'ai' : 'player'
            }));
            
            if (canPlayDrawn) {
              setMessage("AI 摸了一张牌并正在出牌...");
            } else {
              setMessage("AI 摸了牌但无法出牌。轮到你了！");
            }
          } else {
            setMessage("摸牌堆已空。AI 跳过回合。轮到你了！");
            setGameState(prev => ({ ...prev, turn: 'player' }));
          }
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [gameState.turn, gameState.status, gameState.aiHand, gameState.deck.length, gameState.currentSuit, gameState.currentRank]);

  // Check win condition after state updates
  useEffect(() => {
    // 只有当游戏处于进行中，且弃牌堆已经有牌（说明已初始化）时，才进行胜负判定
    if (gameState.status === 'playing' && gameState.discardPile.length > 0) {
      if (gameState.playerHand.length === 0) {
        setGameState(prev => ({ ...prev, status: 'player_won' }));
      } else if (gameState.aiHand.length === 0) {
        setGameState(prev => ({ ...prev, status: 'ai_won' }));
      }
    }
  }, [gameState.playerHand.length, gameState.aiHand.length, gameState.status, gameState.discardPile.length]);

  const topDiscard = gameState.discardPile[gameState.discardPile.length - 1];

  if (showIntro) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
        <StarryBackground />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl w-full bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2.5rem] p-8 sm:p-12 shadow-2xl text-white text-center"
        >
          <div className="bg-indigo-600 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl shadow-indigo-500/20">
            <Layers className="w-10 h-10" />
          </div>
          
          <h1 className="text-4xl sm:text-5xl font-black mb-6 tracking-tight">
            Jack 的疯狂 8 点
          </h1>
          
          <div className="space-y-6 text-left mb-10 text-indigo-100/80">
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-white font-bold">1</div>
              <p><span className="text-white font-semibold">游戏目标：</span> 率先清空你的手牌。你和 AI 各有 8 张初始牌。</p>
            </div>
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-white font-bold">2</div>
              <p><span className="text-white font-semibold">出牌规则：</span> 打出与弃牌堆最上方卡牌 <span className="text-white underline decoration-indigo-400 underline-offset-4">花色</span> 或 <span className="text-white underline decoration-indigo-400 underline-offset-4">点数</span> 一致的牌。</p>
            </div>
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-white font-bold">3</div>
              <p><span className="text-white font-semibold">疯狂 8 点：</span> 数字 <span className="text-white font-bold">8</span> 是万能牌！随时可以打出并改变当前花色。</p>
            </div>
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-white font-bold">4</div>
              <p><span className="text-white font-semibold">摸牌规则：</span> 如果没有可出的牌，必须从摸牌堆摸牌直到获得可出的牌。</p>
            </div>
          </div>

          <button
            onClick={() => setShowIntro(false)}
            className="w-full py-5 bg-white text-indigo-900 rounded-2xl font-black text-xl shadow-xl hover:bg-indigo-50 transition-all active:scale-95"
          >
            开始游戏
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-slate-900 font-sans selection:bg-indigo-100 relative">
      <StarryBackground />
      <CuteMascot status={gameState.status} />
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-white/20 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-200">
            <Layers className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">Jack 的疯狂 8 点</h1>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={initGame}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">重置游戏</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-8 flex flex-col gap-8 relative z-10">
        {/* Mascot */}
        <Mascot 
          status={gameState.status} 
          turn={gameState.turn} 
          message={message} 
        />

        {/* Game Info Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white/70 backdrop-blur-sm p-4 rounded-2xl shadow-sm border border-white/20">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${gameState.turn === 'player' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
              <span className={`font-semibold ${gameState.turn === 'player' ? 'text-emerald-700' : 'text-slate-500'}`}>玩家: {gameState.playerHand.length}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${gameState.turn === 'ai' ? 'bg-indigo-500 animate-pulse' : 'bg-slate-300'}`} />
              <span className={`font-semibold ${gameState.turn === 'ai' ? 'text-indigo-700' : 'text-slate-500'}`}>电脑: {gameState.aiHand.length}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 px-4 py-1.5 bg-white/50 rounded-full border border-white/20">
            <Info className="w-4 h-4 text-slate-400" />
            <span className="text-sm font-medium text-slate-600">{message}</span>
          </div>
        </div>

        {/* AI Hand */}
        <section className="flex flex-col items-center gap-4">
          <div className="flex flex-col items-center gap-2 mb-2">
            <div className="w-12 h-12 rounded-full border-2 border-indigo-400/50 overflow-hidden shadow-lg mb-1">
              <img 
                src="https://images.unsplash.com/photo-1508804185872-d7badad00f7d?auto=format&fit=crop&w=100&h=100&q=80" 
                alt="AI Avatar" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">长城 (AI)</span>
          </div>
          <div className="flex flex-wrap justify-center gap-2 sm:gap-4 min-h-[144px]">
            {gameState.aiHand.map((card, idx) => (
              <Card key={card.id} card={card} isFaceUp={false} className="opacity-80 scale-90" />
            ))}
          </div>
        </section>

        {/* Center Table */}
        <section className="flex flex-col sm:flex-row items-center justify-center gap-12 py-8">
          {/* Draw Pile */}
          <div className="flex flex-col items-center gap-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">摸牌堆 ({gameState.deck.length})</span>
            <div 
              onClick={handleDraw}
              className={`
                relative w-24 h-36 sm:w-28 sm:h-40 rounded-xl bg-indigo-600 border-4 border-indigo-700 shadow-xl
                flex items-center justify-center cursor-pointer group transition-transform hover:scale-105 active:scale-95
                ${gameState.deck.length === 0 ? 'opacity-20 cursor-not-allowed' : ''}
              `}
            >
              <div className="w-16 h-24 border-2 border-white/20 rounded-lg flex items-center justify-center">
                <Layers className="text-white/30 w-8 h-8" />
              </div>
              {gameState.deck.length > 0 && (
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center text-indigo-600 font-bold text-sm">
                  +
                </div>
              )}
            </div>
          </div>

          {/* Discard Pile */}
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">弃牌堆</span>
              {gameState.currentSuit && (
                <div className={`flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 shadow-sm ${SUIT_COLORS[gameState.currentSuit]}`}>
                  <span className="text-lg leading-none">{SUIT_SYMBOLS[gameState.currentSuit]}</span>
                  <span className="text-[10px] font-bold uppercase">{SUIT_NAMES[gameState.currentSuit]}</span>
                </div>
              )}
            </div>
            <div className="relative w-24 h-36 sm:w-28 sm:h-40">
              <AnimatePresence mode="popLayout">
                {gameState.discardPile.slice(-3).map((card, i) => (
                  <motion.div
                    key={card.id}
                    initial={{ scale: 0.8, opacity: 0, rotate: Math.random() * 20 - 10 }}
                    animate={{ scale: 1, opacity: 1, rotate: Math.random() * 20 - 10 }}
                    className="absolute inset-0"
                    style={{ zIndex: i }}
                  >
                    <Card card={card} className="w-full h-full shadow-xl" />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* Player Hand */}
        <section className="flex flex-col items-center gap-4 mt-auto">
          <div className="flex flex-col items-center gap-2 mb-2">
            <div className="w-12 h-12 rounded-full border-2 border-emerald-400/50 overflow-hidden shadow-lg mb-1">
              <img 
                src="https://images.unsplash.com/photo-1541849546-216549ae216d?auto=format&fit=crop&w=100&h=100&q=80" 
                alt="Player Avatar" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">天坛 (你)</span>
          </div>
          <div className="flex flex-wrap justify-center gap-2 sm:gap-4 min-h-[144px]">
            {gameState.playerHand.map((card) => (
              <Card 
                key={card.id} 
                card={card} 
                isPlayable={gameState.turn === 'player' && gameState.status === 'playing' && isPlayable(card)}
                onClick={() => playCard(card, true)}
              />
            ))}
          </div>
        </section>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {gameState.isSuitPickerOpen && (
          <SuitPicker onSelect={(suit) => playCard(topDiscard, true, suit)} />
        )}

        {gameState.status !== 'playing' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xl p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white/90 backdrop-blur-2xl rounded-[2rem] p-12 shadow-2xl max-w-md w-full text-center relative overflow-hidden border border-white/20"
            >
              <div className={`absolute top-0 left-0 w-full h-2 ${gameState.status === 'player_won' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              
              <div className={`inline-flex p-6 rounded-3xl mb-6 ${gameState.status === 'player_won' ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-50 text-rose-500'}`}>
                <Trophy className="w-16 h-16" />
              </div>

              <h2 className="text-4xl font-black mb-2 text-slate-800">
                {gameState.status === 'player_won' ? '胜利！' : '失败！'}
              </h2>
              <p className="text-slate-500 mb-10 text-lg">
                {gameState.status === 'player_won' 
                  ? '你清空了手牌，赢得了比赛！' 
                  : '这次 AI 动作更快。下次好运！'}
              </p>

              <button
                onClick={initGame}
                className={`
                  w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all active:scale-95
                  ${gameState.status === 'player_won' 
                    ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-200' 
                    : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'}
                `}
              >
                再来一局
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Footer Hint */}
      <div className="sm:hidden fixed bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-white/80 backdrop-blur shadow-lg rounded-full border border-slate-200 text-[10px] font-bold uppercase tracking-widest text-slate-400 z-30">
        点击卡牌出牌 • 点击牌堆摸牌
      </div>
    </div>
  );
}
