#include <iostream>
#include <fstream>
#include <cstdlib>
#include <ctime>
#include <cctype>

using namespace std;


struct Leaderboard {
    int wins = 0;
    int games = 0;
};

Leaderboard lb;


void loadLeaderboard() {
    ifstream f("leaderboard.txt");
    if (!f.is_open()) {
        cout << "No leaderboard found. Creating a new one.\n";
        lb.wins = 0;
        lb.games = 0;
        return;
    }
    f >> lb.wins >> lb.games;
    f.close();
}


void saveLeaderboard() {
    ofstream f("leaderboard.txt");
    f << lb.wins << " " << lb.games;
    f.close();
}


void printLeaderboard() {
    cout << "\n====== LEADERBOARD ======\n";
    cout << "Games Played: " << lb.games << endl;
    cout << "Wins: " << lb.wins << endl;

    float winPercent = (lb.games == 0 ? 0 : (lb.wins * 100.0 / lb.games));
    cout << "Win %: " << winPercent << "%\n";
    cout << "==========================\n";
}

string getWord(string file) {
    ifstream f(file);

    if (!f.is_open()) {
        cout << "ERROR: Could not open file: " << file << endl;
        return "hangman";  
    }

    string words[100];
    string w;
    int count = 0;

    while (f >> w && count < 100)
        words[count++] = w;

    f.close();

    if (count == 0) {
        cout << "File is empty.\n";
        return "hangman";
    }

    return words[rand() % count];
}


void draw(int lives) {
    switch (lives) {
        case 6:
            cout << "  +---+" << endl;
            cout << "  |   |" << endl;
            cout << "      |" << endl;
            cout << "      |" << endl;
            cout << "      |" << endl;
            cout << "      |" << endl;
            cout << "=========" << endl;
            break;
        case 5:
            cout << "  +---+" << endl;
            cout << "  |   |" << endl;
            cout << "  O   |" << endl;
            cout << "      |" << endl;
            cout << "      |" << endl;
            cout << "      |" << endl;
            cout << "=========" << endl;
            break;
        case 4:
            cout << "  +---+" << endl;
            cout << "  |   |" << endl;
            cout << "  O   |" << endl;
            cout << "  |   |" << endl;
            cout << "      |" << endl;
            cout << "      |" << endl;
            cout << "=========" << endl;
            break;
        case 3:
            cout << "  +---+" << endl;
            cout << "  |   |" << endl;
            cout << "  O   |" << endl;
            cout << " /|   |" << endl;
            cout << "      |" << endl;
            cout << "      |" << endl;
            cout << "=========" << endl;
            break;
        case 2:
            cout << "  +---+" << endl;
            cout << "  |   |" << endl;
            cout << "  O   |" << endl;
            cout << " /|\\  |" << endl;
            cout << "      |" << endl;
            cout << "      |" << endl;
            cout << "=========" << endl;
            break;
        case 1:
            cout << "  +---+" << endl;
            cout << "  |   |" << endl;
            cout << "  O   |" << endl;
            cout << " /|\\  |" << endl;
            cout << " /    |" << endl;
            cout << "      |" << endl;
            cout << "=========" << endl;
            break;
        case 0:
            cout << "  +---+" << endl;
            cout << "  |   |" << endl;
            cout << "  O   |" << endl;
            cout << " /|\\  |" << endl;
            cout << " / \\  |" << endl;
            cout << "      |" << endl;
            cout << "=========" << endl;
            break;
        default:
            cout << "  +---+" << endl;
            cout << "  |   |" << endl;
            cout << "      |" << endl;
            cout << "      |" << endl;
            cout << "      |" << endl;
            cout << "      |" << endl;
            cout << "=========" << endl;
            break;
    }
}


void singlePlayer() {
    int choice;
    string fileName;

    cout << "\n** SINGLE PLAYER **\n";
    cout << "1. Animals\n2. Fruits\n3. Countries\n";
    cout << "Enter choice: ";

    cin >> choice;

// if invalid input
    if (!cin) {
        cin.clear();
        cin.ignore(10000, '\n');
        cout << "Invalid input! Restart.\n";
        return;
    }

    switch (choice) {
        case 1: fileName = "animals.txt"; break;
        case 2: fileName = "fruits.txt"; break;
        case 3: fileName = "countries.txt"; break;
        default:
            cout << "Invalid category!\n";
            return;
    }

    string word = getWord(fileName);
    int lives = 6;
    string blank(word.length(), '_');

    draw(lives);

    while (lives > 0) {
        cout << "\nWord: " << blank << "\nLives: " << lives << "\nEnter a letter: ";

        char g;
        cin >> g;
        g = tolower(g);

        bool found = false;
        for (int i = 0; i < word.length(); i++) {
            if (tolower(word[i]) == g) {
                blank[i] = word[i];
                found = true;
            }
        }

        if (!found) {
            lives--;
            cout << "Wrong!\n";
        } else {
            cout << "Correct!\n";
        }

        draw(lives);

        if (blank.find('_') == string::npos) {
            cout << "\n You Win! The word was: " << word << "\n";
            lb.wins++;
            lb.games++;
            saveLeaderboard();
            printLeaderboard();
            return;
        }
    }

    cout << "\n You Lose! The word was: " << word << "\n";
    lb.games++;
    saveLeaderboard();
    printLeaderboard();
}


void twoPlayer() {
    cout << "\n** TWO PLAYER **\nPlayer 1, enter a word: ";

    string word;
    cin >> word;

    // hides word
    for (int i = 0; i < 30; i++) cout << "\n";

    int lives = 6;
    string blank(word.length(), '_');

    draw(lives);
    cout << "Player 2, guess the word!\n";

    while (lives > 0) {
        cout << "\nWord: " << blank << "\nLives: " << lives << "\nEnter a letter: ";
        char g;
        cin >> g;
        g = tolower(g);

        bool found = false;

        for (int i = 0; i < word.length(); i++) {
            if (tolower(word[i]) == g) {
                blank[i] = word[i];
                found = true;
            }
        }

        if (!found) {
            lives--;
            cout << "Wrong!\n";
        } else {
            cout << "Correct!\n";
        }

        draw(lives);

        if (blank.find('_') == string::npos) {
            cout << "\n🎉 Player 2 Wins! Word was: " << word << endl;
            return;
        }
    }

    cout << "\nPlayer 1 Wins! Word was: " << word << endl;
}


int main() {
    srand(time(0));
    loadLeaderboard();

    cout << "*** HANGMAN GAME ***\n";
    cout << "1. Single Player\n2. Two Player\n";
    cout << "Enter choice: ";

    int choice;
    cin >> choice;

    if (!cin) {
        cin.clear();
        cin.ignore(10000, '\n');
        cout << "Invalid input!\n";
        return 0;
    }

    if (choice == 1)
        singlePlayer();
    else if (choice == 2)
        twoPlayer();
    else
        cout << "Invalid option!\n";

    return 0;
}
