const COOKING_WORDS_DEC22 = [
  "BASIL",
  "ONION",
  "BROTH",
  "CREAM",
  "SUGAR",
  "CURRY",
  "LEMON",
  "PASTA",
  "SAUCE",
  "TACO",
  "MINTY",
  "RICES"
];

const INGREDIENTS_DEC22 = [
  "tomato",
  "corn",
  "basil",
  "onion",
  "mushroom"
];

export function renderDecember22(root, onComplete) {
  let answer = randomCookingWord();
  let guesses = [];
  let timerId = null;
  let spawnId = null;
  let gameActive = false;
  let secondsLeft = 30;
  let tossed = 0;
  let burned = 0;
  let ingredientNumber = 0;

  renderWordle();

  function renderWordle() {
    stopGame();

    root.innerHTML = `
      <section class="panel dec22-panel">
        <button class="back-button" id="dec22Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec22-card">
          <p class="dec22-eyebrow">DECEMBER 22 · A LITTLE KITCHEN MAGIC</p>
          <h2>Pot Boiler</h2>
          <p>First, guess the five-letter ingredient word in six tries.</p>

          <form class="dec22-wordle-form" id="dec22WordleForm">
            <label for="dec22Guess"><b>Your five-letter guess</b></label>
            <div class="dec22-input-row">
              <input
                id="dec22Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter ingredient word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div
            class="dec22-wordle-board"
            id="dec22WordleBoard"
            aria-live="polite"
          ></div>
          <p class="dec22-message" id="dec22WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#dec22Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#dec22WordleForm");
    const input = root.querySelector("#dec22Guess");
    const board = root.querySelector("#dec22WordleBoard");
    const message = root.querySelector("#dec22WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidCookingGuess(guess)) {
        message.textContent = "Try an ingredient or kitchen word, such as BASIL, ONION, or SAUCE.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Perfect! The pot is ready for your ingredients.";
        addButton("Start Pot Boiler", startPotBoiler);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The hidden word was ${answer}. Try again!`;
        addButton("Play Wordle again", resetWordle);
      } else {
        message.textContent = "Green is the right spot. Yellow means the letter belongs elsewhere.";
      }
    });
  }

  function drawWordleBoard(board) {
    board.replaceChildren();

    guesses.forEach(guess => {
      const row = document.createElement("div");
      row.className = "dec22-wordle-row";

      const statuses = getTileStatuses(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `dec22-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function startPotBoiler() {
    stopGame();

    secondsLeft = 30;
    tossed = 0;
    burned = 0;
    ingredientNumber = 0;
    gameActive = true;

    root.innerHTML = `
      <section class="panel dec22-panel">
        <button class="back-button" id="dec22Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec22-card dec22-kitchen-card">
          <p class="dec22-eyebrow">LEVEL 2 · POT BOILER</p>
          <h2>Catch the falling ingredients!</h2>
          <p>Tap each ingredient before it reaches the bottom. Toss 15 into the pot before time runs out!</p>

          <div class="dec22-game-stats">
            <p class="dec22-score">Ingredients Tossed: <b id="dec22Score">0</b> / 15</p>
            <p class="dec22-burned">Burned: <b id="dec22Burned">0</b> / 5</p>
            <div class="dec22-clock" id="dec22Clock" aria-label="30 seconds remaining">30</div>
          </div>

          <div class="dec22-playfield" id="dec22Playfield">
            <div class="dec22-steam dec22-steam-one"></div>
            <div class="dec22-steam dec22-steam-two"></div>
            <div class="dec22-steam dec22-steam-three"></div>

            <div class="dec22-pot" aria-label="A large cooking pot">
              <div class="dec22-pot-rim"></div>
              <div class="dec22-pot-body">
                <div class="dec22-pot-highlight"></div>
                <div class="dec22-pot-belly"></div>
              </div>
              <div class="dec22-pot-handle dec22-pot-handle-left"></div>
              <div class="dec22-pot-handle dec22-pot-handle-right"></div>
              <div class="dec22-pot-foot dec22-pot-foot-left"></div>
              <div class="dec22-pot-foot dec22-pot-foot-right"></div>
            </div>

            <div class="dec22-splash-layer" id="dec22SplashLayer"></div>
          </div>

          <p class="dec22-instructions">Click or tap the falling illustrated ingredients to toss them in!</p>
          <p class="dec22-message" id="dec22GameMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    const playfield = root.querySelector("#dec22Playfield");
    const scoreDisplay = root.querySelector("#dec22Score");
    const burnedDisplay = root.querySelector("#dec22Burned");
    const clockDisplay = root.querySelector("#dec22Clock");
    const message = root.querySelector("#dec22GameMessage");

    root.querySelector("#dec22Back").addEventListener("click", returnToCalendar);

    timerId = window.setInterval(() => {
      secondsLeft--;
      clockDisplay.textContent = secondsLeft;
      clockDisplay.setAttribute("aria-label", `${secondsLeft} seconds remaining`);

      if (secondsLeft <= 0) {
        endGame(tossed >= 15);
      }
    }, 1000);

    spawnId = window.setInterval(() => {
      if (gameActive) spawnIngredient(playfield, scoreDisplay, burnedDisplay, message);
    }, 850);

    // Add the first ingredient immediately.
    spawnIngredient(playfield, scoreDisplay, burnedDisplay, message);
  }

  function spawnIngredient(playfield, scoreDisplay, burnedDisplay, message) {
    if (!gameActive) return;

    const ingredient = INGREDIENTS_DEC22[
      Math.floor(Math.random() * INGREDIENTS_DEC22.length)
    ];

    const item = document.createElement("button");
    const itemNumber = ingredientNumber++;
    const left = 8 + Math.random() * 84;
    const fallDuration = 3.2 + Math.random() * 1.4;

    item.type = "button";
    item.className = `dec22-ingredient dec22-ingredient-${ingredient}`;
    item.style.left = `${left}%`;
    item.style.setProperty("--fall-duration", `${fallDuration}s`);
    item.setAttribute("aria-label", `Toss the ${ingredient} into the pot`);
    item.innerHTML = ingredientSvg(ingredient);

    let handled = false;

    item.addEventListener("click", () => {
      if (!gameActive || handled) return;
      handled = true;

      tossed++;
      scoreDisplay.textContent = tossed;
      item.classList.add("dec22-ingredient-caught");
      showSplash(playfield, left, "+1");

      window.setTimeout(() => item.remove(), 350);

      if (tossed >= 15) {
        message.textContent = "Amazing cooking! You tossed in every ingredient we need.";
        endGame(true);
      }
    });

    item.addEventListener("animationend", () => {
      if (!gameActive || handled) return;
      handled = true;
      item.remove();

      burned++;
      burnedDisplay.textContent = burned;

      if (burned >= 5) {
        endGame(false);
      }
    }, { once: true });

    item.dataset.number = String(itemNumber);
    playfield.appendChild(item);
  }

  function showSplash(playfield, left, text) {
    const splash = document.createElement("span");
    splash.className = "dec22-splash";
    splash.textContent = text;
    splash.style.left = `${left}%`;
    playfield.appendChild(splash);

    window.setTimeout(() => splash.remove(), 800);
  }

  function endGame(won) {
    if (!gameActive) return;

    gameActive = false;
    stopGame();

    const playfield = root.querySelector("#dec22Playfield");
    const message = root.querySelector("#dec22GameMessage");

    if (playfield) {
      playfield.querySelectorAll(".dec22-ingredient").forEach(item => {
        item.disabled = true;
      });
    }

    if (won) {
      showSuccess();
    } else if (message) {
      message.textContent =
        secondsLeft <= 0
          ? `Time's up! You tossed ${tossed} ingredients. Give it another try!`
          : `Five ingredients burned! You tossed ${tossed}. Try again!`;

      addButton("Try Pot Boiler again", startPotBoiler);
    }
  }

  function showSuccess() {
    stopGame();

    root.innerHTML = `
      <section class="panel dec22-panel">
        <button class="back-button" id="dec22Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec22-card dec22-success-card">
          <p class="dec22-eyebrow">FRESH FROM THE POT</p>

          <div class="dec22-success-illustration" aria-hidden="true">
            ${potSvg()}
          </div>

          <h2>Bon Appétit!</h2>
          <p class="dec22-success-message">
            Bon Appétit! The meal is ready, and so am I.
          </p>

          <button class="action-button" id="dec22SaveMemory" type="button">
            Save this memory
          </button>
        </div>
      </section>
    `;

    root.querySelector("#dec22Back").addEventListener("click", returnToCalendar);
    root.querySelector("#dec22SaveMemory").addEventListener("click", onComplete);
  }

  function resetWordle() {
    guesses = [];
    answer = randomCookingWord();
    renderWordle();
  }

  function addButton(text, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button dec22-next-button";
    button.textContent = text;
    button.addEventListener("click", onClick);
    root.querySelector(".dec22-card").appendChild(button);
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

    gameActive = false;
  }

  function returnToCalendar() {
    stopGame();
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function randomCookingWord() {
  return COOKING_WORDS_DEC22[
    Math.floor(Math.random() * COOKING_WORDS_DEC22.length)
  ];
}

function isValidCookingGuess(word) {
  const validWords = new Set([
    ...COOKING_WORDS_DEC22,
    "BREAD",
    "FLAKE",
    "HERBS",
    "SPICE",
    "THYME",
    "STEWS",
    "ROAST",
    "OLIVE",
    "CHILI",
    "CHIVE",
    "CLOVE",
    "HONEY",
    "SALTY",
    "ZESTY"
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

function ingredientSvg(name) {
  const illustrations = {
    tomato: `
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <defs>
          <radialGradient id="tomato-red" cx="35%" cy="28%" r="70%">
            <stop offset="0" stop-color="#ff8c70"/>
            <stop offset=".5" stop-color="#e53c32"/>
            <stop offset="1" stop-color="#a81722"/>
          </radialGradient>
        </defs>
        <path d="M39 20C24 12 9 25 12 43c2 18 15 29 29 27 15-2 27-12 27-29 0-18-15-30-29-21Z" fill="url(#tomato-red)" stroke="#801b20" stroke-width="3"/>
        <path d="M39 23c-7-10-14-10-19-9 4 8 10 12 19 12-2-8 1-14 6-18 3 7 2 13-2 19 8-7 16-6 20-3-6 8-13 9-22 5" fill="#55833d" stroke="#36592c" stroke-width="2" stroke-linejoin="round"/>
        <path d="M24 32c-4 7-3 14 0 18" fill="none" stroke="#ffb19b" stroke-width="4" stroke-linecap="round" opacity=".7"/>
      </svg>
    `,
    corn: `
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <path d="M24 57C10 44 11 24 24 13c4 19 13 27 25 31C42 59 34 66 24 67Z" fill="#588a45" stroke="#365d35" stroke-width="3"/>
        <path d="M55 57c14-13 13-33 0-44-4 19-13 27-25 31 7 15 15 22 25 23Z" fill="#76a84b" stroke="#365d35" stroke-width="3"/>
        <rect x="25" y="12" width="30" height="56" rx="15" fill="#f4c844" stroke="#bb8422" stroke-width="3"/>
        <path d="M33 18v43M41 15v49M49 18v43" stroke="#ffed86" stroke-width="3" stroke-linecap="round"/>
        <path d="M31 26h1m9-5h1m7 8h1M32 39h1m9-4h1m7 9h1M33 52h1m9-4h1m7 9h1" stroke="#d99c24" stroke-width="4" stroke-linecap="round"/>
      </svg>
    `,
    basil: `
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <path d="M40 69C17 58 9 42 17 26c5-10 16-13 23-4 7-15 23-12 26 2 4 20-9 37-26 45Z" fill="#5f9b51" stroke="#356a3c" stroke-width="3"/>
        <path d="M40 68c0-19 0-36 1-49M40 51 22 34m18 23 20-24" fill="none" stroke="#c4da8d" stroke-width="3" stroke-linecap="round"/>
        <path d="M27 29c4 0 7 2 9 6m16 11c-3 1-6 4-8 7" fill="none" stroke="#e1edb8" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `,
    onion: `
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <path d="M40 12c2 8 9 10 18 20 12 14 7 35-18 40C15 67 10 46 22 32c8-10 16-12 18-20Z" fill="#f5e8c8" stroke="#a88965" stroke-width="3"/>
        <path d="M40 13c-2 12-1 19 0 26 2 11 0 21 0 32M28 28c7 8 9 20 8 38m16-38c-7 8-9 20-8 38" fill="none" stroke="#d3bd98" stroke-width="2"/>
        <path d="M40 13c-6-6-7-10-6-13m7 13c4-7 7-10 12-11" fill="none" stroke="#7a684b" stroke-width="4" stroke-linecap="round"/>
      </svg>
    `,
    mushroom: `
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <path d="M30 42c1 7-1 11-4 17-3 7 0 12 14 12s17-5 14-12c-3-6-5-10-4-17Z" fill="#f4e7d4" stroke="#947b67" stroke-width="3"/>
        <path d="M10 39C12 22 24 11 40 11s28 11 30 28c-10 7-50 7-60 0Z" fill="#936041" stroke="#593a2d" stroke-width="3"/>
        <path d="M20 34c5-11 12-15 21-16" fill="none" stroke="#c28b62" stroke-width="4" stroke-linecap="round"/>
        <path d="M24 45c9 5 23 5 32 0" fill="none" stroke="#d4b697" stroke-width="2"/>
      </svg>
    `
  };

  return illustrations[name];
}

function potSvg() {
  return `
    <svg viewBox="0 0 240 190" role="img" aria-label="Illustration of a cooking pot">
      <defs>
        <linearGradient id="success-pot" x1="0" x2="1">
          <stop offset="0" stop-color="#57413a"/>
          <stop offset=".25" stop-color="#9b7255"/>
          <stop offset=".55" stop-color="#d5a475"/>
          <stop offset="1" stop-color="#5d4036"/>
        </linearGradient>
        <linearGradient id="success-soup" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#f3ad52"/>
          <stop offset="1" stop-color="#bc4d2e"/>
        </linearGradient>
      </defs>
      <path d="M41 60h158l-12 98c-2 17-15 26-30 26H83c-15 0-28-9-30-26L41 60Z" fill="url(#success-pot)" stroke="#392a25" stroke-width="7" stroke-linejoin="round"/>
      <path d="M43 68h154" stroke="#efd0a3" stroke-width="8" stroke-linecap="round"/>
      <path d="M52 76h136l-7 43H59Z" fill="url(#success-soup)"/>
      <path d="M28 77H11V56h37m173 21h-17V56h-37" fill="none" stroke="#514039" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M83 45c-10-13 11-18 2-32m38 33c-10-13 11-18 2-32m37 32c-10-13 11-18 2-32" fill="none" stroke="#d9789b" stroke-width="7" stroke-linecap="round" opacity=".8"/>
      <circle cx="91" cy="94" r="7" fill="#76924c"/>
      <circle cx="131" cy="104" r="8" fill="#f3d483"/>
      <circle cx="162" cy="91" r="6" fill="#8fa256"/>
    </svg>
  `;
}
