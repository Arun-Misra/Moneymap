/*************************************************
 * MONEYMAP - PERSONAL FINANCE TRACKER
 * Vanilla JavaScript | No Frameworks
 *************************************************/

/* =====================
   DOM REFERENCES
===================== */
const form = document.getElementById("transaction-form");
const typeInput = document.getElementById("transaction-type");
const amountInput = document.getElementById("transaction-amount");
const categoryInput = document.getElementById("transaction-category");
const descriptionInput = document.getElementById("transaction-description");
const dateInput = document.getElementById("transaction-date");


const balanceEl = document.getElementById("total-balance");

const monthIncomeEl = document.getElementById("month-income");
const monthExpenseEl = document.getElementById("month-expense");
const monthBalanceEl = document.getElementById("month-balance");
const monthGoalsEl = document.getElementById("month-goals");

const transactionsList = document.getElementById("transactions-list");

const chartCanvas = document.getElementById("expense-chart");
const chartCtx = chartCanvas.getContext("2d");
const goalNameInput = document.getElementById("goal-name");
const goalInput = document.getElementById("goal-amount");
const goalPercentageInput = document.getElementById("goal-percentage");
const setGoalBtn = document.getElementById("set-goal-btn");
const goalStatus = document.getElementById("goal-status");
const goalProgressBar = document.getElementById("goal-progress-bar");
const goalMessage = document.getElementById("goal-message");

const transactionGoalsSelect = document.getElementById("transaction-goals");

const typeSelect = document.getElementById("transaction-type");
const categorySelect = document.getElementById("transaction-category");
const legendContainer = document.getElementById("chart-legend");
const categoryFilter = document.getElementById("category-filter");
const sidebar = document.getElementById("transactions-sidebar");
const openSidebarBtn = document.getElementById("open-sidebar");
const closeSidebarBtn = document.getElementById("close-sidebar");
const recentTransactionsList = document.getElementById(
  "recent-transactions-list",
);
const showAllBtn = document.getElementById("show-all-transactions");
const dateFilter = document.getElementById("filter-date");
const yearFilter = document.getElementById("filter-year");
const monthFilter = document.getElementById("filter-month");
const clearFiltersBtn = document.getElementById("clear-filters");

// Modal DOM references
const goalModal = document.getElementById("goal-modal");
const editGoalNameInput = document.getElementById("edit-goal-name");
const editGoalTargetInput = document.getElementById("edit-goal-target");
const editGoalPercentageInput = document.getElementById("edit-goal-percentage");
const saveGoalBtn = document.getElementById("save-goal-btn");
const cancelGoalBtn = document.getElementById("cancel-goal-btn");
const deleteGoalBtn = document.getElementById("delete-goal-btn");

/* =====================
   STATE VARIABLES
===================== */
let monthWindowStartIndex = null;
const MONTH_WINDOW_SIZE = 6;

/* =====================
   CATEGORY DEFINITIONS
===================== */
const incomeCategories = [
  { value: "salary", label: "Salary" },
  { value: "freelance", label: "Freelance" },
  { value: "rental", label: "Rental Income" },
  { value: "interest", label: "Interest" },
  { value: "gift", label: "Gift" },
  { value: "other_income", label: "Other" },
];

const investmentCategories = [
  { value: "sip", label: "SIP" },
  { value: "mutual_funds", label: "Mutual Funds" },
  { value: "stocks", label: "Stocks" },
  { value: "bonds", label: "Bonds" },
  { value: "real_estate", label: "Real Estate" },
  { value: "crypto", label: "Crypto" },
  { value: "fd", label: "Fixed Deposit" },
  { value: "gold", label: "Gold" },
  { value: "dividend", label: "Dividend" },
  { value: "other_investment", label: "Other" },
];

const expenseCategories = [
  { value: "rent", label: "Rent" },
  { value: "emi", label: "EMI / Loan Repayment" },
  { value: "groceries", label: "Groceries" },
  { value: "food", label: "Food / Dining" },
  { value: "transport", label: "Transport" },
  { value: "entertainment", label: "Entertainment" },
  { value: "utilities", label: "Utilities" },
  { value: "insurance", label: "Insurance" },
  { value: "health", label: "Health / Medical" },
  { value: "education", label: "Education" },
  { value: "subscription", label: "Subscriptions" },
  { value: "shopping", label: "Shopping" },
  { value: "loan", label: "Loan Fees" },
  { value: "taxes", label: "Taxes" },
  { value: "other", label: "Other" },
];

