'use client';

import React, { useState, useEffect } from 'react';
import { useGame } from '@/context/GameContext';
import { runMinimaxTrace } from '@/lib/engine/minimax';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Zap,
  Scissors,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function RecursionStepper() {
  const { board, aiPlayer, useAlphaBeta, difficulty } = useGame();
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Get full recursion steps for current board
  const report = React.useMemo(() => {
    return runMinimaxTrace(board, aiPlayer, difficulty, useAlphaBeta, 3);
  }, [board, aiPlayer, difficulty, useAlphaBeta]);

  const steps = report.recursionSteps || [];
  const totalSteps = steps.length;

  useEffect(() => {
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, [report]);

  useEffect(() => {
    if (!isPlaying || totalSteps === 0) return;
    const interval = setInterval(() => {
      setCurrentStepIndex(prev => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 550); // 550ms per recursive step
    return () => clearInterval(interval);
  }, [isPlaying, totalSteps]);

  if (totalSteps === 0) {
    return (
      <div className="w-full flex flex-col items-center justify-center rounded-3xl border border-slate-800 bg-slate-900/40 py-16 text-center">
        <Clock className="h-10 w-10 text-slate-500 mb-3 animate-pulse" />
        <h3 className="text-base font-bold text-white">No Recursion Trace Available</h3>
        <p className="text-xs text-slate-400 max-w-sm mt-1">
          Make a move on the board to generate a new Minimax Depth-First Search call stack!
        </p>
      </div>
    );
  }

  const activeStep = steps[currentStepIndex] || steps[0];
  const row = activeStep.moveIndex !== null ? Math.floor(activeStep.moveIndex / 3) + 1 : '-';
  const col = activeStep.moveIndex !== null ? (activeStep.moveIndex % 3) + 1 : '-';

  const actionColors: Record<string, { badge: string; border: string; title: string }> = {
    ENTER: { badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40', border: 'border-cyan-500/50', title: 'Enter Node (DFS Visit)' },
    EVALUATE: { badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', border: 'border-emerald-500/50', title: 'Evaluate Terminal Leaf' },
    UPDATE_BOUNDS: { badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40', border: 'border-indigo-500/50', title: 'Update Bound (α or β)' },
    PRUNE: { badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40', border: 'border-rose-500/60 ring-2 ring-rose-500/30', title: 'Alpha-Beta Cutoff (β ≤ α)' },
    RETURN: { badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40', border: 'border-amber-500/50', title: 'Return Score Up Stack' }
  };

  const actionInfo = actionColors[activeStep.action] || actionColors.ENTER;

  return (
    <div className="w-full space-y-6 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <Clock className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Minimax Time Machine: Step-by-Step Call Stack</h3>
            <p className="text-xs text-slate-400">
              Inspect exactly how the Depth-First Search traverses, evaluates, and prunes nodes ($O(1)$ memory per step).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-slate-300">
            Step <strong className="text-cyan-400">{currentStepIndex + 1}</strong> of <strong className="text-white">{totalSteps}</strong>
          </span>
        </div>
      </div>

      {/* Playback Controls & Slider */}
      <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 shadow-inner">
        {/* Progress Slider */}
        <input
          type="range"
          min={0}
          max={totalSteps - 1}
          value={currentStepIndex}
          onChange={(e) => {
            setIsPlaying(false);
            setCurrentStepIndex(Number(e.target.value));
          }}
          className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
        />

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => { setIsPlaying(false); setCurrentStepIndex(0); }}
              disabled={currentStepIndex === 0}
              className="p-2 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-40 transition-colors"
              title="First Step"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              onClick={() => { setIsPlaying(false); setCurrentStepIndex(Math.max(0, currentStepIndex - 1)); }}
              disabled={currentStepIndex === 0}
              className="p-2 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-40 transition-colors"
              title="Previous Step"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-cyan-500/20 hover:scale-105 transition-transform"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4 fill-current" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  <span>Auto-Play Trace</span>
                </>
              )}
            </button>
            <button
              onClick={() => { setIsPlaying(false); setCurrentStepIndex(Math.min(totalSteps - 1, currentStepIndex + 1)); }}
              disabled={currentStepIndex === totalSteps - 1}
              className="p-2 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-40 transition-colors"
              title="Next Step"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => { setIsPlaying(false); setCurrentStepIndex(totalSteps - 1); }}
              disabled={currentStepIndex === totalSteps - 1}
              className="p-2 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-40 transition-colors"
              title="Last Step"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>

          <span className="text-xs font-mono text-slate-500 hidden sm:inline">
            Action: <strong className="text-slate-300">{activeStep.action}</strong>
          </span>
        </div>
      </div>

      {/* Active Call-Stack Frame Snapshot */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeStep.stepIndex}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className={`grid grid-cols-1 md:grid-cols-3 gap-6 rounded-2xl border ${actionInfo.border} bg-slate-950/90 p-6 shadow-xl`}
        >
          {/* Column 1: Board Thumbnail */}
          <div className="space-y-3 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-800 pb-6 md:pb-0 md:pr-6">
            <div className="flex items-center justify-between w-full text-xs font-bold text-slate-400 uppercase tracking-wider">
              <span>Stack Frame Board</span>
              <span className="font-mono text-cyan-400">Depth {activeStep.depth}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 w-36 h-36 p-2 rounded-2xl bg-slate-900 border border-slate-800 shadow-inner">
              {activeStep.board.map((cell, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-center rounded-xl text-xl font-black ${
                    idx === activeStep.moveIndex
                      ? cell === 'X'
                        ? 'border border-cyan-400 bg-cyan-500/20 text-cyan-300 animate-pulse'
                        : 'border border-rose-400 bg-rose-500/20 text-rose-300 animate-pulse'
                      : cell === 'X'
                      ? 'text-cyan-400/90 bg-slate-950/60'
                      : cell === 'O'
                      ? 'text-rose-400/90 bg-slate-950/60'
                      : 'bg-slate-950/30'
                  }`}
                >
                  {cell}
                </div>
              ))}
            </div>
            <div className="text-[11px] text-slate-400 text-center font-mono">
              {activeStep.moveIndex !== null ? `Entered via Move (${row}, ${col})` : 'Root Entry State'}
            </div>
          </div>

          {/* Column 2: Action Details & Narrative */}
          <div className="md:col-span-2 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className={`rounded-full px-3 py-1 text-xs font-extrabold uppercase border ${actionInfo.badge}`}>
                  {actionInfo.title}
                </span>
                <span className="text-xs font-mono font-bold text-slate-400">
                  Player to Move: <strong className={activeStep.playerToMove === 'X' ? 'text-cyan-400' : 'text-rose-400'}>{activeStep.playerToMove}</strong>
                </span>
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-slate-900/80 p-4 font-mono text-xs text-slate-200 leading-relaxed shadow-inner">
                {activeStep.description}
              </div>
            </div>

            {/* Live Variable Watcher */}
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-cyan-400" />
                <span>Live Call-Stack Variables</span>
              </div>
              <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-3 font-mono text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 block uppercase">Alpha (α) Bound</span>
                  <span className="text-sm font-bold text-indigo-400">
                    {activeStep.alpha === -Infinity ? '-∞' : activeStep.alpha}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 block uppercase">Beta (β) Bound</span>
                  <span className="text-sm font-bold text-rose-400">
                    {activeStep.beta === Infinity ? '+∞' : activeStep.beta}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 block uppercase">Returned Score</span>
                  <span className={`text-sm font-bold ${
                    activeStep.score !== null && activeStep.score > 0
                      ? 'text-emerald-400'
                      : activeStep.score !== null && activeStep.score < 0
                      ? 'text-rose-400'
                      : 'text-slate-300'
                  }`}>
                    {activeStep.score !== null ? activeStep.score : activeStep.isPruned ? '✂️ Pruned' : 'Pending...'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
