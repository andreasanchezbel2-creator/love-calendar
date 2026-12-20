import { saveMemory } from "../js/memories.js";

const BERRY_WORDS_JAN08 = ["JAMMY", "SEEDY", "TARTY", "BERRY", "PLUMP"];

export function renderJanuary08(root, onComplete) {
  let answer = randomItemJan08(BERRY_WORDS_JAN08);
  let guesses = [];
  let board = Array(42).fill(0);
  let currentPlayer = 1; // 1 = strawberry, 2 = blueberry
  let gameOver = false;
  let winningCells = [];

  addStylesJan08();

  renderWordle();

  function renderWordle() {
    root.innerHTML = `
      <section class="panel jan08-panel">
        <button class="back-button" id="jan08Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan08-card">
          <p class="jan08-eyebrow">JANUARY 8 · STRAWBERRY VS. BLUEBERRY</p>
          <h2>Berry Battle: Connect 4</h2>
          <p>Guess the five-letter berry word in six tries to enter the kitchen arena.</p>

          <form id="jan08WordleForm" class="jan08-wordle-form">
            <label for="jan08Guess"><b>Your five-letter guess</b></label>
            <div class="jan08-input-row">
              <input
                id="jan08Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter berry word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan08-wordle-board" id="jan08WordleBoard" aria-live="polite"></div>
          <p class="jan08-message" id="jan08WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan08Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan08WordleForm");
    const input = root.querySelector("#jan08Guess");
    const wordleBoard = root.querySelector("#jan08WordleBoard");
    const message = root.querySelector("#jan08WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!BERRY_WORDS_JAN08.includes(guess)) {
        message.textContent = "Use one of the berry words: JAMMY, SEEDY, TARTY, BERRY, or PLUMP.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordleBoard(wordleBoard);
      message.textContent = "";

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Berry brilliant! The Connect 4 counter is open.";
        addButtonJan08(root, "Enter the Berry Battle", renderConnectFour);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The word was ${answer}. Give it another go!`;
        addButtonJan08(root, "Play Wordle Again", resetWordle);
      } else {
        message.textContent = "Green is correct, yellow is elsewhere, and gray is not in the word.";
      }
    });
  }

  function drawWordleBoard(wordleBoard) {
    wordleBoard.replaceChildren();

    guesses.forEach(guess => {
      const row = document.createElement("div");
      row.className = "jan08-wordle-row";

      const statuses = getTileStatusesJan08(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan08-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      wordleBoard.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemJan08(BERRY_WORDS_JAN08);
    guesses = [];
    renderWordle();
  }

  function renderConnectFour() {
    board = Array(42).fill(0);
    currentPlayer = 1;
    gameOver = false;
    winningCells = [];

    root.innerHTML = `
      <section class="panel jan08-panel">
        <button class="back-button" id="jan08Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan08-card jan08-connect-card">
          <p class="jan08-eyebrow">PART 2 · THE KITCHEN COUNTER SHOWDOWN</p>
          <h2>Strawberry vs. Blueberry</h2>
          <p>Tap a column to drop a berry. Four in a row wins!</p>

          <div class="jan08-berry-legend">
            <span><i class="jan08-strawberry"></i> You</span>
            <span><i class="jan08-blueberry"></i> Berry Bot “Bibi”</span>
          </div>

          <p class="jan08-turn" id="jan08Turn" aria-live="polite">Your Turn 🍓</p>
          <div class="jan08-connect-board" id="jan08ConnectBoard"
               role="group" aria-label="Connect Four board"></div>
          <p class="jan08-message" id="jan08ConnectMessage" aria-live="polite">
            Choose a column to drop your strawberry.
          </p>
          <div class="jan08-result-actions" id="jan08ResultActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan08Back").addEventListener("click", returnToCalendar);
    drawConnectBoard();
  }

  function drawConnectBoard() {
    const grid = root.querySelector("#jan08ConnectBoard");
    if (!grid) return;

    grid.replaceChildren();

    // The buttons are arranged by column so a tap anywhere in a column drops a berry there.
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 7; col++) {
        const index = row * 7 + col;
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "jan08-cell";
        cell.setAttribute("aria-label", `Drop strawberry in column ${col + 1}`);
        cell.disabled = gameOver || currentPlayer !== 1;

        if (board[index] === 1) {
          cell.innerHTML = '<span class="jan08-strawberry" aria-label="Strawberry"></span>';
        } else if (board[index] === 2) {
          cell.innerHTML = '<span class="jan08-blueberry" aria-label="Blueberry"></span>';
        }

        if (winningCells.includes(index)) {
          cell.classList.add("jan08-winning-cell");
        }

        cell.addEventListener("click", () => playColumn(col));
        grid.appendChild(cell);
      }
    }
  }

  function playColumn(col) {
    if (gameOver || currentPlayer !== 1) return;

    const row = dropBerry(board, col, 1);
    if (row === -1) {
      root.querySelector("#jan08ConnectMessage").textContent = "That column is full—try another one!";
      return;
    }

    playClink();
    const playerWin = getWinningCells(board, 1);
    if (playerWin.length) {
      finishGame(true, playerWin);
      return;
    }

    if (board.every(Boolean)) {
      finishGame(false, [], true);
      return;
    }

    currentPlayer = 2;
    updateTurn();
    drawConnectBoard();

    window.setTimeout(() => {
      if (gameOver) return;

      const botCol = chooseBotColumn();
      const botRow = dropBerry(board, botCol, 2);
      if (botRow === -1) return;

      playClink();
      const botWin = getWinningCells(board, 2);
      if (botWin.length) {
        finishGame(false, botWin);
        return;
      }

      if (board.every(Boolean)) {
        finishGame(false, [], true);
        return;
      }

      currentPlayer = 1;
      updateTurn();
      drawConnectBoard();
    }, 450);
  }

  function chooseBotColumn() {
    // Win if possible.
    for (const col of availableColumns()) {
      const test = board.slice();
      if (dropBerry(test, col, 2) !== -1 && getWinningCells(test, 2).length) {
        return col;
      }
    }

    // Otherwise block the player's immediate win.
    for (const col of availableColumns()) {
      const test = board.slice();
      if (dropBerry(test, col, 1) !== -1 && getWinningCells(test, 1).length) {
        return col;
      }
    }

    if (availableColumns().includes(3)) return 3;
    return randomItemJan08(availableColumns());
  }

  function availableColumns() {
    const columns = [];
    for (let col = 0; col < 7; col++) {
      if (board[col] === 0) columns.push(col);
    }
    return columns;
  }

  function dropBerry(gameBoard, col, player) {
    for (let row = 5; row >= 0; row--) {
      const index = row * 7 + col;
      if (gameBoard[index] === 0) {
        gameBoard[index] = player;
        return row;
      }
    }
    return -1;
  }

  function getWinningCells(gameBoard, player) {
    const directions = [
      [0, 1],  // horizontal
      [1, 0],  // vertical
      [1, 1],  // diagonal down-right
      [1, -1]  // diagonal down-left
    ];

    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 7; col++) {
        for (const [dr, dc] of directions) {
          const cells = [];

          for (let step = 0; step < 4; step++) {
            const nextRow = row + dr * step;
            const nextCol = col + dc * step;

            if (nextRow < 0 || nextRow >= 6 || nextCol < 0 || nextCol >= 7) break;

            const index = nextRow * 7 + nextCol;
            if (gameBoard[index] !== player) break;
            cells.push(index);
          }

          if (cells.length === 4) return cells;
        }
      }
    }

    return [];
  }

  function updateTurn() {
    const turn = root.querySelector("#jan08Turn");
    if (turn) {
      turn.textContent = currentPlayer === 1 ? "Your Turn 🍓" : "Berry Bot’s Turn 🫐";
    }
  }

  function finishGame(won, winningLine, draw = false) {
    gameOver = true;
    winningCells = winningLine;
    drawConnectBoard();

    const message = root.querySelector("#jan08ConnectMessage");
    const turn = root.querySelector("#jan08Turn");

    if (won) {
      turn.textContent = "You win! 🍓";
      message.textContent = "Berry Bot is berry impressed!";
      sprinkleBerries();
    } else if (draw) {
      turn.textContent = "A Berry Battle Draw!";
      message.textContent = "The counter is full—what a close match!";
    } else {
      turn.textContent = "Berry Bot Wins! 🫐";
      message.textContent = "Bibi’s blueberries glow with victory—but you’re still my favorite.";
    }

    const actions = root.querySelector("#jan08ResultActions");
    actions.innerHTML = `
      <button class="action-button" id="jan08PlayAgain" type="button">Play Again</button>
      <button class="action-button jan08-save-button" id="jan08Save" type="button">Save Memory</button>
    `;

    actions.querySelector("#jan08PlayAgain").addEventListener("click", renderConnectFour);
    actions.querySelector("#jan08Save").addEventListener("click", () => {
      const note = won
        ? "I’m winning at life because I have you. Te amo hermosa. 🍓"
        : "The bot won this round, but I always win your heart. Happy New Year, sexy. 🫐";

      saveMemory({
        title: "Berry Battle: Connect 4",
        date: "January 8",
        note
      });

      onComplete({ result: won ? "win" : "loss", title: "Berry Battle: Connect 4", note });
      message.textContent = "Memory saved 💕";
    });
  }

  function sprinkleBerries() {
    const card = root.querySelector(".jan08-connect-card");
    if (!card) return;

    for (let i = 0; i < 18; i++) {
      const sprinkle = document.createElement("span");
      sprinkle.className = "jan08-sprinkle";
      sprinkle.textContent = i % 2 ? "🍓" : "🫐";
      sprinkle.style.left = `${Math.random() * 94}%`;
      sprinkle.style.animationDelay = `${Math.random() * 1.2}s`;
      card.appendChild(sprinkle);
      window.setTimeout(() => sprinkle.remove(), 3000);
    }
  }

  function playClink() {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      const context = new AudioContextClass();
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(520, context.currentTime + 0.09);
      gain.gain.setValueAtTime(0.08, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.12);

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.12);
      oscillator.onended = () => context.close();
    } catch {
      // Audio is optional; the game still works if the browser blocks it.
    }
  }

  function returnToCalendar() {
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }

  function addButtonJan08(container, text, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button jan08-next-button";
    button.textContent = text;
    button.addEventListener("click", onClick);
    container.querySelector(".jan08-card").appendChild(button);
  }

  function addStylesJan08() {
    if (document.getElementById("jan08Styles")) return;

    const style = document.createElement("style");
    style.id = "jan08Styles";
    style.textContent = `
      .jan08-panel { --berry-red:#e94858; --berry-blue:#3158a5; --berry-cream:#fff9ee; }
      .jan08-card { position:relative; overflow:hidden; }
      .jan08-eyebrow { color:#b83b4d; font-weight:800; letter-spacing:.08em; font-size:.78rem; }
      .jan08-input-row { display:flex; gap:.6rem; justify-content:center; flex-wrap:wrap; }
      .jan08-input-row input { max-width:190px; padding:.7rem; border:2px solid #ecc6c4; border-radius:10px; font:inherit; }
      .jan08-wordle-board { display:grid; gap:6px; justify-content:center; margin:1rem 0; }
      .jan08-wordle-row { display:flex; gap:6px; }
      .jan08-wordle-tile { width:42px; height:42px; display:grid; place-items:center; border-radius:8px; background:#aaa; color:white; font-weight:800; }
      .jan08-wordle-tile.correct { background:#5b9b66; }
      .jan08-wordle-tile.present { background:#d9a837; }
      .jan08-message { min-height:1.5em; }
      .jan08-berry-legend { display:flex; justify-content:center; gap:1.2rem; flex-wrap:wrap; }
      .jan08-berry-legend span { display:flex; align-items:center; gap:.4rem; }
      .jan08-turn { font-size:1.2rem; font-weight:800; color:#9f3447; }
      .jan08-connect-board { display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); gap:clamp(3px,1vw,8px); width:min(100%,490px); margin:1rem auto; padding:clamp(6px,2vw,12px); background:#3158a5; border-radius:18px; box-shadow:0 8px 0 #213d78; touch-action:manipulation; }
      .jan08-cell { aspect-ratio:1; min-width:0; border:0; border-radius:50%; background:var(--berry-cream); display:grid; place-items:center; padding:4px; cursor:pointer; transition:transform .15s, box-shadow .2s; }
      .jan08-cell:hover:not(:disabled) { transform:translateY(-3px); box-shadow:0 3px 8px #172b5a55; }
      .jan08-cell:disabled { cursor:default; }
      .jan08-strawberry, .jan08-blueberry { display:block; width:72%; height:72%; border-radius:50%; position:relative; }
      .jan08-strawberry { background:radial-gradient(circle at 35% 30%,#ff8a8e,#e33449 72%); box-shadow:inset -3px -4px 0 #b9233b; }
      .jan08-strawberry::before { content:""; position:absolute; left:25%; top:-17%; width:50%; height:28%; background:#55a85b; clip-path:polygon(50% 0,62% 45%,100% 35%,70% 75%,80% 100%,50% 78%,20% 100%,30% 65%,0 40%,40% 48%); }
      .jan08-strawberry::after { content:""; position:absolute; inset:25%; background:radial-gradient(ellipse,#ffe2a5 1px,transparent 2px); background-size:8px 9px; }
      .jan08-blueberry { background:radial-gradient(circle at 35% 30%,#7898e4,#294a98 75%); box-shadow:inset -3px -4px 0 #1e3677; }
      .jan08-blueberry::after { content:"✿"; position:absolute; top:20%; left:30%; color:#c5d1fa; font-size:clamp(8px,2vw,14px); }
      .jan08-winning-cell { animation:jan08-pulse .7s ease-in-out infinite alternate; box-shadow:0 0 12px 4px #ffe66d; z-index:1; }
      @keyframes jan08-pulse { to { transform:scale(1.12); } }
      .jan08-result-actions { display:flex; justify-content:center; gap:.7rem; flex-wrap:wrap; }
      .jan08-save-button { background:#3158a5; }
      .jan08-sprinkle { position:absolute; top:-30px; z-index:3; font-size:1.4rem; pointer-events:none; animation:jan08-fall 2.5s linear forwards; }
      @keyframes jan08-fall { to { transform:translateY(650px) rotate(360deg); opacity:0; } }
      @media(max-width:420px) { .jan08-wordle-tile { width:36px; height:36px; } .jan08-connect-board { border-radius:12px; } }
    `;
    document.head.appendChild(style);
  }
}

function getTileStatusesJan08(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Exact matches first; this correctly handles repeated letters.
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

function randomItemJan08(items) {
  return items[Math.floor(Math.random() * items.length)];
}