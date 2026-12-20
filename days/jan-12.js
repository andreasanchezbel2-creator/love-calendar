const DECOR_WORDS_JAN12 = ["COUCH", "LAMPS", "QUILT", "RUGGY", "SHELF"];

const DIFFERENCES_JAN12 = [
  { id: "lamp", name: "lamp", x: 76, y: 46 },
  { id: "frame", name: "picture frame", x: 48, y: 27 },
  { id: "book", name: "book", x: 75, y: 70 },
  { id: "curtains", name: "curtains", x: 18, y: 33 },
  { id: "plant", name: "plant", x: 19, y: 48 }
];

export function renderJanuary12(root, onComplete) {
  let answer = randomItemJan12(DECOR_WORDS_JAN12);
  let guesses = [];
  let found = new Set();
  let mistakes = 0;

  renderWordle();

  function renderWordle() {
    root.innerHTML = `
      <section class="panel jan12-panel">
        <button class="back-button" id="jan12Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan12-card">
          <p class="jan12-eyebrow">JANUARY 12 · A LITTLE BEDROOM OBSERVATION</p>
          <h2>Cozy Corner: Spot the Difference</h2>
          <p>Guess the five-letter home-decor word in six tries to explore the room.</p>

          <form id="jan12WordleForm" class="jan12-wordle-form">
            <label for="jan12Guess"><b>Your five-letter guess</b></label>
            <div class="jan12-input-row">
              <input
                id="jan12Guess"
                type="text"
                maxlength="5"
                autocomplete="off"
                aria-label="Enter a five-letter home decor word"
                required
              >
              <button class="action-button" type="submit">Guess</button>
            </div>
          </form>

          <div class="jan12-wordle-board" id="jan12WordleBoard" aria-live="polite"></div>
          <p class="jan12-message" id="jan12WordleMessage" aria-live="polite"></p>
        </div>
      </section>
    `;

    root.querySelector("#jan12Back").addEventListener("click", returnToCalendar);

    const form = root.querySelector("#jan12WordleForm");
    const input = root.querySelector("#jan12Guess");
    const board = root.querySelector("#jan12WordleBoard");
    const message = root.querySelector("#jan12WordleMessage");

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter exactly five letters.";
        return;
      }

      if (!DECOR_WORDS_JAN12.includes(guess)) {
        message.textContent = "Try COUCH, LAMPS, QUILT, RUGGY, or SHELF.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      drawWordleBoard(board);

      if (guess === answer) {
        form.hidden = true;
        message.textContent = "Lovely! Look closely around this cozy bedroom.";
        addButton("Explore the Bedroom", renderDifferenceGame);
      } else if (guesses.length >= 6) {
        form.hidden = true;
        message.textContent = `The word was ${answer}. Try again to enter the room.`;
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
      row.className = "jan12-wordle-row";

      const statuses = getTileStatusesJan12(guess, answer);

      [...guess].forEach((letter, index) => {
        const tile = document.createElement("span");
        tile.className = `jan12-wordle-tile ${statuses[index]}`;
        tile.textContent = letter;
        row.appendChild(tile);
      });

      board.appendChild(row);
    });
  }

  function resetWordle() {
    answer = randomItemJan12(DECOR_WORDS_JAN12);
    guesses = [];
    renderWordle();
  }

  function renderDifferenceGame() {
    found = new Set();
    mistakes = 0;

    root.innerHTML = `
      <section class="panel jan12-panel">
        <button class="back-button" id="jan12Back" type="button">
          ← Back to Calendar
        </button>

        <div class="game-card jan12-card jan12-difference-card">
          <p class="jan12-eyebrow">PART 2 · A ROOM FULL OF LITTLE DETAILS</p>
          <h2>Spot the Difference</h2>
          <p>Compare the two bedrooms. Tap the changed detail in the left picture.</p>

          <p class="jan12-counter" id="jan12Counter" aria-live="polite">
            Differences Found: 0/5
          </p>

          <div class="jan12-scenes">
            <section class="jan12-scene-wrap">
              <h3>Find them here</h3>
              <div class="jan12-scene jan12-scene-left" id="jan12LeftScene">
                ${bedroomSvgJan12("left")}
                ${DIFFERENCES_JAN12.map(difference => `
                  <button
                    class="jan12-hotspot"
                    type="button"
                    data-difference="${difference.id}"
                    style="left:${difference.x}%;top:${difference.y}%"
                    aria-label="Check the ${difference.name}"
                  ></button>
                `).join("")}
              </div>
            </section>

            <section class="jan12-scene-wrap">
              <h3>Compare with this room</h3>
              <div class="jan12-scene jan12-scene-right">
                ${bedroomSvgJan12("right")}
              </div>
            </section>
          </div>

          <p class="jan12-message" id="jan12DifferenceMessage" aria-live="polite">
            Found 0 of 5 differences. Take your time.
          </p>
          <p class="jan12-mistakes" id="jan12Mistakes">Misses: 0</p>
          <div class="jan12-result-actions" id="jan12ResultActions"></div>
        </div>
      </section>
    `;

    root.querySelector("#jan12Back").addEventListener("click", returnToCalendar);

    root.querySelectorAll(".jan12-hotspot").forEach(button => {
      button.addEventListener("click", () => checkDifference(button));
    });
  }

  function checkDifference(button) {
    if (found.size === DIFFERENCES_JAN12.length) return;

    const id = button.dataset.difference;

    if (found.has(id)) return;

    if (DIFFERENCES_JAN12.some(difference => difference.id === id)) {
      found.add(id);
      button.disabled = true;
      button.classList.add("jan12-found-hotspot");
      button.textContent = "✓";

      root.querySelector("#jan12Counter").textContent =
        `Differences Found: ${found.size}/5`;
      root.querySelector("#jan12DifferenceMessage").textContent =
        `Good eye! You found the ${DIFFERENCES_JAN12.find(item => item.id === id).name}.`;

      if (found.size === DIFFERENCES_JAN12.length) {
        finishDifferenceGame();
      }
    } else {
      mistakes++;
      button.classList.remove("jan12-hotspot-wrong");
      void button.offsetWidth;
      button.classList.add("jan12-hotspot-wrong");

      root.querySelector("#jan12Mistakes").textContent = `Misses: ${mistakes}`;
      root.querySelector("#jan12DifferenceMessage").textContent =
        "Not there—look carefully at the details that changed.";
    }
  }

  function finishDifferenceGame() {
    root.querySelector("#jan12DifferenceMessage").textContent =
      "All five! You notice every little detail.";
    root.querySelector(".jan12-difference-card").classList.add("jan12-complete");

    const actions = root.querySelector("#jan12ResultActions");
    actions.innerHTML = `
      <button class="action-button" id="jan12PlayAgain" type="button">Play Again</button>
      <button class="action-button jan12-save-button" id="jan12Save" type="button">
        Save Memory
      </button>
    `;

    actions.querySelector("#jan12PlayAgain").addEventListener("click", renderDifferenceGame);
    actions.querySelector("#jan12Save").addEventListener("click", () => {
      onComplete({ result: "win" });
    });
  }

  function addButton(text, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-button jan12-next-button";
    button.textContent = text;
    button.addEventListener("click", callback);
    root.querySelector(".jan12-card").appendChild(button);
  }

  function returnToCalendar() {
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }
}

