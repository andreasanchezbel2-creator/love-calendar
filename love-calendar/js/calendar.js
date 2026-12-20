import { getMemories, saveMemory } from "./memories.js";
import { renderDecember20 } from "../days/dec-20.js";
import { renderDecember21 } from "../days/dec-21.js";
import { renderDecember22 } from "../days/dec-22.js";
import { renderDecember23 } from "../days/dec-23.js";
import { renderDecember24 } from "../days/dec-24.js";
import { renderDecember25 } from "../days/dec-25.js";
import { renderDecember26 } from "../days/dec-26.js";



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

