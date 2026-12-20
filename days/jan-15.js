const NIGHT_WORDS_JAN15 = ["STARS", "LUNAR", "COMET", "NOCTU", "SKYLY"];

const CELESTIAL_PAIRS_JAN15 = [
  { id: "crescent", name: "Crescent moon" },
  { id: "star", name: "Star" },
  { id: "planet", name: "Ringed planet" },
  { id: "satellite", name: "Satellite" },
  { id: "comet", name: "Comet" },
  { id: "nebula", name: "Nebula" },
  { id: "moon", name: "Full moon" },
  { id: "cluster", name: "Star cluster" }
];

export function renderJanuary15(root, onComplete) {
  let answer = randomItemJan15(NIGHT_WORDS_JAN15);
  let guesses = [];
  let deck = [];
  let flippedCards = [];
  let matchedPairs = new Set();
  let moves = 0;
  let locked = false;
  let complete = false;
  let mismatchTimeout = null;

  renderWordle();

  function renderWordle() {
    root.innerHTML = `
      <section class="panel jan15-panel">
        <button class="back-button" id="jan15Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan15-card">
          <p class="jan15-eyebrow">JANUARY 15 · A QUIET JOURNEY THROUGH THE STARS</p>
          <h2>Starlight Match: Constellation Memory</h2>
          <p>Guess the five-letter night-sky word in six tries to unlock the constellations.</p>

          <form class="jan15-wordle-form" id="jan15WordleForm">
            <label for="jan15Guess"><b>Your five-letter guess</b></label>
            <div class="jan15-input-row">
              <input
                id="jan15Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter space or night word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan15-wordle-board" id="jan15WordleBoard" aria-live="polite"></div>
          <p class="jan15-message" id="jan15WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan15Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan15WordleForm");
    const input = root.querySelector("#jan15Guess");
    const board = root.querySelector("#jan15WordleBoard");
    const message = root.querySelector("#jan15WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();
      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!NIGHT_WORDS_JAN15.includes(guess)) {
        message.textContent = "Try STARS, LUNAR, COMET, NOCTU, or SKYLY.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "The night sky is yours to explore.";
        addWordleButton("Begin the Star Match", startMemoryGame);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The hidden word was ${answer}. Try again to unlock the sky.`;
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
      row.className = "jan15-wordle-row";
      const statuses = getTileStatusesJan15(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan15-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemJan15(NIGHT_WORDS_JAN15);
    guesses = [];
    renderWordle();
  }

  function startMemoryGame() {
    if (mismatchTimeout !== null) {
      window.clearTimeout(mismatchTimeout);
      mismatchTimeout = null;
    }

    deck = shuffleJan15(
      CELESTIAL_PAIRS_JAN15.flatMap(item => [
        { ...item, cardId: `${item.id}-a` },
        { ...item, cardId: `${item.id}-b` }
      ])
    );

    flippedCards = [];
    matchedPairs = new Set();
    moves = 0;
    locked = false;
    complete = false;

    renderMemoryGame();
  }

  function renderMemoryGame() {
    root.innerHTML = `
      <section class="panel jan15-panel jan15-night-panel">
        <button class="back-button" id="jan15Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan15-card jan15-memory-card">
          <p class="jan15-eyebrow">PART 2 · CONSTELLATION MEMORY</p>
          <h2>Find the Celestial Pairs</h2>
          <p>Flip two cards at a time. Match all eight pairs at your own pace.</p>

          <p class="jan15-move-counter" id="jan15Moves" aria-live="polite">Moves: 0</p>
          <div class="jan15-card-grid" id="jan15CardGrid" aria-label="Memory matching cards"></div>
          <p class="jan15-message" id="jan15MemoryMessage" aria-live="polite">
            Find a matching pair to begin.
          </p>
          <div class="jan15-result-actions" id="jan15ResultActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan15Back").addEventListener("click", returnToCalendar);

    const grid = root.querySelector("#jan15CardGrid");

    deck.forEach(card => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "jan15-memory-tile";
      button.dataset.cardId = card.cardId;
      button.dataset.pairId = card.id;
      button.setAttribute("aria-label", "Face-down star card");

      button.innerHTML = `
        <span class="jan15-card-inner">
          <span class="jan15-card-back" aria-hidden="true">
            <span class="jan15-back-star">✦</span>
          </span>
          <span class="jan15-card-front" aria-hidden="true">
            ${celestialSvgJan15(card.id)}
          </span>
        </span>
      `;

      button.addEventListener("click", () => flipCard(card, button));
      grid.appendChild(button);
    });
  }

  function flipCard(card, button) {
    if (locked || complete) return;
    if (button.classList.contains("jan15-flipped")) return;
    if (button.classList.contains("jan15-matched")) return;

    button.classList.add("jan15-flipped");
    button.setAttribute("aria-label", card.name);
    flippedCards.push({ card, button });

    if (flippedCards.length < 2) return;

    moves++;
    root.querySelector("#jan15Moves").textContent = `Moves: ${moves}`;

    const [first, second] = flippedCards;

    if (first.card.id === second.card.id) {
      matchedPairs.add(first.card.id);
      first.button.classList.add("jan15-matched");
      second.button.classList.add("jan15-matched");
      first.button.setAttribute("aria-label", `Matched ${first.card.name}`);
      second.button.setAttribute("aria-label", `Matched ${second.card.name}`);
      flippedCards = [];
      playMatchChimeJan15();

      root.querySelector("#jan15MemoryMessage").textContent =
        `${first.card.name} pair found.`;

      if (matchedPairs.size === CELESTIAL_PAIRS_JAN15.length) {
        finishMemoryGame();
      }

      return;
    }

    locked = true;
    root.querySelector("#jan15MemoryMessage").textContent =
      "Not a match. Take another look.";

    mismatchTimeout = window.setTimeout(() => {
      first.button.classList.remove("jan15-flipped");
      second.button.classList.remove("jan15-flipped");
      first.button.setAttribute("aria-label", "Face-down star card");
      second.button.setAttribute("aria-label", "Face-down star card");
      flippedCards = [];
      locked = false;
      mismatchTimeout = null;
      playMismatchSoundJan15();
    }, 1100);
  }

  function finishMemoryGame() {
    complete = true;
    root.querySelector(".jan15-memory-card").classList.add("jan15-all-matched");
    root.querySelector("#jan15MemoryMessage").textContent =
      "Every constellation found. The whole sky is shining for you.";
    addShootingStar();

    const actions = root.querySelector("#jan15ResultActions");
    actions.innerHTML = `
      <button class="action-button" id="jan15PlayAgain" type="button">Play Again</button>
      <button class="action-button jan15-save-button" id="jan15Save" type="button">
        Save Memory
      </button>
    `;

    actions.querySelector("#jan15PlayAgain").addEventListener("click", startMemoryGame);
    actions.querySelector("#jan15Save").addEventListener("click", () => {
      onComplete({ result: "win" });
    });
  }

  function addWordleButton(text, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button jan15-next-button";
    button.textContent = text;
    button.addEventListener("click", callback);
    root.querySelector(".jan15-card").appendChild(button);
  }

  function addShootingStar() {
    const card = root.querySelector(".jan15-memory-card");
    if (!card) return;

    const shootingStar = document.createElement("span");
    shootingStar.className = "jan15-shooting-star";
    shootingStar.setAttribute("aria-hidden", "true");
    card.appendChild(shootingStar);
    window.setTimeout(() => shootingStar.remove(), 1800);
  }

  function returnToCalendar() {
    if (mismatchTimeout !== null) {
      window.clearTimeout(mismatchTimeout);
      mismatchTimeout = null;
    }

    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function celestialSvgJan15(id) {
  const common = 'viewBox="0 0 64 64" role="img" focusable="false"';

  const drawings = {
    crescent: `
      <svg ${common} aria-label="Crescent moon">
        <circle cx="31" cy="32" r="21" fill="#f6d77d"/>
        <circle cx="42" cy="24" r="20" fill="#242d62"/>
        <circle cx="14" cy="15" r="2" fill="#fff1b4"/>
        <circle cx="51" cy="46" r="2" fill="#fff1b4"/>
      </svg>
    `,
    star: `
      <svg ${common} aria-label="Star">
        <path d="M32 5L38 24L58 24L42 36L48 56L32 44L16 56L22 36L6 24L26 24Z"
          fill="#f5d46e" stroke="#fff0ad" stroke-width="2" stroke-linejoin="round"/>
      </svg>
    `,
    planet: `
      <svg ${common} aria-label="Ringed planet">
        <ellipse cx="32" cy="34" rx="28" ry="10" fill="none" stroke="#d9b8f3" stroke-width="5" transform="rotate(-20 32 34)"/>
        <circle cx="32" cy="32" r="15" fill="#7d8de0"/>
        <path d="M21 28Q32 20 44 29M20 36Q31 43 44 35" fill="none" stroke="#b9c5ff" stroke-width="3"/>
      </svg>
    `,
    satellite: `
      <svg ${common} aria-label="Satellite">
        <path d="M24 25L40 41M28 20L44 36M20 28L36 44" stroke="#f2d879" stroke-width="3"/>
        <rect x="25" y="25" width="16" height="16" rx="3" fill="#d8c6a2" stroke="#fff0b4" stroke-width="2" transform="rotate(45 33 33)"/>
        <path d="M8 17L20 21L17 33L5 29ZM44 35L56 39L53 51L41 47Z" fill="#647bd0" stroke="#b9c9ff" stroke-width="2"/>
        <path d="M31 31L18 17M35 35L49 49" stroke="#f8e6a2" stroke-width="2"/>
      </svg>
    `,
    comet: `
      <svg ${common} aria-label="Comet">
        <path d="M12 49Q26 28 43 19" fill="none" stroke="#8bc7f1" stroke-width="8" stroke-linecap="round" opacity=".65"/>
        <path d="M18 53Q30 37 44 29" fill="none" stroke="#d6b5ef" stroke-width="5" stroke-linecap="round"/>
        <circle cx="47" cy="19" r="11" fill="#fff1b4"/>
        <circle cx="44" cy="16" r="4" fill="#fff"/>
      </svg>
    `,
    nebula: `
      <svg ${common} aria-label="Nebula">
        <path d="M13 31Q11 18 24 18Q29 6 41 15Q55 12 54 27Q62 36 49 43Q44 56 31 49Q18 56 15 44Q5 39 13 31Z" fill="#9a77d5"/>
        <path d="M20 34Q25 22 36 28Q43 21 49 32Q44 43 34 40Q26 46 20 34Z" fill="#e7a7d7"/>
        <circle cx="23" cy="23" r="2" fill="#fff3be"/>
        <circle cx="44" cy="44" r="2" fill="#fff3be"/>
      </svg>
    `,
    moon: `
      <svg ${common} aria-label="Full moon">
        <circle cx="32" cy="32" r="23" fill="#f4df9b" stroke="#fff1be" stroke-width="3"/>
        <circle cx="23" cy="25" r="4" fill="#d8c583"/>
        <circle cx="40" cy="36" r="5" fill="#d8c583"/>
        <circle cx="27" cy="43" r="3" fill="#d8c583"/>
      </svg>
    `,
    cluster: `
      <svg ${common} aria-label="Star cluster">
        <path d="M17 13L19 19L25 21L19 23L17 29L15 23L9 21L15 19Z" fill="#f4d56e"/>
        <path d="M44 10L47 19L56 22L47 25L44 34L41 25L32 22L41 19Z" fill="#fff0ad"/>
        <path d="M29 34L32 43L41 46L32 49L29 58L26 49L17 46L26 43Z" fill="#f4d56e"/>
        <circle cx="49" cy="47" r="2" fill="#c5b2f1"/>
        <circle cx="12" cy="42" r="2" fill="#c5b2f1"/>
      </svg>
    `
  };

  return drawings[id] || "";
}

function getTileStatusesJan15(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Exact matches first to handle repeated letters correctly.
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

function randomItemJan15(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffleJan15(items) {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] =
      [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled;
}

function playMatchChimeJan15() {
  playToneJan15(740, 0.11);
  window.setTimeout(() => playToneJan15(988, 0.12), 90);
}

function playMismatchSoundJan15() {
  playToneJan15(220, 0.12);
}

function playToneJan15(frequency, duration) {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    gain.gain.setValueAtTime(0.045, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      context.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
    oscillator.onended = () => context.close();
  } catch {
    // Sound is optional; the game remains playable without it.
  }
}