const categoryColors = {
  rent: "#e11d48",
  emi: "#f97316",
  loan: "#be123c",
  taxes: "#7c3aed",
  groceries: "#22c55e", // fresh green
  food: "#14b8a6", // teal
  transport: "#2563eb", // royal blue
  utilities: "#06b6d4", // cyan
  entertainment: "#a855f7", // violet
  shopping: "#facc15", // bright yellow
  subscription: "#4f46e5", // indigo
  insurance: "#64748b", // slate gray
  education: "#d97706", // amber-brown
  health: "#ec4899", // hot pink
  other: "#9ca3af", // neutral gray
  Goals: "#f59e0b",
};

/* =====================
   APPLICATION STATE
===================== */
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let goals = JSON.parse(localStorage.getItem("goals")) || [];
// goal = { name: string, amount: number, percentage: number, saved: number }

let userLevel = JSON.parse(localStorage.getItem("userLevel")) || {
  level: 1,
  xp: 0
};

let selectedMonthKey = null;

// Modal state
let editingGoalId = null;

/* =====================
   EVENT LISTENERS
===================== */

// Add transaction (form submission)

setGoalBtn.addEventListener("click", function () {
  const name = goalNameInput.value.trim();
  const target = Number(goalInput.value);
  const percentage = Number(goalPercentageInput.value);

  if (!name || !target || !percentage || percentage <= 0 || percentage > 100) {
    alert("Enter valid goal details");
    return;
  }

  const goal = {
    id: Date.now(),
    name,
    target,
    percentage,
    saved: 0,
    completed: false
  };

  goals.push(goal);
  addXP(20);
  localStorage.setItem("goals", JSON.stringify(goals));

  goalNameInput.value = "";
  goalInput.value = "";
  goalPercentageInput.value = "";

  updateApp();
});

goalStatus.addEventListener("click", function (e) {
  const id = Number(e.target.dataset.id);

  if (e.target.classList.contains("edit-goal")) {
    handleEditGoal(id);
  }
});

showAllBtn.addEventListener("click", function () {
  sidebar.classList.add("open");
});

openSidebarBtn.addEventListener("click", function () {
  sidebar.classList.add("open");
});

closeSidebarBtn.addEventListener("click", function () {
  sidebar.classList.remove("open");
});

document.getElementById("goal-dropdown-btn").addEventListener("click", function () {
  const menu = document.getElementById("goal-dropdown-menu");
  menu.classList.toggle("open");
});

// Close dropdown when clicking outside
document.addEventListener("click", function (e) {
  const dropdown = document.querySelector(".goal-dropdown");
  const menu = document.getElementById("goal-dropdown-menu");

  if (!dropdown.contains(e.target)) {
    menu.classList.remove("open");
  }
});

form.addEventListener("submit", function (e) {
  e.preventDefault();

  const type = typeInput.value;
  const date = dateInput.value || new Date().toISOString().split("T")[0];
  const amount = Number(amountInput.value);
  const category = categoryInput.value;
  const description = descriptionInput.value;

  // Validation
  if (!amount || amount <= 0) {
    alert("Please enter a valid amount");
    return;
  }

  const selectedGoalIds = Array.from(document.querySelectorAll(".goal-checkbox:checked"))
    .map(cb => Number(cb.value));

  let goalContributions = [];

  if (type === "income" && selectedGoalIds.length > 0) {
    selectedGoalIds.forEach(goalId => {
      const goal = goals.find(g => g.id === goalId);
      if (!goal) return;

      // 🚫 Skip completed goals
      if (goal.saved >= goal.target) return;

      const contribution = (amount * goal.percentage) / 100;

      goalContributions.push({
        goalId,
        amount: contribution
      });
    });
  }

  const transaction = {
    id: Date.now(),
    type,
    date,
    amount,
    category,
    description,
    goalContributions
  };

  transactions.push(transaction);
  addXPForTransaction(transaction);

  // Bonus XP for goal allocation
  if (transaction.goalContributions?.length) {
    userLevel.xp += 10;
    while (userLevel.xp >= 100) {
      userLevel.level++;
      userLevel.xp -= 100;
    }
    localStorage.setItem("userLevel", JSON.stringify(userLevel));
    updateLevelUI();
  }

  updateApp();

  form.reset();

  // Clear goal checkboxes
  document.querySelectorAll(".goal-checkbox").forEach(cb => cb.checked = false);

  dateInput.value = new Date().toISOString().split("T")[0];
});

// Delete transaction (EVENT DELEGATION)
transactionsList.addEventListener("click", function (e) {
  if (e.target.classList.contains("delete-btn")) {
    const id = Number(e.target.dataset.id);

    transactions = transactions.filter(txn => txn.id !== id);
    updateApp();
  }
});

// Modal event listeners
saveGoalBtn.addEventListener("click", function () {
  const goal = goals.find(g => g.id === editingGoalId);
  if (!goal) return;

  const name = editGoalNameInput.value.trim();
  const target = Number(editGoalTargetInput.value);
  const percentage = Number(editGoalPercentageInput.value);

  if (!name || !target || !percentage || percentage <= 0 || percentage > 100) {
    alert("Enter valid goal details");
    return;
  }

  goal.name = name;
  goal.target = target;
  goal.percentage = percentage;

  localStorage.setItem("goals", JSON.stringify(goals));
  goalModal.classList.remove("show");
  editingGoalId = null;
  updateApp();
});

