const BEE_WORDS_DEC28 = [
  "HONEY",
  "SWARM",
  "POLLS",
  "QUEEN",
  "BUZZY",
  "WAXEN",
  "NECTR",
  "SWEET"
];

export function renderDecember28(root, onComplete) {
  let answer = randomItem(BEE_WORDS_DEC28);
  let guesses = [];
  let animationId = null;
  let gameActive = false;
  let hasStarted = false;
  let lastFrameTime = 0;
  let elapsed = 0;
  let score = 0;
  let beeY = 0;
  let beeVelocity = 0;
  let obstacles = [];
  let particles = [];
  let lastObstacleId = 0;

  renderWordle();

  function renderWordle() {
    stopGame();

    root.innerHTML = `
      <section class="panel dec28-panel">
        <button class="back-button" id="dec28Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec28-card">
          <p class="dec28-eyebrow">DECEMBER 28 · A LITTLE MEADOW MAGIC</p>
          <h2>Bee Wordle</h2>
          <p>Guess the five-letter bee or hive word in six tries.</p>

          <form class="dec28-wordle-form" id="dec28WordleForm">
            <label for="dec28Guess"><b>Your five-letter guess</b></label>
            <div class="dec28-input-row">
              <input
                id="dec28Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter bee or hive word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="dec28-wordle-board" id="dec28WordleBoard" aria-live="polite"></div>
          <p class="dec28-message" id="dec28WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#dec28Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#dec28WordleForm");
    const input = root.querySelector("#dec28Guess");
    const board = root.querySelector("#dec28WordleBoard");
    const message = root.querySelector("#dec28WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidBeeGuess(guess)) {
        message.textContent = "Try a bee, garden, or honey-related word.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "That's the buzz! Get ready to fly.";
        addButton(root, "Start Flappy Bee", renderFlappyBee);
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
      row.className = "dec28-wordle-row";

      const statuses = getTileStatuses(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `dec28-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function renderFlappyBee() {
    stopGame();

    root.innerHTML = `
      <section class="panel dec28-panel">
        <button class="back-button" id="dec28Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec28-card dec28-flight-card">
          <p class="dec28-eyebrow">PART 2 · HONEYCOMB HOP</p>
          <h2>Flappy Bee</h2>
          <p>Flap through the meadow. Fly for 60 seconds or pass 15 flower pairs!</p>

          <div class="dec28-game-stats">
            <p>Flowers passed: <b id="dec28Score">0</b> / 15</p>
            <p>Time: <b id="dec28Time">60</b>s</p>
          </div>

          <div class="dec28-game-wrap" id="dec28GameWrap">
            <canvas
              class="dec28-canvas"
              id="dec28Canvas"
              aria-label="Flappy Bee game. Tap or press space to fly upward and avoid the flowers."
            ></canvas>

            <div class="dec28-overlay" id="dec28Overlay">
              <div class="dec28-overlay-card">
                <p class="dec28-overlay-sparkle">✦ ✧ ✦</p>
                <h3 id="dec28OverlayTitle">Tap to Fly!</h3>
                <p id="dec28OverlayText">
                  Tap the meadow or press Space to flap through the flowers.
                </p>
                <button class="action-button" id="dec28Start" type="button">
                  Tap to Fly!
                </button>
              </div>
            </div>
          </div>

          <p class="dec28-controls">
            Tap or click to flap. You can also press Space or ↑.
          </p>
          <p class="dec28-message" id="dec28GameMessage" aria-live="polite"></p>
          <div class="dec28-end-actions" id="dec28EndActions"></div>
        </div>
      </section>
    `;

    const canvas = root.querySelector("#dec28Canvas");
    const context = canvas.getContext("2d");
    const overlay = root.querySelector("#dec28Overlay");
    const overlayTitle = root.querySelector("#dec28OverlayTitle");
    const overlayText = root.querySelector("#dec28OverlayText");
    const startButton = root.querySelector("#dec28Start");
    const scoreElement = root.querySelector("#dec28Score");
    const timeElement = root.querySelector("#dec28Time");
    const message = root.querySelector("#dec28GameMessage");
    const endActions = root.querySelector("#dec28EndActions");

    if (!context) {
      message.textContent = "Sorry, this browser can't start the canvas game.";
      return;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let beeX = 0;
    let groundY = 0;
    let skyOffset = 0;

    const bee = {
      radius: 15
    };

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(280, rect.width);
      height = Math.max(420, Math.min(580, window.innerHeight * 0.66));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      beeX = width * 0.26;
      groundY = height - 28;

      if (!hasStarted) {
        beeY = height * 0.46;
      } else {
        beeY = clamp(beeY, bee.radius, groundY - bee.radius);
      }

      drawScene();
    }

    function beginGame() {
      if (gameActive) return;

      hasStarted = true;
      gameActive = true;
      elapsed = 0;
      score = 0;
      beeY = height * 0.48;
      beeVelocity = 0;
      obstacles = [];
      particles = [];
      lastObstacleId = 0;
      lastFrameTime = 0;
      skyOffset = 0;
      scoreElement.textContent = "0";
      timeElement.textContent = "60";
      message.textContent = "";
      endActions.replaceChildren();
      overlay.hidden = true;

      flap();
      spawnObstacle(width + 60);
      animationId = window.requestAnimationFrame(frame);
    }

    function flap() {
      if (!gameActive) return;
      beeVelocity = -5.1;
      createSparkles(beeX, beeY, 3);
    }

    function handlePointer(event) {
      event.preventDefault();

      if (!hasStarted) {
        beginGame();
      } else {
        flap();
      }
    }

    function handleKeyDown(event) {
      if (event.code !== "Space" && event.code !== "ArrowUp") return;
      event.preventDefault();

      if (!hasStarted) {
        beginGame();
      } else {
        flap();
      }
    }

    canvas.addEventListener("pointerdown", handlePointer);
    startButton.addEventListener("click", beginGame);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", resizeCanvas);

    resizeCanvas();
    drawScene();

    function frame(timestamp) {
      if (!gameActive) return;

      const delta = lastFrameTime
        ? Math.min((timestamp - lastFrameTime) / 16.67, 2)
        : 1;

      lastFrameTime = timestamp;
      elapsed += delta / 60;
      skyOffset += 0.7 * delta;

      updateGame(delta);
      drawScene();

      if (gameActive) {
        animationId = window.requestAnimationFrame(frame);
      }
    }

    function updateGame(delta) {
      beeVelocity += 0.24 * delta;
      beeVelocity = Math.min(beeVelocity, 6.8);
      beeY += beeVelocity * delta;

      if (beeY - bee.radius < 0 || beeY + bee.radius > groundY) {
        endGame(false, "The meadow caught you! Try another flight.");
        return;
      }

      const elapsedSeconds = elapsed / 60;

      if (
        elapsedSeconds >= 60 ||
        score >= 15
      ) {
        endGame(true, "What a beautiful flight!");
        return;
      }

      const obstacleSpeed = 2.2;

      obstacles.forEach(obstacle => {
        obstacle.x -= obstacleSpeed * delta;

        if (!obstacle.passed && obstacle.x + obstacle.width < beeX) {
          obstacle.passed = true;
          score++;
          scoreElement.textContent = score;
          createSparkles(beeX, beeY, 8);
          playTing();
        }

        if (collidesWithObstacle(obstacle)) {
          endGame(false, "A flower got in your way. Try again!");
        }
      });

      if (!gameActive) return;

      obstacles = obstacles.filter(obstacle => obstacle.x + obstacle.width > -10);

      const lastObstacle = obstacles[obstacles.length - 1];

      if (!lastObstacle || lastObstacle.x < width - 205) {
        spawnObstacle(width + 25);
      }

      particles.forEach(particle => {
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        particle.life -= delta;
      });

      particles = particles.filter(particle => particle.life > 0);
    }

    function spawnObstacle(x) {
      const gapHeight = Math.max(145, Math.min(190, height * 0.34));
      const margin = 80;
      const gapCenter = margin + Math.random() * (height - gapHeight - margin * 2);

      obstacles.push({
        id: lastObstacleId++,
        x,
        width: 52,
        gapY: gapCenter,
        gapHeight,
        passed: false,
        flowerType: Math.random() < 0.7 ? "sunflower" : "clover"
      });
    }

    function collidesWithObstacle(obstacle) {
      const withinX =
        beeX + bee.radius > obstacle.x &&
        beeX - bee.radius < obstacle.x + obstacle.width;

      if (!withinX) return false;

      const gapTop = obstacle.gapY - obstacle.gapHeight / 2;
      const gapBottom = obstacle.gapY + obstacle.gapHeight / 2;

      return beeY - bee.radius < gapTop || beeY + bee.radius > gapBottom;
    }

    function createSparkles(x, y, count) {
      for (let i = 0; i < count; i++) {
        particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 3,
          vy: (Math.random() - 0.5) * 3,
          life: 20 + Math.random() * 14,
          size: 2 + Math.random() * 3
        });
      }
    }

    function drawScene() {
      if (!context || !width || !height) return;

      drawMeadowBackground();
      obstacles.forEach(drawObstacle);
      drawGround();
      particles.forEach(drawParticle);

      if (hasStarted || !gameActive) {
        drawBee(beeX, beeY);
      }
    }

    function drawMeadowBackground() {
      const sky = context.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, "#fff9d9");
      sky.addColorStop(0.65, "#e9f3c6");
      sky.addColorStop(1, "#cfe3a5");

      context.fillStyle = sky;
      context.fillRect(0, 0, width, height);

      // Distant rolling meadow.
      context.fillStyle = "#c7dfa3";
      context.beginPath();
      context.moveTo(0, height * 0.7);
      context.quadraticCurveTo(width * 0.3, height * 0.55, width * 0.55, height * 0.7);
      context.quadraticCurveTo(width * 0.8, height * 0.58, width, height * 0.69);
      context.lineTo(width, height);
      context.lineTo(0, height);
      context.closePath();
      context.fill();

      // Sun.
      context.save();
      context.fillStyle = "rgba(255, 221, 112, 0.75)";
      context.shadowColor = "rgba(255, 221, 112, 0.6)";
      context.shadowBlur = 22;
      context.beginPath();
      context.arc(width * 0.8, height * 0.16, 28, 0, Math.PI * 2);
      context.fill();
      context.restore();

      // Scrolling, scattered meadow leaves and tiny flowers.
      for (let i = 0; i < 22; i++) {
        const x = ((i * 71 - skyOffset * (i % 3 + 1)) % (width + 45) + width + 45) % (width + 45);
        const y = height * 0.28 + ((i * 47) % Math.floor(height * 0.52));

        if (i % 3 === 0) {
          drawSmallFlower(x, y, i % 2 ? "#f4c4cf" : "#fff3a5");
        } else {
          context.fillStyle = "rgba(91, 145, 77, 0.42)";
          context.beginPath();
          context.ellipse(x, y, 6, 3, -0.5, 0, Math.PI * 2);
          context.fill();
        }
      }
    }

    function drawGround() {
      const grass = context.createLinearGradient(0, groundY, 0, height);
      grass.addColorStop(0, "#86b969");
      grass.addColorStop(1, "#58944f");

      context.fillStyle = grass;
      context.fillRect(0, groundY, width, height - groundY);

      context.fillStyle = "#a4cd74";
      context.fillRect(0, groundY, width, 5);
    }

    function drawObstacle(obstacle) {
      const gapTop = obstacle.gapY - obstacle.gapHeight / 2;
      const gapBottom = obstacle.gapY + obstacle.gapHeight / 2;

      drawFlowerStem(obstacle.x, 0, obstacle.width, gapTop, obstacle.flowerType, true);
      drawFlowerStem(obstacle.x, gapBottom, obstacle.width, groundY - gapBottom, obstacle.flowerType, false);
    }

    function drawFlowerStem(x, y, widthOfStem, heightOfStem, type, upsideDown) {
      if (heightOfStem <= 0) return;

      const stemX = x + widthOfStem / 2;
      const gradient = context.createLinearGradient(x, 0, x + widthOfStem, 0);
      gradient.addColorStop(0, "#5b9549");
      gradient.addColorStop(0.5, "#95c96b");
      gradient.addColorStop(1, "#4e8745");

      context.fillStyle = gradient;
      context.fillRect(stemX - 7, y, 14, heightOfStem);

      // Leaves along the stem.
      context.fillStyle = "#5e9b4a";
      for (let leafY = y + 24; leafY < y + heightOfStem - 12; leafY += 45) {
        context.beginPath();
        const direction = Math.floor(leafY / 45) % 2 ? -1 : 1;
        context.ellipse(stemX + direction * 12, leafY, 14, 6, direction * 0.45, 0, Math.PI * 2);
        context.fill();
      }

      if (type === "sunflower") {
        drawSunflower(stemX, upsideDown ? y + heightOfStem - 3 : y + 4, upsideDown);
      } else {
        drawClover(stemX, upsideDown ? y + heightOfStem - 3 : y + 4, upsideDown);
      }
    }

    function drawSunflower(x, y, upsideDown) {
      context.save();

      for (let i = 0; i < 10; i++) {
        const angle = (Math.PI * 2 * i) / 10;
        context.fillStyle = "#f2c74e";
        context.beginPath();
        context.ellipse(
          x + Math.cos(angle) * 11,
          y + Math.sin(angle) * 11,
          6,
          10,
          angle,
          0,
          Math.PI * 2
        );
        context.fill();
      }

      context.fillStyle = "#79502c";
      context.beginPath();
      context.arc(x, y, 8, 0, Math.PI * 2);
      context.fill();

      context.fillStyle = "#d49a3d";
      context.beginPath();
      context.arc(x - 2, y - 2, 2, 0, Math.PI * 2);
      context.fill();

      context.restore();
    }

    function drawClover(x, y) {
      context.fillStyle = "#72a958";

      [
        [-5, -5],
        [5, -5],
        [-5, 5],
        [5, 5]
      ].forEach(([dx, dy]) => {
        context.beginPath();
        context.arc(x + dx, y + dy, 7, 0, Math.PI * 2);
        context.fill();
      });

      context.fillStyle = "#fffdf1";
      context.beginPath();
      context.arc(x, y, 2.5, 0, Math.PI * 2);
      context.fill();
    }

    function drawBee(x, y) {
      context.save();

      // Wings flutter with a small time-based movement.
      const wingLift = Math.sin(performance.now() / 40) * 4;

      context.fillStyle = "rgba(255,255,255,0.84)";
      context.beginPath();
      context.ellipse(x - 6, y - 14 - wingLift, 9, 5, -0.6, 0, Math.PI * 2);
      context.ellipse(x + 6, y - 14 + wingLift, 9, 5, 0.6, 0, Math.PI * 2);
      context.fill();

      const beeGradient = context.createRadialGradient(
        x - 5, y - 5, 2,
        x, y, bee.radius + 4
      );
      beeGradient.addColorStop(0, "#fff6a5");
      beeGradient.addColorStop(0.65, "#f4cf49");
      beeGradient.addColorStop(1, "#dca929");

      context.shadowColor = "rgba(213, 165, 45, 0.4)";
      context.shadowBlur = 8;
      context.fillStyle = beeGradient;
      context.strokeStyle = "#a87b2c";
      context.lineWidth = 1.5;

      context.beginPath();
      context.arc(x, y, bee.radius, 0, Math.PI * 2);
      context.fill();
      context.stroke();

      context.shadowBlur = 0;

      // Bee stripes.
      context.save();
      context.beginPath();
      context.arc(x, y, bee.radius - 1, 0, Math.PI * 2);
      context.clip();

      context.strokeStyle = "#614b2e";
      context.lineWidth = 4;
      context.beginPath();
      context.moveTo(x + 2, y - 15);
      context.lineTo(x + 2, y + 15);
      context.moveTo(x + 9, y - 11);
      context.lineTo(x + 9, y + 11);
      context.stroke();
      context.restore();

      // Face.
      context.fillStyle = "#423d31";
      context.beginPath();
      context.arc(x - 5, y - 2, 1.7, 0, Math.PI * 2);
      context.arc(x + 2, y - 2, 1.7, 0, Math.PI * 2);
      context.fill();

      context.strokeStyle = "#a75e53";
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(x - 1.5, y + 2, 3, 0.2, Math.PI - 0.2);
      context.stroke();

      context.restore();
    }

    function drawSmallFlower(x, y, color) {
      context.fillStyle = color;

      for (let i = 0; i < 5; i++) {
        const angle = (Math.PI * 2 * i) / 5;
        context.beginPath();
        context.arc(
          x + Math.cos(angle) * 4,
          y + Math.sin(angle) * 4,
          3,
          0,
          Math.PI * 2
        );
        context.fill();
      }

      context.fillStyle = "#dda93e";
      context.beginPath();
      context.arc(x, y, 2.2, 0, Math.PI * 2);
      context.fill();
    }

    function drawParticle(particle) {
      context.save();
      context.globalAlpha = Math.min(1, particle.life / 12);
      context.fillStyle = "#fff8bf";
      context.shadowColor = "#fff3a5";
      context.shadowBlur = 7;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }

    startButton.addEventListener("click", beginGame);
  }

  function endGame(won, resultMessage) {
    if (!gameActive) return;

    gameActive = false;

    if (animationId !== null) {
      window.cancelAnimationFrame(animationId);
      animationId = null;
    }

    const overlay = root.querySelector("#dec28Overlay");
    const title = root.querySelector("#dec28OverlayTitle");
    const text = root.querySelector("#dec28OverlayText");
    const startButton = root.querySelector("#dec28Start");
    const endActions = root.querySelector("#dec28EndActions");
    const message = root.querySelector("#dec28GameMessage");

    if (!overlay || !title || !text || !startButton || !endActions) return;

    overlay.hidden = false;
    title.textContent = won ? "Sweet flight!" : "Game Over";
    text.textContent = `Score: ${score}. ${resultMessage}`;
    startButton.hidden = true;
    message.textContent = won
      ? "You flew through the meadow like a little honeybee!"
      : "The flowers will be here for your next try.";

    endActions.replaceChildren();

    const tryAgain = document.createElement("button");
    tryAgain.type = "button";
    tryAgain.className = "action-button";
    tryAgain.textContent = "Try Again";
    tryAgain.addEventListener("click", renderFlappyBee);

    const saveMemory = document.createElement("button");
    saveMemory.type = "button";
    saveMemory.className = "action-button dec28-save-button";
    saveMemory.textContent = "Save Memory";
    saveMemory.addEventListener("click", () => {
      onComplete({ result: won ? "win" : "loss", score });
    });

    endActions.append(tryAgain, saveMemory);
  }

  function resetWordle() {
    guesses = [];
    answer = randomItem(BEE_WORDS_DEC28);
    renderWordle();
  }

  function stopGame() {
    gameActive = false;

    if (animationId !== null) {
      window.cancelAnimationFrame(animationId);
      animationId = null;
    }
  }

  function returnToCalendar() {
    stopGame();
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function isValidBeeGuess(word) {
  return new Set([
    ...BEE_WORDS_DEC28,
    "HIVES",
    "QUEEN",
    "HONEY",
    "SWEET",
    "FLOWR",
    "FLORA",
    "BLOOM",
    "BUZZS"
  ]).has(word);
}

function getTileStatuses(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Mark exact matches first for correct repeated-letter handling.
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
  button.className = "action-button dec28-next-button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  container.querySelector(".dec28-card").appendChild(button);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function playTing() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const audio = new AudioContextClass();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1320, audio.currentTime + 0.09);
    gain.gain.setValueAtTime(0.04, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.13);

    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.14);
    oscillator.onended = () => audio.close();
  } catch {
    // The sparkle feedback works even if audio is unavailable.
  }
}
