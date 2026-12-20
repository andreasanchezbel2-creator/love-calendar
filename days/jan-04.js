const COZY_WORDS_JAN04 = [
  "STEAM",
  "SPOON",
  "CLOUD",
  "BOWLS",
  "WARMY",
  "NAPPY"
];

const SOUP_PUZZLES_JAN04 = ["STEAM", "SPOON", "CLOUD"];
const BOWL_TIME_SECONDS = 15;

export function renderJanuary04(root, onComplete) {
  let answer = randomItem(COZY_WORDS_JAN04);
  let guesses = [];
  let bowlTimer = null;
  let driftFrame = null;
  let roundActive = false;
  let puzzleIndex = 0;

  renderWordle();

  function renderWordle() {
    stopBowl();

    root.innerHTML = `
      <section class="panel jan04-panel">
        <button class="back-button" id="jan04Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan04-card">
          <p class="jan04-eyebrow">JANUARY 4 · A LITTLE KITCHEN COZY</p>
          <h2>Cozy Wordle</h2>
          <p>Guess the five-letter warm and cozy word in six tries.</p>

          <form class="jan04-wordle-form" id="jan04WordleForm">
            <label for="jan04Guess"><b>Your five-letter guess</b></label>
            <div class="jan04-input-row">
              <input
                id="jan04Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter cozy word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan04-wordle-board" id="jan04WordleBoard" aria-live="polite"></div>
          <p class="jan04-message" id="jan04WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan04Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan04WordleForm");
    const input = root.querySelector("#jan04Guess");
    const board = root.querySelector("#jan04WordleBoard");
    const message = root.querySelector("#jan04WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidCozyGuess(guess)) {
        message.textContent = "Try a cozy or kitchen word, such as STEAM, SPOON, or CLOUD.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Cozy! The soup bowls are ready.";
        addButton(root, "Start Floating Word Scramble", () => startPuzzle(0));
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
      row.className = "jan04-wordle-row";
      const statuses = getTileStatuses(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan04-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function startPuzzle(index) {
    stopBowl();

    if (index >= SOUP_PUZZLES_JAN04.length) {
      showResult(true);
      return;
    }

    puzzleIndex = index;
    roundActive = true;

    const target = SOUP_PUZZLES_JAN04[index];
    const scrambled = shuffleLetters(target);
    let selected = [];
    let secondsLeft = BOWL_TIME_SECONDS;

    root.innerHTML = `
      <section class="panel jan04-panel">
        <button class="back-button" id="jan04Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan04-card jan04-soup-card">
          <p class="jan04-eyebrow">PART 2 · FLOATING WORD SCRAMBLE</p>
          <h2>Soup Kitchen</h2>
          <p>Choose the letters in the right order before this bowl drifts away.</p>

          <div class="jan04-puzzle-stats">
            <p>Bowl: <b>${index + 1}</b> / ${SOUP_PUZZLES_JAN04.length}</p>
            <p>Letters: <b>${target.length}</b></p>
            <p>Time: <b id="jan04Clock">${secondsLeft}</b>s</p>
          </div>

          <div class="jan04-river" id="jan04River">
            <div class="jan04-current"></div>
            <div class="jan04-bowl" id="jan04Bowl">
              <div class="jan04-steam"></div>
              <div class="jan04-soup-surface"></div>
              <div class="jan04-bowl-letters" id="jan04Letters"></div>
              <div class="jan04-bowl-base"></div>
            </div>
            <span class="jan04-river-leaf leaf-one">✿</span>
            <span class="jan04-river-leaf leaf-two">✧</span>
          </div>

          <div class="jan04-answer-wrap">
            <p>Your answer</p>
            <div class="jan04-answer-slots" id="jan04AnswerSlots"></div>
          </div>

          <p class="jan04-message" id="jan04PuzzleMessage" aria-live="polite">
            Tap letters to add them to your answer. Tap again to remove one.
          </p>

          <button class="action-button jan04-check-button" id="jan04Check" type="button">
            Check Word
          </button>
          <div id="jan04NextArea"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan04Back").addEventListener("click", returnToCalendar);

    const river = root.querySelector("#jan04River");
    const bowl = root.querySelector("#jan04Bowl");
    const lettersElement = root.querySelector("#jan04Letters");
    const answerSlots = root.querySelector("#jan04AnswerSlots");
    const message = root.querySelector("#jan04PuzzleMessage");
    const clock = root.querySelector("#jan04Clock");
    const checkButton = root.querySelector("#jan04Check");
    const nextArea = root.querySelector("#jan04NextArea");

    scrambled.forEach((letter, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "jan04-letter";
      button.textContent = letter;
      button.dataset.letterIndex = index;
      button.setAttribute("aria-label", `Letter ${letter}`);

      button.addEventListener("click", () => {
        if (!roundActive || button.disabled) return;

        selected.push({ letter, index });
        button.disabled = true;
        drawAnswer();
      });

      lettersElement.appendChild(button);
    });

    function drawAnswer() {
      answerSlots.replaceChildren();

      selected.forEach((item, position) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "jan04-answer-letter";
        button.textContent = item.letter;
        button.setAttribute("aria-label", `Remove ${item.letter} from answer`);

        button.addEventListener("click", () => {
          if (!roundActive) return;

          selected.splice(position, 1);
          const originalButton = lettersElement.querySelector(
            `[data-letter-index="${item.index}"]`
          );

          if (originalButton) originalButton.disabled = false;
          drawAnswer();
        });

        answerSlots.appendChild(button);
      });
    }

    checkButton.addEventListener("click", () => {
      if (!roundActive) return;

      if (selected.length !== target.length) {
        message.textContent = `Choose all ${target.length} letters before checking.`;
        return;
      }

      const attempt = selected.map(item => item.letter).join("");

      if (attempt === target) {
        roundActive = false;
        stopBowl();
        bowl.classList.add("jan04-bowl-correct");
        message.textContent = "Yum! A perfect word.";
        checkButton.hidden = true;

        const nextButton = document.createElement("button");
        nextButton.type = "button";
        nextButton.className = "action-button jan04-next-button";
        nextButton.textContent = index === SOUP_PUZZLES_JAN04.length - 1
          ? "Finish the soup"
          : "Next Bowl";
        nextButton.addEventListener("click", () => startPuzzle(index + 1));
        nextArea.appendChild(nextButton);
      } else {
        bowl.classList.remove("jan04-bowl-wrong");
        void bowl.offsetWidth;
        bowl.classList.add("jan04-bowl-wrong");
        message.textContent = "Not quite—try rearranging the letters before the bowl drifts away.";
      }
    });

    driftFrame = requestAnimationFrame(driftBowl);

    function driftBowl() {
      if (!roundActive) return;

      const elapsed = performance.now() - puzzleStartedAt;
      const progress = Math.min(elapsed / (BOWL_TIME_SECONDS * 1000), 1);

      river.style.setProperty("--drift-progress", progress);
      bowl.style.transform = `translateX(${progress * 115}%) rotate(${progress * 8}deg)`;

      if (progress >= 1) {
        losePuzzle("The bowl drifted away before the word was solved.");
        return;
      }

      driftFrame = requestAnimationFrame(driftBowl);
    }

    const puzzleStartedAt = performance.now();

    bowlTimer = window.setInterval(() => {
      if (!roundActive) return;

      secondsLeft--;
      clock.textContent = Math.max(0, secondsLeft);

      if (secondsLeft <= 0) {
        losePuzzle("The bowl drifted away before the word was solved.");
      }
    }, 1000);

    function losePuzzle(reason) {
      if (!roundActive) return;

      roundActive = false;
      stopBowl();
      bowl.classList.add("jan04-bowl-lost");
      message.textContent = reason;
      checkButton.disabled = true;
      showResult(false);
    }
  }

  function showResult(won) {
    stopBowl();

    root.innerHTML = `
      <section class="panel jan04-panel">
        <button class="back-button" id="jan04Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan04-card jan04-result-card">
          <p class="jan04-eyebrow">${won ? "SOUP'S ON" : "A COZY REMATCH?"}</p>
          <div class="jan04-result-bowl" aria-hidden="true">🍲</div>
          <h2>${won ? "Floating word master!" : "The bowl got away!"}</h2>
          <p>
            ${won
              ? "You solved all three words. You’re the comfort in my cup."
              : "The river carried the bowl away before all three words were solved."}
          </p>
          <button class="action-button" id="jan04PlayAgain" type="button">
            Play Again
          </button>
          <button class="action-button jan04-save-button" id="jan04Save" type="button">
            Save Memory
          </button>
        </div>
      </section>
    `;

    root.querySelector("#jan04Back").addEventListener("click", returnToCalendar);
    root.querySelector("#jan04PlayAgain").addEventListener("click", () => {
      puzzleIndex = 0;
      startPuzzle(0);
    });
    root.querySelector("#jan04Save").addEventListener("click", () => {
      onComplete({ result: won ? "win" : "loss" });
    });
  }

  function resetWordle() {
    guesses = [];
    answer = randomItem(COZY_WORDS_JAN04);
    renderWordle();
  }

  function stopBowl() {
    roundActive = false;

    if (bowlTimer !== null) {
      window.clearInterval(bowlTimer);
      bowlTimer = null;
    }

    if (driftFrame !== null) {
      window.cancelAnimationFrame(driftFrame);
      driftFrame = null;
    }
  }

  function returnToCalendar() {
    stopBowl();
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function isValidCozyGuess(word) {
  return new Set([
    ...COZY_WORDS_JAN04,
    "WATER",
    "BROTH",
    "CREAM",
    "SLEEP",
    "NIGHT",
    "BLANK",
    "SUGAR",
    "HONEY",
    "SMALL"
  ]).has(word);
}

function getTileStatuses(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Mark exact matches first to handle repeated letters correctly.
  [...guess].forEach((letter, index) => {
    if (letter === target[index]) {
      result[index] = "correct";
      remaining[index] = null;
    }
  });

  // Mark letters that appear elsewhere in the answer.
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
  button.className = "action-button jan04-next-button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  container.querySelector(".jan04-card").appendChild(button);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffleLetters(word) {
  const letters = word.split("");
  let shuffled = [...letters];

  for (let attempt = 0; attempt < 10 && shuffled.join("") === word; attempt++) {
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
  }

  return shuffled;
}
