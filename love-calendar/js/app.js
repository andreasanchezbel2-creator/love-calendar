import { renderCalendar } from "./calendar.js";
import { renderMemories } from "./memories.js";

const app = document.getElementById("app");
const playTab = document.getElementById("playTab");
const memoryTab = document.getElementById("memoryTab");

function setActiveTab(activeButton) {
  playTab.classList.toggle("active", activeButton === playTab);
  memoryTab.classList.toggle("active", activeButton === memoryTab);
}

playTab.addEventListener("click", () => {
  setActiveTab(playTab);
  renderCalendar(app);
});

memoryTab.addEventListener("click", () => {
  setActiveTab(memoryTab);
  renderMemories(app);
});

renderCalendar(app);

// ADD THIS AT THE BOTTOM:
// This listens for games asking to return to the calendar
window.addEventListener("return-to-calendar", () => {
  setActiveTab(playTab);
  renderCalendar(app);
});
