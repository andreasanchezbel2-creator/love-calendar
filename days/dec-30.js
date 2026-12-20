const BIRD_WORDS_DEC30 = [
  "ROBIN",
  "FINCH",
  "CHIRP",
  "WINGY",
  "FLAPP",
  "NESTY",
  "EGGSY"
];

const RHYTHM_NOTES_DEC30 = ["♩", "♪", "♫", "♪"];

export function renderDecember30(root, onComplete) {
  let answer = randomItem(BIRD_WORDS_DEC30);
  let guesses = [];
  let animationId = null;
  let spawnTimer = null;
  let gameActive = false;
  let keyHandler = null;
  let pointerHandler = null;

  renderWordle();

  function renderWordle() {
    stopGame();

    root.innerHTML = `
      <section class="panel dec30-panel">
        <button class="back-button" id="dec30Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec30-card">
          <p class="dec30-eyebrow">DECEMBER 30 · A LITTLE MORNING MUSIC</p>
          <h2>Bird Wordle</h2>
          <p>Guess the five-letter bird or birding word in six tries.</p>

          <form class="dec30-wordle-form" id="dec30WordleForm">
            <label for="dec30Guess"><b>Your five-letter guess</b></label>
            <div class="dec30-input-row">
              <input
                id="dec30Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter bird-related word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="dec30-wordle-board" id="dec30WordleBoard" aria-live="polite"></div>
          <p class="dec30-message" id="dec30WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#dec30Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#dec30WordleForm");
    const input = root.querySelector("#dec30Guess");
    const board = root.querySelector("#dec30WordleBoard");
    const message = root.querySelector("#dec30WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidBirdGuess(guess)) {
        message.textContent = "Try a bird word such as ROBIN, FINCH, or CHIRP.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "You found the word! Now catch the morning rhythm.";
        addButton(root, "Start Rhythm Tap", startRhythmGame);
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
      row.className = "dec30-wordle-row";
      const statuses = getTileStatuses(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `dec30-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function startRhythmGame() {
    stopGame();

    root.innerHTML = `
      <section class="panel dec30-panel">
        <button class="back-button" id="dec30Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec30-card dec30-rhythm-card">
          <p class="dec30-eyebrow">PART 2 · MORNING CHORUS</p>
          <h2>Rhythm Tap</h2>
          <p>Tap when a note reaches the glowing catch zone. Aim for 150 points in 45 seconds.</p>

          <div class="dec30-rhythm-stats">
            <p>Score: <b id="dec30Score">0</b> / 150</p>
            <p>Combo: <b id="dec30Combo">0</b></p>
            <p class="dec30-rhythm-clock"><b id="dec30Clock">45</b>s</p>
          </div>

          <div
            class="dec30-rhythm-stage"
            id="dec30RhythmStage"
            role="button"
            tabindex="0"
            aria-label="Rhythm game. Tap or press Space or Enter when a note reaches the catch zone."
          >
            <div class="dec30-mist dec30-mist-one"></div>
            <div class="dec30-mist dec30-mist-two"></div>
            <div class="dec30-dawn-sun"></div>
            <div class="dec30-bird-wire"></div>
            <div class="dec30-bird-silhouette bird-one">⌁</div>
            <div class="dec30-bird-silhouette bird-two">⌁</div>

            <div class="dec30-lanes" id="dec30Lanes">
              <div class="dec30-lane" data-lane="0"></div>
              <div class="dec30-lane" data-lane="1"></div>
              <div class="dec30-lane" data-lane="2"></div>
              <div class="dec30-lane" data-lane="3"></div>
            </div>

            <div class="dec30-catch-zone" id="dec30CatchZone">
              <span>✦</span><span>✦</span><span>✦</span><span>✦</span>
            </div>

            <div class="dec30-ripple-layer" id="dec30RippleLayer"></div>

            <div class="dec30-start-overlay" id="dec30StartOverlay">
              <div class="dec30-start-card">
                <p class="dec30-start-notes">♪ ♫ ♩</p>
                <h3>Ready for the chorus?</h3>
                <p>Tap when the falling notes reach the golden line.</p>
                <button class="action-button" id="dec30Start" type="button">
                  Start the music
                </button>
              </div>
            </div>
          </div>

          <p class="dec30-combo-message" id="dec30ComboMessage" aria-live="polite">
            Tap the playfield when a note reaches the catch zone.
          </p>
          <p class="dec30-message" id="dec30GameMessage" aria-live="polite"></p>
          <div class="dec30-end-actions" id="dec30EndActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#dec30Back").addEventListener("click", returnToCalendar);

    const stage = root.querySelector("#dec30RhythmStage");
    const lanes = [...root.querySelectorAll(".dec30-lane")];
    const startOverlay = root.querySelector("#dec30StartOverlay");
    const scoreDisplay = root.querySelector("#dec30Score");
    const comboDisplay = root.querySelector("#dec30Combo");
    const clockDisplay = root.querySelector("#dec30Clock");
    const comboMessage = root.querySelector("#dec30ComboMessage");
    const gameMessage = root.querySelector("#dec30GameMessage");
    const endActions = root.querySelector("#dec30EndActions");
    const rippleLayer = root.querySelector("#dec30RippleLayer");

    let notes = [];
    let score = 0;
    let combo = 0;
    let secondsLeft = 45;
    let startTime = 0;
    let lastFrameTime = 0;
    let nextNoteTime = 0;
    let noteSequence = 0;
    let missFlashTimeout = null;

    const noteFallTime = 2300;
    const catchPosition = 0.82;
    const perfectWindow = 120;
    const goodWindow = 270;

    function begin() {
      if (gameActive) return;

      gameActive = true;
      score = 0;
      combo = 0;
      secondsLeft = 45;
      notes = [];
      noteSequence = 0;
      startTime = performance.now();
      lastFrameTime = 0;
      nextNoteTime = startTime + 450;

      scoreDisplay.textContent = "0";
      comboDisplay.textContent = "0";
      clockDisplay.textContent = "45";
      comboMessage.textContent = "Listen to the morning chorus!";
      gameMessage.textContent = "";
      endActions.replaceChildren();
      startOverlay.hidden = true;

      spawnTimer = window.setInterval(() => {
        if (!gameActive) return;

        secondsLeft = Math.max(0, 45 - Math.floor((performance.now() - startTime) / 1000));
        clockDisplay.textContent = secondsLeft;

        if (secondsLeft <= 0) {
          finishGame(score >= 150);
        }
      }, 100);

      animationId = window.requestAnimationFrame(frame);
    }

    function spawnNote(now) {
      const laneIndex = Math.floor(Math.random() * lanes.length);
      const noteElement = document.createElement("span");

      noteElement.className = "dec30-falling-note";
      noteElement.textContent = RHYTHM_NOTES_DEC30[noteSequence % RHYTHM_NOTES_DEC30.length];
      noteElement.dataset.noteId = String(noteSequence);
      noteElement.style.setProperty("--note-duration", `${noteFallTime}ms`);

      const note = {
        id: noteSequence++,
        lane: laneIndex,
        element: noteElement,
        spawnTime: now,
        hit: false,
        missed: false
      };

      notes.push(note);
      lanes[laneIndex].appendChild(noteElement);
    }

    function frame(now) {
      if (!gameActive) return;

      if (!lastFrameTime) lastFrameTime = now;

      if (now >= nextNoteTime) {
        spawnNote(now);
        nextNoteTime = now + 640 + Math.random() * 180;
      }

      const stageHeight = stage.clientHeight;
      const targetY = stageHeight * catchPosition;

      notes.forEach(note => {
        if (note.hit || note.missed) return;

        const progress = (now - note.spawnTime) / noteFallTime;
        const y = progress * stageHeight;
        note.element.style.top = `${y}px`;

        if (y > targetY + 24) {
          note.missed = true;
          note.element.classList.add("dec30-note-missed");
          combo = 0;
          comboDisplay.textContent = combo;
          comboMessage.textContent = "Missed a beat—find the rhythm again.";
          stage.classList.add("dec30-miss-flash");

          window.setTimeout(() => {
            stage.classList.remove("dec30-miss-flash");
          }, 180);

          window.setTimeout(() => note.element.remove(), 250);
        }
      });

      notes = notes.filter(note => !note.missed && !note.hit);

      if (score >= 150) {
        finishGame(true);
        return;
      }

      lastFrameTime = now;
      animationId = window.requestAnimationFrame(frame);
    }

    function tap() {
      if (!gameActive) return;

      const now = performance.now();
      const stageHeight = stage.clientHeight;
      const targetY = stageHeight * catchPosition;

      let bestNote = null;
      let bestDistance = Infinity;

      notes.forEach(note => {
        if (note.hit || note.missed) return;

        const y = ((now - note.spawnTime) / noteFallTime) * stageHeight;
        const distance = Math.abs(y - targetY);

        if (distance < bestDistance) {
          bestDistance = distance;
          bestNote = note;
        }
      });

      if (!bestNote || bestDistance > goodWindow) {
        combo = 0;
        comboDisplay.textContent = combo;
        comboMessage.textContent = "A little early or late—keep listening.";
        stage.classList.add("dec30-miss-flash");

        window.clearTimeout(missFlashTimeout);
        missFlashTimeout = window.setTimeout(() => {
          stage.classList.remove("dec30-miss-flash");
        }, 180);

        return;
      }

      bestNote.hit = true;
      bestNote.element.classList.add("dec30-note-hit");

      const points = bestDistance <= perfectWindow ? 10 : 5;
      const hitKind = points === 10 ? "perfect" : "good";

      score += points;
      combo++;
      scoreDisplay.textContent = score;
      comboDisplay.textContent = combo;

      bestNote.element.classList.add(`dec30-${hitKind}-note`);
      createRipple(bestNote.lane, rippleLayer, hitKind);

      comboMessage.textContent =
        combo >= 5
          ? `${combo}x Combo! Beautiful rhythm!`
          : combo >= 3
            ? `${combo}x Combo!`
            : points === 10
              ? "Perfect hit!"
              : "Good hit!";

      window.setTimeout(() => bestNote.element.remove(), 250);

      if (score >= 150) {
        finishGame(true);
      }
    }

    function createRipple(laneIndex, container, kind) {
      const ripple = document.createElement("span");
      ripple.className = `dec30-ripple ${kind}`;
      ripple.style.left = `${((laneIndex + 0.5) / lanes.length) * 100}%`;
      ripple.style.top = `${catchPosition * 100}%`;
      container.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 650);
    }

    function finishGame(won) {
      if (!gameActive) return;

      gameActive = false;

      if (animationId !== null) {
        window.cancelAnimationFrame(animationId);
        animationId = null;
      }

      if (spawnTimer !== null) {
        window.clearInterval(spawnTimer);
        spawnTimer = null;
      }

      stage.classList.remove("dec30-miss-flash");
      startOverlay.hidden = false;
      startOverlay.classList.add("dec30-result-overlay");
      startOverlay.innerHTML = `
        <div class="dec30-start-card dec30-result-card">
          <p class="dec30-start-notes">${won ? "♪ ✧ ♫" : "♩ … ♪"}</p>
          <h3>${won ? "Beautifully played!" : "The song has ended"}</h3>
          <p>Score: <b>${score}</b></p>
          <p>${won
            ? "You found the morning rhythm and made the birds proud."
            : "You missed the beat this time. Try another morning chorus!"}</p>
          <button class="action-button" id="dec30TryAgain" type="button">
            Play Again
          </button>
          <button class="action-button dec30-save-button" id="dec30SaveMemory" type="button">
            Save Memory
          </button>
        </div>
      `;

      root.querySelector("#dec30TryAgain").addEventListener("click", () => {
        startOverlay.classList.remove("dec30-result-overlay");
        renderRhythmGameAgain();
      });

      root.querySelector("#dec30SaveMemory").addEventListener("click", () => {
        onComplete({ result: won ? "win" : "loss", score });
      });
    }

    function renderRhythmGameAgain() {
      startRhythmGame();
    }

    pointerHandler = event => {
      if (!gameActive || event.target.closest("button")) return;
      event.preventDefault();
      tap();
    };

    keyHandler = event => {
      if (!gameActive) return;

      if (event.code === "Space" || event.code === "Enter") {
        event.preventDefault();
        tap();
      }
    };

    stage.addEventListener("pointerdown", pointerHandler);
    window.addEventListener("keydown", keyHandler);

    root.querySelector("#dec30Start").addEventListener("click", begin);

    function cleanupRhythmInput() {
      if (pointerHandler) {
        stage.removeEventListener("pointerdown", pointerHandler);
        pointerHandler = null;
      }

      if (keyHandler) {
        window.removeEventListener("keydown", keyHandler);
        keyHandler = null;
      }
    }

    // Ensure input listeners are removed when navigating away.
    root.querySelector("#dec30Back").addEventListener("click", cleanupRhythmInput);
  }

  function resetWordle() {
    guesses = [];
    answer = randomItem(BIRD_WORDS_DEC30);
    renderWordle();
  }

  function stopGame() {
    gameActive = false;

    if (animationId !== null) {
      window.cancelAnimationFrame(animationId);
      animationId = null;
    }

    if (spawnTimer !== null) {
      window.clearInterval(spawnTimer);
      spawnTimer = null;
    }

    if (missFlashTimeout !== null) {
      window.clearTimeout(missFlashTimeout);
      missFlashTimeout = null;
    }

    if (pointerHandler) {
      document.removeEventListener("pointerdown", pointerHandler);
      pointerHandler = null;
    }

    if (keyHandler) {
      window.removeEventListener("keydown", keyHandler);
      keyHandler = null;
    }
  }

  function returnToCalendar() {
    stopGame();
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function isValidBirdGuess(word) {
  return new Set([
    ...BIRD_WORDS_DEC30,
    "WINGS",
    "BEAKS",
    "FLYER",
    "FLIES",
    "NESTS",
    "TREES",
    "SONGS",
    "NOTES",
    "MUSIC",
    "SINGS"
  ]).has(word);
}

function getTileStatuses(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Mark exact matches first for repeated-letter correctness.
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
  button.className = "action-button dec30-next-button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  container.querySelector(".dec30-card").appendChild(button);
}

function createRipple(laneIndex, container, kind) {
  const ripple = document.createElement("span");
  ripple.className = `dec30-ripple ${kind}`;
  ripple.style.left = `${((laneIndex + 0.5) / 4) * 100}%`;
  ripple.style.top = "82%";
  container.appendChild(ripple);
  window.setTimeout(() => ripple.remove(), 650);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

