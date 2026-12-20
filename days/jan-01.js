const BREAKFAST_WORDS_JAN01 = [
  "SYRUP",
  "TOAST",
  "BACON",
  "EGGSY",
  "CROIS",
  "MUFFI"
];

export function renderJanuary01(root, onComplete) {
  let answer = randomItem(BREAKFAST_WORDS_JAN01);
  let guesses = [];
  let animationFrame = null;
  let gameActive = false;
  let keyHandler = null;

  renderWordle();

  function renderWordle() {
    stopGame();

    root.innerHTML = `
      <section class="panel jan01-panel">
        <button class="back-button" id="jan01Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan01-card">
          <p class="jan01-eyebrow">JANUARY 1 · A FRESH START</p>
          <h2>Morning Food Wordle</h2>
          <p>Guess the five-letter breakfast word in six tries.</p>

          <form class="jan01-wordle-form" id="jan01WordleForm">
            <label for="jan01Guess"><b>Your five-letter guess</b></label>
            <div class="jan01-input-row">
              <input
                id="jan01Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter breakfast word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan01-wordle-board" id="jan01WordleBoard" aria-live="polite"></div>
          <p class="jan01-message" id="jan01WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan01Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan01WordleForm");
    const input = root.querySelector("#jan01Guess");
    const board = root.querySelector("#jan01WordleBoard");
    const message = root.querySelector("#jan01WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidBreakfastGuess(guess)) {
        message.textContent = "Try a breakfast or kitchen word, like SYRUP, TOAST, or BACON.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Delicious! Time to stack some pancakes.";
        addButton(root, "Start Pancake Stacker", startPancakeGame);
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
      row.className = "jan01-wordle-row";
      const statuses = getTileStatuses(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan01-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function startPancakeGame() {
    stopGame();

    let panX = 0;
    let panDirection = 1;
    let panSpeed = 0.018;
    let pancakeCount = 0;
    let tilt = 0;
    let dropping = false;
    let lastTime = 0;
    let wobble = false;
    let gameEnded = false;

    root.innerHTML = `
      <section class="panel jan01-panel">
        <button class="back-button" id="jan01Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan01-card jan01-stack-card">
          <p class="jan01-eyebrow">PART 2 · PANCAKE STACKER</p>
          <h2>New Year, New Pancakes!</h2>
          <p>Drop five pancakes onto the plate. Try to line the pan up with the plate!</p>

          <div class="jan01-game-stats">
            <p>Pancakes: <b id="jan01Count">0</b> / 5</p>
            <p>Stability: <b id="jan01Stability">Steady</b></p>
          </div>

          <div class="jan01-kitchen" id="jan01Kitchen">
            <div class="jan01-window">
              <span class="jan01-window-sun"></span>
              <span class="jan01-window-sill"></span>
            </div>

            <div class="jan01-sunbeam"></div>

            <div class="jan01-pan" id="jan01Pan">
              <div class="jan01-pan-handle"></div>
              <div class="jan01-pan-body">
                <div class="jan01-pan-pancake"></div>
              </div>
            </div>

            <div class="jan01-stack" id="jan01Stack" aria-label="Pancake stack"></div>

            <div class="jan01-plate" id="jan01Plate">
              <div class="jan01-plate-inner"></div>
            </div>

            <div class="jan01-kitchen-counter"></div>
            <div class="jan01-sparkle-layer" id="jan01Sparkles"></div>
          </div>

          <p class="jan01-game-message" id="jan01GameMessage" aria-live="polite">
            Tap, click, or press Space to drop a pancake.
          </p>

          <button class="action-button jan01-drop-button" id="jan01Drop" type="button">
            Drop pancake
          </button>

          <div class="jan01-end-actions" id="jan01EndActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan01Back").addEventListener("click", returnToCalendar);

    const kitchen = root.querySelector("#jan01Kitchen");
    const pan = root.querySelector("#jan01Pan");
    const stack = root.querySelector("#jan01Stack");
    const countDisplay = root.querySelector("#jan01Count");
    const stabilityDisplay = root.querySelector("#jan01Stability");
    const message = root.querySelector("#jan01GameMessage");
    const dropButton = root.querySelector("#jan01Drop");
    const sparkleLayer = root.querySelector("#jan01Sparkles");
    const endActions = root.querySelector("#jan01EndActions");

    gameActive = true;
    panX = 5;

    dropButton.addEventListener("click", dropPancake);
    kitchen.addEventListener("pointerdown", event => {
      if (event.target.closest("button")) return;
      dropPancake();
    });

    keyHandler = event => {
      if (event.code !== "Space" || !gameActive) return;
      event.preventDefault();
      dropPancake();
    };
    window.addEventListener("keydown", keyHandler);

    function animate(time) {
      if (!gameActive) return;

      if (!lastTime) lastTime = time;
      const delta = Math.min(time - lastTime, 40);
      lastTime = time;

      if (!dropping) {
        panX += panDirection * panSpeed * delta;

        if (panX >= 77) {
          panX = 77;
          panDirection = -1;
        } else if (panX <= 5) {
          panX = 5;
          panDirection = 1;
        }

        pan.style.left = `${panX}%`;
      }

      animationFrame = window.requestAnimationFrame(animate);
    }

    animationFrame = window.requestAnimationFrame(animate);

    function dropPancake() {
      if (!gameActive || dropping) return;

      dropping = true;
      dropButton.disabled = true;

      const kitchenWidth = kitchen.clientWidth;
      const plateCenterX = kitchenWidth / 2;
      const panCenterX = kitchenWidth * (panX / 100);
      const offset = panCenterX - plateCenterX;
      const distance = Math.abs(offset);

      const pancake = document.createElement("div");
      pancake.className = "jan01-falling-pancake";
      pancake.style.left = `${panX}%`;
      kitchen.appendChild(pancake);

      const duration = 450;
      const startedAt = performance.now();

      function fall(now) {
        if (!gameActive) return;

        const progress = Math.min((now - startedAt) / duration, 1);
        const travel = kitchen.clientHeight * 0.49;
        pancake.style.transform = `translate(-50%, ${progress * travel}px) rotate(${offset * 0.08 * progress}deg)`;

        if (progress < 1) {
          animationFrame = window.requestAnimationFrame(fall);
          return;
        }

        pancake.remove();
        dropping = false;
        dropButton.disabled = false;

        if (distance > kitchenWidth * 0.22) {
          pancakeMissed();
          return;
        }

        landPancake(offset, distance, kitchenWidth);
      }

      animationFrame = window.requestAnimationFrame(fall);
    }

    function landPancake(offset, distance, kitchenWidth) {
      pancakeCount++;
      countDisplay.textContent = pancakeCount;

      const landed = document.createElement("div");
      landed.className = "jan01-pancake";
      landed.style.setProperty("--pancake-tilt", `${tilt + offset * 0.12}deg`);

      if (distance <= kitchenWidth * 0.055) {
        landed.classList.add("perfect");
        tilt *= 0.5;
        stabilityDisplay.textContent = "Perfect!";
        message.textContent = "Perfect drop! The stack is steady.";
        createSparkles(sparkleLayer);
        playDing();
      } else {
        tilt += offset * 0.16;
        landed.classList.add("slightly-off");
        stabilityDisplay.textContent = "Wobbly";
        message.textContent = "A little off-center—the stack is wobbling!";
        stack.classList.remove("jan01-wobble");
        void stack.offsetWidth;
        stack.classList.add("jan01-wobble");
      }

      landed.style.bottom = `${(pancakeCount - 1) * 15}px`;
      stack.appendChild(landed);
      stack.style.setProperty("--stack-tilt", `${tilt}deg`);

      if (Math.abs(tilt) > 45) {
        finishGame(false, "The pancake tower tipped over!");
        return;
      }

      if (pancakeCount >= 5) {
        finishGame(true, "Five fluffy pancakes, stacked with love!");
        return;
      }

      panSpeed = Math.min(panSpeed + 0.002, 0.03);
    }

    function pancakeMissed() {
      gameActive = false;
      stopGame();
      kitchen.classList.add("jan01-splat");
      message.textContent = "Oh no! That pancake missed the plate.";
      showEndActions(false);
    }

    function createSparkles(container) {
      for (let i = 0; i < 8; i++) {
        const sparkle = document.createElement("span");
        sparkle.className = "jan01-sparkle";
        sparkle.textContent = "✦";
        sparkle.style.left = `${40 + Math.random() * 20}%`;
        sparkle.style.top = `${52 + Math.random() * 12}%`;
        sparkle.style.setProperty("--sparkle-delay", `${Math.random() * 100}ms`);
        container.appendChild(sparkle);
        window.setTimeout(() => sparkle.remove(), 900);
      }
    }

    function finishGame(won, resultMessage) {
      if (gameEnded) return;

      gameEnded = true;
      gameActive = false;
      stopGame();

      dropButton.disabled = true;
      message.textContent = resultMessage;

      if (!won) {
        kitchen.classList.add("jan01-collapse");
      } else {
        kitchen.classList.add("jan01-win-glow");
        createSparkles(sparkleLayer);
      }

      showEndActions(won);
    }

    function showEndActions(won) {
      endActions.replaceChildren();

      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "action-button";
      retry.textContent = "Try Again";
      retry.addEventListener("click", startPancakeGame);

      const save = document.createElement("button");
      save.type = "button";
      save.className = "action-button jan01-save-button";
      save.textContent = "Save Memory";
      save.addEventListener("click", () => {
        onComplete({ result: won ? "win" : "loss" });
      });

      endActions.append(retry, save);
    }
  }

  function resetWordle() {
    guesses = [];
    answer = randomItem(BREAKFAST_WORDS_JAN01);
    renderWordle();
  }

  function stopGame() {
    gameActive = false;

    if (animationFrame !== null) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = null;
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

function isValidBreakfastGuess(word) {
  return new Set([
    ...BREAKFAST_WORDS_JAN01,
    "HONEY",
    "CREAM",
    "FLOUR",
    "FRUIT",
    "GRAPE",
    "MELON",
    "PLATE",
    "KNIFE",
    "SPOON",
    "WHEAT",
    "SWEET"
  ]).has(word);
}

function getTileStatuses(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Green: mark exact matches first.
  [...guess].forEach((letter, index) => {
    if (letter === target[index]) {
      result[index] = "correct";
      remaining[index] = null;
    }
  });

  // Yellow: mark remaining letters found elsewhere in the answer.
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
  button.className = "action-button jan01-next-button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  container.querySelector(".jan01-card").appendChild(button);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function playDing() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const audio = new AudioContextClass();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(740, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1120, audio.currentTime + 0.12);
    gain.gain.setValueAtTime(0.05, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.22);

    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.23);
    oscillator.onended = () => audio.close();
  } catch {
    // The sparkle effect still works if audio is unavailable.
  }
}
