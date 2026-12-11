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

const TRANSLATIONS = {
  en: {
    title: "CHEST GRID OPTIMIZER",
    subtitle: "Exact finite-budget dynamic program",
    resources: "Resources",
    remainingKeys: "Remaining keys",
    freeRefreshesLabel: "Free refreshes (0–3)",
    gridTitle: "Current grid composition (9 chests total)",
    resetGrid: "Reset (0/0/0)",
    gridHint: "Tap a chest to cycle Grey → Blue → Gold, or use the counters below.",
    goldChests: "Gold chests",
    blueChests: "Blue chests",
    greyChests: "Grey chests",
    calculateBtn: "Calculate optimal strategy",
    doneBtn: "Done",
    footer: "Model: Gold 13.40 (8.5%) | Blue 4.22 (24.0%) | Grey 1.75 (67.5%) expected pearls.",
    totalLabel: (total) => `Total: <strong>${total}</strong> / 9 chests`,
    gold: "Gold",
    blue: "Blue",
    grey: "Grey",
    empty: "—",
    errWholeNumbers: "Invalid input: Please enter whole numbers only.",
    errNegativeKeys: "Invalid input: The number of keys cannot be negative.",
    errFreeRefreshes: "Invalid input: Free refreshes must be 0, 1, 2 or 3.",
    errColorRange: "Invalid input: Each colour count must be between 0 and 9.",
    errGridSum: "Invalid grid: Gold + Blue + Grey must add up to exactly 9.",
    header: "OPTIMAL STRATEGY FOR THIS GRID",
    budgetEntered: (keys) => `Budget entered: ${keys.toLocaleString("en-US")} keys`,
    budgetRelevant: (effectiveKeys) => `Budget relevant to decisions: ${effectiveKeys.toLocaleString("en-US")} keys`,
    freeRefreshesAvail: (freeRefreshes) => `Free refreshes available: ${freeRefreshes}`,
    gridSummary: (gold, blue, grey) => `Grid: ${gold} Gold, ${blue} Blue, ${grey} Grey`,
    openCount: (n) => `OPEN ${n} CHEST(S):`,
    openGold: (n) => `  Gold: ${n}`,
    openBlue: (n) => `  Blue: ${n}`,
    openGrey: (n) => `  Grey: ${n}`,
    thenContinue: "THEN: continue to the next grid.",
    freeAllNine: "The next grid is free because all 9 chests were opened.",
    noFreeTokenUsed: "No free-refresh token is consumed.",
    useFreeRefresh: "Use 1 free refresh (your remaining free refreshes decrease by 1).",
    payRefresh: "Pay 90 keys to refresh the grid.",
    thenStop: "THEN: STOP.",
    stopReason: "The optimal policy does not continue to another grid with this budget.",
    expectedPearls: (val) => `Maximum expected pearls from the start of this decision state: ${val.toFixed(3)}`,
    orderNote: "Note: open the selected chests in any order within the same colour.",
    doneApplied: (newKeys, newFree) =>
      `Action applied. Keys updated to ${newKeys}, free refreshes updated to ${newFree}.\n` +
      `Enter the new grid composition and click 'Calculate optimal strategy'.`,
  },
  ko: {
    title: "상자 그리드 옵티마이저",
    subtitle: "유한 예산 기반 정밀 동적 계획법",
    resources: "자원",
    remainingKeys: "남은 열쇠",
    freeRefreshesLabel: "무료 새로고침 (0–3)",
    gridTitle: "현재 그리드 구성 (총 9개 상자)",
    resetGrid: "초기화 (0/0/0)",
    gridHint: "상자를 눌러 그레이 → 블루 → 골드 순으로 변경하거나 아래 카운터를 사용하세요.",
    goldChests: "골드 상자",
    blueChests: "블루 상자",
    greyChests: "그레이 상자",
    calculateBtn: "최적 전략 계산",
    doneBtn: "완료",
    footer: "모델: 골드 13.40 (8.5%) | 블루 4.22 (24.0%) | 그레이 1.75 (67.5%) 기대 진주.",
    totalLabel: (total) => `합계: <strong>${total}</strong> / 9 상자`,
    gold: "골드",
    blue: "블루",
    grey: "그레이",
    empty: "—",
    errWholeNumbers: "잘못된 입력: 정수만 입력하세요.",
    errNegativeKeys: "잘못된 입력: 열쇠 개수는 음수가 될 수 없습니다.",
    errFreeRefreshes: "잘못된 입력: 무료 새로고침 횟수는 0, 1, 2, 3 중 하나여야 합니다.",
    errColorRange: "잘못된 입력: 각 색상의 개수는 0에서 9 사이여야 합니다.",
    errGridSum: "잘못된 그리드: 골드 + 블루 + 그레이의 합이 정확히 9여야 합니다.",
    header: "현재 그리드 최적 전략",
    budgetEntered: (keys) => `입력한 열쇠: ${keys.toLocaleString("ko-KR")}개`,
    budgetRelevant: (effectiveKeys) => `판단에 반영되는 열쇠: ${effectiveKeys.toLocaleString("ko-KR")}개`,
    freeRefreshesAvail: (freeRefreshes) => `남은 무료 새로고침: ${freeRefreshes}회`,
    gridSummary: (gold, blue, grey) => `그리드: 골드 ${gold}, 블루 ${blue}, 그레이 ${grey}`,
    openCount: (n) => `상자 ${n}개 열기:`,
    openGold: (n) => `  골드: ${n}`,
    openBlue: (n) => `  블루: ${n}`,
    openGrey: (n) => `  그레이: ${n}`,
    thenContinue: "이후: 다음 그리드로 진행합니다.",
    freeAllNine: "상자 9개를 모두 열었으므로 다음 그리드는 무료입니다.",
    noFreeTokenUsed: "무료 새로고침 횟수는 차감되지 않습니다.",
    useFreeRefresh: "무료 새로고침 1회를 사용합니다 (남은 무료 새로고침 1 감소).",
    payRefresh: "그리드를 새로고침하기 위해 열쇠 90개를 지불합니다.",
    thenStop: "이후: 중단(STOP).",
    stopReason: "현재 예산으로는 다음 그리드로 진행하는 것이 최적 전략이 아닙니다.",
    expectedPearls: (val) => `현재 판단 시작 시점 기준 최대 기대 진주: ${val.toFixed(3)}`,
    orderNote: "참고: 같은 색상 내에서는 선택한 상자를 어떤 순서로 열어도 무방합니다.",
    doneApplied: (newKeys, newFree) =>
      `행동이 적용되었습니다. 남은 열쇠: ${newKeys}개, 남은 무료 새로고침: ${newFree}회.\n` +
      `새 그리드 구성을 입력하고 '최적 전략 계산'을 누르세요.`,
  },
};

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
let currentLang = "en";
let selectedFreeRefreshes = 0;
let lastDecision = null;
let lastResultData = null;

