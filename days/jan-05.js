const MEMORY_WORDS_JAN05 = [
  "LOVES",
  "KISSY",
  "YEARS",
  "DATES",
  "ROMAN",
  "SWEET"
];

const PHOTOS_JAN05 = [
  {
    name: "Happy 6 Months",
    src: "./images/happy-6-months.jpg"
  },
  {
    name: "Yayyyy, Gimme More",
    src: "./images/more-moments.jpg"
  },
  {
    name: "I Can't Wait",
    src: "./images/cant-wait.jpg"
  }
];


const PUZZLE_SIZE_JAN05 = 5;
const PUZZLE_TILE_COUNT_JAN05 = PUZZLE_SIZE_JAN05 * PUZZLE_SIZE_JAN05;

export function renderJanuary05(root, onComplete) {
  let answer = randomItem(MEMORY_WORDS_JAN05);
  let guesses = [];
  let selectedPhoto = null;
  let tiles = [];
  let selectedTileIndex = null;
  let hintTimeout = null;

  renderWordle();

  function renderWordle() {
    clearHint();

    root.innerHTML = `
      <section class="panel jan05-panel">
        <button class="back-button" id="jan05Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan05-card">
          <p class="jan05-eyebrow">JANUARY 5 · LITTLE PIECES OF US</p>
          <h2>Memory Wordle</h2>
          <p>Guess the five-letter memory word in six tries.</p>

          <form class="jan05-wordle-form" id="jan05WordleForm">
            <label for="jan05Guess"><b>Your five-letter guess</b></label>
            <div class="jan05-input-row">
              <input
                id="jan05Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter memory word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan05-wordle-board" id="jan05WordleBoard" aria-live="polite"></div>
          <p class="jan05-message" id="jan05WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan05Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan05WordleForm");
    const input = root.querySelector("#jan05Guess");
    const board = root.querySelector("#jan05WordleBoard");
    const message = root.querySelector("#jan05WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidMemoryGuess(guess)) {
        message.textContent = "Try a memory or love-themed word, such as LOVES, YEARS, or SWEET.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "You found the word. Choose a favorite photo for the puzzle!";
        addButton(root, "Choose a photo", renderPhotoSelector);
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
      row.className = "jan05-wordle-row";
      const statuses = getTileStatuses(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan05-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function renderPhotoSelector() {
    root.innerHTML = `
      <section class="panel jan05-panel">
        <button class="back-button" id="jan05Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan05-card jan05-photo-card">
          <p class="jan05-eyebrow">PART 2 · OUR MEMORY</p>
          <h2>Choose a photo</h2>
          <p>Pick a memory to turn into a little 25-piece puzzle.</p>

          <div class="jan05-photo-options" id="jan05PhotoOptions"></div>
          <p class="jan05-message" id="jan05PhotoMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan05Back").addEventListener("click", returnToCalendar);

    const options = root.querySelector("#jan05PhotoOptions");
    const message = root.querySelector("#jan05PhotoMessage");

    PHOTOS_JAN05.forEach(photo => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "jan05-photo-option";

      const thumbnail = document.createElement("span");
      thumbnail.className = "jan05-photo-thumbnail";
      thumbnail.style.backgroundImage = `url("${photo.src}")`;
      thumbnail.setAttribute("role", "img");
      thumbnail.setAttribute("aria-label", photo.name);

      const caption = document.createElement("span");
      caption.className = "jan05-photo-caption";
      caption.textContent = photo.name;

      button.append(thumbnail, caption);

      button.addEventListener("click", () => {
        selectedPhoto = photo;
        message.textContent = `Making a puzzle from “${photo.name}”…`;
        startPuzzle();
      });

      options.appendChild(button);
    });
  }

  function startPuzzle() {
    clearHint();
    selectedTileIndex = null;
    tiles = shuffle(
      Array.from({ length: PUZZLE_TILE_COUNT_JAN05 }, (_, index) => index)
    );

    // Avoid starting with an already completed puzzle.
    if (tiles.every((tile, index) => tile === index)) {
      [tiles[0], tiles[1]] = [tiles[1], tiles[0]];
    }

    renderPuzzle();
  }

  function renderPuzzle() {
    root.innerHTML = `
      <section class="panel jan05-panel">
        <button class="back-button" id="jan05Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan05-card jan05-puzzle-card">
          <p class="jan05-eyebrow">PART 2 · OUR MEMORY</p>
          <h2>${escapeHtml(selectedPhoto.name)}</h2>
          <p>Tap one piece, then another, to swap them and put the photo back together.</p>

          <div
            class="jan05-puzzle-grid"
            id="jan05PuzzleGrid"
            role="grid"
            aria-label="Five by five photo puzzle"
          ></div>

          <div class="jan05-puzzle-controls">
            <button class="action-button jan05-hint-button" id="jan05Hint" type="button">
              Hint
            </button>
            <button class="action-button jan05-give-up-button" id="jan05GiveUp" type="button">
              Give up
            </button>
          </div>

          <p class="jan05-message" id="jan05PuzzleMessage" aria-live="polite">
            Find the right place for each piece.
          </p>
        </div>
      </section>
    `;

    root.querySelector("#jan05Back").addEventListener("click", returnToCalendar);

    const grid = root.querySelector("#jan05PuzzleGrid");
    const message = root.querySelector("#jan05PuzzleMessage");

    tiles.forEach((correctPosition, currentIndex) => {
      const piece = document.createElement("button");
      piece.type = "button";
      piece.className = "jan05-puzzle-piece";
      piece.setAttribute("role", "gridcell");
      piece.setAttribute(
        "aria-label",
        `Puzzle piece ${currentIndex + 1} of ${PUZZLE_TILE_COUNT_JAN05}`
      );

      const correctRow = Math.floor(correctPosition / PUZZLE_SIZE_JAN05);
      const correctCol = correctPosition % PUZZLE_SIZE_JAN05;

      piece.style.backgroundImage = `url("${selectedPhoto.src}")`;
      piece.style.backgroundSize = `${PUZZLE_SIZE_JAN05 * 100}% ${PUZZLE_SIZE_JAN05 * 100}%`;
      piece.style.backgroundPosition =
        `${(correctCol / (PUZZLE_SIZE_JAN05 - 1)) * 100}% ` +
        `${(correctRow / (PUZZLE_SIZE_JAN05 - 1)) * 100}%`;

      const isCorrect = correctPosition === currentIndex;
      piece.classList.toggle("is-correct", isCorrect);

      piece.addEventListener("click", () => {
        if (selectedTileIndex === null) {
          selectedTileIndex = currentIndex;
          piece.classList.add("selected");
          piece.setAttribute("aria-pressed", "true");
          message.textContent = "Piece selected. Now tap another piece to swap.";
          return;
        }

        if (selectedTileIndex === currentIndex) {
          selectedTileIndex = null;
          drawPuzzle();
          message.textContent = "Selection cleared. Choose a piece.";
          return;
        }

        [tiles[selectedTileIndex], tiles[currentIndex]] =
          [tiles[currentIndex], tiles[selectedTileIndex]];

        selectedTileIndex = null;
        playPuzzleClick();
        drawPuzzle();
        message.textContent = "Pieces swapped! Keep going.";
        checkWin();
      });

      piece.setAttribute("aria-pressed", "false");
      grid.appendChild(piece);
    });

    root.querySelector("#jan05Hint").addEventListener("click", useHint);
    root.querySelector("#jan05GiveUp").addEventListener("click", () => {
      showPuzzleResult(false);
    });
  }

  function drawPuzzle() {
    const grid = root.querySelector("#jan05PuzzleGrid");
    if (!grid) return;

    [...grid.children].forEach((piece, currentIndex) => {
      const correctPosition = tiles[currentIndex];
      const correctRow = Math.floor(correctPosition / PUZZLE_SIZE_JAN05);
      const correctCol = correctPosition % PUZZLE_SIZE_JAN05;

      piece.style.backgroundPosition =
        `${(correctCol / (PUZZLE_SIZE_JAN05 - 1)) * 100}% ` +
        `${(correctRow / (PUZZLE_SIZE_JAN05 - 1)) * 100}%`;

      const isCorrect = correctPosition === currentIndex;

      piece.classList.toggle("is-correct", isCorrect);
      piece.classList.toggle("selected", selectedTileIndex === currentIndex);
      piece.classList.remove("hinted");
      piece.setAttribute("aria-pressed", String(selectedTileIndex === currentIndex));
    });
  }

  function useHint() {
    clearHint();

    const misplacedIndex = tiles.findIndex(
      (correctPosition, currentIndex) => correctPosition !== currentIndex
    );

    if (misplacedIndex === -1) {
      checkWin();
      return;
    }

    const correctPosition = tiles[misplacedIndex];
    const otherIndex = tiles.indexOf(misplacedIndex);

    if (otherIndex !== -1) {
      [tiles[misplacedIndex], tiles[otherIndex]] =
        [tiles[otherIndex], tiles[misplacedIndex]];

      drawPuzzle();

      const grid = root.querySelector("#jan05PuzzleGrid");
      const hintedPiece = grid?.children[misplacedIndex];

      if (hintedPiece) {
        hintedPiece.classList.add("hinted");
        hintTimeout = window.setTimeout(() => {
          hintedPiece.classList.remove("hinted");
          hintTimeout = null;
        }, 2000);
      }

      playPuzzleClick();

      const message = root.querySelector("#jan05PuzzleMessage");
      if (message) {
        message.textContent = "A little hint: one piece is now in its correct place!";
      }

      checkWin();
      return;
    }

    // Fallback: briefly highlight a piece already in the correct position.
    const grid = root.querySelector("#jan05PuzzleGrid");
    const correctTile = grid?.children[correctPosition];

    if (correctTile) {
      correctTile.classList.add("hinted");
      hintTimeout = window.setTimeout(() => {
        correctTile.classList.remove("hinted");
        hintTimeout = null;
      }, 2000);
    }
  }

  function checkWin() {
    if (!tiles.every((correctPosition, currentIndex) => correctPosition === currentIndex)) {
      return;
    }

    showPuzzleResult(true);
  }

  function showPuzzleResult(won) {
    clearHint();

    root.innerHTML = `
      <section class="panel jan05-panel">
        <button class="back-button" id="jan05Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan05-card jan05-result-card ${won ? "puzzle-won" : "puzzle-given-up"}">
          <p class="jan05-eyebrow">${won ? "A MEMORY PUT BACK TOGETHER" : "A LITTLE PUZZLE BREAK"}</p>

          ${
            won
              ? `
                <div class="jan05-complete-photo" style="background-image:url(&quot;${escapeAttribute(selectedPhoto.src)}&quot;)"></div>
                <div class="jan05-confetti" aria-hidden="true">✦ ✿ ✧ ♥ ✧ ✿ ✦</div>
                <h2>Every piece belongs.</h2>
                <p class="jan05-love-note">6 months of us. Every moment with you is my favorite picture. Te amo hermosa.</p>
              `
              : `
                <h2>We can finish it together.</h2>
                <p class="jan05-love-note">I couldn't finish the puzzle, but I’ve already got my heart in yours.</p>
              `
          }

          <button class="action-button jan05-save-button" id="jan05Save" type="button">
            Save Memory
          </button>
        </div>
      </section>
    `;

    root.querySelector("#jan05Back").addEventListener("click", returnToCalendar);
    root.querySelector("#jan05Save").addEventListener("click", () => {
      onComplete({ result: won ? "win" : "loss" });
    });
  }

  function resetWordle() {
    guesses = [];
    answer = randomItem(MEMORY_WORDS_JAN05);
    renderWordle();
  }

  function clearHint() {
    if (hintTimeout !== null) {
      window.clearTimeout(hintTimeout);
      hintTimeout = null;
    }
  }

  function stopGame() {
    clearHint();
  }

  function returnToCalendar() {
    stopGame();
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function isValidMemoryGuess(word) {
  return new Set([
    ...MEMORY_WORDS_JAN05,
    "HEART",
    "SMILE",
    "HONEY",
    "HAPPY",
    "SWEET",
    "KISSE",
    "ROMAN"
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
  button.className = "action-button jan05-next-button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  container.querySelector(".jan05-card").appendChild(button);
}

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function escapeAttribute(value) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function playPuzzleClick() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const audio = new AudioContextClass();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(640, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(820, audio.currentTime + 0.06);
    gain.gain.setValueAtTime(0.025, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.1);

    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.11);
    oscillator.onended = () => audio.close();
  } catch {
    // The puzzle still works if audio is unavailable.
  }
}
