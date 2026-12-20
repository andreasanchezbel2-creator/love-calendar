const GARDEN_WORDS_DEC31 = [
  "THORN",
  "SPIKY",
  "WEEDS",
  "BUGGY",
  "ROTSY"
];

const GARDEN_SIZE_DEC31 = 6;
const MINE_COUNT_DEC31 = 7;

export function renderDecember31(root, onComplete) {
  let answer = randomItem(GARDEN_WORDS_DEC31);
  let guesses = [];
  let gameActive = false;
  let longPressTimer = null;
  let suppressClick = false;

  renderWordle();

  function renderWordle() {
    stopGame();

    root.innerHTML = `
      <section class="panel dec31-panel">
        <button class="back-button" id="dec31Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec31-card">
          <p class="dec31-eyebrow">DECEMBER 31 · ONE LAST GARDEN MAGIC</p>
          <h2>Garden Hazard Wordle</h2>
          <p>Guess the five-letter garden word in six tries.</p>

          <form class="dec31-wordle-form" id="dec31WordleForm">
            <label for="dec31Guess"><b>Your five-letter guess</b></label>
            <div class="dec31-input-row">
              <input
                id="dec31Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter garden word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="dec31-wordle-board" id="dec31WordleBoard" aria-live="polite"></div>
          <p class="dec31-message" id="dec31WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#dec31Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#dec31WordleForm");
    const input = root.querySelector("#dec31Guess");
    const board = root.querySelector("#dec31WordleBoard");
    const message = root.querySelector("#dec31WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidGardenGuess(guess)) {
        message.textContent = "Try a garden word such as THORN, SPIKY, or WEEDS.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "You found the garden word. The midnight garden awaits!";
        addButton(root, "Enter the Midnight Garden", startMinesweeper);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The hidden word was ${answer}. Try again!`;
        addButton(root, "Play Wordle again", resetWordle);
      } else {
        message.textContent = "Green is the right spot. Yellow means the letter belongs elsewhere.";
      }
    });
  }

  function drawWordleBoard(board) {
    board.replaceChildren();

    guesses.forEach(guess => {
      const row = document.createElement("div");
      row.className = "dec31-wordle-row";
      const statuses = getTileStatuses(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `dec31-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function startMinesweeper() {
    stopGame();

    const board = Array.from({ length: GARDEN_SIZE_DEC31 }, (_, row) =>
      Array.from({ length: GARDEN_SIZE_DEC31 }, (_, col) => ({
        row,
        col,
        mine: false,
        adjacent: 0,
        revealed: false,
        flagged: false
      }))
    );

    placeMines(board);
    calculateAdjacentCounts(board);

    let safeRevealed = 0;
    let flagsPlaced = 0;
    gameActive = true;

    root.innerHTML = `
      <section class="panel dec31-panel dec31-night">
        <button class="back-button" id="dec31Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec31-card dec31-garden-card">
          <p class="dec31-eyebrow">PART 2 · FLOWER FIELD MINESWEEPER</p>
          <h2>Midnight Garden</h2>
          <p>Reveal every safe garden tile. Long-press or right-click to flag a sleeping hedgehog.</p>

          <div class="dec31-stats">
            <p>Safe flowers: <b id="dec31SafeCount">0</b> / ${GARDEN_SIZE_DEC31 * GARDEN_SIZE_DEC31 - MINE_COUNT_DEC31}</p>
            <p>Flags: <b id="dec31FlagCount">0</b> / ${MINE_COUNT_DEC31}</p>
          </div>

          <div
            class="dec31-minesweeper-grid"
            id="dec31Grid"
            role="grid"
            aria-label="Six by six flower field"
          ></div>

          <p class="dec31-flag-hint">Right-click or press and hold a tile to place a flag.</p>
          <p class="dec31-game-message" id="dec31GameMessage" aria-live="polite">
            The sky is dark. Every safe flower brings the sunrise closer.
          </p>
        </div>
      </section>
    `;

    root.querySelector("#dec31Back").addEventListener("click", returnToCalendar);

    const gridElement = root.querySelector("#dec31Grid");
    const safeCounter = root.querySelector("#dec31SafeCount");
    const flagCounter = root.querySelector("#dec31FlagCount");
    const message = root.querySelector("#dec31GameMessage");

    board.forEach(row => {
      row.forEach(cell => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "dec31-garden-tile";
        button.setAttribute("role", "gridcell");
        button.setAttribute(
          "aria-label",
          `Hidden garden tile, row ${cell.row + 1}, column ${cell.col + 1}`
        );

        button.addEventListener("click", () => {
          if (!gameActive || suppressClick) {
            suppressClick = false;
            return;
          }

          revealCell(cell.row, cell.col);
        });

        button.addEventListener("contextmenu", event => {
          event.preventDefault();
          toggleFlag(cell.row, cell.col);
        });

        button.addEventListener("pointerdown", event => {
          if (event.pointerType === "mouse") return;

          suppressClick = false;
          clearTimeout(longPressTimer);

          longPressTimer = window.setTimeout(() => {
            suppressClick = true;
            toggleFlag(cell.row, cell.col);
          }, 480);
        });

        button.addEventListener("pointerup", () => {
          clearTimeout(longPressTimer);
        });

        button.addEventListener("pointerleave", () => {
          clearTimeout(longPressTimer);
        });

        button.addEventListener("pointercancel", () => {
          clearTimeout(longPressTimer);
        });

        gridElement.appendChild(button);
      });
    });

    function tileButton(row, col) {
      return gridElement.children[row * GARDEN_SIZE_DEC31 + col];
    }

    function toggleFlag(row, col) {
      if (!gameActive) return;

      const cell = board[row][col];
      if (cell.revealed) return;

      cell.flagged = !cell.flagged;
      flagsPlaced += cell.flagged ? 1 : -1;
      flagCounter.textContent = flagsPlaced;

      const button = tileButton(row, col);
      button.classList.toggle("flagged", cell.flagged);
      button.textContent = cell.flagged ? "⚑" : "";
      button.setAttribute(
        "aria-label",
        cell.flagged
          ? `Flagged tile, row ${row + 1}, column ${col + 1}`
          : `Hidden garden tile, row ${row + 1}, column ${col + 1}`
      );
    }

    function revealCell(row, col) {
      if (!gameActive) return;

      const cell = board[row][col];
      if (cell.revealed || cell.flagged) return;

      if (cell.mine) {
        cell.revealed = true;
        drawRevealedCell(cell);
        finishGame(false);
        return;
      }

      revealSafeArea(row, col);
      safeCounter.textContent = safeRevealed;
      updateSunrise(safeRevealed);
      playSoftClick();

      if (safeRevealed >= GARDEN_SIZE_DEC31 * GARDEN_SIZE_DEC31 - MINE_COUNT_DEC31) {
        finishGame(true);
      }
    }

    function revealSafeArea(row, col) {
      const cell = board[row][col];

      if (cell.revealed || cell.flagged || cell.mine) return;

      cell.revealed = true;
      safeRevealed++;
      drawRevealedCell(cell);

      // Standard Minesweeper flood-fill: expand from empty cells.
      if (cell.adjacent === 0) {
        getNeighbors(row, col).forEach(neighbor => {
          revealSafeArea(neighbor.row, neighbor.col);
        });
      }
    }

    function drawRevealedCell(cell) {
      const button = tileButton(cell.row, cell.col);
      button.disabled = true;
      button.classList.add("revealed");
      button.classList.remove("flagged");

      if (cell.mine) {
        button.classList.add("hedgehog-hit");
        button.textContent = "🦔";
        button.setAttribute("aria-label", "A hedgehog woke up");
      } else if (cell.adjacent > 0) {
        button.textContent = cell.adjacent;
        button.dataset.number = cell.adjacent;
        button.setAttribute("aria-label", `${cell.adjacent} nearby hedgehogs`);
      } else {
        button.textContent = "✿";
        button.classList.add("empty-flower");
        button.setAttribute("aria-label", "Safe flower garden tile");
      }
    }

    function updateSunrise(revealed) {
      const totalSafe = GARDEN_SIZE_DEC31 * GARDEN_SIZE_DEC31 - MINE_COUNT_DEC31;
      const progress = revealed / totalSafe;

      root.querySelector(".dec31-night").style.setProperty(
        "--sunrise-progress",
        progress
      );

      if (progress > 0.65) {
        message.textContent = "The horizon is turning pink and gold. Keep going!";
      } else if (progress > 0.3) {
        message.textContent = "The first light is peeking over the garden.";
      }
    }

    function finishGame(won) {
      if (!gameActive) return;

      gameActive = false;
      clearTimeout(longPressTimer);

      if (won) {
        message.textContent = "The garden is safe. Happy New Year, my love!";
        root.querySelector(".dec31-garden-card").classList.add("dec31-sunrise-win");
        revealAllMines();
        showEndButtons(true);
      } else {
        message.textContent = "Hiss! A hedgehog woke up and scurried away.";
        root.querySelector(".dec31-garden-card").classList.add("dec31-screen-shake");
        revealAllMines();
        showEndButtons(false);
      }
    }

    function revealAllMines() {
      board.forEach(row => {
        row.forEach(cell => {
          if (cell.mine && !cell.revealed) {
            cell.revealed = true;
            drawRevealedCell(cell);
          }
        });
      });
    }

    function showEndButtons(won) {
      const actions = document.createElement("div");
      actions.className = "dec31-end-actions";
      actions.innerHTML = `
        <div class="dec31-fireworks" aria-hidden="true">🎆 ✨ 🎇</div>
        <button class="action-button" id="dec31PlayAgain" type="button">
          Play Again
        </button>
        <button class="action-button dec31-save-button" id="dec31Save" type="button">
          Save Memory
        </button>
      `;

      root.querySelector(".dec31-garden-card").appendChild(actions);

      actions.querySelector("#dec31PlayAgain").addEventListener("click", startMinesweeper);
      actions.querySelector("#dec31Save").addEventListener("click", () => {
        onComplete({ result: won ? "win" : "loss" });
      });
    }
  }

  function resetWordle() {
    guesses = [];
    answer = randomItem(GARDEN_WORDS_DEC31);
    renderWordle();
  }

  function stopGame() {
    gameActive = false;
    clearTimeout(longPressTimer);
    longPressTimer = null;
  }

  function returnToCalendar() {
    stopGame();
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function placeMines(board) {
  let placed = 0;

  while (placed < MINE_COUNT_DEC31) {
    const row = Math.floor(Math.random() * GARDEN_SIZE_DEC31);
    const col = Math.floor(Math.random() * GARDEN_SIZE_DEC31);

    if (!board[row][col].mine) {
      board[row][col].mine = true;
      placed++;
    }
  }
}

function calculateAdjacentCounts(board) {
  board.forEach(row => {
    row.forEach(cell => {
      if (cell.mine) return;

      cell.adjacent = getNeighbors(cell.row, cell.col).filter(
        neighbor => board[neighbor.row][neighbor.col].mine
      ).length;
    });
  });
}

function getNeighbors(row, col) {
  const neighbors = [];

  for (let rowOffset = -1; rowOffset <= 1; rowOffset++) {
    for (let colOffset = -1; colOffset <= 1; colOffset++) {
      if (rowOffset === 0 && colOffset === 0) continue;

      const nextRow = row + rowOffset;
      const nextCol = col + colOffset;

      if (
        nextRow >= 0 &&
        nextRow < GARDEN_SIZE_DEC31 &&
        nextCol >= 0 &&
        nextCol < GARDEN_SIZE_DEC31
      ) {
        neighbors.push({ row: nextRow, col: nextCol });
      }
    }
  }

  return neighbors;
}

function isValidGardenGuess(word) {
  return new Set([
    ...GARDEN_WORDS_DEC31,
    "PLANT",
    "GRASS",
    "PETAL",
    "SEEDS",
    "FLORA",
    "BLOOM",
    "LEAFY",
    "GREEN"
  ]).has(word);
}

function getTileStatuses(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Mark exact matches first so repeated letters work correctly.
  [...guess].forEach((letter, index) => {
    if (letter === target[index]) {
      result[index] = "correct";
      remaining[index] = null;
    }
  });

  // Mark letters present in another position.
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

function addButton(container, text, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "action-button dec31-next-button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  container.querySelector(".dec31-card").appendChild(button);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function playSoftClick() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const audio = new AudioContextClass();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(520, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(730, audio.currentTime + 0.07);
    gain.gain.setValueAtTime(0.035, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.1);

    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.11);
    oscillator.onended = () => audio.close();
  } catch {
    // The game works normally if audio is unavailable.
  }
}
