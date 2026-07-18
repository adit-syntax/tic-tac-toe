'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useGame } from '@/context/GameContext';
import {
  Cpu,
  GitBranch,
  BookOpen,
  Code2,
  Award,
  BarChart3,
  Gamepad2
} from 'lucide-react';

interface NavbarProps {
  onOpenStats?: () => void;
}

export default function Navbar({ onOpenStats }: NavbarProps) {
  const pathname = usePathname();
  const { difficulty, gameMode } = useGame();

  const navItems = [
    { name: 'Interactive Lab', href: '/', icon: Gamepad2 },
    { name: 'Tree & Recursion', href: '/tree', icon: GitBranch },
    { name: 'Theory Masterclass', href: '/theory', icon: BookOpen },
    { name: 'Code Templates', href: '/code', icon: Code2 },
    { name: 'Practice & Quiz', href: '/practice', icon: Award }
  ];

  const difficultyColors = {
    easy: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    hard: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
    expert: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30 shadow-lg shadow-cyan-500/20'
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 p-0.5 shadow-lg shadow-cyan-500/25 transition-transform duration-300 group-hover:scale-105">
            <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-slate-950">
              <Cpu className="h-5 w-5 text-cyan-400 transition-colors group-hover:text-cyan-300" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold tracking-tight text-white sm:text-lg">
                Tic Tac Toe <span className="bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">AI Lab</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium hidden sm:block">
              Interactive Minimax & Game Tree Visualizer
            </p>
          </div>
        </Link>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 rounded-full border border-slate-800/80 bg-slate-900/60 p-1.5 backdrop-blur-md shadow-inner">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Area */}
        <div className="flex items-center gap-3">
          {/* Difficulty Badge */}
          <div className={`hidden sm:flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider ${difficultyColors[difficulty]}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
            {gameMode === 'pvai' ? `AI: ${difficulty}` : 'Lab (2P)'}
          </div>

          {/* Stats Button */}
          <button
            onClick={onOpenStats}
            className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2 text-xs font-semibold text-slate-300 transition-all hover:border-slate-700 hover:bg-slate-800 hover:text-white shadow-sm"
            title="View Player Analytics & Statistics"
          >
            <BarChart3 className="h-4 w-4 text-indigo-400" />
            <span className="hidden sm:inline">Analytics</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Bar (Bottom scrollable) */}
      <div className="flex md:hidden overflow-x-auto border-t border-slate-800/80 bg-slate-950/95 px-2 py-2 scrollbar-none">
        <div className="flex items-center gap-1 mx-auto min-w-max">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.name}
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}
