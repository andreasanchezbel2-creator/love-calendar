const CARD_WORDS_JAN14 = ["JOKER", "SPADE", "QUEEN", "HEART", "CLUBS"];
const SUITS_JAN14 = ["♠", "♥", "♦", "♣"];
const RANKS_JAN14 = [
  { label: "2", value: 2 },
  { label: "3", value: 3 },
  { label: "4", value: 4 },
  { label: "5", value: 5 },
  { label: "6", value: 6 },
  { label: "7", value: 7 },
  { label: "8", value: 8 },
  { label: "9", value: 9 },
  { label: "10", value: 10 },
  { label: "J", value: 11 },
  { label: "Q", value: 12 },
  { label: "K", value: 13 },
  { label: "A", value: 14 }
];
const TARGET_STREAK_JAN14 = 10;

export function renderJanuary14(root, onComplete) {
  let answer = randomItemJan14(CARD_WORDS_JAN14);
  let guesses = [];

  let deck = [];
  let deckIndex = 0;
  let currentCard = null;
  let streak = 0;
  let roundOver = false;
  let gameWon = false;
  let busy = false;

  renderWordle();

  function renderWordle() {
    root.innerHTML = `
      <section class="panel jan14-panel">
        <button class="back-button" id="jan14Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan14-card">
          <p class="jan14-eyebrow">JANUARY 14 · A LITTLE LUCK AT THE FELT TABLE</p>
          <h2>Royal Flush: Higher or Lower</h2>
          <p>Guess the five-letter card term in six tries to take your seat at the table.</p>

          <form class="jan14-wordle-form" id="jan14WordleForm">
            <label for="jan14Guess"><b>Your five-letter guess</b></label>
            <div class="jan14-input-row">
              <input
                id="jan14Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter card term"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan14-wordle-board" id="jan14WordleBoard" aria-live="polite"></div>
          <p class="jan14-message" id="jan14WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan14Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan14WordleForm");
    const input = root.querySelector("#jan14Guess");
    const board = root.querySelector("#jan14WordleBoard");
    const message = root.querySelector("#jan14WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();
      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!CARD_WORDS_JAN14.includes(guess)) {
        message.textContent = "Try JOKER, SPADE, QUEEN, HEART, or CLUBS.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Correct! The green felt table is yours.";
        addButton("Take Your Seat", startGame);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The card term was ${answer}. Try again for a seat at the table.`;
        addButton("Play Wordle Again", resetWordle);
      } else {
        message.textContent =
          "Green is the right spot, yellow is elsewhere, and gray is not in the word.";
      }
    });
  }

  function drawWordleBoard(boardElement) {
    boardElement.replaceChildren();

    guesses.forEach(guess => {
      const row = document.createElement("div");
      row.className = "jan14-wordle-row";
      const statuses = getTileStatusesJan14(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan14-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      boardElement.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemJan14(CARD_WORDS_JAN14);
    guesses = [];
    renderWordle();
  }

  function startGame() {
    deck = shuffleDeckJan14(createDeckJan14());
    deckIndex = 0;
    currentCard = deck[deckIndex++];
    streak = 0;
    roundOver = false;
    gameWon = false;
    busy = false;

    renderGame();
    updateGame();
  }

  function renderGame() {
    root.innerHTML = `
      <section class="panel jan14-panel">
        <button class="back-button" id="jan14Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan14-card jan14-table-card">
          <p class="jan14-eyebrow">PART 2 · THE FELT TABLE</p>
          <h2>Higher or Lower</h2>
          <p>Predict whether the next card’s rank is higher or lower. Reach 10 correct guesses in a row.</p>

          <div class="jan14-streak" id="jan14Streak" aria-live="polite">
            Streak: <span id="jan14StreakValue">0</span> / ${TARGET_STREAK_JAN14}
          </div>

          <p class="jan14-hint" id="jan14Hint">Your first card is being dealt.</p>

          <div class="jan14-card-stage">
            <div class="jan14-playing-card" id="jan14Card" aria-live="polite"></div>
          </div>

          <div class="jan14-prediction-buttons" id="jan14PredictionButtons">
            <button class="action-button jan14-predict-button" id="jan14Higher" type="button">
              Higher ↑
            </button>
            <button class="action-button jan14-predict-button jan14-lower-button" id="jan14Lower" type="button">
              Lower ↓
            </button>
          </div>

          <p class="jan14-message" id="jan14GameMessage" aria-live="polite"></p>
          <div class="jan14-result-actions" id="jan14ResultActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan14Back").addEventListener("click", returnToCalendar);
    root.querySelector("#jan14Higher").addEventListener("click", () => makePrediction("higher"));
    root.querySelector("#jan14Lower").addEventListener("click", () => makePrediction("lower"));
  }

  function updateGame() {
    const cardElement = root.querySelector("#jan14Card");
    if (!cardElement || !currentCard) return;

    cardElement.innerHTML = cardMarkupJan14(currentCard);
    root.querySelector("#jan14StreakValue").textContent = streak;
    root.querySelector("#jan14Hint").textContent =
      `Previous: ${currentCard.rank.label}. Is the next rank higher or lower?`;
    setPredictionButtonsDisabled(false);
  }

  function makePrediction(prediction) {
    if (roundOver || busy || !currentCard) return;

    busy = true;
    setPredictionButtonsDisabled(true);

    const previousCard = currentCard;
    const nextCard = drawNextCard();

    if (!nextCard) {
      finishRound(false, "The deck ran out. Shuffle up and try for a new streak.");
      return;
    }

    const correct =
      prediction === "higher"
        ? nextCard.rank.value > previousCard.rank.value
        : nextCard.rank.value < previousCard.rank.value;

    const cardElement = root.querySelector("#jan14Card");
    cardElement.classList.add("jan14-card-flipping");

    window.setTimeout(() => {
      if (roundOver) return;

      currentCard = nextCard;
      cardElement.innerHTML = cardMarkupJan14(currentCard);
      cardElement.classList.remove("jan14-card-flipping");
      void cardElement.offsetWidth;
      cardElement.classList.add("jan14-card-reveal");

      if (correct) {
        streak++;
        root.querySelector("#jan14StreakValue").textContent = streak;
        root.querySelector("#jan14Streak").classList.remove("jan14-streak-pulse");
        void root.querySelector("#jan14Streak").offsetWidth;
        root.querySelector("#jan14Streak").classList.add("jan14-streak-pulse");
        root.querySelector("#jan14GameMessage").textContent =
          `Correct! The ${nextCard.rank.label} is ${prediction} than the ${previousCard.rank.label}.`;

        if (streak >= TARGET_STREAK_JAN14) {
          finishRound(true, "Ten in a row! You’re the star of the table.");
        } else {
          root.querySelector("#jan14Hint").textContent =
            `Previous: ${nextCard.rank.label}. Keep your streak going.`;
          busy = false;
          setPredictionButtonsDisabled(false);
        }
      } else {
        const resultText = nextCard.rank.value === previousCard.rank.value
          ? `Both cards are ${nextCard.rank.label}. A tie breaks the streak.`
          : `The ${nextCard.rank.label} was not ${prediction} than the ${previousCard.rank.label}.`;

        finishRound(false, `${resultText} Your streak resets to zero.`);
      }
    }, 350);
  }

  function drawNextCard() {
    if (deckIndex >= deck.length) return null;
    return deck[deckIndex++];
  }

  function finishRound(won, messageText) {
    roundOver = true;
    gameWon = won;
    busy = false;

    setPredictionButtonsDisabled(true);

    root.querySelector("#jan14GameMessage").textContent = messageText;
    root.querySelector("#jan14StreakValue").textContent = won ? TARGET_STREAK_JAN14 : 0;

    const actions = root.querySelector("#jan14ResultActions");
    actions.innerHTML = `
      <button class="action-button" id="jan14PlayAgain" type="button">Play Again</button>
      <button class="action-button jan14-save-button" id="jan14Save" type="button">
        Save Memory
      </button>
    `;

    actions.querySelector("#jan14PlayAgain").addEventListener("click", startGame);
    actions.querySelector("#jan14Save").addEventListener("click", () => {
      onComplete({ result: gameWon ? "win" : "loss" });
    });
  }

  function setPredictionButtonsDisabled(disabled) {
    const higher = root.querySelector("#jan14Higher");
    const lower = root.querySelector("#jan14Lower");

    if (higher) higher.disabled = disabled;
    if (lower) lower.disabled = disabled;
  }

  function addButton(text, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button jan14-next-button";
    button.textContent = text;
    button.addEventListener("click", callback);
    root.querySelector(".jan14-card").appendChild(button);
  }

  function returnToCalendar() {
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function createDeckJan14() {
  const deck = [];

  SUITS_JAN14.forEach(suit => {
    RANKS_JAN14.forEach(rank => {
      deck.push({
        suit,
        rank,
        red: suit === "♥" || suit === "♦"
      });
    });
  });

  return deck;
}

function shuffleDeckJan14(deck) {
  const shuffled = [...deck];

  // Fisher–Yates shuffle.
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] =
      [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled;
}

function cardMarkupJan14(card) {
  const colorClass = card.red ? "jan14-red-suit" : "jan14-black-suit";

  return `
    <span class="jan14-card-corner jan14-card-top ${colorClass}">
      <b>${card.rank.label}</b><span>${card.suit}</span>
    </span>
    <span class="jan14-card-center ${colorClass}" aria-hidden="true">${card.suit}</span>
    <span class="jan14-card-corner jan14-card-bottom ${colorClass}">
      <b>${card.rank.label}</b><span>${card.suit}</span>
    </span>
  `;
}

function getTileStatusesJan14(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Exact matches first so repeated letters are scored correctly.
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

function randomItemJan14(items) {
  return items[Math.floor(Math.random() * items.length)];
}
