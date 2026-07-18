'use client';

import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="w-full border-t border-slate-800/80 bg-slate-950 text-slate-400 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white tracking-tight">
                Tic Tac Toe Minimax
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              An interactive tutorial designed to explain the Minimax algorithm and Alpha-Beta Pruning through real-time visualizations and interactive challenges.
            </p>
          </div>

          {/* Quick Learning Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Sections
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/tree" className="hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                  <span>Game Tree Visualizer</span>
                </Link>
              </li>
              <li>
                <Link href="/theory" className="hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                  <span>Theory & Concepts</span>
                </Link>
              </li>
              <li>
                <Link href="/code" className="hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                  <span>Code Templates</span>
                </Link>
              </li>
              <li>
                <Link href="/practice" className="hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                  <span>Practice Board</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-900 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>made by Aditya Singh</p>
        </div>
      </div>
    </footer>
  );
}
