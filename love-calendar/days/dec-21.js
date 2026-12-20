const PASTRY_WORDS_DEC21 = ["SCONE", "CREPE", "DOUGH"];

export function renderDecember21(root, onComplete) {
  let stage = "wordle";
  let wordleAnswer = randomPastryWord();
  let guesses = [];
  let bakeryRound = 1;
  let ovenPosition = 0;
  let ovenDirection = 1;
  let ovenTimer = null;
  let ovenSpeed = 18;

  renderWordle();

  function renderWordle() {
    stopOven();

    root.innerHTML = `
      <section class="panel dec21-panel">
        <button class="back-button" id="dec21Back" type="button">
          ← Calendar
        </button>

        <div class="game-card dec21-card">
          <p class="small">DECEMBER 21 · INK &amp; FLOUR</p>
          <h2>Pastry Wordle</h2>
          <p>Guess the five-letter pastry word in six tries.</p>

          <form class="dec21-wordle-form" id="dec21WordleForm">
            <label for="dec21Guess"><b>Your five-letter guess</b></label>
            <div class="dec21-input-row">
              <input
                id="dec21Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter pastry word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="dec21-wordle-board" id="dec21WordleBoard" aria-live="polite"></div>
          <p class="dec21-message" id="dec21WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#dec21Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#dec21WordleForm");
    const input = root.querySelector("#dec21Guess");
    const board = root.querySelector("#dec21WordleBoard");
    const message = root.querySelector("#dec21WordleMessage");
    const submitButton = form.querySelector("button");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!isValidPastryGuess(guess)) {
        message.textContent = "Try SCONE, CREPE, DOUGH, or a bakery word like BREAD or CAKES.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(board);

      if (guess === wordleAnswer) {
        form.hidden = true;
        message.textContent = "Correct! Now rush to the oven!";
        addContinueButton(root, "Start Bakery Rush", renderBakeryRush);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The pastry word was ${wordleAnswer}. Give it another try!`;
        addContinueButton(root, "Play Wordle again", resetWordle);
      } else {
        message.textContent = "Green is the right spot. Gold means the letter belongs elsewhere.";
      }
    });
  }

  function drawWordleBoard(board) {
    board.replaceChildren();

    guesses.forEach(guess => {
      const row = document.createElement("div");
      row.className = "dec21-wordle-row";
      const statuses = getPastryStatuses(guess, wordleAnswer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `dec21-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function renderBakeryRush() {
    stage = "bakery";
    stopOven();

    root.innerHTML = `
      <section class="panel dec21-panel">
        <button class="back-button" id="dec21Back" type="button">
          ← Calendar
        </button>

        <div class="game-card dec21-card dec21-bakery-card">
          <p class="small">THE OVEN IS HOT · ROUND <span id="dec21Round">1</span> OF 3</p>
          <h2>Bakery Rush</h2>
          <p>Pull out each croissant when the marker reaches the green zone!</p>

          <div class="dec21-oven" aria-label="Oven timing game">
            <div class="dec21-oven-glow"></div>
            <div class="dec21-oven-track">
              <div class="dec21-green-zone"></div>
              <div class="dec21-oven-marker" id="dec21Marker"></div>
            </div>
            <div class="dec21-oven-door">✦ &nbsp; OVEN &nbsp; ✦</div>
          </div>

          <p class="dec21-timer-hint">The marker is moving—time your pull!</p>
          <button class="action-button dec21-pull-button" id="dec21Pull" type="button">
            Pull out the croissant
          </button>
          <p class="dec21-message" id="dec21BakeryMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#dec21Back").addEventListener("click", returnToCalendar);

    const marker = root.querySelector("#dec21Marker");
    const roundLabel = root.querySelector("#dec21Round");
    const pullButton = root.querySelector("#dec21Pull");
    const message = root.querySelector("#dec21BakeryMessage");

    roundLabel.textContent = bakeryRound;
    ovenPosition = 0;
    ovenDirection = 1;
    ovenSpeed = 18 + (bakeryRound - 1) * 4;
    marker.style.left = `${ovenPosition}%`;

    ovenTimer = window.setInterval(() => {
      ovenPosition += ovenDirection * ovenSpeed * 0.04;

      if (ovenPosition >= 100) {
        ovenPosition = 100;
        ovenDirection = -1;
      } else if (ovenPosition <= 0) {
        ovenPosition = 0;
        ovenDirection = 1;
      }

      marker.style.left = `${ovenPosition}%`;
    }, 40);

    pullButton.addEventListener("click", () => {
      // Green timing zone is the middle of the track.
      const bakedJustRight = ovenPosition >= 42 && ovenPosition <= 58;

      if (bakedJustRight) {
        stopOven();
        pullButton.disabled = true;
        pullButton.textContent = "Perfectly baked!";
        message.textContent = "Golden, flaky, and not a moment too soon!";

        window.setTimeout(() => {
          if (bakeryRound < 3) {
            bakeryRound++;
            renderBakeryRush();
          } else {
            renderCroissantReveal();
          }
        }, 900);
      } else {
        message.textContent =
          ovenPosition < 42
            ? "Not quite ready—wait for the green zone!"
            : "Too close to burning! Try again on the next pass.";
      }
    });
  }

  function renderCroissantReveal() {
    stage = "reveal";
    stopOven();

    root.innerHTML = `
      <section class="panel dec21-panel">
        <button class="back-button" id="dec21Back" type="button">
          ← Calendar
        </button>

        <div class="game-card dec21-card dec21-reveal-card">
          <p class="small">FRESH FROM THE OVEN</p>
          <div class="dec21-big-croissant" aria-label="A giant croissant">🥐</div>
          <h2>Hola, preciosa.</h2>
          <p class="dec21-love-note">
            hola preciosa, i guess you can say i'm all warmed up for you
          </p>
          <button class="action-button" id="dec21Save" type="button">
            Save this memory
          </button>
        </div>
      </section>
    `;

    root.querySelector("#dec21Back").addEventListener("click", returnToCalendar);
    root.querySelector("#dec21Save").addEventListener("click", onComplete);
  }

  function resetWordle() {
    guesses = [];
    wordleAnswer = randomPastryWord();
    renderWordle();
  }

  function stopOven() {
    if (ovenTimer !== null) {
      window.clearInterval(ovenTimer);
      ovenTimer = null;
    }
  }

  function returnToCalendar() {
    stopOven();
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function randomPastryWord() {
  return PASTRY_WORDS_DEC21[
    Math.floor(Math.random() * PASTRY_WORDS_DEC21.length)
  ];
}

function isValidPastryGuess(word) {
  const validWords = new Set([
    ...PASTRY_WORDS_DEC21,
    "BREAD", "CAKES", "BAGEL", "BUNNY", "SWEET",
    "SUGAR", "CREAM", "FLAKY", "TARTS", "PIECE",
    "FLOUR", "YEAST", "BAKER", "ICING"
  ]);

  return validWords.has(word);
}

function getPastryStatuses(guess, answer) {
  const result = Array(guess.length).fill("absent");
  const remaining = answer.split("");

  // Mark exact matches first.
  [...guess].forEach((letter, index) => {
    if (letter === answer[index]) {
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

function addContinueButton(root, text, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "action-button dec21-continue-button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  root.querySelector(".dec21-card").appendChild(button);
}
