'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  BoardState,
  Player,
  Difficulty,
  GameMode,
  MoveLog,
  AIDecisionReport,
  StatsData,
  WinningState
} from '@/lib/engine/types';
import {
  checkWinner,
  getCellEvaluationScores,
  getBestMoveHint,
  runMinimaxTrace,
  getOpponent
} from '@/lib/engine/minimax';
import confetti from 'canvas-confetti';

interface HistoryEntry {
  board: BoardState;
  player: Player;
  moveIndex: number | null;
}

interface GameContextType {
  board: BoardState;
  currentPlayer: Player;
  humanPlayer: Player;
  aiPlayer: Player;
  gameMode: GameMode;
  difficulty: Difficulty;
  useAlphaBeta: boolean;
  showCellScores: boolean;
  showBestMoveHint: boolean;
  bestMoveHint: { bestMove: number; explanation: string; score: number } | null;
  cellScores: { [cellIndex: number]: number };
  winState: WinningState;
  history: HistoryEntry[];
  historyIndex: number;
  moveLogs: MoveLog[];
  aiDecisionReport: AIDecisionReport | null;
  stats: StatsData;
  isThinking: boolean;
  isReplaying: boolean;
  makeMove: (cellIndex: number) => void;
  undo: () => void;
  redo: () => void;
  resetGame: () => void;
  replayGame: () => void;
  setDifficulty: (diff: Difficulty) => void;
  setGameMode: (mode: GameMode) => void;
  setHumanPlayer: (p: Player) => void;
  toggleAlphaBeta: () => void;
  toggleCellScores: () => void;
  toggleBestMoveHint: () => void;
  resetStats: () => void;
}

const INITIAL_BOARD: BoardState = Array(9).fill(null);

const INITIAL_STATS: StatsData = {
  totalGames: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  byDifficulty: {
    easy: { played: 0, won: 0, lost: 0, drawn: 0 },
    medium: { played: 0, won: 0, lost: 0, drawn: 0 },
    hard: { played: 0, won: 0, lost: 0, drawn: 0 },
    expert: { played: 0, won: 0, lost: 0, drawn: 0 }
  },
  totalAIThinkingTimeMs: 0,
  totalAIMoves: 0,
  totalNodesEvaluated: 0,
  totalNodesPruned: 0
};

const GameContext = createContext<GameContextType | undefined>(undefined);

const STATS_STORAGE_KEY = 'tictactoe_ai_lab_stats_v1';

