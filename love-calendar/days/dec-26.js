const CAT_WORDS_DEC26 = [
  "TABBY",
  "PAWED",
  "MEOWS",
  "PURRS",
  "CLAWS",
  "FURRY",
  "KITTY",
  "SLEEP",
  "MOUSE",
  "TIGER",
  "FELID",
  "WHISK",
  "CATTY"
];

const CARD_SUITS_DEC26 = [
  { symbol: "♠", name: "spades", color: "black" },
  { symbol: "♥", name: "hearts", color: "red" },
  { symbol: "♦", name: "diamonds", color: "red" },
  { symbol: "♣", name: "clubs", color: "black" }
];

const CARD_RANKS_DEC26 = [
  { label: "A", value: 11 },
  { label: "2", value: 2 },
  { label: "3", value: 3 },
  { label: "4", value: 4 },
  { label: "5", value: 5 },
  { label: "6", value: 6 },
  { label: "7", value: 7 },
  { label: "8", value: 8 },
  { label: "9", value: 9 },
  { label: "10", value: 10 },
  { label: "J", value: 10 },
  { label: "Q", value: 10 },
  { label: "K", value: 10 }
];

export function renderDecember26(root, onComplete) {
  let wordAnswer = randomItem(CAT_WORDS_DEC26);
  let guesses = [];

  renderWordle();

  function renderWordle() {
    root.innerHTML = `
      <section class="panel dec26-panel">
        <button class="back-button" id="dec26Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec26-card">
          <p class="dec26-eyebrow">DECEMBER 26 · THE WINTER LOUNGE</p>
          <h2>Cat Wordle</h2>
          <p>Guess the five-letter cat word in six tries. The dealer is watching.</p>

          <form class="dec26-wordle-form" id="dec26WordleForm">
            <label for="dec26Guess"><b>Your five-letter guess</b></label>
            <div class="dec26-input-row">
              <input
                id="dec26Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter cat-related word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="dec26-wordle-board" id="dec26WordleBoard" aria-live="polite"></div>
          <p class="dec26-message" id="dec26WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#dec26Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#dec26WordleForm");
    const input = root.querySelector("#dec26Guess");
    const board = root.querySelector("#dec26WordleBoard");
    const message = root.querySelector("#dec26WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidCatGuess(guess)) {
        message.textContent = "Try a cat or cozy-lounge word, such as TABBY, PURRS, or SLEEP.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(board);

      if (guess === wordAnswer) {
        form.hidden = true;
        message.textContent = "Correct! The cat dealer accepts your challenge.";
        addContinueButton(root, "Play Purrfect Blackjack", startBlackjack);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The hidden word was ${wordAnswer}. Try again!`;
        addContinueButton(root, "Play Wordle again", resetWordle);
      } else {
        message.textContent = "Green is the right spot. Yellow means the letter belongs elsewhere.";
      }
    });
  }

  function drawWordleBoard(board) {
    board.replaceChildren();

    guesses.forEach(guess => {
      const row = document.createElement("div");
      row.className = "dec26-wordle-row";
      const statuses = getTileStatuses(guess, wordAnswer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `dec26-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function startBlackjack() {
    let deck = shuffle(createDeck());
    let playerHand = [];
    let catHand = [];
    let gameOver = false;
    let dealerRevealed = false;

    root.innerHTML = `
      <section class="panel dec26-panel">
        <button class="back-button" id="dec26Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec26-card dec26-blackjack-card">
          <p class="dec26-eyebrow">LEVEL 2 · PURRFECT BLACKJACK</p>
          <h2>Blackjack vs. The Smug Cat</h2>

          <div class="dec26-table">
            <div class="dec26-dealer">
              <div class="dec26-cat" id="dec26Cat" aria-label="A smug cat blackjack dealer">
                <div class="dec26-cat-ears">
                  <span></span><span></span>
                </div>
                <div class="dec26-cat-head">
                  <div class="dec26-cat-eye dec26-cat-eye-left"></div>
                  <div class="dec26-cat-eye dec26-cat-eye-right"></div>
                  <div class="dec26-cat-sunglasses" id="dec26Sunglasses">
                    <span></span><span></span>
                    <i></i>
                  </div>
                  <div class="dec26-cat-nose"></div>
                  <div class="dec26-cat-mouth"></div>
                  <div class="dec26-cat-whiskers dec26-whiskers-left"></div>
                  <div class="dec26-cat-whiskers dec26-whiskers-right"></div>
                </div>
              </div>
              <p class="dec26-dealer-title">The Smug Cat</p>
              <div class="dec26-hand" id="dec26CatHand"></div>
              <p class="dec26-score">Cat score: <b id="dec26CatScore">?</b></p>
            </div>

            <div class="dec26-table-divider"><span>✦</span></div>

            <div class="dec26-player">
              <p class="dec26-player-title">Your hand</p>
              <div class="dec26-hand" id="dec26PlayerHand"></div>
              <p class="dec26-score">Your score: <b id="dec26PlayerScore">0</b></p>
            </div>
          </div>

          <p class="dec26-message" id="dec26BlackjackMessage" aria-live="polite">
            Your move. Try not to let the cat intimidate you.
          </p>

          <div class="dec26-controls" id="dec26Controls">
            <button class="action-button" id="dec26Hit" type="button">Hit</button>
            <button class="action-button dec26-stand-button" id="dec26Stand" type="button">Stand</button>
          </div>
        </div>
      </section>
    `;

    root.querySelector("#dec26Back").addEventListener("click", returnToCalendar);

    const playerArea = root.querySelector("#dec26PlayerHand");
    const catArea = root.querySelector("#dec26CatHand");
    const playerScore = root.querySelector("#dec26PlayerScore");
    const catScore = root.querySelector("#dec26CatScore");
    const message = root.querySelector("#dec26BlackjackMessage");
    const controls = root.querySelector("#dec26Controls");
    const cat = root.querySelector("#dec26Cat");

    root.querySelector("#dec26Hit").addEventListener("click", hit);
    root.querySelector("#dec26Stand").addEventListener("click", stand);

    // Deal two cards to the player and two to the dealer.
    playerHand.push(deck.pop(), deck.pop());
    catHand.push(deck.pop(), deck.pop());

    drawHands();

    function hit() {
      if (gameOver) return;

      playerHand.push(deck.pop());
      drawHands();

      if (handValue(playerHand) > 21) {
        finishRound("loss", "Meow. You went over.");
      } else if (handValue(playerHand) === 21) {
        stand();
      }
    }

    function stand() {
      if (gameOver) return;

      dealerRevealed = true;
      drawHands();
      message.textContent = "The cat considers its options. Dramatically.";

      window.setTimeout(playDealerTurn, 650);
    }

    function playDealerTurn() {
      if (gameOver) return;

      if (handValue(catHand) < 17) {
        catHand.push(deck.pop());
        drawHands();

        window.setTimeout(playDealerTurn, 650);
        return;
      }

      const playerTotal = handValue(playerHand);
      const catTotal = handValue(catHand);

      if (catTotal > 21) {
        finishRound("win", "I slipped! But I'm still better than you.");
      } else if (playerTotal > catTotal) {
        finishRound("win", "You beat the house! The cat says it was beginner's luck.");
      } else if (playerTotal < catTotal) {
        finishRound("loss", "Meow. The cat wins this round.");
      } else {
        finishRound("push", "A draw? Even I admit that's rare.");
      }
    }

    function drawHands() {
      drawHand(playerArea, playerHand, false);
      drawHand(catArea, catHand, !dealerRevealed);

      playerScore.textContent = handValue(playerHand);
      catScore.textContent = dealerRevealed
        ? handValue(catHand)
        : handValue([catHand[0]]) + " + ?";
    }

    function finishRound(result, text) {
      if (gameOver) return;

      gameOver = true;
      dealerRevealed = true;
      drawHands();
      message.textContent = text;
      controls.replaceChildren();

      if (result === "win") {
        cat.classList.add("dec26-cat-happy");
      } else if (result === "loss") {
        cat.classList.add("dec26-cat-smug");
      }

      const newGame = document.createElement("button");
      newGame.type = "button";
      newGame.className = "action-button";
      newGame.textContent = "New Game";
      newGame.addEventListener("click", startBlackjack);
      controls.appendChild(newGame);

      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.className = "action-button dec26-save-button";
      saveButton.textContent = "Save this memory";
      saveButton.addEventListener("click", () => {
        onComplete({ result });
      });
      controls.appendChild(saveButton);
    }

    function drawHand(container, hand, hideSecondCard) {
      container.replaceChildren();

      hand.forEach((card, index) => {
        const hidden = hideSecondCard && index === 1;
        const cardElement = document.createElement("div");
        cardElement.className = `dec26-playing-card ${hidden ? "face-down" : card.color}`;
        cardElement.setAttribute(
          "aria-label",
          hidden ? "Face-down card" : `${card.label} of ${card.suitName}`
        );

        if (hidden) {
          cardElement.innerHTML = `<span class="dec26-card-back-mark">✦</span>`;
        } else {
          cardElement.innerHTML = `
            <span class="dec26-card-corner">
              <b>${card.label}</b><i>${card.suit}</i>
            </span>
            <span class="dec26-card-center">${card.suit}</span>
            <span class="dec26-card-corner dec26-card-corner-bottom">
              <b>${card.label}</b><i>${card.suit}</i>
            </span>
          `;
        }

        container.appendChild(cardElement);
      });
    }
  }

  function resetWordle() {
    guesses = [];
    wordAnswer = randomItem(CAT_WORDS_DEC26);
    renderWordle();
  }

  function returnToCalendar() {
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function createDeck() {
  const deck = [];

  CARD_SUITS_DEC26.forEach(suit => {
    CARD_RANKS_DEC26.forEach(rank => {
      deck.push({
        label: rank.label,
        value: rank.value,
        suit: suit.symbol,
        suitName: suit.name,
        color: suit.color
      });
    });
  });

  return deck;
}

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function handValue(hand) {
  let total = hand.reduce((sum, card) => sum + card.value, 0);
  let aces = hand.filter(card => card.label === "A").length;

  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }

  return total;
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function isValidCatGuess(word) {
  return new Set([
    ...CAT_WORDS_DEC26,
    "PAWLY",
    "FELTS",
    "MOUSE",
    "SLEEP",
    "COUCH",
    "PURRY",
    "CLAWS"
  ]).has(word);
}

function getTileStatuses(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Mark exact matches before checking misplaced letters.
  [...guess].forEach((letter, index) => {
    if (letter === target[index]) {
      result[index] = "correct";
      remaining[index] = null;
    }
  });

  [...guess].forEach((letter, index) => {
    if (result[index] === "correct") return;

    const matchIndex = remaining.indexOf(letter);
    if (matchIndex !== -1) {
      result[index] = "present";
      remaining[matchIndex] = null;
    }
  });

  return result;
}

function addContinueButton(container, text, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "action-button dec26-next-button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  container.querySelector(".dec26-card").appendChild(button);
}
