public class MinimaxAI {
    private static final int INF = Integer.MAX_VALUE;

    public static int evaluate(char[] board, int depth) {
        int[][] wins = {
            {0,1,2}, {3,4,5}, {6,7,8}, {0,3,6}, {1,4,7}, {2,5,8}, {0,4,8}, {2,4,6}
        };
        for (int[] w : wins) {
            if (board[w[0]] != ' ' && board[w[0]] == board[w[1]] && board[w[0]] == board[w[2]]) {
                return board[w[0]] == 'X' ? (10 - depth) : (depth - 10);
            }
        }
        return 0;
    }

    public static int minimax(char[] board, int depth, int alpha, int beta, boolean isMaximizing) {
        int score = evaluate(board, depth);
        if (score != 0) return score;

        boolean isFull = true;
        for (char c : board) if (c == ' ') isFull = false;
        if (isFull) return 0;

        if (isMaximizing) {
            int maxEval = -INF;
            for (int i = 0; i < 9; i++) {
                if (board[i] == ' ') {
                    board[i] = 'X';
                    int eval = minimax(board, depth + 1, alpha, beta, false);
                    board[i] = ' ';
                    maxEval = Math.max(maxEval, eval);
                    alpha = Math.max(alpha, eval);
                    if (beta <= alpha) break; // Alpha-Beta Cutoff
                }
            }
            return maxEval;
        } else {
            int minEval = INF;
            for (int i = 0; i < 9; i++) {
                if (board[i] == ' ') {
                    board[i] = 'O';
                    int eval = minimax(board, depth + 1, alpha, beta, true);
                    board[i] = ' ';
                    minEval = Math.min(minEval, eval);
                    beta = Math.min(beta, eval);
                    if (beta <= alpha) break; // Alpha-Beta Cutoff
                }
            }
            return minEval;
        }
    }
}
