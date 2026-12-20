const SWEET_WORDS_JAN06 = [
  "FIZZY",
  "JELLY",
  "CANDY",
  "SWEET",
  "SODAS",
  "SUGAR"
];

const BAKERY_TILES_JAN06 = [
  { value: 2, name: "Sprinkle", icon: "✨", color: "#f6cfda" },
  { value: 4, name: "Cherry", icon: "🍒", color: "#e9a0aa" },
  { value: 8, name: "Cookie", icon: "🍪", color: "#d9ad79" },
  { value: 16, name: "Brownie", icon: "🍫", color: "#bb8463" },
  { value: 32, name: "Muffin", icon: "🧁", color: "#d7b6cf" },
  { value: 64, name: "Donut", icon: "🍩", color: "#efb394" },
  { value: 128, name: "Cake Slice", icon: "🍰", color: "#f4c8a1" },
  { value: 256, name: "Layer Cake", icon: "🎂", color: "#eeb3c3" },
  { value: 512, name: "Wedding Cake", icon: "🎂", color: "#eadbb6" },
  { value: 1024, name: "Celebration Cake", icon: "🎂", color: "#efcf71" },
  { value: 2048, name: "Giant Celebration Cake", icon: "🎂", color: "#f3b7cb" }
];

const BAKERY_TARGET_JAN06 = 2048;
const BAKERY_SIZE_JAN06 = 4;

