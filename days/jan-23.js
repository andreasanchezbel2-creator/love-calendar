const FINALE_WORDS_JAN23 = ["YOURS", "FOREV", "GIFTY", "PRIZE", "LOVED"];
const BUBBLE_COLORS_JAN23 = ["coral", "blue", "gold", "mint"];
const BUBBLE_TARGET_JAN23 = 2000;

export function renderJanuary23(root, onComplete) {
  let answer = randomItemJan23(FINALE_WORDS_JAN23);
  let guesses = [];

  let doodleFrameId = null;
  let doodleLastTime = 0;
  let bunny = null;
  let platforms = [];
  let doodleActive = false;

  let bubbleBoard = [];
  let currentBubble = "coral";
  let bubbleScore = 0;
  let bubbleShots = 0;
  let bubbleActive = false;

  let prizeRevealed = false;

  renderWordle();

  function renderWordle() {
    stopDoodle();

    root.innerHTML = `
      <section class="panel jan23-panel">
        <button class="back-button" id="jan23Back" type="button">← Back to Calendar</button>
        <div class="game-card jan23-card">
          <p class="jan23-eyebrow">JANUARY 23 · THE GRAND FINALE</p>
          <h2>Cloud Hopper &amp; Boba Pop</h2>
          <p>Guess the five-letter finale word in six tries to begin your celebration.</p>

          <form id="jan23WordleForm" class="jan23-wordle-form">
            <label for="jan23Guess"><b>Your five-letter guess</b></label>
            <div class="jan23-input-row">
              <input id="jan23Guess" type="text" maxlength="5" autocomplete="off"
                aria-label="Enter a five-letter finale word" required>
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan23-wordle-board" id="jan23WordleBoard" aria-live="polite"></div>
          <p class="jan23-message" id="jan23WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan23Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan23WordleForm");
    const input = root.querySelector("#jan23Guess");
    const board = root.querySelector("#jan23WordleBoard");
    const message = root.querySelector("#jan23WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();
      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!FINALE_WORDS_JAN23.includes(guess)) {
        message.textContent = "Try YOURS, FOREV, GIFTY, PRIZE, or LOVED.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordle(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "The finale is yours. Let the celebration begin!";
        addButton("Start Cloud Hopper", startDoodle);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The word was ${answer}. Try again to unlock the finale.`;
        addButton("Play Wordle Again", resetWordle);
      } else {
        message.textContent =
          "Green is the right spot, yellow is elsewhere, and gray is not in the word.";
      }
    });
  }

  function drawWordle(board) {
    board.replaceChildren();

    guesses.forEach(guess => {
      const row = document.createElement("div");
      row.className = "jan23-wordle-row";
      const statuses = getTileStatusesJan23(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan23-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemJan23(FINALE_WORDS_JAN23);
    guesses = [];
    renderWordle();
  }

  function startDoodle() {
    stopDoodle();
    doodleActive = true;
    doodleLastTime = performance.now();
    bunny = { x: 180, y: 260, vx: 0, vy: -420, height: 0, left: false, right: false };
    platforms = [
      { x: 125, y: 315, width: 105 },
      { x: 35, y: 250, width: 90 },
      { x: 230, y: 190, width: 90 },
      { x: 100, y: 125, width: 95 },
      { x: 15, y: 60, width: 80 }
    ];

    root.innerHTML = `
      <section class="panel jan23-panel">
        <button class="back-button" id="jan23Back" type="button">← Back to Calendar</button>
        <div class="game-card jan23-card jan23-stage-card">
          <p class="jan23-eyebrow">STAGE 1 · CLOUD HOPPER</p>
          <h2>Help the bunny reach the golden cloud</h2>
          <p>Move left and right. The bunny bounces automatically. Reach 200 height points.</p>
          <div class="jan23-stage-stats">Height: <b id="jan23Height">0</b> / 200</div>
          <canvas id="jan23DoodleCanvas" width="360" height="390"
            aria-label="Bunny platform jumping game"></canvas>
          <div class="jan23-direction-controls">
            <button type="button" id="jan23Left" aria-label="Move left">←</button>
            <button type="button" id="jan23Right" aria-label="Move right">→</button>
          </div>
          <p class="jan23-message" id="jan23DoodleMessage" aria-live="polite">
            Use the arrow keys or buttons to steer.
          </p>
        </div>
      </section>
    `;

    root.querySelector("#jan23Back").addEventListener("click", returnToCalendar);

    const canvas = root.querySelector("#jan23DoodleCanvas");
    canvas.addEventListener("pointerdown", onDoodlePointerDown);
    canvas.addEventListener("pointermove", onDoodlePointerMove);
    canvas.addEventListener("pointerup", onDoodlePointerUp);
    canvas.addEventListener("pointercancel", onDoodlePointerUp);

    const left = root.querySelector("#jan23Left");
    const right = root.querySelector("#jan23Right");
    left.addEventListener("pointerdown", () => { bunny.left = true; });
    right.addEventListener("pointerdown", () => { bunny.right = true; });
    left.addEventListener("pointerup", () => { bunny.left = false; });
    right.addEventListener("pointerup", () => { bunny.right = false; });
    left.addEventListener("pointerleave", () => { bunny.left = false; });
    right.addEventListener("pointerleave", () => { bunny.right = false; });

    root.addEventListener("keydown", onDoodleKeyDown);
    root.addEventListener("keyup", onDoodleKeyUp);
    doodleFrameId = requestAnimationFrame(doodleFrame);
  }

  function onDoodlePointerDown(event) {
    event.currentTarget.setPointerCapture(event.pointerId);
    bunny.pointerX = doodleCanvasPoint(event).x;
  }

  function onDoodlePointerMove(event) {
    if (event.buttons && bunny) bunny.pointerX = doodleCanvasPoint(event).x;
  }

  function onDoodlePointerUp() {
    if (bunny) bunny.pointerX = null;
  }

  function doodleCanvasPoint(event) {
    const canvas = root.querySelector("#jan23DoodleCanvas");
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * (360 / rect.width) };
  }

  function onDoodleKeyDown(event) {
    if (!bunny) return;
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") bunny.left = true;
    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") bunny.right = true;
  }

  function onDoodleKeyUp(event) {
    if (!bunny) return;
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") bunny.left = false;
    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") bunny.right = false;
  }

  function doodleFrame(now) {
    if (!doodleActive) return;

    const dt = Math.min((now - doodleLastTime) / 1000, 0.035);
    doodleLastTime = now;
    updateDoodle(dt);
    drawDoodle();

    doodleFrameId = requestAnimationFrame(doodleFrame);
  }

  function updateDoodle(dt) {
    const canvasWidth = 360;
    const canvasHeight = 390;

    if (bunny.left) bunny.vx = -230;
    else if (bunny.right) bunny.vx = 230;
    else if (bunny.pointerX != null) {
      bunny.vx = bunny.pointerX < bunny.x ? -230 : bunny.pointerX > bunny.x ? 230 : 0;
    } else bunny.vx *= 0.82;

    bunny.x += bunny.vx * dt;
    bunny.x = (bunny.x + canvasWidth) % canvasWidth;

    const oldY = bunny.y;
    bunny.vy += 900 * dt;
    bunny.y += bunny.vy * dt;

    if (bunny.vy > 0) {
      const oldBottom = oldY + 16;
      const newBottom = bunny.y + 16;

      for (const platform of platforms) {
        if (
          oldBottom <= platform.y &&
          newBottom >= platform.y &&
          bunny.x + 13 > platform.x &&
          bunny.x - 13 < platform.x + platform.width
        ) {
          bunny.y = platform.y - 16;
          bunny.vy = -430;
          break;
        }
      }
    }

    // Scroll the platforms when the bunny climbs; height tracks upward progress.
    if (bunny.y < 145) {
      const shift = 145 - bunny.y;
      bunny.y = 145;
      bunny.height += shift;
      platforms.forEach(platform => {
        platform.y += shift;
        if (platform.y > canvasHeight + 20) {
          platform.y = -20 - Math.random() * 65;
          platform.x = Math.random() * 260;
          platform.width = 70 + Math.random() * 45;
        }
      });
    }

    if (bunny.y > canvasHeight + 30) {
      finishDoodle(false, "The bunny drifted below the clouds. Give it another hop!");
      return;
    }

    root.querySelector("#jan23Height").textContent = Math.floor(bunny.height);

    if (bunny.height >= 200) {
      finishDoodle(true, "The bunny reached the golden cloud!");
    }
  }

  function drawDoodle() {
    const canvas = root.querySelector("#jan23DoodleCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, 360, 390);
    const sky = ctx.createLinearGradient(0, 0, 0, 390);
    sky.addColorStop(0, "#5e78bd");
    sky.addColorStop(1, "#b7a8dc");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 360, 390);

    // Stars and soft clouds.
    ctx.fillStyle = "#fff6c9";
    [[38, 50], [290, 75], [205, 35], [320, 170], [68, 205]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    });

    platforms.forEach(platform => {
      ctx.fillStyle = "#f2da8e";
      ctx.beginPath();
      ctx.roundRect(platform.x, platform.y, platform.width, 13, 7);
      ctx.fill();
      ctx.fillStyle = "#fff4c4";
      ctx.beginPath();
      ctx.arc(platform.x + 20, platform.y, 9, 0, Math.PI * 2);
      ctx.arc(platform.x + 38, platform.y - 2, 11, 0, Math.PI * 2);
      ctx.arc(platform.x + 58, platform.y, 8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Bunny body and ears, drawn without emoji.
    ctx.fillStyle = "#fff8ed";
    ctx.beginPath();
    ctx.ellipse(bunny.x, bunny.y, 17, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(bunny.x - 8, bunny.y - 20, 5, 15, -0.2, 0, Math.PI * 2);
    ctx.ellipse(bunny.x + 8, bunny.y - 20, 5, 15, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#433b4d";
    ctx.beginPath();
    ctx.arc(bunny.x + 6, bunny.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function finishDoodle(won, text) {
    if (!doodleActive) return;
    stopDoodle();

    const stageCard = root.querySelector(".jan23-stage-card");
    stageCard.classList.toggle("jan23-stage-won", won);

    root.querySelector("#jan23DoodleMessage").textContent = text;
    const controls = root.querySelector(".jan23-direction-controls");
    controls.remove();

    addStageButton(won ? "Continue to Boba Pop" : "Try Cloud Hopper Again", () => {
      if (won) startBoba();
      else startDoodle();
    });
  }

  function stopDoodle() {
    doodleActive = false;
    if (doodleFrameId !== null) {
      cancelAnimationFrame(doodleFrameId);
      doodleFrameId = null;
    }
    root.removeEventListener("keydown", onDoodleKeyDown);
    root.removeEventListener("keyup", onDoodleKeyUp);
  }

  function startBoba() {
    bubbleActive = true;
    bubbleScore = 0;
    bubbleShots = 0;
    bubbleBoard = Array.from({ length: 8 }, (_, row) =>
      Array.from({ length: row < 5 ? 9 : 0 }, () => randomItemJan23(BUBBLE_COLORS_JAN23))
    );
    currentBubble = randomItemJan23(BUBBLE_COLORS_JAN23);

    renderBoba();
    drawBubbleBoard();
  }

  function renderBoba() {
    root.innerHTML = `
      <section class="panel jan23-panel">
        <button class="back-button" id="jan23Back" type="button">← Back to Calendar</button>
        <div class="game-card jan23-card jan23-stage-card">
          <p class="jan23-eyebrow">STAGE 2 · BOBA POP</p>
          <h2>Clear the pearl board</h2>
          <p>Tap a bubble group connected to the ceiling to shoot. Match three or more colors.</p>
          <div class="jan23-stage-stats">
            Score: <b id="jan23BubbleScore">0</b> / ${BUBBLE_TARGET_JAN23}
          </div>
          <div class="jan23-bubble-board" id="jan23BubbleBoard" aria-label="Boba bubble board"></div>
          <p class="jan23-current-pearl">Next pearl: <span id="jan23CurrentPearl"></span></p>
          <p class="jan23-message" id="jan23BobaMessage" aria-live="polite">
            Tap a matching group to launch your pearl.
          </p>
        </div>
      </section>
    `;

    root.querySelector("#jan23Back").addEventListener("click", returnToCalendar);
  }

  function drawBubbleBoard() {
    const board = root.querySelector("#jan23BubbleBoard");
    if (!board) return;
    board.replaceChildren();

    bubbleBoard.forEach((row, rowIndex) => {
      row.forEach((color, colIndex) => {
        const bubble = document.createElement("button");
        bubble.type = "button";
        bubble.className = `jan23-bubble jan23-bubble-${color}`;
        bubble.setAttribute("aria-label", `${color} boba pearl, row ${rowIndex + 1}, column ${colIndex + 1}`);
        bubble.addEventListener("click", () => shootAt(rowIndex, colIndex));
        board.appendChild(bubble);
      });
    });

    root.querySelector("#jan23BubbleScore").textContent = bubbleScore;
    const nextPearl = root.querySelector("#jan23CurrentPearl");
    nextPearl.className = `jan23-current-pearl jan23-bubble-${currentBubble}`;
  }

  function shootAt(row, col) {
    if (!bubbleActive || !bubbleBoard[row]?.[col]) return;

    const targetColor = bubbleBoard[row][col];
    const group = findBubbleGroup(row, col, targetColor);

    // Each shot adds a pearl of the current color adjacent to the tapped group.
    const emptyNeighbor = findEmptyNeighbor(group);
    if (emptyNeighbor) {
      bubbleBoard[emptyNeighbor.row][emptyNeighbor.col] = currentBubble;

      const connected = findBubbleGroup(emptyNeighbor.row, emptyNeighbor.col, currentBubble);
      if (connected.length >= 3) {
        connected.forEach(cell => {
          bubbleBoard[cell.row][cell.col] = null;
        });
        bubbleScore += connected.length * 100;
        dropFloatingBubbles();
      } else {
        bubbleScore += 20;
      }
    }

    bubbleShots++;
    currentBubble = randomItemJan23(BUBBLE_COLORS_JAN23);
    drawBubbleBoard();

    if (bubbleScore >= BUBBLE_TARGET_JAN23 || bubbleBoard.every(row => row.every(cell => !cell))) {
      bubbleActive = false;
      finishFinale();
      return;
    }

    if (bubbleShots >= 28) {
      bubbleActive = false;
      root.querySelector("#jan23BobaMessage").textContent =
        "The board got too crowded. Try the boba stage again!";
      addStageButton("Retry Boba Pop", startBoba);
      return;
    }

    root.querySelector("#jan23BobaMessage").textContent =
      "Pop groups of three or more to build your score.";
  }

  function findBubbleGroup(startRow, startCol, color) {
    const queue = [{ row: startRow, col: startCol }];
    const seen = new Set();
    const group = [];

    while (queue.length) {
      const cell = queue.pop();
      const key = `${cell.row},${cell.col}`;
      if (seen.has(key)) continue;
      seen.add(key);

      if (bubbleBoard[cell.row]?.[cell.col] !== color) continue;
      group.push(cell);

      [
        [cell.row - 1, cell.col],
        [cell.row + 1, cell.col],
        [cell.row, cell.col - 1],
        [cell.row, cell.col + 1]
      ].forEach(([row, col]) => {
        if (row >= 0 && row < bubbleBoard.length && col >= 0 && col < 9) {
          queue.push({ row, col });
        }
      });
    }

    return group;
  }

  function findEmptyNeighbor(group) {
    for (const cell of group) {
      const neighbors = [
        { row: cell.row - 1, col: cell.col },
        { row: cell.row + 1, col: cell.col },
        { row: cell.row, col: cell.col - 1 },
        { row: cell.row, col: cell.col + 1 }
      ];

      const empty = neighbors.find(item =>
        item.row >= 0 &&
        item.row < bubbleBoard.length &&
        item.col >= 0 &&
        item.col < 9 &&
        !bubbleBoard[item.row][item.col]
      );

      if (empty) return empty;
    }

    return null;
  }

  function dropFloatingBubbles() {
    const connectedToTop = new Set();
    const queue = [];

    bubbleBoard[0].forEach((color, col) => {
      if (color) queue.push({ row: 0, col });
    });

    while (queue.length) {
      const cell = queue.pop();
      const key = `${cell.row},${cell.col}`;
      if (connectedToTop.has(key)) continue;
      connectedToTop.add(key);

      const color = bubbleBoard[cell.row]?.[cell.col];
      if (!color) continue;

      [
        [cell.row - 1, cell.col],
        [cell.row + 1, cell.col],
        [cell.row, cell.col - 1],
        [cell.row, cell.col + 1]
      ].forEach(([row, col]) => {
        if (
          row >= 0 && row < bubbleBoard.length &&
          col >= 0 && col < 9 &&
          bubbleBoard[row][col] === color
        ) {
          queue.push({ row, col });
        }
      });
    }

    bubbleBoard.forEach((row, rowIndex) => {
      row.forEach((color, colIndex) => {
        if (color && !connectedToTop.has(`${rowIndex},${colIndex}`)) {
          bubbleBoard[rowIndex][colIndex] = null;
          bubbleScore += 50;
        }
      });
    });
  }

  function finishFinale() {
    root.innerHTML = `
      <section class="panel jan23-panel">
        <button class="back-button" id="jan23Back" type="button">← Back to Calendar</button>
        <div class="game-card jan23-card jan23-prize-card">
          <p class="jan23-eyebrow">GRAND FINALE · JUST FOR YOU</p>
          <h2>You did it!</h2>
          <p>You conquered the clouds and made the boba pearls burst.</p>
          <div class="jan23-claw" aria-hidden="true">
            <span class="jan23-claw-cable"></span>
            <span class="jan23-claw-arm jan23-claw-left"></span>
            <span class="jan23-claw-arm jan23-claw-right"></span>
            <span class="jan23-capsule"></span>
          </div>
          <button class="action-button jan23-grab-button" id="jan23Grab" type="button">
            Grab your prize
          </button>
          <div class="jan23-prize-message" id="jan23PrizeMessage" aria-live="polite"></div>
          <div class="jan23-result-actions" id="jan23FinalActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan23Back").addEventListener("click", returnToCalendar);
    root.querySelector("#jan23Grab").addEventListener("click", revealPrize);
    dropFinalConfetti();
  }

  function revealPrize() {
    if (prizeRevealed) return;
    prizeRevealed = true;

    root.querySelector(".jan23-claw").classList.add("jan23-grabbing");
    root.querySelector("#jan23PrizeMessage").innerHTML = `
      <div class="jan23-prize-note">
        <h3>A Real-Life Date Coupon</h3>
        <p>One lovely date, chosen together. Redeem whenever you like.</p>
        <p class="jan23-love-letter">The best prize of all is you. Thank you for 6 amazing months. Te amo.</p>
      </div>
    `;
    root.querySelector("#jan23Grab").hidden = true;

    const actions = root.querySelector("#jan23FinalActions");
    actions.innerHTML = `
      <button class="action-button jan23-save-button" id="jan23Save" type="button">
        Save Memory
      </button>
    `;

    actions.querySelector("#jan23Save").addEventListener("click", () => {
      onComplete({ result: "win" });
    });
  }

  function finishDoodle(won, text) {
    // Kept as a local alias for clarity in the stage flow.
    if (won) {
      stopDoodle();
      root.querySelector("#jan23DoodleMessage").textContent = text;
      root.querySelector(".jan23-stage-card").classList.add("jan23-stage-won");
      addStageButton("Continue to Boba Pop", startBoba);
    } else {
      stopDoodle();
      root.querySelector("#jan23DoodleMessage").textContent = text;
      addStageButton("Try Cloud Hopper Again", startDoodle);
    }
  }

  function addStageButton(text, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button jan23-next-button";
    button.textContent = text;
    button.addEventListener("click", callback);

    const card = root.querySelector(".jan23-card");
    if (card) card.appendChild(button);
  }

  function addButton(text, callback) {
    addStageButton(text, callback);
  }

  function dropFinalConfetti() {
    const card = root.querySelector(".jan23-prize-card");
    if (!card) return;

    for (let index = 0; index < 26; index++) {
      const piece = document.createElement("span");
      piece.className = `jan23-confetti jan23-confetti-${index % 5}`;
      piece.style.left = `${Math.random() * 96}%`;
      piece.style.animationDelay = `${Math.random()}s`;
      card.appendChild(piece);
      window.setTimeout(() => piece.remove(), 3000);
    }
  }

  function stopDoodle() {
    doodleActive = false;
    if (doodleFrameId !== null) {
      cancelAnimationFrame(doodleFrameId);
      doodleFrameId = null;
    }
    root.removeEventListener("keydown", onDoodleKeyDown);
    root.removeEventListener("keyup", onDoodleKeyUp);
  }

  function returnToCalendar() {
    stopDoodle();
    bubbleActive = false;
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function getTileStatusesJan23(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Exact matches first so repeated letters are scored correctly.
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

function randomItemJan23(items) {
  return items[Math.floor(Math.random() * items.length)];
}