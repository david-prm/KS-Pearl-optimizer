// Exact port of grid_strategy_gold_done.py
const P_GOLD = 0.085;
const P_BLUE = 0.240;
const P_GREY = 0.675;

const REWARD_GOLD = 13.40;
const REWARD_BLUE = 4.22;
const REWARD_GREY = 1.752;

const OPEN_COST = 60;
const PAID_REFRESH_COST = 90;
const FREE_REFRESH_LIMIT = 3;
const GRID_SIZE = 9;

const FACTORIAL = [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880];

function gridCompositions() {
  const list = [];
  for (let g = 0; g <= GRID_SIZE; g++) {
    for (let b = 0; b <= GRID_SIZE - g; b++) {
      list.push([g, b, GRID_SIZE - g - b]);
    }
  }
  return list;
}

function compositionProbability(g, b, grey) {
  const coefficient = FACTORIAL[GRID_SIZE] / (FACTORIAL[g] * FACTORIAL[b] * FACTORIAL[grey]);
  return coefficient * Math.pow(P_GOLD, g) * Math.pow(P_BLUE, b) * Math.pow(P_GREY, grey);
}

function rewardsByNumber(g, b, grey) {
  const rewards = [0.0];
  for (let i = 0; i < g; i++) rewards.push(rewards[rewards.length - 1] + REWARD_GOLD);
  for (let i = 0; i < b; i++) rewards.push(rewards[rewards.length - 1] + REWARD_BLUE);
  for (let i = 0; i < grey; i++) rewards.push(rewards[rewards.length - 1] + REWARD_GREY);
  return rewards;
}

const COMPOSITIONS = gridCompositions();
const PROBABILITIES = COMPOSITIONS.map(([g, b, grey]) => compositionProbability(g, b, grey));
const REWARDS = COMPOSITIONS.map(([g, b, grey]) => rewardsByNumber(g, b, grey));

let cachedUnits = -1;
let cachedValues = null;
let cachedPolicy = null;

function computeDynamicProgramming(maxKeys) {
  const units = Math.floor(maxKeys / 30);
  if (units <= cachedUnits && cachedValues && cachedPolicy) {
    return { values: cachedValues, policy: cachedPolicy };
  }

  const values = Array.from({ length: FREE_REFRESH_LIMIT + 1 }, () => new Float64Array(units + 1));
  const policy = Array.from({ length: FREE_REFRESH_LIMIT + 1 }, () =>
    Array.from({ length: units + 1 }, () => new Map())
  );

  for (let freeRefreshes = 0; freeRefreshes <= FREE_REFRESH_LIMIT; freeRefreshes++) {
    for (let t = 0; t <= units; t++) {
      let expectedValue = 0.0;

      for (let idx = 0; idx < COMPOSITIONS.length; idx++) {
        const comp = COMPOSITIONS[idx];
        const compKey = `${comp[0]},${comp[1]},${comp[2]}`;
        const compRewards = REWARDS[idx];

        let bestValue = 0.0;
        let bestM = 0;
        let bestContinue = false;

        for (let m = 0; m < 10; m++) {
          const openingUnits = 2 * m;
          if (openingUnits > t) break;

          const immediateReward = compRewards[m];

          if (immediateReward > bestValue + 1e-12) {
            bestValue = immediateReward;
            bestM = m;
            bestContinue = false;
          }

          if (m === 9) {
            if (t >= 18) {
              const candidate = immediateReward + values[freeRefreshes][t - 18];
              if (candidate > bestValue + 1e-12) {
                bestValue = candidate;
                bestM = m;
                bestContinue = true;
              }
            }
          } else if (freeRefreshes > 0) {
            const candidate = immediateReward + values[freeRefreshes - 1][t - openingUnits];
            if (candidate > bestValue + 1e-12) {
              bestValue = candidate;
              bestM = m;
              bestContinue = true;
            }
          } else if (t >= openingUnits + 3) {
            const candidate = immediateReward + values[0][t - openingUnits - 3];
            if (candidate > bestValue + 1e-12) {
              bestValue = candidate;
              bestM = m;
              bestContinue = true;
            }
          }
        }

        expectedValue += PROBABILITIES[idx] * bestValue;
        policy[freeRefreshes][t].set(compKey, [bestM, bestContinue]);
      }

      values[freeRefreshes][t] = expectedValue;
    }
  }

  cachedUnits = units;
  cachedValues = values;
  cachedPolicy = policy;
  return { values, policy };
}

