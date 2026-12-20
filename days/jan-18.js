const BLOCK_WORDS_JAN18 = ["BLOCK", "PIECE", "CLEAR", "GRIDY", "SHAPE"];

const SHAPES_JAN18 = [
  { name: "Square", cells: [[0, 0], [0, 1], [1, 0], [1, 1]] },
  { name: "Line", cells: [[0, 0], [0, 1], [0, 2], [0, 3]] },
  { name: "L", cells: [[0, 0], [1, 0], [2, 0], [2, 1]] },
  { name: "T", cells: [[0, 0], [0, 1], [0, 2], [1, 1]] },
  { name: "Zigzag", cells: [[0, 0], [0, 1], [1, 1], [1, 2]] },
  { name: "Corner", cells: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]] },
  { name: "Small L", cells: [[0, 0], [1, 0], [1, 1]] },
  { name: "Mini line", cells: [[0, 0], [0, 1], [0, 2]] }
];

const QUILT_COLORS_JAN18 = ["pink", "mint", "lavender", "peach"];

export function renderJanuary18(root, onComplete) {
  let answer = randomItemJan18(BLOCK_WORDS_JAN18);
  let guesses = [];

  let grid = [];
  let tray = [];
  let selectedShapeIndex = null;
  let score = 0;
  let gameOver = false;
  let gameResult = null;

  renderWordle();

  function renderWordle() {
    root.innerHTML = `
      <section class="panel jan18-panel">
        <button class="back-button" id="jan18Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan18-card">
          <p class="jan18-eyebrow">JANUARY 18 · A LITTLE QUILT-BLOCK PUZZLE</p>
          <h2>Cozy Blocks: Block Blast</h2>
          <p>Guess the five-letter grid word in six tries to open the quilt table.</p>

          <form id="jan18WordleForm" class="jan18-wordle-form">
            <label for="jan18Guess"><b>Your five-letter guess</b></label>
            <div class="jan18-input-row">
              <input
                id="jan18Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter grid or shape word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan18-wordle-board" id="jan18WordleBoard" aria-live="polite"></div>
          <p class="jan18-message" id="jan18WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan18Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan18WordleForm");
    const input = root.querySelector("#jan18Guess");
    const boardElement = root.querySelector("#jan18WordleBoard");
    const message = root.querySelector("#jan18WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!BLOCK_WORDS_JAN18.includes(guess)) {
        message.textContent = "Try BLOCK, PIECE, CLEAR, GRIDY, or SHAPE.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordleBoard(boardElement);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Nice! Your quilt-block board is ready.";
        addWordleButton("Start Block Blast", startGame);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The hidden word was ${answer}. Try again to unlock the board.`;
        addWordleButton("Play Wordle Again", resetWordle);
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
      row.className = "jan18-wordle-row";
      const statuses = getTileStatusesJan18(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan18-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      boardElement.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemJan18(BLOCK_WORDS_JAN18);
    guesses = [];
    renderWordle();
  }

  function startGame() {
    grid = Array.from({ length: 8 }, () => Array(8).fill(null));
    tray = [];
    selectedShapeIndex = null;
    score = 0;
    gameOver = false;
    gameResult = null;

    dealShapes();
    renderGame();
  }

  function renderGame() {
    root.innerHTML = `
      <section class="panel jan18-panel">
        <button class="back-button" id="jan18Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan18-card jan18-game-card">
          <p class="jan18-eyebrow">PART 2 · BUILD A COZY QUILT</p>
          <h2>Block Blast</h2>
          <p>Choose a piece, then tap the grid cell where its top-left corner should go.</p>

          <div class="jan18-score-row">
            <span>Score</span>
            <strong id="jan18Score">0</strong>
            <span class="jan18-goal">Goal: 1,500</span>
          </div>

          <div class="jan18-board-wrap">
            <div class="jan18-grid" id="jan18Grid"
                 role="grid" aria-label="Eight by eight block puzzle"></div>
          </div>

          <p class="jan18-message" id="jan18GameMessage" aria-live="polite">
            Select a shape from the tray to begin.
          </p>

          <div class="jan18-tray" id="jan18Tray" aria-label="Available shapes"></div>

          <div class="jan18-result-actions" id="jan18ResultActions">
            <button class="action-button jan18-new-game" id="jan18NewGame" type="button">
              New Game
            </button>
          </div>
        </div>
      </section>
    `;

    root.querySelector("#jan18Back").addEventListener("click", returnToCalendar);
    root.querySelector("#jan18NewGame").addEventListener("click", startGame);

    drawGrid();
    drawTray();
  }

  function drawGrid() {
    const gridElement = root.querySelector("#jan18Grid");
    if (!gridElement) return;

    gridElement.replaceChildren();

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "jan18-cell";
        cell.dataset.row = row;
        cell.dataset.col = col;
        cell.setAttribute("role", "gridcell");
        cell.setAttribute("aria-label", `Row ${row + 1}, column ${col + 1}`);

        if (grid[row][col]) {
          cell.classList.add(`jan18-block-${grid[row][col]}`);
          cell.setAttribute("aria-label", `Filled block, row ${row + 1}, column ${col + 1}`);
        }

        cell.addEventListener("click", () => placeSelectedShape(row, col));
        gridElement.appendChild(cell);
      }
    }
  }

  function drawTray() {
    const trayElement = root.querySelector("#jan18Tray");
    if (!trayElement) return;

    trayElement.replaceChildren();

    tray.forEach((shape, index) => {
      if (!shape) {
        const empty = document.createElement("div");
        empty.className = "jan18-tray-slot jan18-tray-empty";
        empty.setAttribute("aria-hidden", "true");
        trayElement.appendChild(empty);
        return;
      }

      const button = document.createElement("button");
      button.type = "button";
      button.className = "jan18-shape-button";
      button.classList.toggle("jan18-shape-selected", selectedShapeIndex === index);
      button.disabled = gameOver;
      button.setAttribute("aria-pressed", String(selectedShapeIndex === index));
      button.setAttribute("aria-label", `Select ${shape.name} piece`);

      const shapeGrid = document.createElement("span");
      shapeGrid.className = "jan18-shape-preview";
      const dimensions = shapeDimensions(shape.cells);
      shapeGrid.style.gridTemplateColumns = `repeat(${dimensions.cols}, 14px)`;
      shapeGrid.style.gridTemplateRows = `repeat(${dimensions.rows}, 14px)`;

      shape.cells.forEach(([row, col]) => {
        const block = document.createElement("span");
        block.className = `jan18-preview-block jan18-block-${shape.color}`;
        block.style.gridRow = String(row + 1);
        block.style.gridColumn = String(col + 1);
        shapeGrid.appendChild(block);
      });

      button.appendChild(shapeGrid);
      button.addEventListener("click", () => selectShape(index));
      trayElement.appendChild(button);
    });
  }

  function selectShape(index) {
    if (gameOver || !tray[index]) return;

    selectedShapeIndex = selectedShapeIndex === index ? null : index;
    drawTray();

    root.querySelector("#jan18GameMessage").textContent =
      selectedShapeIndex === null
        ? "Selection cleared."
        : `${tray[index].name} selected. Tap a grid position to place it.`;
  }

  function placeSelectedShape(row, col) {
    if (gameOver) return;

    if (selectedShapeIndex === null || !tray[selectedShapeIndex]) {
      root.querySelector("#jan18GameMessage").textContent =
        "Choose a shape from the tray first.";
      return;
    }

    const shape = tray[selectedShapeIndex];

    if (!canPlace(shape, row, col)) {
      const cell = root.querySelector(
        `.jan18-cell[data-row="${row}"][data-col="${col}"]`
      );
      cell?.classList.remove("jan18-invalid-placement");
      void cell?.offsetWidth;
      cell?.classList.add("jan18-invalid-placement");
      root.querySelector("#jan18GameMessage").textContent =
        "That piece won't fit there. Try another spot.";
      return;
    }

    shape.cells.forEach(([shapeRow, shapeCol]) => {
      grid[row + shapeRow][col + shapeCol] = shape.color;
    });

    tray[selectedShapeIndex] = null;
    selectedShapeIndex = null;

    const clearedLines = clearFullLines();
    const pointsForPlacement = shape.cells.length * 10;
    const lineBonus = clearedLines.length * 100 + Math.max(0, clearedLines.length - 1) * 100;
    score += pointsForPlacement + lineBonus;

    playBlockPopJan18();

    if (clearedLines.length) {
      root.querySelector("#jan18GameMessage").textContent =
        `Nice! ${clearedLines.length} line${clearedLines.length === 1 ? "" : "s"} cleared.`;
      flashClearedLines(clearedLines);
      playLineChimeJan18();
    } else {
      root.querySelector("#jan18GameMessage").textContent =
        `Piece placed. +${pointsForPlacement} points.`;
    }

    if (score >= 1500) {
      score = Math.max(score, 1500);
      drawGrid();
      drawTray();
      updateScore();
      finishGame("win");
      return;
    }

    if (tray.every(piece => piece === null)) {
      dealShapes();
    }

    drawGrid();
    drawTray();
    updateScore();

    if (!hasAnyPossibleMove()) {
      finishGame("loss");
    }
  }

  function canPlace(shape, row, col) {
    return shape.cells.every(([shapeRow, shapeCol]) => {
      const targetRow = row + shapeRow;
      const targetCol = col + shapeCol;

      return (
        targetRow >= 0 &&
        targetRow < 8 &&
        targetCol >= 0 &&
        targetCol < 8 &&
        grid[targetRow][targetCol] === null
      );
    });
  }

  function clearFullLines() {
    const fullRows = [];
    const fullCols = [];

    for (let row = 0; row < 8; row++) {
      if (grid[row].every(Boolean)) fullRows.push(row);
    }

    for (let col = 0; col < 8; col++) {
      if (grid.every(row => Boolean(row[col]))) fullCols.push(col);
    }

    fullRows.forEach(row => {
      for (let col = 0; col < 8; col++) grid[row][col] = null;
    });

    fullCols.forEach(col => {
      for (let row = 0; row < 8; row++) grid[row][col] = null;
    });

    return [
      ...fullRows.map(row => ({ type: "row", index: row })),
      ...fullCols.map(col => ({ type: "col", index: col }))
    ];
  }

  function flashClearedLines(lines) {
    const gridElement = root.querySelector("#jan18Grid");
    if (!gridElement) return;

    lines.forEach(line => {
      for (let index = 0; index < 8; index++) {
        const row = line.type === "row" ? line.index : index;
        const col = line.type === "col" ? line.index : index;
        const cell = gridElement.querySelector(
          `.jan18-cell[data-row="${row}"][data-col="${col}"]`
        );

        if (cell) {
          cell.classList.add("jan18-line-clear");
          window.setTimeout(() => cell.classList.remove("jan18-line-clear"), 550);
        }
      }
    });
  }

  function dealShapes() {
    tray = Array.from({ length: 3 }, () => {
      const shape = randomItemJan18(SHAPES_JAN18);
      return {
        name: shape.name,
        cells: shape.cells.map(cell => [...cell]),
        color: randomItemJan18(QUILT_COLORS_JAN18)
      };
    });

    selectedShapeIndex = null;
  }

  function hasAnyPossibleMove() {
    const remainingShapes = tray.filter(Boolean);

    return remainingShapes.some(shape => {
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          if (canPlace(shape, row, col)) return true;
        }
      }
      return false;
    });
  }

  function updateScore() {
    const scoreElement = root.querySelector("#jan18Score");
    if (scoreElement) scoreElement.textContent = score;
  }

  function finishGame(result) {
    if (gameOver) return;

    gameOver = true;
    gameResult = result;
    selectedShapeIndex = null;

    const gameCard = root.querySelector(".jan18-game-card");
    const message = root.querySelector("#jan18GameMessage");
    const actions = root.querySelector("#jan18ResultActions");

    gameCard?.classList.toggle("jan18-game-won", result === "win");
    gameCard?.classList.toggle("jan18-game-lost", result === "loss");

    message.textContent = result === "win"
      ? "1,500 points! You made a perfect fit."
      : "No remaining piece fits. The quilt is full—try another round.";

    actions.innerHTML = `
      <button class="action-button jan18-new-game" id="jan18NewGame" type="button">
        New Game
      </button>
      <button class="action-button jan18-save-button" id="jan18Save" type="button">
        Save Memory
      </button>
    `;

    actions.querySelector("#jan18NewGame").addEventListener("click", startGame);
    actions.querySelector("#jan18Save").addEventListener("click", () => {
      onComplete({ result: gameResult });
    });

    drawTray();
  }

  function shapeDimensions(cells) {
    return {
      rows: Math.max(...cells.map(([row]) => row)) + 1,
      cols: Math.max(...cells.map(([, col]) => col)) + 1
    };
  }

  function addWordleButton(text, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button jan18-next-button";
    button.textContent = text;
    button.addEventListener("click", callback);
    root.querySelector(".jan18-card").appendChild(button);
  }

  function returnToCalendar() {
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function getTileStatusesJan18(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Mark exact matches first so repeated letters score correctly.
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

function shapeDimensions(cells) {
  return {
    rows: Math.max(...cells.map(([row]) => row)) + 1,
    cols: Math.max(...cells.map(([, col]) => col)) + 1
  };
}

function randomItemJan18(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function playBlockPopJan18() {
  playToneJan18(520, 0.08);
  window.setTimeout(() => playToneJan18(760, 0.08), 45);
}

function playLineChimeJan18() {
  playToneJan18(660, 0.12);
  window.setTimeout(() => playToneJan18(880, 0.15), 100);
}

function playToneJan18(frequency, duration) {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    gain.gain.setValueAtTime(0.045, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      context.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
    oscillator.onended = () => context.close();
  } catch {
    // Sound is optional; the game remains playable without audio.
  }
}
