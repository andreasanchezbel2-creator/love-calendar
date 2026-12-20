const FLOWER_WORDS = [
  "TULIP", "ROSES", "DAISY", "POPPY",
  "LILAC", "ASTER", "LOTUS", "IRISH"
];

const FLOWER_ICONS = ["🌷", "🌹", "🌼", "🌻", "🌸", "🪻"];

const FLOWER_RIDDLES = [
  {
    question: "I turn my face to follow the sun. What am I?",
    answer: "Sunflower",
    choices: ["Sunflower", "Tulip", "Daisy", "Iris"]
  },
  {
    question: "I have a bell-shaped bloom and often grow in spring gardens.",
    answer: "Bluebell",
    choices: ["Bluebell", "Rose", "Poppy", "Lily"]
  },
  {
    question: "I am famous for my fragrance and my many soft petals.",
    answer: "Rose",
    choices: ["Rose", "Daisy", "Iris", "Violet"]
  },
  {
    question: "My name sounds like a girl's name, and I bloom in many colors.",
    answer: "Lily",
    choices: ["Lily", "Poppy", "Aster", "Tulip"]
  },
  {
    question: "I look like a little sun, with a bright center and white petals.",
    answer: "Daisy",
    choices: ["Daisy", "Rose", "Orchid", "Bluebell"]
  },
  {
    question: "I bloom in spring and grow from a bulb. I come in many colors.",
    answer: "Tulip",
    choices: ["Tulip", "Sunflower", "Daisy", "Violet"]
  }
];

const MEMORY_FLOWERS = ["🌷", "🌹", "🌼", "🌻", "🌸", "🪻"];

