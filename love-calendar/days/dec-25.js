const HOLIDAY_WORDS_DEC25 = [
  "SNOW", "STAR", "HOLLY", "CAROL", "CANDY", "SUGAR",
  "SPICE", "MINTY", "COCOA", "HEART", "SMILE", "LAUGH",
  "DANCE", "FAITH", "LIGHT", "WARM", "COZYS", "SNOWY",
  "FROST", "SMALL", "THICK", "HEAVY", "CLEAN", "DIRTY",
  "YOUNG", "EARLY", "LATER", "CLOUD", "BEACH", "OCEAN",
  "RIVER", "PAPER", "COLOR", "PAINT", "WRITE", "SCORE",
  "SHORT", "WIDE", "SILVER"
];

const HOLIDAY_FRUITS_DEC25 = [
  { name: "Cherry", radius: 14, color: "#d93649", highlight: "#ff9a91" },
  { name: "Strawberry", radius: 21, color: "#e84353", highlight: "#ff9b8b" },
  { name: "Orange", radius: 28, color: "#ed8c2d", highlight: "#ffd16b" },
  { name: "Pomegranate", radius: 36, color: "#9d2340", highlight: "#ed7180" },
  { name: "Watermelon", radius: 46, color: "#32986a", highlight: "#f37370" }
];

const HOLIDAY_FRUIT_MAX = HOLIDAY_FRUITS_DEC25.length - 1;

