'use client';

import React, { useState, useMemo } from 'react';
import { useGame } from '@/context/GameContext';
import { GameTreeNode, BoardState } from '@/lib/engine/types';
import { runMinimaxTrace } from '@/lib/engine/minimax';
import { GitBranch, Scissors, Sparkles, ZoomIn, ZoomOut, Layers, HelpCircle, X, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GameTreeVisualizer() {
  const { board, aiPlayer, useAlphaBeta, difficulty } = useGame();
  const [visDepth, setVisDepth] = useState<number>(3);
  const [showPrunedOnly, setShowPrunedOnly] = useState<boolean>(false);
  const [selectedNode, setSelectedNode] = useState<GameTreeNode | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);

  // Generate or retrieve tree up to requested visDepth for current board
  const treeReport = useMemo(() => {
    return runMinimaxTrace(board, aiPlayer, difficulty, useAlphaBeta, visDepth);
  }, [board, aiPlayer, difficulty, useAlphaBeta, visDepth]);

  const rootNode = treeReport.treeRoot;

  const handleZoomIn = () => setZoomScale(prev => Math.min(1.5, prev + 0.15));
  const handleZoomOut = () => setZoomScale(prev => Math.max(0.6, prev - 0.15));

  if (!rootNode) {
    return (
      <div className="w-full flex flex-col items-center justify-center rounded-3xl border border-slate-800 bg-slate-900/40 py-16 text-center">
        <GitBranch className="h-10 w-10 text-slate-500 mb-3 animate-pulse" />
        <h3 className="text-base font-bold text-white">No Active Game Tree Available</h3>
        <p className="text-xs text-slate-400 max-w-sm mt-1">
          The board is currently in a terminal state or has no remaining valid moves to expand. Make a move or reset the board to inspect recursion branches!
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 backdrop-blur-xl shadow-lg">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
            <GitBranch className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Minimax & Alpha-Beta Game Tree Explorer</h3>
            <p className="text-xs text-slate-400">
              Interactive node graph. Click any state node to inspect exact $\alpha$-$\beta$ cutoffs and evaluations.
            </p>
          </div>
        </div>

        {/* Tree Settings */}
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
          {/* Depth selector */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2">Depth:</span>
            {[2, 3, 4].map((d) => (
              <button
                key={d}
                onClick={() => setVisDepth(d)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                  visDepth === d
                    ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          {/* Zoom controls */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
            <button
              onClick={handleZoomOut}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              title="Zoom Out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="text-[11px] font-mono font-bold text-slate-300 px-1.5">
              {Math.round(zoomScale * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              title="Zoom In"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Legend & Stats Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3.5 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-cyan-400 bg-cyan-950/80" />
            <span className="text-slate-300 font-semibold">Maximizer (X) Node</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-rose-400 bg-rose-950/80" />
            <span className="text-slate-300 font-semibold">Minimizer (O) Node</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-emerald-400 bg-emerald-950/80 ring-1 ring-emerald-400/50" />
            <span className="text-emerald-300 font-semibold">Best Path (PV)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-dashed border-rose-500 bg-rose-950/40" />
            <span className="text-rose-400 font-semibold">✂️ Pruned (β ≤ α)</span>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono">
          <span className="text-slate-400">Total Tree Nodes: <strong className="text-white">{treeReport.nodesEvaluated}</strong></span>
          <span className="text-rose-400">Cutoffs: <strong className="text-white">{treeReport.nodesPruned}</strong></span>
        </div>
      </div>

      {/* Interactive Tree Viewport */}
      <div className="relative w-full overflow-auto rounded-3xl border border-slate-800 bg-gradient-to-b from-slate-950 to-slate-900/90 p-8 min-h-[500px] shadow-2xl scrollbar-thin scrollbar-thumb-slate-800">
        <div
          style={{ transform: `scale(${zoomScale})`, transformOrigin: 'top center' }}
          className="transition-transform duration-200 flex justify-center min-w-max pb-16"
        >
          <TreeNodeCard node={rootNode} onSelect={setSelectedNode} isRoot={true} />
        </div>
      </div>

      {/* Node Inspector Modal/Drawer */}
      <AnimatePresence>
        {selectedNode && (
          <NodeInspectorDrawer
            node={selectedNode}
            onClose={() => setSelectedNode(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

interface TreeNodeCardProps {
  node: GameTreeNode;
  onSelect: (node: GameTreeNode) => void;
  isRoot?: boolean;
}

function TreeNodeCard({ node, onSelect, isRoot = false }: TreeNodeCardProps) {
  const isMaximizing = node.playerToMove === 'X';
  const row = node.moveIndex !== null ? Math.floor(node.moveIndex / 3) + 1 : '-';
  const col = node.moveIndex !== null ? (node.moveIndex % 3) + 1 : '-';

  return (
    <div className="flex flex-col items-center mx-2">
      {/* Node Box */}
      <motion.div
        whileHover={{ scale: 1.05, y: -2 }}
        onClick={() => onSelect(node)}
        className={`relative flex flex-col items-center p-2.5 rounded-2xl border cursor-pointer transition-all w-36 select-none shadow-md ${
          node.isPruned
            ? 'border-dashed border-rose-500/70 bg-rose-950/30 text-rose-300 opacity-80 hover:opacity-100'
            : node.isBestPath
            ? 'border-emerald-400 bg-emerald-950/70 shadow-[0_0_20px_rgba(16,185,129,0.35)] ring-2 ring-emerald-400/60'
            : isMaximizing
            ? 'border-cyan-500/60 bg-slate-900/90 text-cyan-300 hover:border-cyan-400'
            : 'border-rose-500/60 bg-slate-900/90 text-rose-300 hover:border-rose-400'
        }`}
      >
        {/* Top Badges */}
        <div className="flex items-center justify-between w-full mb-1.5 px-0.5">
          <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
            node.isBestPath
              ? 'bg-emerald-500 text-slate-950 font-black'
              : node.isPruned
              ? 'bg-rose-500/20 text-rose-300'
              : 'bg-slate-800 text-slate-400'
          }`}>
            {isRoot ? 'ROOT' : node.isPruned ? '✂️ Cutoff' : `Move (${row},${col})`}
          </span>
          <span className="text-[10px] font-mono font-bold text-slate-300">
            D{node.depth}
          </span>
        </div>

        {/* Mini 3x3 Board Thumbnail */}
        <div className="grid grid-cols-3 gap-0.5 w-14 h-14 p-1 rounded-lg bg-slate-950 border border-slate-800/80 mb-2">
          {node.board.map((cell, idx) => (
            <div
              key={idx}
              className={`flex items-center justify-center rounded-[2px] text-[10px] font-black ${
                idx === node.moveIndex
                  ? cell === 'X'
                    ? 'bg-cyan-500/30 text-cyan-300 ring-1 ring-cyan-400'
                    : 'bg-rose-500/30 text-rose-300 ring-1 ring-rose-400'
                  : cell === 'X'
                  ? 'text-cyan-400/80'
                  : cell === 'O'
                  ? 'text-rose-400/80'
                  : 'bg-slate-900/50'
              }`}
            >
              {cell}
            </div>
          ))}
        </div>

        {/* Evaluation & Alpha-Beta Info */}
        <div className="w-full space-y-1 text-center font-mono border-t border-slate-800/80 pt-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="text-slate-400 text-[10px]">Score:</span>
            <span className={node.score !== null && node.score > 0 ? 'text-emerald-400' : node.score !== null && node.score < 0 ? 'text-rose-400' : 'text-slate-300'}>
              {node.score !== null ? node.score : node.isPruned ? '✂️' : '?'}
            </span>
          </div>
          {node.alpha !== undefined && node.beta !== undefined && (
            <div className="flex items-center justify-between text-[9px] text-slate-400 bg-slate-950/60 px-1.5 py-0.5 rounded">
              <span>α:{node.alpha === -Infinity ? '-∞' : node.alpha}</span>
              <span>β:{node.beta === Infinity ? '+∞' : node.beta}</span>
            </div>
          )}
        </div>
      </motion.div>

      {/* Connectors and Children */}
      {node.children.length > 0 && (
        <div className="flex flex-col items-center mt-3">
          {/* Vertical stem from parent */}
          <div className={`w-0.5 h-4 ${node.isBestPath ? 'bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-slate-700'}`} />

          {/* Children container with horizontal bar */}
          <div className="relative flex pt-4 justify-center">
            {node.children.length > 1 && (
              <div className="absolute top-0 left-[calc(50%/node.children.length)] right-[calc(50%/node.children.length)] h-0.5 bg-slate-700" style={{ left: '3.5rem', right: '3.5rem' }} />
            )}
            <div className="flex gap-4 sm:gap-6">
              {node.children.map((child) => (
                <div key={child.id} className="relative flex flex-col items-center">
                  <div className={`absolute -top-4 w-0.5 h-4 ${child.isBestPath ? 'bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-slate-700'}`} />
                  <TreeNodeCard node={child} onSelect={onSelect} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function NodeInspectorDrawer({ node, onClose }: { node: GameTreeNode; onClose: () => void }) {
  const row = node.moveIndex !== null ? Math.floor(node.moveIndex / 3) + 1 : '-';
  const col = node.moveIndex !== null ? (node.moveIndex % 3) + 1 : '-';

  return (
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
        className="relative w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-5"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <GitBranch className="h-5 w-5 text-cyan-400" />
            <div>
              <h3 className="text-base font-bold text-white">Node Diagnostic Inspector</h3>
              <p className="text-xs text-slate-400">Exact algorithmic state snapshot</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Board preview */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">State Board at Depth {node.depth}</span>
            <div className="grid grid-cols-3 gap-1.5 aspect-square p-2 rounded-2xl bg-slate-950 border border-slate-800">
              {node.board.map((cell, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-center rounded-lg text-xl font-black ${
                    idx === node.moveIndex
                      ? 'border border-cyan-400 bg-cyan-500/20 text-cyan-300'
                      : cell === 'X'
                      ? 'text-cyan-400 bg-slate-900'
                      : cell === 'O'
                      ? 'text-rose-400 bg-slate-900'
                      : 'bg-slate-900/40'
                  }`}
                >
                  {cell}
                </div>
              ))}
            </div>
          </div>

          {/* Variables and metrics */}
          <div className="space-y-3 flex flex-col justify-between">
            <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs space-y-2">
              <div className="flex justify-between border-b border-slate-800/80 pb-1">
                <span className="text-slate-400">Node Type:</span>
                <span className="font-bold text-white">
                  {node.playerToMove === 'X' ? 'Maximizer (X)' : 'Minimizer (O)'}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-800/80 pb-1">
                <span className="text-slate-400">Selected Move:</span>
                <span className="font-bold text-cyan-400">
                  {node.moveIndex !== null ? `Cell (${row}, ${col})` : 'Root State'}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-800/80 pb-1">
                <span className="text-slate-400">Minimax Score:</span>
                <span className="font-bold text-emerald-400">
                  {node.score !== null ? node.score : node.isPruned ? '✂️ Pruned' : 'Unexplored'}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-800/80 pb-1">
                <span className="text-slate-400">Alpha (α) Bound:</span>
                <span className="font-bold text-indigo-400">
                  {node.alpha === -Infinity ? '-∞' : node.alpha ?? 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Beta (β) Bound:</span>
                <span className="font-bold text-rose-400">
                  {node.beta === Infinity ? '+∞' : node.beta ?? 'N/A'}
                </span>
              </div>
            </div>

            {node.isPruned ? (
              <div className="rounded-2xl border border-rose-500/40 bg-rose-950/30 p-3 space-y-1 text-xs text-rose-300">
                <div className="flex items-center gap-1.5 font-bold text-rose-400">
                  <Scissors className="h-4 w-4" />
                  <span>Alpha-Beta Cutoff Triggered</span>
                </div>
                <p className="text-[11px] leading-relaxed opacity-90 font-mono">
                  {node.prunedReason}
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/20 p-3 space-y-1 text-xs text-emerald-300">
                <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                  <Sparkles className="h-4 w-4" />
                  <span>Fully Evaluated Branch</span>
                </div>
                <p className="text-[11px] leading-relaxed opacity-90">
                  {node.explanation || `Node fully evaluated down to terminal or cutoff leaf.`}
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