function bedroomSvgJan12(side) {
  const isLeft = side === "left";

  return `
    <svg
      class="jan12-bedroom-svg"
      viewBox="0 0 360 240"
      role="img"
      aria-label="${isLeft ? "Bedroom to inspect" : "Bedroom reference"}"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="jan12-wall-${side}" x2="0" y2="1">
          <stop offset="0" stop-color="#f5ead8"/>
          <stop offset="1" stop-color="#e8d9c5"/>
        </linearGradient>
        <linearGradient id="jan12-quilt-${side}" x2="0" y2="1">
          <stop offset="0" stop-color="#91aeb8"/>
          <stop offset="1" stop-color="#657f8d"/>
        </linearGradient>
      </defs>

      <!-- Shared bedroom background -->
      <rect width="360" height="240" fill="url(#jan12-wall-${side})"/>
      <rect y="174" width="360" height="66" fill="#a67b58"/>
      <path d="M0 189H360M0 220H360" stroke="#8b6348" stroke-width="2" opacity=".45"/>

      <!-- Window and curtains -->
      <rect x="18" y="24" width="84" height="81" rx="3" fill="#654b3c"/>
      <rect x="24" y="30" width="72" height="69" fill="#b8d4dc"/>
      <path d="M60 30V99M24 64H96" stroke="#f6ead8" stroke-width="4"/>
      <circle cx="78" cy="45" r="9" fill="#f8e3a5"/>
      <g class="${isLeft ? "jan12-curtains-open" : "jan12-curtains-closed"}">
        ${
          isLeft
            ? `
              <path d="M14 19H38V105H18Q24 70 14 19Z" fill="#7c5154"/>
              <path d="M82 19H106Q96 70 102 105H82Z" fill="#7c5154"/>
            `
            : `
              <path d="M14 19H61V105H18Q24 70 14 19Z" fill="#7c5154"/>
              <path d="M60 19H106Q96 70 102 105H60Z" fill="#7c5154"/>
            `
        }
      </g>

      <!-- Picture frame: right side is tilted -->
      <g transform="${isLeft ? "rotate(0 185 48)" : "rotate(8 185 48)"}">
        <rect x="155" y="22" width="60" height="52" rx="2" fill="#765536"/>
        <rect x="161" y="28" width="48" height="40" fill="#f6efdc"/>
        <circle cx="185" cy="44" r="12" fill="#e5c989"/>
        <path d="M165 63L180 48L205 66H165Z" fill="#6f8a6b"/>
      </g>

      <!-- Bed -->
      <rect x="105" y="112" width="226" height="95" rx="12" fill="#6b4937"/>
      <rect x="113" y="104" width="210" height="62" rx="14" fill="#f2eadc"/>
      <path d="M113 145Q216 130 323 146V194H113Z" fill="url(#jan12-quilt-${side})"/>
      <path d="M129 151L162 180L195 150L228 180L261 150L294 180" fill="none" stroke="#c5d3d0" stroke-width="3" opacity=".7"/>
      <rect x="122" y="115" width="74" height="31" rx="10" fill="#dbe5df"/>
      <rect x="202" y="115" width="74" height="31" rx="10" fill="#dbe5df"/>

      <!-- Nightstand -->
      <rect x="267" y="104" width="67" height="13" rx="3" fill="#79543a"/>
      <rect x="273" y="117" width="55" height="51" fill="#986b49"/>
      <rect x="279" y="126" width="43" height="17" rx="2" fill="#80583e"/>
      <circle cx="300" cy="135" r="2" fill="#dfc49b"/>

      <!-- Lamp, lit on left and unlit on right -->
      <g class="${isLeft ? "jan12-lamp-lit" : "jan12-lamp-unlit"}">
        <path d="M285 102L292 75H314L321 102Z" fill="#d3ad69"/>
        <path d="M303 102V65" stroke="#665342" stroke-width="5"/>
        <ellipse cx="303" cy="103" rx="23" ry="5" fill="#806244"/>
        ${
          isLeft
            ? `<path d="M281 73Q303 45 325 73L321 81H285Z" fill="#f4d991"/>`
            : `<path d="M281 73Q303 45 325 73L321 81H285Z" fill="#98866a"/>`
        }
        ${isLeft ? `<path d="M275 84L262 103M331 84L343 103" stroke="#f6dfa0" stroke-width="3" opacity=".6"/>` : ""}
      </g>

      <!-- Book present only on the left nightstand -->
      ${isLeft ? `
        <g class="jan12-book">
          <rect x="273" y="95" width="35" height="7" rx="1" fill="#9a4f4d"/>
          <rect x="278" y="89" width="34" height="7" rx="1" fill="#476b59"/>
          <path d="M279 91H307" stroke="#e8d8b9" stroke-width="1"/>
        </g>
      ` : ""}

      <!-- Plant present only on the left window sill -->
      ${
        isLeft
          ? `
            <g class="jan12-plant">
              <path d="M31 108H54L51 122H34Z" fill="#a86048"/>
              <path d="M42 108V87M42 97L32 88M42 100L51 88" stroke="#43684c" stroke-width="3" fill="none"/>
              <ellipse cx="31" cy="87" rx="8" ry="4" transform="rotate(28 31 87)" fill="#6e9164"/>
              <ellipse cx="52" cy="87" rx="8" ry="4" transform="rotate(-28 52 87)" fill="#6e9164"/>
              <ellipse cx="42" cy="82" rx="7" ry="4" fill="#7da071"/>
            </g>
          `
          : ""
      }

      <!-- Rug -->
      <ellipse cx="173" cy="218" rx="115" ry="16" fill="#d7c09d" opacity=".88"/>
      <ellipse cx="173" cy="218" rx="93" ry="10" fill="none" stroke="#b59670" stroke-width="2"/>
    </svg>
  `;
}

function getTileStatusesJan12(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Mark exact matches first to handle repeated letters correctly.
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

function randomItemJan12(items) {
  return items[Math.floor(Math.random() * items.length)];
}
