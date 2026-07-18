'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '@/context/GameContext';
import { Sparkles, HelpCircle, ShieldAlert, Trophy, RotateCcw } from 'lucide-react';

export default function GameBoard() {
  const {
    board,
    makeMove,
    winState,
    showCellScores,
    showBestMoveHint,
    bestMoveHint,
    cellScores,
    isThinking,
    isReplaying,
    currentPlayer,
    gameMode,
    humanPlayer,
    aiPlayer,
    resetGame
  } = useGame();

  const getScoreColor = (score?: number) => {
    if (score === undefined) return 'bg-slate-800 text-slate-400';
    if (score > 0) return 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-500/20';
    if (score < 0) return 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm shadow-rose-500/20';
    return 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm shadow-amber-500/20';
  };

  const getScoreText = (score?: number) => {
    if (score === undefined) return '';
    if (score > 0) return `+${score} (Win)`;
    if (score < 0) return `${score} (Loss)`;
    return `0 (Draw)`;
  };

  const isPlayerTurn = gameMode === 'pvp' || currentPlayer === humanPlayer;

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto">
      {/* Board Header / Turn Indicator */}
      <div className="mb-6 w-full flex items-center justify-between rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 backdrop-blur-md shadow-lg">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 border border-slate-700 font-extrabold text-xl">
            {currentPlayer === 'X' ? (
              <span className="text-cyan-400 animate-pulse">X</span>
            ) : (
              <span className="text-rose-400 animate-pulse">O</span>
            )}
            {isThinking && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
              </span>
            )}
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              {winState.winner !== null
                ? winState.winner === 'DRAW'
                  ? '🤝 Game Ended in a Draw!'
                  : `🎉 Player ${winState.winner} Wins!`
                : isThinking
                ? `AI (${aiPlayer}) is calculating...`
                : isReplaying
                ? '▶ Replaying Move Timeline...'
                : `Player ${currentPlayer}'s Turn`}
            </h3>
            <p className="text-xs text-slate-400">
              {winState.winner !== null
                ? 'Minimax evaluated all branches to terminal state.'
                : gameMode === 'pvai' && currentPlayer === aiPlayer
                ? 'Executing depth-first search...'
                : 'Click any empty cell to place symbol'}
            </p>
          </div>
        </div>

        {winState.winner !== null && (
          <button
            onClick={resetGame}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-cyan-500/25 hover:scale-105 transition-transform"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Play Again
          </button>
        )}
      </div>

      {/* 3x3 Grid */}
      <div className="relative grid grid-cols-3 gap-3.5 w-full aspect-square p-3.5 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900/90 via-slate-950 to-slate-900/90 shadow-2xl backdrop-blur-xl">
        {board.map((cell, index) => {
          const isWinningCell = winState.line?.includes(index);
          const isBestMove = showBestMoveHint && bestMoveHint?.bestMove === index && cell === null;
          const cellEvalScore = cellScores[index];

          return (
            <motion.button
              key={index}
              onClick={() => makeMove(index)}
              disabled={cell !== null || winState.winner !== null || isThinking || isReplaying || !isPlayerTurn}
              whileHover={cell === null && isPlayerTurn && !isThinking ? { scale: 1.04 } : {}}
              whileTap={cell === null && isPlayerTurn && !isThinking ? { scale: 0.96 } : {}}
              className={`relative flex flex-col items-center justify-center rounded-2xl border transition-all duration-300 select-none ${
                isWinningCell
                  ? cell === 'X'
                    ? 'border-cyan-400 bg-cyan-950/60 shadow-[0_0_30px_rgba(6,182,212,0.4)]'
                    : 'border-rose-400 bg-rose-950/60 shadow-[0_0_30px_rgba(244,63,94,0.4)]'
                  : isBestMove
                  ? 'border-emerald-400/80 bg-emerald-950/30 shadow-[0_0_25px_rgba(16,185,129,0.35)] ring-2 ring-emerald-400/50 animate-pulse'
                  : cell !== null
                  ? 'border-slate-800 bg-slate-900/80'
                  : 'border-slate-800/80 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-800/50'
              }`}
            >
              {/* Best Move Pill */}
              {isBestMove && (
                <span className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-emerald-500/30 px-2 py-0.5 text-[10px] font-bold tracking-tight text-emerald-300 border border-emerald-500/40">
                  <Sparkles className="h-2.5 w-2.5 text-emerald-400" />
                  Best
                </span>
              )}

              {/* Cell Score Overlay Pill */}
              {showCellScores && cell === null && cellEvalScore !== undefined && winState.winner === null && !isThinking && (
                <span
                  className={`absolute top-2 left-2 rounded-md px-1.5 py-0.5 text-[9px] font-mono font-bold tracking-tight transition-all ${getScoreColor(
                    cellEvalScore
                  )}`}
                  title={`Minimax exact evaluation: ${cellEvalScore}`}
                >
                  {getScoreText(cellEvalScore)}
                </span>
              )}

              {/* Occupied Symbol or Hover Hint */}
              <AnimatePresence mode="popLayout">
                {cell !== null ? (
                  <motion.div
                    key={cell}
                    initial={{ scale: 0, rotate: -30, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    className={`text-5xl sm:text-6xl font-black ${
                      cell === 'X'
                        ? 'text-cyan-400 drop-shadow-[0_0_12px_rgba(6,182,212,0.6)]'
                        : 'text-rose-400 drop-shadow-[0_0_12px_rgba(244,63,94,0.6)]'
                    }`}
                  >
                    {cell}
                  </motion.div>
                ) : (
                  <div className="h-10 w-10" /> // spacer
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      {/* Best Move Explanation Card when toggled */}
      <AnimatePresence>
        {showBestMoveHint && bestMoveHint && winState.winner === null && !isThinking && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-4 w-full rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 backdrop-blur-md shadow-lg space-y-1.5 text-left"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <Sparkles className="h-4 w-4" />
              <span>Minimax Best Move Recommendation</span>
              <span className="ml-auto rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-mono">
                Score: {bestMoveHint.score}
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {bestMoveHint.explanation}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
