# 💰 MoneyMap – Personal Finance Tracker

MoneyMap is a **browser-based personal finance management application** built using **Vanilla JavaScript, HTML, and CSS**, without any external frameworks or libraries.

It helps users **track income, expenses, investments, and savings goals**, visualize spending patterns, analyze monthly trends, and stay motivated through a **gamified XP & level system** — all stored locally in the browser.

---

## ❓ Problem Statement

The project falls under the theme **Finance, Budgeting & Personal Economics**, with the objective of helping individuals **understand, track, and control money-related decisions**.

The application is designed to allow users to:
- Think clearly about **income vs expenses**
- Categorize financial transactions for better understanding
- Analyze spending and saving patterns using **visual representations**

The focus is on building **financial awareness** by transforming raw transaction data into meaningful insights that users can easily interpret.

This problem statement emphasizes real-world relevance while requiring structured logic, calculations, and dynamic data handling in JavaScript.

---

## ✨ Features Implemented

### 1. Transaction Management
- Add **Income, Expense, and Investment** transactions
- Assign date, category, and optional description
- Transactions are always **sorted by actual transaction date**
- Supports backdated and future-dated entries

### 2. Category System
- Dynamic categories based on transaction type
- Expense, investment, and income categories handled separately
- Category-based filtering in transaction history

### 3. Savings Goals
- Create multiple savings goals with:
  - Target amount
  - Percentage allocation from income
- Allocate income transactions to one or more goals
- Automatic:
  - Goal contribution calculation
  - Monthly tracking
  - Completion detection
- Editable and deletable goals via modal interface

### 4. Expense Breakdown (Pie Chart)
- Custom-built **Canvas-based pie chart**
- Displays:
  - Expenses by category
  - Investments
  - Goal savings as a special edge case
- Dynamic legend with color mapping
- Handles missing or undefined categories safely

### 5. Monthly Analytics
- Month selector to view historical data
- Comparison with previous month (percentage change)
- Monthly insights showing highest spending category
- Rolling **6-month bar chart** showing:
  - Income
  - Expense
  - Investment
- Navigation to view older months

### 6. Financial Health Indicator
- Calculates monthly financial health based on:
  - Income
  - Expenses
  - Investments
  - Goal savings
- Displays emoji-based status:
  - Excellent
  - Stable
  - Overspending

### 7. Gamified Level & XP System
- XP awarded for:
  - Adding transactions
  - Investments
  - Goal allocations
  - Goal completion
- XP capped per action
- Level progression with **50+ emoji stages**
- Visual XP progress bar

### 8. Transaction Sidebar & Filters
- Dedicated sidebar for full transaction history
- Filters available:
  - Category
  - Exact date
  - Year
  - Month (dependent on selected year)
- Clear filter priority logic
- One-click filter reset

### 9. Local Data Persistence
- Uses `localStorage` to persist:
  - Transactions
  - Goals
  - User level & XP
- No backend or internet connection required

---

## 🧩 DOM Concepts Used

The project heavily relies on core DOM manipulation concepts, including:

- `document.getElementById()` and `querySelector()`
- Dynamic element creation using:
  - `document.createElement()`
  - `appendChild()`
  - `innerHTML`
- Event handling:
  - `addEventListener()` (click, submit, change)
  - Event delegation for dynamic lists
- Form handling and validation
- Conditional rendering based on application state
- Canvas API for custom chart drawing
- Class manipulation using `classList`
- Modal and dropdown toggling
- Dynamic filtering and sorting of DOM elements

---

## ▶️ Steps to Run the Project

1. Clone or download the project files
2. Ensure the following files are present:
   - `index.html`
   - `style.css`
   - `script.js`
3. Open `index.html` in any modern web browser
4. Start adding transactions and goals — no setup required

> No build tools, package managers, or servers are needed.

---

## ⚠️ Known Limitations

- Data is stored only in `localStorage` (cleared if browser storage is cleared)
- No cloud sync or multi-device support
- No authentication or user accounts
- Charts are static canvas-based (no animations)
- Not optimized specifically for very small mobile screens
- No export (CSV / PDF) functionality yet

---

## 📌 Conclusion

MoneyMap demonstrates how a **complete, real-world application** can be built using **pure JavaScript and DOM manipulation**, handling complex state, analytics, and UI interactions without relying on frameworks.

It serves as both a **practical finance tool** and a **strong demonstration of frontend fundamentals**.
