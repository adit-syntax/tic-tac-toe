'use client';

import React, { useState } from 'react';
import { Code2, Copy, Check, Download, Terminal } from 'lucide-react';

type LanguageKey = 'c' | 'cpp' | 'java' | 'python' | 'javascript';

export default function CodeViewer() {
  const [activeLang, setActiveLang] = useState<LanguageKey>('python');
  const [copied, setCopied] = useState<boolean>(false);

  const codeTemplates: Record<LanguageKey, { label: string; filename: string; code: string; highlightLines: number[] }> = {
    c: {
      label: 'C',
      filename: 'minimax.c',
      highlightLines: [18, 28, 42],
      code: `#include <stdio.h>\n#include <limits.h>\n#include <stdbool.h>\n\n#define BOARD_SIZE 9\n#define INF INT_MAX\n\n// Board representation: 'X' is Maximizer, 'O' is Minimizer, ' ' is Empty\nchar check_winner(const char *board) {\n    int wins[8][3] = {\n        {0,1,2}, {3,4,5}, {6,7,8}, // Rows\n        {0,3,6}, {1,4,7}, {2,5,8}, // Columns\n        {0,4,8}, {2,4,6}           // Diagonals\n    };\n    for(int i=0; i<8; i++) {\n        if(board[wins[i][0]] != ' ' &&\n           board[wins[i][0]] == board[wins[i][1]] &&\n           board[wins[i][0]] == board[wins[i][2]]) {\n            return board[wins[i][0]];\n        }\n    }\n    for(int i=0; i<BOARD_SIZE; i++) if(board[i] == ' ') return ' ';\n    return 'D'; // Draw\n}\n\nint minimax(char *board, int depth, int alpha, int beta, bool is_maximizing) {\n    char winner = check_winner(board);\n    if(winner == 'X') return 10 - depth;\n    if(winner == 'O') return depth - 10;\n    if(winner == 'D') return 0;\n\n    if(is_maximizing) {\n        int max_eval = -INF;\n        for(int i=0; i<BOARD_SIZE; i++) {\n            if(board[i] == ' ') {\n                board[i] = 'X';\n                int eval = minimax(board, depth + 1, alpha, beta, false);\n                board[i] = ' ';\n                if(eval > max_eval) max_eval = eval;\n                if(eval > alpha) alpha = eval;\n                if(beta <= alpha) break; // Alpha-Beta Cutoff\n            }\n        }\n        return max_eval;\n    } else {\n        int min_eval = INF;\n        for(int i=0; i<BOARD_SIZE; i++) {\n            if(board[i] == ' ') {\n                board[i] = 'O';\n                int eval = minimax(board, depth + 1, alpha, beta, true);\n                board[i] = ' ';\n                if(eval < min_eval) min_eval = eval;\n                if(eval < beta) beta = eval;\n                if(beta <= alpha) break; // Alpha-Beta Cutoff\n            }\n        }\n        return min_eval;\n    }\n}`
    },
    cpp: {
      label: 'C++',
      filename: 'minimax.cpp',
      highlightLines: [22, 36, 49],
      code: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <limits>\n\nclass TicTacToeSolver {\npublic:\n    static constexpr int INF = std::numeric_limits<int>::max();\n\n    static int evaluate(const std::vector<char>& board, int depth) {\n        static const int wins[8][3] = {\n            {0,1,2}, {3,4,5}, {6,7,8}, {0,3,6}, {1,4,7}, {2,5,8}, {0,4,8}, {2,4,6}\n        };\n        for (const auto& w : wins) {\n            if (board[w[0]] != ' ' && board[w[0]] == board[w[1]] && board[w[0]] == board[w[2]]) {\n                return (board[w[0]] == 'X') ? (10 - depth) : (depth - 10);\n            }\n        }\n        return 0;\n    }\n\n    static int minimax(std::vector<char>& board, int depth, int alpha, int beta, bool isMaximizing) {\n        int score = evaluate(board, depth);\n        if (score != 0) return score;\n        if (std::find(board.begin(), board.end(), ' ') == board.end()) return 0;\n\n        if (isMaximizing) {\n            int maxEval = -INF;\n            for (int i = 0; i < 9; ++i) {\n                if (board[i] == ' ') {\n                    board[i] = 'X';\n                    int eval = minimax(board, depth + 1, alpha, beta, false);\n                    board[i] = ' ';\n                    maxEval = std::max(maxEval, eval);\n                    alpha = std::max(alpha, eval);\n                    if (beta <= alpha) break; // α-β cutoff\n                }\n            }\n            return maxEval;\n        } else {\n            int minEval = INF;\n            for (int i = 0; i < 9; ++i) {\n                if (board[i] == ' ') {\n                    board[i] = 'O';\n                    int eval = minimax(board, depth + 1, alpha, beta, true);\n                    board[i] = ' ';\n                    minEval = std::min(minEval, eval);\n                    beta = std::min(beta, eval);\n                    if (beta <= alpha) break; // α-β cutoff\n                }\n            }\n            return minEval;\n        }\n    }\n};`
    },
    java: {
      label: 'Java',
      filename: 'minimax.java',
      highlightLines: [20, 33, 46],
      code: `public class MinimaxAI {\n    private static final int INF = Integer.MAX_VALUE;\n\n    public static int evaluate(char[] board, int depth) {\n        int[][] wins = {\n            {0,1,2}, {3,4,5}, {6,7,8}, {0,3,6}, {1,4,7}, {2,5,8}, {0,4,8}, {2,4,6}\n        };\n        for (int[] w : wins) {\n            if (board[w[0]] != ' ' && board[w[0]] == board[w[1]] && board[w[0]] == board[w[2]]) {\n                return board[w[0]] == 'X' ? (10 - depth) : (depth - 10);\n            }\n        }\n        return 0;\n    }\n\n    public static int minimax(char[] board, int depth, int alpha, int beta, boolean isMaximizing) {\n        int score = evaluate(board, depth);\n        if (score != 0) return score;\n\n        boolean isFull = true;\n        for (char c : board) if (c == ' ') isFull = false;\n        if (isFull) return 0;\n\n        if (isMaximizing) {\n            int maxEval = -INF;\n            for (int i = 0; i < 9; i++) {\n                if (board[i] == ' ') {\n                    board[i] = 'X';\n                    int eval = minimax(board, depth + 1, alpha, beta, false);\n                    board[i] = ' ';\n                    maxEval = Math.max(maxEval, eval);\n                    alpha = Math.max(alpha, eval);\n                    if (beta <= alpha) break; // Alpha-Beta Cutoff\n                }\n            }\n            return maxEval;\n        } else {\n            int minEval = INF;\n            for (int i = 0; i < 9; i++) {\n                if (board[i] == ' ') {\n                    board[i] = 'O';\n                    int eval = minimax(board, depth + 1, alpha, beta, true);\n                    board[i] = ' ';\n                    minEval = Math.min(minEval, eval);\n                    beta = Math.min(beta, eval);\n                    if (beta <= alpha) break; // Alpha-Beta Cutoff\n                }\n            }\n            return minEval;\n        }\n    }\n}`
    },
    python: {
      label: 'Python',
      filename: 'minimax.py',
      highlightLines: [15, 27, 39],
      code: `from typing import List, Tuple, Optional\nimport math\n\nBoardState = List[Optional[str]]\nWINNING_LINES = [\n    (0,1,2), (3,4,5), (6,7,8), (0,3,6), (1,4,7), (2,5,8), (0,4,8), (2,4,6)\n]\n\ndef check_winner(board: BoardState) -> Optional[str]:\n    for a, b, c in WINNING_LINES:\n        if board[a] and board[a] == board[b] == board[c]:\n            return board[a]\n    if all(cell is not None for cell in board):\n        return "DRAW"\n    return None\n\ndef minimax(\n    board: BoardState,\n    depth: int,\n    alpha: float = -math.inf,\n    beta: float = math.inf,\n    is_maximizing: bool = True\n) -> float:\n    winner = check_winner(board)\n    if winner == "X": return 10.0 - depth\n    if winner == "O": return depth - 10.0\n    if winner == "DRAW": return 0.0\n\n    if is_maximizing:\n        max_eval = -math.inf\n        for i in range(9):\n            if board[i] is None:\n                board[i] = "X"\n                eval_score = minimax(board, depth + 1, alpha, beta, False)\n                board[i] = None\n                max_eval = max(max_eval, eval_score)\n                alpha = max(alpha, eval_score)\n                if beta <= alpha:\n                    break  # Alpha-Beta Pruning Cutoff\n        return max_eval\n    else:\n        min_eval = math.inf\n        for i in range(9):\n            if board[i] is None:\n                board[i] = "O"\n                eval_score = minimax(board, depth + 1, alpha, beta, True)\n                board[i] = None\n                min_eval = min(min_eval, eval_score)\n                beta = min(beta, eval_score)\n                if beta <= alpha:\n                    break  # Alpha-Beta Pruning Cutoff\n        return min_eval`
    },
    javascript: {
      label: 'TypeScript',
      filename: 'minimax.ts',
      highlightLines: [17, 29, 41],
      code: `export type Player = 'X' | 'O';\nexport type BoardState = (Player | null)[];\n\nconst WINNING_LINES: [number, number, number][] = [\n  [0, 1, 2], [3, 4, 5], [6, 7, 8],\n  [0, 3, 6], [1, 4, 7], [2, 5, 8],\n  [0, 4, 8], [2, 4, 6]\n];\n\nexport function checkWinner(board: BoardState): Player | 'DRAW' | null {\n  for (const [a, b, c] of WINNING_LINES) {\n    if (board[a] && board[a] === board[b] && board[a] === board[c]) {\n      return board[a];\n    }\n  }\n  return board.every(c => c !== null) ? 'DRAW' : null;\n}\n\nexport function minimax(\n  board: BoardState,\n  depth: number,\n  alpha: number = -Infinity,\n  beta: number = Infinity,\n  isMaximizing: boolean = true\n): number {\n  const winner = checkWinner(board);\n  if (winner === 'X') return 10 - depth;\n  if (winner === 'O') return depth - 10;\n  if (winner === 'DRAW') return 0;\n\n  if (isMaximizing) {\n    let maxEval = -Infinity;\n    for (let i = 0; i < 9; i++) {\n      if (board[i] === null) {\n        board[i] = 'X';\n        const evalScore = minimax(board, depth + 1, alpha, beta, false);\n        board[i] = null;\n        maxEval = Math.max(maxEval, evalScore);\n        alpha = Math.max(alpha, evalScore);\n        if (beta <= alpha) break; // α-β Pruning Cutoff\n      }\n    }\n    return maxEval;\n  } else {\n    let minEval = Infinity;\n    for (let i = 0; i < 9; i++) {\n      if (board[i] === null) {\n        board[i] = 'O';\n        const evalScore = minimax(board, depth + 1, alpha, beta, true);\n        board[i] = null;\n        minEval = Math.min(minEval, evalScore);\n        beta = Math.min(beta, evalScore);\n        if (beta <= alpha) break; // α-β Pruning Cutoff\n      }\n    }\n    return minEval;\n  }\n}`
    }
  };

  const currentTemplate = codeTemplates[activeLang];

  const handleCopy = () => {
    navigator.clipboard.writeText(currentTemplate.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 backdrop-blur-xl shadow-lg">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
            <Code2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Minimax Code Examples</h3>
            <p className="text-xs text-slate-400">
              Basic implementations of Minimax with Alpha-Beta Pruning.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-4 py-2 text-xs font-bold text-slate-300 hover:border-slate-700 hover:text-white transition-all shadow-sm"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4 text-cyan-400" />}
            <span>{copied ? 'Copied to Clipboard!' : 'Copy Code'}</span>
          </button>
          <a
            href={`/templates/${currentTemplate.filename}`}
            download={currentTemplate.filename}
            className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-slate-700 transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Download File</span>
          </a>
        </div>
      </div>

      {/* Language Switcher Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-2 backdrop-blur-xl">
        {(Object.keys(codeTemplates) as LanguageKey[]).map((key) => {
          const item = codeTemplates[key];
          const isActive = activeLang === key;
          return (
            <button
              key={key}
              onClick={() => setActiveLang(key)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                isActive
                  ? 'bg-slate-700 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Terminal className={`h-4 w-4 ${isActive ? 'text-cyan-300' : 'text-slate-500'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Code Editor Block */}
      <div className="rounded-3xl border border-slate-800 bg-slate-950/95 shadow-2xl overflow-hidden">
        {/* Top File Bar */}
        <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900/60 px-5 py-3 text-xs">
          <div className="flex items-center gap-2 font-mono text-slate-300">
            <span>{currentTemplate.filename}</span>
          </div>
        </div>

        {/* Code Content */}
        <div className="p-6 overflow-x-auto font-mono text-xs sm:text-sm leading-relaxed scrollbar-thin scrollbar-thumb-slate-800">
          <pre className="text-slate-200">
            {currentTemplate.code}
          </pre>
        </div>
      </div>
    </div>
  );
}
