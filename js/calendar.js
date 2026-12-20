import { getMemories, saveMemory } from "./memories.js";
import { renderDecember20 } from "../days/dec-20.js";
import { renderDecember21 } from "../days/dec-21.js";
import { renderDecember22 } from "../days/dec-22.js";
import { renderDecember23 } from "../days/dec-23.js";
import { renderDecember24 } from "../days/dec-24.js";
import { renderDecember25 } from "../days/dec-25.js";
import { renderDecember26 } from "../days/dec-26.js";
import { renderDecember27 } from "../days/dec-27.js";
import { renderDecember28 } from "../days/dec-28.js";
import { renderDecember29 } from "../days/dec-29.js";
import { renderDecember30 } from "../days/dec-30.js";
import { renderDecember31 } from "../days/dec-31.js";
import { renderJanuary01 } from "../days/jan-01.js";
import { renderJanuary02 } from "../days/jan-02.js";
import { renderJanuary03 } from "../days/jan-03.js";
import { renderJanuary04 } from "../days/jan-04.js";
import { renderJanuary05 } from "../days/jan-05.js";


const START = new Date(2026, 11, 20);
const END = new Date(2027, 0, 23);

function dateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function dateLabel(date) {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric"
  });
}

export function renderCalendar(root) {
  const memories = getMemories();
  const completedDates = new Set(memories.map(memory => memory.date));
  const todayKey = dateKey(new Date());

  root.innerHTML = `
    <section class="panel">
      <h2>Our Little Love Calendar</h2>
      <p>December 20, 2026 – January 23, 2027</p>
      <p>Come back each day to find a new little surprise.</p>
      <div class="calendar-grid" id="calendarGrid"></div>
    </section>
  `;

  const grid = root.querySelector("#calendarGrid");

  for (let date = new Date(START); date <= END; date.setDate(date.getDate() + 1)) {
    const day = new Date(date);
    const key = dateKey(day);
    const isCompleted = completedDates.has(key);
    const isToday = key === todayKey;
    
    // TEMPORARILY UNLOCK ALL DAYS
    const isUnlocked = true;

    const button = document.createElement("button");
    button.type = "button";
    button.className = `calendar-day ${isCompleted ? "completed" : isUnlocked ? "unlocked" : "locked"}`;
    button.disabled = !isUnlocked;
    button.innerHTML = `
      <span class="day-date">${dateLabel(day)}</span>
      <span class="day-status" aria-label="${isCompleted ? "Completed" : isUnlocked ? "Available" : "Locked"}">
        ${isCompleted ? "♥" : isUnlocked ? "🔑" : "🔒"}
      </span>
    `;

    // LISTEN FOR CLICKS ON ALL DAYS
    button.addEventListener("click", () => openDay(root, key, day));

    grid.appendChild(button);
  }
}

