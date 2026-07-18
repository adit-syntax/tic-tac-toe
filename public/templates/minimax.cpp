#include <iostream>
#include <vector>
#include <algorithm>
#include <limits>

class TicTacToeSolver {
public:
    static constexpr int INF = std::numeric_limits<int>::max();

    static int evaluate(const std::vector<char>& board, int depth) {
        static const int wins[8][3] = {
            {0,1,2}, {3,4,5}, {6,7,8}, {0,3,6}, {1,4,7}, {2,5,8}, {0,4,8}, {2,4,6}
        };
        for (const auto& w : wins) {
            if (board[w[0]] != ' ' && board[w[0]] == board[w[1]] && board[w[0]] == board[w[2]]) {
                return (board[w[0]] == 'X') ? (10 - depth) : (depth - 10);
            }
        }
        return 0;
    }

    static int minimax(std::vector<char>& board, int depth, int alpha, int beta, bool isMaximizing) {
        int score = evaluate(board, depth);
        if (score != 0) return score;
        if (std::find(board.begin(), board.end(), ' ') == board.end()) return 0;

        if (isMaximizing) {
            int maxEval = -INF;
            for (int i = 0; i < 9; ++i) {
                if (board[i] == ' ') {
                    board[i] = 'X';
                    int eval = minimax(board, depth + 1, alpha, beta, false);
                    board[i] = ' ';
                    maxEval = std::max(maxEval, eval);
                    alpha = std::max(alpha, eval);
                    if (beta <= alpha) break; // α-β cutoff
                }
            }
            return maxEval;
        } else {
            int minEval = INF;
            for (int i = 0; i < 9; ++i) {
                if (board[i] == ' ') {
                    board[i] = 'O';
                    int eval = minimax(board, depth + 1, alpha, beta, true);
                    board[i] = ' ';
                    minEval = std::min(minEval, eval);
                    beta = std::min(beta, eval);
                    if (beta <= alpha) break; // α-β cutoff
                }
            }
            return minEval;
        }
    }
};
