'use client';

import React from 'react';
import PracticeArena from '@/components/practice/PracticeArena';

export default function PracticePage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 backdrop-blur-xl shadow-xl max-w-5xl mx-auto space-y-3">
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Practice Minimax Algorithm
        </h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          Test your knowledge. Spot pruned alpha-beta subtrees, compute score propagation, and find optimal winning moves on live boards.
        </p>
      </div>

      <PracticeArena />
    </div>
  );
}

