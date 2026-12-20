const COLOR_WORDS_DEC23 = [
  "PEACH",
  "CORAL",
  "MAUVE",
  "LILAC",
  "MINTY",
  "IVORY",
  "BLUSH",
  "TEALS",
  "OLIVE"
];

const COLOR_TILES_DEC23 = [
  { name: "Petal Pink", color: "#f7c8d8" },
  { name: "Soft Peach", color: "#f6c6a8" },
  { name: "Apricot", color: "#efa98f" },
  { name: "Rose Coral", color: "#e98da0" },
  { name: "Dusty Mauve", color: "#c69ab6" },
  { name: "Dreamy Lilac", color: "#ae9bd2" },
  { name: "Mint Leaf", color: "#a9d2bd" },
  { name: "Sage Mist", color: "#84b8a0" }
];

export function renderDecember23(root, onComplete) {
  let answer = randomColorWord();
  let guesses = [];
  let tiles = [];
  let selectedIndex = null;
  let mistakes = 0;

  renderWordle();

  function renderWordle() {
    root.innerHTML = `
      <section class="panel dec23-panel">
        <button class="back-button" id="dec23Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec23-card">
          <p class="dec23-eyebrow">DECEMBER 23 · A LITTLE COLOR MAGIC</p>
          <h2>Color Wordle</h2>
          <p>Guess the five-letter color shade in six tries.</p>

          <form class="dec23-wordle-form" id="dec23WordleForm">
            <label for="dec23Guess"><b>Your five-letter guess</b></label>
            <div class="dec23-input-row">
              <input
                id="dec23Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter color word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="dec23-wordle-board" id="dec23WordleBoard" aria-live="polite"></div>
          <p class="dec23-message" id="dec23WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#dec23Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#dec23WordleForm");
    const input = root.querySelector("#dec23Guess");
    const board = root.querySelector("#dec23WordleBoard");
    const message = root.querySelector("#dec23WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidColorGuess(guess)) {
        message.textContent = "Try a color word such as PEACH, CORAL, LILAC, or BLUSH.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Beautiful! Now arrange the pastel palette.";
        addButton(root, "Create the gradient", startGradientSort);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The hidden shade was ${answer}. Give it another try!`;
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
      row.className = "dec23-wordle-row";

      const statuses = getTileStatuses(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `dec23-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function startGradientSort() {
    mistakes = 0;
    selectedIndex = null;

    // Shuffle the tiles, avoiding a board that starts already solved.
    do {
      tiles = shuffle(COLOR_TILES_DEC23);
    } while (tiles.every((tile, index) => tile.name === COLOR_TILES_DEC23[index].name));

    renderGradientSort();
  }

  function renderGradientSort() {
    root.innerHTML = `
      <section class="panel dec23-panel">
        <button class="back-button" id="dec23Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec23-card dec23-sort-card">
          <p class="dec23-eyebrow">LEVEL 2 · COLOR GRADIENT SORT</p>
          <h2>Arrange the Pastels</h2>
          <p>Tap two tiles to swap them. Arrange the shades from lightest to deepest.</p>

          <div class="dec23-gradient-hint" aria-hidden="true">
            <span>Lightest</span>
            <span class="dec23-gradient-line"></span>
            <span>Deepest</span>
          </div>

          <div class="dec23-tile-board" id="dec23TileBoard"></div>

          <p class="dec23-mistakes">
            Tries: <b id="dec23Mistakes">0</b> / 3
          </p>

          <p class="dec23-message" id="dec23SortMessage" aria-live="polite">
            Choose two tiles to swap them.
          </p>

          <button class="action-button" id="dec23CheckOrder" type="button">
            Check Order
          </button>
        </div>
      </section>
    `;

    root.querySelector("#dec23Back").addEventListener("click", returnToCalendar);

    const board = root.querySelector("#dec23TileBoard");
    const message = root.querySelector("#dec23SortMessage");
    const mistakeDisplay = root.querySelector("#dec23Mistakes");

    function drawTiles() {
      board.replaceChildren();

      tiles.forEach((tile, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "dec23-color-tile";
        button.style.setProperty("--tile-color", tile.color);
        button.textContent = tile.name;
        button.setAttribute("aria-label", `${tile.name}, position ${index + 1}`);
        button.setAttribute("aria-pressed", String(selectedIndex === index));

        if (selectedIndex === index) {
          button.classList.add("selected");
        }

        button.addEventListener("click", () => {
          if (selectedIndex === null) {
            selectedIndex = index;
            message.textContent = `Selected ${tile.name}. Now choose another tile to swap.`;
            drawTiles();
            return;
          }

          if (selectedIndex === index) {
            selectedIndex = null;
            message.textContent = "Choose two tiles to swap them.";
            drawTiles();
            return;
          }

          [tiles[selectedIndex], tiles[index]] = [tiles[index], tiles[selectedIndex]];
          selectedIndex = null;
          message.textContent = "Tiles swapped! Check your gradient when you're ready.";
          drawTiles();
          updateCorrectHighlights();
        });

        board.appendChild(button);
      });

      updateCorrectHighlights();
    }

    function updateCorrectHighlights() {
      [...board.children].forEach((button, index) => {
        const isCorrect = tiles[index].name === COLOR_TILES_DEC23[index].name;
        button.classList.toggle("correct-position", isCorrect);
      });
    }

    function checkOrder() {
      const isSolved = tiles.every(
        (tile, index) => tile.name === COLOR_TILES_DEC23[index].name
      );

      updateCorrectHighlights();

      if (isSolved) {
        showSuccess();
        return;
      }

      mistakes++;
      mistakeDisplay.textContent = mistakes;

      if (mistakes >= 3) {
        message.textContent = "A gentle hint: start with Petal Pink, the lightest shade.";
      } else {
        message.textContent = "Lovely attempt! Correctly placed colors are glowing green.";
      }
    }

    root.querySelector("#dec23CheckOrder").addEventListener("click", checkOrder);
    drawTiles();
  }

  function showSuccess() {
    root.innerHTML = `
      <section class="panel dec23-panel">
        <button class="back-button" id="dec23Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec23-card dec23-success-card">
          <p class="dec23-eyebrow">A PALETTE MADE WITH LOVE</p>
          <div class="dec23-success-gradient" aria-hidden="true"></div>
          <h2>What a beautiful palette!</h2>
          <p class="dec23-success-message">Every shade looks lovely together—just like us.</p>
          <button class="action-button" id="dec23SaveMemory" type="button">
            Save this memory
          </button>
        </div>
      </section>
    `;

    root.querySelector("#dec23Back").addEventListener("click", returnToCalendar);
    root.querySelector("#dec23SaveMemory").addEventListener("click", onComplete);
  }

  function resetWordle() {
    guesses = [];
    answer = randomColorWord();
    renderWordle();
  }

  function addButton(container, text, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button dec23-next-button";
    button.textContent = text;
    button.addEventListener("click", onClick);
    container.querySelector(".dec23-card").appendChild(button);
  }

  function returnToCalendar() {
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function randomColorWord() {
  return COLOR_WORDS_DEC23[
    Math.floor(Math.random() * COLOR_WORDS_DEC23.length)
  ];
}

function isValidColorGuess(word) {
  const validWords = new Set([
    ...COLOR_WORDS_DEC23,
    "ROSES",
    "PETAL",
    "PALET",
    "GREEN",
    "GRAYS",
    "BROWN",
    "BLACK",
    "WHITE",
    "GOLDS",
    "COLOR"
  ]);

  return validWords.has(word);
}

function getTileStatuses(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Mark exact matches first.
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

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}
