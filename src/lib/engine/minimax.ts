import {
  BoardState,
  Player,
  WinningState,
  GameTreeNode,
  RecursionStep,
  AIDecisionReport,
  Difficulty
} from './types';

const WINNING_COMBINATIONS: [number, number, number][] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

export function checkWinner(board: BoardState): WinningState {
  for (const [a, b, c] of WINNING_COMBINATIONS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] };
    }
  }
  if (board.every(cell => cell !== null)) {
    return { winner: 'DRAW' };
  }
  return { winner: null };
}

export function getValidMoves(board: BoardState): number[] {
  const moves: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) moves.push(i);
  }
  return moves;
}

export function getOpponent(player: Player): Player {
  return player === 'X' ? 'O' : 'X';
}

// Score evaluation: X is maximizing (+10), O is minimizing (-10)
export function evaluateBoard(board: BoardState, depth: number): number {
  const winState = checkWinner(board);
  if (winState.winner === 'X') return 10 - depth;
  if (winState.winner === 'O') return depth - 10;
  return 0;
}

export function getCellEvaluationScores(
  board: BoardState,
  aiPlayer: Player
): { [cellIndex: number]: number } {
  const scores: { [cellIndex: number]: number } = {};
  const validMoves = getValidMoves(board);

  for (const move of validMoves) {
    const nextBoard = [...board];
    nextBoard[move] = aiPlayer;
    
    // Quick minimax to depth 9 without trace just to score cell
    const score = quickMinimax(
      nextBoard,
      0,
      -Infinity,
      Infinity,
      aiPlayer === 'O' // If aiPlayer was X, next is minimizing (O -> false if maximizing, true if minimizing)
    );
    scores[move] = score;
  }

  return scores;
}

