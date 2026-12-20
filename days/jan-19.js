const POOL_WORDS_JAN19 = ["CHALK", "BREAK", "STRIP", "RACKS", "FELTY"];

const POOL_WIDTH_JAN19 = 800;
const POOL_HEIGHT_JAN19 = 500;
const BALL_RADIUS_JAN19 = 12;
const POCKET_RADIUS_JAN19 = 27;

export function renderJanuary19(root, onComplete) {
  let answer = randomItemJan19(POOL_WORDS_JAN19);
  let guesses = [];

  let balls = [];
  let animationId = null;
  let aiming = false;
  let aimPoint = null;
  let pointerId = null;
  let shotInProgress = false;
  let gameOver = false;
  let assignedType = "solids";
  let score = 0;
  let message = "";

  renderWordle();

  function renderWordle() {
    stopAnimation();

    root.innerHTML = `
      <section class="panel jan19-panel">
        <button class="back-button" id="jan19Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan19-card">
          <p class="jan19-eyebrow">JANUARY 19 · A LITTLE GAME AT THE POOL TABLE</p>
          <h2>Pool Side: 8-Ball Aim</h2>
          <p>Guess the five-letter pool word in six tries to take your shot.</p>

          <form id="jan19WordleForm" class="jan19-wordle-form">
            <label for="jan19Guess"><b>Your five-letter guess</b></label>
            <div class="jan19-input-row">
              <input
                id="jan19Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter pool or table word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan19-wordle-board" id="jan19WordleBoard" aria-live="polite"></div>
          <p class="jan19-message" id="jan19WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan19Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan19WordleForm");
    const input = root.querySelector("#jan19Guess");
    const board = root.querySelector("#jan19WordleBoard");
    const wordleMessage = root.querySelector("#jan19WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();
      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        wordleMessage.textContent = "Enter exactly five letters.";
        return;
      }

      if (!POOL_WORDS_JAN19.includes(guess)) {
        wordleMessage.textContent = "Try CHALK, BREAK, STRIP, RACKS, or FELTY.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        wordleMessage.textContent = "Nice shot! Pick up your cue.";
        addWordleButton("Play a Game of 8-Ball", startGame);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        wordleMessage.textContent = `The word was ${answer}. Try again to reach the table.`;
        addWordleButton("Play Wordle Again", resetWordle);
      } else {
        wordleMessage.textContent =
          "Green is the right spot, yellow is elsewhere, and gray is not in the word.";
      }
    });
  }

  function drawWordleBoard(board) {
    board.replaceChildren();

    guesses.forEach(guess => {
      const row = document.createElement("div");
      row.className = "jan19-wordle-row";
      const statuses = getTileStatusesJan19(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan19-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemJan19(POOL_WORDS_JAN19);
    guesses = [];
    renderWordle();
  }

  function startGame() {
    stopAnimation();

    assignedType = Math.random() < 0.5 ? "solids" : "stripes";
    score = 0;
    gameOver = false;
    aiming = false;
    aimPoint = null;
    pointerId = null;
    shotInProgress = false;
    message = "Drag from the cue ball toward your target, then release to shoot.";

    createRack();
    renderPoolTable();
    startAnimation();
  }

  function createRack() {
    const cue = makeBall(190, POOL_HEIGHT_JAN19 / 2, "cue", 0);

    // Seven assigned balls plus the eight ball. The player's assignment is
    // shown in the UI; the simplified game makes all seven object balls theirs.
    const objectBalls = Array.from({ length: 7 }, (_, index) =>
      makeBall(0, 0, assignedType, index + 1)
    );
    const eightBall = makeBall(0, 0, "eight", 8);

    const rack = [...objectBalls.slice(0, 4), eightBall, ...objectBalls.slice(4)];
    const spacing = BALL_RADIUS_JAN19 * 2 + 1;
    const startX = 525;
    const centerY = POOL_HEIGHT_JAN19 / 2;

    let rackIndex = 0;
    for (let column = 0; column < 4; column++) {
      for (let row = 0; row <= column; row++) {
        if (rackIndex >= rack.length) break;
        rack[rackIndex].x = startX + column * spacing;
        rack[rackIndex].y =
          centerY + (row - column / 2) * spacing;
        rackIndex++;
      }
    }

    balls = [cue, ...rack];
  }

  function makeBall(x, y, kind, number) {
    return {
      x,
      y,
      vx: 0,
      vy: 0,
      kind,
      number,
      pocketed: false
    };
  }

  function renderPoolTable() {
    root.innerHTML = `
      <section class="panel jan19-panel">
        <button class="back-button" id="jan19Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan19-card jan19-pool-card">
          <p class="jan19-eyebrow">PART 2 · THE FELT TABLE</p>
          <h2>8-Ball Aim</h2>
          <p id="jan19Assignment"></p>

          <div class="jan19-pool-stats">
            <span>Pocketed: <b id="jan19Score">0</b> / 7</span>
            <span>8-ball: <b id="jan19EightStatus">Waiting</b></span>
          </div>

          <div class="jan19-canvas-wrap">
            <canvas
              id="jan19Canvas"
              width="${POOL_WIDTH_JAN19}"
              height="${POOL_HEIGHT_JAN19}"
              aria-label="Pool table. Drag from the white cue ball and release to shoot."
            ></canvas>
          </div>

          <p class="jan19-message" id="jan19PoolMessage" aria-live="polite"></p>
          <div class="jan19-result-actions" id="jan19ResultActions">
            <button class="action-button jan19-rerack" id="jan19Rerack" type="button">
              Re-rack
            </button>
          </div>
        </div>
      </section>
    `;

    root.querySelector("#jan19Back").addEventListener("click", returnToCalendar);
    root.querySelector("#jan19Rerack").addEventListener("click", startGame);
    root.querySelector("#jan19Assignment").textContent =
      `Your group: ${assignedType === "solids" ? "Solids" : "Stripes"} · Pocket all seven, then the 8-ball.`;

    const canvas = root.querySelector("#jan19Canvas");
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerCancel);
    canvas.addEventListener("contextmenu", event => event.preventDefault());

    drawTable();
  }

  function onPointerDown(event) {
    if (gameOver || shotInProgress || ballsMoving()) return;

    const point = canvasPoint(event);
    const cue = balls.find(ball => ball.kind === "cue" && !ball.pocketed);
    if (!cue) return;

    const distance = Math.hypot(point.x - cue.x, point.y - cue.y);
    if (distance > 70) {
      root.querySelector("#jan19PoolMessage").textContent =
        "Start your drag near the white cue ball.";
      return;
    }

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerId = event.pointerId;
    aiming = true;
    aimPoint = point;
    drawTable();
  }

  function onPointerMove(event) {
    if (!aiming || event.pointerId !== pointerId) return;
    event.preventDefault();
    aimPoint = canvasPoint(event);
    drawTable();
  }

  function onPointerUp(event) {
    if (!aiming || event.pointerId !== pointerId) return;
    event.preventDefault();

    const point = canvasPoint(event);
    shootFromCue(point);

    aiming = false;
    aimPoint = null;
    pointerId = null;
    drawTable();
  }

  function onPointerCancel(event) {
    if (event.pointerId !== pointerId) return;
    aiming = false;
    aimPoint = null;
    pointerId = null;
    drawTable();
  }

  function canvasPoint(event) {
    const canvas = root.querySelector("#jan19Canvas");
    const rect = canvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) * (POOL_WIDTH_JAN19 / rect.width),
      y: (event.clientY - rect.top) * (POOL_HEIGHT_JAN19 / rect.height)
    };
  }

  function shootFromCue(target) {
    const cue = balls.find(ball => ball.kind === "cue" && !ball.pocketed);
    if (!cue) return;

    const dx = target.x - cue.x;
    const dy = target.y - cue.y;
    const distance = Math.hypot(dx, dy);

    if (distance < 12) {
      root.querySelector("#jan19PoolMessage").textContent =
        "Drag farther from the cue ball to set your shot.";
      return;
    }

    const power = Math.min(900, Math.max(180, distance * 4));
    cue.vx = (dx / distance) * power;
    cue.vy = (dy / distance) * power;
    shotInProgress = true;
    message = "The balls are rolling…";
    updateMessage();
  }

  function startAnimation() {
    if (animationId !== null) cancelAnimationFrame(animationId);

    const frame = () => {
      updatePhysics(1 / 60);
      drawTable();

      if (!gameOver) {
        if (shotInProgress && !ballsMoving()) {
          shotInProgress = false;
          afterShot();
        }

        animationId = requestAnimationFrame(frame);
      }
    };

    animationId = requestAnimationFrame(frame);
  }

  function stopAnimation() {
    if (animationId !== null) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  }

  function updatePhysics(dt) {
    const pockets = getPockets();

    for (const ball of balls) {
      if (ball.pocketed) continue;

      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;

      const speed = Math.hypot(ball.vx, ball.vy);
      if (speed > 0) {
        const reducedSpeed = Math.max(0, speed - 140 * dt);
        const scale = reducedSpeed / speed;
        ball.vx *= scale;
        ball.vy *= scale;

        if (reducedSpeed < 7) {
          ball.vx = 0;
          ball.vy = 0;
        }
      }

      const pocket = pockets.find(item =>
        Math.hypot(ball.x - item.x, ball.y - item.y) < POCKET_RADIUS_JAN19
      );

      if (pocket) {
        ball.pocketed = true;
        ball.vx = 0;
        ball.vy = 0;
        continue;
      }

      bounceOffRails(ball);
    }

    resolveBallCollisions();
  }

  function bounceOffRails(ball) {
    const left = 36 + BALL_RADIUS_JAN19;
    const right = POOL_WIDTH_JAN19 - 36 - BALL_RADIUS_JAN19;
    const top = 36 + BALL_RADIUS_JAN19;
    const bottom = POOL_HEIGHT_JAN19 - 36 - BALL_RADIUS_JAN19;

    if (ball.x < left) {
      ball.x = left;
      ball.vx = Math.abs(ball.vx) * 0.82;
    } else if (ball.x > right) {
      ball.x = right;
      ball.vx = -Math.abs(ball.vx) * 0.82;
    }

    if (ball.y < top) {
      ball.y = top;
      ball.vy = Math.abs(ball.vy) * 0.82;
    } else if (ball.y > bottom) {
      ball.y = bottom;
      ball.vy = -Math.abs(ball.vy) * 0.82;
    }
  }

  function resolveBallCollisions() {
    for (let firstIndex = 0; firstIndex < balls.length; firstIndex++) {
      const first = balls[firstIndex];
      if (first.pocketed) continue;

      for (let secondIndex = firstIndex + 1; secondIndex < balls.length; secondIndex++) {
        const second = balls[secondIndex];
        if (second.pocketed) continue;

        const dx = second.x - first.x;
        const dy = second.y - first.y;
        const distance = Math.hypot(dx, dy);
        const minimumDistance = BALL_RADIUS_JAN19 * 2;

        if (distance === 0 || distance >= minimumDistance) continue;

        const nx = dx / distance;
        const ny = dy / distance;
        const overlap = minimumDistance - distance;

        first.x -= nx * overlap / 2;
        first.y -= ny * overlap / 2;
        second.x += nx * overlap / 2;
        second.y += ny * overlap / 2;

        const relativeVelocity =
          (first.vx - second.vx) * nx + (first.vy - second.vy) * ny;

        if (relativeVelocity > 0) {
          const impulse = relativeVelocity * 0.92;
          first.vx -= impulse * nx;
          first.vy -= impulse * ny;
          second.vx += impulse * nx;
          second.vy += impulse * ny;
        }
      }
    }
  }

  function afterShot() {
    const cue = balls.find(ball => ball.kind === "cue");
    const eight = balls.find(ball => ball.kind === "eight");
    const pocketedObjects = balls.filter(
      ball => ball.kind === assignedType && ball.pocketed
    ).length;

    score = pocketedObjects;
    root.querySelector("#jan19Score").textContent = score;

    if (cue?.pocketed) {
      finishGame("loss", "Scratch! The cue ball fell into a pocket.");
      return;
    }

    if (eight?.pocketed) {
      if (pocketedObjects === 7) {
        finishGame("win", "You pocketed the 8-ball last. A perfect finish!");
      } else {
        finishGame("loss", "The 8-ball went in too early.");
      }
      return;
    }

    const status = root.querySelector("#jan19EightStatus");
    if (status) status.textContent = pocketedObjects === 7 ? "Ready" : "Waiting";

    if (pocketedObjects === 7) {
      message = "All seven are down. Aim for the 8-ball to win.";
    } else {
      message = `Pocketed ${pocketedObjects} of 7. Keep aiming for your group.`;
    }

    updateMessage();
  }

  function drawTable() {
    const canvas = root.querySelector("#jan19Canvas");
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    context.clearRect(0, 0, POOL_WIDTH_JAN19, POOL_HEIGHT_JAN19);

    // Table rail and felt.
    roundedRect(context, 0, 0, POOL_WIDTH_JAN19, POOL_HEIGHT_JAN19, 28, "#68452e");
    roundedRect(context, 22, 22, POOL_WIDTH_JAN19 - 44, POOL_HEIGHT_JAN19 - 44, 23, "#245d43");
    roundedRect(context, 36, 36, POOL_WIDTH_JAN19 - 72, POOL_HEIGHT_JAN19 - 72, 15, "#176043");

    // Soft table lighting and center spots.
    const light = context.createRadialGradient(390, 230, 30, 390, 230, 350);
    light.addColorStop(0, "#ffffff10");
    light.addColorStop(1, "#071e1610");
    context.fillStyle = light;
    context.fillRect(36, 36, POOL_WIDTH_JAN19 - 72, POOL_HEIGHT_JAN19 - 72);

    context.beginPath();
    context.arc(190, 250, 2, 0, Math.PI * 2);
    context.arc(565, 250, 2, 0, Math.PI * 2);
    context.fillStyle = "#b8d7b533";
    context.fill();

    getPockets().forEach(pocket => {
      context.beginPath();
      context.arc(pocket.x, pocket.y, POCKET_RADIUS_JAN19, 0, Math.PI * 2);
      context.fillStyle = "#101512";
      context.fill();
      context.beginPath();
      context.arc(pocket.x, pocket.y, POCKET_RADIUS_JAN19 - 4, 0, Math.PI * 2);
      context.strokeStyle = "#a17a50";
      context.lineWidth = 3;
      context.stroke();
    });

    balls.forEach(drawBall.bind(null, context));

    if (aiming && aimPoint) {
      drawAim(context);
    }
  }

  function drawBall(context, ball) {
    if (ball.pocketed) return;

    context.save();
    context.beginPath();
    context.arc(ball.x + 2, ball.y + 3, BALL_RADIUS_JAN19, 0, Math.PI * 2);
    context.fillStyle = "#08130e66";
    context.fill();

    const gradient = context.createRadialGradient(
      ball.x - 4,
      ball.y - 5,
      1,
      ball.x,
      ball.y,
      BALL_RADIUS_JAN19
    );

    if (ball.kind === "cue") {
      gradient.addColorStop(0, "#ffffff");
      gradient.addColorStop(1, "#d9d9d2");
    } else if (ball.kind === "eight") {
      gradient.addColorStop(0, "#555");
      gradient.addColorStop(1, "#090909");
    } else {
      const colors = ball.kind === "solids"
        ? ["#e4ba43", "#3976c5", "#d74343", "#673a94", "#e58735", "#298e79", "#9e324b"]
        : ["#e4ba43", "#3976c5", "#d74343", "#673a94", "#e58735", "#298e79", "#9e324b"];
      const color = colors[(ball.number - 1) % colors.length];
      gradient.addColorStop(0, lightenColorJan19(color));
      gradient.addColorStop(1, color);
    }

    context.beginPath();
    context.arc(ball.x, ball.y, BALL_RADIUS_JAN19, 0, Math.PI * 2);
    context.fillStyle = gradient;
    context.fill();

    if (ball.kind === "stripes") {
      context.save();
      context.beginPath();
      context.arc(ball.x, ball.y, BALL_RADIUS_JAN19 - 1, 0, Math.PI * 2);
      context.clip();
      context.fillStyle = "#fff9e8";
      context.fillRect(ball.x - BALL_RADIUS_JAN19, ball.y - 5, BALL_RADIUS_JAN19 * 2, 10);
      context.restore();
    }

    if (ball.kind === "eight" || ball.kind === "solids" || ball.kind === "stripes") {
      context.beginPath();
      context.arc(ball.x, ball.y, 6.5, 0, Math.PI * 2);
      context.fillStyle = "#fffdf4";
      context.fill();

      context.fillStyle = "#171717";
      context.font = "bold 8px sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(ball.kind === "eight" ? "8" : String(ball.number), ball.x, ball.y + 0.5);
    }

    context.restore();
  }

  function drawAim(context) {
    const cue = balls.find(ball => ball.kind === "cue" && !ball.pocketed);
    if (!cue) return;

    const dx = aimPoint.x - cue.x;
    const dy = aimPoint.y - cue.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 1) return;

    const nx = dx / distance;
    const ny = dy / distance;
    const endX = cue.x + nx * 185;
    const endY = cue.y + ny * 185;

    context.save();
    context.setLineDash([7, 8]);
    context.beginPath();
    context.moveTo(cue.x, cue.y);
    context.lineTo(endX, endY);
    context.strokeStyle = "#fffce2";
    context.lineWidth = 2;
    context.stroke();
    context.setLineDash([]);

    const power = Math.min(1, distance / 225);
    const cueStartX = cue.x - nx * (35 + power * 50);
    const cueStartY = cue.y - ny * (35 + power * 50);
    context.beginPath();
    context.moveTo(cueStartX, cueStartY);
    context.lineTo(cue.x - nx * 16, cue.y - ny * 16);
    context.strokeStyle = "#d2b68c";
    context.lineWidth = 5;
    context.stroke();

    context.beginPath();
    context.arc(cue.x, cue.y, 18, 0, Math.PI * 2);
    context.strokeStyle = "#f8edbd88";
    context.lineWidth = 2;
    context.stroke();
    context.restore();
  }

  function getPockets() {
    return [
      { x: 25, y: 25 },
      { x: POOL_WIDTH_JAN19 / 2, y: 20 },
      { x: POOL_WIDTH_JAN19 - 25, y: 25 },
      { x: 25, y: POOL_HEIGHT_JAN19 - 25 },
      { x: POOL_WIDTH_JAN19 / 2, y: POOL_HEIGHT_JAN19 - 20 },
      { x: POOL_WIDTH_JAN19 - 25, y: POOL_HEIGHT_JAN19 - 25 }
    ];
  }

  function ballsMoving() {
    return balls.some(ball =>
      !ball.pocketed && Math.hypot(ball.vx, ball.vy) > 8
    );
  }

  function updateMessage() {
    const messageElement = root.querySelector("#jan19PoolMessage");
    if (messageElement) messageElement.textContent = message;
  }

  function finishGame(result, finalMessage) {
    if (gameOver) return;

    gameOver = true;
    message = finalMessage;
    stopAnimation();

    const card = root.querySelector(".jan19-pool-card");
    const actions = root.querySelector("#jan19ResultActions");

    if (result === "win") {
      card?.classList.add("jan19-pool-won");
      addConfetti();
    } else {
      card?.classList.add("jan19-pool-lost");
    }

    updateMessage();

    actions.innerHTML = `
      <button class="action-button jan19-rerack" id="jan19Rerack" type="button">
        Re-rack
      </button>
      <button class="action-button jan19-save-button" id="jan19Save" type="button">
        Save Memory
      </button>
    `;

    actions.querySelector("#jan19Rerack").addEventListener("click", startGame);
    actions.querySelector("#jan19Save").addEventListener("click", () => {
      onComplete({ result });
    });

    drawTable();
  }

  function addConfetti() {
    const card = root.querySelector(".jan19-pool-card");
    if (!card) return;

    for (let index = 0; index < 20; index++) {
      const piece = document.createElement("span");
      piece.className = `jan19-confetti jan19-confetti-${index % 4}`;
      piece.style.left = `${Math.random() * 96}%`;
      piece.style.animationDelay = `${Math.random() * 0.9}s`;
      card.appendChild(piece);
      window.setTimeout(() => piece.remove(), 2800);
    }
  }

  function addWordleButton(text, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button jan19-next-button";
    button.textContent = text;
    button.addEventListener("click", callback);
    root.querySelector(".jan19-card").appendChild(button);
  }

  function returnToCalendar() {
    stopAnimation();
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function getTileStatusesJan19(guess, target) {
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

function randomItemJan19(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function roundedRect(context, x, y, width, height, radius, color) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
  context.fillStyle = color;
  context.fill();
}

function lightenColorJan19(hex) {
  const value = hex.replace("#", "");
  const number = parseInt(value, 16);
  const r = Math.min(255, ((number >> 16) & 255) + 45);
  const g = Math.min(255, ((number >> 8) & 255) + 45);
  const b = Math.min(255, (number & 255) + 45);
  return `rgb(${r}, ${g}, ${b})`;
}
