'use client';

import React from 'react';
import GameBoard from '@/components/board/GameBoard';
import GameControls from '@/components/board/GameControls';
import DecisionPanel from '@/components/board/DecisionPanel';
import { GitBranch, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-900 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h1 className="text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
              Tic-Tac-Toe Minimax Tutorial
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Place symbols on the grid to observe exact evaluation scores. Learn how the Minimax algorithm and Alpha-Beta Pruning work in a simple game environment.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full md:w-auto">
            <Link
              href="/tree"
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-800 px-5 py-3 text-xs font-bold text-white hover:bg-slate-700 transition-colors"
            >
              <GitBranch className="h-4 w-4" />
              <span>View Game Tree</span>
            </Link>
            <Link
              href="/theory"
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3 text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 transition-all"
            >
              <span>Read Theory</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Arena Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Board (7 cols on desktop) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl shadow-xl flex flex-col items-center">
            <GameBoard />
          </div>
          <DecisionPanel />
        </div>

        {/* Right Column: Controls & Configuration (5 cols on desktop) */}
        <div className="lg:col-span-5 space-y-6 sticky top-24">
          <GameControls />
        </div>
      </div>
    </div>
  );
}

