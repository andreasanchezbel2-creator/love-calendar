const STATIONERY_WORDS_JAN09 = [
  "PAPER",
  "STAMP",
  "GLUEY",
  "INKED",
  "TAPEY",
  "WRAPP"
];

const STICKERS_JAN09 = [
  { id: "heart", emoji: "💖", name: "heart" },
  { id: "star", emoji: "⭐", name: "star" },
  { id: "flower", emoji: "🌼", name: "flower" },
  { id: "cat", emoji: "🐱", name: "cat" },
  { id: "coffee", emoji: "☕", name: "coffee cup" },
  { id: "rainbow", emoji: "🌈", name: "rainbow" }
];

export function renderJanuary09(root, onComplete) {
  let answer = randomItemJan09(STATIONERY_WORDS_JAN09);
  let guesses = [];
  let placed = new Set();
  let selectedSticker = null;
  let finished = false;

  renderWordle();

  function renderWordle() {
    root.innerHTML = `
      <section class="panel jan09-panel">
        <button class="back-button" id="jan09Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan09-card">
          <p class="jan09-eyebrow">JANUARY 9 · A LITTLE DESK-SIDE CREATIVITY</p>
          <h2>Journal Joy: Sticker Match</h2>
          <p>Guess the five-letter stationery word in six tries to open your sticker book.</p>

          <form class="jan09-wordle-form" id="jan09WordleForm">
            <label for="jan09Guess"><b>Your five-letter guess</b></label>
            <div class="jan09-input-row">
              <input
                id="jan09Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter stationery word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan09-wordle-board" id="jan09WordleBoard" aria-live="polite"></div>
          <p class="jan09-message" id="jan09WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan09Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan09WordleForm");
    const input = root.querySelector("#jan09Guess");
    const board = root.querySelector("#jan09WordleBoard");
    const message = root.querySelector("#jan09WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!STATIONERY_WORDS_JAN09.includes(guess)) {
        message.textContent =
          "Try one of these stationery words: PAPER, STAMP, GLUEY, INKED, TAPEY, or WRAPP.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordleBoard(board);
      message.textContent = "";

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Lovely! Your journal and stickers are ready.";
        addButton(root, "Open the Sticker Book", renderStickerBook);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The word was ${answer}. Give it another try!`;
        addButton(root, "Play Wordle Again", resetWordle);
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
      row.className = "jan09-wordle-row";
      const statuses = getTileStatusesJan09(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan09-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemJan09(STATIONERY_WORDS_JAN09);
    guesses = [];
    renderWordle();
  }

  function renderStickerBook() {
    placed = new Set();
    selectedSticker = null;
    finished = false;

    root.innerHTML = `
      <section class="panel jan09-panel">
        <button class="back-button" id="jan09Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan09-card jan09-sticker-card">
          <p class="jan09-eyebrow">PART 2 · DECORATE YOUR JOURNAL</p>
          <h2>Sticker Book Match</h2>
          <p>Drag a sticker onto its matching shadow, or tap a sticker and then its shadow.</p>

          <p class="jan09-progress" id="jan09Progress" aria-live="polite">
            Stickers Left: ${STICKERS_JAN09.length}
          </p>

          <div class="jan09-match-layout">
            <section class="jan09-sticker-pool" aria-label="Sticker collection">
              <h3>Your Stickers</h3>
              <p class="jan09-hint">Tap or drag a sticker</p>
              <div class="jan09-pool-items" id="jan09Pool"></div>
            </section>

            <section class="jan09-journal" id="jan09Journal" aria-label="Journal page">
              <div class="jan09-journal-lines">
                <p class="jan09-journal-title">little things i love</p>
                <div class="jan09-shadow-grid" id="jan09ShadowGrid"></div>
                <p class="jan09-journal-note">made with love ♡</p>
              </div>
            </section>
          </div>

          <p class="jan09-message" id="jan09MatchMessage" aria-live="polite">
            Find each sticker’s matching silhouette.
          </p>
          <div class="jan09-result-actions" id="jan09ResultActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan09Back").addEventListener("click", returnToCalendar);

    const pool = root.querySelector("#jan09Pool");
    const shadowGrid = root.querySelector("#jan09ShadowGrid");

    // Shuffle the sticker pool so its arrangement varies between games.
    shuffleJan09(STICKERS_JAN09).forEach(sticker => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "jan09-sticker";
      button.draggable = true;
      button.dataset.sticker = sticker.id;
      button.textContent = sticker.emoji;
      button.setAttribute("aria-label", `${sticker.name} sticker`);
      button.setAttribute("aria-pressed", "false");

      button.addEventListener("click", () => selectSticker(sticker.id));
      button.addEventListener("dragstart", event => {
        selectedSticker = sticker.id;
        event.dataTransfer.setData("text/plain", sticker.id);
        event.dataTransfer.effectAllowed = "move";
        button.classList.add("jan09-dragging");
      });
      button.addEventListener("dragend", () => {
        button.classList.remove("jan09-dragging");
      });

      pool.appendChild(button);
    });

    // Keep the journal targets in a consistent arrangement.
    STICKERS_JAN09.forEach(sticker => {
      const target = document.createElement("button");
      target.type = "button";
      target.className = "jan09-shadow";
      target.dataset.sticker = sticker.id;
      target.setAttribute("aria-label", `Place the ${sticker.name} sticker here`);
      target.innerHTML = `<span>${sticker.emoji}</span>`;

      target.addEventListener("click", () => {
        const stickerId = selectedSticker;
        if (stickerId) placeSticker(stickerId, sticker.id);
      });

      target.addEventListener("dragover", event => {
        event.preventDefault();
        target.classList.add("jan09-drag-over");
      });

      target.addEventListener("dragleave", () => {
        target.classList.remove("jan09-drag-over");
      });

      target.addEventListener("drop", event => {
        event.preventDefault();
        target.classList.remove("jan09-drag-over");
        const stickerId = event.dataTransfer.getData("text/plain") || selectedSticker;
        if (stickerId) placeSticker(stickerId, sticker.id);
      });

      shadowGrid.appendChild(target);
    });
  }

  function selectSticker(stickerId) {
    if (finished || placed.has(stickerId)) return;

    selectedSticker = stickerId;

    root.querySelectorAll(".jan09-sticker").forEach(button => {
      const isSelected = button.dataset.sticker === stickerId;
      button.classList.toggle("jan09-selected", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });

    root.querySelector("#jan09MatchMessage").textContent =
      "Now tap the matching silhouette in your journal.";
  }

  function placeSticker(stickerId, targetId) {
    if (finished || placed.has(stickerId)) return;

    const message = root.querySelector("#jan09MatchMessage");
    const stickerButton = root.querySelector(
      `.jan09-sticker[data-sticker="${stickerId}"]`
    );
    const target = root.querySelector(
      `.jan09-shadow[data-sticker="${targetId}"]`
    );

    if (!stickerButton || !target) return;

    if (stickerId !== targetId) {
      stickerButton.classList.remove("jan09-wrong");
      void stickerButton.offsetWidth;
      stickerButton.classList.add("jan09-wrong");
      message.textContent = "Not quite—try matching the sticker shape!";
      selectedSticker = null;

      root.querySelectorAll(".jan09-sticker").forEach(button => {
        button.classList.remove("jan09-selected");
        button.setAttribute("aria-pressed", "false");
      });

      return;
    }

    const sticker = STICKERS_JAN09.find(item => item.id === stickerId);
    placed.add(stickerId);
    selectedSticker = null;

    target.classList.add("jan09-placed");
    target.innerHTML = `<span class="jan09-placed-sticker">${sticker.emoji}</span>`;
    target.disabled = true;

    stickerButton.classList.add("jan09-sticker-placed");
    stickerButton.disabled = true;
    stickerButton.setAttribute("aria-label", `${sticker.name} sticker placed`);

    playPopJan09();

    root.querySelectorAll(".jan09-sticker").forEach(button => {
      button.classList.remove("jan09-selected");
      button.setAttribute("aria-pressed", "false");
    });

    const remaining = STICKERS_JAN09.length - placed.size;
    root.querySelector("#jan09Progress").textContent = `Stickers Left: ${remaining}`;

    if (remaining === 0) {
      finishStickerBook();
    } else {
      message.textContent = "Perfect match! Pick another sticker.";
    }
  }

  function finishStickerBook() {
    finished = true;

    const journal = root.querySelector("#jan09Journal");
    const message = root.querySelector("#jan09MatchMessage");
    journal.classList.add("jan09-journal-complete");
    message.textContent = "Your journal is beautiful—just like the one writing our story. 💖";
    sprinkleConfettiJan09();

    const actions = root.querySelector("#jan09ResultActions");
    actions.innerHTML = `
      <button class="action-button" id="jan09PlayAgain" type="button">Play Again</button>
      <button class="action-button jan09-save-button" id="jan09Save" type="button">Save Memory</button>
    `;

    actions.querySelector("#jan09PlayAgain").addEventListener("click", renderStickerBook);
    actions.querySelector("#jan09Save").addEventListener("click", () => {
      onComplete({ result: "win" });
    });
  }

  function returnToCalendar() {
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }

  function addButton(container, text, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button jan09-next-button";
    button.textContent = text;
    button.addEventListener("click", onClick);
    container.querySelector(".jan09-card").appendChild(button);
  }
}

function getTileStatusesJan09(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Mark exact matches first to handle duplicate letters correctly.
  [...guess].forEach((letter, index) => {
    if (letter === target[index]) {
      result[index] = "correct";
      remaining[index] = null;
    }
  });

  // Then mark letters that appear elsewhere in the target.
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

function randomItemJan09(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffleJan09(items) {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

function playPopJan09() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(620, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1040, context.currentTime + 0.08);
    gain.gain.setValueAtTime(0.08, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.13);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.13);
    oscillator.onended = () => context.close();
  } catch {
    // Sound is optional; the game remains playable if audio is unavailable.
  }
}

function sprinkleConfettiJan09() {
  const card = document.querySelector(".jan09-sticker-card");
  if (!card) return;

  const pieces = ["💖", "⭐", "🌼", "✨", "🎀"];

  for (let i = 0; i < 22; i++) {
    const piece = document.createElement("span");
    piece.className = "jan09-confetti";
    piece.textContent = randomItemJan09(pieces);
    piece.style.left = `${Math.random() * 96}%`;
    piece.style.animationDelay = `${Math.random() * 1.2}s`;
    card.appendChild(piece);
    window.setTimeout(() => piece.remove(), 3200);
  }
}