export function renderDecember20(root, onComplete) {
  let stage = 1;

  function renderIntro() {
    root.innerHTML = `
      <section class="panel">
        <button class="back-button" id="backToCalendar" type="button">
          ← Calendar
        </button>

        <div class="game-card">
          <p class="small">DECEMBER 20 · FLOWER ADVENTURE</p>
          <h2>Find the Hidden Bouquet</h2>
          <p>
            Complete three flower games to unlock the final bouquet search.
            Be careful in the last level: you only have three hearts.
          </p>

          <div class="flower-level-list">
            <p><b>Level 1</b> — Flower Wordle</p>
            <p><b>Level 2</b> — Krillion’s Flower Clues</p>
            <p><b>Level 3</b> — Flower Memory</p>
            <p><b>Final</b> — Find the Bouquet, with three hearts</p>
          </div>

          <button class="action-button" id="startAdventure" type="button">
            Start the adventure
          </button>
        </div>
      </section>
    `;

    root.querySelector("#startAdventure").addEventListener("click", () => {
      stage = 1;
      renderStage();
    });

    root.querySelector("#backToCalendar").addEventListener("click", returnToCalendar);
  }

  function renderStage() {
    if (stage === 1) renderWordle();
    if (stage === 2) renderKrillion();
    if (stage === 3) renderMemory();
    if (stage === 4) renderBouquetSearch();
  }

  function renderStageHeader(title, description) {
    root.innerHTML = `
      <section class="panel">
        <button class="back-button" id="backToCalendar" type="button">
          ← Calendar
        </button>

        <div class="game-card">
          <p class="small">FLOWER ADVENTURE · LEVEL ${stage} OF 3</p>
          <h2>${title}</h2>
          <p>${description}</p>
          <div id="stageContent"></div>
        </div>
      </section>
    `;

    root.querySelector("#backToCalendar").addEventListener("click", returnToCalendar);
    return root.querySelector("#stageContent");
  }

  /* LEVEL 1: Five-letter flower Wordle. */
  function renderWordle() {
    const content = renderStageHeader(
      "Flower Wordle",
      "Guess the hidden five-letter flower word. You have six guesses."
    );

    const answer = randomItem(FLOWER_WORDS);
    const validWords = new Set([
      ...FLOWER_WORDS,
      "BLOOM", "PETAL", "LEAFY", "SEEDS", "PLANT",
      "GROWS", "GREEN", "VINES", "WATER", "FLORA"
    ]);

    let guesses = [];

    content.innerHTML = `
      <form id="wordleForm" class="flower-wordle-form">
        <label for="wordleGuess"><b>Your five-letter guess</b></label>
        <div class="flower-wordle-input-row">
          <input
            id="wordleGuess"
            type="text"
            maxlength="5"
            autocomplete="off"
            aria-label="Enter a five-letter word"
            required
          >
          <button class="action-button" type="submit">Guess</button>
        </div>
      </form>

      <div id="wordleBoard" class="flower-wordle-board" aria-live="polite"></div>
      <p id="wordleMessage" class="flower-game-message" aria-live="polite"></p>
    `;

    const form = content.querySelector("#wordleForm");
    const input = content.querySelector("#wordleGuess");
    const board = content.querySelector("#wordleBoard");
    const message = content.querySelector("#wordleMessage");

    function drawGuesses() {
      board.replaceChildren();

      guesses.forEach(guess => {
        const row = document.createElement("div");
        row.className = "flower-wordle-row";

        const statuses = getTileStatuses(guess, answer);

        [...guess].forEach((letter, index) => {
          const tile = document.createElement("span");
          tile.className = `flower-wordle-tile ${statuses[index]}`;
          tile.textContent = letter;
          row.appendChild(tile);
        });

        board.appendChild(row);
      });
    }

    form.addEventListener("submit", event => {
      event.preventDefault();

      const guess = input.value.trim().toUpperCase();

      if (!/^[A-Z]{5}$/.test(guess)) {
        message.textContent = "Enter a word with exactly five letters.";
        return;
      }

      if (!validWords.has(guess)) {
        message.textContent = "Try one of the flower or garden words.";
        return;
      }

      guesses.push(guess);
      input.value = "";
      message.textContent = "";
      drawGuesses();

      if (guess === answer) {
        showContinue(content, "Correct! You found the flower word.", () => {
          stage = 2;
          renderStage();
        });
      } else if (guesses.length >= 6) {
        message.textContent = `The flower was ${answer}. Try a new word!`;
        const retry = document.createElement("button");
        retry.className = "action-button";
        retry.textContent = "Play Wordle again";
        retry.addEventListener("click", renderWordle);
        content.appendChild(retry);
        form.querySelector("button").disabled = true;
        input.disabled = true;
      } else {
        message.textContent =
          "Green means the letter is in the right spot. Gold means it belongs somewhere else.";
      }
    });
  }

  /* LEVEL 2: Krillion's randomly selected flower riddles. */
  function renderKrillion() {
    const content = renderStageHeader(
      "Krillion’s Flower Clues",
      "Krillion has a few flower riddles. Choose the flower that matches each clue."
    );

    const riddles = shuffled(FLOWER_RIDDLES).slice(0, 3);
    let questionIndex = 0;

    function drawQuestion() {
      const riddle = riddles[questionIndex];

      content.innerHTML = `
        <p><b>Clue ${questionIndex + 1} of ${riddles.length}</b></p>
        <div class="flower-riddle-card">
          <p>${riddle.question}</p>
        </div>
        <div class="flower-answer-list" id="flowerAnswers"></div>
        <p class="flower-game-message" id="riddleMessage" aria-live="polite"></p>
      `;

      const answerList = content.querySelector("#flowerAnswers");
      const message = content.querySelector("#riddleMessage");

      shuffled(riddle.choices).forEach(choice => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "flower-answer-button";
        button.textContent = choice;

        button.addEventListener("click", () => {
          [...answerList.children].forEach(item => item.disabled = true);

          if (choice === riddle.answer) {
            button.classList.add("answer-correct");
            message.textContent = "That’s right!";

            window.setTimeout(() => {
              questionIndex++;

              if (questionIndex >= riddles.length) {
                showContinue(content, "Krillion is impressed by your flower knowledge!", () => {
                  stage = 3;
                  renderStage();
                });
              } else {
                drawQuestion();
              }
            }, 650);
          } else {
            button.classList.add("answer-wrong");
            message.textContent = `Not quite. The answer was ${riddle.answer}.`;

            window.setTimeout(() => {
              questionIndex++;

              if (questionIndex >= riddles.length) {
                showContinue(content, "You finished Krillion’s clues!", () => {
                  stage = 3;
                  renderStage();
                });
              } else {
                drawQuestion();
              }
            }, 900);
          }
        });

        answerList.appendChild(button);
      });
    }

    drawQuestion();
  }

  /* LEVEL 3: Match all six pairs of flowers. */
  function renderMemory() {
    const content = renderStageHeader(
      "Flower Memory",
      "Flip the cards and find all six matching pairs."
    );

    const deck = shuffled([...MEMORY_FLOWERS, ...MEMORY_FLOWERS]);
    let firstCard = null;
    let locked = false;
    let matchedPairs = 0;

    content.innerHTML = `
      <p>Pairs found: <b id="pairCount">0</b> / ${MEMORY_FLOWERS.length}</p>
      <div class="flower-memory-grid" id="memoryGrid"></div>
      <p id="memoryMessage" class="flower-game-message" aria-live="polite"></p>
    `;

    const grid = content.querySelector("#memoryGrid");
    const pairCount = content.querySelector("#pairCount");
    const message = content.querySelector("#memoryMessage");

    deck.forEach((flower, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "flower-memory-card";
      card.textContent = "?";
      card.setAttribute("aria-label", `Hidden flower card ${index + 1}`);
      card.dataset.flower = flower;

      card.addEventListener("click", () => {
        if (locked || card.classList.contains("revealed") || card.classList.contains("matched")) {
          return;
        }

        card.textContent = flower;
        card.classList.add("revealed");
        card.setAttribute("aria-label", flower);

        if (!firstCard) {
          firstCard = card;
          return;
        }

        if (firstCard.dataset.flower === card.dataset.flower) {
          firstCard.classList.add("matched");
          card.classList.add("matched");
          firstCard.disabled = true;
          card.disabled = true;
          firstCard = null;
          matchedPairs++;
          pairCount.textContent = matchedPairs;

          if (matchedPairs === MEMORY_FLOWERS.length) {
            showContinue(content, "All the flower pairs are matched!", () => {
              stage = 4;
              renderStage();
            });
          }
        } else {
          locked = true;
          const previousCard = firstCard;
          firstCard = null;

          window.setTimeout(() => {
            previousCard.textContent = "?";
            card.textContent = "?";
            previousCard.classList.remove("revealed");
            card.classList.remove("revealed");
            previousCard.setAttribute("aria-label", "Hidden flower card");
            card.setAttribute("aria-label", "Hidden flower card");
            locked = false;
          }, 850);
        }
      });

      grid.appendChild(card);
    });
  }

  /* FINAL LEVEL: Find the bouquet. Three wrong flips restart everything. */
  function renderBouquetSearch() {
    const content = root.querySelector("#stageContent") ||
      renderStageHeader("Find the Bouquet", "Find the bouquet before you lose all three hearts.");

    const cardCount = 12;
    const bouquetPosition = Math.floor(Math.random() * cardCount);
    let hearts = 3;
    let finished = false;

    content.innerHTML = `
      <p>
        Flip the flower cards to find the bouquet.
        Every wrong card costs one heart.
      </p>
      <p class="bouquet-hearts" id="bouquetHearts" aria-label="3 hearts remaining">♥ ♥ ♥</p>
      <div class="bouquet-card-grid" id="bouquetGrid"></div>
      <p id="bouquetMessage" class="flower-game-message" aria-live="polite"></p>
    `;

    const grid = content.querySelector("#bouquetGrid");
    const heartsDisplay = content.querySelector("#bouquetHearts");
    const message = content.querySelector("#bouquetMessage");

    const cardFaces = shuffled([
      "🌷", "🌹", "🌼", "🌻", "🌸", "🪻",
      "🌷", "🌹", "🌼", "🌻", "🌸", "🪻"
    ]);

    for (let index = 0; index < cardCount; index++) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "bouquet-card";
      card.textContent = "✿";
      card.setAttribute("aria-label", `Flower card ${index + 1}`);

      card.addEventListener("click", () => {
        if (finished || card.disabled) return;

        if (index === bouquetPosition) {
          finished = true;
          card.textContent = "💐";
          card.classList.add("bouquet-found");
          card.disabled = true;

          [...grid.children].forEach(otherCard => {
            otherCard.disabled = true;
          });

          message.textContent = "You found the hidden bouquet!";
          showNote(content);
          return;
        }

        card.textContent = cardFaces[index];
        card.classList.add("wrong-flower");
        card.disabled = true;
        hearts--;

        heartsDisplay.textContent =
          `${"♥ ".repeat(hearts)}${"♡ ".repeat(3 - hearts)}`.trim();
        heartsDisplay.setAttribute("aria-label", `${hearts} hearts remaining`);

        if (hearts <= 0) {
          finished = true;
          [...grid.children].forEach(otherCard => {
            otherCard.disabled = true;
          });

          message.textContent =
            "The bouquet is still hidden. You’ve lost all three hearts, so the adventure starts over.";

          const restart = document.createElement("button");
          restart.type = "button";
          restart.className = "action-button";
          restart.textContent = "Restart from Level 1";
          restart.addEventListener("click", () => {
            stage = 1;
            renderStage();
          });
          content.appendChild(restart);
        }
      });

      grid.appendChild(card);
    }
  }

  function showNote(content) {
    const note = document.createElement("div");
    note.className = "note-card";
    note.innerHTML = `
      <p>You found the bouquet!</p>
      <p>te amo demasiado, y con esto nos distraemos un rato</p>
      <button class="action-button" id="saveFlowerMemory" type="button">
        Save this memory
      </button>
    `;
    content.appendChild(note);

    note.querySelector("#saveFlowerMemory").addEventListener("click", onComplete);
  }

  function showContinue(container, text, next) {
    container.innerHTML = `
      <div class="note-card">
        <p>${text}</p>
        <button class="action-button" id="continueFlowerAdventure" type="button">
          Continue
        </button>
      </div>
    `;

    container.querySelector("#continueFlowerAdventure").addEventListener("click", next);
  }

  function returnToCalendar() {
    window.dispatchEvent(new CustomEvent("return-to-calendar"));
  }

  renderIntro();
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffled(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

// Helper for Wordle tile coloring
function getTileStatuses(guess, target) {
  const result = Array(guess.length).fill("absent");
  const remaining = target.split("");

  // Green: correct letter in the correct position.
  [...guess].forEach((letter, index) => {
    if (letter === target[index]) {
      result[index] = "correct";
      remaining[index] = null;
    }
  });

  // Yellow/Gold: letter is in the answer, but in a different position.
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
