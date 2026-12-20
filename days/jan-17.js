const ROYAL_WORDS_JAN17 = ["CROWN", "TIARA", "TOWER", "ROYAL", "KINGY", "QUEEN"];

const RANKS_JAN17 = [
  { value: 1, label: "A" },
  { value: 2, label: "2" },
  { value: 3, label: "3" },
  { value: 4, label: "4" },
  { value: 5, label: "5" },
  { value: 6, label: "6" },
  { value: 7, label: "7" },
  { value: 8, label: "8" },
  { value: 9, label: "9" },
  { value: 10, label: "10" },
  { value: 11, label: "J" },
  { value: 12, label: "Q" },
  { value: 13, label: "K" }
];

const SUITS_JAN17 = [
  { symbol: "♠", name: "spades", red: false },
  { symbol: "♥", name: "hearts", red: true },
  { symbol: "♦", name: "diamonds", red: true },
  { symbol: "♣", name: "clubs", red: false }
];

// Each upper card is covered by the two cards directly beneath it.
const COVERING_CARDS_JAN17 = [
  [3, 4], [4, 5], [5, 6],
  [7, 8], [8, 9], [9, 10], [10, 11]
];

export function renderJanuary17(root, onComplete) {
  let answer = randomItemJan17(ROYAL_WORDS_JAN17);
  let guesses = [];

  let peaks = [];
  let stock = [];
  let waste = [];
  let moves = 0;
  let score = 0;
  let gameOver = false;
  let gameResult = null;
  let busy = false;

  renderWordle();

  function renderWordle() {
    root.innerHTML = `
      <section class="panel jan17-panel">
        <button class="back-button" id="jan17Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan17-card">
          <p class="jan17-eyebrow">JANUARY 17 · A LITTLE SUNSET-SOAKED SOLITAIRE</p>
          <h2>Royal Court: TriPeaks Solitaire</h2>
          <p>Guess the five-letter royal word in six tries to enter the castle.</p>

          <form id="jan17WordleForm" class="jan17-wordle-form">
            <label for="jan17Guess"><b>Your five-letter guess</b></label>
            <div class="jan17-input-row">
              <input
                id="jan17Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter royal or castle word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan17-wordle-board" id="jan17WordleBoard" aria-live="polite"></div>
          <p class="jan17-message" id="jan17WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan17Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan17WordleForm");
    const input = root.querySelector("#jan17Guess");
    const board = root.querySelector("#jan17WordleBoard");
    const message = root.querySelector("#jan17WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();
      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!ROYAL_WORDS_JAN17.includes(guess)) {
        message.textContent = "Try CROWN, TIARA, TOWER, ROYAL, KINGY, or QUEEN.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "The castle gates are open. Your royal game awaits.";
        addWordleButton("Enter the Castle", startGame);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The word was ${answer}. Try again to enter the castle.`;
        addWordleButton("Play Wordle Again", resetWordle);
      } else {
        message.textContent =
          "Green is the right spot, yellow is elsewhere, and gray is not in the word.";
      }
    });
  }

  function drawWordleBoard(board) {
    board.replaceChildren();

    guesses.forEach(guess => {
      const row = document.createElement("div");
      row.className = "jan17-wordle-row";
      const statuses = getTileStatusesJan17(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan17-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemJan17(ROYAL_WORDS_JAN17);
    guesses = [];
    renderWordle();
  }

  function startGame() {
    const deck = shuffleJan17(createDeckJan17());

    // Deal 12 cards to the peaks, then use the remaining 40 as stock.
    peaks = deck.slice(0, 12).map((card, index) => ({
      ...card,
      id: `peak-${index}`,
      cleared: false
    }));
    stock = deck.slice(12);
    waste = [];
    moves = 0;
    score = 0;
    gameOver = false;
    gameResult = null;
    busy = false;

    renderGame();
    updateGame();
  }

  function renderGame() {
    root.innerHTML = `
      <section class="panel jan17-panel">
        <button class="back-button" id="jan17Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan17-card jan17-table-card">
          <p class="jan17-eyebrow">PART 2 · THE THREE ROYAL PEAKS</p>
          <h2>TriPeaks Solitaire</h2>
          <p>Play a free peak card one rank above or below the waste card. Aces wrap around.</p>

          <div class="jan17-stats">
            <span>Moves: <b id="jan17Moves">0</b></span>
            <span>Score: <b id="jan17Score">0</b></span>
            <span>Peaks left: <b id="jan17Remaining">12</b></span>
          </div>

          <div class="jan17-peaks" id="jan17Peaks" aria-label="Three peaks of cards"></div>

          <div class="jan17-play-area">
            <div class="jan17-stock-area">
              <p>Stock</p>
              <button class="jan17-card-back" id="jan17Stock" type="button"
                aria-label="Draw from stock">
                <span>✦</span>
              </button>
              <span class="jan17-pile-count" id="jan17StockCount"></span>
            </div>

            <div class="jan17-waste-area">
              <p>Waste / Foundation</p>
              <div id="jan17Waste"></div>
            </div>
          </div>

          <p class="jan17-message" id="jan17GameMessage" aria-live="polite"></p>

          <div class="jan17-result-actions" id="jan17ResultActions">
            <button class="action-button jan17-new-game" id="jan17NewGame" type="button">
              New Game
            </button>
          </div>
        </div>
      </section>
    `;

    root.querySelector("#jan17Back").addEventListener("click", returnToCalendar);
    root.querySelector("#jan17NewGame").addEventListener("click", startGame);
    root.querySelector("#jan17Stock").addEventListener("click", drawStock);
  }

  function updateGame() {
    const peaksElement = root.querySelector("#jan17Peaks");
    if (!peaksElement) return;

    peaksElement.replaceChildren();

    peaks.forEach((card, index) => {
      const button = document.createElement("button");
      const row = getPeakRow(index);
      const column = getPeakColumn(index);
      const covered = isCovered(index);

      button.type = "button";
      button.className = "jan17-peak-card";
      button.style.gridRow = String(row + 1);
      button.style.gridColumn = String(column + 1);

      if (card.cleared) {
        button.classList.add("jan17-card-cleared");
        button.disabled = true;
        button.setAttribute("aria-label", "Cleared peak space");
      } else if (covered) {
        button.classList.add("jan17-card-covered");
        button.disabled = true;
        button.setAttribute("aria-label", "Covered card");
        button.innerHTML = '<span class="jan17-card-back-mark">✦</span>';
      } else {
        button.classList.add("jan17-card-face");
        button.classList.toggle("jan17-card-red", card.suit.red);
        button.disabled = gameOver || busy || !waste.length;
        button.setAttribute("aria-label", `${card.rank.label} of ${card.suit.name}`);
        button.innerHTML = cardMarkupJan17(card);

        if (waste.length && isPlayable(card, waste[waste.length - 1])) {
          button.classList.add("jan17-card-playable");
        }

        button.addEventListener("click", () => playPeakCard(index));
      }

      peaksElement.appendChild(button);
    });

    const wasteElement = root.querySelector("#jan17Waste");
    const topWaste = waste[waste.length - 1];

    wasteElement.replaceChildren();
    if (topWaste) {
      const card = document.createElement("div");
      card.className = `jan17-foundation-card jan17-card-face ${topWaste.suit.red ? "jan17-card-red" : ""}`;
      card.innerHTML = cardMarkupJan17(topWaste);
      wasteElement.appendChild(card);
    } else {
      wasteElement.innerHTML = '<div class="jan17-empty-foundation">Deal a card</div>';
    }

    root.querySelector("#jan17Moves").textContent = moves;
    root.querySelector("#jan17Score").textContent = score;
    root.querySelector("#jan17Remaining").textContent =
      peaks.filter(card => !card.cleared).length;
    root.querySelector("#jan17StockCount").textContent = stock.length;

    const stockButton = root.querySelector("#jan17Stock");
    stockButton.disabled = gameOver || busy || stock.length === 0;
    stockButton.setAttribute(
      "aria-label",
      stock.length ? `Draw from stock, ${stock.length} cards remaining` : "Stock empty"
    );

    if (!gameOver) checkForLoss();
  }

  function playPeakCard(index) {
    if (gameOver || busy || isCovered(index)) return;

    const card = peaks[index];
    const topWaste = waste[waste.length - 1];

    if (!topWaste || !isPlayable(card, topWaste)) {
      const button = root.querySelectorAll(".jan17-peak-card")[index];
      button?.classList.remove("jan17-invalid-move");
      void button?.offsetWidth;
      button?.classList.add("jan17-invalid-move");
      return;
    }

    card.cleared = true;
    waste.push(card);
    moves++;
    score += 100;
    updateGame();

    if (peaks.every(peak => peak.cleared)) {
      finishGame(true);
    }
  }

  function drawStock() {
    if (gameOver || busy || stock.length === 0) return;

    waste.push(stock.pop());
    moves++;
    updateGame();

    const playable = peaks.some((card, index) =>
      !card.cleared && !isCovered(index) && isPlayable(card, waste[waste.length - 1])
    );

    root.querySelector("#jan17GameMessage").textContent = playable
      ? "A new card is dealt. A gold outline marks playable peak cards."
      : "No peak card matches this rank. Draw again if stock remains.";
  }

  function isCovered(index) {
    if (index < 3) {
      const covering = COVERING_CARDS_JAN17[index];
      return covering.some(cardIndex => !peaks[cardIndex].cleared);
    }

    if (index < 7) {
      const covering = COVERING_CARDS_JAN17[index];
      return covering.some(cardIndex => !peaks[cardIndex].cleared);
    }

    return false;
  }

  function isPlayable(peakCard, wasteCard) {
    const difference = Math.abs(peakCard.rank.value - wasteCard.rank.value);
    return difference === 1 || difference === 12; // A wraps with K.
  }

  function checkForLoss() {
    if (peaks.every(card => card.cleared)) {
      finishGame(true);
      return;
    }

    const topWaste = waste[waste.length - 1];
    const hasPlayablePeak = topWaste && peaks.some((card, index) =>
      !card.cleared && !isCovered(index) && isPlayable(card, topWaste)
    );

    if (!hasPlayablePeak && stock.length === 0 && waste.length > 0) {
      finishGame(false);
    }
  }

  function finishGame(won) {
    if (gameOver) return;

    gameOver = true;
    gameResult = won ? "win" : "loss";
    busy = false;

    const table = root.querySelector(".jan17-table-card");
    const message = root.querySelector("#jan17GameMessage");
    const actions = root.querySelector("#jan17ResultActions");

    if (won) {
      table.classList.add("jan17-castle-glow");
      message.textContent = "All three peaks are clear. The castle shines at sunset.";
      addConfetti();
    } else {
      message.textContent = "No playable cards remain. The royal court will deal again.";
    }

    actions.innerHTML = `
      <button class="action-button jan17-new-game" id="jan17NewGame" type="button">
        New Game
      </button>
      <button class="action-button jan17-save-button" id="jan17Save" type="button">
        Save Memory
      </button>
    `;

    actions.querySelector("#jan17NewGame").addEventListener("click", startGame);
    actions.querySelector("#jan17Save").addEventListener("click", () => {
      onComplete({ result: gameResult });
    });

    updateGame();
  }

  function addConfetti() {
    const table = root.querySelector(".jan17-table-card");
    if (!table) return;

    for (let index = 0; index < 24; index++) {
      const piece = document.createElement("span");
      piece.className = `jan17-confetti jan17-confetti-${index % 4}`;
      piece.style.left = `${Math.random() * 96}%`;
      piece.style.animationDelay = `${Math.random() * 1.1}s`;
      table.appendChild(piece);
      window.setTimeout(() => piece.remove(), 3000);
    }
  }

  function addWordleButton(text, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button jan17-next-button";
    button.textContent = text;
    button.addEventListener("click", callback);
    root.querySelector(".jan17-card").appendChild(button);
  }

  function returnToCalendar() {
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function getPeakRow(index) {
  if (index < 3) return 0;
  if (index < 7) return 1;
  return 2;
}

function getPeakColumn(index) {
  if (index < 3) return index * 2 + 1;
  if (index < 7) return (index - 3) * 2;
  return (index - 7) * 2;
}

function createDeckJan17() {
  const deck = [];

  SUITS_JAN17.forEach(suit => {
    RANKS_JAN17.forEach(rank => {
      deck.push({ suit, rank });
    });
  });

  return deck;
}

function shuffleJan17(deck) {
  const shuffled = [...deck];

  // Fisher–Yates shuffle.
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] =
      [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled;
}

function cardMarkupJan17(card) {
  return `
    <span class="jan17-card-corner jan17-card-top">
      <b>${card.rank.label}</b><span>${card.suit.symbol}</span>
    </span>
    <span class="jan17-card-center" aria-hidden="true">${card.suit.symbol}</span>
    <span class="jan17-card-corner jan17-card-bottom">
      <b>${card.rank.label}</b><span>${card.suit.symbol}</span>
    </span>
  `;
}

function getTileStatusesJan17(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Exact matches first, so repeated letters are handled correctly.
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

function randomItemJan17(items) {
  return items[Math.floor(Math.random() * items.length)];
}
