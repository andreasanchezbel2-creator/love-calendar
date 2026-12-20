const BOOK_WORDS_JAN11 = ["NOVEL", "SHELF", "STORY", "PAGES", "BINDS", "INDEX"];

const SHELF_ITEMS_JAN11 = [
  { id: "book-red", type: "book", name: "The Red Volume", height: 1, color: "red" },
  { id: "plant", type: "plant", name: "Little Fern", height: 2, color: "green" },
  { id: "book-blue", type: "book", name: "The Blue Atlas", height: 3, color: "blue" },
  { id: "plush", type: "plush", name: "Sleepy Bear", height: 4, color: "plush" },
  { id: "book-gold", type: "book", name: "The Gold Edition", height: 5, color: "gold" }
];

export function renderJanuary11(root, onComplete) {
  let answer = randomItemJan11(BOOK_WORDS_JAN11);
  let guesses = [];
  let selectedItemId = null;
  let placedItems = Array(5).fill(null);
  let completed = false;

  function addButton(text, callback) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "action-button jan11-next-button";
  button.textContent = text;
  button.addEventListener("click", callback);
  root.querySelector(".jan11-card").appendChild(button);
}
  renderWordle();

  function renderWordle() {
    root.innerHTML = `
      <section class="panel jan11-panel">
        <button class="back-button" id="jan11Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan11-card">
          <p class="jan11-eyebrow">JANUARY 11 · A QUIET LIBRARY AFTERNOON</p>
          <h2>Library Love: Shelf Organizer</h2>
          <p>Guess the five-letter book word in six tries to open the library nook.</p>

          <form class="jan11-wordle-form" id="jan11WordleForm">
            <label for="jan11Guess"><b>Your five-letter guess</b></label>
            <div class="jan11-input-row">
              <input
                id="jan11Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter book or library word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan11-wordle-board" id="jan11WordleBoard" aria-live="polite"></div>
          <p class="jan11-message" id="jan11WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan11Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan11WordleForm");
    const input = root.querySelector("#jan11Guess");
    const board = root.querySelector("#jan11WordleBoard");
    const message = root.querySelector("#jan11WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!BOOK_WORDS_JAN11.includes(guess)) {
        message.textContent = "Try NOVEL, SHELF, STORY, PAGES, BINDS, or INDEX.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Welcome in. There’s a shelf that needs your touch.";
        addButton("Organize the Shelf", renderShelfGame);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The word was ${answer}. Try again to enter the library.`;
        addButton("Play Wordle Again", resetWordle);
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
      row.className = "jan11-wordle-row";
      const statuses = getTileStatusesJan11(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan11-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemJan11(BOOK_WORDS_JAN11);
    guesses = [];
    renderWordle();
  }

  function renderShelfGame() {
    selectedItemId = null;
    placedItems = Array(5).fill(null);
    completed = false;

    root.innerHTML = `
      <section class="panel jan11-panel">
        <button class="back-button" id="jan11Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan11-card jan11-shelf-card">
          <p class="jan11-eyebrow">PART 2 · THE LIBRARY NOOK</p>
          <h2>Shelf Organizer</h2>
          <p>Place every item on the shelf from shortest to tallest, left to right.</p>

          <div class="jan11-room">
            <div class="jan11-lamp" id="jan11Lamp" aria-hidden="true">
              <span class="jan11-lamp-shade"></span>
              <span class="jan11-lamp-stem"></span>
              <span class="jan11-lamp-base"></span>
              <span class="jan11-lamp-glow"></span>
            </div>

            <div class="jan11-shelf" aria-label="Five-slot bookshelf">
              <div class="jan11-shelf-slots" id="jan11Slots"></div>
              <div class="jan11-shelf-board"></div>
            </div>
          </div>

          <p class="jan11-section-label">Items to shelve</p>
          <div class="jan11-item-pile" id="jan11Pile" aria-label="Items waiting to be placed"></div>

          <p class="jan11-message" id="jan11ShelfMessage" aria-live="polite">
            Select an item, then select a shelf slot. Select a placed item to return it.
          </p>

          <div class="jan11-actions">
            <button class="action-button" id="jan11Check" type="button">Check Shelf</button>
            <button class="action-button jan11-reset-button" id="jan11Reset" type="button">
              Reset Shelf
            </button>
          </div>

          <div class="jan11-result-actions" id="jan11ResultActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan11Back").addEventListener("click", returnToCalendar);
    root.querySelector("#jan11Check").addEventListener("click", checkShelf);
    root.querySelector("#jan11Reset").addEventListener("click", resetShelf);

    drawSlots();
    drawPile();
  }

  function drawSlots() {
    const slots = root.querySelector("#jan11Slots");
    if (!slots) return;

    slots.replaceChildren();

    placedItems.forEach((itemId, index) => {
      const slot = document.createElement("button");
      slot.type = "button";
      slot.className = "jan11-slot";
      slot.setAttribute("aria-label", `Shelf slot ${index + 1}`);

      if (itemId) {
        const item = getItem(itemId);
        slot.classList.add("jan11-slot-filled");
        slot.appendChild(createItemElement(item, true));
        slot.setAttribute("aria-label", `${item.name} in shelf slot ${index + 1}. Select to return it.`);
      } else {
        slot.innerHTML = '<span class="jan11-slot-number"></span>';
      }

      slot.addEventListener("click", () => handleSlotClick(index));
      slots.appendChild(slot);
    });
  }

  function drawPile() {
    const pile = root.querySelector("#jan11Pile");
    if (!pile) return;

    pile.replaceChildren();

    const availableItems = SHELF_ITEMS_JAN11.filter(item =>
      !placedItems.includes(item.id)
    );

    availableItems.forEach(item => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "jan11-pile-item";
      button.classList.toggle("jan11-item-selected", selectedItemId === item.id);
      button.setAttribute("aria-pressed", String(selectedItemId === item.id));
      button.setAttribute("aria-label", `${item.name}, height ${item.height}. Select to move.`);
      button.appendChild(createItemElement(item, false));
      button.addEventListener("click", () => selectItem(item.id));
      pile.appendChild(button);
    });
  }

  function createItemElement(item, onShelf) {
    const visual = document.createElement("span");
    visual.className = `jan11-object jan11-object-${item.type} jan11-color-${item.color}`;
    visual.style.setProperty("--item-height", `${item.height}`);
    visual.setAttribute("aria-hidden", "true");

    if (item.type === "book") {
      visual.innerHTML = `
        <span class="jan11-book-pages"></span>
        <span class="jan11-book-title"></span>
      `;
    } else if (item.type === "plant") {
      visual.innerHTML = `
        <span class="jan11-plant-pot"></span>
        <span class="jan11-plant-stem"></span>
        <span class="jan11-leaf jan11-leaf-one"></span>
        <span class="jan11-leaf jan11-leaf-two"></span>
        <span class="jan11-leaf jan11-leaf-three"></span>
      `;
    } else {
      visual.innerHTML = `
        <span class="jan11-plush-ear jan11-ear-left"></span>
        <span class="jan11-plush-ear jan11-ear-right"></span>
        <span class="jan11-plush-face"></span>
        <span class="jan11-plush-eye jan11-eye-left"></span>
        <span class="jan11-plush-eye jan11-eye-right"></span>
        <span class="jan11-plush-nose"></span>
      `;
    }

    if (onShelf) {
      visual.classList.add("jan11-object-on-shelf");
    }

    return visual;
  }

  function selectItem(itemId) {
    if (completed) return;

    selectedItemId = selectedItemId === itemId ? null : itemId;
    drawPile();

    const message = root.querySelector("#jan11ShelfMessage");
    if (message) {
      const item = getItem(itemId);
      message.textContent = selectedItemId
        ? `${item.name} selected. Choose an empty shelf slot.`
        : "Selection cleared.";
    }
  }

  function handleSlotClick(index) {
    if (completed) return;

    const currentItemId = placedItems[index];

    if (currentItemId) {
      if (selectedItemId) {
        root.querySelector("#jan11ShelfMessage").textContent =
          "That slot is occupied. Select the placed item to return it first.";
        return;
      }

      placedItems[index] = null;
      selectedItemId = currentItemId;
      drawSlots();
      drawPile();

      const item = getItem(currentItemId);
      root.querySelector("#jan11ShelfMessage").textContent =
        `${item.name} picked up. Choose an empty slot, or select it below to put it down.`;
      playShelfClick();
      return;
    }

    if (!selectedItemId) {
      root.querySelector("#jan11ShelfMessage").textContent =
        "Select an item from the pile first.";
      return;
    }

    placedItems[index] = selectedItemId;
    selectedItemId = null;
    drawSlots();
    drawPile();
    playShelfClick();

    root.querySelector("#jan11ShelfMessage").textContent =
      "Item placed. Keep arranging, then check the shelf.";
  }

  function checkShelf() {
    if (completed) return;

    const message = root.querySelector("#jan11ShelfMessage");

    if (placedItems.some(itemId => !itemId)) {
      message.textContent = "Place all five items before checking the shelf.";
      return;
    }

    const heights = placedItems.map(itemId => getItem(itemId).height);
    const sorted = [...heights].sort((a, b) => a - b);
    const isCorrect = heights.every((height, index) => height === sorted[index]);

    if (!isCorrect) {
      message.textContent = "Not quite! Check the heights.";
      root.querySelectorAll(".jan11-slot-filled").forEach(slot => {
        slot.classList.remove("jan11-slot-wrong");
        void slot.offsetWidth;
        slot.classList.add("jan11-slot-wrong");
      });
      return;
    }

    completed = true;
    message.textContent = "Perfectly arranged. A lovely place for every story.";
    root.querySelector("#jan11Lamp").classList.add("jan11-lamp-on");
    root.querySelector(".jan11-shelf-card").classList.add("jan11-shelf-complete");
    root.querySelector("#jan11Check").disabled = true;
    root.querySelector("#jan11Reset").disabled = true;
    playShelfClick();

    const resultActions = root.querySelector("#jan11ResultActions");
    resultActions.innerHTML = `
      <button class="action-button jan11-save-button" id="jan11Save" type="button">
        Save Memory
      </button>
    `;

    resultActions.querySelector("#jan11Save").addEventListener("click", () => {
      onComplete({ result: "win" });
    });
  }

  function resetShelf() {
    if (completed) return;
    placedItems = Array(5).fill(null);
    selectedItemId = null;
    drawSlots();
    drawPile();
    root.querySelector("#jan11ShelfMessage").textContent =
      "Everything is back in the pile. Start again whenever you’re ready.";
  }

  function getItem(itemId) {
    return SHELF_ITEMS_JAN11.find(item => item.id === itemId);
  }

  function returnToCalendar() {
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function getTileStatusesJan11(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Assign exact matches first, so repeated letters are handled correctly.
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

function randomItemJan11(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function playShelfClick() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(680, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(920, context.currentTime + 0.045);
    gain.gain.setValueAtTime(0.055, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.1);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.1);
    oscillator.onended = () => context.close();
  } catch {
    // Sound is optional; the puzzle remains playable if audio is unavailable.
  }
}