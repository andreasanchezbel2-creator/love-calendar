const COZY_WORDS_JAN07 = [
  "STEAM",
  "SPOON",
  "CLOUD",
  "BOWLS",
  "WARMY",
  "NAPPY"
];

const SCRAMBLE_WORDS_JAN07 = ["STEAM", "SPOON", "CLOUD"];
const BOWL_DURATION_JAN07 = 15;

export function renderJanuary07(root, onComplete) {
  let answer = randomItem(COZY_WORDS_JAN07);
  let guesses = [];
  let timerId = null;
  let animationId = null;
  let roundActive = false;
  let hintTimeoutId = null;

  renderWordle();

  function renderWordle() {
    stopRound();

    root.innerHTML = `
      <section class="panel jan07-panel">
        <button class="back-button" id="jan07Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan07-card">
          <p class="jan07-eyebrow">JANUARY 7 · A LITTLE SKY-KITCHEN MAGIC</p>
          <h2>Cozy Wordle</h2>
          <p>Guess the five-letter cozy word in six tries.</p>

          <form class="jan07-wordle-form" id="jan07WordleForm">
            <label for="jan07Guess"><b>Your five-letter guess</b></label>
            <div class="jan07-input-row">
              <input
                id="jan07Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter cozy word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan07-wordle-board" id="jan07WordleBoard" aria-live="polite"></div>
          <p class="jan07-message" id="jan07WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan07Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan07WordleForm");
    const input = root.querySelector("#jan07Guess");
    const board = root.querySelector("#jan07WordleBoard");
    const message = root.querySelector("#jan07WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidCozyGuess(guess)) {
        message.textContent = "Try a cozy or kitchen word such as STEAM, SPOON, or CLOUD.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Lovely! The cloud kitchen is ready.";
        addButton(root, "Start Floating Scramble", () => startPuzzle(0));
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
      row.className = "jan07-wordle-row";
      const statuses = getTileStatuses(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan07-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function startPuzzle(puzzleIndex) {
    stopRound();

    if (puzzleIndex >= SCRAMBLE_WORDS_JAN07.length) {
      showResult(true);
      return;
    }

    const target = SCRAMBLE_WORDS_JAN07[puzzleIndex];
    let letters = shuffleLetters(target);
    let selectedIndices = [];
    let secondsLeft = BOWL_DURATION_JAN07;
    let startedAt = performance.now();

    roundActive = true;

    root.innerHTML = `
      <section class="panel jan07-panel">
        <button class="back-button" id="jan07Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan07-card jan07-scramble-card">
          <p class="jan07-eyebrow">PART 2 · FLOATING WORD SCRAMBLE</p>
          <h2>Cloud Kitchen</h2>
          <p>Tap the letters in order before your soup bowl floats away.</p>

          <div class="jan07-puzzle-stats">
            <p>Bowl: <b>${puzzleIndex + 1}</b> / ${SCRAMBLE_WORDS_JAN07.length}</p>
            <p>Word length: <b>${target.length} letters</b></p>
            <p>Time: <b id="jan07Clock">${secondsLeft}</b>s</p>
          </div>

          <div class="jan07-cloud-scene" id="jan07CloudScene">
            <div class="jan07-floating-cloud cloud-back"></div>
            <div class="jan07-floating-cloud cloud-front"></div>
            <div class="jan07-bowl" id="jan07Bowl">
              <div class="jan07-steam jan07-steam-one"></div>
              <div class="jan07-steam jan07-steam-two"></div>
              <div class="jan07-bowl-rim"></div>
              <div class="jan07-soup" id="jan07Soup"></div>
              <div class="jan07-bowl-base"></div>
            </div>
            <div class="jan07-cloud-sparkles" aria-hidden="true">✧ · ✦</div>
          </div>

          <div class="jan07-answer-area">
            <p>Your answer</p>
            <div class="jan07-answer-slots" id="jan07AnswerSlots"></div>
          </div>

          <div class="jan07-letter-bank" id="jan07LetterBank" aria-label="Scrambled letters"></div>

          <p class="jan07-message" id="jan07PuzzleMessage" aria-live="polite">
            Tap letters to add them. Tap an answer letter to remove it.
          </p>

          <button class="action-button jan07-check-button" id="jan07Check" type="button">
            Check Word
          </button>
          <div id="jan07NextArea"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan07Back").addEventListener("click", returnToCalendar);

    const bowl = root.querySelector("#jan07Bowl");
    const scene = root.querySelector("#jan07CloudScene");
    const bank = root.querySelector("#jan07LetterBank");
    const slots = root.querySelector("#jan07AnswerSlots");
    const message = root.querySelector("#jan07PuzzleMessage");
    const clock = root.querySelector("#jan07Clock");
    const checkButton = root.querySelector("#jan07Check");
    const nextArea = root.querySelector("#jan07NextArea");

    letters.forEach((letter, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "jan07-scramble-letter";
      button.textContent = letter;
      button.dataset.index = index;
      button.setAttribute("aria-label", `Letter ${letter}`);

      button.addEventListener("click", () => {
        if (!roundActive || button.disabled) return;

        selectedIndices.push(index);
        button.disabled = true;
        drawAnswerSlots();
      });

      bank.appendChild(button);
    });

    function drawAnswerSlots() {
      slots.replaceChildren();

      selectedIndices.forEach((letterIndex, answerPosition) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "jan07-answer-letter";
        button.textContent = letters[letterIndex];
        button.setAttribute("aria-label", `Remove letter ${letters[letterIndex]}`);

        button.addEventListener("click", () => {
          if (!roundActive) return;

          selectedIndices.splice(answerPosition, 1);
          const originalButton = bank.querySelector(
            `[data-index="${letterIndex}"]`
          );

          if (originalButton) originalButton.disabled = false;
          drawAnswerSlots();
        });

        slots.appendChild(button);
      });
    }

    checkButton.addEventListener("click", () => {
      if (!roundActive) return;

      if (selectedIndices.length !== target.length) {
        message.textContent = `Choose all ${target.length} letters first.`;
        return;
      }

      const attempt = selectedIndices.map(index => letters[index]).join("");

      if (attempt !== target) {
        bowl.classList.remove("jan07-bowl-wrong");
        void bowl.offsetWidth;
        bowl.classList.add("jan07-bowl-wrong");
        message.textContent = "Not quite—try rearranging the letters!";
        return;
      }

      roundActive = false;
      stopRound();
      bowl.classList.add("jan07-bowl-correct");
      scene.classList.add("jan07-yum");
      message.textContent = "Yum! A perfect word.";
      checkButton.hidden = true;

      const nextButton = document.createElement("button");
      nextButton.type = "button";
      nextButton.className = "action-button jan07-next-button";
      nextButton.textContent = puzzleIndex === SCRAMBLE_WORDS_JAN07.length - 1
        ? "Finish the scramble"
        : "Next Bowl";
      nextButton.addEventListener("click", () => startPuzzle(puzzleIndex + 1));
      nextArea.appendChild(nextButton);
    });

    function updateDrift(now) {
      if (!roundActive) return;

      const progress = Math.min(
        (now - startedAt) / (BOWL_DURATION_JAN07 * 1000),
        1
      );

      bowl.style.setProperty("--bowl-drift", progress);
      scene.style.setProperty("--cloud-drift", progress);

      if (progress >= 1) {
        losePuzzle();
        return;
      }

      animationId = window.requestAnimationFrame(updateDrift);
    }

    animationId = window.requestAnimationFrame(updateDrift);

    timerId = window.setInterval(() => {
      if (!roundActive) return;

      secondsLeft = Math.max(
        0,
        BOWL_DURATION_JAN07 - Math.floor((performance.now() - startedAt) / 1000)
      );

      clock.textContent = secondsLeft;

      if (secondsLeft <= 0) {
        losePuzzle();
      }
    }, 100);

    function losePuzzle() {
      if (!roundActive) return;

      roundActive = false;
      stopRound();
      bowl.classList.add("jan07-bowl-lost");
      checkButton.disabled = true;
      message.textContent = "The bowl floated away before the word was solved.";
      showResult(false);
    }
  }

  function showResult(won) {
    stopRound();

    root.innerHTML = `
      <section class="panel jan07-panel">
        <button class="back-button" id="jan07Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan07-card jan07-result-card">
          <p class="jan07-eyebrow">${won ? "A PERFECTLY COZY KITCHEN" : "THE BOWL DRIFTED AWAY"}</p>
          <div class="jan07-result-bowl" aria-hidden="true">☁</div>
          <h2>${won ? "Three bowls, three words!" : "The clouds carried it off."}</h2>
          <p>
            ${won
              ? "You solved every floating scramble. You’re the warmth in my clouds."
              : "There’s always time for another cozy bowl."}
          </p>
          <button class="action-button" id="jan07PlayAgain" type="button">
            Play Again
          </button>
          <button class="action-button jan07-save-button" id="jan07Save" type="button">
            Save Memory
          </button>
        </div>
      </section>
    `;

    root.querySelector("#jan07Back").addEventListener("click", returnToCalendar);

    root.querySelector("#jan07PlayAgain").addEventListener("click", () => {
      startPuzzle(0);
    });

    root.querySelector("#jan07Save").addEventListener("click", () => {
      onComplete({ result: won ? "win" : "loss" });
    });
  }

  function resetWordle() {
    guesses = [];
    answer = randomItem(COZY_WORDS_JAN07);
    renderWordle();
  }

  function stopRound() {
    roundActive = false;

    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }

    if (animationId !== null) {
      window.cancelAnimationFrame(animationId);
      animationId = null;
    }

    if (hintTimeoutId !== null) {
      window.clearTimeout(hintTimeoutId);
      hintTimeoutId = null;
    }
  }

  function returnToCalendar() {
    stopRound();
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function isValidCozyGuess(word) {
  return new Set([
    ...COZY_WORDS_JAN07,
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

  // Mark exact matches first, so repeated letters are handled correctly.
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
  button.className = "action-button jan07-next-button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  container.querySelector(".jan07-card").appendChild(button);
}

function shuffleLetters(word) {
  const result = word.split("");

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  // Avoid accidentally starting with the answer already in order.
  if (result.join("") === word) {
    [result[0], result[1]] = [result[1], result[0]];
  }

  return result;
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}
