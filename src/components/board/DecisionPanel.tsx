'use client';

import React from 'react';
import { useGame } from '@/context/GameContext';
import { Cpu, Scissors, Clock, Percent, FileText, History, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function DecisionPanel() {
  const { aiDecisionReport, moveLogs, useAlphaBeta, difficulty, isThinking } = useGame();

  const prunePercent = aiDecisionReport && aiDecisionReport.nodesEvaluated + aiDecisionReport.nodesPruned > 0
    ? Math.round((aiDecisionReport.nodesPruned / (aiDecisionReport.nodesEvaluated + aiDecisionReport.nodesPruned)) * 100)
    : 0;

  return (
    <div className="w-full space-y-6 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
            <Cpu className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">AI Decision Diagnostic Dashboard</h3>
            <p className="text-xs text-slate-400">Live metrics from the latest Minimax calculation</p>
          </div>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border ${
          useAlphaBeta && difficulty !== 'easy'
            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
            : 'bg-slate-800 text-slate-400 border-slate-700'
        }`}>
          {useAlphaBeta && difficulty !== 'easy' ? 'α-β Pruning Active' : 'Standard Minimax'}
        </span>
      </div>

      {/* Real-time Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-800/80 bg-slate-950/60 p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Nodes Evaluated</span>
            <Cpu className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-white font-mono">
            {isThinking ? '...' : aiDecisionReport ? aiDecisionReport.nodesEvaluated.toLocaleString() : '0'}
          </div>
          <span className="text-[10px] text-slate-500 mt-1">DFS recursive visits</span>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-950/60 p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Nodes Pruned</span>
            <Scissors className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-rose-400 font-mono">
            {isThinking ? '...' : aiDecisionReport ? aiDecisionReport.nodesPruned.toLocaleString() : '0'}
          </div>
          <span className="text-[10px] text-slate-500 mt-1">Cutoffs (β ≤ α)</span>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-950/60 p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Thinking Time</span>
            <Clock className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-amber-300 font-mono">
            {isThinking ? '...' : aiDecisionReport ? `${aiDecisionReport.thinkingTimeMs}ms` : '0ms'}
          </div>
          <span className="text-[10px] text-slate-500 mt-1">Computation latency</span>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-950/60 p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Prune Savings</span>
            <Percent className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-400 font-mono">
            {isThinking ? '...' : `${prunePercent}%`}
          </div>
          <span className="text-[10px] text-slate-500 mt-1">Work eliminated</span>
        </div>
      </div>

      {/* Decision Rationale Narrative */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          <FileText className="h-3.5 w-3.5 text-indigo-400" />
          <span>Algorithm Decision Narrative</span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={aiDecisionReport?.explanation || 'empty'}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 text-xs sm:text-sm text-slate-300 leading-relaxed font-mono shadow-inner"
          >
            {isThinking ? (
              <span className="text-cyan-400 animate-pulse">Minimax algorithm traversing game tree...</span>
            ) : aiDecisionReport?.explanation ? (
              aiDecisionReport.explanation
            ) : (
              <span className="text-slate-500 italic">No AI move evaluated yet. Make a move on the board to observe real-time algorithmic reasoning!</span>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Move History Table */}
      <div className="space-y-2.5 pt-2 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <History className="h-3.5 w-3.5 text-cyan-400" />
            <span>Game Move History ({moveLogs.length} moves)</span>
          </div>
        </div>

        <div className="max-h-52 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-950/90 text-xs shadow-inner scrollbar-thin scrollbar-thumb-slate-800">
          {moveLogs.length === 0 ? (
            <div className="py-8 text-center text-slate-500 italic">
              No moves recorded in this session.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-slate-900 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 px-3 font-semibold">#</th>
                  <th className="py-2 px-3 font-semibold">Player</th>
                  <th className="py-2 px-3 font-semibold">Cell (Row, Col)</th>
                  <th className="py-2 px-3 font-semibold">Minimax Eval</th>
                  <th className="py-2 px-3 font-semibold text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                {moveLogs.map((log) => (
                  <tr key={log.moveNumber} className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-2 px-3 text-slate-500">{log.moveNumber}</td>
                    <td className="py-2 px-3 font-bold">
                      <span className={log.player === 'X' ? 'text-cyan-400' : 'text-rose-400'}>
                        {log.player}
                      </span>
                    </td>
                    <td className="py-2 px-3">
                      ({log.row}, {log.col}) <span className="text-slate-500 text-[10px]">idx {log.cellIndex}</span>
                    </td>
                    <td className="py-2 px-3">
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        log.minimaxScore > 0 ? 'bg-emerald-500/20 text-emerald-300' : log.minimaxScore < 0 ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-800 text-slate-300'
                      }`}>
                        {log.minimaxScore > 0 ? `+${log.minimaxScore}` : log.minimaxScore}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right text-slate-400">{log.thinkingTimeMs}ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