export function renderJanuary06(root, onComplete) {
  let wordAnswer = randomItem(SWEET_WORDS_JAN06);
  let guesses = [];
  let board = [];
  let score = 0;
  let gameActive = false;
  let won = false;
  let keyHandler = null;
  let touchStartX = null;
  let touchStartY = null;

  renderWordle();

  function renderWordle() {
    cleanupListeners();

    root.innerHTML = `
      <section class="panel jan06-panel">
        <button class="back-button" id="jan06Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan06-card">
          <p class="jan06-eyebrow">JANUARY 6 · A LITTLE BAKERY MAGIC</p>
          <h2>Fizzy &amp; Sweet Wordle</h2>
          <p>Guess the five-letter sweet word in six tries.</p>

          <form class="jan06-wordle-form" id="jan06WordleForm">
            <label for="jan06Guess"><b>Your five-letter guess</b></label>
            <div class="jan06-input-row">
              <input
                id="jan06Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter sweet word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan06-wordle-board" id="jan06WordleBoard" aria-live="polite"></div>
          <p class="jan06-message" id="jan06WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan06Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan06WordleForm");
    const input = root.querySelector("#jan06Guess");
    const wordleBoard = root.querySelector("#jan06WordleBoard");
    const message = root.querySelector("#jan06WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidSweetGuess(guess)) {
        message.textContent = "Try a sweet word such as FIZZY, CANDY, JELLY, or SUGAR.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(wordleBoard);

      if (guess === wordAnswer) {
        form.hidden = true;
        message.textContent = "Sweet! Let's start merging bakery treats.";
        addButton(root, "Start Sweet Merge", startMergeGame);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The hidden word was ${wordAnswer}. Try again!`;
        addButton(root, "Play Wordle again", resetWordle);
      } else {
        message.textContent =
          "Green is the right spot. Yellow means the letter belongs elsewhere.";
      }
    });
  }

  function drawWordleBoard(wordleBoard) {
    wordleBoard.replaceChildren();

    guesses.forEach(guess => {
      const row = document.createElement("div");
      row.className = "jan06-wordle-row";
      const statuses = getTileStatuses(guess, wordAnswer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan06-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      wordleBoard.appendChild(row);
    });
  }

  function startMergeGame() {
    cleanupListeners();

    score = 0;
    won = false;
    gameActive = true;
    board = Array.from(
      { length: BAKERY_SIZE_JAN06 },
      () => Array(BAKERY_SIZE_JAN06).fill(0)
    );

    addRandomTile();
    addRandomTile();
    renderMergeGame();
    attachGameControls();
  }

  function renderMergeGame() {
    root.innerHTML = `
      <section class="panel jan06-panel">
        <button class="back-button" id="jan06Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan06-card jan06-merge-card">
          <p class="jan06-eyebrow">PART 2 · SWEET MERGE</p>
          <h2>2048 Bakery</h2>
          <p>Slide matching treats together and bake your way to a Giant Celebration Cake!</p>

          <div class="jan06-merge-stats">
            <div class="jan06-score-box">
              <span>Score</span>
              <b id="jan06Score">${score}</b>
            </div>
            <div class="jan06-goal-box">
              <span>Bakery goal</span>
              <b>Giant Cake · 2048</b>
            </div>
            <button class="action-button jan06-new-game" id="jan06NewGame" type="button">
              New Game
            </button>
          </div>

          <div
            class="jan06-merge-board"
            id="jan06MergeBoard"
            role="grid"
            aria-label="Four by four bakery merge board. Use arrow keys or swipe to move tiles."
          ></div>

          <p class="jan06-controls">
            Use arrow keys or swipe the board to move the treats.
          </p>
          <p class="jan06-message jan06-merge-message" id="jan06MergeMessage" aria-live="polite">
            Merge matching bakery treats to make bigger desserts.
          </p>
          <div class="jan06-end-actions" id="jan06EndActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan06Back").addEventListener("click", returnToCalendar);
    root.querySelector("#jan06NewGame").addEventListener("click", startMergeGame);

    const gridElement = root.querySelector("#jan06MergeBoard");

    for (let row = 0; row < BAKERY_SIZE_JAN06; row++) {
      for (let col = 0; col < BAKERY_SIZE_JAN06; col++) {
        const cell = document.createElement("div");
        cell.className = "jan06-merge-cell";
        cell.setAttribute("role", "gridcell");
        gridElement.appendChild(cell);
      }
    }

    drawMergeBoard();
  }

  function drawMergeBoard() {
    const gridElement = root.querySelector("#jan06MergeBoard");
    if (!gridElement) return;

    const cells = [...gridElement.children];

    board.forEach((row, rowIndex) => {
      row.forEach((value, colIndex) => {
        const cell = cells[rowIndex * BAKERY_SIZE_JAN06 + colIndex];
        const item = getBakeryItem(value);

        cell.replaceChildren();
        cell.className = "jan06-merge-cell";

        if (!value) return;

        cell.classList.add("has-tile");
        cell.classList.add(`tile-value-${value}`);
        cell.style.setProperty("--tile-color", item.color);
        cell.setAttribute("aria-label", `${item.name}, ${value}`);

        const tile = document.createElement("div");
        tile.className = "jan06-bakery-tile";
        tile.innerHTML = `
          <span class="jan06-tile-icon" aria-hidden="true">${item.icon}</span>
          <span class="jan06-tile-name">${item.name}</span>
          <span class="jan06-tile-value">${value}</span>
        `;

        cell.appendChild(tile);
      });
    });

    const scoreElement = root.querySelector("#jan06Score");
    if (scoreElement) scoreElement.textContent = score;
  }

  function attachGameControls() {
    keyHandler = event => {
      const direction = {
        ArrowLeft: "left",
        ArrowRight: "right",
        ArrowUp: "up",
        ArrowDown: "down"
      }[event.key];

      if (!direction || !gameActive) return;

      event.preventDefault();
      move(direction);
    };

    window.addEventListener("keydown", keyHandler);

    const gridElement = root.querySelector("#jan06MergeBoard");

    gridElement.addEventListener("touchstart", event => {
      const touch = event.changedTouches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    }, { passive: true });

    gridElement.addEventListener("touchend", event => {
      if (touchStartX === null || touchStartY === null || !gameActive) return;

      const touch = event.changedTouches[0];
      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;

      touchStartX = null;
      touchStartY = null;

      if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 24) return;

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        move(deltaX > 0 ? "right" : "left");
      } else {
        move(deltaY > 0 ? "down" : "up");
      }
    }, { passive: true });
  }

  function move(direction) {
    if (!gameActive) return;

    const before = board.map(row => [...row]);
    let mergedThisMove = false;
    const nextBoard = Array.from(
      { length: BAKERY_SIZE_JAN06 },
      () => Array(BAKERY_SIZE_JAN06).fill(0)
    );

    for (let line = 0; line < BAKERY_SIZE_JAN06; line++) {
      const coordinates = getLineCoordinates(direction, line);
      const values = coordinates.map(([row, col]) => board[row][col]);
      const compacted = values.filter(value => value !== 0);
      const merged = [];

      for (let index = 0; index < compacted.length; index++) {
        if (
          compacted[index] === compacted[index + 1] &&
          compacted[index] < BAKERY_TARGET_JAN06
        ) {
          const upgraded = compacted[index] * 2;
          merged.push(upgraded);
          score += upgraded;
          index++;
          mergedThisMove = true;
        } else {
          merged.push(compacted[index]);
        }
      }

      while (merged.length < BAKERY_SIZE_JAN06) {
        merged.push(0);
      }

      coordinates.forEach(([row, col], index) => {
        nextBoard[row][col] = merged[index];
      });
    }

    const changed = nextBoard.some((row, rowIndex) =>
      row.some((value, colIndex) => value !== before[rowIndex][colIndex])
    );

    if (!changed) return;

    board = nextBoard;
    addRandomTile();
    drawMergeBoard();

    if (mergedThisMove) {
      playMergeSound();
      const message = root.querySelector("#jan06MergeMessage");
      if (message) message.textContent = "Pop! Those treats make a delicious pair.";
    }

    if (board.some(row => row.includes(BAKERY_TARGET_JAN06))) {
      finishGame(true);
      return;
    }

    if (!hasAvailableMoves()) {
      finishGame(false);
    }
  }

  function getLineCoordinates(direction, line) {
    const coordinates = [];

    for (let step = 0; step < BAKERY_SIZE_JAN06; step++) {
      if (direction === "left") coordinates.push([line, step]);
      if (direction === "right") coordinates.push([line, BAKERY_SIZE_JAN06 - 1 - step]);
      if (direction === "up") coordinates.push([step, line]);
      if (direction === "down") coordinates.push([BAKERY_SIZE_JAN06 - 1 - step, line]);
    }

    return coordinates;
  }

  function addRandomTile() {
    const emptyCells = [];

    board.forEach((row, rowIndex) => {
      row.forEach((value, colIndex) => {
        if (value === 0) emptyCells.push([rowIndex, colIndex]);
      });
    });

    if (emptyCells.length === 0) return;

    const [row, col] = randomItem(emptyCells);
    board[row][col] = Math.random() < 0.9 ? 2 : 4;
  }

  function hasAvailableMoves() {
    for (let row = 0; row < BAKERY_SIZE_JAN06; row++) {
      for (let col = 0; col < BAKERY_SIZE_JAN06; col++) {
        if (board[row][col] === 0) return true;

        const value = board[row][col];

        if (col + 1 < BAKERY_SIZE_JAN06 && board[row][col + 1] === value) return true;
        if (row + 1 < BAKERY_SIZE_JAN06 && board[row + 1][col] === value) return true;
      }
    }

    return false;
  }

  function finishGame(didWin) {
    if (!gameActive) return;

    gameActive = false;
    won = didWin;

    if (keyHandler !== null) {
      window.removeEventListener("keydown", keyHandler);
      keyHandler = null;
    }

    const message = root.querySelector("#jan06MergeMessage");
    const actions = root.querySelector("#jan06EndActions");
    const boardElement = root.querySelector("#jan06MergeBoard");

    if (message) {
      message.textContent = didWin
        ? "You baked the Giant Celebration Cake! What a sweet way to win!"
        : "Game over—the bakery grid is full with no more merges.";
    }

    if (boardElement) {
      boardElement.classList.toggle("jan06-board-won", didWin);
      boardElement.classList.toggle("jan06-board-lost", !didWin);
    }

    if (!actions) return;

    const celebration = document.createElement("div");
    celebration.className = "jan06-celebration";
    celebration.setAttribute("aria-hidden", "true");
    celebration.textContent = didWin ? "🎉 ✨ 🎂 ✨ 🎉" : "";

    const newGameButton = document.createElement("button");
    newGameButton.type = "button";
    newGameButton.className = "action-button";
    newGameButton.textContent = "New Game";
    newGameButton.addEventListener("click", startMergeGame);

    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.className = "action-button jan06-save-button";
    saveButton.textContent = "Save Memory";
    saveButton.addEventListener("click", () => {
      onComplete({ result: won ? "win" : "loss", score });
    });

    actions.replaceChildren(celebration, newGameButton, saveButton);
  }

  function resetWordle() {
    guesses = [];
    wordAnswer = randomItem(SWEET_WORDS_JAN06);
    renderWordle();
  }

  function cleanupListeners() {
    gameActive = false;

    if (keyHandler !== null) {
      window.removeEventListener("keydown", keyHandler);
      keyHandler = null;
    }
  }

  function returnToCalendar() {
    cleanupListeners();
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function getBakeryItem(value) {
  return BAKERY_TILES_JAN06.find(item => item.value === value) ?? BAKERY_TILES_JAN06[0];
}

function isValidSweetGuess(word) {
  return new Set([
    ...SWEET_WORDS_JAN06,
    "HONEY",
    "CREAM",
    "CAKES",
    "TARTS",
    "FLOUR",
    "FRUIT",
    "CUPPY",
    "BAKES",
    "FROST"
  ]).has(word);
}

function getTileStatuses(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Mark exact matches first so repeated letters are scored correctly.
  [...guess].forEach((letter, index) => {
    if (letter === target[index]) {
      result[index] = "correct";
      remaining[index] = null;
    }
  });

  // Mark letters that occur elsewhere in the answer.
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
  button.className = "action-button jan06-next-button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  container.querySelector(".jan06-card").appendChild(button);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function playMergeSound() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const audio = new AudioContextClass();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(500, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(820, audio.currentTime + 0.12);
    gain.gain.setValueAtTime(0.04, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.17);

    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.18);
    oscillator.onended = () => audio.close();
  } catch {
    // The merge animation still works if audio is unavailable.
  }
}
