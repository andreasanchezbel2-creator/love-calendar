const CAFE_WORDS_DEC30 = ["SERVE", "DINER", "COINS", "TIPPY", "MENUS"];

const MENU_DEC30 = [
  "Forest Soup",
  "Berry Cake",
  "Honey Tea",
  "Mushroom Stew",
  "Apple Tart",
  "Herb Biscuits",
  "Cinnamon Tea",
  "Carrot Soup",
  "Honey Cake",
  "Forest Stew"
];

const ANIMALS_DEC30 = [
  { id: "bear", name: "Bear" },
  { id: "fox", name: "Fox" },
  { id: "bunny", name: "Bunny" },
  { id: "panda", name: "Panda" }
];

const GAME_SECONDS_DEC30 = 120;
const CUSTOMERS_TO_WIN_DEC30 = 10;
const COINS_TO_WIN_DEC30 = 200;
const BASE_COOK_SECONDS_DEC30 = 5;
const MIN_COOK_SECONDS_DEC30 = 1.5;

export function renderDecember30(root, onComplete) {
  let answer = randomItemDec30(CAFE_WORDS_DEC30);
  let guesses = [];

  let coins = 0;
  let customersServed = 0;
  let timeLeft = GAME_SECONDS_DEC30;
  let stoveLevel = 0;
  let tableLevel = 0;
  let tables = [];
  let timerId = null;
  let cookingTimerId = null;
  let gameActive = false;
  let gameFinished = false;

  renderWordle();

  function renderWordle() {
    stopTimers();

    root.innerHTML = `
      <section class="panel dec30-panel">
        <button class="back-button" id="dec30Back" type="button">← Back to Calendar</button>

        <div class="game-card dec30-card">
          <p class="dec30-eyebrow">DECEMBER 30 · A LITTLE FOREST-SIDE HOSPITALITY</p>
          <h2>Forest Diner: Animal Restaurant</h2>
          <p>Guess the five-letter café word in six tries to open the diner.</p>

          <form id="dec30WordleForm" class="dec30-wordle-form">
            <label for="dec30Guess"><b>Your five-letter guess</b></label>
            <div class="dec30-input-row">
              <input id="dec30Guess" type="text" maxlength="5" autocomplete="off"
                aria-label="Enter a five-letter café word" required>
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="dec30-wordle-board" id="dec30WordleBoard" aria-live="polite"></div>
          <p class="dec30-message" id="dec30WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#dec30Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#dec30WordleForm");
    const input = root.querySelector("#dec30Guess");
    const board = root.querySelector("#dec30WordleBoard");
    const message = root.querySelector("#dec30WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();
      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!CAFE_WORDS_DEC30.includes(guess)) {
        message.textContent = "Try SERVE, DINER, COINS, TIPPY, or MENUS.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Welcome to the forest diner. Your first guests are arriving!";
        addWordleButton("Open the Restaurant", startRestaurant);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The word was ${answer}. Try again to open the diner.`;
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
      row.className = "dec30-wordle-row";
      const statuses = getTileStatusesDec30(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `dec30-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemDec30(CAFE_WORDS_DEC30);
    guesses = [];
    renderWordle();
  }

  function startRestaurant() {
    stopTimers();

    coins = 0;
    customersServed = 0;
    timeLeft = GAME_SECONDS_DEC30;
    stoveLevel = 0;
    tableLevel = 0;
    gameActive = true;
    gameFinished = false;
    tables = [createTable(0), createTable(1)];

    renderRestaurant();
    updateUI();

    timerId = window.setInterval(() => {
      if (!gameActive) return;

      timeLeft = Math.max(0, timeLeft - 1);
      updateUI();

      if (timeLeft === 0) {
        finishGame(false, "Time’s up! The forest diner is closing for the day.");
      }
    }, 1000);

    // Customers arrive at open tables automatically.
    arriveAtEmptyTables();
  }

  function createTable(index) {
    return {
      index,
      customer: null,
      phase: "empty",
      cookProgress: 0,
      tip: 0
    };
  }

  function renderRestaurant() {
    root.innerHTML = `
      <section class="panel dec30-panel">
        <button class="back-button" id="dec30Back" type="button">← Back to Calendar</button>

        <div class="game-card dec30-card dec30-restaurant-card">
          <p class="dec30-eyebrow">PART 2 · THE FOREST DINER</p>
          <h2>Animal Restaurant</h2>
          <p>Cook each order and tap its guest to serve. Serve 10 guests and earn 200 coins before time runs out.</p>

          <div class="dec30-stats">
            <span>Time: <b id="dec30Clock">120</b>s</span>
            <span>Coins: <b id="dec30Coins">0</b> / 200</span>
            <span>Served: <b id="dec30Served">0</b> / 10</span>
          </div>

          <div class="dec30-diner-layout">
            <section class="dec30-dining-area">
              <h3>Dining Room</h3>
              <div class="dec30-table-grid" id="dec30Tables"></div>
            </section>

            <section class="dec30-kitchen">
              <h3>Kitchen</h3>
              <div class="dec30-stove" id="dec30Stove" aria-hidden="true">
                <span class="dec30-stove-top"></span>
                <span class="dec30-stove-flame"></span>
              </div>
              <p class="dec30-kitchen-status" id="dec30KitchenStatus">
                Choose a customer’s order to begin cooking.
              </p>
              <div class="dec30-kitchen-progress">
                <span id="dec30KitchenProgress"></span>
              </div>
            </section>
          </div>

          <section class="dec30-upgrades">
            <h3>Restaurant Upgrades</h3>
            <div class="dec30-upgrade-row">
              <div>
                <b>Stove · Level <span id="dec30StoveLevel">0</span></b>
                <p>Cook orders faster.</p>
              </div>
              <button class="dec30-upgrade-button" id="dec30StoveUpgrade" type="button"></button>
            </div>
            <div class="dec30-upgrade-row">
              <div>
                <b>Tables · Level <span id="dec30TableLevel">0</span></b>
                <p>Serve more guests at once.</p>
              </div>
              <button class="dec30-upgrade-button" id="dec30TableUpgrade" type="button"></button>
            </div>
          </section>

          <p class="dec30-message" id="dec30RestaurantMessage" aria-live="polite">
            Guests arrive at available tables. Start cooking, then tap a ready guest to serve.
          </p>
          <div class="dec30-result-actions" id="dec30ResultActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#dec30Back").addEventListener("click", returnToCalendar);
    root.querySelector("#dec30StoveUpgrade").addEventListener("click", upgradeStove);
    root.querySelector("#dec30TableUpgrade").addEventListener("click", upgradeTables);

    drawTables();
  }

  function drawTables() {
    const tableGrid = root.querySelector("#dec30Tables");
    if (!tableGrid) return;

    tableGrid.replaceChildren();

    tables.forEach(table => {
      const tableElement = document.createElement("article");
      tableElement.className = `dec30-table dec30-table-${table.phase}`;

      const customer = table.customer;

      if (!customer) {
        tableElement.innerHTML = `
          <div class="dec30-tabletop">
            <span class="dec30-empty-place">Available</span>
          </div>
        `;
      } else {
        const animal = document.createElement("div");
        animal.className = `dec30-animal dec30-animal-${customer.animal}`;
        animal.setAttribute("aria-hidden", "true");

        const order = document.createElement("div");
        order.className = "dec30-order";
        order.textContent = customer.order;

        const name = document.createElement("p");
        name.className = "dec30-customer-name";
        name.textContent = customer.name;

        tableElement.append(animal, order, name);

        if (table.phase === "waiting") {
          const cookButton = document.createElement("button");
          cookButton.type = "button";
          cookButton.className = "dec30-small-button";
          cookButton.textContent = "Start Cooking";
          cookButton.addEventListener("click", () => startCooking(table.index));
          tableElement.appendChild(cookButton);
        } else if (table.phase === "cooking") {
          const progress = document.createElement("div");
          progress.className = "dec30-table-progress";
          const fill = document.createElement("span");
          fill.style.width = `${table.cookProgress}%`;
          progress.appendChild(fill);
          tableElement.appendChild(progress);
        } else if (table.phase === "ready") {
          const serveButton = document.createElement("button");
          serveButton.type = "button";
          serveButton.className = "dec30-small-button dec30-serve-button";
          serveButton.textContent = `Serve · +${table.tip} coins`;
          serveButton.addEventListener("click", () => serveCustomer(table.index));
          tableElement.appendChild(serveButton);
        }
      }

      tableGrid.appendChild(tableElement);
    });
  }

  function updateUI() {
    if (!gameActive) return;

    root.querySelector("#dec30Clock").textContent = timeLeft;
    root.querySelector("#dec30Coins").textContent = coins;
    root.querySelector("#dec30Served").textContent = customersServed;
    root.querySelector("#dec30StoveLevel").textContent = stoveLevel;
    root.querySelector("#dec30TableLevel").textContent = tableLevel;

    const stoveCost = 20 + stoveLevel * 15;
    const tableCost = 50 + tableLevel * 30;

    const stoveButton = root.querySelector("#dec30StoveUpgrade");
    stoveButton.textContent = `Upgrade Stove · ${stoveCost} coins`;
    stoveButton.disabled = coins < stoveCost || stoveLevel >= 3;

    const tableButton = root.querySelector("#dec30TableUpgrade");
    tableButton.textContent = `Upgrade Tables · ${tableCost} coins`;
    tableButton.disabled = coins < tableCost || tableLevel >= 2;

    const activeCook = tables.find(table => table.phase === "cooking");
    const kitchenStatus = root.querySelector("#dec30KitchenStatus");
    const kitchenProgress = root.querySelector("#dec30KitchenProgress");

    if (activeCook) {
      kitchenStatus.textContent = `Cooking ${activeCook.customer.order} for ${activeCook.customer.name}…`;
      kitchenProgress.style.width = `${activeCook.cookProgress}%`;
    } else {
      kitchenStatus.textContent = "Choose a customer’s order to begin cooking.";
      kitchenProgress.style.width = "0%";
    }

    root.querySelector("#dec30Stove").classList.toggle(
      "dec30-stove-upgraded",
      stoveLevel > 0
    );

    drawTables();
    checkWinCondition();
  }

  function arriveAtEmptyTables() {
    if (!gameActive) return;

    const availableTables = tables.filter(table => table.phase === "empty");
    const nextCustomerIndex = customersServed +
      tables.filter(table => table.phase !== "empty").length;

    availableTables.forEach((table, index) => {
      const customerIndex = nextCustomerIndex + index;
      if (customerIndex >= CUSTOMERS_TO_WIN_DEC30) return;

      table.customer = {
        ...randomItemDec30(ANIMALS_DEC30),
        name: `Guest ${customerIndex + 1}`,
        order: MENU_DEC30[customerIndex % MENU_DEC30.length]
      };
      table.phase = "waiting";
    });

    updateUI();
  }

  function startCooking(tableIndex) {
    if (!gameActive) return;

    const table = tables[tableIndex];
    if (!table || table.phase !== "waiting") return;

    table.phase = "cooking";
    table.cookProgress = 0;
    updateUI();

    const cookSeconds = Math.max(
      MIN_COOK_SECONDS_DEC30,
      BASE_COOK_SECONDS_DEC30 - stoveLevel
    );

    const startedAt = performance.now();

    if (cookingTimerId !== null) {
      window.clearInterval(cookingTimerId);
    }

    cookingTimerId = window.setInterval(() => {
      if (!gameActive || table.phase !== "cooking") return;

      const elapsed = (performance.now() - startedAt) / 1000;
      table.cookProgress = Math.min(100, (elapsed / cookSeconds) * 100);

      if (elapsed >= cookSeconds) {
        table.cookProgress = 100;
        table.phase = "ready";
        table.tip = 15 + Math.floor(Math.random() * 11);
        window.clearInterval(cookingTimerId);
        cookingTimerId = null;
        root.querySelector("#dec30RestaurantMessage").textContent =
          `${table.customer.name}’s order is ready to serve.`;
      }

      updateUI();
    }, 100);
  }

  function serveCustomer(tableIndex) {
    if (!gameActive) return;

    const table = tables[tableIndex];
    if (!table || table.phase !== "ready") return;

    const tip = table.tip;
    coins += tip;
    customersServed++;

    const message = root.querySelector("#dec30RestaurantMessage");
    message.textContent = `Happy guest! ${table.customer.name} left ${tip} coins.`;
    message.classList.remove("dec30-message-pop");
    void message.offsetWidth;
    message.classList.add("dec30-message-pop");

    table.customer = null;
    table.phase = "empty";
    table.cookProgress = 0;
    table.tip = 0;

    playCoinSoundDec30();

    if (customersServed >= CUSTOMERS_TO_WIN_DEC30) {
      updateUI();
      checkWinCondition();
      if (gameActive) {
        finishGame(false, "Ten guests served, but the diner needs 200 coins to win.");
      }
      return;
    }

    arriveAtEmptyTables();
    updateUI();
  }

  function upgradeStove() {
    if (!gameActive || stoveLevel >= 3) return;

    const cost = 20 + stoveLevel * 15;
    if (coins < cost) return;

    coins -= cost;
    stoveLevel++;
    showUpgradeFeedback("The stove is warmer and faster!");
    updateUI();
  }

  function upgradeTables() {
    if (!gameActive || tableLevel >= 2) return;

    const cost = 50 + tableLevel * 30;
    if (coins < cost) return;

    coins -= cost;
    tableLevel++;

    const newTableCount = 2 + tableLevel;
    while (tables.length < newTableCount) {
      tables.push(createTable(tables.length));
    }

    showUpgradeFeedback("A new table is ready for another guest!");
    arriveAtEmptyTables();
    updateUI();
  }

  function showUpgradeFeedback(text) {
    const message = root.querySelector("#dec30RestaurantMessage");
    message.textContent = text;

    const upgrades = root.querySelector(".dec30-upgrades");
    upgrades.classList.remove("dec30-upgrade-sparkle");
    void upgrades.offsetWidth;
    upgrades.classList.add("dec30-upgrade-sparkle");
  }

  function checkWinCondition() {
    if (
      gameActive &&
      customersServed >= CUSTOMERS_TO_WIN_DEC30 &&
      coins >= COINS_TO_WIN_DEC30
    ) {
      finishGame(true, "You did it! Ten guests served and 200 coins earned!");
    }
  }

  function finishGame(won, finalMessage) {
    if (!gameActive) return;

    gameActive = false;
    gameFinished = true;
    stopTimers();

    root.querySelector("#dec30RestaurantMessage").textContent = finalMessage;
    root.querySelector(".dec30-restaurant-card").classList.toggle("dec30-win", won);

    const actions = root.querySelector("#dec30ResultActions");
    actions.innerHTML = `
      <button class="action-button" id="dec30PlayAgain" type="button">Play Again</button>
      <button class="action-button dec30-save-button" id="dec30Save" type="button">
        Save Memory
      </button>
    `;

    actions.querySelector("#dec30PlayAgain").addEventListener("click", startRestaurant);
    actions.querySelector("#dec30Save").addEventListener("click", () => {
      if (gameFinished) onComplete({ result: won ? "win" : "loss" });
    });

    if (won) addConfetti();
  }

  function addConfetti() {
    const card = root.querySelector(".dec30-restaurant-card");
    if (!card) return;

    for (let index = 0; index < 22; index++) {
      const piece = document.createElement("span");
      piece.className = `dec30-confetti dec30-confetti-${index % 4}`;
      piece.style.left = `${Math.random() * 96}%`;
      piece.style.animationDelay = `${Math.random()}s`;
      card.appendChild(piece);
      window.setTimeout(() => piece.remove(), 2800);
    }
  }

  function addWordleButton(text, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button dec30-next-button";
    button.textContent = text;
    button.addEventListener("click", callback);
    root.querySelector(".dec30-card").appendChild(button);
  }

  function stopTimers() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }

    if (cookingTimerId !== null) {
      window.clearInterval(cookingTimerId);
      cookingTimerId = null;
    }
  }

  function returnToCalendar() {
    gameActive = false;
    stopTimers();
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function getTileStatusesDec30(guess, target) {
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

function randomItemDec30(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function playCoinSoundDec30() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(760, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1120, context.currentTime + 0.12);
    gain.gain.setValueAtTime(0.05, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.16);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.16);
    oscillator.onended = () => context.close();
  } catch {
    // Audio is optional; gameplay does not depend on it.
  }
}
