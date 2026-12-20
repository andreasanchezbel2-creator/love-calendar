const BOBA_WORDS_DEC24 = [
  "MATCH",
  "PEARL",
  "SYRUP",
  "CREAM",
  "SUGAR",
  "JUICE",
  "TASTE",
  "SMELL",
  "BOWLS",
  "CUPPA",
  "LATTE",
  "MOCHA",
  "MILKS",
  "SODAS",
  "WATER",
  "TEAIS"
];

const BOBA_ORDER_DEC24 = [
  { name: "Green Tea", ingredient: "tea", color: "#739367" },
  { name: "Milk", ingredient: "milk", color: "#fff1d5" },
  { name: "Pearls", ingredient: "pearls", color: "#3b2926" },
  { name: "Syrup", ingredient: "syrup", color: "#bf704b" },
  { name: "Ice", ingredient: "ice", color: "#d9f1ed" }
];

const BOBA_INGREDIENTS_DEC24 = [
  { id: "tea", name: "Tea", description: "Fresh green tea" },
  { id: "milk", name: "Milk", description: "Creamy milk" },
  { id: "pearls", name: "Pearls", description: "Tapioca pearls" },
  { id: "syrup", name: "Syrup", description: "Brown sugar syrup" },
  { id: "ice", name: "Ice", description: "Chilled ice" }
];

