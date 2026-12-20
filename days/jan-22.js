const RUN_WORDS_JAN22 = ["CHASE", "SWIPE", "RACEY", "ZOOMY", "HASTE"];

const RUN_DURATION_JAN22 = 45;
const ITEMS_TO_WIN_JAN22 = 15;
const RUN_LANES_JAN22 = 3;

export function renderJanuary22(root, onComplete) {
  let answer = randomItemJan22(RUN_WORDS_JAN22);
  let guesses = [];

  let active = false;
  let finished = false;
  let result = null;
  let lane = 1;
  let itemsCollected = 0;
  let secondsLeft = RUN_DURATION_JAN22;
  let objects = [];
  let animationId = null;
  let lastFrame = 0;
  let spawnElapsed = 0;
  let objectId = 0;
  let action = null;
  let actionTime = 0;
  let swipeStart = null;

  renderWordle();

  function renderWordle() {
    stopGame();

    root.innerHTML = `
      <section class="panel jan22-panel">
        <button class="back-button" id="jan22Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan22-card">
          <p class="jan22-eyebrow">JANUARY 22 · A LITTLE CITY-STREET ADVENTURE</p>
          <h2>Cat Dash: 3-Lane Runner</h2>
          <p>Guess the five-letter running word in six tries to send your cat dashing.</p>

          <form id="jan22WordleForm" class="jan22-wordle-form">
            <label for="jan22Guess"><b>Your five-letter guess</b></label>
            <div class="jan22-input-row">
              <input
                id="jan22Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter running or chase word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan22-wordle-board" id="jan22WordleBoard" aria-live="polite"></div>
          <p class="jan22-message" id="jan22WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan22Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan22WordleForm");
    const input = root.querySelector("#jan22Guess");
    const board = root.querySelector("#jan22WordleBoard");
    const message = root.querySelector("#jan22WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();
      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!RUN_WORDS_JAN22.includes(guess)) {
        message.textContent = "Try CHASE, SWIPE, RACEY, ZOOMY, or HASTE.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "The path is clear. Your cat is ready to run!";
        addWordleButton("Start Cat Dash", startRun);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The hidden word was ${answer}. Try again to start the run.`;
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
      row.className = "jan22-wordle-row";
      const statuses = getTileStatusesJan22(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan22-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemJan22(RUN_WORDS_JAN22);
    guesses = [];
    renderWordle();
  }

  function startRun() {
    stopGame();

    active = true;
    finished = false;
    result = null;
    lane = 1;
    itemsCollected = 0;
    secondsLeft = RUN_DURATION_JAN22;
    objects = [];
    lastFrame = performance.now();
    spawnElapsed = 0;
    objectId = 0;
    action = null;
    actionTime = 0;

    renderRun();
    animationId = window.requestAnimationFrame(frame);
  }

  function renderRun() {
    root.innerHTML = `
      <section class="panel jan22-panel">
        <button class="back-button" id="jan22Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan22-card jan22-run-card">
          <p class="jan22-eyebrow">PART 2 · THE CITY-STREET DASH</p>
          <h2>Cat Dash</h2>
          <p>Change lanes to dodge trouble. Jump flowerpots and puddles; slide under benches.</p>

          <div class="jan22-run-stats">
            <span>Items: <b id="jan22Items">0</b> / ${ITEMS_TO_WIN_JAN22}</span>
            <span>Time: <b id="jan22Clock">${secondsLeft}</b>s</span>
          </div>

          <div class="jan22-run-scene" id="jan22Scene" aria-label="Three-lane running game">
            <div class="jan22-lane-markings" aria-hidden="true"></div>
            <div class="jan22-object-layer" id="jan22Objects"></div>
            <div class="jan22-cat-runner" id="jan22Cat" aria-label="Player cat">
              <svg viewBox="0 0 100 90" role="img" aria-label="Running cat">
                <path d="M23 38L18 12L39 28Q51 22 64 29L82 14L79 43Q88 56 76 72H34Q17 65 23 38Z"
                  fill="#e6aa76" stroke="#754e3c" stroke-width="4" stroke-linejoin="round"/>
                <path d="M23 23L34 31M77 25L66 33" stroke="#c97879" stroke-width="5"/>
                <ellipse cx="39" cy="47" rx="4" ry="6" fill="#332d2a"/>
                <ellipse cx="63" cy="47" rx="4" ry="6" fill="#332d2a"/>
                <path d="M48 57L52 60L56 57M52 60V65M52 65Q46 70 42 65M52 65Q58 70 62 65"
                  fill="none" stroke="#754e3c" stroke-width="2.5" stroke-linecap="round"/>
                <path d="M27 54L10 50M28 60L10 62M74 54L91 50M74 60L91 62"
                  stroke="#754e3c" stroke-width="2" stroke-linecap="round"/>
                <path d="M75 69Q91 73 91 60" fill="none" stroke="#754e3c" stroke-width="5" stroke-linecap="round"/>
              </svg>
            </div>
            <p class="jan22-lane-indicator" id="jan22LaneIndicator">Middle lane</p>
            <p class="jan22-float-message" id="jan22FloatMessage"></p>
          </div>

          <div class="jan22-controls" aria-label="Runner controls">
            <div class="jan22-control-row">
              <button type="button" data-action="left" aria-label="Move left">←</button>
              <button type="button" data-action="right" aria-label="Move right">→</button>
            </div>
            <div class="jan22-control-row">
              <button type="button" data-action="jump" aria-label="Jump">Jump</button>
              <button type="button" data-action="slide" aria-label="Slide">Slide</button>
            </div>
          </div>

          <p class="jan22-message" id="jan22RunMessage" aria-live="polite">
            Swipe to move, or use the controls. Collect 15 items and survive 45 seconds.
          </p>
          <div class="jan22-result-actions" id="jan22ResultActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan22Back").addEventListener("click", returnToCalendar);

    root.querySelectorAll("[data-action]").forEach(button => {
      button.addEventListener("click", () => runAction(button.dataset.action));
    });

    const scene = root.querySelector("#jan22Scene");
    scene.addEventListener("pointerdown", onPointerDown);
    scene.addEventListener("pointerup", onPointerUp);
    scene.addEventListener("pointercancel", clearSwipe);
  }

  function frame(now) {
    if (!active) return;

    const delta = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;

    updateRun(delta);
    animationId = window.requestAnimationFrame(frame);
  }

  function updateRun(delta) {
    if (!active) return;

    secondsLeft -= delta;
    if (secondsLeft <= 0) {
      secondsLeft = 0;
      updateRunStats();

      if (itemsCollected >= ITEMS_TO_WIN_JAN22) {
        finishRun("win", "You made it! Your cat crossed the city in style.");
      } else {
        finishRun("loss", "Time’s up! Collect 15 items next run to win.");
      }
      return;
    }

    if (actionTime > 0) {
      actionTime -= delta;
      if (actionTime <= 0) {
        action = null;
        root.querySelector("#jan22Cat")?.classList.remove("jan22-jumping", "jan22-sliding");
      }
    }

    spawnElapsed += delta;
    if (spawnElapsed >= 0.85) {
      spawnElapsed = 0;
      spawnObject();
    }

    for (const object of objects) {
      object.y += object.speed * delta;

      if (object.lane === lane && object.y >= 70 && object.y <= 92) {
        handleObjectCollision(object);
      }
    }

    objects = objects.filter(object => !object.removed && object.y < 110);
    renderObjects();
    updateRunStats();
  }

  function spawnObject() {
    const laneIndex = Math.floor(Math.random() * RUN_LANES_JAN22);
    const roll = Math.random();

    let type;
    if (roll < 0.34) type = "flowerpot";
    else if (roll < 0.58) type = "puddle";
    else if (roll < 0.78) type = "bench";
    else if (roll < 0.9) type = "yarn";
    else type = "fish";

    objects.push({
      id: objectId++,
      lane: laneIndex,
      y: -10,
      speed: 27 + Math.random() * 8,
      type,
      removed: false
    });

    renderObjects();
  }

  function handleObjectCollision(object) {
    if (object.removed) return;

    if (object.type === "yarn" || object.type === "fish") {
      object.removed = true;
      itemsCollected++;
      showFloatMessage(object.type === "fish" ? "Yum!" : "Yarn!");
      return;
    }

    const avoided =
      (object.type === "flowerpot" || object.type === "puddle") && action === "jump" ||
      object.type === "bench" && action === "slide";

    object.removed = true;

    if (!avoided) {
      finishRun("loss", "Oh no! The cat bumped into an obstacle.");
    }
  }

  function runAction(name) {
    if (!active) return;

    if (name === "left") lane = Math.max(0, lane - 1);
    if (name === "right") lane = Math.min(RUN_LANES_JAN22 - 1, lane + 1);

    if (name === "jump" || name === "slide") {
      action = name;
      actionTime = 0.75;

      const cat = root.querySelector("#jan22Cat");
      cat?.classList.remove("jan22-jumping", "jan22-sliding");
      cat?.classList.add(name === "jump" ? "jan22-jumping" : "jan22-sliding");
    }

    updateLanePosition();
  }

  function onPointerDown(event) {
    if (!active) return;

    const scene = event.currentTarget;
    scene.setPointerCapture(event.pointerId);
    swipeStart = { x: event.clientX, y: event.clientY };
  }

  function onPointerUp(event) {
    if (!swipeStart || !active) return;

    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    const threshold = 24;

    if (Math.max(Math.abs(dx), Math.abs(dy)) < threshold) {
      clearSwipe();
      return;
    }

    if (Math.abs(dx) > Math.abs(dy)) {
      runAction(dx < 0 ? "left" : "right");
    } else {
      runAction(dy < 0 ? "jump" : "slide");
    }

    clearSwipe();
  }

  function clearSwipe() {
    swipeStart = null;
  }

  function updateLanePosition() {
    const cat = root.querySelector("#jan22Cat");
    const indicator = root.querySelector("#jan22LaneIndicator");
    if (!cat) return;

    cat.style.left = `${((lane + 0.5) / RUN_LANES_JAN22) * 100}%`;

    if (indicator) {
      indicator.textContent = ["Left lane", "Middle lane", "Right lane"][lane];
    }
  }

  function renderObjects() {
    const layer = root.querySelector("#jan22Objects");
    if (!layer) return;

    layer.replaceChildren();

    objects.forEach(object => {
      if (object.removed) return;

      const element = document.createElement("span");
      element.className = `jan22-obstacle jan22-object-${object.type}`;
      element.style.left = `${((object.lane + 0.5) / RUN_LANES_JAN22) * 100}%`;
      element.style.top = `${object.y}%`;
      element.setAttribute("aria-hidden", "true");

      if (object.type === "flowerpot") {
        element.innerHTML = '<span class="jan22-pot"></span><span class="jan22-pot-flower"></span>';
      } else if (object.type === "puddle") {
        element.innerHTML = '<span class="jan22-puddle-shape"></span>';
      } else if (object.type === "bench") {
        element.innerHTML = '<span class="jan22-bench-seat"></span><span class="jan22-bench-leg"></span>';
      } else if (object.type === "yarn") {
        element.innerHTML = '<span class="jan22-yarn-ball"></span>';
      } else {
        element.innerHTML = '<span class="jan22-fish"></span>';
      }

      layer.appendChild(element);
    });
  }

  function updateRunStats() {
    const itemElement = root.querySelector("#jan22Items");
    const clockElement = root.querySelector("#jan22Clock");

    if (itemElement) itemElement.textContent = itemsCollected;
    if (clockElement) clockElement.textContent = Math.ceil(secondsLeft);
  }

  function showFloatMessage(text) {
    const element = root.querySelector("#jan22FloatMessage");
    if (!element) return;

    element.textContent = text;
    element.classList.remove("jan22-float-show");
    void element.offsetWidth;
    element.classList.add("jan22-float-show");
  }

  function finishRun(finalResult, finalMessage) {
    if (!active) return;

    active = false;
    finished = true;
    result = finalResult;

    if (animationId !== null) {
      window.cancelAnimationFrame(animationId);
      animationId = null;
    }

    const card = root.querySelector(".jan22-run-card");
    const message = root.querySelector("#jan22RunMessage");
    const actions = root.querySelector("#jan22ResultActions");

    message.textContent = finalMessage;
    card.classList.toggle("jan22-win", finalResult === "win");
    card.classList.toggle("jan22-loss", finalResult === "loss");

    if (finalResult === "win") addConfetti();

    actions.innerHTML = `
      <button class="action-button" id="jan22RunAgain" type="button">Run Again</button>
      <button class="action-button jan22-save-button" id="jan22Save" type="button">
        Save Memory
      </button>
    `;

    actions.querySelector("#jan22RunAgain").addEventListener("click", startRun);
    actions.querySelector("#jan22Save").addEventListener("click", () => {
      onComplete({ result });
    });
  }

  function addConfetti() {
    const card = root.querySelector(".jan22-run-card");
    if (!card) return;

    for (let index = 0; index < 20; index++) {
      const piece = document.createElement("span");
      piece.className = `jan22-confetti jan22-confetti-${index % 4}`;
      piece.style.left = `${Math.random() * 96}%`;
      piece.style.animationDelay = `${Math.random()}s`;
      card.appendChild(piece);
      window.setTimeout(() => piece.remove(), 2800);
    }
  }

  function addWordleButton(text, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button jan22-next-button";
    button.textContent = text;
    button.addEventListener("click", callback);
    root.querySelector(".jan22-card").appendChild(button);
  }

  function stopGame() {
    active = false;

    if (animationId !== null) {
      window.cancelAnimationFrame(animationId);
      animationId = null;
    }

    const scene = root.querySelector("#jan22Scene");
    if (scene) {
      scene.removeEventListener("pointerdown", onPointerDown);
      scene.removeEventListener("pointerup", onPointerUp);
      scene.removeEventListener("pointercancel", clearSwipe);
    }
  }

  function returnToCalendar() {
    stopGame();
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function getTileStatusesJan22(guess, target) {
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

function randomItemJan22(items) {
  return items[Math.floor(Math.random() * items.length)];
}