export function GameProvider({ children }: { children: ReactNode }) {
  const [board, setBoard] = useState<BoardState>(INITIAL_BOARD);
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X');
  const [humanPlayer, setHumanPlayerState] = useState<Player>('X');
  const aiPlayer: Player = getOpponent(humanPlayer);

  const [gameMode, setGameModeState] = useState<GameMode>('pvai');
  const [difficulty, setDifficultyState] = useState<Difficulty>('expert');
  const [useAlphaBeta, setUseAlphaBeta] = useState<boolean>(true);
  const [showCellScores, setShowCellScores] = useState<boolean>(true);
  const [showBestMoveHint, setShowBestMoveHint] = useState<boolean>(false);

  const [history, setHistory] = useState<HistoryEntry[]>([
    { board: INITIAL_BOARD, player: 'X', moveIndex: null }
  ]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const [moveLogs, setMoveLogs] = useState<MoveLog[]>([]);
  const [aiDecisionReport, setAiDecisionReport] = useState<AIDecisionReport | null>(null);
  const [stats, setStats] = useState<StatsData>(INITIAL_STATS);
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [isReplaying, setIsReplaying] = useState<boolean>(false);
  const [gameCompletedRecorded, setGameCompletedRecorded] = useState<boolean>(false);

  const winState = checkWinner(board);

  // Load stats on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STATS_STORAGE_KEY);
      if (saved) {
        setStats(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to load stats from localStorage', e);
    }
  }, []);

  // Save stats to localStorage whenever updated
  const updateAndSaveStats = useCallback((updater: (prev: StatsData) => StatsData) => {
    setStats(prev => {
      const updated = updater(prev);
      try {
        localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save stats', e);
      }
      return updated;
    });
  }, []);

  // Precompute cell evaluation scores for empty squares if overlay is active or hints needed
  const cellScores = React.useMemo(() => {
    if (winState.winner !== null || isThinking) return {};
    const playerToScoreFor = gameMode === 'pvai' ? aiPlayer : currentPlayer;
    return getCellEvaluationScores(board, playerToScoreFor);
  }, [board, winState.winner, isThinking, gameMode, aiPlayer, currentPlayer]);

  const bestMoveHint = React.useMemo(() => {
    if (!showBestMoveHint || winState.winner !== null || isThinking) return null;
    const playerToHintFor = gameMode === 'pvai' ? humanPlayer : currentPlayer;
    return getBestMoveHint(board, playerToHintFor);
  }, [showBestMoveHint, winState.winner, isThinking, gameMode, humanPlayer, currentPlayer, board]);

  // Record game stats when game finishes
  useEffect(() => {
    if (winState.winner !== null && !gameCompletedRecorded && gameMode === 'pvai' && historyIndex > 0) {
      setGameCompletedRecorded(true);

      if (winState.winner === humanPlayer) {
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
      }

      updateAndSaveStats(prev => {
        const diffStats = prev.byDifficulty[difficulty] || { played: 0, won: 0, lost: 0, drawn: 0 };
        return {
          ...prev,
          totalGames: prev.totalGames + 1,
          wins: winState.winner === humanPlayer ? prev.wins + 1 : prev.wins,
          losses: winState.winner === aiPlayer ? prev.losses + 1 : prev.losses,
          draws: winState.winner === 'DRAW' ? prev.draws + 1 : prev.draws,
          byDifficulty: {
            ...prev.byDifficulty,
            [difficulty]: {
              played: diffStats.played + 1,
              won: winState.winner === humanPlayer ? diffStats.won + 1 : diffStats.won,
              lost: winState.winner === aiPlayer ? diffStats.lost + 1 : diffStats.lost,
              drawn: winState.winner === 'DRAW' ? diffStats.drawn + 1 : diffStats.drawn
            }
          }
        };
      });
    }
  }, [winState.winner, gameCompletedRecorded, gameMode, humanPlayer, aiPlayer, difficulty, historyIndex, updateAndSaveStats]);

  const makeMoveInternal = useCallback((cellIndex: number, player: Player, aiTimeMs: number = 0, aiScore: number = 0) => {
    const nextBoard = [...board];
    nextBoard[cellIndex] = player;
    const nextPlayer = getOpponent(player);

    const newEntry: HistoryEntry = {
      board: nextBoard,
      player: nextPlayer,
      moveIndex: cellIndex
    };

    const newHistory = [...history.slice(0, historyIndex + 1), newEntry];
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setBoard(nextBoard);
    setCurrentPlayer(nextPlayer);

    const row = Math.floor(cellIndex / 3) + 1;
    const col = (cellIndex % 3) + 1;
    const logEntry: MoveLog = {
      moveNumber: newHistory.length - 1,
      player,
      cellIndex,
      row,
      col,
      minimaxScore: aiScore,
      thinkingTimeMs: aiTimeMs,
      timestamp: Date.now()
    };
    setMoveLogs(prev => [...prev, logEntry]);
  }, [board, history, historyIndex]);

  // AI turn triggering
  useEffect(() => {
    if (
      gameMode === 'pvai' &&
      currentPlayer === aiPlayer &&
      winState.winner === null &&
      !isThinking &&
      !isReplaying
    ) {
      setIsThinking(true);
      const timer = setTimeout(() => {
        const report = runMinimaxTrace(board, aiPlayer, difficulty, useAlphaBeta, 3);
        setAiDecisionReport(report);

        if (report.bestMove !== -1) {
          makeMoveInternal(report.bestMove, aiPlayer, report.thinkingTimeMs, report.bestScore);
          updateAndSaveStats(prev => ({
            ...prev,
            totalAIMoves: prev.totalAIMoves + 1,
            totalAIThinkingTimeMs: prev.totalAIThinkingTimeMs + report.thinkingTimeMs,
            totalNodesEvaluated: prev.totalNodesEvaluated + report.nodesEvaluated,
            totalNodesPruned: prev.totalNodesPruned + report.nodesPruned
          }));
        }
        setIsThinking(false);
      }, 350); // 350ms cybernetic calculation pulse

      return () => clearTimeout(timer);
    }
  }, [currentPlayer, aiPlayer, gameMode, winState.winner, isThinking, isReplaying, board, difficulty, useAlphaBeta, makeMoveInternal, updateAndSaveStats]);

  const makeMove = useCallback((cellIndex: number) => {
    if (
      board[cellIndex] !== null ||
      winState.winner !== null ||
      isThinking ||
      isReplaying
    ) {
      return;
    }
    if (gameMode === 'pvai' && currentPlayer !== humanPlayer) {
      return;
    }
    makeMoveInternal(cellIndex, currentPlayer);
  }, [board, winState.winner, isThinking, isReplaying, gameMode, currentPlayer, humanPlayer, makeMoveInternal]);

  const undo = useCallback(() => {
    if (isThinking || isReplaying || historyIndex <= 0) return;
    const stepsBack = gameMode === 'pvai' ? Math.min(2, historyIndex) : 1;
    const targetIndex = Math.max(0, historyIndex - stepsBack);
    const targetEntry = history[targetIndex];
    setHistoryIndex(targetIndex);
    setBoard(targetEntry.board);
    setCurrentPlayer(targetEntry.player);
    setMoveLogs(prev => prev.slice(0, targetIndex));
    setGameCompletedRecorded(false);
  }, [isThinking, isReplaying, historyIndex, gameMode, history]);

  const redo = useCallback(() => {
    if (isThinking || isReplaying || historyIndex >= history.length - 1) return;
    const stepsForward = gameMode === 'pvai' ? Math.min(2, history.length - 1 - historyIndex) : 1;
    const targetIndex = Math.min(history.length - 1, historyIndex + stepsForward);
    const targetEntry = history[targetIndex];
    setHistoryIndex(targetIndex);
    setBoard(targetEntry.board);
    setCurrentPlayer(targetEntry.player);
  }, [isThinking, isReplaying, historyIndex, history, gameMode]);

  const resetGame = useCallback(() => {
    setBoard(INITIAL_BOARD);
    setCurrentPlayer('X');
    setHistory([{ board: INITIAL_BOARD, player: 'X', moveIndex: null }]);
    setHistoryIndex(0);
    setMoveLogs([]);
    setAiDecisionReport(null);
    setIsThinking(false);
    setIsReplaying(false);
    setGameCompletedRecorded(false);
  }, []);

  const replayGame = useCallback(() => {
    if (history.length <= 1 || isThinking || isReplaying) return;
    setIsReplaying(true);
    setHistoryIndex(0);
    setBoard(history[0].board);
    setCurrentPlayer(history[0].player);

    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (step >= history.length) {
        clearInterval(interval);
        setIsReplaying(false);
      } else {
        setHistoryIndex(step);
        setBoard(history[step].board);
        setCurrentPlayer(history[step].player);
      }
    }, 900);
  }, [history, isThinking, isReplaying]);

  const setDifficulty = useCallback((diff: Difficulty) => {
    setDifficultyState(diff);
    resetGame();
  }, [resetGame]);

  const setGameMode = useCallback((mode: GameMode) => {
    setGameModeState(mode);
    resetGame();
  }, [resetGame]);

  const setHumanPlayer = useCallback((p: Player) => {
    setHumanPlayerState(p);
    resetGame();
  }, [resetGame]);

  const toggleAlphaBeta = useCallback(() => {
    setUseAlphaBeta(prev => !prev);
  }, []);

  const toggleCellScores = useCallback(() => {
    setShowCellScores(prev => !prev);
  }, []);

  const toggleBestMoveHint = useCallback(() => {
    setShowBestMoveHint(prev => !prev);
  }, []);

  const resetStats = useCallback(() => {
    setStats(INITIAL_STATS);
    localStorage.removeItem(STATS_STORAGE_KEY);
  }, []);

  return (
    <GameContext.Provider
      value={{
        board,
        currentPlayer,
        humanPlayer,
        aiPlayer,
        gameMode,
        difficulty,
        useAlphaBeta,
        showCellScores,
        showBestMoveHint,
        bestMoveHint,
        cellScores,
        winState,
        history,
        historyIndex,
        moveLogs,
        aiDecisionReport,
        stats,
        isThinking,
        isReplaying,
        makeMove,
        undo,
        redo,
        resetGame,
        replayGame,
        setDifficulty,
        setGameMode,
        setHumanPlayer,
        toggleAlphaBeta,
        toggleCellScores,
        toggleBestMoveHint,
        resetStats
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