export function renderDecember25(root, onComplete) {
  let answer = randomHolidayWord();
  let guesses = [];

  renderWordle();

  function renderWordle() {
    root.innerHTML = `
      <section class="panel dec25-panel">
        <button class="back-button" id="dec25Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec25-card">
          <p class="dec25-eyebrow">DECEMBER 25 · A LITTLE CHRISTMAS MAGIC</p>
          <h2>Holiday Wordle</h2>
          <p>Guess the five-letter holiday word in six tries.</p>

          <form class="dec25-wordle-form" id="dec25WordleForm">
            <label for="dec25Guess"><b>Your five-letter guess</b></label>
            <div class="dec25-input-row">
              <input
                id="dec25Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter holiday word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="dec25-wordle-board" id="dec25WordleBoard" aria-live="polite"></div>
          <p class="dec25-message" id="dec25WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#dec25Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#dec25WordleForm");
    const input = root.querySelector("#dec25Guess");
    const board = root.querySelector("#dec25WordleBoard");
    const message = root.querySelector("#dec25WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidHolidayGuess(guess)) {
        message.textContent = "Try a holiday, winter, or gift-related word.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "You got it! Time for a holiday fruit merge.";
        addButton(root, "Open the Holiday Gift Shop", startFruitGame);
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
      row.className = "dec25-wordle-row";

      const statuses = getTileStatuses(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `dec25-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function startFruitGame() {
    root.innerHTML = `
      <section class="panel dec25-panel">
        <button class="back-button" id="dec25Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec25-card dec25-fruit-card">
          <p class="dec25-eyebrow">HOLIDAY GIFT SHOP · FRUIT MERGE</p>
          <h2>Suika: Winter Fruit</h2>
          <p>Move the fruit left and right, then drop it into the jar. Match two of the same fruit to merge them!</p>

          <div class="dec25-fruit-stats">
            <p>Next fruit: <b id="dec25NextFruit">Cherry</b></p>
            <p>Score: <b id="dec25Score">0</b></p>
          </div>

          <div class="dec25-canvas-wrap">
            <canvas
              class="dec25-canvas"
              id="dec25Canvas"
              aria-label="Holiday fruit merging game. Move left or right and click or press space to drop fruit."
            ></canvas>
            <div class="dec25-game-overlay" id="dec25GameOverlay" hidden></div>
          </div>

          <p class="dec25-controls">
            Move with your mouse or touch. Click, tap, or press Space to drop.
          </p>
          <p class="dec25-message" id="dec25FruitMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#dec25Back").addEventListener("click", returnToCalendar);

    const canvas = root.querySelector("#dec25Canvas");
    const context = canvas.getContext("2d");
    const nextLabel = root.querySelector("#dec25NextFruit");
    const scoreLabel = root.querySelector("#dec25Score");
    const message = root.querySelector("#dec25FruitMessage");
    const overlay = root.querySelector("#dec25GameOverlay");

    if (!context) {
      message.textContent = "Sorry, this browser cannot start the canvas game.";
      return;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let animationId = null;
    let gameActive = true;
    let pointerX = 0;
    let currentFruitLevel = randomStartingFruitLevel();
    let queuedFruitLevel = randomStartingFruitLevel();
    let score = 0;
    let nextDropAllowed = true;
    let lastFrameTime = 0;
    let overflowFrames = 0;

    const fruits = [];
    const effects = [];
    const jar = {
      left: 38,
      right: 0,
      top: 72,
      bottom: 0
    };

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      const nextWidth = Math.max(280, rect.width);
      const nextHeight = Math.max(420, Math.min(620, window.innerHeight * 0.63));

      width = nextWidth;
      height = nextHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      jar.left = Math.max(18, width * 0.11);
      jar.right = width - jar.left;
      jar.top = Math.max(68, height * 0.14);
      jar.bottom = height - 22;

      pointerX = clamp(pointerX || width / 2, jar.left + 24, jar.right - 24);
    }

    function updateNextLabel() {
      nextLabel.textContent = HOLIDAY_FRUITS_DEC25[queuedFruitLevel].name;
    }

    function pointerPosition(event) {
      const rect = canvas.getBoundingClientRect();
      pointerX = clamp(event.clientX - rect.left, jar.left + 22, jar.right - 22);
    }

    function dropFruit() {
      if (!gameActive || !nextDropAllowed) return;

      const radius = HOLIDAY_FRUITS_DEC25[currentFruitLevel].radius;

      fruits.push({
        x: clamp(pointerX, jar.left + radius, jar.right - radius),
        y: jar.top + radius + 8,
        vx: 0,
        vy: 0,
        radius,
        level: currentFruitLevel,
        age: 0,
        resting: false
      });

      currentFruitLevel = queuedFruitLevel;
      queuedFruitLevel = randomStartingFruitLevel();
      updateNextLabel();

      nextDropAllowed = false;
      window.setTimeout(() => {
        nextDropAllowed = true;
      }, 380);
    }

    canvas.addEventListener("pointermove", pointerPosition);
    canvas.addEventListener("pointerdown", event => {
      event.preventDefault();
      pointerPosition(event);
      dropFruit();
    });

    function onKeyDown(event) {
      if (!gameActive) return;

      if (event.code === "Space") {
        event.preventDefault();
        dropFruit();
      } else if (event.code === "ArrowLeft" || event.key.toLowerCase() === "a") {
        pointerX = clamp(pointerX - 22, jar.left + 24, jar.right - 24);
      } else if (event.code === "ArrowRight" || event.key.toLowerCase() === "d") {
        pointerX = clamp(pointerX + 22, jar.left + 24, jar.right - 24);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", resizeCanvas);

    resizeCanvas();
    updateNextLabel();

    function frame(timestamp) {
      if (!gameActive) return;

      const delta = lastFrameTime ? Math.min((timestamp - lastFrameTime) / 16.67, 2) : 1;
      lastFrameTime = timestamp;

      updatePhysics(delta);
      drawScene();

      animationId = window.requestAnimationFrame(frame);
    }

    function updatePhysics(delta) {
      for (const fruit of fruits) {
        fruit.age += delta;
        fruit.vy += 0.22 * delta;
        fruit.vy = Math.min(fruit.vy, 8);
        fruit.x += fruit.vx * delta;
        fruit.y += fruit.vy * delta;

        fruit.vx *= Math.pow(0.99, delta);

        if (fruit.x - fruit.radius < jar.left) {
          fruit.x = jar.left + fruit.radius;
          fruit.vx = Math.abs(fruit.vx) * 0.32;
        } else if (fruit.x + fruit.radius > jar.right) {
          fruit.x = jar.right - fruit.radius;
          fruit.vx = -Math.abs(fruit.vx) * 0.32;
        }

        if (fruit.y + fruit.radius > jar.bottom) {
          fruit.y = jar.bottom - fruit.radius;
          fruit.vy *= -0.2;
          if (Math.abs(fruit.vy) < 0.7) fruit.vy = 0;
        }
      }

      // Resolve collisions and merge identical fruit.
      for (let i = 0; i < fruits.length; i++) {
        for (let j = i + 1; j < fruits.length; j++) {
          const a = fruits[i];
          const b = fruits[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distance = Math.hypot(dx, dy) || 0.001;
          const minimumDistance = a.radius + b.radius;

          if (distance >= minimumDistance) continue;

          if (a.level === b.level && a.level < HOLIDAY_FRUIT_MAX) {
            mergeFruits(i, j, (a.x + b.x) / 2, (a.y + b.y) / 2);
            i = Math.max(-1, i - 1);
            break;
          }

          const overlap = minimumDistance - distance;
          const nx = dx / distance;
          const ny = dy / distance;
          const separate = overlap * 0.5;

          a.x -= nx * separate;
          a.y -= ny * separate;
          b.x += nx * separate;
          b.y += ny * separate;

          const closingVelocity = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;

          if (closingVelocity < 0) {
            const impulse = closingVelocity * 0.17;
            a.vx += impulse * nx;
            a.vy += impulse * ny;
            b.vx -= impulse * nx;
            b.vy -= impulse * ny;
          }

          if (a.y + a.radius > jar.bottom) {
            a.y = jar.bottom - a.radius;
            a.vy = 0;
          }
          if (b.y + b.radius > jar.bottom) {
            b.y = jar.bottom - b.radius;
            b.vy = 0;
          }
        }
      }

      for (let i = fruits.length - 1; i >= 0; i--) {
        const fruit = fruits[i];

        if (
          fruit.y - fruit.radius < jar.top &&
          fruit.age > 45 &&
          Math.abs(fruit.vy) < 1.4
        ) {
          overflowFrames++;
          break;
        }
      }

      if (overflowFrames > 48) {
        endGame(false);
      } else {
        overflowFrames = Math.max(0, overflowFrames - 1);
      }

      updateEffects(delta);
    }

    function mergeFruits(indexA, indexB, x, y) {
      const a = fruits[indexA];
      const nextLevel = a.level + 1;

      fruits.splice(indexB, 1);
      fruits.splice(indexA, 1);

      effects.push({
        x,
        y,
        age: 0,
        type: "merge"
      });

      playMergeSound();

      if (nextLevel >= HOLIDAY_FRUIT_MAX) {
        const fruit = HOLIDAY_FRUITS_DEC25[nextLevel];
        fruits.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 1.5,
          vy: -2,
          radius: fruit.radius,
          level: nextLevel,
          age: 0,
          resting: false
        });

        score += 100;
        scoreLabel.textContent = score;
        endGame(true);
        return;
      }

      const fruit = HOLIDAY_FRUITS_DEC25[nextLevel];
      fruits.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 1.5,
        vy: -2.3,
        radius: fruit.radius,
        level: nextLevel,
        age: 0,
        resting: false
      });

      score += (nextLevel + 1) * 10;
      scoreLabel.textContent = score;
    }

    function updateEffects(delta) {
      for (let i = effects.length - 1; i >= 0; i--) {
        effects[i].age += delta;

        if (effects[i].age > 35) {
          effects.splice(i, 1);
        }
      }
    }

    function drawScene() {
      context.clearRect(0, 0, width, height);

      drawWinterBackground();
      drawJar();
      drawDropIndicator();

      fruits.forEach(drawFruit);
      effects.forEach(drawMergeEffect);
    }

    function drawWinterBackground() {
      const sky = context.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, "#fffdfb");
      sky.addColorStop(0.55, "#edf2f2");
      sky.addColorStop(1, "#dfebe7");

      context.fillStyle = sky;
      context.fillRect(0, 0, width, height);

      // Soft winter window and distant snow-covered hills.
      context.fillStyle = "rgba(255,255,255,0.7)";
      context.fillRect(width * 0.08, 16, width * 0.84, 34);

      context.fillStyle = "rgba(180,205,198,0.38)";
      context.beginPath();
      context.moveTo(0, height * 0.34);
      context.quadraticCurveTo(width * 0.25, height * 0.25, width * 0.48, height * 0.35);
      context.quadraticCurveTo(width * 0.75, height * 0.23, width, height * 0.34);
      context.lineTo(width, height);
      context.lineTo(0, height);
      context.closePath();
      context.fill();

      // Gentle snow-like dots.
      for (let i = 0; i < 20; i++) {
        const x = (i * 67 + 29) % width;
        const y = (i * 43 + 18) % Math.max(1, height * 0.75);

        context.beginPath();
        context.arc(x, y, i % 3 === 0 ? 2 : 1.3, 0, Math.PI * 2);
        context.fillStyle = "rgba(255,255,255,0.8)";
        context.fill();
      }
    }

    function drawJar() {
      const jarGradient = context.createLinearGradient(jar.left, 0, jar.right, 0);
      jarGradient.addColorStop(0, "rgba(255,255,255,0.12)");
      jarGradient.addColorStop(0.06, "rgba(255,255,255,0.44)");
      jarGradient.addColorStop(0.5, "rgba(255,255,255,0.12)");
      jarGradient.addColorStop(0.94, "rgba(255,255,255,0.42)");
      jarGradient.addColorStop(1, "rgba(255,255,255,0.1)");

      context.save();
      context.shadowColor = "rgba(117, 178, 161, 0.55)";
      context.shadowBlur = 16;
      context.fillStyle = jarGradient;
      context.strokeStyle = "rgba(91, 143, 132, 0.8)";
      context.lineWidth = 5;

      context.beginPath();
      context.moveTo(jar.left + 16, jar.top);
      context.lineTo(jar.right - 16, jar.top);
      context.lineTo(jar.right, jar.top + 22);
      context.lineTo(jar.right - 4, jar.bottom - 18);
      context.quadraticCurveTo(jar.right - 4, jar.bottom, jar.right - 22, jar.bottom);
      context.lineTo(jar.left + 22, jar.bottom);
      context.quadraticCurveTo(jar.left + 4, jar.bottom, jar.left + 4, jar.bottom - 18);
      context.lineTo(jar.left, jar.top + 22);
      context.closePath();
      context.fill();
      context.stroke();
      context.restore();

      context.save();
      context.strokeStyle = "rgba(87, 128, 119, 0.72)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(jar.left + 7, jar.top + 14);
      context.lineTo(jar.right - 7, jar.top + 14);
      context.stroke();
      context.restore();

      // Overflow warning line.
      context.save();
      context.setLineDash([7, 6]);
      context.strokeStyle = "rgba(186, 68, 73, 0.48)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(jar.left + 8, jar.top + 49);
      context.lineTo(jar.right - 8, jar.top + 49);
      context.stroke();
      context.restore();
    }

    function drawDropIndicator() {
      if (!gameActive) return;

      const fruit = HOLIDAY_FRUITS_DEC25[currentFruitLevel];
      const x = clamp(pointerX, jar.left + fruit.radius, jar.right - fruit.radius);
      const y = jar.top - fruit.radius - 13;

      context.save();
      context.globalAlpha = 0.72;
      drawFruitShape(x, y, currentFruitLevel, fruit.radius);
      context.restore();

      context.save();
      context.setLineDash([4, 5]);
      context.strokeStyle = "rgba(93, 119, 100, 0.5)";
      context.beginPath();
      context.moveTo(x, jar.top - 4);
      context.lineTo(x, jar.bottom);
      context.stroke();
      context.restore();
    }

    function drawFruit(fruit) {
      const item = HOLIDAY_FRUITS_DEC25[fruit.level];
      drawFruitShape(fruit.x, fruit.y, fruit.level, item.radius);
    }

    function drawFruitShape(x, y, level, radius) {
      const fruit = HOLIDAY_FRUITS_DEC25[level];

      context.save();
      context.shadowColor = `${fruit.color}88`;
      context.shadowBlur = 8;

      const gradient = context.createRadialGradient(
        x - radius * 0.34,
        y - radius * 0.4,
        radius * 0.08,
        x,
        y,
        radius * 1.15
      );

      gradient.addColorStop(0, fruit.highlight);
      gradient.addColorStop(0.48, fruit.color);
      gradient.addColorStop(1, darkenHex(fruit.color, 0.28));

      context.fillStyle = gradient;
      context.strokeStyle = darkenHex(fruit.color, 0.34);
      context.lineWidth = 2;

      context.beginPath();

      if (level === 1) {
        // Strawberry silhouette.
        context.moveTo(x, y + radius);
        context.bezierCurveTo(
          x - radius * 0.95, y + radius * 0.28,
          x - radius * 0.8, y - radius * 0.8,
          x, y - radius * 0.55
        );
        context.bezierCurveTo(
          x + radius * 0.8, y - radius * 0.8,
          x + radius * 0.95, y + radius * 0.28,
          x, y + radius
        );
      } else if (level === 3) {
        // Pomegranate with a softly lobed top.
        context.moveTo(x - radius * 0.9, y - radius * 0.25);
        context.quadraticCurveTo(x - radius, y - radius, x - radius * 0.35, y - radius * 0.88);
        context.lineTo(x - radius * 0.16, y - radius);
        context.lineTo(x, y - radius * 0.78);
        context.lineTo(x + radius * 0.2, y - radius);
        context.quadraticCurveTo(x + radius, y - radius * 0.8, x + radius * 0.9, y - radius * 0.2);
        context.quadraticCurveTo(x + radius, y + radius * 0.8, x, y + radius);
        context.quadraticCurveTo(x - radius, y + radius * 0.8, x - radius * 0.9, y - radius * 0.25);
      } else {
        context.arc(x, y, radius, 0, Math.PI * 2);
      }

      context.closePath();
      context.fill();
      context.stroke();

      if (level === 0 || level === 1) {
        context.fillStyle = "#5b8545";
        context.beginPath();
        context.ellipse(x, y - radius * 0.82, radius * 0.34, radius * 0.12, -0.45, 0, Math.PI * 2);
        context.fill();

        if (level === 1) {
          context.fillStyle = "rgba(255, 235, 177, 0.78)";
          for (let i = 0; i < 5; i++) {
            const sx = x + Math.sin(i * 2.4) * radius * 0.48;
            const sy = y - radius * 0.18 + Math.cos(i * 2.4) * radius * 0.38;
            context.beginPath();
            context.ellipse(sx, sy, 1.3, 2.2, 0.4, 0, Math.PI * 2);
            context.fill();
          }
        }
      }

      if (level === 2) {
        context.strokeStyle = "rgba(255, 235, 168, 0.8)";
        context.lineWidth = 2;
        context.beginPath();
        context.arc(x, y, radius * 0.72, -0.75, 0.75);
        context.stroke();
      }

      if (level === 4) {
        context.fillStyle = "#29744e";
        context.beginPath();
        context.ellipse(x, y - radius * 0.86, radius * 0.37, radius * 0.14, -0.4, 0, Math.PI * 2);
        context.fill();

        context.save();
        context.beginPath();
        context.arc(x, y, radius * 0.78, 0, Math.PI * 2);
        context.clip();
        context.fillStyle = "#ef6d70";
        context.beginPath();
        context.arc(x + radius * 0.18, y + radius * 0.15, radius * 0.52, 0, Math.PI * 2);
        context.fill();
        context.restore();
      }

      // Glossy highlight.
      context.fillStyle = "rgba(255,255,255,0.42)";
      context.beginPath();
      context.ellipse(
        x - radius * 0.34,
        y - radius * 0.34,
        radius * 0.18,
        radius * 0.3,
        -0.55,
        0,
        Math.PI * 2
      );
      context.fill();

      context.restore();
    }

    function drawMergeEffect(effect) {
      const progress = effect.age / 35;
      const radius = 10 + progress * 34;

      context.save();
      context.globalAlpha = 1 - progress;
      context.strokeStyle = "#fff2ba";
      context.lineWidth = 4;
      context.beginPath();
      context.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
      context.stroke();

      for (let i = 0; i < 7; i++) {
        const angle = (Math.PI * 2 * i) / 7;
        const x = effect.x + Math.cos(angle) * radius;
        const y = effect.y + Math.sin(angle) * radius;

        context.fillStyle = "#fff7dc";
        context.beginPath();
        context.arc(x, y, 2.5, 0, Math.PI * 2);
        context.fill();
      }

      context.restore();
    }

    function endGame(won) {
      if (!gameActive) return;

      gameActive = false;

      if (animationId !== null) {
        window.cancelAnimationFrame(animationId);
        animationId = null;
      }

      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", resizeCanvas);

      overlay.hidden = false;
      overlay.innerHTML = won
        ? `
          <div class="dec25-result-card">
            <p class="dec25-result-sparkle">✦ ✧ ✦</p>
            <h2>Merry Christmas To The Love of My Life!</h2>
            <p>You made a delicious holiday fruit salad! 🎄</p>
            <button class="action-button" id="dec25SaveMemory" type="button">
              Save this memory
            </button>
          </div>
        `
        : `
          <div class="dec25-result-card">
            <p class="dec25-result-sparkle">❄ ✧ ❄</p>
            <h2>Try Again!</h2>
            <p>The fruit jar overflowed. Give it another cozy try.</p>
            <button class="action-button" id="dec25Retry" type="button">
              Play again
            </button>
          </div>
        `;

      if (won) {
        overlay.querySelector("#dec25SaveMemory").addEventListener("click", onComplete);
      } else {
        overlay.querySelector("#dec25Retry").addEventListener("click", startFruitGame);
      }
    }

    animationId = window.requestAnimationFrame(frame);
  }

  function resetWordle() {
    guesses = [];
    answer = randomHolidayWord();
    renderWordle();
  }

  function returnToCalendar() {
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function randomHolidayWord() {
  return HOLIDAY_WORDS_DEC25[
    Math.floor(Math.random() * HOLIDAY_WORDS_DEC25.length)
  ];
}

function isValidHolidayGuess(word) {
  const validWords = new Set([
    ...HOLIDAY_WORDS_DEC25,
    "GLOVE",
    "ELVES",
    "TREES",
    "GIFTS",
    "NORTH",
    "WREATH",
    "TREAT",
    "MERRY",
    "PINES",
    "MAGIC",
    "PEACE",
    "BELLE"
  ]);

  return validWords.has(word);
}

function getTileStatuses(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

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

function addButton(container, text, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "action-button dec25-next-button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  container.querySelector(".dec25-card").appendChild(button);
}

function randomStartingFruitLevel() {
  return Math.random() < 0.8 ? 0 : 1;
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function darkenHex(hex, amount) {
  const value = hex.replace("#", "");
  const red = parseInt(value.slice(0, 2), 16);
  const green = parseInt(value.slice(2, 4), 16);
  const blue = parseInt(value.slice(4, 6), 16);

  return `rgb(
    ${Math.round(red * (1 - amount))},
    ${Math.round(green * (1 - amount))},
    ${Math.round(blue * (1 - amount))}
  )`;
}

function playMergeSound() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const audio = new AudioContextClass();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(740, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(420, audio.currentTime + 0.12);
    gain.gain.setValueAtTime(0.045, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.16);

    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.17);
    oscillator.onended = () => audio.close();
  } catch {
    // Merging and its visual effect still work if audio is unavailable.
  }
}