export function renderDecember24(root, onComplete) {
  let answer = randomBobaWord();
  let guesses = [];

  renderWordle();

  function renderWordle() {
    root.innerHTML = `
      <section class="panel dec24-panel">
        <button class="back-button" id="dec24Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec24-card">
          <p class="dec24-eyebrow">DECEMBER 24 · A LITTLE BOBA MAGIC</p>
          <h2>Boba Wordle</h2>
          <p>Guess the five-letter drink or tea word in six tries.</p>

          <form class="dec24-wordle-form" id="dec24WordleForm">
            <label for="dec24Guess"><b>Your five-letter guess</b></label>
            <div class="dec24-input-row">
              <input
                id="dec24Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter drink or tea word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="dec24-wordle-board" id="dec24WordleBoard" aria-live="polite"></div>
          <p class="dec24-message" id="dec24WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#dec24Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#dec24WordleForm");
    const input = root.querySelector("#dec24Guess");
    const board = root.querySelector("#dec24WordleBoard");
    const message = root.querySelector("#dec24WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidBobaGuess(guess)) {
        message.textContent = "Try a drink, tea, or boba-related word.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Correct! Time to make a boba order.";
        addButton(root, "Start the boba order", renderAssemblyGame);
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
      row.className = "dec24-wordle-row";

      const statuses = getTileStatuses(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `dec24-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function renderAssemblyGame() {
    let orderIndex = 0;
    let mistakes = 0;
    let locked = false;

    root.innerHTML = `
      <section class="panel dec24-panel">
        <button class="back-button" id="dec24Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec24-card dec24-assembly-card">
          <p class="dec24-eyebrow">LEVEL 2 · BOBA BARISTA</p>
          <h2>One special order!</h2>

          <div class="dec24-order-card">
            <p class="dec24-order-label">CUSTOMER ORDER</p>
            <p class="dec24-order-name">Green Tea Boba</p>
            <ol class="dec24-order-list" id="dec24OrderList"></ol>
            <p class="dec24-order-hint">Add each ingredient in the order shown.</p>
          </div>

          <div class="dec24-cup" id="dec24Cup" aria-label="Your boba drink">
            <div class="dec24-cup-lid"></div>
            <div class="dec24-cup-straw"></div>
            <div class="dec24-cup-liquid" id="dec24Liquid"></div>
            <div class="dec24-cup-body"></div>
            <div class="dec24-cup-shine"></div>
            <div class="dec24-cup-label">BOBA<br>LOVE</div>
         </div>

         
          <p class="dec24-progress" id="dec24Progress">Ingredient 1 of ${BOBA_ORDER_DEC24.length}</p>
          <p class="dec24-mistakes">Mistakes: <b id="dec24Mistakes">0</b> / 3</p>
          <p class="dec24-message" id="dec24AssemblyMessage" aria-live="polite">
            Choose the first ingredient on the order card.
          </p>

          <div class="dec24-ingredient-list" id="dec24IngredientList"></div>
        </div>
      </section>
    `;

    root.querySelector("#dec24Back").addEventListener("click", returnToCalendar);

    const orderList = root.querySelector("#dec24OrderList");
    const ingredientList = root.querySelector("#dec24IngredientList");
    const cup = root.querySelector("#dec24Cup");
    const liquid = root.querySelector("#dec24Liquid");
    const message = root.querySelector("#dec24AssemblyMessage");
    const mistakeDisplay = root.querySelector("#dec24Mistakes");
    const progress = root.querySelector("#dec24Progress");

    BOBA_ORDER_DEC24.forEach((step, index) => {
      const item = document.createElement("li");
      item.textContent = step.name;
      item.dataset.step = index;
      orderList.appendChild(item);
    });

    BOBA_INGREDIENTS_DEC24.forEach(item => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "dec24-ingredient-button";
      button.innerHTML = `
        <span class="dec24-ingredient-art dec24-art-${item.id}">
          ${ingredientSvg(item.id)}
        </span>
        <span>${item.name}</span>
      `;
      button.setAttribute("aria-label", `Add ${item.name}`);
      button.addEventListener("click", () => {
        if (locked || orderIndex >= BOBA_ORDER_DEC24.length) return;

        const expected = BOBA_ORDER_DEC24[orderIndex];

        if (item.id !== expected.ingredient) {
          mistakes++;
          mistakeDisplay.textContent = mistakes;
          cup.classList.remove("dec24-cup-shake");
          void cup.offsetWidth;
          cup.classList.add("dec24-cup-shake");

          if (mistakes >= 3) {
            locked = true;
            message.textContent = "Order mixed up! Let's start this drink again.";
            showRestartButton();
          } else {
            message.textContent = "Oops! Try again.";
          }

          return;
        }

        orderList.children[orderIndex].classList.add("completed");
        pourIngredient(expected, liquid);
        orderIndex++;
        progress.textContent = orderIndex < BOBA_ORDER_DEC24.length
          ? `Ingredient ${orderIndex + 1} of ${BOBA_ORDER_DEC24.length}`
          : "Drink complete!";

        message.textContent = `${expected.name} added!`;

        if (orderIndex >= BOBA_ORDER_DEC24.length) {
          locked = true;
          window.setTimeout(showSuccess, 800);
        }
      });

      ingredientList.appendChild(button);
    });

    function showRestartButton() {
      const restart = document.createElement("button");
      restart.type = "button";
      restart.className = "action-button dec24-restart-button";
      restart.textContent = "Restart this order";
      restart.addEventListener("click", renderAssemblyGame);
      root.querySelector(".dec24-card").appendChild(restart);
    }
  }

  function pourIngredient(step, liquid) {
    const layer = document.createElement("div");
    layer.className = `dec24-pour-layer dec24-pour-${step.ingredient}`;
    layer.style.setProperty("--pour-color", step.color);
    layer.style.setProperty("--layer-index", String(orderIndexForColor(step)));
    liquid.appendChild(layer);

    const cup = root.querySelector("#dec24Cup");
    cup.classList.remove("dec24-cup-pour");
    void cup.offsetWidth;
    cup.classList.add("dec24-cup-pour");

    // A small, soft pour tone using Web Audio. It runs only after a user click.
    playPourSound();
  }

  function orderIndexForColor(step) {
    return BOBA_ORDER_DEC24.findIndex(
      item => item.ingredient === step.ingredient
    );
  }

  function showSuccess() {
    root.innerHTML = `
      <section class="panel dec24-panel">
        <button class="back-button" id="dec24Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec24-card dec24-success-card">
          <p class="dec24-eyebrow">FRESHLY MADE WITH LOVE</p>
          <div class="dec24-finished-cup" aria-hidden="true">
            ${cupIllustrationSvg()}
          </div>
          <h2>Perfect Boba!</h2>
          <p class="dec24-success-message">
            Perfect Boba! You made a happy customer. AND THAT INCLUDES ME.....but you already do soooo
          </p>
          <button class="action-button" id="dec24SaveMemory" type="button">
            Save this memory
          </button>
        </div>
      </section>
    `;

    root.querySelector("#dec24Back").addEventListener("click", returnToCalendar);
    root.querySelector("#dec24SaveMemory").addEventListener("click", onComplete);
  }

  function resetWordle() {
    guesses = [];
    answer = randomBobaWord();
    renderWordle();
  }

  function returnToCalendar() {
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function randomBobaWord() {
  return BOBA_WORDS_DEC24[
    Math.floor(Math.random() * BOBA_WORDS_DEC24.length)
  ];
}

function isValidBobaGuess(word) {
  return new Set([
    ...BOBA_WORDS_DEC24,
    "MILKY",
    "BLEND",
    "DRINK",
    "BREWS",
    "MUGGY",
    "STEEP",
    "HERBS",
    "HONEY",
    "WATER",
    "SWEET",
    "BROWN",
    "BUBBY"
  ]).has(word);
}

function getTileStatuses(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Mark exact matches first so repeated letters get accurate feedback.
  [...guess].forEach((letter, index) => {
    if (letter === target[index]) {
      result[index] = "correct";
      remaining[index] = null;
    }
  });

  // Mark remaining letters that appear elsewhere in the answer.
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
  button.className = "action-button dec24-next-button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  container.querySelector(".dec24-card").appendChild(button);
}

function playPourSound() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(560, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(330, context.currentTime + 0.13);
    gain.gain.setValueAtTime(0.045, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.16);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.17);
    oscillator.onended = () => context.close();
  } catch {
    // The visual pouring animation still works if audio is unavailable.
  }
}

