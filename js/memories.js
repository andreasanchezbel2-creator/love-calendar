const MEMORY_KEY = "loveCalendarMemories";

export function getMemories() {
  try {
    const memories = JSON.parse(localStorage.getItem(MEMORY_KEY));
    return Array.isArray(memories) ? memories : [];
  } catch {
    return [];
  }
}

export function saveMemory(memory) {
  const memories = getMemories();
  const existingIndex = memories.findIndex(item => item.date === memory.date);

  if (existingIndex >= 0) {
    memories[existingIndex] = memory;
  } else {
    memories.push(memory);
  }

  localStorage.setItem(MEMORY_KEY, JSON.stringify(memories));
}

export function renderMemories(root) {
  const memories = getMemories();

  root.innerHTML = `
    <section class="panel">
      <h2>Our Memories</h2>
      ${
        memories.length
          ? memories.map(memory => `
              <article class="memory-entry">
                <h3>${escapeHtml(memory.title)}</h3>
                <p>${escapeHtml(memory.date)}</p>
                <p>${escapeHtml(memory.note)}</p>
              </article>
            `).join("")
          : "<p>Our memories from the games will show up here.</p>"
      }
    </section>
  `;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}
