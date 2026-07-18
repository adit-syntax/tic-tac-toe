from typing import List, Tuple, Optional
import math

BoardState = List[Optional[str]]
WINNING_LINES = [
    (0,1,2), (3,4,5), (6,7,8), (0,3,6), (1,4,7), (2,5,8), (0,4,8), (2,4,6)
]

def check_winner(board: BoardState) -> Optional[str]:
    for a, b, c in WINNING_LINES:
        if board[a] and board[a] == board[b] == board[c]:
            return board[a]
    if all(cell is not None for cell in board):
        return "DRAW"
    return None

def minimax(
    board: BoardState,
    depth: int,
    alpha: float = -math.inf,
    beta: float = math.inf,
    is_maximizing: bool = True
) -> float:
    winner = check_winner(board)
    if winner == "X": return 10.0 - depth
    if winner == "O": return depth - 10.0
    if winner == "DRAW": return 0.0

    if is_maximizing:
        max_eval = -math.inf
        for i in range(9):
            if board[i] is None:
                board[i] = "X"
                eval_score = minimax(board, depth + 1, alpha, beta, False)
                board[i] = None
                max_eval = max(max_eval, eval_score)
                alpha = max(alpha, eval_score)
                if beta <= alpha:
                    break  # Alpha-Beta Pruning Cutoff
        return max_eval
    else:
        min_eval = math.inf
        for i in range(9):
            if board[i] is None:
                board[i] = "O"
                eval_score = minimax(board, depth + 1, alpha, beta, True)
                board[i] = None
                min_eval = min(min_eval, eval_score)
                beta = min(beta, eval_score)
                if beta <= alpha:
                    break  # Alpha-Beta Pruning Cutoff
        return min_eval
