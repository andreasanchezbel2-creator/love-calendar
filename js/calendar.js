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
import { renderJanuary06 } from "../days/jan-06.js";
import { renderJanuary07 } from "../days/jan-07.js";
import { renderJanuary08 } from "../days/jan-08.js";
import { renderJanuary09 } from "../days/jan-09.js";
import { renderJanuary10 } from "../days/jan-10.js";
import { renderJanuary11 } from "../days/jan-11.js";
import { renderJanuary12 } from "../days/jan-12.js";
import { renderJanuary13 } from "../days/jan-13.js";
import { renderJanuary14 } from "../days/jan-14.js";
import { renderJanuary15 } from "../days/jan-15.js";
import { renderJanuary16 } from "../days/jan-16.js";
import { renderJanuary17 } from "../days/jan-17.js";
import { renderJanuary18 } from "../days/jan-18.js";
import { renderJanuary19 } from "../days/jan-19.js";
import { renderJanuary20 } from "../days/jan-20.js";
import { renderJanuary21 } from "../days/jan-21.js";
import { renderJanuary22 } from "../days/jan-22.js";
import { renderJanuary23 } from "../days/jan-23.js";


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
    
    // Unlock each day on its date and keep it unlocked afterward.
    const isUnlocked = key <= todayKey;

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
      : "I couldn't fit it all in, but my heart is always full of you. Te amo preciosaaa, sexy. 🍱";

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
      : "I dropped the ball (and the macarons). But I won’t drop you. Como te quiero y te deseo. 🍞";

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
      : "I spilled the broth, but I’m still here for you. Lo que haria por tenerte cerquita. 🥣";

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
if (key === "2027-01-06") {
  renderJanuary06(root, ({ result }) => {
    const note = result === "win"
      ? "We’re making something sweet together, one step at a time. Te amo hermosa. 🎂"
      : "The grid got full, but my heart for you is infinite. Te quieroooo. 🧁";

    saveMemory({
      date: key,
      title: "January 6 — Sweet Merge: 2048 Bakery",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-07") {
  renderJanuary07(root, ({ result }) => {
    const note = result === "win"
      ? "You’re the warmth in my clouds. Te amo hermosa. ☁️"
      : "I spilled the broth, but I’m still here for you. hey, sexy. 🥣";

    saveMemory({
      date: key,
      title: "January 7 — Cloud Kitchen: Floating Scramble",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-08") {
  renderJanuary08(root, ({ result }) => {
    const note = result === "win"
      ? "I’m winning at life because I have you. Te amo hermosa. 🍓"
      : "The bot won this round, but I always win your heart. Ayoooo....hi sexy. 🫐";

    saveMemory({
      date: key,
      title: "January 8 — Berry Battle: Connect 4",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-09") {
  renderJanuary09(root, ({ result }) => {
    const note = result === "win"
      ? "Our love story is my favorite thing to write down. Te amo hermosa. 📝"
      : "I couldn't stick the landing, but I'm stuck on you. Happy New Year, sexy. ✨";

    saveMemory({
      date: key,
      title: "January 9 — Journal Joy: Sticker Match",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-10") {
  renderJanuary10(root, ({ result }) => {
    const note = result === "win"
      ? "You’re the spell I never want to break. Te amo hermosa. 🧪✨"
      : "My potion failed, but my love for you is permanent. Happy New Year, sexy. 🧙‍♀️";

    saveMemory({
      date: key,
      title: "January 10 — Wicked Brews: Potion Master",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-11") {
  renderJanuary11(root, ({ result }) => {
    if (result === "win") {
      saveMemory({
        date: key,
        title: "January 11 — Library Love: Shelf Organizer",
        note: "You’re the best chapter in my story. Te amo hermosa. 📚"
      });
    }

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-12") {
  renderJanuary12(root, ({ result }) => {
    if (result === "win") {
      saveMemory({
        date: key,
        title: "January 12 — Cozy Corner: Spot the Difference",
        note: "I love every little detail about you. Te amo hermosa. 🛏️"
      });
    }

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-13") {
  renderJanuary13(root, ({ result }) => {
    const note = result === "win"
      ? "You keep me grounded even when I feel like I'm floating. Te amo hermosa. 🎈"
      : "I let go, but I'm still holding onto you. Happy New Year, sexy. 🎋";

    saveMemory({
      date: key,
      title: "January 13 — Sky High: Balloon Cat Hangman",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-14") {
  renderJanuary14(root, ({ result }) => {
    const note = result === "win"
      ? "You’re the ace in my deck. Te amo hermosa. 🃏"
      : "I drew a bad hand, but I’m still playing for you. Happy New Year, sexy. 🎴";

    saveMemory({
      date: key,
      title: "January 14 — Royal Flush: Higher or Lower",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-15") {
  renderJanuary15(root, ({ result }) => {
    if (result === "win") {
      saveMemory({
        date: key,
        title: "January 15 — Starlight Match: Constellation Memory",
        note: "You’re my guiding star in the darkest night. Te amo hermosa. 🌟"
      });
    }

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-16") {
  renderJanuary16(root, ({ result }) => {
    if (result === "win") {
      saveMemory({
        date: key,
        title: "January 16 — Garden Bloom: Petal Spelling Bee",
        note: "You make my life bloom in ways I never imagined. Te amo hermosa. 🌸"
      });
    }

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-17") {
  renderJanuary17(root, ({ result }) => {
    const note = result === "win"
      ? "You’re the queen/king of my heart. Te amo hermosa. 👑"
      : "The castle walls are high, but my love for you breaks through them. Happy New Year, sexy. 🏰";

    saveMemory({
      date: key,
      title: "January 17 — Royal Court: TriPeaks Solitaire",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-18") {
  renderJanuary18(root, ({ result }) => {
    const note = result === "win"
      ? "We fit together perfectly, like the last piece of the puzzle. Te amo hermosa. 🧩"
      : "I couldn't fit it all in, but my heart is always full of you. Happy New Year, sexy. 🎁";

    saveMemory({
      date: key,
      title: "January 18 — Cozy Blocks: Block Blast",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-19") {
  renderJanuary19(root, ({ result }) => {
    const note = result === "win"
      ? "You’re the perfect shot in my life. Te amo hermosa. 🎱"
      : "I missed the pocket, but I never miss you. Happy New Year, sexy. 🎱";

    saveMemory({
      date: key,
      title: "January 19 — Pool Side: 8-Ball Aim",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-20") {
  renderJanuary20(root, ({ result }) => {
    const note = result === "win"
      ? "You’re the best companion on this wild ride. Te amo hermosa. 🦆"
      : "I got stuck in traffic, but I’m always coming back to you. Happy New Year, sexy. 🚗";

    saveMemory({
      date: key,
      title: "January 20 — Ducky Dash: Crossy Road",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-21") {
  renderJanuary21(root, ({ result }) => {
    const note = result === "win"
      ? "You’re the sweetest thing I’ve ever tasted. Te amo hermosa. 🍓"
      : "I burned the kitchen down, but I’d never burn our love. Happy New Year, sexy. 🍑";

    saveMemory({
      date: key,
      title: "January 21 — Pastry Slice: Fruit Ninja",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-22") {
  renderJanuary22(root, ({ result }) => {
    const note = result === "win"
      ? "You’re the best adventure I’ve ever been on. Te amo preciosaaa. 🐱"
      : "I tripped, but I’m still running towards you. Happy New Year, sexy . 🏃‍♂️";

    saveMemory({
      date: key,
      title: "January 22 — Cat Dash: 3-Lane Runner",
      note
    });

    renderCalendar(root);
  });
  return;
}
if (key === "2027-01-23") {
  renderJanuary23(root, ({ result }) => {
    if (result === "win") {
      saveMemory({
        date: key,
        title: "January 23 — Grand Finale: Cloud Hopper & Boba Pop",
        note: "The best prize of all is you. Thank you for 6 amazing months. Te amo. 🎁❤️"
      });
    }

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

