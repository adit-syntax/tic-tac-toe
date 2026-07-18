export type Player = 'X' | 'O';
export type CellValue = Player | null;
export type BoardState = CellValue[];

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';
export type GameMode = 'pvai' | 'pvp';

export interface WinningState {
  winner: Player | 'DRAW' | null;
  line?: [number, number, number];
}

export interface GameTreeNode {
  id: string;
  board: BoardState;
  playerToMove: Player;
  moveIndex: number | null; // index (0-8) of the move made to get here from parent
  depth: number;
  score: number | null;
  alpha?: number;
  beta?: number;
  isPruned: boolean;
  prunedReason?: string;
  children: GameTreeNode[];
  isBestPath?: boolean;
  explanation?: string;
}

export type RecursionAction = 'ENTER' | 'EVALUATE' | 'UPDATE_BOUNDS' | 'PRUNE' | 'RETURN';

export interface RecursionStep {
  stepIndex: number;
  nodeId: string;
  depth: number;
  playerToMove: Player;
  moveIndex: number | null;
  board: BoardState;
  action: RecursionAction;
  description: string;
  alpha: number;
  beta: number;
  score: number | null;
  isPruned: boolean;
}

export interface MoveLog {
  moveNumber: number;
  player: Player;
  cellIndex: number; // 0 to 8
  row: number; // 1 to 3
  col: number; // 1 to 3
  minimaxScore: number;
  thinkingTimeMs: number;
  timestamp: number;
}

export interface AIDecisionReport {
  bestMove: number;
  bestScore: number;
  nodesEvaluated: number;
  nodesPruned: number;
  thinkingTimeMs: number;
  explanation: string;
  treeRoot: GameTreeNode | null;
  recursionSteps: RecursionStep[];
}

export interface StatsData {
  totalGames: number;
  wins: number; // Human wins vs AI
  losses: number; // Human losses vs AI
  draws: number;
  byDifficulty: {
    [key in Difficulty]: {
      played: number;
      won: number;
      lost: number;
      drawn: number;
    };
  };
  totalAIThinkingTimeMs: number;
  totalAIMoves: number;
  totalNodesEvaluated: number;
  totalNodesPruned: number;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  category: 'Minimax' | 'Alpha-Beta' | 'Complexity' | 'Game Theory';
}
