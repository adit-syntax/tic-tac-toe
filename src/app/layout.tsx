'use client';

import React, { useState } from 'react';
import './globals.css';
import { GameProvider } from '@/context/GameContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import StatsModal from '@/components/stats/StatsModal';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isStatsOpen, setIsStatsOpen] = useState<boolean>(false);

  return (
    <html lang="en" className="dark">
      <head>
        <title>Tic Tac Toe AI Lab | Interactive Minimax & Game Tree Masterclass</title>
        <meta
          name="description"
          content="Learn Minimax, Alpha-Beta Pruning, and Game Trees interactively with real-time visualizations, step-by-step recursion time machine, multi-language code templates, and practice certification exam."
        />
      </head>
      <body className="min-h-screen flex flex-col bg-slate-950 text-slate-100 antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
        <GameProvider>
          <Navbar onOpenStats={() => setIsStatsOpen(true)} />
          <main className="flex-1 w-full mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {children}
          </main>
          <Footer />
          <StatsModal isOpen={isStatsOpen} onClose={() => setIsStatsOpen(false)} />
        </GameProvider>
      </body>
    </html>
  );
}
