/* ============================================================
   Gematria Calculator — calculation engine + UI
   All ciphers operate on the 26-letter Latin alphabet (A–Z).
   Non-letter characters are ignored in totals.
   ============================================================ */

// Position of a letter A=1 .. Z=26, or 0 for non-letters.
function pos(ch) {
  const code = ch.toUpperCase().charCodeAt(0);
  return code >= 65 && code <= 90 ? code - 64 : 0;
}

// Reduce a number to a single digit by summing digits repeatedly (1..9).
function digitalRoot(n) {
  while (n > 9) {
    n = String(n).split("").reduce((s, d) => s + Number(d), 0);
  }
  return n;
}

/* Each cipher maps a single letter (already validated A–Z, position p 1..26)
   to its numeric value. */
const CIPHERS = [
  {
    id: "ordinal",
    name: "English Ordinal",
    desc: "A=1 … Z=26",
    color: "#8b7bff",
    value: (p) => p,
  },
  {
    id: "reduction",
    name: "Full Reduction",
    desc: "Pythagorean, 1–9",
    color: "#46d6c8",
    value: (p) => ((p - 1) % 9) + 1,
  },
  {
    id: "reverse",
    name: "Reverse Ordinal",
    desc: "A=26 … Z=1",
    color: "#ff7bc2",
    value: (p) => 27 - p,
  },
  {
    id: "reverseReduction",
    name: "Reverse Reduction",
    desc: "Reverse, 1–9",
    color: "#ffb454",
    value: (p) => ((27 - p - 1) % 9) + 1,
  },
  {
    id: "jewish",
    name: "Jewish / Latin",
    desc: "1–9, then 10s, 100s",
    color: "#5fa8ff",
    // Classic Latin/"Jewish" gematria: 1-9, 10-90, 100-800 style mapping.
    value: (p) => {
      const map = [
        1, 2, 3, 4, 5, 6, 7, 8, 9,        // A–I
        10, 20, 30, 40, 50, 60, 70, 80,   // J–Q
        90, 100, 200, 300, 400, 500,      // R–W
        600, 700, 800,                    // X–Z
      ];
      return map[p - 1];
    },
  },
  {
    id: "sumerian",
    name: "English Sumerian",
    desc: "Ordinal × 6",
    color: "#c08bff",
    value: (p) => p * 6,
  },
];

// ---- Calculation ----------------------------------------------------------

function calcTotals(text) {
  const totals = {};
  for (const c of CIPHERS) totals[c.id] = 0;
  for (const ch of text) {
    const p = pos(ch);
    if (!p) continue;
    for (const c of CIPHERS) totals[c.id] += c.value(p);
  }
  return totals;
}

function letterRows(text, cipherId) {
  const cipher = CIPHERS.find((c) => c.id === cipherId);
  const rows = [];
  for (const ch of text) {
    if (ch === " ") {
      rows.push({ space: true });
      continue;
    }
    const p = pos(ch);
    if (!p) continue; // skip punctuation/numbers
    rows.push({ char: ch, val: cipher.value(p) });
  }
  return rows;
}

// ---- UI -------------------------------------------------------------------

const input = document.getElementById("phrase");
const grid = document.getElementById("cipherGrid");
const breakdown = document.getElementById("breakdown");
const switchEl = document.getElementById("cipherSwitch");
const examplesEl = document.getElementById("examples");

let activeCipher = "ordinal";
const prevValues = {};

// Build cipher cards
function buildCards() {
  grid.innerHTML = "";
  for (const c of CIPHERS) {
    const card = document.createElement("div");
    card.className = "cipher-card";
    card.style.setProperty("--c1", c.color);
    card.innerHTML = `
      <div class="cipher-name"><span class="cipher-dot"></span>${c.name}</div>
      <div class="cipher-value" id="val-${c.id}">0</div>
      <div class="cipher-meta">${c.desc}</div>
    `;
    grid.appendChild(card);
    prevValues[c.id] = 0;
  }
}

// Build the breakdown cipher switch
function buildSwitch() {
  switchEl.innerHTML = "";
  for (const c of CIPHERS) {
    const btn = document.createElement("button");
    btn.className = "switch-btn";
    btn.textContent = c.name;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", c.id === activeCipher ? "true" : "false");
    btn.addEventListener("click", () => {
      activeCipher = c.id;
      [...switchEl.children].forEach((b) =>
        b.setAttribute("aria-selected", "false")
      );
      btn.setAttribute("aria-selected", "true");
      renderBreakdown(input.value);
    });
    switchEl.appendChild(btn);
  }
}

// Examples
const EXAMPLES = ["Gematria", "Hello World", "Wisdom", "Light", "Truth"];
function buildExamples() {
  for (const ex of EXAMPLES) {
    const chip = document.createElement("button");
    chip.className = "chip";
    chip.textContent = ex;
    chip.addEventListener("click", () => {
      input.value = ex;
      update();
      input.focus();
    });
    examplesEl.appendChild(chip);
  }
}

function renderTotals(text) {
  const totals = calcTotals(text);
  for (const c of CIPHERS) {
    const el = document.getElementById(`val-${c.id}`);
    const v = totals[c.id];
    el.textContent = v;
    if (v !== prevValues[c.id]) {
      el.classList.remove("value-pop");
      void el.offsetWidth; // restart animation
      el.classList.add("value-pop");
      prevValues[c.id] = v;
    }
  }
}

function renderBreakdown(text) {
  const rows = letterRows(text, activeCipher);
  if (rows.length === 0) {
    breakdown.innerHTML =
      '<p class="empty-hint">Start typing above to see how each letter contributes.</p>';
    return;
  }

  let html = "";
  let total = 0;
  let i = 0;
  for (const r of rows) {
    if (r.space) {
      html += '<div class="letter-tile is-space"></div>';
      continue;
    }
    total += r.val;
    html += `
      <div class="letter-tile" style="animation-delay:${Math.min(i * 18, 360)}ms">
        <span class="letter-char">${r.char}</span>
        <span class="letter-val">${r.val}</span>
      </div>`;
    i++;
  }

  const cipher = CIPHERS.find((c) => c.id === activeCipher);
  html += `
    <div class="running-total">
      <span class="label">${cipher.name} total</span>
      <span class="total">${total}</span>
      <span class="label">· reduces to ${digitalRoot(total) || 0}</span>
    </div>`;

  breakdown.innerHTML = html;
}

function update() {
  const text = input.value;
  renderTotals(text);
  renderBreakdown(text);
}

// Init
buildCards();
buildSwitch();
buildExamples();
input.addEventListener("input", update);
update();