cancelGoalBtn.addEventListener("click", function () {
  goalModal.classList.remove("show");
  editingGoalId = null;
});

deleteGoalBtn.addEventListener("click", function () {
  if (confirm("Are you sure you want to delete this goal?")) {
    goals = goals.filter(g => g.id !== editingGoalId);
    localStorage.setItem("goals", JSON.stringify(goals));
    goalModal.classList.remove("show");
    editingGoalId = null;
    updateApp();
  }
});

/* =====================
   XP SYSTEM
===================== */

function addXPForTransaction(txn) {
  let xp = 0;

  if (txn.type === "income") {
    xp = (txn.amount / 1000) * 5;
  } else if (txn.type === "investment") {
    xp = (txn.amount / 1000) * 7;
  } else if (txn.type === "expense") {
    xp = (txn.amount / 1000) * 2;
  }

  // Round + minimum XP
  xp = Math.max(Math.floor(xp), 2);

  // 🔒 HARD CAP PER ACTION
  xp = Math.min(xp, 50);

  userLevel.xp += xp;

  while (userLevel.xp >= 100) {
    userLevel.xp -= 100;
    userLevel.level++;
  }

  localStorage.setItem("userLevel", JSON.stringify(userLevel));
  updateLevelUI();
}

function addXP(amount) {
  userLevel.xp += amount;
  while (userLevel.xp >= 100) {
    userLevel.xp -= 100;
    userLevel.level++;
  }
  localStorage.setItem("userLevel", JSON.stringify(userLevel));
  updateLevelUI();
}

function getLevelEmoji(level) {
  if (level >= 49) return "🧬";
  if (level >= 47) return "🦅";
  if (level >= 45) return "👑";
  if (level >= 43) return "🧠✨";
  if (level >= 41) return "💎";
  if (level >= 39) return "🏆";
  if (level >= 37) return "📊";
  if (level >= 35) return "🧭";
  if (level >= 33) return "🚀";
  if (level >= 31) return "🔥";
  if (level >= 29) return "🛡️";
  if (level >= 27) return "🧱";
  if (level >= 25) return "⚙️";
  if (level >= 23) return "🧮";
  if (level >= 21) return "🏦";
  if (level >= 19) return "💰";
  if (level >= 17) return "📈";
  if (level >= 15) return "🧠";
  if (level >= 13) return "🛠️";
  if (level >= 11) return "🔰";
  if (level >= 9) return "🌾";
  if (level >= 7) return "🍀";
  if (level >= 5) return "🌳";
  if (level >= 3) return "🌿";
  return "🌱";
}

function updateLevelUI() {
  const levelEl = document.getElementById("user-level");
  const xpEl = document.getElementById("user-xp");
  const progressEl = document.getElementById("xp-progress");
  const iconEl = document.getElementById("level-icon");

  if (!levelEl || !xpEl || !progressEl || !iconEl) return;

  levelEl.textContent = userLevel.level;
  xpEl.textContent = userLevel.xp;
  progressEl.style.width = `${userLevel.xp}%`;

  iconEl.textContent = getLevelEmoji(userLevel.level);
}

/* =====================
   MONTHLY ANALYTICS
===================== */

function getMonthKey(dateStr) {
  const d = new Date(dateStr);
  return `${d.getFullYear()}-${d.getMonth()}`;
}

function groupTransactionsByMonth() {
  const map = {};

  transactions.forEach(txn => {
    const key = getMonthKey(txn.date);
    if (!map[key]) map[key] = [];
    map[key].push(txn);
  });

  return map;
}

const monthSelector = document.getElementById("month-selector");

function populateMonthSelector() {
  const map = groupTransactionsByMonth();
  const months = Object.keys(map).sort().reverse();

  monthSelector.innerHTML = "";

  months.forEach(key => {
    const [year, month] = key.split("-");
    const label = new Date(year, month)
      .toLocaleDateString("en-IN", { month: "long", year: "numeric" });

    const option = document.createElement("option");
    option.value = key;
    option.textContent = label;
    monthSelector.appendChild(option);
  });
}

function calculateMonthStats(monthKey) {
  const map = groupTransactionsByMonth();
  const list = map[monthKey] || [];

  let income = 0;
  let expense = 0;
  let investment = 0;
  let goalSavings = 0;

  list.forEach(txn => {
    if (txn.type === "income") income += txn.amount;
    if (txn.type === "expense") expense += txn.amount;
    if (txn.type === "investment") investment += txn.amount;
    goalSavings += txn.goalContribution || 0;
  });

  return {
    income,
    expense: expense + investment, // For balance calculation
    goalSavings,
    balance: income - expense - investment - goalSavings
  };
}

