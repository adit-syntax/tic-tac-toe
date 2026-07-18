'use client';

import React from 'react';
import { useGame } from '@/context/GameContext';
import { BarChart3, Trophy, X, RotateCcw, Cpu, Scissors, Clock, Percent } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function StatsModal({ isOpen, onClose }: StatsModalProps) {
  const { stats, resetStats } = useGame();

  if (!isOpen) return null;

  const winRate = stats.totalGames > 0
    ? Math.round((stats.wins / stats.totalGames) * 100)
    : 0;

  const avgTime = stats.totalAIMoves > 0
    ? Math.round(stats.totalAIThinkingTimeMs / stats.totalAIMoves)
    : 0;

  const pruneEfficiency = stats.totalNodesEvaluated + stats.totalNodesPruned > 0
    ? Math.round((stats.totalNodesPruned / (stats.totalNodesEvaluated + stats.totalNodesPruned)) * 100)
    : 0;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-2xl space-y-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Player Analytics & AI Telemetry</h3>
                <p className="text-xs text-slate-400">Cumulative sessions recorded in localStorage</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Top Summary Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-slate-800/80 bg-slate-950/80 p-4">
              <span className="text-xs font-semibold text-slate-400 block">Total Matches</span>
              <span className="text-2xl font-black text-white font-mono mt-1 block">{stats.totalGames}</span>
            </div>
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4">
              <span className="text-xs font-semibold text-emerald-400 block">Human Wins vs AI</span>
              <span className="text-2xl font-black text-emerald-300 font-mono mt-1 block">{stats.wins} ({winRate}%)</span>
            </div>
            <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-4">
              <span className="text-xs font-semibold text-rose-400 block">AI Victories</span>
              <span className="text-2xl font-black text-rose-300 font-mono mt-1 block">{stats.losses}</span>
            </div>
            <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-4">
              <span className="text-xs font-semibold text-amber-400 block">Draws</span>
              <span className="text-2xl font-black text-amber-300 font-mono mt-1 block">{stats.draws}</span>
            </div>
          </div>

          {/* Algorithmic Performance Telemetry */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Minimax Engine Telemetry
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5 flex items-center gap-3">
                <Clock className="h-8 w-8 text-amber-400 p-1.5 rounded-lg bg-amber-500/10" />
                <div>
                  <span className="text-[11px] text-slate-400 block">Avg AI Latency</span>
                  <span className="text-base font-bold text-white font-mono">{avgTime}ms</span>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5 flex items-center gap-3">
                <Cpu className="h-8 w-8 text-cyan-400 p-1.5 rounded-lg bg-cyan-500/10" />
                <div>
                  <span className="text-[11px] text-slate-400 block">Total Nodes Evaluated</span>
                  <span className="text-base font-bold text-white font-mono">{stats.totalNodesEvaluated.toLocaleString()}</span>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5 flex items-center gap-3">
                <Scissors className="h-8 w-8 text-rose-400 p-1.5 rounded-lg bg-rose-500/10" />
                <div>
                  <span className="text-[11px] text-slate-400 block">Pruning Savings</span>
                  <span className="text-base font-bold text-emerald-400 font-mono">{pruneEfficiency}% eliminated</span>
                </div>
              </div>
            </div>
          </div>

          {/* Breakdown by Difficulty */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Match History by Difficulty Level
            </h4>
            <div className="space-y-2 font-mono text-xs">
              {(['easy', 'medium', 'hard', 'expert'] as const).map((diff) => {
                const item = stats.byDifficulty[diff];
                const diffRate = item.played > 0 ? Math.round((item.won / item.played) * 100) : 0;
                return (
                  <div key={diff} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5">
                    <span className="font-bold uppercase text-cyan-400 w-24">{diff}</span>
                    <span className="text-slate-400">Played: <strong className="text-white">{item.played}</strong></span>
                    <span className="text-emerald-400">Won: <strong className="text-white">{item.won}</strong></span>
                    <span className="text-rose-400">Lost: <strong className="text-white">{item.lost}</strong></span>
                    <span className="text-amber-400">Draw: <strong className="text-white">{item.drawn}</strong></span>
                    <span className="text-slate-300 font-bold ml-auto">{diffRate}% Win Rate</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => {
                if (confirm('Are you sure you want to reset all telemetry and match history?')) {
                  resetStats();
                }
              }}
              className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20 transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset Statistics</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-cyan-500/20 hover:scale-105 transition-transform"
            >
              Close Dashboard
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
