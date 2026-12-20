const BUNNY_WORDS_DEC27 = [
  "HOPPY",
  "FLUFF",
  "CLOVE",
  "BURRO",
  "RABBI",
  "CARRO",
  "BUNNY",
  "HAIRY",
  "TAILS",
  "WHISK",
  "CLAWS",
  "NIBBL"
];

export function renderDecember27(root, onComplete) {
  let answer = randomItem(BUNNY_WORDS_DEC27);
  let guesses = [];
  let timerId = null;
  let spawnId = null;
  let activePopTimeout = null;
  let gameActive = false;
  let score = 0;
  let secondsLeft = 30;
  let activeHole = -1;
  let activeCreature = "";

  renderWordle();

  function renderWordle() {
    stopGame();

    root.innerHTML = `
      <section class="panel dec27-panel">
        <button class="back-button" id="dec27Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec27-card">
          <p class="dec27-eyebrow">DECEMBER 27 · A LITTLE GARDEN FUN</p>
          <h2>Bunny Wordle</h2>
          <p>Guess the five-letter bunny or garden word in six tries.</p>

          <form class="dec27-wordle-form" id="dec27WordleForm">
            <label for="dec27Guess"><b>Your five-letter guess</b></label>
            <div class="dec27-input-row">
              <input
                id="dec27Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter bunny or garden word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="dec27-wordle-board" id="dec27WordleBoard" aria-live="polite"></div>
          <p class="dec27-message" id="dec27WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#dec27Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#dec27WordleForm");
    const input = root.querySelector("#dec27Guess");
    const board = root.querySelector("#dec27WordleBoard");
    const message = root.querySelector("#dec27WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidBunnyGuess(guess)) {
        message.textContent = "Try a bunny, flower, or garden word.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Hoppy days! Now catch those bunnies!";
        addButton(root, "Start Bunny Whack-a-Mole", startWhackAMole);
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
      row.className = "dec27-wordle-row";
      const statuses = getTileStatuses(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `dec27-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function startWhackAMole() {
    stopGame();

    gameActive = true;
    score = 0;
    secondsLeft = 30;
    activeHole = -1;
    activeCreature = "";

    root.innerHTML = `
      <section class="panel dec27-panel">
        <button class="back-button" id="dec27Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec27-card dec27-garden-card">
          <p class="dec27-eyebrow">PART 2 · BUNNY WHACK-A-MOLE</p>
          <h2>Catch the bunnies!</h2>
          <p>Tap bunnies for points. Watch out for grumpy hedgehogs!</p>

          <div class="dec27-game-stats">
            <p class="dec27-score-display">
              Score: <b id="dec27Score">0</b> / 50
            </p>
            <p class="dec27-timer" id="dec27Timer" aria-label="30 seconds remaining">
              30
            </p>
          </div>

          <div class="dec27-garden-board" id="dec27GardenBoard" aria-label="Six garden flowerpots">
            ${Array.from({ length: 6 }, (_, index) => `
              <button
                class="dec27-hole"
                type="button"
                data-hole="${index}"
                aria-label="Flowerpot ${index + 1}"
              >
                <span class="dec27-creature" aria-hidden="true"></span>
                <span class="dec27-pot" aria-hidden="true">
                  <span class="dec27-pot-flower">✿</span>
                </span>
              </button>
            `).join("")}
          </div>

          <p class="dec27-garden-message" id="dec27GardenMessage" aria-live="polite">
            Get 50 points in 30 seconds!
          </p>
        </div>
      </section>
    `;

    root.querySelector("#dec27Back").addEventListener("click", returnToCalendar);

    const holes = [...root.querySelectorAll(".dec27-hole")];
    const scoreDisplay = root.querySelector("#dec27Score");
    const timerDisplay = root.querySelector("#dec27Timer");
    const board = root.querySelector("#dec27GardenBoard");
    const message = root.querySelector("#dec27GardenMessage");

    holes.forEach((hole, index) => {
      hole.addEventListener("click", () => hitHole(index, hole));
    });

    timerId = window.setInterval(() => {
      if (!gameActive) return;

      secondsLeft--;
      timerDisplay.textContent = secondsLeft;
      timerDisplay.setAttribute("aria-label", `${secondsLeft} seconds remaining`);

      if (secondsLeft <= 0) {
        finishGame(score >= 50);
      }
    }, 1000);

    spawnId = window.setInterval(popCreature, 620);
    popCreature();

    function popCreature() {
      if (!gameActive) return;

      hideActiveCreature();

      const availableHoles = holes
        .map((_, index) => index)
        .filter(index => index !== activeHole);

      activeHole = availableHoles[Math.floor(Math.random() * availableHoles.length)];
      activeCreature = Math.random() < 0.68 ? "bunny" : "hedgehog";

      const hole = holes[activeHole];
      const creature = hole.querySelector(".dec27-creature");

      creature.textContent = activeCreature === "bunny" ? "🐰" : "🦔";
      creature.className = `dec27-creature ${activeCreature} popped`;
      hole.classList.add("creature-active");

      activePopTimeout = window.setTimeout(() => {
        hideActiveCreature();
      }, 850);
    }

    function hitHole(index, hole) {
      if (!gameActive || index !== activeHole || !activeCreature) return;

      const creature = activeCreature;
      const creatureElement = hole.querySelector(".dec27-creature");

      clearTimeout(activePopTimeout);
      activePopTimeout = null;

      activeHole = -1;
      activeCreature = "";
      hole.classList.remove("creature-active");

      if (creature === "bunny") {
        score += 10;
        message.textContent = "Lovely catch! The bunny is delighted.";
        showFloatingPoints(hole, "+10", "positive");
        board.classList.remove("dec27-board-shake");
        creatureElement.classList.add("caught-bunny");
      } else {
        score -= 5;
        message.textContent = "Oh no, a grumpy hedgehog!";
        showFloatingPoints(hole, "-5", "negative");
        board.classList.remove("dec27-board-shake");
        void board.offsetWidth;
        board.classList.add("dec27-board-shake");
        creatureElement.classList.add("caught-hedgehog");
      }

      scoreDisplay.textContent = score;

      if (score >= 50) {
        finishGame(true);
      } else if (score < 0) {
        finishGame(false);
      }
    }

    function hideActiveCreature() {
      if (activeHole < 0) return;

      const hole = holes[activeHole];
      const creature = hole?.querySelector(".dec27-creature");

      if (creature) {
        creature.classList.remove("popped");
        creature.textContent = "";
        creature.className = "dec27-creature";
      }

      hole?.classList.remove("creature-active");
      activeHole = -1;
      activeCreature = "";
    }

    function showFloatingPoints(hole, text, kind) {
      const points = document.createElement("span");
      points.className = `dec27-floating-points ${kind}`;
      points.textContent = text;
      hole.appendChild(points);
      window.setTimeout(() => points.remove(), 800);
    }

    function finishGame(won) {
      if (!gameActive) return;

      gameActive = false;
      stopGame();

      message.textContent = won
        ? "Amazing! You caught enough bunnies!"
        : score < 0
          ? "The hedgehogs got you! Try again."
          : "Time's up! Try again and see if you can reach 50.";

      root.querySelector(".dec27-garden-card").insertAdjacentHTML(
        "beforeend",
        `
          <div class="dec27-round-actions">
            <button class="action-button" id="dec27PlayAgain" type="button">
              Play Again
            </button>
            <button class="action-button dec27-save-button" id="dec27SaveMemory" type="button">
              Save this memory
            </button>
          </div>
        `
      );

      root.querySelector("#dec27PlayAgain").addEventListener("click", startWhackAMole);
      root.querySelector("#dec27SaveMemory").addEventListener("click", () => {
        onComplete({ result: won ? "win" : "loss", score });
      });
    }
  }

  function resetWordle() {
    guesses = [];
    answer = randomItem(BUNNY_WORDS_DEC27);
    renderWordle();
  }

  function stopGame() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }

    if (spawnId !== null) {
      window.clearInterval(spawnId);
      spawnId = null;
    }

    if (activePopTimeout !== null) {
      window.clearTimeout(activePopTimeout);
      activePopTimeout = null;
    }

    gameActive = false;
  }

  function returnToCalendar() {
    stopGame();
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function isValidBunnyGuess(word) {
  return new Set([
    ...BUNNY_WORDS_DEC27,
    "MOUSE",
    "GREEN",
    "GRASS",
    "PLANT",
    "PETAL",
    "SEEDS",
    "GROWS",
    "HARES",
    "HONEY"
  ]).has(word);
}

function getTileStatuses(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Mark exact matches first, including repeated-letter cases.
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
  button.className = "action-button dec27-next-button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  container.querySelector(".dec27-card").appendChild(button);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}
