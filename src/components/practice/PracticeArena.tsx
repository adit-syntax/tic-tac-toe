'use client';

import React, { useState } from 'react';
import { Award, CheckCircle2, XCircle, HelpCircle, Sparkles, RotateCcw, Download, Scissors, Cpu, Target } from 'lucide-react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';

interface Puzzle {
  id: number;
  title: string;
  category: 'Alpha-Beta Spotter' | 'Score Propagation' | 'Winning Move';
  desc: string;
  board?: (string | null)[];
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export default function PracticeArena() {
  const [mode, setMode] = useState<'puzzles' | 'quiz'>('puzzles');

  // Mini Puzzles State
  const [activePuzzleIndex, setActivePuzzleIndex] = useState<number>(0);
  const [puzzleSelectedOption, setPuzzleSelectedOption] = useState<number | null>(null);
  const [puzzleSubmitted, setPuzzleSubmitted] = useState<boolean>(false);

  // Quiz State
  const [currentQuizIndex, setCurrentQuizIndex] = useState<number>(0);
  const [quizAnswers, setQuizAnswers] = useState<(number | null)[]>(Array(10).fill(null));
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [userName, setUserName] = useState<string>('Alex Rivera');
  const [showCertModal, setShowCertModal] = useState<boolean>(false);

  const puzzles: Puzzle[] = [
    {
      id: 1,
      title: 'Spot the Alpha-Beta Cutoff Branch',
      category: 'Alpha-Beta Spotter',
      desc: 'Maximizer parent P has established Alpha (α) = 5. Its second child node N (a Minimizer) explores its first leaf and receives a score of 3 (Beta (β) becomes 3). What happens to N\'s remaining 2 unexplored children?',
      options: [
        'They must be explored sequentially to verify if they yield a lower score.',
        'They are pruned immediately because β (3) ≤ α (5). Parent P will never choose N!',
        'They are explored in parallel to update the global Alpha bound.',
        'They cause Alpha to decrease from 5 down to 3.'
      ],
      correctAnswer: 1,
      explanation: 'Because N is Minimizing, N will guarantee a return score of at most β = 3. Since the Maximizing parent P already has a guaranteed alternative yielding α = 5, P will never select node N (3 < 5). Therefore, evaluating N\'s remaining children cannot change P\'s choice. Prune immediately!'
    },
    {
      id: 2,
      title: 'Calculate Root Minimax Score Propagation',
      category: 'Score Propagation',
      desc: 'A Maximizing root node R has two Minimizing children: M1 and M2. M1 has leaf scores [-10, +10], and M2 has leaf scores [0, +8]. What is the exact minimax score propagated up to Root R?',
      options: [
        'Score = +10 (The absolute maximum leaf value across all branches)',
        'Score = -10 (Because M1 chooses -10, and M2 chooses 0; R chooses max(-10, 0) = 0)',
        'Score = 0 (Because Minimizer M1 returns min(-10, +10) = -10, Minimizer M2 returns min(0, +8) = 0, and Maximizer R chooses max(-10, 0) = 0)',
        'Score = +4 (The average expected payoff of all leaves)'
      ],
      correctAnswer: 2,
      explanation: 'Step 1: Minimizer M1 evaluates min(-10, +10) = -10. Step 2: Minimizer M2 evaluates min(0, +8) = 0. Step 3: Maximizer Root R evaluates max(M1, M2) = max(-10, 0) = 0. Thus, the correct propagated score is 0!'
    },
    {
      id: 3,
      title: 'Find the Only Winning Move (Mid-Game Board)',
      category: 'Winning Move',
      desc: 'Given the Tic-Tac-Toe board below where it is Player X\'s turn, which cell coordinate (Row, Col) must X select to block O\'s fork and guarantee a win?',
      board: [
        'X', null, 'O',
        null, 'X', null,
        'O', null, null
      ],
      options: [
        'Cell (1, 2) — Top Middle',
        'Cell (3, 3) — Bottom Right diagonal completing X\'s winning line!',
        'Cell (2, 1) — Middle Left',
        'Cell (3, 2) — Bottom Middle'
      ],
      correctAnswer: 1,
      explanation: 'Player X occupies cells (1,1) [idx 0] and (2,2) [idx 4]. Selecting cell (3,3) [idx 8] completes the main diagonal (0, 4, 8) with three consecutive X symbols, securing an immediate terminal win (+10 score) before O can threaten any counter!'
    }
  ];

  const quizQuestions = [
    {
      q: 'In standard Minimax, how many total unique legal Tic-Tac-Toe game sequences exist (after accounting for early terminal wins and invalid states)?',
      options: ['9! = 362,880', '25,516', '19,683 (3^9)', '4,520,100'],
      correct: 1,
      rationale: 'While 9! (362,880) is the total permutation of 9 cells, early terminal wins stop the game immediately, leaving exactly 25,516 unique legal game sequences.'
    },
    {
      q: 'What is the worst-case time complexity of standard Minimax without Alpha-Beta Pruning, where b is the branching factor and d is the search depth?',
      options: ['O(b * d)', 'O(b + d)', 'O(b^d)', 'O(d^b)'],
      correct: 2,
      rationale: 'Minimax must explore every single leaf node in the depth-first search tree, yielding exponential time complexity O(b^d).'
    },
    {
      q: 'When Alpha-Beta Pruning is applied with optimal move ordering (best choices evaluated first), what does the time complexity become?',
      options: ['O(1)', 'O(b^(d/2))', 'O(b * log d)', 'O(b / 2)'],
      correct: 1,
      rationale: 'Optimal move ordering allows Alpha-Beta to prune almost half the exponential branches, reducing time complexity from O(b^d) to O(b^(d/2)). This effectively doubles the searchable depth!'
    },
    {
      q: 'At the start of the recursive Minimax search, what are the initial starting values of Alpha (α) and Beta (β)?',
      options: ['α = 0, β = 0', 'α = +∞, β = -∞', 'α = -∞, β = +∞', 'α = -10, β = +10'],
      correct: 2,
      rationale: 'Alpha represents the Maximizer\'s guaranteed floor (starts at -∞), and Beta represents the Minimizer\'s guaranteed ceiling (starts at +∞).'
    },
    {
      q: 'If Player X and Player O both play with 100% mathematical perfection using Minimax down to depth 9, what is the guaranteed outcome of Tic-Tac-Toe?',
      options: ['Player X always wins because X goes first', 'Player O always wins because of defensive advantage', 'The game will always end in a Draw (Score 0)', 'The game outcome is stochastic and depends on the first move'],
      correct: 2,
      rationale: 'Tic-Tac-Toe has a game-theoretic value of exactly 0 at the empty root. Perfect play from both sides guarantees a Draw 100% of the time.'
    },
    {
      q: 'Why do we subtract depth when scoring a Maximizer win (`10 - depth`) instead of just returning +10?',
      options: ['To prevent integer overflow in C++', 'To ensure the AI prefers the fastest winning path over slower delayed wins', 'Because depth is an estimate of remaining memory', 'To penalize the AI for taking more CPU time'],
      correct: 1,
      rationale: 'Subtracting depth ensures that winning in 1 move (`10 - 1 = +9`) has a strictly higher minimax value than winning in 5 moves (`10 - 5 = +5`).'
    },
    {
      q: 'What is the exact condition that triggers an Alpha-Beta Pruning cutoff?',
      options: ['α == 0 && β == 0', 'β ≤ α', 'α + β > 100', 'depth >= max_depth'],
      correct: 1,
      rationale: 'When β ≤ α, the Minimizer\'s ceiling is lower than or equal to the Maximizer\'s floor, meaning the parent node will never select this subtree.'
    },
    {
      q: 'In algorithmic game theory, what is a Transposition Table?',
      options: ['A database of all possible dice rolls', 'A hash table that caches previously evaluated board positions to eliminate redundant subtree recomputation', 'A table showing the rules of chess moves', 'A CSS flexbox table layout'],
      correct: 1,
      rationale: 'Transposition Tables use Zobrist Hashing to store evaluated positions, allowing engines to skip recalculating states reached via different move orders.'
    },
    {
      q: 'Why does Deep Blue or Stockfish (Chess) require heuristic evaluation functions and iterative deepening, unlike our Tic-Tac-Toe exact solver?',
      options: ['Because chess has hidden cards', 'Because the Shannon Number (~10^120 states) makes traversing the exact terminal tree physically impossible', 'Because chess is not a zero-sum game', 'Because C++ cannot handle recursion deeper than 10 levels'],
      correct: 1,
      rationale: 'The state space of Chess (~10^120) vastly exceeds the number of atoms in the observable universe (~10^80), necessitating depth-limited search with heuristic evaluations.'
    },
    {
      q: 'What is the space complexity (RAM footprint) of Minimax with Alpha-Beta Pruning at search depth d?',
      options: ['O(b^d)', 'O(b * d)', 'O(d)', 'O(1)'],
      correct: 2,
      rationale: 'Because Minimax performs a Depth-First Search (DFS), it only needs to store the path from the root to the current leaf on the call stack, requiring linear space O(d).'
    }
  ];

  const activePuzzle = puzzles[activePuzzleIndex];

  const handlePuzzleSubmit = () => {
    if (puzzleSelectedOption === null) return;
    setPuzzleSubmitted(true);
    if (puzzleSelectedOption === activePuzzle.correctAnswer) {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    }
  };

  const handleQuizAnswer = (idx: number, optionIdx: number) => {
    if (quizSubmitted) return;
    const updated = [...quizAnswers];
    updated[idx] = optionIdx;
    setQuizAnswers(updated);
  };

  const calculateQuizScore = () => {
    let score = 0;
    quizAnswers.forEach((ans, idx) => {
      if (ans === quizQuestions[idx].correct) score++;
    });
    return score;
  };

  const handleQuizSubmit = () => {
    setQuizSubmitted(true);
    const score = calculateQuizScore();
    if (score >= 8) {
      confetti({ particleCount: 150, spread: 100, origin: { y: 0.5 } });
      setTimeout(() => setShowCertModal(true), 800);
    }
  };

  const handleQuizReset = () => {
    setQuizAnswers(Array(10).fill(null));
    setQuizSubmitted(false);
    setShowCertModal(false);
  };

  return (
    <div className="w-full space-y-6 max-w-5xl mx-auto">
      {/* Mode Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 backdrop-blur-xl shadow-lg">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Practice Arena & Algorithmic Mastery Lab</h3>
            <p className="text-xs text-slate-400">
              Solve guided game theory mini-puzzles or challenge the 10-question certification quiz.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 p-1">
          <button
            onClick={() => setMode('puzzles')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              mode === 'puzzles'
                ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Target className="h-4 w-4" />
            <span>Mini Puzzles ({puzzles.length})</span>
          </button>
          <button
            onClick={() => setMode('quiz')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              mode === 'quiz'
                ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Award className="h-4 w-4" />
            <span>Mastery Quiz (10 Qs)</span>
          </button>
        </div>
      </div>

      {/* Mini Puzzles View */}
      {mode === 'puzzles' && (
        <div className="space-y-6">
          {/* Puzzle Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {puzzles.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => {
                  setActivePuzzleIndex(idx);
                  setPuzzleSelectedOption(null);
                  setPuzzleSubmitted(false);
                }}
                className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-all ${
                  activePuzzleIndex === idx
                    ? 'border-cyan-500/60 bg-cyan-500/20 text-cyan-300 shadow-md'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
                }`}
              >
                <span>Puzzle #{p.id}: {p.title}</span>
              </button>
            ))}
          </div>

          {/* Puzzle Card */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-bold uppercase text-cyan-400 border border-cyan-500/30">
                  {activePuzzle.category}
                </span>
                <h3 className="text-xl font-black text-white mt-2">{activePuzzle.title}</h3>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              {activePuzzle.desc}
            </p>

            {/* If puzzle has board */}
            {activePuzzle.board && (
              <div className="flex justify-center py-2">
                <div className="grid grid-cols-3 gap-2 w-48 h-48 p-3 rounded-2xl bg-slate-950 border border-slate-800 shadow-inner">
                  {activePuzzle.board.map((cell, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center justify-center rounded-xl text-3xl font-black ${
                        cell === 'X'
                          ? 'text-cyan-400 bg-slate-900 shadow-sm shadow-cyan-500/20'
                          : cell === 'O'
                          ? 'text-rose-400 bg-slate-900 shadow-sm shadow-rose-500/20'
                          : 'bg-slate-900/30 border border-dashed border-slate-800 text-slate-600'
                      }`}
                    >
                      {cell || idx}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Options */}
            <div className="space-y-3">
              {activePuzzle.options.map((optionText, optIdx) => {
                const isSelected = puzzleSelectedOption === optIdx;
                const isCorrect = optIdx === activePuzzle.correctAnswer;
                let btnStyle = 'border-slate-800 bg-slate-950/80 text-slate-300 hover:border-slate-700 hover:bg-slate-900';

                if (puzzleSubmitted) {
                  if (isCorrect) btnStyle = 'border-emerald-500 bg-emerald-500/20 text-emerald-300 font-bold';
                  else if (isSelected && !isCorrect) btnStyle = 'border-rose-500 bg-rose-500/20 text-rose-300 line-through';
                } else if (isSelected) {
                  btnStyle = 'border-cyan-500 bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400';
                }

                return (
                  <button
                    key={optIdx}
                    onClick={() => !puzzleSubmitted && setPuzzleSelectedOption(optIdx)}
                    disabled={puzzleSubmitted}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl border text-left text-xs sm:text-sm transition-all ${btnStyle}`}
                  >
                    <span className="leading-relaxed">{optionText}</span>
                    {puzzleSubmitted && isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 ml-2" />}
                    {puzzleSubmitted && isSelected && !isCorrect && <XCircle className="h-5 w-5 text-rose-400 shrink-0 ml-2" />}
                  </button>
                );
              })}
            </div>

            {/* Submit / Action */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              {!puzzleSubmitted ? (
                <button
                  onClick={handlePuzzleSubmit}
                  disabled={puzzleSelectedOption === null}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-cyan-500/25 disabled:opacity-40 transition-all hover:scale-105 ml-auto"
                >
                  <span>Verify Answer</span>
                </button>
              ) : (
                <div className="w-full space-y-4">
                  <div className={`rounded-2xl p-4 border text-xs sm:text-sm leading-relaxed ${
                    puzzleSelectedOption === activePuzzle.correctAnswer
                      ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                      : 'border-rose-500/40 bg-rose-950/30 text-rose-300'
                  }`}>
                    <div className="font-bold mb-1 flex items-center gap-1.5">
                      {puzzleSelectedOption === activePuzzle.correctAnswer ? '🎉 Correct Analysis!' : '❌ Incorrect Selection'}
                    </div>
                    {activePuzzle.explanation}
                  </div>
                  <button
                    onClick={() => {
                      setPuzzleSelectedOption(null);
                      setPuzzleSubmitted(false);
                    }}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-300 hover:text-white transition-colors"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Try Again</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quiz View */}
      {mode === 'quiz' && (
        <div className="space-y-6">
          {/* Quiz Score Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl">
            <div>
              <h3 className="text-lg font-bold text-white">Algorithmic Certification Exam</h3>
              <p className="text-xs text-slate-400 mt-1">
                Answer all 10 questions and achieve $\ge 80\%$ (8/10) to earn your verifiable diploma.
              </p>
            </div>

            {quizSubmitted && (
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-xs text-slate-400 uppercase font-semibold">Final Exam Score</div>
                  <div className={`text-2xl font-black font-mono ${calculateQuizScore() >= 8 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {calculateQuizScore()} / 10 ({calculateQuizScore() * 10}%)
                  </div>
                </div>
                {calculateQuizScore() >= 8 ? (
                  <button
                    onClick={() => setShowCertModal(true)}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-500/25 animate-bounce"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>View Diploma</span>
                  </button>
                ) : (
                  <button
                    onClick={handleQuizReset}
                    className="flex items-center gap-1.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/40 px-4 py-2.5 text-xs font-bold hover:bg-rose-500/30 transition-colors"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Retake Exam</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Quiz Questions List */}
          <div className="space-y-4">
            {quizQuestions.map((item, qIdx) => {
              const selectedOpt = quizAnswers[qIdx];
              return (
                <div key={qIdx} className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl shadow-lg space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <h4 className="text-sm sm:text-base font-bold text-white leading-snug">
                      <span className="text-cyan-400 font-mono mr-2">Q{qIdx + 1}.</span>
                      {item.q}
                    </h4>
                    {quizSubmitted && (
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        selectedOpt === item.correct ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                      }`}>
                        {selectedOpt === item.correct ? '✓ Correct (+10)' : '✗ Incorrect (0)'}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {item.options.map((optText, optIdx) => {
                      const isChosen = selectedOpt === optIdx;
                      const isCorrect = optIdx === item.correct;
                      let btnStyle = 'border-slate-800 bg-slate-950/80 text-slate-300 hover:border-slate-700';

                      if (quizSubmitted) {
                        if (isCorrect) btnStyle = 'border-emerald-500 bg-emerald-500/20 text-emerald-300 font-bold';
                        else if (isChosen && !isCorrect) btnStyle = 'border-rose-500 bg-rose-500/20 text-rose-300 line-through';
                      } else if (isChosen) {
                        btnStyle = 'border-cyan-500 bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400';
                      }

                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleQuizAnswer(qIdx, optIdx)}
                          disabled={quizSubmitted}
                          className={`flex items-center justify-between p-3.5 rounded-2xl border text-left text-xs sm:text-sm transition-all ${btnStyle}`}
                        >
                          <span>{optText}</span>
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && (
                    <div className="rounded-2xl border border-slate-800/80 bg-slate-950 p-3.5 text-xs text-slate-300 leading-relaxed font-mono">
                      <strong className="text-cyan-400">Algorithmic Rationale: </strong>
                      {item.rationale}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Quiz Submit Button */}
          {!quizSubmitted && (
            <div className="flex justify-end pt-4">
              <button
                onClick={handleQuizSubmit}
                disabled={quizAnswers.some(ans => ans === null)}
                className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-8 py-4 text-sm font-black text-white shadow-xl shadow-cyan-500/25 disabled:opacity-40 transition-all hover:scale-105"
              >
                <Award className="h-5 w-5" />
                <span>Submit Final Exam ({quizAnswers.filter(a => a !== null).length} / 10 Completed)</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Certificate Modal */}
      <AnimatePresence>
        {showCertModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCertModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl rounded-3xl border border-cyan-500/40 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 p-8 shadow-2xl space-y-6 text-center overflow-hidden"
            >
              <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl" />
              <div className="absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl" />

              <div className="flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 text-white shadow-xl shadow-cyan-500/30">
                  <Award className="h-8 w-8" />
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                  Tic Tac Toe AI Lab · Verified Achievement
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Certificate of Algorithmic Mastery
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                This certifies successful completion of the comprehensive examination on adversarial game theory, exact Minimax recursion, and Alpha-Beta Pruning cutoffs.
              </p>

              {/* Name input */}
              <div className="space-y-1 max-w-xs mx-auto">
                <label className="text-[10px] font-bold uppercase text-slate-400">Awarded To Student Name</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-center text-sm font-bold text-cyan-300 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 grid grid-cols-3 gap-2 font-mono text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">Exam Score</span>
                  <span className="font-bold text-emerald-400">{calculateQuizScore()} / 10 ({calculateQuizScore() * 10}%)</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Date Issued</span>
                  <span className="font-bold text-white">{new Date().toLocaleDateString()}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Verification ID</span>
                  <span className="font-bold text-cyan-400">TTT-AI-{Math.floor(100000 + Math.random() * 900000)}</span>
                </div>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-cyan-500/25 hover:scale-105 transition-transform"
                >
                  <Download className="h-4 w-4" />
                  <span>Print / Download PDF</span>
                </button>
                <button
                  onClick={() => setShowCertModal(false)}
                  className="rounded-xl border border-slate-800 bg-slate-900 px-6 py-3 text-xs font-bold text-slate-400 hover:text-white transition-colors"
                >
                  Close Diploma
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