function renderMonthComparison(selectedKey) {
  const comparisonEl = document.getElementById("month-comparison");

  const [year, month] = selectedKey.split("-").map(Number);
  const prevKey = `${year}-${month - 1}`;

  const curr = calculateMonthStats(selectedKey);
  const prev = calculateMonthStats(prevKey);

  function diff(currVal, prevVal) {
    if (!prevVal) return "—";
    const pct = ((currVal - prevVal) / prevVal) * 100;
    const cls = pct >= 0 ? "trend-up" : "trend-down";
    const arrow = pct >= 0 ? "↑" : "↓";
    return `<span class="${cls}">${arrow} ${Math.abs(pct).toFixed(1)}%</span>`;
  }

  comparisonEl.innerHTML = `
    <div class="row">
      <span>Income</span>
      <span>₹${curr.income} ${diff(curr.income, prev.income)}</span>
    </div>
    <div class="row">
      <span>Expense</span>
      <span>₹${curr.expense} ${diff(curr.expense, prev.expense)}</span>
    </div>
    <div class="row">
      <span>Saved</span>
      <span>₹${curr.balance}</span>
    </div>
  `;
}

function renderMonthInsights(monthKey) {
  const insightsEl = document.getElementById("month-insights");
  const map = groupTransactionsByMonth();
  const list = map[monthKey] || [];

  const byCategory = {};

  list
    .filter(txn => txn.type === "expense")
    .forEach(txn => {
      byCategory[txn.category] =
        (byCategory[txn.category] || 0) + txn.amount;
    });

  if (!Object.keys(byCategory).length) {
    insightsEl.textContent = "No expenses recorded this month.";
    return;
  }

  const top = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])[0];

  insightsEl.textContent =
    `Highest spending: ${top[0]} (₹${top[1]})`;
}

