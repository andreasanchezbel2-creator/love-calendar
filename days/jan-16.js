const SPRING_WORDS_JAN16 = ["PETAL", "BLOOM", "FLORA", "SEEDS", "LEAFY", "GROWZ"];

const FLOWER_LETTERS_JAN16 = {
  center: "A",
  petals: ["P", "E", "T", "L", "R", "S"]
};

const VALID_BEE_WORDS_JAN16 = new Set([
  "APE", "APT", "ARE", "ART", "ATE", "EAR", "EAT", "ERA",
  "LAP", "LEAP", "PAL", "PAR", "PART", "PAST", "PASTE",
  "PAT", "PEA", "PEAR", "PEARL", "PEARS", "PEST", "PET",
  "PETAL", "PETALS", "PLASTER", "PLATE", "PLATES", "PLEA",
  "PLEAS", "RAP", "RAPES", "RASP", "RAT", "RATE", "RATES",
  "REAL", "REAP", "REAPS", "SALE", "SALT", "SATE", "SEAL",
  "SEALER", "SEAR", "SEAT", "SEAT",
  "SLAP", "SLATE", "SLATER", "SLAT", "SPARE", "SPAR",
  "SPATE", "SPEAR", "SPEAR", "STAPLE", "STAPLER",
  "STAR", "STARE", "STEAR", "TALE", "TAPER", "TAPERS",
  "TAR", "TARE", "TEAL", "TEAR", "TEARS", "TRAP"
]);

