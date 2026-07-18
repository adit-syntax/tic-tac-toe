'use client';

import React from 'react';
import CodeViewer from '@/components/code/CodeViewer';
import { Terminal } from 'lucide-react';

export default function CodePage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 backdrop-blur-xl shadow-xl max-w-5xl mx-auto space-y-3">
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Minimax Code Examples
        </h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          Reference implementations in C, C++, Java, Python, and TypeScript.
        </p>
      </div>

      <CodeViewer />
    </div>
  );
}

