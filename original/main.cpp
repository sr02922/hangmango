#include <SFML/Graphics.hpp>
#include <SFML/Window.hpp>
#include <SFML/System.hpp>
#include <iostream>
#include <vector>
#include <fstream>
#include <cstdlib>
#include <ctime>
#include <string>

using namespace std;

string word;
string displayWord;
vector<char> guessedLetters;
int wrongGuesses = 0;

// takes words from a file and puts into a vector
vector<string> getWordsFromFile(const string& filename) {
    vector<string> words;
    ifstream f(filename);
    if (!f.is_open()) {
        cout << "Failed to open " << filename << ". Using default word 'hangman'.\n";
        words.push_back("hangman");
        return words;
    }

    string w;
    while (f >> w) {
        words.push_back(w);
    }

    if (words.empty()) words.push_back("hangman");
    f.close();
    return words;
}

// chooses a word randomly from a list
void chooseWord() {
    srand(time(NULL));
    int choice;
    cout << "Choose category:\n1. Animals\n2. Fruits\n3. Countries\nEnter choice: ";
    cin >> choice;

    string filename;
    switch (choice) {
        case 1: filename = "animals.txt"; break;
        case 2: filename = "fruits.txt"; break;
        case 3: filename = "countries.txt"; break;
        default: filename = "fruits.txt"; break;
    }

    vector<string> words = getWordsFromFile(filename);
    word = words[rand() % words.size()];

    displayWord = string(word.size(), '_');
}

// checks if a letter was already guessed
bool alreadyGuessed(char c) {
    for (char g : guessedLetters)
        if (g == c) return true;
    return false;
}

// processes the guessed letter
void processGuess(char c) {
    guessedLetters.push_back(c);
    bool found = false;

    for (int i = 0; i < word.size(); i++) {
        if (tolower(word[i]) == tolower(c)) {
            displayWord[i] = word[i];
            found = true;
        }
    }

    if (!found) wrongGuesses++;
}

// checks win/loss
bool gameWon() { return displayWord.find('_') == string::npos; }
bool gameLost() { return wrongGuesses >= 6; }

int main() {
    chooseWord();

    sf::RenderWindow window(sf::VideoMode(800, 500), "Hangman SFML");

    sf::Font font;
    if (!font.loadFromFile("Montserrat-Light.otf")) {
        cout << "font didnt load\n";
        return 1;
    }

    sf::Text wordTxt(displayWord, font, 40);
    wordTxt.setPosition(40, 40);

    sf::Text infoTxt("Guess letters A-Z", font, 20);
    infoTxt.setPosition(40, 150);

    // hangman drawing
    sf::RectangleShape base(sf::Vector2f(200, 10)); base.setPosition(550, 400);
    sf::RectangleShape pole(sf::Vector2f(10, 250)); pole.setPosition(650, 150);
    sf::RectangleShape top(sf::Vector2f(120, 10)); top.setPosition(650, 150);
    sf::RectangleShape rope(sf::Vector2f(5, 40)); rope.setPosition(770, 160);

    sf::CircleShape head(25); head.setPosition(755, 200);
    sf::RectangleShape body(sf::Vector2f(5, 80)); body.setPosition(780, 250);
    sf::RectangleShape armL(sf::Vector2f(50, 5)); armL.setPosition(735, 280);
    sf::RectangleShape armR(sf::Vector2f(50, 5)); armR.setPosition(780, 280);
    sf::RectangleShape legL(sf::Vector2f(40, 5)); legL.setPosition(740, 335);
    sf::RectangleShape legR(sf::Vector2f(40, 5)); legR.setPosition(780, 335);

    while (window.isOpen()) {
        sf::Event e;
        while (window.pollEvent(e)) {
            if (e.type == sf::Event::Closed)
                window.close();

            if (e.type == sf::Event::KeyPressed) {
                char c = char(e.key.code + 'a'); // simple mapping
                if (c >= 'a' && c <= 'z' && !alreadyGuessed(c))
                    processGuess(c);
            }
        }

        // updates word display
        string spaced = "";
        for (char x : displayWord) {
            spaced += x;
            spaced += " ";
        }
        wordTxt.setString(spaced);

        // win/loss update
        if (gameWon()) infoTxt.setString("You Won! Word = " + word);
        else if (gameLost()) infoTxt.setString("You Lost! Word = " + word);

        window.clear(sf::Color::White);

        window.draw(wordTxt);
        window.draw(infoTxt);

        // draws gallows
        window.draw(base);
        window.draw(pole);
        window.draw(top);
        window.draw(rope);

        // draws hangman parts based on wrong guesses
        if (wrongGuesses >= 1) window.draw(head);
        if (wrongGuesses >= 2) window.draw(body);
        if (wrongGuesses >= 3) window.draw(armL);
        if (wrongGuesses >= 4) window.draw(armR);
        if (wrongGuesses >= 5) window.draw(legL);
        if (wrongGuesses >= 6) window.draw(legR);

        window.display();
    }

    return 0;
}