export function renderJanuary16(root, onComplete) {
  let answer = randomItemJan16(SPRING_WORDS_JAN16);
  let guesses = [];

  let selectedLetters = [];
  let foundWords = new Set();
  let score = 0;
  let gameComplete = false;
  let errorTimeout = null;

  renderWordle();

  function renderWordle() {
    root.innerHTML = `
      <section class="panel jan16-panel">
        <button class="back-button" id="jan16Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan16-card">
          <p class="jan16-eyebrow">JANUARY 16 · A LITTLE SPRINGTIME WORDPLAY</p>
          <h2>Garden Bloom: Petal Spelling Bee</h2>
          <p>Guess the five-letter garden word in six tries to unlock your flower.</p>

          <form id="jan16WordleForm" class="jan16-wordle-form">
            <label for="jan16Guess"><b>Your five-letter guess</b></label>
            <div class="jan16-input-row">
              <input
                id="jan16Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter spring or garden word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan16-wordle-board" id="jan16WordleBoard" aria-live="polite"></div>
          <p class="jan16-message" id="jan16WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan16Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan16WordleForm");
    const input = root.querySelector("#jan16Guess");
    const board = root.querySelector("#jan16WordleBoard");
    const message = root.querySelector("#jan16WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!SPRING_WORDS_JAN16.includes(guess)) {
        message.textContent = "Try PETAL, BLOOM, FLORA, SEEDS, LEAFY, or GROWZ.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Lovely! Your flower is ready to bloom.";
        addWordleButton("Start Spelling", startBee);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The word was ${answer}. Try again to open the garden.`;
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
      row.className = "jan16-wordle-row";
      const statuses = getTileStatusesJan16(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan16-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemJan16(SPRING_WORDS_JAN16);
    guesses = [];
    renderWordle();
  }

  function startBee() {
    selectedLetters = [];
    foundWords = new Set();
    score = 0;
    gameComplete = false;
    renderBee();
  }

  function renderBee() {
    root.innerHTML = `
      <section class="panel jan16-panel">
        <button class="back-button" id="jan16Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan16-card jan16-bee-card">
          <p class="jan16-eyebrow">PART 2 · THE PETAL SPELLING BEE</p>
          <h2>Build Words from the Flower</h2>
          <p>Every word must use the center letter. Use each letter at most once per word.</p>

          <div class="jan16-bee-stats">
            <span>Score: <b id="jan16Score">0</b></span>
            <span>Words: <b id="jan16WordCount">0</b> / 10</span>
          </div>

          <div class="jan16-current-word" id="jan16CurrentWord" aria-live="polite">
            Select the center letter first.
          </div>

          <div class="jan16-flower-stage">
            <div class="jan16-flower" id="jan16Flower" aria-label="Letter flower">
              <button class="jan16-petal jan16-center-petal" type="button"
                data-letter="A" aria-label="Center letter A">A</button>
              ${FLOWER_LETTERS_JAN16.petals.map((letter, index) => `
                <button
                  class="jan16-petal jan16-outer-petal jan16-petal-${index + 1}"
                  type="button"
                  data-letter="${letter}"
                  aria-label="Letter ${letter}"
                >${letter}</button>
              `).join("")}
              <span class="jan16-flower-stem" aria-hidden="true"></span>
              <span class="jan16-flower-leaf jan16-leaf-left" aria-hidden="true"></span>
              <span class="jan16-flower-leaf jan16-leaf-right" aria-hidden="true"></span>
            </div>
          </div>

          <p class="jan16-bee-message" id="jan16BeeMessage" aria-live="polite">
            Tap A in the flower center, then choose letters to make a word.
          </p>

          <div class="jan16-bee-actions">
            <button class="action-button" id="jan16Submit" type="button">Submit Word</button>
            <button class="action-button jan16-clear-button" id="jan16Clear" type="button">
              Clear Word
            </button>
          </div>

          <section class="jan16-found-area">
            <h3>Found Words</h3>
            <ul class="jan16-found-words" id="jan16FoundWords">
              <li class="jan16-empty-found">Your discovered words will appear here.</li>
            </ul>
          </section>

          <div class="jan16-result-actions" id="jan16ResultActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan16Back").addEventListener("click", returnToCalendar);
    root.querySelectorAll(".jan16-petal").forEach(button => {
      button.addEventListener("click", () => toggleLetter(button.dataset.letter));
    });
    root.querySelector("#jan16Submit").addEventListener("click", submitWord);
    root.querySelector("#jan16Clear").addEventListener("click", clearWord);

    updateBeeDisplay();
  }

  function toggleLetter(letter) {
    if (gameComplete) return;

    if (letter === FLOWER_LETTERS_JAN16.center) {
      if (selectedLetters.includes(letter)) {
        selectedLetters = selectedLetters.filter(item => item !== letter);
      } else {
        selectedLetters.unshift(letter);
      }
    } else if (selectedLetters.includes(letter)) {
      selectedLetters = selectedLetters.filter(item => item !== letter);
    } else {
      selectedLetters.push(letter);
    }

    updateBeeDisplay();
  }

  function updateBeeDisplay() {
    const wordDisplay = root.querySelector("#jan16CurrentWord");
    if (!wordDisplay) return;

    wordDisplay.textContent = selectedLetters.length
      ? selectedLetters.join("")
      : "Select the center letter first.";

    root.querySelectorAll(".jan16-petal").forEach(button => {
      const isSelected = selectedLetters.includes(button.dataset.letter);
      button.classList.toggle("jan16-petal-selected", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });

    const centerButton = root.querySelector(".jan16-center-petal");
    centerButton.classList.toggle(
      "jan16-center-locked",
      selectedLetters.includes(FLOWER_LETTERS_JAN16.center)
    );
  }

  function submitWord() {
    if (gameComplete) return;

    const message = root.querySelector("#jan16BeeMessage");
    const word = selectedLetters.join("");

    if (!selectedLetters.includes(FLOWER_LETTERS_JAN16.center)) {
      showBeeError("Every word needs the center letter A.");
      return;
    }

    if (word.length < 3 || word.length > 7) {
      showBeeError("Words must be between 3 and 7 letters.");
      return;
    }

    if (!VALID_BEE_WORDS_JAN16.has(word)) {
      showBeeError("That word isn't in this garden's word list. Try another.");
      return;
    }

    if (foundWords.has(word)) {
      showBeeError("You already found that word.");
      return;
    }

    foundWords.add(word);

    const isPangram = FLOWER_LETTERS_JAN16.petals.every(letter =>
      word.includes(letter)
    );
    const points = isPangram ? 7 : word.length >= 5 ? 2 : 1;

    score += points;
    message.textContent = isPangram
      ? `Pangram! ${word} earns ${points} points.`
      : `${word} earns ${points} ${points === 1 ? "point" : "points"}.`;

    addFoundWord(word, points, isPangram);
    selectedLetters = [];
    updateBeeDisplay();

    root.querySelector("#jan16Score").textContent = score;
    root.querySelector("#jan16WordCount").textContent = foundWords.size;

    if (foundWords.size >= 10 || score >= 20) {
      finishBee();
    }
  }

  function showBeeError(text) {
    const message = root.querySelector("#jan16BeeMessage");
    message.textContent = text;
    message.classList.remove("jan16-message-error");
    void message.offsetWidth;
    message.classList.add("jan16-message-error");
  }

  function addFoundWord(word, points, isPangram) {
    const list = root.querySelector("#jan16FoundWords");
    list.querySelector(".jan16-empty-found")?.remove();

    const item = document.createElement("li");
    item.className = "jan16-found-word";
    if (isPangram) item.classList.add("jan16-pangram");

    const wordText = document.createElement("span");
    wordText.textContent = word;

    const pointsText = document.createElement("b");
    pointsText.textContent = `+${points}`;

    item.append(wordText, pointsText);
    list.prepend(item);
  }

  function clearWord() {
    if (gameComplete) return;

    selectedLetters = [];
    updateBeeDisplay();
    root.querySelector("#jan16BeeMessage").textContent =
      "Word cleared. Choose A and build another.";
  }

  function finishBee() {
    gameComplete = true;
    root.querySelector(".jan16-bee-card").classList.add("jan16-bloom-complete");
    root.querySelector("#jan16BeeMessage").textContent =
      "The garden is in full bloom. You found so many lovely words.";

    root.querySelectorAll(".jan16-petal").forEach(button => {
      button.disabled = true;
    });
    root.querySelector("#jan16Submit").disabled = true;
    root.querySelector("#jan16Clear").disabled = true;

    const actions = root.querySelector("#jan16ResultActions");
    actions.innerHTML = `
      <button class="action-button" id="jan16PlayAgain" type="button">Play Again</button>
      <button class="action-button jan16-save-button" id="jan16Save" type="button">
        Save Memory
      </button>
    `;

    actions.querySelector("#jan16PlayAgain").addEventListener("click", startBee);
    actions.querySelector("#jan16Save").addEventListener("click", () => {
      onComplete({ result: "win" });
    });
  }

  function addWordleButton(text, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button jan16-next-button";
    button.textContent = text;
    button.addEventListener("click", callback);
    root.querySelector(".jan16-card").appendChild(button);
  }

  function returnToCalendar() {
    if (errorTimeout !== null) {
      window.clearTimeout(errorTimeout);
      errorTimeout = null;
    }

    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function getTileStatusesJan16(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Mark exact matches first, so repeated letters are handled correctly.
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

function randomItemJan16(items) {
  return items[Math.floor(Math.random() * items.length)];
}