// --- UI State & Elements ---
let selectedFreeRefreshes = 0;
let lastDecision = null;

const keysInput = document.getElementById("keys-input");
const refreshBtns = document.querySelectorAll(".refresh-btn");
const goldInput = document.getElementById("gold-input");
const blueInput = document.getElementById("blue-input");
const greyInput = document.getElementById("grey-input");
const chestGridEl = document.getElementById("chest-grid");
const totalBarEl = document.getElementById("total-bar");
const resetGridBtn = document.getElementById("reset-grid-btn");
const calculateBtn = document.getElementById("calculate-btn");
const doneBtn = document.getElementById("done-btn");
const resultCardEl = document.getElementById("result-card");
const resultOutputEl = document.getElementById("result-output");

function getCounts() {
  const g = Math.max(0, Math.min(9, parseInt(goldInput.value, 10) || 0));
  const b = Math.max(0, Math.min(9, parseInt(blueInput.value, 10) || 0));
  const y = Math.max(0, Math.min(9, parseInt(greyInput.value, 10) || 0));
  return { g, b, y };
}

function setCounts(g, b, y) {
  goldInput.value = g;
  blueInput.value = b;
  greyInput.value = y;
  syncVisualGrid();
  invalidateDecision();
}

function invalidateDecision() {
  lastDecision = null;
  doneBtn.disabled = true;
}

function syncVisualGrid() {
  const { g, b, y } = getCounts();
  const total = g + b + y;

  totalBarEl.innerHTML = `Total: <strong>${total}</strong> / 9 chests`;
  totalBarEl.classList.toggle("invalid", total !== 9);

  // Build 9 visual cells strictly matching Gold, Blue, Grey counts
  const cells = [];
  for (let i = 0; i < g && cells.length < 9; i++) cells.push("gold");
  for (let i = 0; i < b && cells.length < 9; i++) cells.push("blue");
  for (let i = 0; i < y && cells.length < 9; i++) cells.push("grey");
  while (cells.length < 9) cells.push("empty");

  chestGridEl.innerHTML = "";
  cells.forEach((state, idx) => {
    const cell = document.createElement("div");
    cell.className = `chest-cell ${state}`;
    const label = state === "gold" ? "Gold" : state === "blue" ? "Blue" : state === "grey" ? "Grey" : "—";
    cell.innerHTML = `<span class="chest-index">#${idx + 1}</span><span>${label}</span>`;

    cell.addEventListener("click", () => {
      let { g: cg, b: cb, y: cy } = getCounts();
      if (state === "empty") {
        cy = Math.min(9, cy + 1);
      } else if (state === "grey") {
        cy = Math.max(0, cy - 1);
        cb = Math.min(9, cb + 1);
      } else if (state === "blue") {
        cb = Math.max(0, cb - 1);
        cg = Math.min(9, cg + 1);
      } else if (state === "gold") {
        cg = Math.max(0, cg - 1);
        cy = Math.min(9, cy + 1);
      }
      setCounts(cg, cb, cy);
    });

    chestGridEl.appendChild(cell);
  });
}

function showResult(message) {
  resultCardEl.classList.remove("hidden");
  resultOutputEl.textContent = message;
}

refreshBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    refreshBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    selectedFreeRefreshes = parseInt(btn.dataset.val, 10);
    invalidateDecision();
  });
});

document.querySelectorAll(".step-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const color = btn.dataset.color;
    const delta = parseInt(btn.dataset.delta, 10);
    let { g, b, y } = getCounts();
    if (color === "gold") g = Math.max(0, Math.min(9, g + delta));
    if (color === "blue") b = Math.max(0, Math.min(9, b + delta));
    if (color === "grey") y = Math.max(0, Math.min(9, y + delta));
    setCounts(g, b, y);
  });
});

[goldInput, blueInput, greyInput].forEach(inp => {
  inp.addEventListener("input", () => {
    syncVisualGrid();
    invalidateDecision();
  });
});

keysInput.addEventListener("input", invalidateDecision);

resetGridBtn.addEventListener("click", () => {
  setCounts(0, 0, 0);
});

