const JAPANESE_FOOD_WORDS_JAN02 = [
  "SUSHI",
  "MOCHI",
  "NORIS",
  "RAMEN",
  "TEMPY",
  "UDONS"
];

const BENTO_SIZE_JAN02 = 4;
const BENTO_DURATION_SECONDS = 45;

export function renderJanuary02(root, onComplete) {
  let answer = randomItem(JAPANESE_FOOD_WORDS_JAN02);
  let guesses = [];
  let timerId = null;
  let gameActive = false;
  let selectedPieceId = null;
  let rotatedPieceIds = new Set();
  let pieces = [];
  let board = [];

  renderWordle();

  function renderWordle() {
    stopTimer();

    root.innerHTML = `
      <section class="panel jan02-panel">
        <button class="back-button" id="jan02Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan02-card">
          <p class="jan02-eyebrow">JANUARY 2 · A LITTLE BENTO MAGIC</p>
          <h2>Japanese Food Wordle</h2>
          <p>Guess the five-letter food word in six tries.</p>

          <form class="jan02-wordle-form" id="jan02WordleForm">
            <label for="jan02Guess"><b>Your five-letter guess</b></label>
            <div class="jan02-input-row">
              <input
                id="jan02Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter Japanese food word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan02-wordle-board" id="jan02WordleBoard" aria-live="polite"></div>
          <p class="jan02-message" id="jan02WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan02Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan02WordleForm");
    const input = root.querySelector("#jan02Guess");
    const wordleBoard = root.querySelector("#jan02WordleBoard");
    const message = root.querySelector("#jan02WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidFoodGuess(guess)) {
        message.textContent = "Try a food or kitchen word, such as SUSHI, MOCHI, or RAMEN.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(wordleBoard);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Correct! Let's pack a perfect bento.";
        addButton(root, "Start Bento Packer", startPacker);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The hidden word was ${answer}. Try again!`;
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
      row.className = "jan02-wordle-row";
      const statuses = getTileStatuses(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan02-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      wordleBoard.appendChild(row);
    });
  }

  function startPacker() {
    stopTimer();

    gameActive = true;
    selectedPieceId = null;
    rotatedPieceIds = new Set();
    pieces = createBentoPieces();
    board = Array.from(
      { length: BENTO_SIZE_JAN02 },
      () => Array(BENTO_SIZE_JAN02).fill(null)
    );

    renderPacker();
    startTimer();
  }

  function renderPacker() {
    root.innerHTML = `
      <section class="panel jan02-panel">
        <button class="back-button" id="jan02Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan02-card jan02-packer-card">
          <p class="jan02-eyebrow">PART 2 · BENTO PACKER</p>
          <h2>Pack a Little Lunch</h2>
          <p>Select a food item, then tap an empty bento square. Rotate multisquare pieces if needed.</p>

          <div class="jan02-game-stats">
            <p>Time: <b id="jan02Timer">${BENTO_DURATION_SECONDS}</b>s</p>
            <p>Space Left: <b id="jan02SpaceLeft">${BENTO_SIZE_JAN02 * BENTO_SIZE_JAN02}</b></p>
          </div>

          <div class="jan02-packer-layout">
            <div class="jan02-bento-wrap">
              <div
                class="jan02-bento-grid"
                id="jan02BentoGrid"
                role="grid"
                aria-label="Four by four bento box"
              ></div>
            </div>

            <div class="jan02-tray">
              <h3>Food tray</h3>
              <p class="jan02-tray-hint">Select an item, then choose where it goes.</p>
              <div class="jan02-piece-tray" id="jan02PieceTray"></div>

              <div class="jan02-packer-controls">
                <button class="action-button jan02-rotate-button" id="jan02Rotate" type="button">
                  Rotate piece
                </button>
                <button class="action-button jan02-clear-button" id="jan02ClearSelection" type="button">
                  Clear selection
                </button>
              </div>
            </div>
          </div>

          <p class="jan02-message" id="jan02GameMessage" aria-live="polite">
            Choose a food item from the tray to begin.
          </p>

          <div class="jan02-end-actions" id="jan02EndActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan02Back").addEventListener("click", returnToCalendar);

    const gridElement = root.querySelector("#jan02BentoGrid");
    const trayElement = root.querySelector("#jan02PieceTray");
    const message = root.querySelector("#jan02GameMessage");
    const timerDisplay = root.querySelector("#jan02Timer");
    const spaceDisplay = root.querySelector("#jan02SpaceLeft");

    root.querySelector("#jan02Rotate").addEventListener("click", rotateSelectedPiece);

    root.querySelector("#jan02ClearSelection").addEventListener("click", () => {
      selectedPieceId = null;
      drawTray();
      message.textContent = "Selection cleared.";
    });

    for (let row = 0; row < BENTO_SIZE_JAN02; row++) {
      for (let col = 0; col < BENTO_SIZE_JAN02; col++) {
        const slot = document.createElement("button");
        slot.type = "button";
        slot.className = "jan02-bento-slot";
        slot.dataset.row = row;
        slot.dataset.col = col;
        slot.setAttribute(
          "aria-label",
          `Empty bento slot, row ${row + 1}, column ${col + 1}`
        );

        slot.addEventListener("click", () => placeSelectedPiece(row, col));
        gridElement.appendChild(slot);
      }
    }

    drawBoard();
    drawTray();

    function startTimer() {
      let secondsLeft = BENTO_DURATION_SECONDS;

      timerDisplay.textContent = secondsLeft;

      timerId = window.setInterval(() => {
        if (!gameActive) return;

        secondsLeft--;
        timerDisplay.textContent = secondsLeft;

        if (secondsLeft <= 0) {
          finishGame(false);
        }
      }, 1000);
    }

    function getSlot(row, col) {
      return gridElement.children[row * BENTO_SIZE_JAN02 + col];
    }

    function drawBoard() {
      for (let row = 0; row < BENTO_SIZE_JAN02; row++) {
        for (let col = 0; col < BENTO_SIZE_JAN02; col++) {
          const slot = getSlot(row, col);
          const piece = board[row][col];

          slot.replaceChildren();
          slot.classList.remove(
            "filled",
            "piece-anchor",
            "food-sushi",
            "food-egg",
            "food-salmon",
            "food-onigiri"
          );

          if (!piece) {
            slot.setAttribute(
              "aria-label",
              `Empty bento slot, row ${row + 1}, column ${col + 1}`
            );
            continue;
          }

          slot.classList.add("filled", `food-${piece.type}`);

          const isAnchor =
            piece.anchor &&
            piece.anchor.row === row &&
            piece.anchor.col === col;

          if (isAnchor) {
            slot.classList.add("piece-anchor");
            slot.innerHTML = `
              <span class="jan02-placed-art" aria-hidden="true">
                ${foodArtwork(piece.type)}
              </span>
              <span class="jan02-placed-name">${piece.name}</span>
            `;
          } else {
            slot.innerHTML = `
              <span class="jan02-piece-continuation" aria-hidden="true"></span>
            `;
          }

          slot.setAttribute(
            "aria-label",
            `${piece.name}, packed slot, row ${row + 1}, column ${col + 1}`
          );
        }
      }
    }

    function drawTray() {
      trayElement.replaceChildren();

      pieces.forEach(piece => {
        if (piece.placed) return;

        const button = document.createElement("button");
        button.type = "button";
        button.className = `jan02-food-piece jan02-food-${piece.type}`;

        if (piece.id === selectedPieceId) {
          button.classList.add("selected");
        }

        const shape = getPieceShape(piece);
        const rows = shape.map(([row]) => row);
        const cols = shape.map(([, col]) => col);
        const shapeHeight = Math.max(...rows) + 1;
        const shapeWidth = Math.max(...cols) + 1;

        button.innerHTML = `
          <span
            class="jan02-piece-preview"
            style="--piece-width:${shapeWidth}; --piece-height:${shapeHeight}"
            aria-hidden="true"
          >
            ${shape.map(([row, col]) => `
              <span
                class="jan02-preview-cell"
                style="--row:${row}; --col:${col}"
              >
                ${foodArtwork(piece.type)}
              </span>
            `).join("")}
          </span>
          <span class="jan02-piece-name">${piece.name}</span>
          <span class="jan02-piece-size">${shape.length} ${shape.length === 1 ? "slot" : "slots"}</span>
        `;

        button.setAttribute("aria-label", `${piece.name}, ${shape.length} slots. Select to place.`);

        button.addEventListener("click", () => {
          if (!gameActive) return;

          selectedPieceId = selectedPieceId === piece.id ? null : piece.id;
          message.textContent = selectedPieceId
            ? `${piece.name} selected. Choose an empty spot in the bento.`
            : "Choose a food item from the tray.";

          drawTray();
        });

        trayElement.appendChild(button);
      });
    }

    function placeSelectedPiece(row, col) {
      if (!gameActive) return;

      if (!selectedPieceId) {
        message.textContent = "Choose a food item from the tray first.";
        return;
      }

      const piece = pieces.find(item => item.id === selectedPieceId);
      if (!piece) return;

      const shape = getPieceShape(piece);
      const fits = shape.every(([rowOffset, colOffset]) => {
        const targetRow = row + rowOffset;
        const targetCol = col + colOffset;

        return (
          targetRow >= 0 &&
          targetRow < BENTO_SIZE_JAN02 &&
          targetCol >= 0 &&
          targetCol < BENTO_SIZE_JAN02 &&
          board[targetRow][targetCol] === null
        );
      });

      if (!fits) {
        const slot = getSlot(row, col);
        slot.classList.remove("invalid");
        void slot.offsetWidth;
        slot.classList.add("invalid");
        message.textContent = "That piece doesn't fit there. Try another spot or rotate it.";
        window.setTimeout(() => slot.classList.remove("invalid"), 450);
        return;
      }

      shape.forEach(([rowOffset, colOffset]) => {
        const targetRow = row + rowOffset;
        const targetCol = col + colOffset;
        board[targetRow][targetCol] = piece;
      });

      piece.placed = true;
      piece.anchor = { row, col };
      selectedPieceId = null;

      const occupied = board.flat().filter(Boolean).length;
      spaceDisplay.textContent = BENTO_SIZE_JAN02 * BENTO_SIZE_JAN02 - occupied;
      message.textContent = `${piece.name} packed neatly!`;
      playPackClick();

      drawBoard();
      drawTray();

      if (occupied === BENTO_SIZE_JAN02 * BENTO_SIZE_JAN02) {
        finishGame(true);
      }
    }

    function rotateSelectedPiece() {
      if (!selectedPieceId) {
        message.textContent = "Select a multisquare food item to rotate it.";
        return;
      }

      const piece = pieces.find(item => item.id === selectedPieceId);

      if (!piece || piece.shape.length === 1) {
        message.textContent = "This piece doesn't need rotating.";
        return;
      }

      if (rotatedPieceIds.has(piece.id)) {
        rotatedPieceIds.delete(piece.id);
      } else {
        rotatedPieceIds.add(piece.id);
      }

      drawTray();
      message.textContent = `${piece.name} rotated. Choose a spot in the bento.`;
    }
  }

  function getPieceShape(piece) {
    if (!rotatedPieceIds.has(piece.id)) return piece.shape;

    const rotated = piece.shape.map(([row, col]) => [col, -row]);
    const minRow = Math.min(...rotated.map(([row]) => row));
    const minCol = Math.min(...rotated.map(([, col]) => col));

    return rotated.map(([row, col]) => [row - minRow, col - minCol]);
  }

  function finishGame(won) {
    if (!gameActive) return;

    gameActive = false;
    stopTimer();

    const message = root.querySelector("#jan02GameMessage");
    const actions = root.querySelector("#jan02EndActions");
    const card = root.querySelector(".jan02-packer-card");

    if (message) {
      message.textContent = won
        ? "A perfectly packed bento—what a lovely lunch!"
        : "Time's up! There are still a few spots to fill.";
    }

    if (card) {
      card.classList.toggle("jan02-bento-complete", won);
    }

    if (!actions) return;

    const blossoms = document.createElement("div");
    blossoms.className = "jan02-blossoms";
    blossoms.setAttribute("aria-hidden", "true");
    blossoms.textContent = won ? "✿ ✧ ✿ ✧ ✿" : "";

    const packAgain = document.createElement("button");
    packAgain.type = "button";
    packAgain.className = "action-button";
    packAgain.textContent = "Pack Again";
    packAgain.addEventListener("click", startPacker);

    const save = document.createElement("button");
    save.type = "button";
    save.className = "action-button jan02-save-button";
    save.textContent = "Save Memory";
    save.addEventListener("click", () => {
      onComplete({ result: won ? "win" : "loss" });
    });

    actions.replaceChildren(blossoms, packAgain, save);
  }

  function resetWordle() {
    guesses = [];
    answer = randomItem(JAPANESE_FOOD_WORDS_JAN02);
    renderWordle();
  }

  function stopTimer() {
    gameActive = false;

    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function returnToCalendar() {
    stopTimer();
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function createBentoPieces() {
  return [
    { id: "sushi-1", name: "Sushi", type: "sushi", shape: [[0, 0]] },
    { id: "sushi-2", name: "Sushi", type: "sushi", shape: [[0, 0]] },
    { id: "sushi-3", name: "Sushi", type: "sushi", shape: [[0, 0]] },
    { id: "sushi-4", name: "Sushi", type: "sushi", shape: [[0, 0]] },

    { id: "egg-1", name: "Tamagoyaki", type: "egg", shape: [[0, 0], [0, 1]] },
    { id: "egg-2", name: "Tamagoyaki", type: "egg", shape: [[0, 0], [0, 1]] },

    { id: "salmon-1", name: "Salmon", type: "salmon", shape: [[0, 0], [1, 0]] },
    { id: "salmon-2", name: "Salmon", type: "salmon", shape: [[0, 0], [1, 0]] },

    { id: "onigiri-1", name: "Onigiri", type: "onigiri", shape: [[0, 0], [1, 0], [0, 1]] },
    { id: "onigiri-2", name: "Onigiri", type: "onigiri", shape: [[0, 0], [1, 0], [0, 1]] }
  ];
}

function isValidFoodGuess(word) {
  return new Set([
    ...JAPANESE_FOOD_WORDS_JAN02,
    "MISOY",
    "BROTH",
    "SALAD",
    "SWEET",
    "SUGAR",
    "OLIVE",
    "APPLE",
    "FRIED",
    "PLATE",
    "KNIFE",
    "SPOON"
  ]).has(word);
}

function getTileStatuses(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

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

function addButton(container, text, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "action-button jan02-next-button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  container.querySelector(".jan02-card").appendChild(button);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function foodArtwork(type) {
  const art = {
    sushi: `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <rect x="8" y="13" width="48" height="38" rx="10" fill="#fff6df" stroke="#ac8a65" stroke-width="3"/>
        <rect x="17" y="19" width="30" height="26" rx="7" fill="#f08e9e"/>
        <path d="M22 22c7 5 13 14 18 22" fill="none" stroke="#ffd1cf" stroke-width="4" stroke-linecap="round"/>
        <rect x="8" y="13" width="9" height="38" rx="4" fill="#324a3c"/>
      </svg>
    `,
    egg: `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <rect x="8" y="17" width="48" height="30" rx="11" fill="#efbd54" stroke="#c18b35" stroke-width="3"/>
        <path d="M14 24c10-5 19 5 28 0 5-3 8-2 10 0M14 35c10-5 19 5 28 0 5-3 8-2 10 0" fill="none" stroke="#fff1b5" stroke-width="4" stroke-linecap="round"/>
      </svg>
    `,
    salmon: `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M9 18Q32 8 55 18v28Q32 56 9 46Z" fill="#ed8b7a" stroke="#bb6158" stroke-width="3"/>
        <path d="M16 20c7 7 7 17 0 24m12-27c7 9 7 19 0 29m12-29c7 9 7 19 0 29" fill="none" stroke="#ffe0cc" stroke-width="4" stroke-linecap="round"/>
      </svg>
    `,
    onigiri: `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M12 47 25 18q7-13 14 0l13 29q3 7-6 7H18q-9 0-6-7Z" fill="#fffaf0" stroke="#b6a78d" stroke-width="3"/>
        <path d="M24 43h17v12H24z" fill="#355143"/>
        <circle cx="31" cy="34" r="3" fill="#e8d8bb"/>
      </svg>
    `
  };

  return art[type] ?? "";
}

function playPackClick() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const audio = new AudioContextClass();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(660, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(880, audio.currentTime + 0.06);
    gain.gain.setValueAtTime(0.035, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.1);

    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.11);
    oscillator.onended = () => audio.close();
  } catch {
    // The visual snap feedback still works if audio is unavailable.
  }
}
