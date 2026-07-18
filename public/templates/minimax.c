#include <stdio.h>
#include <limits.h>
#include <stdbool.h>

#define BOARD_SIZE 9
#define INF INT_MAX

// Board representation: 'X' is Maximizer, 'O' is Minimizer, ' ' is Empty
char check_winner(const char *board) {
    int wins[8][3] = {
        {0,1,2}, {3,4,5}, {6,7,8}, // Rows
        {0,3,6}, {1,4,7}, {2,5,8}, // Columns
        {0,4,8}, {2,4,6}           // Diagonals
    };
    for(int i=0; i<8; i++) {
        if(board[wins[i][0]] != ' ' &&
           board[wins[i][0]] == board[wins[i][1]] &&
           board[wins[i][0]] == board[wins[i][2]]) {
            return board[wins[i][0]];
        }
    }
    for(int i=0; i<BOARD_SIZE; i++) if(board[i] == ' ') return ' ';
    return 'D'; // Draw
}

int minimax(char *board, int depth, int alpha, int beta, bool is_maximizing) {
    char winner = check_winner(board);
    if(winner == 'X') return 10 - depth;
    if(winner == 'O') return depth - 10;
    if(winner == 'D') return 0;

    if(is_maximizing) {
        int max_eval = -INF;
        for(int i=0; i<BOARD_SIZE; i++) {
            if(board[i] == ' ') {
                board[i] = 'X';
                int eval = minimax(board, depth + 1, alpha, beta, false);
                board[i] = ' ';
                if(eval > max_eval) max_eval = eval;
                if(eval > alpha) alpha = eval;
                if(beta <= alpha) break; // Alpha-Beta Cutoff
            }
        }
        return max_eval;
    } else {
        int min_eval = INF;
        for(int i=0; i<BOARD_SIZE; i++) {
            if(board[i] == ' ') {
                board[i] = 'O';
                int eval = minimax(board, depth + 1, alpha, beta, true);
                board[i] = ' ';
                if(eval < min_eval) min_eval = eval;
                if(eval < beta) beta = eval;
                if(beta <= alpha) break; // Alpha-Beta Cutoff
            }
        }
        return min_eval;
    }
}
