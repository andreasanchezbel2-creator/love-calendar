const FRUIT_WORDS_JAN21 = ["SLICE", "JUICY", "MELON", "PEACH", "BERRY"];
const GAME_WIDTH_JAN21 = 720;
const GAME_HEIGHT_JAN21 = 480;
const TARGET_SCORE_JAN21 = 30;
const GAME_SECONDS_JAN21 = 30;

const FRUIT_TYPES_JAN21 = [
  { emoji: "🍓", points: 1 },
  { emoji: "🍑", points: 1 },
  { emoji: "🫐", points: 2 },
  { emoji: "🍉", points: 2 }
];

export function renderJanuary21(root, onComplete) {
  let answer = randomItemJan21(FRUIT_WORDS_JAN21);
  let guesses = [];

  let canvas = null;
  let context = null;
  let animationId = null;
  let spawnTimer = null;
  let clockTimer = null;
  let items = [];
  let particles = [];
  let swipePoints = [];
  let score = 0;
  let secondsLeft = GAME_SECONDS_JAN21;
  let active = false;
  let finished = false;
  let gameResult = null;
  let lastFrameTime = 0;
  let nextItemId = 0;

  renderWordle();

  function renderWordle() {
    stopGame();

    root.innerHTML = `
      <section class="panel jan21-panel">
        <button class="back-button" id="jan21Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan21-card">
          <p class="jan21-eyebrow">JANUARY 21 · A LITTLE FRUIT-SLICING FUN</p>
          <h2>Pastry Slice: Fruit Ninja</h2>
          <p>Guess the five-letter fruit or slicing word in six tries to start your kitchen challenge.</p>

          <form id="jan21WordleForm" class="jan21-wordle-form">
            <label for="jan21Guess"><b>Your five-letter guess</b></label>
            <div class="jan21-input-row">
              <input
                id="jan21Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter fruit or slicing word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan21-wordle-board" id="jan21WordleBoard" aria-live="polite"></div>
          <p class="jan21-message" id="jan21WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan21Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan21WordleForm");
    const input = root.querySelector("#jan21Guess");
    const board = root.querySelector("#jan21WordleBoard");
    const message = root.querySelector("#jan21WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();
      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!FRUIT_WORDS_JAN21.includes(guess)) {
        message.textContent = "Try SLICE, JUICY, MELON, PEACH, or BERRY.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Perfect! The cutting board is ready.";
        addWordleButton("Start Slicing", startGame);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The hidden word was ${answer}. Try again to start the kitchen challenge.`;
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
      row.className = "jan21-wordle-row";
      const statuses = getTileStatusesJan21(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan21-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemJan21(FRUIT_WORDS_JAN21);
    guesses = [];
    renderWordle();
  }

  function startGame() {
    stopGame();

    score = 0;
    secondsLeft = GAME_SECONDS_JAN21;
    items = [];
    particles = [];
    swipePoints = [];
    nextItemId = 0;
    active = true;
    finished = false;
    gameResult = null;
    lastFrameTime = performance.now();

    renderGame();
    drawFrame();

    spawnTimer = window.setInterval(spawnItem, 650);
    clockTimer = window.setInterval(() => {
      if (!active) return;
      secondsLeft--;
      updateStats();

      if (secondsLeft <= 0) {
        finishGame(
          score >= TARGET_SCORE_JAN21 ? "win" : "loss",
          score >= TARGET_SCORE_JAN21
            ? "Time! You reached the target score."
            : "Time’s up! Try another round and see if you can reach 30."
        );
      }
    }, 1000);

    animationId = window.requestAnimationFrame(animate);
  }

  function renderGame() {
    root.innerHTML = `
      <section class="panel jan21-panel">
        <button class="back-button" id="jan21Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan21-card jan21-fruit-card">
          <p class="jan21-eyebrow">PART 2 · THE CUTTING BOARD</p>
          <h2>Pastry Slice</h2>
          <p>Swipe across fruit to slice it. Avoid bombs. Reach 30 points in 30 seconds.</p>

          <div class="jan21-stats">
            <span>Score: <b id="jan21Score">0</b> / ${TARGET_SCORE_JAN21}</span>
            <span>Time: <b id="jan21Clock">${secondsLeft}</b>s</span>
          </div>

          <div class="jan21-board-frame">
            <canvas
              id="jan21Canvas"
              width="${GAME_WIDTH_JAN21}"
              height="${GAME_HEIGHT_JAN21}"
              aria-label="Fruit slicing game. Swipe across fruit and avoid bombs."
            ></canvas>
          </div>

          <p class="jan21-game-message" id="jan21GameMessage" aria-live="polite">
            Swipe across fruit to slice it. Watch out for bombs!
          </p>

          <div class="jan21-result-actions" id="jan21ResultActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan21Back").addEventListener("click", returnToCalendar);

    canvas = root.querySelector("#jan21Canvas");
    context = canvas.getContext("2d");

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
  }

  function spawnItem() {
    if (!active) return;

    const isBomb = Math.random() < 0.18;
    const startX = 70 + Math.random() * (GAME_WIDTH_JAN21 - 140);
    const startY = GAME_HEIGHT_JAN21 + 35;
    const type = isBomb ? null : randomItemJan21(FRUIT_TYPES_JAN21);

    items.push({
      id: nextItemId++,
      kind: isBomb ? "bomb" : "fruit",
      emoji: isBomb ? "💣" : type.emoji,
      points: isBomb ? 0 : type.points,
      x: startX,
      y: startY,
      vx: (Math.random() - 0.5) * 190,
      vy: -(570 + Math.random() * 180),
      radius: isBomb ? 27 : 30,
      sliced: false,
      missed: false
    });
  }

  function animate(now) {
    if (!active) return;

    const delta = Math.min((now - lastFrameTime) / 1000, 0.035);
    lastFrameTime = now;

    updateItems(delta);
    updateParticles(delta);
    drawFrame();

    animationId = window.requestAnimationFrame(animate);
  }

  function updateItems(delta) {
    for (const item of items) {
      if (item.sliced) continue;

      item.x += item.vx * delta;
      item.y += item.vy * delta;
      item.vy += 500 * delta;

      if (item.y > GAME_HEIGHT_JAN21 + 65) {
        item.missed = true;
      }
    }

    items = items.filter(item => !item.missed && (!item.sliced || item.fade > 0));

    for (const item of items) {
      if (item.sliced) item.fade -= delta;
    }

    particles = particles.filter(particle => particle.life > 0);
    items = items.filter(item => !item.sliced || item.fade > 0);
  }

  function updateParticles(delta) {
    for (const particle of particles) {
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.vy += 200 * delta;
      particle.life -= delta;
    }
  }

  function onPointerDown(event) {
    if (!active) return;
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    swipePoints = [canvasPoint(event)];
  }

  function onPointerMove(event) {
    if (!active || !swipePoints.length) return;
    event.preventDefault();

    const point = canvasPoint(event);
    const previous = swipePoints[swipePoints.length - 1];

    for (const item of items) {
      if (item.sliced || item.missed) continue;

      if (segmentHitsCircle(previous, point, item.x, item.y, item.radius)) {
        sliceItem(item);
      }
    }

    swipePoints.push(point);
    if (swipePoints.length > 8) swipePoints.shift();
  }

  function onPointerUp(event) {
    if (!swipePoints.length) return;
    if (event?.pointerId != null && canvas?.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
    swipePoints = [];
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) * (GAME_WIDTH_JAN21 / rect.width),
      y: (event.clientY - rect.top) * (GAME_HEIGHT_JAN21 / rect.height)
    };
  }

  function sliceItem(item) {
    item.sliced = true;
    item.fade = 0.4;

    if (item.kind === "bomb") {
      createParticles(item.x, item.y, "#fb4545", 24);
      finishGame("loss", "Boom! A bomb ended the round. Try again!");
      return;
    }

    score += item.points;
    createParticles(item.x, item.y, "#ff7763", 12);
    updateStats();

    const message = root.querySelector("#jan21GameMessage");
    if (message) message.textContent = `Slice! +${item.points}`;

    if (score >= TARGET_SCORE_JAN21) {
      finishGame("win", "Juicy score! You reached 30 points!");
    }
  }

  function createParticles(x, y, color, count) {
    for (let index = 0; index < count; index++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 220;

      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.35 + Math.random() * 0.45,
        color,
        size: 3 + Math.random() * 5
      });
    }
  }

  function drawFrame() {
    if (!context) return;

    context.clearRect(0, 0, GAME_WIDTH_JAN21, GAME_HEIGHT_JAN21);

    // Warm wooden cutting board.
    const wood = context.createLinearGradient(0, 0, GAME_WIDTH_JAN21, GAME_HEIGHT_JAN21);
    wood.addColorStop(0, "#c9905e");
    wood.addColorStop(0.5, "#b87c4c");
    wood.addColorStop(1, "#d5a171");
    context.fillStyle = wood;
    context.fillRect(0, 0, GAME_WIDTH_JAN21, GAME_HEIGHT_JAN21);

    context.save();
    context.strokeStyle = "#784e3228";
    context.lineWidth = 3;
    for (let y = 45; y < GAME_HEIGHT_JAN21; y += 68) {
      context.beginPath();
      context.moveTo(0, y);
      context.bezierCurveTo(180, y - 14, 440, y + 15, GAME_WIDTH_JAN21, y - 4);
      context.stroke();
    }
    context.restore();

    // Border and rounded board inset.
    context.strokeStyle = "#70472b";
    context.lineWidth = 14;
    context.strokeRect(8, 8, GAME_WIDTH_JAN21 - 16, GAME_HEIGHT_JAN21 - 16);

    for (const item of items) {
      if (item.missed) continue;
      drawItem(item);
    }

    drawParticles();
    drawSwipeTrail();
  }

  function drawItem(item) {
    context.save();

    if (item.sliced) {
      context.globalAlpha = Math.max(0, item.fade / 0.4);
      context.translate(item.x, item.y);
      context.rotate(0.2);
      context.font = "54px serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(item.emoji, -13, -9);
      context.fillText(item.emoji, 15, 10);
    } else {
      context.shadowColor = "#50331f66";
      context.shadowBlur = 8;
      context.shadowOffsetY = 4;
      context.font = item.kind === "bomb" ? "48px serif" : "54px serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(item.emoji, item.x, item.y);
    }

    context.restore();
  }

  function drawParticles() {
    context.save();

    for (const particle of particles) {
      context.globalAlpha = Math.max(0, Math.min(1, particle.life / 0.6));
      context.fillStyle = particle.color;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
    }

    context.restore();
  }

  function drawSwipeTrail() {
    if (swipePoints.length < 2) return;

    context.save();
    context.beginPath();
    context.moveTo(swipePoints[0].x, swipePoints[0].y);

    for (let index = 1; index < swipePoints.length; index++) {
      context.lineTo(swipePoints[index].x, swipePoints[index].y);
    }

    context.strokeStyle = "#fffbe5dd";
    context.lineWidth = 7;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.shadowColor = "#ffffff";
    context.shadowBlur = 12;
    context.stroke();
    context.restore();
  }

  function segmentHitsCircle(start, end, centerX, centerY, radius) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const lengthSquared = dx * dx + dy * dy;

    if (lengthSquared === 0) {
      return Math.hypot(centerX - start.x, centerY - start.y) <= radius;
    }

    const amount = Math.max(0, Math.min(
      1,
      ((centerX - start.x) * dx + (centerY - start.y) * dy) / lengthSquared
    ));

    const closestX = start.x + amount * dx;
    const closestY = start.y + amount * dy;

    return Math.hypot(centerX - closestX, centerY - closestY) <= radius;
  }

  function updateStats() {
    const scoreElement = root.querySelector("#jan21Score");
    const clockElement = root.querySelector("#jan21Clock");

    if (scoreElement) scoreElement.textContent = score;
    if (clockElement) clockElement.textContent = secondsLeft;
  }

  function finishGame(result, finalMessage) {
    if (finished) return;

    finished = true;
    active = false;
    gameResult = result;
    stopGame();

    const card = root.querySelector(".jan21-fruit-card");
    const messageElement = root.querySelector("#jan21GameMessage");
    const actions = root.querySelector("#jan21ResultActions");

    if (messageElement) messageElement.textContent = finalMessage;

    card?.classList.toggle("jan21-win", result === "win");
    card?.classList.toggle("jan21-loss", result === "loss");

    if (result === "win") dropConfetti();

    actions.innerHTML = `
      <button class="action-button" id="jan21SliceAgain" type="button">Slice Again</button>
      <button class="action-button jan21-save-button" id="jan21Save" type="button">
        Save Memory
      </button>
    `;

    actions.querySelector("#jan21SliceAgain").addEventListener("click", startGame);
    actions.querySelector("#jan21Save").addEventListener("click", () => {
      onComplete({ result: gameResult });
    });

    drawFrame();
  }

  function dropConfetti() {
    const card = root.querySelector(".jan21-fruit-card");
    if (!card) return;

    for (let index = 0; index < 20; index++) {
      const piece = document.createElement("span");
      piece.className = `jan21-confetti jan21-confetti-${index % 4}`;
      piece.style.left = `${Math.random() * 96}%`;
      piece.style.animationDelay = `${Math.random()}s`;
      card.appendChild(piece);
      window.setTimeout(() => piece.remove(), 2800);
    }
  }

  function addWordleButton(text, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button jan21-next-button";
    button.textContent = text;
    button.addEventListener("click", callback);
    root.querySelector(".jan21-card").appendChild(button);
  }

  function stopGame() {
    if (animationId !== null) {
      window.cancelAnimationFrame(animationId);
      animationId = null;
    }

    if (spawnTimer !== null) {
      window.clearInterval(spawnTimer);
      spawnTimer = null;
    }

    if (clockTimer !== null) {
      window.clearInterval(clockTimer);
      clockTimer = null;
    }

    if (canvas) {
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
    }

    canvas = null;
    context = null;
  }

  function returnToCalendar() {
    stopGame();
    active = false;
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function getTileStatusesJan21(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Exact matches first, so repeated letters are handled correctly.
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

function randomItemJan21(items) {
  return items[Math.floor(Math.random() * items.length)];
}
