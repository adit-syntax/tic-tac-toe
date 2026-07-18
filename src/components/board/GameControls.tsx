'use client';

import React from 'react';
import { useGame } from '@/context/GameContext';
import { Difficulty, GameMode, Player } from '@/lib/engine/types';
import {
  RotateCcw,
  Undo2,
  Redo2,
  PlayCircle,
  Eye,
  EyeOff,
  Sparkles,
  Zap,
  Users,
  Bot,
  Sliders
} from 'lucide-react';

export default function GameControls() {
  const {
    gameMode,
    setGameMode,
    difficulty,
    setDifficulty,
    humanPlayer,
    setHumanPlayer,
    useAlphaBeta,
    toggleAlphaBeta,
    showCellScores,
    toggleCellScores,
    showBestMoveHint,
    toggleBestMoveHint,
    undo,
    redo,
    resetGame,
    replayGame,
    historyIndex,
    history,
    isThinking,
    isReplaying,
    winState
  } = useGame();

  const difficulties: { id: Difficulty; label: string; desc: string; color: string }[] = [
    { id: 'easy', label: 'Easy', desc: 'Random valid moves (No recursion)', color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' },
    { id: 'medium', label: 'Medium', desc: 'Depth 2 Minimax (50% optimal choices)', color: 'text-amber-400 border-amber-500/30 bg-amber-500/10' },
    { id: 'hard', label: 'Hard', desc: 'Depth 4 Minimax (85% optimal choices)', color: 'text-rose-400 border-rose-500/30 bg-rose-500/10' },
    { id: 'expert', label: 'Expert', desc: 'Full Depth 9 Minimax (100% optimal)', color: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10' }
  ];

  return (
    <div className="w-full space-y-5 rounded-3xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-xl shadow-xl">
      {/* Game Mode Selector */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Sliders className="h-3.5 w-3.5 text-cyan-400" />
          Game Mode
        </label>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => setGameMode('pvai')}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-all ${
              gameMode === 'pvai'
                ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300 shadow-md shadow-cyan-500/15'
                : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            <Bot className="h-4 w-4" />
            Human vs AI
          </button>
          <button
            onClick={() => setGameMode('pvp')}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-all ${
              gameMode === 'pvp'
                ? 'border-indigo-500 bg-indigo-500/20 text-indigo-300 shadow-md shadow-indigo-500/15'
                : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            <Users className="h-4 w-4" />
            Human vs Human (Lab)
          </button>
        </div>
      </div>

      {/* Symbol Selection when in vs AI mode */}
      {gameMode === 'pvai' && (
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Player Symbol (First Turn)
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {(['X', 'O'] as Player[]).map((sym) => (
              <button
                key={sym}
                onClick={() => setHumanPlayer(sym)}
                disabled={isThinking || historyIndex > 0}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                  humanPlayer === sym
                    ? sym === 'X'
                      ? 'border-cyan-500/60 bg-cyan-500/20 text-cyan-300'
                      : 'border-rose-500/60 bg-rose-500/20 text-rose-300'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                Play as <span className="text-sm font-black">{sym}</span>
                {sym === 'X' && <span className="text-[10px] text-slate-400">(First)</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* AI Difficulty Selector */}
      {gameMode === 'pvai' && (
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
            AI Difficulty & Search Depth
          </label>
          <div className="grid grid-cols-2 gap-2">
            {difficulties.map((d) => (
              <button
                key={d.id}
                onClick={() => setDifficulty(d.id)}
                className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition-all ${
                  difficulty === d.id
                    ? `${d.color} ring-1 ring-current shadow-md`
                    : 'border-slate-800/80 bg-slate-900/40 text-slate-400 hover:border-slate-700 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-bold">{d.label}</span>
                  {difficulty === d.id && <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />}
                </div>
                <span className="text-[10px] opacity-80 mt-0.5 line-clamp-1">{d.desc}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Pedagogical & Diagnostic Toggles */}
      <div className="space-y-2.5 pt-2 border-t border-slate-800">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Algorithmic Visualization Controls
        </label>

        {/* Cell Evaluation Overlay Toggle */}
        <button
          onClick={toggleCellScores}
          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all ${
            showCellScores
              ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-300'
              : 'border-slate-800 bg-slate-900/40 text-slate-400 hover:bg-slate-800/50'
          }`}
        >
          <div className="flex items-center gap-2">
            {showCellScores ? <Eye className="h-4 w-4 text-indigo-400" /> : <EyeOff className="h-4 w-4" />}
            <span>Minimax Cell Evaluation Overlay (+10/0/-10)</span>
          </div>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${showCellScores ? 'bg-indigo-500/30 text-indigo-300' : 'bg-slate-800 text-slate-500'}`}>
            {showCellScores ? 'Active' : 'Hidden'}
          </span>
        </button>

        {/* Best Move Hint Toggle */}
        <button
          onClick={toggleBestMoveHint}
          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all ${
            showBestMoveHint
              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
              : 'border-slate-800 bg-slate-900/40 text-slate-400 hover:bg-slate-800/50'
          }`}
        >
          <div className="flex items-center gap-2">
            <Sparkles className={`h-4 w-4 ${showBestMoveHint ? 'text-emerald-400 animate-spin' : ''}`} />
            <span>Best Move Highlight (💡 Hint & Explanation)</span>
          </div>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${showBestMoveHint ? 'bg-emerald-500/30 text-emerald-300' : 'bg-slate-800 text-slate-500'}`}>
            {showBestMoveHint ? 'ON' : 'OFF'}
          </span>
        </button>

        {/* Alpha-Beta Pruning Toggle */}
        <button
          onClick={toggleAlphaBeta}
          disabled={difficulty === 'easy'}
          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all ${
            useAlphaBeta && difficulty !== 'easy'
              ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300'
              : 'border-slate-800 bg-slate-900/40 text-slate-400 hover:bg-slate-800/50 opacity-80'
          }`}
        >
          <div className="flex items-center gap-2">
            <Zap className={`h-4 w-4 ${useAlphaBeta && difficulty !== 'easy' ? 'text-cyan-400' : ''}`} />
            <div className="text-left">
              <div>Alpha-Beta Pruning (α-β Cutoffs)</div>
              <div className="text-[10px] opacity-75">
                {useAlphaBeta ? 'Prunes redundant branches ($O(b^{d/2})$)' : 'Examines all possible states ($O(b^d)$)'}
              </div>
            </div>
          </div>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${useAlphaBeta && difficulty !== 'easy' ? 'bg-cyan-500/30 text-cyan-300' : 'bg-slate-800 text-slate-500'}`}>
            {useAlphaBeta && difficulty !== 'easy' ? 'ENABLED' : 'DISABLED'}
          </span>
        </button>
      </div>

      {/* Move Timeline Action Controls (Undo, Redo, Replay, Reset) */}
      <div className="space-y-2 pt-2 border-t border-slate-800">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Move Timeline Controls ({historyIndex} / {history.length - 1} moves)
        </label>
        <div className="grid grid-cols-4 gap-2">
          <button
            onClick={undo}
            disabled={historyIndex <= 0 || isThinking || isReplaying}
            className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-800 bg-slate-900/80 p-2.5 text-xs font-semibold text-slate-300 hover:border-slate-700 hover:bg-slate-800 disabled:opacity-40 transition-all"
            title="Undo last turn"
          >
            <Undo2 className="h-4 w-4 text-cyan-400" />
            <span>Undo</span>
          </button>
          <button
            onClick={redo}
            disabled={historyIndex >= history.length - 1 || isThinking || isReplaying}
            className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-800 bg-slate-900/80 p-2.5 text-xs font-semibold text-slate-300 hover:border-slate-700 hover:bg-slate-800 disabled:opacity-40 transition-all"
            title="Redo next turn"
          >
            <Redo2 className="h-4 w-4 text-indigo-400" />
            <span>Redo</span>
          </button>
          <button
            onClick={replayGame}
            disabled={history.length <= 1 || isThinking || isReplaying}
            className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-800 bg-slate-900/80 p-2.5 text-xs font-semibold text-slate-300 hover:border-slate-700 hover:bg-slate-800 disabled:opacity-40 transition-all"
            title="Auto-step through game history"
          >
            <PlayCircle className="h-4 w-4 text-emerald-400" />
            <span>Replay</span>
          </button>
          <button
            onClick={resetGame}
            className="flex flex-col items-center justify-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition-all"
            title="Clear board and start new game"
          >
            <RotateCcw className="h-4 w-4 text-rose-400" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
