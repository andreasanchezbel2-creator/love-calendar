const CROSSING_WORDS_JAN20 = ["TRAIL", "RIVER", "DODGE", "CROSS", "LANES"];
const BOARD_ROWS_JAN20 = 11;
const BOARD_COLS_JAN20 = 7;
const TARGET_LANES_JAN20 = 10;

export function renderJanuary20(root, onComplete) {
  let answer = randomItemJan20(CROSSING_WORDS_JAN20);
  let guesses = [];

  let player = { row: 0, col: 3 };
  let lanes = [];
  let laneCount = 0;
  let gameActive = false;
  let result = null;
  let moveTimer = null;
  let animationTimer = null;
  let moving = false;

  renderWordle();

  function renderWordle() {
    stopTimers();

    root.innerHTML = `
      <section class="panel jan20-panel">
        <button class="back-button" id="jan20Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan20-card">
          <p class="jan20-eyebrow">JANUARY 20 · A LITTLE DASH ACROSS THE WAY</p>
          <h2>Ducky Dash: Crossy Road</h2>
          <p>Guess the five-letter crossing word in six tries to help your duckling get moving.</p>

          <form id="jan20WordleForm" class="jan20-wordle-form">
            <label for="jan20Guess"><b>Your five-letter guess</b></label>
            <div class="jan20-input-row">
              <input
                id="jan20Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter crossing word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan20-wordle-board" id="jan20WordleBoard" aria-live="polite"></div>
          <p class="jan20-message" id="jan20WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan20Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan20WordleForm");
    const input = root.querySelector("#jan20Guess");
    const board = root.querySelector("#jan20WordleBoard");
    const message = root.querySelector("#jan20WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();
      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!CROSSING_WORDS_JAN20.includes(guess)) {
        message.textContent = "Try TRAIL, RIVER, DODGE, CROSS, or LANES.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "The path is clear. Help the duckling cross!";
        addWordleButton("Start Ducky Dash", startGame);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The hidden word was ${answer}. Try again to reach the crossing.`;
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
      row.className = "jan20-wordle-row";
      const statuses = getTileStatusesJan20(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan20-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemJan20(CROSSING_WORDS_JAN20);
    guesses = [];
    renderWordle();
  }

  function startGame() {
    stopTimers();

    player = { row: 0, col: 3 };
    laneCount = 0;
    gameActive = true;
    result = null;
    moving = false;
    lanes = makeLanes();

    renderGame();
    drawBoard();

    moveTimer = window.setInterval(moveTraffic, 650);
    animationTimer = window.setInterval(drawBoard, 140);
  }

  function makeLanes() {
    const resultLanes = [];

    for (let row = 0; row < BOARD_ROWS_JAN20; row++) {
      if (row === 0 || row === BOARD_ROWS_JAN20 - 1 || row % 3 === 1) {
        resultLanes.push({ type: "grass", objects: [], direction: 0, speed: 0 });
        continue;
      }

      const type = row % 3 === 2 ? "road" : "river";
      const direction = row % 2 === 0 ? 1 : -1;

      const objects = type === "road"
        ? [
            { col: 0, length: 2, color: "red" },
            { col: 4, length: 1, color: "blue" }
          ]
        : [
            { col: 0, length: 3, color: "wood" },
            { col: 5, length: 2, color: "wood" }
          ];

      resultLanes.push({
        type,
        direction,
        speed: type === "road" ? 1 : 1,
        objects
      });
    }

    return resultLanes;
  }

  function renderGame() {
    root.innerHTML = `
      <section class="panel jan20-panel">
        <button class="back-button" id="jan20Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan20-card jan20-crossing-card">
          <p class="jan20-eyebrow">PART 2 · DUCKLING ON THE MOVE</p>
          <h2>Ducky Dash</h2>
          <p>Hop up to cross each lane. Avoid traffic and ride the logs across the river.</p>

          <div class="jan20-counter" id="jan20Counter" aria-live="polite">
            Lanes Crossed: 0/${TARGET_LANES_JAN20}
          </div>

          <div class="jan20-board-wrap">
            <div class="jan20-board" id="jan20Board"
                 role="grid" aria-label="Crossing game board"></div>
          </div>

          <div class="jan20-controls" aria-label="Movement controls">
            <button type="button" data-move="up" aria-label="Hop up">↑</button>
            <div>
              <button type="button" data-move="left" aria-label="Hop left">←</button>
              <button type="button" data-move="down" aria-label="Hop down">↓</button>
              <button type="button" data-move="right" aria-label="Hop right">→</button>
            </div>
          </div>

          <p class="jan20-message" id="jan20GameMessage" aria-live="polite">
            Use the arrows, WASD, or tap a direction to hop.
          </p>

          <div class="jan20-result-actions" id="jan20ResultActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan20Back").addEventListener("click", returnToCalendar);

    root.querySelectorAll("[data-move]").forEach(button => {
      button.addEventListener("click", () => movePlayer(button.dataset.move));
    });

    root.addEventListener("keydown", onKeyDown);
    root.tabIndex = 0;
  }

  function drawBoard() {
    const board = root.querySelector("#jan20Board");
    if (!board) return;

    board.replaceChildren();

    // Draw from far bank down to the player’s starting bank.
    for (let displayRow = 0; displayRow < BOARD_ROWS_JAN20; displayRow++) {
      const row = BOARD_ROWS_JAN20 - 1 - displayRow;
      const lane = lanes[row];

      for (let col = 0; col < BOARD_COLS_JAN20; col++) {
        const cell = document.createElement("div");
        cell.className = `jan20-cell jan20-${lane.type}`;
        cell.setAttribute("role", "gridcell");
        cell.setAttribute("aria-label", `${lane.type}, row ${row + 1}, column ${col + 1}`);

        if (lane.type === "road") {
          cell.classList.add("jan20-road-mark");
        }

        const object = lane.objects.find(item =>
          col >= item.col && col < item.col + item.length
        );

        if (object) {
          const obstacle = document.createElement("span");
          obstacle.className = lane.type === "road"
            ? `jan20-car jan20-car-${object.color}`
            : "jan20-log";
          obstacle.setAttribute("aria-hidden", "true");
          cell.appendChild(obstacle);
        }

        if (player.row === row && player.col === col) {
          const duck = document.createElement("span");
          duck.className = "jan20-duck";
          duck.setAttribute("role", "img");
          duck.setAttribute("aria-label", "Duckling");
          duck.innerHTML = `
            <span class="jan20-duck-body"></span>
            <span class="jan20-duck-wing"></span>
            <span class="jan20-duck-beak"></span>
            <span class="jan20-duck-eye"></span>
          `;
          cell.appendChild(duck);
        }

        board.appendChild(cell);
      }
    }

    root.querySelector("#jan20Counter").textContent =
      `Lanes Crossed: ${laneCount}/${TARGET_LANES_JAN20}`;
  }

  function movePlayer(direction) {
    if (!gameActive || moving) return;

    const previous = { ...player };
    let next = { ...player };

    if (direction === "up") next.row++;
    if (direction === "down") next.row--;
    if (direction === "left") next.col--;
    if (direction === "right") next.col++;

    if (
      next.row < 0 || next.row >= BOARD_ROWS_JAN20 ||
      next.col < 0 || next.col >= BOARD_COLS_JAN20
    ) {
      return;
    }

    player = next;
    playQuackJan20();

    const lane = lanes[player.row];

    if (lane.type === "road" && isOnCar(lane, player.col)) {
      player = previous;
      drawBoard();
      finishGame("loss", "Oops! Traffic caught the duckling.");
      return;
    }

    if (lane.type === "river" && !isOnLog(lane, player.col)) {
      player = previous;
      drawBoard();
      finishGame("loss", "Oops! The duckling slipped into the river.");
      return;
    }

    if (player.row > previous.row) {
      laneCount = Math.max(laneCount, Math.min(TARGET_LANES_JAN20, player.row));
    }

    drawBoard();

    if (laneCount >= TARGET_LANES_JAN20) {
      finishGame("win", "You made it! The duckling reached the sunny bank.");
    }
  }

  function moveTraffic() {
    if (!gameActive) return;

    lanes.forEach((lane, row) => {
      if (lane.type !== "road" && lane.type !== "river") return;

      lane.objects.forEach(object => {
        object.col += lane.direction * lane.speed;

        if (object.col + object.length <= 0) {
          object.col = BOARD_COLS_JAN20 - 1;
        } else if (object.col >= BOARD_COLS_JAN20) {
          object.col = -object.length + 1;
        }
      });

      if (player.row !== row) return;

      if (lane.type === "road" && isOnCar(lane, player.col)) {
        finishGame("loss", "Oops! A car rolled into the duckling’s lane.");
      } else if (lane.type === "river") {
        const supportingLog = lane.objects.find(object =>
          player.col >= object.col && player.col < object.col + object.length
        );

        if (!supportingLog) {
          finishGame("loss", "Oops! The duckling lost its log and fell into the river.");
        } else {
          const nextCol = player.col + lane.direction * lane.speed;

          if (nextCol < 0 || nextCol >= BOARD_COLS_JAN20) {
            finishGame("loss", "Oops! The log carried the duckling off the board.");
          } else {
            player.col = nextCol;
          }
        }
      }
    });

    drawBoard();
  }

  function isOnCar(lane, col) {
    return lane.objects.some(object =>
      col >= object.col && col < object.col + object.length
    );
  }

  function isOnLog(lane, col) {
    return lane.objects.some(object =>
      col >= object.col && col < object.col + object.length
    );
  }

  function onKeyDown(event) {
    const keyMoves = {
      ArrowUp: "up",
      w: "up",
      W: "up",
      ArrowDown: "down",
      s: "down",
      S: "down",
      ArrowLeft: "left",
      a: "left",
      A: "left",
      ArrowRight: "right",
      d: "right",
      D: "right"
    };

    const direction = keyMoves[event.key];
    if (!direction) return;

    event.preventDefault();
    movePlayer(direction);
  }

  function finishGame(finalResult, finalMessage) {
    if (!gameActive) return;

    gameActive = false;
    result = finalResult;
    stopTimers();

    const card = root.querySelector(".jan20-crossing-card");
    const messageElement = root.querySelector("#jan20GameMessage");
    const actions = root.querySelector("#jan20ResultActions");

    messageElement.textContent = finalMessage;
    card.classList.toggle("jan20-win", finalResult === "win");
    card.classList.toggle("jan20-loss", finalResult === "loss");

    if (finalResult === "win") dropConfetti();

    actions.innerHTML = `
      <button class="action-button" id="jan20TryAgain" type="button">Try Again</button>
      <button class="action-button jan20-save-button" id="jan20Save" type="button">
        Save Memory
      </button>
    `;

    actions.querySelector("#jan20TryAgain").addEventListener("click", startGame);
    actions.querySelector("#jan20Save").addEventListener("click", () => {
      onComplete({ result });
    });
  }

  function dropConfetti() {
    const card = root.querySelector(".jan20-crossing-card");
    if (!card) return;

    for (let index = 0; index < 20; index++) {
      const piece = document.createElement("span");
      piece.className = `jan20-confetti jan20-confetti-${index % 4}`;
      piece.style.left = `${Math.random() * 96}%`;
      piece.style.animationDelay = `${Math.random()}s`;
      card.appendChild(piece);
      window.setTimeout(() => piece.remove(), 2800);
    }
  }

  function addWordleButton(text, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button jan20-next-button";
    button.textContent = text;
    button.addEventListener("click", callback);
    root.querySelector(".jan20-card").appendChild(button);
  }

  function stopTimers() {
    if (moveTimer !== null) {
      window.clearInterval(moveTimer);
      moveTimer = null;
    }

    if (animationTimer !== null) {
      window.clearInterval(animationTimer);
      animationTimer = null;
    }
  }

  function returnToCalendar() {
    stopTimers();
    gameActive = false;
    root.removeEventListener("keydown", onKeyDown);
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function getTileStatusesJan20(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Match exact letters first, so repeated letters are scored correctly.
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

function randomItemJan20(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function playQuackJan20() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(520, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(310, context.currentTime + 0.12);
    gain.gain.setValueAtTime(0.045, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.14);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.14);
    oscillator.onended = () => context.close();
  } catch {
    // Sound is optional; movement still works if audio is unavailable.
  }
}