calculateBtn.addEventListener("click", () => {
  invalidateDecision();

  const keys = parseInt(keysInput.value, 10);
  const freeRefreshes = selectedFreeRefreshes;
  const gold = parseInt(goldInput.value, 10);
  const blue = parseInt(blueInput.value, 10);
  const grey = parseInt(greyInput.value, 10);

  if ([keys, freeRefreshes, gold, blue, grey].some(v => Number.isNaN(v))) {
    alert("Invalid input: Please enter whole numbers only.");
    return;
  }
  if (keys < 0) {
    alert("Invalid input: The number of keys cannot be negative.");
    return;
  }
  if (freeRefreshes < 0 || freeRefreshes > 3) {
    alert("Invalid input: Free refreshes must be 0, 1, 2 or 3.");
    return;
  }
  if (Math.min(gold, blue, grey) < 0 || Math.max(gold, blue, grey) > 9) {
    alert("Invalid input: Each colour count must be between 0 and 9.");
    return;
  }
  if (gold + blue + grey !== 9) {
    alert("Invalid grid: Gold + Blue + Grey must add up to exactly 9.");
    return;
  }

  const effectiveKeys = Math.floor(keys / 30) * 30;
  const units = Math.floor(effectiveKeys / 30);
  const compKey = `${gold},${blue},${grey}`;

  const { values, policy } = computeDynamicProgramming(effectiveKeys);
  const [numberToOpen, continueAfter] = policy[freeRefreshes][units].get(compKey);

  const openGold = Math.min(numberToOpen, gold);
  const left = numberToOpen - openGold;
  const openBlue = Math.min(left, blue);
  const openGrey = left - openBlue;

  let keysSpent = numberToOpen * OPEN_COST;
  let freeRefreshesSpent = 0;

  const lines = [
    "OPTIMAL STRATEGY FOR THIS GRID",
    "",
    `Budget entered: ${keys.toLocaleString("en-US")} keys`,
    `Budget relevant to decisions: ${effectiveKeys.toLocaleString("en-US")} keys`,
    `Free refreshes available: ${freeRefreshes}`,
    `Grid: ${gold} Gold, ${blue} Blue, ${grey} Grey`,
    "",
    `OPEN ${numberToOpen} CHEST(S):`,
    `  Gold: ${openGold}`,
    `  Blue: ${openBlue}`,
    `  Grey: ${openGrey}`,
  ];

  if (continueAfter) {
    lines.push("", "THEN: continue to the next grid.");
    if (numberToOpen === 9) {
      lines.push("The next grid is free because all 9 chests were opened.");
      lines.push("No free-refresh token is consumed.");
    } else if (freeRefreshes > 0) {
      freeRefreshesSpent = 1;
      lines.push("Use 1 free refresh (your remaining free refreshes decrease by 1).");
    } else {
      keysSpent += PAID_REFRESH_COST;
      lines.push("Pay 90 keys to refresh the grid.");
    }
  } else {
    lines.push(
      "",
      "THEN: STOP.",
      "The optimal policy does not continue to another grid with this budget."
    );
  }

  const expectedTotal = values[freeRefreshes][units];
  lines.push(
    "",
    `Maximum expected pearls from the start of this decision state: ${expectedTotal.toFixed(3)}`,
    "",
    "Note: open the selected chests in any order within the same colour."
  );

  showResult(lines.join("\n"));

  if (continueAfter) {
    lastDecision = { keysSpent, freeRefreshesSpent };
    doneBtn.disabled = false;
  }
});

doneBtn.addEventListener("click", () => {
  if (!lastDecision) return;

  const currentKeys = parseInt(keysInput.value, 10) || 0;
  const newKeys = Math.max(0, currentKeys - lastDecision.keysSpent);
  const newFree = Math.max(0, selectedFreeRefreshes - lastDecision.freeRefreshesSpent);

  keysInput.value = newKeys;
  selectedFreeRefreshes = newFree;
  refreshBtns.forEach(btn => {
    btn.classList.toggle("active", parseInt(btn.dataset.val, 10) === selectedFreeRefreshes);
  });

  setCounts(0, 0, 0);

  showResult(
    `Action applied. Keys updated to ${newKeys}, free refreshes updated to ${newFree}.\n` +
    `Enter the new grid composition and click 'Calculate optimal strategy'.`
  );
});

syncVisualGrid();
