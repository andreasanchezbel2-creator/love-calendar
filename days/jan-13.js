const SKY_WORDS_JAN13 = ["FLOAT", "BREEZ", "WINDS", "DRIFT", "CLOUD", "SKYLY"];
const HANGMAN_PHRASES_JAN13 = [
  "SKY HIGH",
  "CLOUD NINE",
  "FLY AWAY",
  "CAT UP",
  "BREEZE BY"
];
const MAX_WRONG_JAN13 = 7;

export function renderJanuary13(root, onComplete) {
  let answer = randomItemJan13(SKY_WORDS_JAN13);
  let guesses = [];
  let phrase = randomItemJan13(HANGMAN_PHRASES_JAN13);
  let usedLetters = new Set();
  let wrongGuesses = 0;
  let gameOver = false;

  renderWordle();

  function renderWordle() {
    root.innerHTML = `
      <section class="panel jan13-panel">
        <button class="back-button" id="jan13Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan13-card">
          <p class="jan13-eyebrow">JANUARY 13 · A LITTLE SKYWARD ADVENTURE</p>
          <h2>Sky High: Balloon Cat Hangman</h2>
          <p>Guess the five-letter sky word in six tries to meet the balloon cat.</p>

          <form id="jan13WordleForm" class="jan13-wordle-form">
            <label for="jan13Guess"><b>Your five-letter guess</b></label>
            <div class="jan13-input-row">
              <input
                id="jan13Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter sky or weather word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan13-wordle-board" id="jan13WordleBoard" aria-live="polite"></div>
          <p class="jan13-message" id="jan13WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan13Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan13WordleForm");
    const input = root.querySelector("#jan13Guess");
    const board = root.querySelector("#jan13WordleBoard");
    const message = root.querySelector("#jan13WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();
      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!SKY_WORDS_JAN13.includes(guess)) {
        message.textContent = "Try FLOAT, BREEZ, WINDS, DRIFT, CLOUD, or SKYLY.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "You found the sky word. A little cat needs your help!";
        addButton("Meet the Balloon Cat", startHangman);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The word was ${answer}. Try again to reach the clouds.`;
        addButton("Play Wordle Again", resetWordle);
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
      row.className = "jan13-wordle-row";
      const statuses = getTileStatusesJan13(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan13-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemJan13(SKY_WORDS_JAN13);
    guesses = [];
    renderWordle();
  }

  function startHangman() {
    phrase = randomItemJan13(HANGMAN_PHRASES_JAN13);
    usedLetters = new Set();
    wrongGuesses = 0;
    gameOver = false;

    root.innerHTML = `
      <section class="panel jan13-panel">
        <button class="back-button" id="jan13Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan13-card jan13-hangman-card">
          <p class="jan13-eyebrow">PART 2 · BALLOON CAT RESCUE</p>
          <h2>Balloon Cat Hangman</h2>
          <p>Guess the phrase before the balloons carry the cat away.</p>

          <div class="jan13-rescue-stats">
            <span>Wrong guesses: <b id="jan13WrongCount">0</b> / ${MAX_WRONG_JAN13}</span>
            <span id="jan13Status" aria-live="polite">Choose a letter to begin.</span>
          </div>

          <div class="jan13-sky-scene" id="jan13SkyScene">
            <svg class="jan13-gallows" viewBox="0 0 220 200" aria-hidden="true">
              <path class="jan13-gallows-part" data-part="1" d="M20 185H150"/>
              <path class="jan13-gallows-part" data-part="2" d="M55 185V20H150"/>
              <path class="jan13-gallows-part" data-part="3" d="M150 20V45"/>
              <circle class="jan13-gallows-part" data-part="4" cx="150" cy="59" r="14"/>
              <path class="jan13-gallows-part" data-part="5" d="M150 73V122"/>
              <path class="jan13-gallows-part" data-part="6" d="M150 87L128 108M150 87L172 108"/>
              <path class="jan13-gallows-part" data-part="7" d="M150 122L132 153M150 122L168 153"/>
            </svg>

            <div class="jan13-balloon-cluster" id="jan13Balloons" aria-label="Seven balloons remain">
              ${Array.from({ length: MAX_WRONG_JAN13 }, (_, index) => `
                <span class="jan13-balloon jan13-balloon-${index + 1}" data-balloon="${index + 1}">
                  <span class="jan13-balloon-knot"></span>
                  <span class="jan13-balloon-string"></span>
                </span>
              `).join("")}
            </div>

            <svg class="jan13-cat" id="jan13Cat" viewBox="0 0 160 130"
                 role="img" aria-label="A cat sitting on a small basket">
              <path d="M45 98Q80 75 115 98L108 122H52Z" fill="#b77a58" stroke="#774b3a" stroke-width="4"/>
              <path d="M54 91Q35 69 47 42L65 54Q80 47 95 54L113 42Q125 70 106 91Z"
                    fill="#e3b888" stroke="#76533f" stroke-width="4" stroke-linejoin="round"/>
              <path d="M51 54L52 31L69 48M92 48L109 31L111 57"
                    fill="#e3b888" stroke="#76533f" stroke-width="4" stroke-linejoin="round"/>
              <path d="M56 37L60 48M103 38L99 49" stroke="#c77c79" stroke-width="4" stroke-linecap="round"/>
              <ellipse cx="68" cy="67" rx="4" ry="6" fill="#3c3935"/>
              <ellipse cx="92" cy="67" rx="4" ry="6" fill="#3c3935"/>
              <path d="M76 77L80 80L84 77M80 80V85M80 85Q74 91 69 85M80 85Q86 91 91 85"
                    fill="none" stroke="#76533f" stroke-width="2.5" stroke-linecap="round"/>
              <path d="M62 80L40 76M62 85L40 88M98 80L120 76M98 85L120 88"
                    stroke="#76533f" stroke-width="2" stroke-linecap="round"/>
              <path d="M106 94Q129 91 126 78" fill="none" stroke="#76533f" stroke-width="5" stroke-linecap="round"/>
            </svg>
          </div>

          <div class="jan13-phrase" id="jan13Phrase" aria-label="Secret phrase"></div>

          <div class="jan13-used-area">
            <b>Used Letters:</b>
            <span id="jan13UsedLetters">None yet</span>
          </div>

          <div class="jan13-keyboard" id="jan13Keyboard" aria-label="Letter keyboard"></div>
          <p class="jan13-message" id="jan13HangmanMessage" aria-live="polite"></p>
          <div class="jan13-result-actions" id="jan13ResultActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan13Back").addEventListener("click", returnToCalendar);
    drawPhrase();
    drawKeyboard();
  }

  function drawPhrase() {
    const phraseElement = root.querySelector("#jan13Phrase");
    if (!phraseElement) return;

    phraseElement.replaceChildren();

    [...phrase].forEach(character => {
      if (character === " ") {
        const space = document.createElement("span");
        space.className = "jan13-word-space";
        space.setAttribute("aria-hidden", "true");
        phraseElement.appendChild(space);
        return;
      }

      const tile = document.createElement("span");
      tile.className = "jan13-phrase-letter";
      tile.textContent = usedLetters.has(character) ? character : "";
      tile.setAttribute("aria-label", usedLetters.has(character) ? character : "blank");
      phraseElement.appendChild(tile);
    });
  }

  function drawKeyboard() {
    const keyboard = root.querySelector("#jan13Keyboard");
    if (!keyboard) return;

    keyboard.replaceChildren();

    "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(letter => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "jan13-key";
      button.textContent = letter;
      button.disabled = usedLetters.has(letter) || gameOver;
      button.setAttribute("aria-label", `Guess ${letter}`);

      if (usedLetters.has(letter)) {
        button.classList.add(phrase.includes(letter) ? "jan13-key-correct" : "jan13-key-wrong");
      }

      button.addEventListener("click", () => guessLetter(letter));
      keyboard.appendChild(button);
    });
  }

  function guessLetter(letter) {
    if (gameOver || usedLetters.has(letter)) return;

    usedLetters.add(letter);

    if (!phrase.includes(letter)) {
      wrongGuesses++;
      popBalloon(wrongGuesses);
      drawGallows();
      root.querySelector("#jan13WrongCount").textContent = wrongGuesses;
      root.querySelector("#jan13Status").textContent = "That letter isn’t in the phrase.";
      playBalloonPopJan13();
    } else {
      root.querySelector("#jan13Status").textContent = "Good guess. The cat is still safe.";
    }

    drawPhrase();
    drawKeyboard();

    if ([...phrase].every(character => character === " " || usedLetters.has(character))) {
      finishHangman(true);
    } else if (wrongGuesses >= MAX_WRONG_JAN13) {
      finishHangman(false);
    }
  }

  function drawGallows() {
    root.querySelectorAll(".jan13-gallows-part").forEach(part => {
      const partNumber = Number(part.dataset.part);
      if (partNumber <= wrongGuesses) part.classList.add("jan13-gallows-visible");
    });
  }

  function popBalloon(number) {
    const balloon = root.querySelector(`[data-balloon="${number}"]`);
    if (!balloon) return;

    balloon.classList.add("jan13-balloon-popped");
    const scene = root.querySelector("#jan13SkyScene");
    const pop = document.createElement("span");
    pop.className = "jan13-pop-burst";
    pop.textContent = "";
    balloon.appendChild(pop);

    window.setTimeout(() => pop.remove(), 500);

    if (scene) {
      scene.setAttribute("aria-label", `${MAX_WRONG_JAN13 - number} balloons remain`);
    }
  }

  function finishHangman(won) {
    gameOver = true;
    drawKeyboard();

    const status = root.querySelector("#jan13Status");
    const message = root.querySelector("#jan13HangmanMessage");
    const scene = root.querySelector("#jan13SkyScene");

    if (won) {
      status.textContent = "Rescue complete!";
      message.textContent = "You saved the cat! The phrase was “" + phrase + "”.";
      scene.classList.add("jan13-cat-safe");
      dropConfetti();
    } else {
      status.textContent = "The balloons are gone.";
      message.textContent = "The cat drifted away... The phrase was “" + phrase + "”.";
      scene.classList.add("jan13-cat-away");
    }

    const actions = root.querySelector("#jan13ResultActions");
    actions.innerHTML = `
      <button class="action-button" id="jan13PlayAgain" type="button">Play Again</button>
      <button class="action-button jan13-save-button" id="jan13Save" type="button">Save Memory</button>
    `;

    actions.querySelector("#jan13PlayAgain").addEventListener("click", startHangman);
    actions.querySelector("#jan13Save").addEventListener("click", () => {
      onComplete({ result: won ? "win" : "loss" });
    });
  }

  function dropConfetti() {
    const card = root.querySelector(".jan13-hangman-card");
    if (!card) return;

    for (let index = 0; index < 20; index++) {
      const piece = document.createElement("span");
      piece.className = `jan13-confetti jan13-confetti-${index % 5}`;
      piece.style.left = `${Math.random() * 96}%`;
      piece.style.animationDelay = `${Math.random() * 1.1}s`;
      card.appendChild(piece);
      window.setTimeout(() => piece.remove(), 3000);
    }
  }

  function addButton(text, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button jan13-next-button";
    button.textContent = text;
    button.addEventListener("click", callback);
    root.querySelector(".jan13-card").appendChild(button);
  }

  function returnToCalendar() {
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function getTileStatusesJan13(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Exact matches first, so repeated letters are scored correctly.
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

function randomItemJan13(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function playBalloonPopJan13() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(420, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(110, context.currentTime + 0.09);
    gain.gain.setValueAtTime(0.07, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.11);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.11);
    oscillator.onended = () => context.close();
  } catch {
    // Audio is optional; the game works if the browser blocks sound.
  }
}
