const BUG_WORDS_DEC29 = [
  "SNAIL",
  "APHID",
  "BEETL",
  "WORMS",
  "FLIES",
  "MOTHY",
  "ANTSY",
  "LARVA"
];

const SNAKE_GRID_SIZE_DEC29 = 10;

export function renderDecember29(root, onComplete) {
  let answer = randomItem(BUG_WORDS_DEC29);
  let guesses = [];
  let gameTimer = null;
  let keyHandler = null;
  let gameActive = false;

  renderWordle();

  function renderWordle() {
    stopGame();

    root.innerHTML = `
      <section class="panel dec29-panel">
        <button class="back-button" id="dec29Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec29-card">
          <p class="dec29-eyebrow">DECEMBER 29 · A LITTLE GARDEN PICNIC</p>
          <h2>Garden Bug Wordle</h2>
          <p>Guess the five-letter garden bug word in six tries.</p>

          <form class="dec29-wordle-form" id="dec29WordleForm">
            <label for="dec29Guess"><b>Your five-letter guess</b></label>
            <div class="dec29-input-row">
              <input
                id="dec29Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter garden bug word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="dec29-wordle-board" id="dec29WordleBoard" aria-live="polite"></div>
          <p class="dec29-message" id="dec29WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#dec29Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#dec29WordleForm");
    const input = root.querySelector("#dec29Guess");
    const board = root.querySelector("#dec29WordleBoard");
    const message = root.querySelector("#dec29WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!isValidBugGuess(guess)) {
        message.textContent = "Try a garden bug word such as SNAIL, APHID, or LARVA.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Bug-tastic! Spread out the picnic blanket.";
        addButton(root, "Start Caterpillar Snake", startSnakeGame);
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
      row.className = "dec29-wordle-row";
      const statuses = getTileStatuses(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `dec29-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function startSnakeGame() {
    stopGame();

    let snake = [
      { x: 4, y: 5 },
      { x: 3, y: 5 },
      { x: 2, y: 5 }
    ];
    let direction = { x: 1, y: 0 };
    let queuedDirection = { x: 1, y: 0 };
    let strawberry = createStrawberry(snake);
    let strawberriesEaten = 0;
    let secondsLeft = 60;
    let chompCell = null;

    gameActive = true;

    root.innerHTML = `
      <section class="panel dec29-panel">
        <button class="back-button" id="dec29Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card dec29-card dec29-snake-card">
          <p class="dec29-eyebrow">PART 2 · CATERPILLAR SNAKE</p>
          <h2>Picnic Pals</h2>
          <p>Guide your caterpillar to 10 strawberries. Avoid the blanket’s edges and your own tail!</p>

          <div class="dec29-snake-stats">
            <p>Strawberries Eaten: <b id="dec29Score">0</b> / 10</p>
            <p class="dec29-snake-timer"><b id="dec29Timer">60</b>s</p>
          </div>

          <div
            class="dec29-picnic-board"
            id="dec29PicnicBoard"
            role="grid"
            aria-label="Picnic blanket game board"
          ></div>

          <div class="dec29-dpad" aria-label="Caterpillar direction controls">
            <button type="button" data-direction="up" aria-label="Move up">▲</button>
            <div>
              <button type="button" data-direction="left" aria-label="Move left">◀</button>
              <button type="button" data-direction="down" aria-label="Move down">▼</button>
              <button type="button" data-direction="right" aria-label="Move right">▶</button>
            </div>
          </div>

          <p class="dec29-controls-hint">Use arrow keys, swipe the blanket, or tap the buttons.</p>
          <p class="dec29-message" id="dec29SnakeMessage" aria-live="polite">
            Collect 10 strawberries before time runs out!
          </p>
          <div class="dec29-end-actions" id="dec29EndActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#dec29Back").addEventListener("click", returnToCalendar);

    const board = root.querySelector("#dec29PicnicBoard");
    const scoreElement = root.querySelector("#dec29Score");
    const timerElement = root.querySelector("#dec29Timer");
    const message = root.querySelector("#dec29SnakeMessage");

    drawBoard();

    root.querySelectorAll("[data-direction]").forEach(button => {
      button.addEventListener("click", () => {
        setDirection(button.dataset.direction);
      });
    });

    keyHandler = event => {
      const keyDirections = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
        w: "up",
        s: "down",
        a: "left",
        d: "right",
        W: "up",
        S: "down",
        A: "left",
        D: "right"
      };

      const nextDirection = keyDirections[event.key];
      if (!nextDirection || !gameActive) return;

      event.preventDefault();
      setDirection(nextDirection);
    };

    window.addEventListener("keydown", keyHandler);

    let touchStartX = 0;
    let touchStartY = 0;

    board.addEventListener("touchstart", event => {
      const touch = event.changedTouches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    }, { passive: true });

    board.addEventListener("touchend", event => {
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;

      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;

      if (Math.abs(dx) > Math.abs(dy)) {
        setDirection(dx > 0 ? "right" : "left");
      } else {
        setDirection(dy > 0 ? "down" : "up");
      }
    }, { passive: true });

    gameTimer = window.setInterval(() => {
      if (!gameActive) return;

      secondsLeft--;
      timerElement.textContent = secondsLeft;

      if (secondsLeft <= 0) {
        finishGame(false, "Time's up! Your caterpillar had a lovely picnic anyway.");
      }
    }, 1000);

    const movementTimer = window.setInterval(() => {
      if (!gameActive) return;
      moveSnake();
    }, 190);

    // Save this interval alongside the timer so it is cleared when the game ends.
    gameMovementTimer = movementTimer;

    function setDirection(name) {
      if (!gameActive) return;

      const directions = {
        up: { x: 0, y: -1 },
        down: { x: 0, y: 1 },
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 }
      };

      const next = directions[name];
      if (!next) return;

      // Prevent a direct reversal into the caterpillar's body.
      if (next.x === -direction.x && next.y === -direction.y) return;

      queuedDirection = next;
    }

    function moveSnake() {
      direction = queuedDirection;

      const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
      };

      const hitEdge =
        head.x < 0 ||
        head.y < 0 ||
        head.x >= SNAKE_GRID_SIZE_DEC29 ||
        head.y >= SNAKE_GRID_SIZE_DEC29;

      if (hitEdge) {
        finishGame(false, "Your caterpillar bumped the edge of the blanket!");
        return;
      }

      const eatingStrawberry =
        head.x === strawberry.x && head.y === strawberry.y;

      const bodyToCheck = eatingStrawberry ? snake : snake.slice(0, -1);
      const hitSelf = bodyToCheck.some(segment => segment.x === head.x && segment.y === head.y);

      if (hitSelf) {
        finishGame(false, "The caterpillar got tangled up in its own tail!");
        return;
      }

      snake.unshift(head);

      if (eatingStrawberry) {
        strawberriesEaten++;
        scoreElement.textContent = strawberriesEaten;
        chompCell = `${head.x},${head.y}`;

        if (strawberriesEaten >= 10) {
          drawBoard();
          finishGame(true, "Picnic perfection! You found all the strawberries.");
          return;
        }

        strawberry = createStrawberry(snake);
      } else {
        snake.pop();
        chompCell = null;
      }

      drawBoard();
    }

    function drawBoard() {
      board.replaceChildren();

      const snakePositions = new Map(
        snake.map((segment, index) => [
          `${segment.x},${segment.y}`,
          index
        ])
      );

      for (let y = 0; y < SNAKE_GRID_SIZE_DEC29; y++) {
        for (let x = 0; x < SNAKE_GRID_SIZE_DEC29; x++) {
          const cell = document.createElement("div");
          const key = `${x},${y}`;
          const snakeIndex = snakePositions.get(key);

          cell.className = "dec29-picnic-cell";
          cell.setAttribute("role", "gridcell");

          if ((x + y) % 2 === 0) {
            cell.classList.add("check-light");
          } else {
            cell.classList.add("check-red");
          }

          if (x === strawberry.x && y === strawberry.y) {
            cell.classList.add("strawberry-cell");
            cell.textContent = "🍓";
            cell.setAttribute("aria-label", "Strawberry");
          } else if (snakeIndex !== undefined) {
            if (snakeIndex === 0) {
              cell.classList.add("caterpillar-head");
              cell.textContent = "🐛";
              cell.setAttribute("aria-label", "Caterpillar head");
            } else {
              cell.classList.add("caterpillar-segment");
              cell.textContent = "●";
              cell.setAttribute("aria-label", "Caterpillar segment");
            }
          } else if ((x * 7 + y * 11) % 23 === 0) {
            cell.classList.add("wildflower-cell");
            cell.textContent = "✿";
            cell.setAttribute("aria-label", "Wildflower");
          }

          if (chompCell === key) {
            cell.classList.add("chomp");
          }

          board.appendChild(cell);
        }
      }
    }
  }

  function finishGame(won, resultMessage) {
    if (!gameActive) return;

    gameActive = false;
    stopGame();

    const message = root.querySelector("#dec29SnakeMessage");
    const actions = root.querySelector("#dec29EndActions");
    const board = root.querySelector("#dec29PicnicBoard");

    if (message) {
      message.textContent = resultMessage;
    }

    if (board && !won) {
      board.classList.add("dec29-game-over");
    }

    if (!actions) return;

    const tryAgain = document.createElement("button");
    tryAgain.type = "button";
    tryAgain.className = "action-button";
    tryAgain.textContent = "Try Again";
    tryAgain.addEventListener("click", startSnakeGame);

    const saveMemory = document.createElement("button");
    saveMemory.type = "button";
    saveMemory.className = "action-button dec29-save-button";
    saveMemory.textContent = "Save Memory";
    saveMemory.addEventListener("click", () => {
      onComplete({ result: won ? "win" : "loss" });
    });

    actions.replaceChildren(tryAgain, saveMemory);
  }

  function resetWordle() {
    guesses = [];
    answer = randomItem(BUG_WORDS_DEC29);
    renderWordle();
  }

  function stopGame() {
    gameActive = false;

    if (gameTimer !== null) {
      window.clearInterval(gameTimer);
      gameTimer = null;
    }

    if (gameMovementTimer !== null) {
      window.clearInterval(gameMovementTimer);
      gameMovementTimer = null;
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

let gameMovementTimer = null;

function createStrawberry(snake) {
  let strawberry;

  do {
    strawberry = {
      x: Math.floor(Math.random() * SNAKE_GRID_SIZE_DEC29),
      y: Math.floor(Math.random() * SNAKE_GRID_SIZE_DEC29)
    };
  } while (snake.some(segment => segment.x === strawberry.x && segment.y === strawberry.y));

  return strawberry;
}

function isValidBugGuess(word) {
  return new Set([
    ...BUG_WORDS_DEC29,
    "SNAIL",
    "APHID",
    "LARVA",
    "PLANT",
    "GRASS",
    "PETAL",
    "SEEDS",
    "FLORA",
    "MOUSE"
  ]).has(word);
}

function getTileStatuses(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Mark exact matches first for repeated-letter accuracy.
  [...guess].forEach((letter, index) => {
    if (letter === target[index]) {
      result[index] = "correct";
      remaining[index] = null;
    }
  });

  // Mark letters that are in the answer but in another position.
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
  button.className = "action-button dec29-next-button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  container.querySelector(".dec29-card").appendChild(button);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}
