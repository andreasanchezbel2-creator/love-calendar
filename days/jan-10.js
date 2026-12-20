const MAGIC_WORDS_JAN10 = ["SPELL", "CHARM", "BREWS", "HEXED", "WITCH", "MAGIC"];
const HERBS_JAN10 = [
  { id: "green", emoji: "🌿", name: "Green Herb" },
  { id: "mushroom", emoji: "🍄", name: "Mushroom" },
  { id: "bug", emoji: "🐛", name: "Glow Bug" },
  { id: "gem", emoji: "💎", name: "Moon Gem" }
];

export function renderJanuary10(root, onComplete) {
  let answer = randomItemJan10(MAGIC_WORDS_JAN10);
  let guesses = [];
  let timerId = null;
  let herbTimeoutId = null;
  let secondsLeft = 45;
  let gameActive = false;
  let phase = "stir";
  let stirIndex = 0;
  let herbIndex = 0;
  let heat = 25;
  let currentHerb = null;
  let completed = false;

  const stirPrompts = [
    { direction: "CW", count: 3 },
    { direction: "CCW", count: 2 },
    { direction: "CW", count: 1 }
  ];
  const herbSequence = ["green", "mushroom", "bug"];

  renderWordle();

  function renderWordle() {
    stopTimers();

    root.innerHTML = `
      <section class="panel jan10-panel">
        <button class="back-button" id="jan10Back" type="button">← Back to Calendar</button>

        <div class="game-card jan10-card">
          <p class="jan10-eyebrow">JANUARY 10 · THE APOTHECARY AFTER DARK</p>
          <h2>Wicked Brews: Potion Master</h2>
          <p>Guess the five-letter magic word in six tries to enter the apothecary.</p>

          <form id="jan10WordleForm" class="jan10-wordle-form">
            <label for="jan10Guess"><b>Your five-letter guess</b></label>
            <div class="jan10-input-row">
              <input id="jan10Guess" type="text" maxlength="5" autocomplete="off"
                aria-label="Enter a five-letter magic word" required>
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan10-wordle-board" id="jan10WordleBoard" aria-live="polite"></div>
          <p class="jan10-message" id="jan10WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan10Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan10WordleForm");
    const input = root.querySelector("#jan10Guess");
    const board = root.querySelector("#jan10WordleBoard");
    const message = root.querySelector("#jan10WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();
      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!MAGIC_WORDS_JAN10.includes(guess)) {
        message.textContent = "Try SPELL, CHARM, BREWS, HEXED, WITCH, or MAGIC.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "The wards are open. Your cauldron awaits!";
        addButton("Begin Brewing", startBrew);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The hidden word was ${answer}. Try again to unlock the apothecary.`;
        addButton("Try Wordle Again", resetWordle);
      } else {
        message.textContent = "Green is the right spot, yellow is elsewhere, and gray is not in the word.";
      }
    });
  }

  function drawWordleBoard(board) {
    board.replaceChildren();

    guesses.forEach(guess => {
      const row = document.createElement("div");
      row.className = "jan10-wordle-row";
      const statuses = getTileStatusesJan10(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan10-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemJan10(MAGIC_WORDS_JAN10);
    guesses = [];
    renderWordle();
  }

  function startBrew() {
    stopTimers();
    secondsLeft = 45;
    gameActive = true;
    completed = false;
    phase = "stir";
    stirIndex = 0;
    herbIndex = 0;
    heat = 25;
    currentHerb = null;
    renderBrew();
    updateBrewUI();

    timerId = window.setInterval(() => {
      if (!gameActive) return;

      secondsLeft--;
      const clock = root.querySelector("#jan10Clock");
      if (clock) clock.textContent = secondsLeft;

      if (secondsLeft <= 0) endGame(false, "Time’s up! The potion lost its sparkle.");
    }, 1000);

    beginHeatRise();
  }

  function renderBrew() {
    root.innerHTML = `
      <section class="panel jan10-panel">
        <button class="back-button" id="jan10Back" type="button">← Back to Calendar</button>

        <div class="game-card jan10-card jan10-brew-card">
          <p class="jan10-eyebrow">PART 2 · THE WICKED BREW</p>
          <h2>Potion Brewer</h2>
          <p>Follow the stirring and ingredient prompts, then pull the cauldron off the heat at the perfect moment.</p>

          <div class="jan10-stats">
            <span>Time: <b id="jan10Clock">45</b>s</span>
            <span id="jan10Phase">Phase: Stir</span>
          </div>

          <div class="jan10-game-layout">
            <div class="jan10-cauldron-scene" id="jan10Scene">
              <div class="jan10-cauldron" id="jan10Cauldron">
                <div class="jan10-cauldron-rim"></div>
                <div class="jan10-potion" id="jan10Potion">
                  <span class="jan10-bubble bubble-one"></span>
                  <span class="jan10-bubble bubble-two"></span>
                  <span class="jan10-bubble bubble-three"></span>
                </div>
                <div class="jan10-cauldron-body"></div>
              </div>
              <div class="jan10-herb-area" id="jan10HerbArea" aria-live="polite"></div>
            </div>

            <aside class="jan10-controls">
              <h3>Heat Gauge</h3>
              <div class="jan10-gauge" aria-label="Heat gauge from cold to boiling">
                <div class="jan10-gauge-fill" id="jan10GaugeFill"></div>
                <span class="jan10-gauge-marker jan10-perfect-marker"></span>
              </div>
              <div class="jan10-gauge-labels">
                <span>Cold</span><span>Warm</span><span>Hot</span><span>Boiling</span>
              </div>
              <p class="jan10-heat-reading" id="jan10HeatReading">Warm</p>
            </aside>
          </div>

          <p class="jan10-prompt" id="jan10Prompt" aria-live="polite"></p>
          <div class="jan10-actions" id="jan10Actions"></div>
          <p class="jan10-message" id="jan10BrewMessage" aria-live="polite"></p>
          <div class="jan10-result-actions" id="jan10ResultActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan10Back").addEventListener("click", returnToCalendar);
  }

  function updateBrewUI() {
    if (!gameActive) return;

    const prompt = root.querySelector("#jan10Prompt");
    const actions = root.querySelector("#jan10Actions");
    const phaseLabel = root.querySelector("#jan10Phase");

    if (!prompt || !actions) return;
    actions.replaceChildren();

    if (phase === "stir") {
      const instruction = stirPrompts[stirIndex];
      phaseLabel.textContent = "Phase: Stir";
      prompt.textContent = `Stir ${instruction.direction}! ${instruction.count} ${instruction.count === 1 ? "time" : "times"}.`;

      addAction(actions, "Stir Clockwise ⏩", () => stir("CW"));
      addAction(actions, "Stir Counter-Clockwise ⏪", () => stir("CCW"));
      return;
    }

    if (phase === "herbs") {
      const herb = HERBS_JAN10.find(item => item.id === herbSequence[herbIndex]);
      phaseLabel.textContent = "Phase: Add Herbs";
      prompt.textContent = `Add ${herb.name}! Catch it before it sinks.`;
      return;
    }

    phaseLabel.textContent = "Phase: Heat Check";
    prompt.textContent = "Remove from Heat when the gauge reaches the glowing Perfect zone!";
    addAction(actions, "Remove from Heat 🛑", removeFromHeat);
  }

  function stir(direction) {
    if (!gameActive || phase !== "stir") return;

    const instruction = stirPrompts[stirIndex];
    if (direction !== instruction.direction) {
      endGame(false, "Wrong direction! The mix broke apart.");
      return;
    }

    instruction.count--;

    const potion = root.querySelector("#jan10Potion");
    if (potion) {
      potion.classList.remove("jan10-stirred");
      void potion.offsetWidth;
      potion.classList.add("jan10-stirred");
      potion.style.setProperty("--potion-hue", `${110 + stirIndex * 45}deg`);
    }

    if (instruction.count <= 0) {
      stirIndex++;

      if (stirIndex >= stirPrompts.length) {
        phase = "herbs";
        herbIndex = 0;
        updateBrewUI();
        spawnHerb();
      } else {
        updateBrewUI();
      }
    } else {
      updateBrewUI();
    }
  }

  function spawnHerb() {
    if (!gameActive || phase !== "herbs") return;

    const herb = HERBS_JAN10.find(item => item.id === herbSequence[herbIndex]);
    const area = root.querySelector("#jan10HerbArea");
    if (!area) return;

    area.replaceChildren();
    currentHerb = document.createElement("button");
    currentHerb.type = "button";
    currentHerb.className = "jan10-falling-herb";
    currentHerb.textContent = herb.emoji;
    currentHerb.setAttribute("aria-label", `Catch ${herb.name}`);
    currentHerb.style.left = `${25 + Math.random() * 50}%`;
    currentHerb.addEventListener("click", catchHerb);
    area.appendChild(currentHerb);

    herbTimeoutId = window.setTimeout(() => {
      if (gameActive && phase === "herbs") {
        endGame(false, "The ingredient sank before you could catch it!");
      }
    }, 2400);
  }

  function catchHerb() {
    if (!gameActive || phase !== "herbs" || !currentHerb) return;

    window.clearTimeout(herbTimeoutId);
    herbTimeoutId = null;

    const expected = HERBS_JAN10.find(item => item.id === herbSequence[herbIndex]);
    const caught = HERBS_JAN10.find(item => item.emoji === currentHerb.textContent);

    if (!caught || caught.id !== expected.id) {
      endGame(false, "Wrong ingredient! The potion fizzled.");
      return;
    }

    currentHerb.classList.add("jan10-herb-caught");
    root.querySelector("#jan10BrewMessage").textContent = "Yum! A perfect ingredient. ✨";
    const potion = root.querySelector("#jan10Potion");
    if (potion) potion.classList.add("jan10-sparkle");

    herbIndex++;

    if (herbIndex >= herbSequence.length) {
      phase = "heat";
      updateBrewUI();
    } else {
      window.setTimeout(() => {
        if (!gameActive) return;
        root.querySelector("#jan10BrewMessage").textContent = "";
        spawnHerb();
      }, 450);
    }
  }

  function beginHeatRise() {
    const heatTimer = window.setInterval(() => {
      if (!gameActive) {
        window.clearInterval(heatTimer);
        return;
      }

      heat = Math.min(100, heat + 1.25);

      const fill = root.querySelector("#jan10GaugeFill");
      const reading = root.querySelector("#jan10HeatReading");
      const potion = root.querySelector("#jan10Potion");

      if (fill) fill.style.height = `${heat}%`;
      if (reading) {
        reading.textContent =
          heat < 30 ? "Cold" :
          heat < 55 ? "Warm" :
          heat < 72 ? "Hot" :
          heat < 90 ? "Perfect zone!" : "Boiling!";
      }

      if (potion) {
        potion.classList.toggle("jan10-too-hot", heat >= 90);
      }

      if (heat >= 100) {
        window.clearInterval(heatTimer);
        endGame(false, "Boil over! Purple smoke fills the apothecary.");
      }
    }, 500);
  }

  function removeFromHeat() {
    if (!gameActive || phase !== "heat") return;

    if (heat >= 70 && heat <= 84) {
      endGame(true, "Perfect timing! Your potion glows like liquid gold.");
    } else if (heat < 70) {
      endGame(false, "Too cool! The potion never finished brewing.");
    } else {
      endGame(false, "Too hot! The potion boiled over.");
    }
  }

  function endGame(won, messageText) {
    if (!gameActive) return;

    gameActive = false;
    completed = true;
    stopTimers();

    const card = root.querySelector(".jan10-brew-card");
    const message = root.querySelector("#jan10BrewMessage");
    const actions = root.querySelector("#jan10ResultActions");
    const scene = root.querySelector("#jan10Scene");

    if (message) message.textContent = messageText;

    if (won) {
      card?.classList.add("jan10-won");
      root.querySelector("#jan10Cauldron")?.classList.add("jan10-potion-win");
      root.querySelector("#jan10Prompt").textContent = "Brew complete! 🧪✨";
    } else {
      card?.classList.add("jan10-lost");
      scene?.classList.add("jan10-shake");
      root.querySelector("#jan10Prompt").textContent = "The brew went wrong!";
    }

    actions.innerHTML = `
      <button class="action-button" id="jan10Again" type="button">Brew Again</button>
      <button class="action-button jan10-save-button" id="jan10Save" type="button">Save Memory</button>
    `;

    actions.querySelector("#jan10Again").addEventListener("click", startBrew);
    actions.querySelector("#jan10Save").addEventListener("click", () => {
      if (!completed) return;
      completed = false;
      onComplete({ result: won ? "win" : "loss" });
    });
  }

  function stopTimers() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }

    if (herbTimeoutId !== null) {
      window.clearTimeout(herbTimeoutId);
      herbTimeoutId = null;
    }
  }

  function addAction(container, text, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button";
    button.textContent = text;
    button.addEventListener("click", callback);
    container.appendChild(button);
  }

  function addButton(text, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button jan10-next-button";
    button.textContent = text;
    button.addEventListener("click", callback);
    root.querySelector(".jan10-card").appendChild(button);
  }

  function returnToCalendar() {
    stopTimers();
    gameActive = false;
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function getTileStatusesJan10(guess, target) {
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

function randomItemJan10(items) {
  return items[Math.floor(Math.random() * items.length)];
}