function openDay(root, key, date) {
  if (key === "2026-12-20") {
    renderDecember20(root, () => {
      saveMemory({
        date: key,
        title: "December 20 — Flower Search",
        note: "te amo demasiado, y con esto nos distraemos un rato"
      });
      renderCalendar(root);
    });
    return;
  }

  if (key === "2026-12-21") {
    renderDecember21(root, () => {
      saveMemory({
        date: key,
        title: "December 21 — Bakery Rush",
        note: "hola preciosa, i guess you can say i'm all warmed up for you"
      });
      renderCalendar(root);
    });
    return;
  }

  if (key === "2026-12-22") {
  renderDecember22(root, () => {
    saveMemory({
      date: key,
      title: "December 22 — Pot Boiler",
      note: "Made a delicious meal for you."
    });
    renderCalendar(root);
  });
  return;
}

if (key === "2026-12-23") {
  renderDecember23(root, () => {
    saveMemory({
      date: key,
      title: "December 23 — Color Gradient Sort",
      note: "Created a perfect rainbow for you."
    });
    renderCalendar(root);
  });
  return;
}

if (key === "2026-12-24") {
  renderDecember24(root, () => {
    saveMemory({
      date: key,
      title: "December 24 — Boba Barista",
      note: "Brewed a special drink for you."
    });
    renderCalendar(root);
  });
  return;
}

if (key === "2026-12-25") {
  renderDecember25(root, () => {
    saveMemory({
      date: key,
      title: "December 25 — Holiday Gift Shop",
      note: "Baked some holiday sweets for you."
    });
    renderCalendar(root);
  });
  return;
}

if (key === "2026-12-26") {
  renderDecember26(root, ({ result }) => {
    const noteByResult = {
      win: "Beat the house (and the cat) at blackjack! (hey sexy)",
      loss: "The cat won today. I'll get him next time. (hey....sexy.... LOCK IN)",
      push: "A draw with the cat at blackjack. (hey sexy)"
    };

    saveMemory({
      date: key,
      title: "December 26 — Purrfect Blackjack",
      note: noteByResult[result] ?? noteByResult.push
    });

    renderCalendar(root);
  });
  return;
}

if (key === "2026-12-27") {
  renderDecember27(root, ({ result }) => {
    const note = result === "win"
      ? "You’re faster than a bunny on espresso! (Love you, speedy)"
      : "The hedgehogs got me. Next time, I’ll be faster. (Hey... sexy...)";

    saveMemory({
      date: key,
      title: "December 27 — Bunny Burrow: Whack-a-Mole",
      note
    });

    renderCalendar(root);
  });
  return;

  
}
if (key === "2026-12-28") {
  renderDecember28(root, ({ result }) => {
    const note = result === "win"
      ? "You’re sweeter than honey. (And I’m not just saying that because I want a snack.)"
      : "I crashed and burned. But I’ll fly back to you. (Hey... sexy...)";

    saveMemory({
      date: key,
      title: "December 28 — Honeycomb Hop: Flappy Bee",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2026-12-29") {
  renderDecember29(root, ({ result }) => {
    const note = result === "win"
      ? "A picnic with just you and me... I can't wait. Te amo hermosa."
      : "I got tangled up, but my love for you is straight and true. (I miss you)";

    saveMemory({
      date: key,
      title: "December 29 — Picnic Pals: Caterpillar Snake",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2026-12-30") {
  renderDecember30(root, ({ result }) => {
    const note = result === "win"
      ? "Your voice is the sweetest melody in my morning. Te amo hermosa."
      : "I missed the beat, but I never miss you. (I miss you so much)";

    saveMemory({
      date: key,
      title: "December 30 — Morning Chorus: Rhythm Tap",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2026-12-31") {
  renderDecember31(root, ({ result }) => {
    const note = result === "win"
      ? 'Happy New Year, my love. Here’s to our first year of "us". Te amo hermosa. 🎆'
      : "I tripped on the way to you. But I’m still coming. Happy New Year, sexy. 🎇";

    saveMemory({
      date: key,
      title: "December 31 — Midnight Garden: Minesweeper Sunrise",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-01") {
  renderJanuary01(root, ({ result }) => {
    const note = result === "win"
      ? "Happy New Year, my love. May our year be as sweet and fluffy as these pancakes. Te amo hermosa. 🥞"
      : "I started the year with a mess, but I promise to clean it up for you. Happy New Year, sexy. 🧇";

    saveMemory({
      date: key,
      title: "January 1 — Fresh Start: Pancake Stacker",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-02") {
  renderJanuary02(root, ({ result }) => {
    const note = result === "win"
      ? "You fit perfectly into my life, like the last piece of sushi in the box. Te amo hermosa. 🍣"
      : "I couldn't fit it all in, but my heart is always full of you. Happy New Year, sexy. 🍱";

    saveMemory({
      date: key,
      title: "January 2 — Bento Bliss: Grid Packer",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-03") {
  renderJanuary03(root, ({ result }) => {
    const note = result === "win"
      ? "You’re sweeter than all the treats in the sky. Te amo hermosa. 🧁"
      : "I dropped the ball (and the macarons). But I won’t drop you. Happy New Year, sexy. 🍞";

    saveMemory({
      date: key,
      title: "January 3 — Sweet Tooth: Catch the Treats",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-04") {
  renderJanuary04(root, ({ result }) => {
    const note = result === "win"
      ? "You’re the comfort in my cup. Te amo hermosa. 🍲"
      : "I spilled the broth, but I’m still here for you. Happy New Year, sexy. 🥣";

    saveMemory({
      date: key,
      title: "January 4 — Soup Kitchen: Floating Scramble",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-05") {
  renderJanuary05(root, ({ result }) => {
    const note = result === "win"
      ? "6 months of us. Every moment with you is my favorite picture. Te amo hermosa. ❤️"
      : "I couldn't finish the puzzle, but I’ve already got my heart in yours.";

    saveMemory({
      date: key,
      title: "January 5 — Our Memory: Jigsaw Puzzle",
      note
    });

    renderCalendar(root);
  });
  return;
}


  root.innerHTML = `
    <section class="panel">
      <button class="back-button" id="backToCalendar" type="button">← Calendar</button>
      <h2>${date.toLocaleDateString("en-US", { month: "long", day: "numeric" })}</h2>
      <p>This day’s game is coming soon.</p>
    </section>
  `;

  root.querySelector("#backToCalendar").addEventListener("click", () => {
    renderCalendar(root);
  });
}