function t() {
  return TRANSLATIONS[currentLang] || TRANSLATIONS.en;
}

const langBtns = document.querySelectorAll(".lang-btn");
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

function formatStrategyMessage(data, loc) {
  const {
    keys,
    effectiveKeys,
    freeRefreshes,
    gold,
    blue,
    grey,
    numberToOpen,
    openGold,
    openBlue,
    openGrey,
    continueAfter,
    expectedTotal,
  } = data;

  const lines = [
    loc.header,
    "",
    loc.budgetEntered(keys),
    loc.budgetRelevant(effectiveKeys),
    loc.freeRefreshesAvail(freeRefreshes),
    loc.gridSummary(gold, blue, grey),
    "",
    loc.openCount(numberToOpen),
    loc.openGold(openGold),
    loc.openBlue(openBlue),
    loc.openGrey(openGrey),
  ];

  if (continueAfter) {
    lines.push("", loc.thenContinue);
    if (numberToOpen === 9) {
      lines.push(loc.freeAllNine);
      lines.push(loc.noFreeTokenUsed);
    } else if (freeRefreshes > 0) {
      lines.push(loc.useFreeRefresh);
    } else {
      lines.push(loc.payRefresh);
    }
  } else {
    lines.push("", loc.thenStop, loc.stopReason);
  }

  lines.push("", loc.expectedPearls(expectedTotal), "", loc.orderNote);
  return lines.join("\n");
}