function quickMinimax(
  board: BoardState,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean
): number {
  const winState = checkWinner(board);
  if (winState.winner !== null) {
    return evaluateBoard(board, depth);
  }

  const validMoves = getValidMoves(board);
  if (validMoves.length === 0) return 0;

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of validMoves) {
      const nextBoard = [...board];
      nextBoard[move] = 'X';
      const evalScore = quickMinimax(nextBoard, depth + 1, alpha, beta, false);
      maxEval = Math.max(maxEval, evalScore);
      alpha = Math.max(alpha, evalScore);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of validMoves) {
      const nextBoard = [...board];
      nextBoard[move] = 'O';
      const evalScore = quickMinimax(nextBoard, depth + 1, alpha, beta, true);
      minEval = Math.min(minEval, evalScore);
      beta = Math.min(beta, evalScore);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export function getBestMoveHint(
  board: BoardState,
  aiPlayer: Player
): { bestMove: number; explanation: string; score: number } {
  const validMoves = getValidMoves(board);
  if (validMoves.length === 0) {
    return { bestMove: -1, explanation: 'Board is full!', score: 0 };
  }

  const scores = getCellEvaluationScores(board, aiPlayer);
  let bestMove = validMoves[0];
  let bestScore = aiPlayer === 'X' ? -Infinity : Infinity;

  for (const move of validMoves) {
    const score = scores[move];
    if (aiPlayer === 'X') {
      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    } else {
      if (score < bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }
  }

  const row = Math.floor(bestMove / 3) + 1;
  const col = (bestMove % 3) + 1;
  let outcome = 'Draw';
  if ((aiPlayer === 'X' && bestScore > 0) || (aiPlayer === 'O' && bestScore < 0)) {
    outcome = 'Guaranteed Win';
  } else if ((aiPlayer === 'X' && bestScore < 0) || (aiPlayer === 'O' && bestScore > 0)) {
    outcome = 'Best Defense against Loss';
  }

  const explanation = `Cell (${row}, ${col}) gives Minimax evaluation of ${bestScore} (${outcome}). This guarantees the optimal game outcome assuming perfect responses.`;

  return { bestMove, explanation, score: bestScore };
}

// Full trace execution engine with step-by-step recursion logs and tree generation
export function runMinimaxTrace(
  board: BoardState,
  aiPlayer: Player,
  difficulty: Difficulty,
  useAlphaBeta: boolean,
  maxVisualizationDepth: number = 3
): AIDecisionReport {
  const startTime = performance.now();
  const validMoves = getValidMoves(board);

  if (validMoves.length === 0) {
    return {
      bestMove: -1,
      bestScore: 0,
      nodesEvaluated: 0,
      nodesPruned: 0,
      thinkingTimeMs: 0,
      explanation: 'No valid moves remaining.',
      treeRoot: null,
      recursionSteps: []
    };
  }

  // If easy difficulty, pick random move immediately
  if (difficulty === 'easy') {
    const randomIndex = Math.floor(Math.random() * validMoves.length);
    const chosenMove = validMoves[randomIndex];
    const row = Math.floor(chosenMove / 3) + 1;
    const col = (chosenMove % 3) + 1;
    return {
      bestMove: chosenMove,
      bestScore: 0,
      nodesEvaluated: 1,
      nodesPruned: 0,
      thinkingTimeMs: Math.round(performance.now() - startTime + 50),
      explanation: `Easy Mode: AI selected cell (${row}, ${col}) randomly without looking ahead.`,
      treeRoot: null,
      recursionSteps: []
    };
  }

  // We run full recursive search tracking tree and steps
  let stepCounter = 0;
  const recursionSteps: RecursionStep[] = [];
  let nodesEvaluated = 0;
  let nodesPruned = 0;

  const isMaximizingRoot = aiPlayer === 'X';

  function buildTreeAndTrace(
    currentBoard: BoardState,
    depth: number,
    alpha: number,
    beta: number,
    isMaximizing: boolean,
    moveFromParent: number | null,
    nodeId: string
  ): GameTreeNode {
    nodesEvaluated++;
    const playerToMove: Player = isMaximizing ? 'X' : 'O';

    const winState = checkWinner(currentBoard);
    const isTerminal = winState.winner !== null || depth >= 9;

    const node: GameTreeNode = {
      id: nodeId,
      board: [...currentBoard],
      playerToMove,
      moveIndex: moveFromParent,
      depth,
      score: null,
      alpha: useAlphaBeta ? alpha : undefined,
      beta: useAlphaBeta ? beta : undefined,
      isPruned: false,
      children: [],
      explanation: ''
    };

    // Log ENTER step
    recursionSteps.push({
      stepIndex: ++stepCounter,
      nodeId,
      depth,
      playerToMove,
      moveIndex: moveFromParent,
      board: [...currentBoard],
      action: 'ENTER',
      description: `Entering recursion at depth ${depth} (${playerToMove} to move). α=${alpha === -Infinity ? '-∞' : alpha}, β=${beta === Infinity ? '+∞' : beta}`,
      alpha,
      beta,
      score: null,
      isPruned: false
    });

    if (isTerminal) {
      const terminalScore = evaluateBoard(currentBoard, depth);
      node.score = terminalScore;
      node.explanation = winState.winner === 'DRAW'
        ? 'Terminal Node: Draw (Score 0)'
        : `Terminal Node: ${winState.winner} Wins (Score ${terminalScore})`;

      recursionSteps.push({
        stepIndex: ++stepCounter,
        nodeId,
        depth,
        playerToMove,
        moveIndex: moveFromParent,
        board: [...currentBoard],
        action: 'EVALUATE',
        description: `Terminal state evaluated: Score = ${terminalScore} (${winState.winner === 'DRAW' ? 'Draw' : winState.winner + ' win'})`,
        alpha,
        beta,
        score: terminalScore,
        isPruned: false
      });

      recursionSteps.push({
        stepIndex: ++stepCounter,
        nodeId,
        depth,
        playerToMove,
        moveIndex: moveFromParent,
        board: [...currentBoard],
        action: 'RETURN',
        description: `Returning evaluation ${terminalScore} to parent frame.`,
        alpha,
        beta,
        score: terminalScore,
        isPruned: false
      });

      return node;
    }

    const availableMoves = getValidMoves(currentBoard);
    let bestVal = isMaximizing ? -Infinity : Infinity;

    // To prevent giant DOM trees from lagging the browser when viewing full tree,
    // we limit children stored in `node.children` if depth >= maxVisualizationDepth,
    // BUT we still compute exact minimax bounds so decision and steps are 100% exact!
    const shouldStoreChildren = depth < maxVisualizationDepth;

    for (let i = 0; i < availableMoves.length; i++) {
      const move = availableMoves[i];
      const nextBoard = [...currentBoard];
      nextBoard[move] = playerToMove;

      const childId = `${nodeId}-${move}`;
      const childNode = buildTreeAndTrace(
        nextBoard,
        depth + 1,
        alpha,
        beta,
        !isMaximizing,
        move,
        childId
      );

      if (shouldStoreChildren) {
        node.children.push(childNode);
      }

      const childScore = childNode.score !== null ? childNode.score : 0;

      if (isMaximizing) {
        if (childScore > bestVal) {
          bestVal = childScore;
        }
        if (useAlphaBeta && bestVal > alpha) {
          alpha = bestVal;
          recursionSteps.push({
            stepIndex: ++stepCounter,
            nodeId,
            depth,
            playerToMove,
            moveIndex: moveFromParent,
            board: [...currentBoard],
            action: 'UPDATE_BOUNDS',
            description: `Maximizer updated Alpha (α) bound from previous to ${alpha}.`,
            alpha,
            beta,
            score: bestVal,
            isPruned: false
          });
        }
      } else {
        if (childScore < bestVal) {
          bestVal = childScore;
        }
        if (useAlphaBeta && bestVal < beta) {
          beta = bestVal;
          recursionSteps.push({
            stepIndex: ++stepCounter,
            nodeId,
            depth,
            playerToMove,
            moveIndex: moveFromParent,
            board: [...currentBoard],
            action: 'UPDATE_BOUNDS',
            description: `Minimizer updated Beta (β) bound from previous to ${beta}.`,
            alpha,
            beta,
            score: bestVal,
            isPruned: false
          });
        }
      }

      // Alpha-Beta Pruning check
      if (useAlphaBeta && beta <= alpha) {
        nodesPruned += (availableMoves.length - 1 - i);
        // Add dummy pruned nodes to tree for visual effect if we are storing children
        if (shouldStoreChildren) {
          for (let j = i + 1; j < availableMoves.length; j++) {
            const prunedMove = availableMoves[j];
            const prunedBoard = [...currentBoard];
            prunedBoard[prunedMove] = playerToMove;
            node.children.push({
              id: `${nodeId}-pruned-${prunedMove}`,
              board: prunedBoard,
              playerToMove: !isMaximizing ? 'X' : 'O',
              moveIndex: prunedMove,
              depth: depth + 1,
              score: null,
              alpha,
              beta,
              isPruned: true,
              prunedReason: `Cutoff triggered (β ≤ α: ${beta <= -Infinity ? '-∞' : beta} ≤ ${alpha >= Infinity ? '+∞' : alpha})`,
              children: [],
              explanation: `Skipped exploration of move cell ${prunedMove} because sibling already guaranteed a better outcome for opponent.`
            });
          }
        }

        recursionSteps.push({
          stepIndex: ++stepCounter,
          nodeId,
          depth,
          playerToMove,
          moveIndex: moveFromParent,
          board: [...currentBoard],
          action: 'PRUNE',
          description: `Alpha-Beta Pruning! Cut off ${availableMoves.length - 1 - i} remaining branch(es) because β (${beta === Infinity ? '+∞' : beta}) ≤ α (${alpha === -Infinity ? '-∞' : alpha}).`,
          alpha,
          beta,
          score: bestVal,
          isPruned: true
        });
        break;
      }
    }

    node.score = bestVal;
    node.explanation = `Evaluated ${node.children.length} branch(es). Selected score: ${bestVal}`;

    recursionSteps.push({
      stepIndex: ++stepCounter,
      nodeId,
      depth,
      playerToMove,
      moveIndex: moveFromParent,
      board: [...currentBoard],
      action: 'RETURN',
      description: `Finished evaluating node at depth ${depth}. Returning minimax score ${bestVal}.`,
      alpha,
      beta,
      score: bestVal,
      isPruned: false
    });

    return node;
  }

  const rootNode = buildTreeAndTrace(board, 0, -Infinity, Infinity, isMaximizingRoot, null, 'root');

  // Mark best path in the tree
  let bestMove = validMoves[0];
  let bestScore = isMaximizingRoot ? -Infinity : Infinity;

  if (rootNode.children.length > 0) {
    for (const child of rootNode.children) {
      if (child.isPruned || child.score === null) continue;
      if (isMaximizingRoot) {
        if (child.score > bestScore) {
          bestScore = child.score;
          bestMove = child.moveIndex!;
        }
      } else {
        if (child.score < bestScore) {
          bestScore = child.score;
          bestMove = child.moveIndex!;
        }
      }
    }

    // Highlight best path down the tree
    let curr: GameTreeNode | undefined = rootNode;
    while (curr) {
      curr.isBestPath = true;
      if (curr.children.length === 0) break;
      const nextTargetScore: number | null = curr.score;
      curr = curr.children.find(c => !c.isPruned && c.score === nextTargetScore);
    }
  }

  // Apply difficulty logic if medium or hard
  if (difficulty === 'medium') {
    // 50% chance of picking second best or random move if available
    if (validMoves.length > 1 && Math.random() < 0.5) {
      const otherMoves = validMoves.filter(m => m !== bestMove);
      bestMove = otherMoves[Math.floor(Math.random() * otherMoves.length)];
    }
  } else if (difficulty === 'hard') {
    // 15% chance of picking a sub-optimal move
    if (validMoves.length > 1 && Math.random() < 0.15) {
      const otherMoves = validMoves.filter(m => m !== bestMove);
      bestMove = otherMoves[Math.floor(Math.random() * otherMoves.length)];
    }
  }

  const endTime = performance.now();
  const thinkingTimeMs = Math.max(1, Math.round(endTime - startTime));
  const row = Math.floor(bestMove / 3) + 1;
  const col = (bestMove % 3) + 1;

  const prunePercent = nodesPruned > 0
    ? Math.round((nodesPruned / (nodesEvaluated + nodesPruned)) * 100)
    : 0;

  const explanation = useAlphaBeta && nodesPruned > 0
    ? `Minimax with Alpha-Beta Pruning evaluated ${nodesEvaluated} active nodes and pruned ${nodesPruned} redundant branches (${prunePercent}% computational savings). Best move is cell (${row}, ${col}) with evaluation score ${bestScore}.`
    : `Standard Minimax evaluated all ${nodesEvaluated} state nodes cleanly without pruning. Selected best move cell (${row}, ${col}) with evaluation score ${bestScore}.`;

  return {
    bestMove,
    bestScore,
    nodesEvaluated,
    nodesPruned,
    thinkingTimeMs,
    explanation,
    treeRoot: rootNode,
    recursionSteps
  };
}