function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth()}`;
}

monthSelector.addEventListener("change", function () {
  selectedMonthKey = this.value;
  renderMonthComparison(selectedMonthKey);
  renderMonthInsights(selectedMonthKey);
  drawExpensePieForMonth(selectedMonthKey);
});

/* =====================
   MONTHLY EXPENSE CHART
===================== */

function getMonthlyTrendData() {
  const map = {};

  transactions.forEach(txn => {
    const d = new Date(txn.date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;

    if (!map[key]) {
      map[key] = {
        income: 0,
        expense: 0,
        investment: 0
      };
    }

    if (txn.type === "income") map[key].income += txn.amount;
    if (txn.type === "expense") map[key].expense += txn.amount;
    if (txn.type === "investment") map[key].investment += txn.amount;
  });

  return map;
}

function getSortedMonthEntries() {
  const data = getMonthlyTrendData();
  const entries = Object.entries(data);

  entries.sort((a, b) => {
    const [yA, mA] = a[0].split("-").map(Number);
    const [yB, mB] = b[0].split("-").map(Number);
    return new Date(yA, mA) - new Date(yB, mB);
  });

  return entries;
}

const trendColors = {
  income: "#22c55e",      // green
  expense: "#ef4444",     // red
  investment: "#3b82f6"   // blue
};

function drawBars(ctx, entries) {
  if (entries.length === 0) {
    ctx.fillStyle = "#9ca3af";
    ctx.font = "14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("No data yet", ctx.canvas.width / 2, ctx.canvas.height / 2);
    return;
  }

  const metrics = ["income", "expense", "investment"];

  const maxValue = Math.max(
    ...entries.flatMap(([, v]) => metrics.map(m => v[m]))
  );

  const padding = 40;
  const chartHeight = ctx.canvas.height - padding * 2;
  const chartWidth = ctx.canvas.width - padding * 2;

  const monthWidth = chartWidth / entries.length;
  const barWidth = (monthWidth - 20) / metrics.length;

  entries.forEach(([key, values], index) => {
    metrics.forEach((metric, i) => {
      const value = values[metric];
      const barHeight = (value / maxValue) * chartHeight;

      const x =
        padding +
        index * monthWidth +
        i * barWidth +
        10;

      const y = ctx.canvas.height - padding - barHeight;

      ctx.fillStyle = trendColors[metric];
      ctx.fillRect(x, y, barWidth - 2, barHeight);
    });

    // Month label
    const [year, month] = key.split("-");
    const label = new Date(year, month).toLocaleDateString("en-IN", {
      month: "short"
    });

    ctx.fillStyle = "#e5e7eb";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      label,
      padding + index * monthWidth + monthWidth / 2,
      ctx.canvas.height - 12
    );
  });
}

function drawMonthlyTrendChart() {
  const canvas = document.getElementById("monthly-expense-chart");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const entries = getSortedMonthEntries();

  if (entries.length === 0) return;

  // INIT window at latest 6 months
  if (monthWindowStartIndex === null) {
    monthWindowStartIndex = Math.max(0, entries.length - MONTH_WINDOW_SIZE);
  }

  const windowEntries = entries.slice(
    monthWindowStartIndex,
    monthWindowStartIndex + MONTH_WINDOW_SIZE
  );

  drawBars(ctx, windowEntries);
  updateMonthNav(entries, windowEntries);

  drawTrendLegend();
}

function drawTrendLegend() {
  const legend = document.getElementById("monthly-trend-legend");
  if (!legend) return;

  legend.innerHTML = `
    <div class="legend-item">
      <span class="legend-color" style="background:${trendColors.income}"></span>
      <span>Income</span>
    </div>
    <div class="legend-item">
      <span class="legend-color" style="background:${trendColors.expense}"></span>
      <span>Expense</span>
    </div>
    <div class="legend-item">
      <span class="legend-color" style="background:${trendColors.investment}"></span>
      <span>Investment</span>
    </div>
  `;
}

function updateMonthNav(allEntries, windowEntries) {
  const label = document.getElementById("month-range-label");
  const prevBtn = document.getElementById("prev-months");
  const nextBtn = document.getElementById("next-months");

  const format = key => {
    const [y, m] = key.split("-");
    return new Date(y, m).toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric"
    });
  };

  label.textContent = `${format(windowEntries[0][0])} – ${format(
    windowEntries[windowEntries.length - 1][0]
  )}`;

  prevBtn.disabled = monthWindowStartIndex === 0;
  nextBtn.disabled =
    monthWindowStartIndex + MONTH_WINDOW_SIZE >= allEntries.length;
}

/* =====================
   CORE UPDATE FUNCTION
===================== */



function updateApp() {
  saveToLocalStorage();
  populateCategoryFilter();
  populateYearFilter();
  populateMonthFilter();
  populateGoalDropdown();

  renderTransactions();
  renderRecentTransactions();

  recalculateGoals();
  updateSummary();
  updateMonthlySummary();
  updateGoalStatus();

  drawExpensePieForMonth(selectedMonthKey);
  updateLevelUI();
  updateFinancialHealth();
  populateMonthSelector();

  if (!selectedMonthKey) {
    selectedMonthKey = getCurrentMonthKey();
  }

  drawMonthlyTrendChart();
}

/* =====================
   LOCAL STORAGE
===================== */
function saveToLocalStorage() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function populateCategories(type) {
  categorySelect.innerHTML = "";

  let categories;

  if (type === "income") {
    categories = incomeCategories;
  } else if (type === "investment") {
    categories = investmentCategories;
  } else {
    categories = expenseCategories;
  }

  categories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat.value;
    option.textContent = cat.label;
    categorySelect.appendChild(option);
  });
}

function populateCategoryFilter() {
  const categories = new Set(transactions.map((txn) => txn.category));

  categoryFilter.innerHTML = '<option value="all">All Categories</option>';

  categories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    categoryFilter.appendChild(option);
  });
}

function populateGoalDropdown() {
  const dropdownMenu = document.getElementById("goal-dropdown-menu");
  dropdownMenu.innerHTML = "";

  goals.forEach(goal => {
    // 🚫 Hide completed goals
    if (goal.saved >= goal.target) return;

    const checkboxDiv = document.createElement("div");
    checkboxDiv.className = "goal-checkbox-item";

    checkboxDiv.innerHTML = `
      <label>
        <input type="checkbox" value="${goal.id}" class="goal-checkbox">
        ${goal.name} (${goal.percentage}%)
      </label>
    `;

    dropdownMenu.appendChild(checkboxDiv);
  });

  if (dropdownMenu.children.length === 0) {
    dropdownMenu.innerHTML = '<div style="padding:8px;color:#9ca3af;">All goals completed 🎉</div>';
  }
}

function openSidebar(category) {
  sidebarTitle.textContent = `Transactions - ${category}`;
  sidebarList.innerHTML = "";

  const filtered = transactions.filter((txn) => txn.category === category);

  if (filtered.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No transactions found";
    sidebarList.appendChild(li);
  }

  filtered.forEach((txn) => {
    const li = document.createElement("li");
    li.innerHTML = `
      ₹${txn.amount}<br>
      <small>${txn.description || "No description"}</small>
    `;
    sidebarList.appendChild(li);
  });

  sidebar.classList.add("open");
}

closeSidebarBtn.addEventListener("click", function () {
  sidebar.classList.remove("open");
});

function getSortedTransactions() {
  return transactions
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

function populateYearFilter() {
  const years = new Set();

  transactions.forEach(txn => {
    years.add(new Date(txn.date).getFullYear());
  });

  const sortedYears = Array.from(years).sort((a, b) => b - a);

  yearFilter.innerHTML = `<option value="">All Years</option>`;

  sortedYears.forEach(year => {
    const option = document.createElement("option");
    option.value = year;
    option.textContent = year;
    yearFilter.appendChild(option);
  });
}

function populateMonthFilter() {
  const selectedYear = yearFilter.value;

  monthFilter.innerHTML = `<option value="">All Months</option>`;

  if (!selectedYear) return;

  const months = new Set();

  transactions.forEach(txn => {
    const d = new Date(txn.date);
    if (d.getFullYear() == selectedYear) {
      months.add(d.getMonth());
    }
  });

  const sortedMonths = Array.from(months).sort((a, b) => a - b);

  sortedMonths.forEach(month => {
    const label = new Date(0, month).toLocaleString("en-IN", {
      month: "long"
    });

    const option = document.createElement("option");
    option.value = month;
    option.textContent = label;
    monthFilter.appendChild(option);
  });
}

/* =====================
   RENDER TRANSACTIONS
===================== */
function renderTransactions() {
  transactionsList.innerHTML = "";

  let list = getSortedTransactions();

  const selectedCategory = categoryFilter.value;
  if (selectedCategory !== "all") {
    list = list.filter(txn => txn.category === selectedCategory);
  }

  const selectedDate = dateFilter.value;
  const selectedYear = yearFilter.value;
  const selectedMonth = monthFilter.value;

  // 1️⃣ Exact date has highest priority
  if (selectedDate) {
    list = list.filter(txn => txn.date === selectedDate);
  } 
  // 2️⃣ Year + Month
  else {
    if (selectedYear) {
      list = list.filter(txn =>
        new Date(txn.date).getFullYear() == selectedYear
      );
    }

    if (selectedMonth !== "") {
      list = list.filter(txn =>
        new Date(txn.date).getMonth() == selectedMonth
      );
    }
  }

  if (list.length === 0) {
    transactionsList.innerHTML =
      "<li style='opacity:0.6'>No transactions found</li>";
    return;
  }

  list.forEach(txn => {
    transactionsList.appendChild(createTransactionItem(txn));
  });
}

function renderRecentTransactions() {
  recentTransactionsList.innerHTML = "";

  const recent = getSortedTransactions().slice(0, 3); // show latest 3

  if (recent.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No transactions yet";
    li.style.opacity = "0.6";
    recentTransactionsList.appendChild(li);
    return;
  }

  recent.forEach((txn) => {
    const li = document.createElement("li");

    li.innerHTML = `
      <span>
        <strong>${txn.category}</strong><br>
        <small style="color:#9ca3af;">${formatDate(txn.date)}</small>
      </span>
      <span>₹${txn.amount}</span>
    `;

    recentTransactionsList.appendChild(li);
  });
}

function createTransactionItem(txn) {
  const li = document.createElement("li");

  li.innerHTML = `
    <span>
      <strong>${txn.category}</strong> · ₹${txn.amount}<br>
      <small style="color:#9ca3af;">🗓 ${formatDate(txn.date)}</small>
    </span>
    <button class="delete-btn" data-id="${txn.id}">Delete</button>
  `;

  return li;
}

categoryFilter.addEventListener("change", function () {
  renderTransactions();
});

dateFilter.addEventListener("change", () => {
  yearFilter.value = "";
  monthFilter.value = "";
  renderTransactions();
});

yearFilter.addEventListener("change", () => {
  dateFilter.value = "";
  populateMonthFilter();
  renderTransactions();
});

monthFilter.addEventListener("change", () => {
  dateFilter.value = "";
  renderTransactions();
});

clearFiltersBtn.addEventListener("click", () => {
  dateFilter.value = "";
  yearFilter.value = "";
  monthFilter.value = "";
  populateMonthFilter();
  renderTransactions();
});

document.getElementById("prev-months").addEventListener("click", () => {
  monthWindowStartIndex = Math.max(
    0,
    monthWindowStartIndex - MONTH_WINDOW_SIZE
  );
  drawMonthlyTrendChart();
});

document.getElementById("next-months").addEventListener("click", () => {
  const totalMonths = getSortedMonthEntries().length;
  monthWindowStartIndex = Math.min(
    totalMonths - MONTH_WINDOW_SIZE,
    monthWindowStartIndex + MONTH_WINDOW_SIZE
  );
  drawMonthlyTrendChart();
});

/* =====================
   UPDATE SUMMARY
===================== */
function updateSummary() {
  let income = 0;
  let expense = 0;

  transactions.forEach(txn => {
    if (txn.type === "income") {
      income += txn.amount;
    } else if (txn.type === "expense" || txn.type === "investment") {
      expense += txn.amount;
    }
  });

  balanceEl.textContent = `₹${income - expense}`;
}

/* =====================
   FINANCIAL HEALTH
===================== */
function updateFinancialHealth() {
  const emojiEl = document.getElementById("health-emoji");
  const textEl = document.getElementById("health-text");
  const subEl = document.getElementById("health-subtext");

  if (!emojiEl || !textEl || !subEl) return;

  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();

  let income = 0;
  let expense = 0;

  transactions.forEach(txn => {
    const d = new Date(txn.date);
    if (d.getMonth() === month && d.getFullYear() === year) {
      if (txn.type === "income") income += txn.amount;
      if (txn.type === "expense" || txn.type === "investment")
        expense += txn.amount;
    }
  });

  const goalSavings = goals.reduce((sum, goal) => sum + (goal.savedThisMonth || 0), 0);

  if (income === 0) {
    emojiEl.textContent = "⏳";
    textEl.textContent = "No data yet";
    subEl.textContent = "Add income to assess health";
    return;
  }

  const savings = income - expense - goalSavings;
  const rate = (savings / income) * 100;

  if (rate >= 20) {
    emojiEl.textContent = "💚";
    textEl.textContent = "Excellent";
    subEl.textContent = `Saving ${rate.toFixed(1)}% this month`;
  } else if (rate >= 5) {
    emojiEl.textContent = "🟡";
    textEl.textContent = "Stable";
    subEl.textContent = `Saving ${rate.toFixed(1)}% this month`;
  } else {
    emojiEl.textContent = "🔴";
    textEl.textContent = "Overspending";
    subEl.textContent = `Savings at ${rate.toFixed(1)}%`;
  }
}

/* =====================
   DRAW PIE CHART
   (NO LIBRARIES USED)
===================== */
function getMonthlyCategoryData(monthKey) {
  const data = {};

  transactions.forEach(txn => {
    const d = new Date(txn.date);
    const keyMonth = `${d.getFullYear()}-${d.getMonth()}`;

    if (keyMonth !== monthKey) return;

    // ONLY EXPENSE + INVESTMENT for pie
    if (txn.type !== "expense" && txn.type !== "investment") return;

    const key = `${txn.type}:${txn.category}`;

    data[key] = (data[key] || 0) + txn.amount;
  });

  return data;
}

function drawExpensePieForMonth(monthKey) {
  chartCtx.clearRect(0, 0, chartCanvas.width, chartCanvas.height);
  legendContainer.innerHTML = "";

  const expenseData = getMonthlyCategoryData(monthKey);

  // Goals (sum from transactions for this month)
  let goalTotal = 0;

  transactions.forEach(txn => {
    const d = new Date(txn.date);
    const keyMonth = `${d.getFullYear()}-${d.getMonth()}`;

    if (keyMonth !== monthKey) return;

    if (Array.isArray(txn.goalContributions)) {
      txn.goalContributions.forEach(gc => {
        goalTotal += Number(gc.amount || 0);
      });
    }
  });

  if (goalTotal > 0) {
    expenseData["Goals"] = goalTotal;
  }

  renderPie(expenseData);
}

function renderPie(expenseData) {
  const entries = Object.entries(expenseData);
  const total = entries.reduce((sum, [, val]) => sum + val, 0);

  if (total === 0) {
    legendContainer.textContent = "No expenses to display";
    legendContainer.style.opacity = "0.6";
    return;
  }

  let pieStartAngle = 0;
  const pieTotal = total;

  entries.forEach(([key, amount]) => {

    // 🟢 GOALS EDGE CASE
    if (key === "Goals") {
      var label = "Goals";
      var color = categoryColors.Goals || "#22c55e";
    } else {
      const [type, category] = key.split(":");

      var label =
        type === "investment"
          ? `Investment · ${category}`
          : category;

      var color =
        type === "investment"
          ? "#3b82f6"
          : categoryColors[category] || "#9ca3af";
    }

    // PIE SLICE
    const sliceAngle = (amount / pieTotal) * Math.PI * 2;
    chartCtx.beginPath();
    chartCtx.moveTo(125, 125);
    chartCtx.arc(125, 125, 100, pieStartAngle, pieStartAngle + sliceAngle);
    chartCtx.closePath();
    chartCtx.fillStyle = color;
    chartCtx.fill();

    pieStartAngle += sliceAngle;

    // LEGEND ITEM
    const legendItem = document.createElement("div");
    legendItem.style.display = "flex";
    legendItem.style.alignItems = "center";
    legendItem.style.gap = "8px";
    legendItem.style.fontSize = "0.75rem";
    legendItem.style.marginBottom = "4px";

    const colorBox = document.createElement("span");
    colorBox.style.width = "12px";
    colorBox.style.height = "12px";
    colorBox.style.backgroundColor = color;
    colorBox.style.borderRadius = "3px";

    const labelSpan = document.createElement("span");
    labelSpan.textContent = `${label} - ₹${amount}`;

    legendItem.appendChild(colorBox);
    legendItem.appendChild(labelSpan);
    legendContainer.appendChild(legendItem);
  });
}

function recalculateGoals() {
  // Reset
  goals.forEach(goal => {
    goal.saved = 0;
    goal.savedThisMonth = 0;
    goal.completed = false;
  });

  transactions.forEach(txn => {
    if (!txn.goalContributions || !txn.goalContributions.length) return;

    const txnDate = new Date(txn.date);
    const isThisMonth =
      txnDate.getMonth() === new Date().getMonth() &&
      txnDate.getFullYear() === new Date().getFullYear();

    txn.goalContributions.forEach(gc => {
      const goal = goals.find(g => g.id === gc.goalId);
      if (!goal) return;

      // If already completed, skip
      if (goal.completed) return;

      const remaining = goal.target - goal.saved;

      if (remaining <= 0) {
        goal.completed = true;
        return;
      }

      const addAmount = Math.min(gc.amount, remaining);
      goal.saved += addAmount;

      if (isThisMonth) {
        goal.savedThisMonth += addAmount;
      }

      if (goal.saved >= goal.target) {
        goal.saved = goal.target;
        goal.completed = true;
        // Award XP for completion
        userLevel.xp += 50;
        while (userLevel.xp >= 100) {
          userLevel.level++;
          userLevel.xp -= 100;
        }
        localStorage.setItem("userLevel", JSON.stringify(userLevel));
        updateLevelUI();
      }
    });
  });

  localStorage.setItem("goals", JSON.stringify(goals));
}

function updateGoalStatus() {
  goalStatus.innerHTML = "";

  if (goals.length === 0) {
    goalStatus.textContent = "No savings goals set.";
    return;
  }

  goals.forEach(goal => {
    const progress = Math.min(
      (goal.saved / goal.target) * 100,
      100
    );

    const goalCard = document.createElement("div");
    goalCard.style.marginBottom = "14px";

    goalCard.innerHTML = `
      <div class="goal-header">
        <strong>${goal.name}</strong>
        <div class="goal-actions">
          <button class="edit-goal" data-id="${goal.id}">✏️</button>
        </div>
      </div>

      <small>
        Target: ₹${goal.target} · Saved: ₹${goal.saved.toFixed(0)}
      </small>

      <div class="goal-progress-container">
        <div
          class="goal-progress-bar"
          style="width:${progress}%"
        ></div>
      </div>

      <small style="color:#9ca3af;">
        Saving ${goal.percentage}% of income
      </small>
    `;

    goalStatus.appendChild(goalCard);
  });
}


function handleEditGoal(goalId) {
  const goal = goals.find(g => g.id === goalId);
  if (!goal) return;

  editingGoalId = goalId;
  editGoalNameInput.value = goal.name;
  editGoalTargetInput.value = goal.target;
  editGoalPercentageInput.value = goal.percentage;

  goalModal.classList.add("show");
}

/* =====================
   UTILITY
===================== */
function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function updateMonthlySummary() {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  let income = 0;
  let expense = 0;

  transactions.forEach(txn => {
    const txnDate = new Date(txn.date);

    if (
      txnDate.getMonth() === currentMonth &&
      txnDate.getFullYear() === currentYear
    ) {
      if (txn.type === "income") income += txn.amount;
      else if (txn.type === "expense" || txn.type === "investment")
        expense += txn.amount;
    }
  });

  const totalGoalSavingsThisMonth = goals.reduce(
    (sum, goal) => sum + (goal.savedThisMonth || 0),
    0
  );

  monthIncomeEl.textContent = `₹${income}`;
  monthExpenseEl.textContent = `₹${expense}`;
  monthBalanceEl.textContent = `₹${income - expense - totalGoalSavingsThisMonth}`;
  monthGoalsEl.textContent = `₹${totalGoalSavingsThisMonth}`;

  monthBalanceEl.classList.remove("positive", "negative");

  if (income - expense - totalGoalSavingsThisMonth >= 0) {
    monthBalanceEl.classList.add("positive");
  } else {
    monthBalanceEl.classList.add("negative");
  }
}

// function getRandomColor() {
//   return `hsl(${Math.random() * 360}, 70%, 60%)`;
// }

/* =====================
   INITIAL LOAD
===================== */
document.addEventListener("DOMContentLoaded", function () {
  dateInput.value = new Date().toISOString().split("T")[0];

  populateCategories(typeSelect.value);

  typeSelect.addEventListener("change", function () {
    populateCategories(this.value);
  });

  updateApp();

  // Initialize monthly analytics
  if (selectedMonthKey) {
    renderMonthComparison(selectedMonthKey);
    renderMonthInsights(selectedMonthKey);
    drawExpensePieForMonth(selectedMonthKey);
  }
});