function ingredientSvg(id) {
  const art = {
    tea: `
      <svg viewBox="0 0 72 72" aria-hidden="true">
        <path d="M36 60C14 48 14 27 36 10c22 17 22 38 0 50Z" fill="#62885d" stroke="#3c633f" stroke-width="3"/>
        <path d="M36 57c1-17 0-29 0-43m0 22L24 25m12 21 13-14" fill="none" stroke="#c4d7a2" stroke-width="3" stroke-linecap="round"/>
        <path d="M31 22c3 2 4 5 5 9m9 7c-3 2-5 5-6 8" fill="none" stroke="#e2edc9" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `,
    milk: `
      <svg viewBox="0 0 72 72" aria-hidden="true">
        <path d="M25 11h22v10l7 8v34H18V29l7-8V11Z" fill="#fff7e8" stroke="#b59a77" stroke-width="3" stroke-linejoin="round"/>
        <path d="M25 11h22v10H25z" fill="#f1ddbd" stroke="#b59a77" stroke-width="3"/>
        <path d="M23 39h26v15H23z" rx="3" fill="#d8e7d0"/>
        <path d="M29 46c5-6 10-6 15 0-5 6-10 6-15 0Z" fill="#79936a"/>
        <path d="M24 30h26" stroke="#d1b995" stroke-width="2"/>
      </svg>
    `,
    pearls: `
      <svg viewBox="0 0 72 72" aria-hidden="true">
        <path d="M14 40h44c-2 15-10 22-22 22S16 55 14 40Z" fill="#e8c5a8" stroke="#9f745b" stroke-width="3"/>
        <path d="M13 38h46" stroke="#8d604d" stroke-width="5" stroke-linecap="round"/>
        <circle cx="25" cy="34" r="8" fill="#382725" stroke="#211a19" stroke-width="2"/>
        <circle cx="40" cy="32" r="9" fill="#4a3029" stroke="#211a19" stroke-width="2"/>
        <circle cx="53" cy="35" r="7" fill="#382725" stroke="#211a19" stroke-width="2"/>
        <circle cx="39" cy="30" r="2" fill="#a67c65"/>
      </svg>
    `,
    syrup: `
      <svg viewBox="0 0 72 72" aria-hidden="true">
        <path d="M28 12h16v10l8 8v31H20V30l8-8V12Z" fill="#a95635" stroke="#713d2d" stroke-width="3" stroke-linejoin="round"/>
        <path d="M29 12h14v9H29z" fill="#d7b48d" stroke="#713d2d" stroke-width="3"/>
        <path d="M25 37h22v17H25z" fill="#c9784e"/>
        <path d="M29 42c4-5 9-5 14 0" fill="none" stroke="#f0bb8d" stroke-width="3" stroke-linecap="round"/>
        <path d="M34 28h5v5h-5z" fill="#f3d2a9"/>
      </svg>
    `,
    ice: `
      <svg viewBox="0 0 72 72" aria-hidden="true">
        <path d="m15 24 17-10 18 10v21L32 56 15 46V24Z" fill="#d9f3ee" stroke="#80b5ae" stroke-width="3" stroke-linejoin="round"/>
        <path d="m32 14 18 10-18 11-17-11m17 11v21m0-21 18-11" fill="none" stroke="#faffff" stroke-width="3" stroke-linejoin="round"/>
        <path d="m23 27 7-4m14 14-7 4" stroke="#a4d5cf" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `
  };

  return art[id];
}

function cupIllustrationSvg() {
  return `
    <svg viewBox="0 0 180 220" role="img" aria-label="Finished boba tea with pearls and straw">
      <defs>
        <linearGradient id="boba-cup" x1="0" x2="1">
          <stop offset="0" stop-color="#e5bb91"/>
          <stop offset=".45" stop-color="#fff0d8"/>
          <stop offset="1" stop-color="#c88f67"/>
        </linearGradient>
        <linearGradient id="boba-tea" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#79936c"/>
          <stop offset=".48" stop-color="#bd8a5f"/>
          <stop offset="1" stop-color="#55372d"/>
        </linearGradient>
      </defs>
      <path d="M104 12h13l-9 75h-13l9-75Z" fill="#bd7895" stroke="#8e526f" stroke-width="3"/>
      <path d="M37 53h106l-12 142c-1 10-8 16-17 16H66c-9 0-16-6-17-16L37 53Z" fill="url(#boba-cup)" stroke="#a57b5a" stroke-width="5" stroke-linejoin="round"/>
      <path d="M44 75h92l-8 104H52L44 75Z" fill="url(#boba-tea)" opacity=".92"/>
      <path d="M34 49h112v19H34z" rx="7" fill="#fff6e7" stroke="#a57b5a" stroke-width="4"/>
      <path d="M60 81c-5 27-4 59 1 88" fill="none" stroke="#fff8e8" stroke-width="8" stroke-linecap="round" opacity=".6"/>
      <g fill="#352522">
        <circle cx="70" cy="174" r="8"/><circle cx="93" cy="185" r="8"/>
        <circle cx="116" cy="173" r="8"/><circle cx="83" cy="157" r="8"/>
        <circle cx="108" cy="151" r="8"/>
      </g>
      <path d="M70 112h40" stroke="#f5dfc1" stroke-width="4" stroke-linecap="round" opacity=".7"/>
    </svg>
  `;
}
