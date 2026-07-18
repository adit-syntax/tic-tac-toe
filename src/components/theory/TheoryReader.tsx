'use client';

import React, { useState } from 'react';
import { BookOpen, Cpu, Scissors, Zap, Award, HelpCircle, ChevronRight, CheckCircle2, AlertCircle, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TheoryReader() {
  const [activeTab, setActiveTab] = useState<'foundations' | 'minimax' | 'alphabeta' | 'complexity' | 'interview'>('foundations');
  const [openAnswerIndex, setOpenAnswerIndex] = useState<number | null>(0);

  const chapters = [
    { id: 'foundations', label: '1. Game Theory Foundations', icon: BookOpen },
    { id: 'minimax', label: '2. Minimax Algorithm', icon: Cpu },
    { id: 'alphabeta', label: '3. Alpha-Beta Pruning Math', icon: Scissors },
    { id: 'complexity', label: '4. Complexity & Scaling Table', icon: Layers },
    { id: 'interview', label: '5. Top 10 Interview Q&As', icon: Award }
  ];

  const interviewQuestions = [
    {
      q: 'How do you modify standard Minimax to handle games with stochastic elements (e.g. Backgammon with dice rolls)?',
      hint: 'Think about probability distributions instead of deterministic child states.',
      a: 'We use the Expectiminimax algorithm. Instead of only Maximizing (X) and Minimizing (O) nodes, we introduce Chance Nodes between player turns. At a Chance Node, the evaluation is the expected value (weighted sum) of its children: E = ∑ (P(outcome) * Minimax(child_outcome)). For Backgammon, each chance node has 21 possible distinct dice roll outcomes, weighting the downstream minimax values by their mathematical probabilities.'
    },
    {
      q: 'Why do we use heuristics like (+10 - depth) for wins instead of just (+10)? What algorithmic bug occurs without the depth penalty?',
      hint: 'Consider two paths: winning in 1 move vs winning in 5 moves.',
      a: 'Without subtracting the depth (`10 - depth` for Maximizer or `depth - 10` for Minimizer), the AI evaluates a win in 1 move to have the exact same score (+10) as a win in 5 moves. Consequently, the AI becomes indifferent and might choose a slower winning path, giving the human opponent unnecessary extra turns to find a defensive error. Subtacting depth ensures the AI prefers the shortest path to victory and the longest path to defeat.'
    },
    {
      q: 'What is the exact mathematical proof for the Alpha-Beta Pruning condition (β ≤ α)? Why can we safely discard all remaining sibling nodes without missing a better move?',
      hint: 'Trace what Alpha represents for the parent vs what Beta represents for the child.',
      a: 'Let node N be a Minimizing child of a Maximizing parent P. Alpha (α) is the best score P has already guaranteed from previously explored children along the path from root. When exploring N\'s children, Beta (β) tracks the minimum score N will return. If at any point β ≤ α, we know N\'s final returned score will be at most β, which is less than or equal to α. Since P is Maximizing and already has an option guaranteed to yield at least α, P will NEVER choose N. Therefore, evaluating N\'s remaining children cannot possibly change P\'s decision or the root minimax value.'
    },
    {
      q: 'How does Move Ordering impact the efficiency of Alpha-Beta Pruning? What happens in the worst case vs the best case?',
      hint: 'Compare checking the best move first vs checking the worst move first.',
      a: 'In the worst case (where child nodes are evaluated in reverse order of quality—worst moves checked first), Alpha-Beta Pruning achieves zero cutoffs, resulting in O(b^d) time complexity identical to standard Minimax. In the best case (where the optimal move is always evaluated first at every node), Alpha-Beta cuts off the maximum possible branches, reducing time complexity to O(b^(d/2)). This effectively doubles the searchable depth within the same time budget!'
    },
    {
      q: 'What are Transposition Tables, and how do they optimize Minimax in games like Chess or Connect Four?',
      hint: 'Can the same board position be reached through different move sequences?',
      a: 'A Transposition Table is a hash table (typically indexed using Zobrist Hashing) that caches previously evaluated board states along with their minimax score, search depth, and alpha-beta flags (exact, lower bound, or upper bound). Because different move sequences frequently lead to the exact same board state (transpositions), caching results avoids redundant exponential recalculation of identical subtrees.'
    },
    {
      q: 'Why can we solve Tic-Tac-Toe perfectly down to depth 9 using exact Minimax, but cannot do the same for Chess or Go?',
      hint: 'Compare state space sizes and Shannon numbers.',
      a: 'Tic-Tac-Toe has a very small state space: 9! = 362,880 total sequences, which reduces to just 25,516 unique legal games when accounting for early terminal states. A modern CPU can traverse all 25,516 nodes in under 2 milliseconds! Chess, however, has a state space of ~10^120 (the Shannon Number) and Go has ~10^360. Traversing 10^120 nodes is physically impossible (exceeding the number of atoms in the observable universe ~10^80), which requires depth-limited search with evaluation functions and Monte Carlo Tree Search (MCTS).'
    },
    {
      q: 'What is Iterative Deepening Search (IDS), and why is it universally combined with Alpha-Beta Pruning in time-constrained game engines?',
      hint: 'How do you return the best move when the user clock runs out mid-search?',
      a: 'Iterative Deepening performs repeated depth-first searches with increasing depth limits (Depth 1, then Depth 2, Depth 3, etc.) until the time budget expires. Although repeating shallow searches seems redundant, the time spent on shallower depths is a tiny fraction (< 1/(b-1)) of the deepest search. Crucially, the best move discovered at Depth N-1 serves as the first move examined at Depth N, providing near-optimal Move Ordering that maximizes Alpha-Beta cutoffs and far outweighs the overhead!'
    },
    {
      q: 'How do you handle Horizon Effect in depth-limited Minimax searches?',
      hint: 'What happens when a queen capture occurs right at the depth cutoff limit?',
      a: 'The Horizon Effect occurs when an inevitable negative event (e.g. losing a major piece) is pushed just beyond the search depth limit by making delaying sacrifices, causing the AI to mistakenly believe it avoided the disaster. To solve this, game engines implement Quiescence Search: when the search reaches the depth limit, instead of immediately returning the static evaluation, it continues searching non-quiet moves (captures, checks, and direct threats) until a quiet/stable position is reached before evaluating.'
    },
    {
      q: 'Is Tic-Tac-Toe a zero-sum game of perfect information? What does Nash Equilibrium state about optimal play?',
      hint: 'Can any player win if both players play without errors?',
      a: 'Yes, Tic-Tac-Toe is a finite, deterministic, two-player zero-sum game of perfect information. By Zermelo\'s Theorem and Von Neumann\'s Minimax Theorem, such games always possess a pure-strategy Nash Equilibrium. For Tic-Tac-Toe, the minimax value at the empty root board is exactly 0. This proves that if both Player X and Player O play optimally, the game will always end in a Draw 100% of the time.'
    },
    {
      q: 'Can Alpha-Beta Pruning be parallelized across multiple CPU cores? What algorithm accomplishes this?',
      hint: 'How do threads share alpha and beta bounds across different subtrees?',
      a: 'Yes, parallelization is achieved using algorithms like Parallel Alpha-Beta, Young Brothers Wait Concept (YBWC), or Lazy SMP. In YBWC, the first child of a node is searched sequentially by the master thread to establish strong Alpha/Beta bounds. Once the first child returns, all remaining "younger brothers" (siblings) are dispatched across available worker threads in parallel using shared atomic alpha-beta bounds in memory.'
    }
  ];

  return (
    <div className="w-full space-y-8 max-w-5xl mx-auto">
      {/* Chapter Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-2 backdrop-blur-xl shadow-lg">
        {chapters.map((ch) => {
          const Icon = ch.icon;
          const isActive = activeTab === ch.id;
          return (
            <button
              key={ch.id}
              onClick={() => setActiveTab(ch.id as any)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{ch.label}</span>
            </button>
          );
        })}
      </div>

      {/* Chapter Content */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6">
        {activeTab === 'foundations' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 text-slate-300">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-black text-white">Chapter 1: Game Theory Foundations</h2>
              <p className="text-sm text-cyan-400 font-semibold mt-1">Zero-Sum Games, State Spaces, and Nash Equilibrium</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-slate-800/80 bg-slate-950/80 p-5 space-y-3">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-cyan-400" />
                  What is a Zero-Sum Game?
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
                  In game theory, a <strong>Zero-Sum Game</strong> is a mathematical representation of a situation where one participant\'s gain or loss of utility is exactly balanced by the losses or gains of the other participants. If we assign a numerical score to the outcome (+10 for Player X win, -10 for Player O win, 0 for Draw), the sum of both players\' payoffs is always precisely zero:
                </p>
                <div className="rounded-xl bg-slate-900 border border-slate-800 p-3 font-mono text-xs text-center text-cyan-300">
                  Payoff(Maximizer X) + Payoff(Minimizer O) = 0
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800/80 bg-slate-950/80 p-5 space-y-3">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-indigo-400" />
                  Perfect Information & Determinism
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
                  Tic-Tac-Toe is a game of <strong>Perfect Information</strong> because both players can see the entire state of the board at all times—there are no hidden cards, fog of war, or private variables. It is also completely <strong>Deterministic</strong> because there are no dice rolls or random chance events. Every move leads to a known, guaranteed subsequent board state.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-cyan-500/30 bg-cyan-950/20 p-5 space-y-3">
              <h3 className="text-base font-bold text-cyan-300 flex items-center gap-2">
                <Zap className="h-5 w-5 text-cyan-400" />
                The Tic-Tac-Toe State Space & Combinatorics
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
                At the root (empty board), Player X has 9 options. Player O then has 8 options, Player X has 7 options, and so forth. The total number of possible move permutations without early win termination is:
              </p>
              <div className="rounded-xl bg-slate-950/90 border border-cyan-500/30 p-4 font-mono text-sm text-center text-cyan-400 font-bold">
                9! = 9 × 8 × 7 × 6 × 5 × 4 × 3 × 2 × 1 = 362,880 Permutations
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
                However, many games terminate early (e.g. Player X wins on move 5). When accounting for early wins and removing invalid boards, there are exactly <strong>25,516 unique legal game sequences</strong>. Because this finite number is well within modern CPU capacity, we can generate the entire complete game tree in milliseconds to determine the absolute optimal strategy!
              </p>
            </div>
          </motion.div>
        )}

        {activeTab === 'minimax' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 text-slate-300">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-black text-white">Chapter 2: The Minimax Algorithm</h2>
              <p className="text-sm text-cyan-400 font-semibold mt-1">Adversarial Search, Depth-First Recursion, and Score Propagation</p>
            </div>

            <div className="space-y-4">
              <p className="text-sm leading-relaxed">
                The <strong>Minimax Algorithm</strong> is a recursive decision-making rule used in artificial intelligence for two-player zero-sum games. The fundamental intuition is adversarial assuming perfect play:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-cyan-500/40 bg-slate-950 p-4 space-y-2">
                  <div className="text-sm font-bold text-cyan-400 uppercase">1. Maximizing Player (Player X)</div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Seeks to maximize the evaluation score. At any Maximizing node, the AI examines all child branches and selects the move with the <strong>maximum possible return</strong>: <code className="text-cyan-300">Score = max(child_scores)</code>.
                  </p>
                </div>

                <div className="rounded-2xl border border-rose-500/40 bg-slate-950 p-4 space-y-2">
                  <div className="text-sm font-bold text-rose-400 uppercase">2. Minimizing Player (Player O)</div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Seeks to minimize the evaluation score. At any Minimizing node, the AI assumes the opponent will play perfectly to counter our moves, selecting the <strong>minimum possible return</strong>: <code className="text-rose-300">Score = min(child_scores)</code>.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-3 font-mono text-xs">
              <div className="text-slate-400 font-bold border-b border-slate-800 pb-2">Recursive Minimax Pseudocode:</div>
              <pre className="text-cyan-300 overflow-x-auto leading-relaxed">
{`function minimax(board, depth, isMaximizing):
  // 1. Base Case: Check for terminal states
  if checkWinner(board) == 'X': return +10 - depth
  if checkWinner(board) == 'O': return depth - 10
  if isFull(board):             return 0

  // 2. Recursive Step for Maximizer (X)
  if isMaximizing:
    maxEval = -Infinity
    for move in getValidMoves(board):
      makeMove(board, move, 'X')
      eval = minimax(board, depth + 1, false)
      undoMove(board, move)
      maxEval = max(maxEval, eval)
    return maxEval

  // 3. Recursive Step for Minimizer (O)
  else:
    minEval = +Infinity
    for move in getValidMoves(board):
      makeMove(board, move, 'O')
      eval = minimax(board, depth + 1, true)
      undoMove(board, move)
      minEval = min(minEval, eval)
    return minEval`}
              </pre>
            </div>
          </motion.div>
        )}

        {activeTab === 'alphabeta' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 text-slate-300">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-black text-white">Chapter 3: Alpha-Beta Pruning Math</h2>
              <p className="text-sm text-cyan-400 font-semibold mt-1">Eliminating Exponential Waste via Mathematical Cutoffs ($\beta \le \alpha$)</p>
            </div>

            <p className="text-sm leading-relaxed">
              Standard Minimax evaluates every single leaf node in the game tree ($O(b^d)$ time complexity). However, many branches can be mathematically proven to be irrelevant before we even finish traversing them! <strong>Alpha-Beta Pruning</strong> maintains two dynamic bounds along the path from the root:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-indigo-500/40 bg-slate-950 p-4 space-y-2">
                <div className="text-sm font-bold text-indigo-400">Alpha (α) Bound — The Maximizer\'s Floor</div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Alpha is the best (highest) score that the Maximizing player has already guaranteed along the path to the root. It starts at $-\infty$ and only increases when the Maximizer finds a better child choice.
                </p>
              </div>

              <div className="rounded-2xl border border-rose-500/40 bg-slate-950 p-4 space-y-2">
                <div className="text-sm font-bold text-rose-400">Beta (β) Bound — The Minimizer\'s Ceiling</div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Beta is the best (lowest) score that the Minimizing player has already guaranteed along the path to the root. It starts at $+\infty$ and only decreases when the Minimizer finds a better child choice.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-rose-500/40 bg-rose-950/20 p-5 space-y-3">
              <h3 className="text-base font-bold text-rose-300 flex items-center gap-2">
                <Scissors className="h-5 w-5 text-rose-400" />
                The Cutoff Proof: Why β ≤ α Stops Recursion
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-200 font-mono">
                Suppose the Minimizing player is exploring child moves at node N, and has already found one child that returns a score of <strong>2</strong> ($\beta = 2$). Now, we check our parent node P (a Maximizer), whose current Alpha bound is <strong>5</strong> ($\alpha = 5$).
              </p>
              <div className="rounded-xl bg-slate-950 border border-rose-500/40 p-4 text-xs font-mono text-rose-300 space-y-1">
                <div>Parent Maximizer P has already guaranteed a path yielding at least α = 5.</div>
                <div>Child Minimizer N will guarantee a score of AT MOST β = 2.</div>
                <div className="text-white font-bold pt-1 border-t border-slate-800">
                  Conclusion: Since 2 ≤ 5, Parent P will NEVER choose Node N! Therefore, exploring any more children of Node N is 100% wasted computation. Prune immediately!
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'complexity' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 text-slate-300">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-black text-white">Chapter 4: Algorithmic Complexity Table</h2>
              <p className="text-sm text-cyan-400 font-semibold mt-1">Comparing State Spaces and Search Feasibility Across Games</p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead className="bg-slate-900 font-bold text-slate-300 border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Game</th>
                    <th className="py-3.5 px-4">Board Size</th>
                    <th className="py-3.5 px-4">Avg Branching Factor (b)</th>
                    <th className="py-3.5 px-4">Avg Game Depth (d)</th>
                    <th className="py-3.5 px-4">State Space Size</th>
                    <th className="py-3.5 px-4">Optimal AI Algorithm</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 font-mono text-slate-300">
                  <tr className="bg-cyan-950/20 font-bold">
                    <td className="py-3 px-4 text-cyan-400">Tic-Tac-Toe</td>
                    <td className="py-3 px-4">3 × 3 (9 cells)</td>
                    <td className="py-3 px-4">~4.5</td>
                    <td className="py-3 px-4">9 moves</td>
                    <td className="py-3 px-4 text-emerald-400">25,516 states</td>
                    <td className="py-3 px-4 text-cyan-300">Exact Minimax / α-β Pruning</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-white">Connect Four</td>
                    <td className="py-3 px-4">7 × 6 (42 cells)</td>
                    <td className="py-3 px-4">~4</td>
                    <td className="py-3 px-4">36 moves</td>
                    <td className="py-3 px-4 text-amber-300">4.5 × 10¹² states</td>
                    <td className="py-3 px-4">α-β + Transposition Tables + Bitboards</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-white">Checkers</td>
                    <td className="py-3 px-4">8 × 8 (32 active)</td>
                    <td className="py-3 px-4">~3</td>
                    <td className="py-3 px-4">70 moves</td>
                    <td className="py-3 px-4 text-amber-400">5.0 × 10²⁰ states</td>
                    <td className="py-3 px-4">Weakly Solved (Chinook AI with endgame DBs)</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-white">Chess</td>
                    <td className="py-3 px-4">8 × 8 (64 squares)</td>
                    <td className="py-3 px-4">~35</td>
                    <td className="py-3 px-4">80 plies</td>
                    <td className="py-3 px-4 text-rose-400">10¹²⁰ (Shannon Number)</td>
                    <td className="py-3 px-4">α-β + NNUE / Monte Carlo Tree Search (AlphaZero)</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-white">Go (Weiqi)</td>
                    <td className="py-3 px-4">19 × 19 (361 points)</td>
                    <td className="py-3 px-4">~250</td>
                    <td className="py-3 px-4">150 moves</td>
                    <td className="py-3 px-4 text-rose-500 font-bold">10³⁶⁰ states</td>
                    <td className="py-3 px-4">Deep Reinforcement Learning + MCTS (AlphaGo)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === 'interview' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-black text-white">Chapter 5: Top 10 FAANG / Quant Interview Q&As</h2>
              <p className="text-sm text-cyan-400 font-semibold mt-1">Master High-Frequency Technical Questions on Minimax & Game Theory</p>
            </div>

            <div className="space-y-3">
              {interviewQuestions.map((q, idx) => {
                const isOpen = openAnswerIndex === idx;
                return (
                  <div key={idx} className="rounded-2xl border border-slate-800 bg-slate-950/80 overflow-hidden transition-all">
                    <button
                      onClick={() => setOpenAnswerIndex(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 p-4 text-left font-bold text-sm text-white hover:bg-slate-900/60 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400 text-xs font-mono">
                          Q{idx + 1}
                        </span>
                        <span className="leading-snug">{q.q}</span>
                      </div>
                      <ChevronRight className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-90 text-cyan-400' : ''}`} />
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="px-4 pb-4 space-y-3 border-t border-slate-900 pt-3"
                        >
                          <div className="flex items-center gap-2 text-xs font-mono text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-1.5">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span><strong>Hint:</strong> {q.hint}</span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80">
                            {q.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
