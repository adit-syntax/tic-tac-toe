'use client';

import React, { useState } from 'react';
import GameTreeVisualizer from '@/components/tree/GameTreeVisualizer';
import RecursionStepper from '@/components/tree/RecursionStepper';

export default function TreePage() {
  const [activeTab, setActiveTab] = useState<'graph' | 'stepper'>('graph');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 backdrop-blur-xl shadow-xl">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Game Tree Visualizer
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            Examine how the Minimax engine expands child game states and prunes suboptimal branches.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-950 p-1.5 shrink-0">
          <button
            onClick={() => setActiveTab('graph')}
            className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-all ${
              activeTab === 'graph'
                ? 'bg-slate-700 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Node Graph Explorer</span>
          </button>
          <button
            onClick={() => setActiveTab('stepper')}
            className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-all ${
              activeTab === 'stepper'
                ? 'bg-slate-700 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Recursion Trace</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="transition-all">
        {activeTab === 'graph' ? <GameTreeVisualizer /> : <RecursionStepper />}
      </div>
    </div>
  );
}