function refreshResultDisplay() {
  if (!lastResultData || resultCardEl.classList.contains("hidden")) return;
  const loc = t();

  if (lastResultData.type === "strategy") {
    resultOutputEl.textContent = formatStrategyMessage(lastResultData, loc);
  } else if (lastResultData.type === "done") {
    resultOutputEl.textContent = loc.doneApplied(lastResultData.newKeys, lastResultData.newFree);
  }
}

function applyStaticTranslations() {
  const loc = t();
  document.documentElement.lang = currentLang;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (typeof loc[key] === "string") {
      el.textContent = loc[key];
    }
  });
}

function setLanguage(lang) {
  if (!TRANSLATIONS[lang]) return;
  currentLang = lang;
  langBtns.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.lang === currentLang);
  });
  applyStaticTranslations();
  syncVisualGrid();
  refreshResultDisplay();
}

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
  const loc = t();
  const { g, b, y } = getCounts();
  const total = g + b + y;

  totalBarEl.innerHTML = loc.totalLabel(total);
  totalBarEl.classList.toggle("invalid", total !== 9);

  const cells = [];
  for (let i = 0; i < g && cells.length < 9; i++) cells.push("gold");
  for (let i = 0; i < b && cells.length < 9; i++) cells.push("blue");
  for (let i = 0; i < y && cells.length < 9; i++) cells.push("grey");
  while (cells.length < 9) cells.push("empty");

  chestGridEl.innerHTML = "";
  cells.forEach((state, idx) => {
    const cell = document.createElement("div");
    cell.className = `chest-cell ${state}`;
    const label =
      state === "gold" ? loc.gold :
      state === "blue" ? loc.blue :
      state === "grey" ? loc.grey :
      loc.empty;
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

langBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    setLanguage(btn.dataset.lang);
  });
});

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
  const loc = t();

  const keys = parseInt(keysInput.value, 10);
  const freeRefreshes = selectedFreeRefreshes;
  const gold = parseInt(goldInput.value, 10);
  const blue = parseInt(blueInput.value, 10);
  const grey = parseInt(greyInput.value, 10);

  if ([keys, freeRefreshes, gold, blue, grey].some(v => Number.isNaN(v))) {
    alert(loc.errWholeNumbers);
    return;
  }
  if (keys < 0) {
    alert(loc.errNegativeKeys);
    return;
  }
  if (freeRefreshes < 0 || freeRefreshes > 3) {
    alert(loc.errFreeRefreshes);
    return;
  }
  if (Math.min(gold, blue, grey) < 0 || Math.max(gold, blue, grey) > 9) {
    alert(loc.errColorRange);
    return;
  }
  if (gold + blue + grey !== 9) {
    alert(loc.errGridSum);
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

  if (continueAfter) {
    if (numberToOpen === 9) {
      // Free next grid
    } else if (freeRefreshes > 0) {
      freeRefreshesSpent = 1;
    } else {
      keysSpent += PAID_REFRESH_COST;
    }
  }

  const expectedTotal = values[freeRefreshes][units];
  lastResultData = {
    type: "strategy",
    keys,
    effectiveKeys,
    freeRefreshes,
    gold,
    blue,
    grey,
    numberToOpen,
    openGold,
    openBlue,
    openGrey,
    continueAfter,
    expectedTotal,
  };

  showResult(formatStrategyMessage(lastResultData, loc));

  if (continueAfter) {
    lastDecision = { keysSpent, freeRefreshesSpent };
    doneBtn.disabled = false;
  }
});

doneBtn.addEventListener("click", () => {
  if (!lastDecision) return;
  const loc = t();

  const currentKeys = parseInt(keysInput.value, 10) || 0;
  const newKeys = Math.max(0, currentKeys - lastDecision.keysSpent);
  const newFree = Math.max(0, selectedFreeRefreshes - lastDecision.freeRefreshesSpent);

  keysInput.value = newKeys;
  selectedFreeRefreshes = newFree;
  refreshBtns.forEach(btn => {
    btn.classList.toggle("active", parseInt(btn.dataset.val, 10) === selectedFreeRefreshes);
  });

  setCounts(0, 0, 0);
  lastResultData = {
    type: "done",
    newKeys,
    newFree,
  };
  showResult(loc.doneApplied(newKeys, newFree));
});

setLanguage(currentLang);
