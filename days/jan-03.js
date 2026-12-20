const DESSERT_WORDS_JAN03 = [
  "SUGAR",
  "FUDGE",
  "CREME",
  "CAKES",
  "TARTS",
  "MOUSY"
];

const GOOD_TREATS_JAN03 = ["🍬", "🍩", "🧁"];
const BAD_TREAT_JAN03 = "🍞";

export function renderJanuary03(root, onComplete) {
  let answer = randomItem(DESSERT_WORDS_JAN03);
  let guesses = [];
  let animationId = null;
  let timerId = null;
  let keyHandler = null;
  let gameActive = false;

  renderWordle();

  function renderWordle() {
    stopGame();

    root.innerHTML = `
      <section class="panel jan03-panel">
        <button class="back-button" id="jan03Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan03-card">
          <p class="jan03-eyebrow">JANUARY 3 · A LITTLE SUGAR RUSH</p>
          <h2>Dessert Wordle</h2>
          <p>Guess the five-letter dessert word in six tries.</p>

          <form class="jan03-wordle-form" id="jan03WordleForm">
            <label for="jan03Guess"><b>Your five-letter guess</b></label>
            <div class="jan03-input-row">
              <input
                id="jan03Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter dessert word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan03-wordle-board" id="jan03WordleBoard" aria-live="polite"></div>
          <p class="jan03-message" id="jan03WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan03Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan03WordleForm");
    const input = root.querySelector("#jan03Guess");
    const board = root.querySelector("#jan03WordleBoard");
    const message = root.querySelector("#jan03WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidDessertGuess(guess)) {
        message.textContent = "Try a dessert or sweet-kitchen word, such as SUGAR, FUDGE, or CAKES.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Sweet! Now catch some treats.";
        addButton(root, "Start Catch the Treats", startTreatGame);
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
      row.className = "jan03-wordle-row";
      const statuses = getTileStatuses(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan03-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function startTreatGame() {
    stopGame();

    root.innerHTML = `
      <section class="panel jan03-panel">
        <button class="back-button" id="jan03Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan03-card jan03-catch-card">
          <p class="jan03-eyebrow">PART 2 · CATCH THE FALLING TREATS</p>
          <h2>Sweet Tooth!</h2>
          <p>Move your basket to catch the good treats. Avoid the burnt toast!</p>

          <div class="jan03-stats">
            <p>Score: <b id="jan03Score">0</b> / 100</p>
            <p class="jan03-clock"><b id="jan03Clock">30</b>s</p>
          </div>

          <div class="jan03-playfield" id="jan03Playfield">
            <div class="jan03-cloud cloud-one"></div>
            <div class="jan03-cloud cloud-two"></div>
            <div class="jan03-sprinkle sprinkle-one"></div>
            <div class="jan03-sprinkle sprinkle-two"></div>
            <div class="jan03-sprinkle sprinkle-three"></div>
            <div class="jan03-treat-layer" id="jan03TreatLayer"></div>
            <div class="jan03-feedback-layer" id="jan03FeedbackLayer"></div>
            <div class="jan03-basket" id="jan03Basket" aria-label="Your treat-catching basket">
              <span class="jan03-basket-treat">♡</span>
            </div>
          </div>

          <p class="jan03-controls">
            Move with your mouse, arrow keys, or touch and drag.
          </p>
          <p class="jan03-game-message" id="jan03GameMessage" aria-live="polite">
            Catch good treats for 10 points. Burnt toast costs 20!
          </p>
          <div class="jan03-end-actions" id="jan03EndActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan03Back").addEventListener("click", returnToCalendar);

    const playfield = root.querySelector("#jan03Playfield");
    const basket = root.querySelector("#jan03Basket");
    const treatLayer = root.querySelector("#jan03TreatLayer");
    const feedbackLayer = root.querySelector("#jan03FeedbackLayer");
    const scoreDisplay = root.querySelector("#jan03Score");
    const clockDisplay = root.querySelector("#jan03Clock");
    const message = root.querySelector("#jan03GameMessage");
    const actions = root.querySelector("#jan03EndActions");

    let score = 0;
    let secondsLeft = 30;
    let basketX = 0.5;
    let lastFrameTime = 0;
    let lastSpawnTime = 0;
    let nextTreatId = 0;
    let treats = [];
    let fieldRect = null;

    gameActive = true;
    measureField();
    positionBasket();

    playfield.addEventListener("pointermove", moveBasketWithPointer);
    playfield.addEventListener("pointerdown", moveBasketWithPointer);
    window.addEventListener("resize", measureField);

    keyHandler = event => {
      if (!gameActive) return;

      if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
        event.preventDefault();
        basketX = clamp(basketX - 0.055, 0.08, 0.92);
        positionBasket();
      } else if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
        event.preventDefault();
        basketX = clamp(basketX + 0.055, 0.08, 0.92);
        positionBasket();
      }
    };

    window.addEventListener("keydown", keyHandler);

    timerId = window.setInterval(() => {
      if (!gameActive) return;

      secondsLeft--;
      clockDisplay.textContent = secondsLeft;

      if (secondsLeft <= 0) {
        finishGame(score >= 100);
      }
    }, 1000);

    animationId = window.requestAnimationFrame(frame);

    function measureField() {
      fieldRect = playfield.getBoundingClientRect();
      positionBasket();
    }

    function positionBasket() {
      basket.style.left = `${basketX * 100}%`;
    }

    function moveBasketWithPointer(event) {
      if (!gameActive || !fieldRect) return;

      const rect = playfield.getBoundingClientRect();
      basketX = clamp((event.clientX - rect.left) / rect.width, 0.08, 0.92);
      positionBasket();
    }

    function frame(time) {
      if (!gameActive) return;

      if (!lastFrameTime) lastFrameTime = time;
      const delta = Math.min((time - lastFrameTime) / 16.67, 2);
      lastFrameTime = time;

      if (time - lastSpawnTime > 590) {
        spawnTreat();
        lastSpawnTime = time;
      }

      updateTreats(delta);
      animationId = window.requestAnimationFrame(frame);
    }

    function spawnTreat() {
      const isBad = Math.random() < 0.2;
      const symbol = isBad
        ? BAD_TREAT_JAN03
        : randomItem(GOOD_TREATS_JAN03);

      const item = document.createElement("span");
      item.className = `jan03-falling-treat ${isBad ? "bad-treat" : "good-treat"}`;
      item.textContent = symbol;
      item.setAttribute("aria-hidden", "true");

      const x = 8 + Math.random() * 84;
      item.style.left = `${x}%`;
      treatLayer.appendChild(item);

      treats.push({
        id: nextTreatId++,
        element: item,
        x: (x / 100) * playfield.clientWidth,
        y: -28,
        speed: 1.9 + Math.random() * 1.3,
        bad: isBad,
        caught: false
      });
    }

    function updateTreats(delta) {
      const fieldHeight = playfield.clientHeight;
      const basketRect = basket.getBoundingClientRect();
      const fieldBounds = playfield.getBoundingClientRect();

      const basketLeft = basketRect.left - fieldBounds.left;
      const basketRight = basketLeft + basketRect.width;
      const basketTop = basketRect.top - fieldBounds.top;

      treats.forEach(treat => {
        if (treat.caught) return;

        treat.y += treat.speed * delta;
        treat.element.style.top = `${treat.y}px`;

        const treatLeft = treat.x - 18;
        const treatRight = treat.x + 18;
        const treatBottom = treat.y + 36;

        const hitsBasket =
          treatBottom >= basketTop &&
          treat.y <= basketTop + 26 &&
          treatRight >= basketLeft &&
          treatLeft <= basketRight;

        if (hitsBasket) {
          catchTreat(treat);
        } else if (treat.y > fieldHeight + 40) {
          treat.caught = true;
          treat.element.remove();
        }
      });

      treats = treats.filter(treat => !treat.caught);
    }

    function catchTreat(treat) {
      treat.caught = true;
      treat.element.classList.add("caught");

      if (treat.bad) {
        score -= 20;
        message.textContent = "Burnt toast! That was a crunchy mistake.";
        playfield.classList.remove("jan03-shake");
        void playfield.offsetWidth;
        playfield.classList.add("jan03-shake");
        showFloatingScore(treat.x, "-20", "negative");
      } else {
        score += 10;
        message.textContent = "Yum! You caught a sweet treat.";
        showFloatingScore(treat.x, "+10", "positive");
        showSparkles(treat.x);
      }

      scoreDisplay.textContent = score;
      window.setTimeout(() => treat.element.remove(), 200);

      if (score >= 100) {
        finishGame(true);
      } else if (score < 0) {
        finishGame(false);
      }
    }

    function showFloatingScore(x, text, kind) {
      const label = document.createElement("span");
      label.className = `jan03-floating-score ${kind}`;
      label.textContent = text;
      label.style.left = `${x}px`;
      label.style.top = `${playfield.clientHeight - 100}px`;
      feedbackLayer.appendChild(label);
      window.setTimeout(() => label.remove(), 850);
    }

    function showSparkles(x) {
      const sparkle = document.createElement("span");
      sparkle.className = "jan03-catch-sparkle";
      sparkle.textContent = "✦";
      sparkle.style.left = `${x}px`;
      sparkle.style.top = `${playfield.clientHeight - 115}px`;
      feedbackLayer.appendChild(sparkle);
      window.setTimeout(() => sparkle.remove(), 700);
    }
  }

  function finishGame(won) {
    if (!gameActive) return;

    gameActive = false;
    stopGame();

    const message = root.querySelector("#jan03GameMessage");
    const actions = root.querySelector("#jan03EndActions");
    const playfield = root.querySelector("#jan03Playfield");

    if (message) {
      message.textContent = won
        ? "A basket full of sweetness—and a perfect score!"
        : "The sugar rush is over. Fancy another try?";
    }

    if (playfield && !won) {
      playfield.classList.add("jan03-game-over");
    }

    if (!actions) return;

    const playAgain = document.createElement("button");
    playAgain.type = "button";
    playAgain.className = "action-button";
    playAgain.textContent = "Play Again";
    playAgain.addEventListener("click", startTreatGame);

    const saveMemory = document.createElement("button");
    saveMemory.type = "button";
    saveMemory.className = "action-button jan03-save-button";
    saveMemory.textContent = "Save Memory";
    saveMemory.addEventListener("click", () => {
      onComplete({ result: won ? "win" : "loss" });
    });

    actions.replaceChildren(playAgain, saveMemory);
  }

  function resetWordle() {
    guesses = [];
    answer = randomItem(DESSERT_WORDS_JAN03);
    renderWordle();
  }

  function stopGame() {
    gameActive = false;

    if (animationId !== null) {
      window.cancelAnimationFrame(animationId);
      animationId = null;
    }

    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }

    if (keyHandler !== null) {
      window.removeEventListener("keydown", keyHandler);
      keyHandler = null;
    }
  }

  function returnToCalendar() {
    stopGame();
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function isValidDessertGuess(word) {
  return new Set([
    ...DESSERT_WORDS_JAN03,
    "HONEY",
    "CREAM",
    "SWEET",
    "FLAKE",
    "FRUIT",
    "CANDY",
    "BREAD",
    "PLATE",
    "BAKES"
  ]).has(word);
}

function getTileStatuses(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Mark correct-position letters first for repeated-letter accuracy.
  [...guess].forEach((letter, index) => {
    if (letter === target[index]) {
      result[index] = "correct";
      remaining[index] = null;
    }
  });

  // Mark other letters that appear elsewhere in the answer.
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
  button.className = "action-button jan03-next-button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  container.querySelector(".jan03-card").appendChild(button);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}
