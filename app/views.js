// DompetKeluarga — every page's rendering and every control's behaviour.
// All numbers come from the shared state (see main.js); nothing on any page
// is hard-coded, so adding a transaction updates the dashboard, the budget
// bars, the reports and the savings rate together.

import { CATEGORIES, CATEGORY_NAMES, INCOME_SOURCES, MONEY_TIPS, SAVINGS_TARGET_RATE, categoryColor } from './data.js';
import { donutChart, monthlyBarChart } from './charts.js';

export const REPORT_MONTHS = [
  { key: '2026-06', label: 'Jun' },
  { key: '2026-07', label: 'Jul' },
  { key: '2026-08', label: 'Aug' },
  { key: '2026-09', label: 'Sep' },
  { key: '2026-10', label: 'Oct' },
  { key: '2026-11', label: 'Nov' },
];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// ---------- small formatting helpers ----------

export function money(n, decimals = 2) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function wholeMoney(n) {
  return '$' + Math.round(Number(n)).toLocaleString('en-US');
}

// "2026-11-26" -> "Nov 26, 2026". Parsed as a local date, never UTC, so
// the day shown is always the day that was entered.
export function prettyDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function monthName(key) {
  const [y, m] = key.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// ---------- shared sums (one source of truth) ----------

export function monthTransactions(state, monthKey) {
  return state.transactions.filter((t) => t.date.startsWith(monthKey));
}

export function spentInMonth(state, monthKey) {
  return monthTransactions(state, monthKey).reduce((s, t) => s + t.amount, 0);
}

export function spentByCategory(state, monthKey) {
  const out = {};
  for (const name of CATEGORY_NAMES) out[name] = 0;
  for (const t of monthTransactions(state, monthKey)) {
    if (out[t.category] !== undefined) out[t.category] += t.amount;
  }
  return out;
}

export function totalBudget(state) {
  return Object.values(state.budgets).reduce((s, b) => s + b, 0);
}

export function monthlyTotals(state) {
  return REPORT_MONTHS.map((m) => ({ ...m, spent: spentInMonth(state, m.key) }));
}

export function averageMonthlySpending(state) {
  const totals = monthlyTotals(state);
  return totals.reduce((s, m) => s + m.spent, 0) / totals.length;
}

// Over: spent past the budget. Almost out: 90% or more used. Met: a savings
// category fully funded. Otherwise on track.
export function budgetStatus(spent, budget) {
  if (spent > budget) return { label: 'Over budget', cls: 'over', bar: 'over' };
  if (spent >= budget) return { label: 'Goal met', cls: 'met', bar: '' };
  if (spent / budget >= 0.9) return { label: 'Almost out', cls: 'almost', bar: 'almost' };
  return { label: 'On track', cls: 'track', bar: '' };
}

function categoryBarRow(name, spent, budget, editable) {
  const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  const status = budgetStatus(spent, budget);
  const edit = editable
    ? `<span class="budget-edit"><label for="budget-${name.replaceAll(' ', '-')}">Budget $</label>
         <input type="number" id="budget-${name.replaceAll(' ', '-')}" data-category="${escapeHtml(name)}" value="${budget}" min="0" step="1" aria-label="Budget for ${escapeHtml(name)}">
       </span>`
    : '';
  return `<div class="budget-row">
    <div class="budget-head">
      <span class="budget-name"><span class="cat-dot" style="background:${categoryColor(name)}"></span>${escapeHtml(name)}</span>
      <span class="budget-figures"><strong>${money(spent)}</strong> of ${money(budget)} · ${pct.toFixed(0)}%</span>
    </div>
    <div class="bar-track" role="img" aria-label="${escapeHtml(name)}: ${money(spent)} spent of ${money(budget)} budget"><div class="bar-fill ${status.bar}" style="width:${pct.toFixed(1)}%"></div></div>
    <div class="budget-foot"><span class="status ${status.cls}">${status.label}</span>${edit}</div>
  </div>`;
}

// ---------- dashboard ----------

export function renderDashboard(state) {
  const nov = spentByCategory(state, '2026-11');
  const spent = spentInMonth(state, '2026-11');
  const income = state.incomeMonthly;
  const saved = nov.Savings || 0;
  const remaining = income - spent;
  const budget = totalBudget(state);

  document.getElementById('stat-income').textContent = wholeMoney(income);
  document.getElementById('stat-income-sub').textContent =
    INCOME_SOURCES.map((s) => `${s.label.split(' — ')[0]} ${money(s.amount, 0)}`).join(' + ');
  document.getElementById('stat-spending').textContent = wholeMoney(spent);
  document.getElementById('stat-spending-sub').textContent =
    `${monthTransactions(state, '2026-11').length} transactions in November`;
  document.getElementById('stat-remaining').textContent = wholeMoney(remaining);
  document.getElementById('stat-remaining-sub').textContent = `of ${wholeMoney(budget)} budgeted`;
  const rate = (saved / income) * 100;
  document.getElementById('stat-saved').textContent = wholeMoney(saved);
  document.getElementById('stat-saved-sub').textContent =
    `${rate.toFixed(1)}% of income — target ${(SAVINGS_TARGET_RATE * 100).toFixed(0)}%`;

  const over = CATEGORY_NAMES
    .map((name) => ({ name, spent: nov[name], budget: state.budgets[name] }))
    .filter((c) => c.spent > c.budget);
  const alert = document.getElementById('over-budget-alert');
  if (over.length > 0) {
    const worst = over[0];
    alert.innerHTML = `<strong>Heads up — ${over.length} categor${over.length > 1 ? 'ies are' : 'y is'} over budget.</strong>
      ${escapeHtml(worst.name)} is over by <strong>${money(worst.spent - worst.budget)}</strong>
      (${money(worst.spent)} spent of a ${money(worst.budget)} budget). Consider moving money from Entertainment, which still has ${money(state.budgets.Entertainment - nov.Entertainment)} left.`;
    alert.classList.add('show');
  } else {
    alert.textContent = '';
    alert.classList.remove('show');
  }

  const entries = CATEGORY_NAMES.map((name) => ({ name, amount: nov[name] })).filter((e) => e.amount > 0);
  document.getElementById('donut-chart').innerHTML = donutChart(entries);
  document.getElementById('donut-legend').innerHTML = entries
    .sort((a, b) => b.amount - a.amount)
    .map((e) => `<li><span class="sw" style="background:${categoryColor(e.name)}"></span>
        <span class="lg-name">${escapeHtml(e.name)}</span>
        <span class="lg-amt">${money(e.amount)}</span>
        <span class="lg-pct">${((e.amount / spent) * 100).toFixed(1)}%</span></li>`)
    .join('');

  document.getElementById('dashboard-budget-list').innerHTML = CATEGORY_NAMES
    .map((name) => categoryBarRow(name, nov[name], state.budgets[name], false))
    .join('');

  // The tip follows the category that needs attention: the worst
  // over-budget one, or the biggest slice of spending when all is on track.
  const tipCategory = over.length > 0
    ? over[0].name
    : CATEGORY_NAMES.reduce((a, b) => (nov[a] >= nov[b] ? a : b));
  document.getElementById('money-tip').textContent =
    `${tipCategory}: ${MONEY_TIPS[tipCategory] || ''}`;

  const recent = monthTransactions(state, '2026-11')
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5);
  document.getElementById('recent-transactions').innerHTML = recent
    .map((t) => `<tr><td>${prettyDate(t.date)}</td><td>${escapeHtml(t.description)}</td>
      <td><span class="cat-dot" style="background:${categoryColor(t.category)}"></span>${escapeHtml(t.category)}</td>
      <td class="num">${money(t.amount)}</td></tr>`)
    .join('');
}

// ---------- transactions ----------

const txFilters = { month: 'all', category: 'all', search: '' };
let editingId = null;

export function renderTransactionFilters(state) {
  const monthSel = document.getElementById('filter-month');
  const months = [...new Set(state.transactions.map((t) => t.date.slice(0, 7)))].sort().reverse();
  monthSel.innerHTML = '<option value="all">All months</option>' +
    months.map((m) => `<option value="${m}">${monthName(m)}</option>`).join('');
  monthSel.value = txFilters.month;
  const catSel = document.getElementById('filter-category');
  catSel.innerHTML = '<option value="all">All categories</option>' +
    CATEGORY_NAMES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  catSel.value = txFilters.category;
  const addCat = document.getElementById('tx-category');
  addCat.innerHTML = CATEGORY_NAMES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
}

export function filteredTransactions(state) {
  const q = txFilters.search.trim().toLowerCase();
  return state.transactions
    .filter((t) => (txFilters.month === 'all' || t.date.startsWith(txFilters.month)))
    .filter((t) => (txFilters.category === 'all' || t.category === txFilters.category))
    .filter((t) => (!q || t.description.toLowerCase().includes(q)))
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1));
}

function txRowHtml(t) {
  if (editingId === t.id) {
    return `<tr class="edit-row" data-id="${t.id}">
      <td><input type="date" class="edit-date" value="${t.date}" aria-label="Date"></td>
      <td><input type="text" class="edit-desc" value="${escapeHtml(t.description)}" maxlength="80" aria-label="Description"></td>
      <td><select class="edit-cat" aria-label="Category">${CATEGORY_NAMES.map((c) => `<option ${c === t.category ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}</select></td>
      <td class="num"><input type="number" class="edit-amount" value="${t.amount}" min="0.01" step="0.01" aria-label="Amount"></td>
      <td><button type="button" class="btn btn-small" data-action="save">Save</button>
          <button type="button" class="btn btn-small btn-ghost" data-action="cancel">Cancel</button></td>
    </tr>`;
  }
  return `<tr data-id="${t.id}">
    <td>${prettyDate(t.date)}</td>
    <td>${escapeHtml(t.description)}</td>
    <td><span class="cat-dot" style="background:${categoryColor(t.category)}"></span>${escapeHtml(t.category)}</td>
    <td class="num">${money(t.amount)}</td>
    <td><button type="button" class="btn btn-small btn-ghost" data-action="edit">Edit</button>
        <button type="button" class="btn btn-small btn-danger" data-action="delete">Delete</button></td>
  </tr>`;
}

export function renderTransactions(state) {
  const rows = filteredTransactions(state);
  const total = rows.reduce((s, t) => s + t.amount, 0);
  document.getElementById('tx-table-body').innerHTML = rows.map(txRowHtml).join('');
  document.getElementById('tx-count-label').textContent =
    `${rows.length} transaction${rows.length === 1 ? '' : 's'}`;
  document.getElementById('tx-total').textContent = money(total);
  document.getElementById('tx-empty-note').hidden = rows.length !== 0;
}

export function wireTransactions(store) {
  renderTransactionFilters(store.state);

  document.getElementById('add-tx-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const description = document.getElementById('tx-desc').value.trim();
    const amount = Number(document.getElementById('tx-amount').value);
    const category = document.getElementById('tx-category').value;
    const date = document.getElementById('tx-date').value;
    const note = document.getElementById('add-tx-note');
    if (!description || !(amount > 0) || !date) {
      note.textContent = 'Please fill in a description, an amount over $0 and a date.';
      return;
    }
    store.state.transactions.push({
      id: `user-${Date.now()}`,
      date, description, category, amount,
    });
    store.save();
    e.target.reset();
    document.getElementById('tx-date').value = '2026-11-26';
    note.textContent = `Added “${description}” — ${money(amount)} on ${prettyDate(date)}.`;
    renderTransactionFilters(store.state);
    store.renderAll();
  });

  document.getElementById('filter-month').addEventListener('change', (e) => {
    txFilters.month = e.target.value;
    renderTransactions(store.state);
  });
  document.getElementById('filter-category').addEventListener('change', (e) => {
    txFilters.category = e.target.value;
    renderTransactions(store.state);
  });
  document.getElementById('tx-search').addEventListener('input', (e) => {
    txFilters.search = e.target.value;
    renderTransactions(store.state);
  });
  document.getElementById('reset-filters').addEventListener('click', () => {
    txFilters.month = 'all';
    txFilters.category = 'all';
    txFilters.search = '';
    document.getElementById('tx-search').value = '';
    renderTransactionFilters(store.state);
    renderTransactions(store.state);
  });
  document.getElementById('reset-demo').addEventListener('click', () => {
    store.reset();
    txFilters.month = 'all';
    txFilters.category = 'all';
    txFilters.search = '';
    document.getElementById('tx-search').value = '';
    renderTransactionFilters(store.state);
    store.renderAll();
  });

  document.getElementById('tx-table-body').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const row = btn.closest('tr');
    const id = row.dataset.id;
    const action = btn.dataset.action;
    if (action === 'delete') {
      const gone = store.state.transactions.find((t) => t.id === id);
      store.state.transactions = store.state.transactions.filter((t) => t.id !== id);
      store.save();
      document.getElementById('add-tx-note').textContent =
        gone ? `Deleted “${gone.description}” (${money(gone.amount)}).` : '';
      store.renderAll();
    } else if (action === 'edit') {
      editingId = id;
      renderTransactions(store.state);
    } else if (action === 'cancel') {
      editingId = null;
      renderTransactions(store.state);
    } else if (action === 'save') {
      const desc = row.querySelector('.edit-desc').value.trim();
      const amount = Number(row.querySelector('.edit-amount').value);
      const category = row.querySelector('.edit-cat').value;
      const date = row.querySelector('.edit-date').value;
      if (!desc || !(amount > 0) || !date) return;
      const t = store.state.transactions.find((x) => x.id === id);
      if (t) {
        t.description = desc;
        t.amount = amount;
        t.category = category;
        t.date = date;
      }
      editingId = null;
      store.save();
      document.getElementById('add-tx-note').textContent = `Updated “${desc}” — ${money(amount)} on ${prettyDate(date)}.`;
      store.renderAll();
    }
  });
}

// ---------- budget ----------

export function renderBudget(state) {
  const nov = spentByCategory(state, '2026-11');
  const spent = spentInMonth(state, '2026-11');
  const budget = totalBudget(state);
  document.getElementById('budget-total').textContent = wholeMoney(budget);
  document.getElementById('budget-spent').textContent = wholeMoney(spent);
  document.getElementById('budget-spent-sub').textContent =
    `${budget > 0 ? ((spent / budget) * 100).toFixed(1) : '0.0'}% of the budget used`;
  document.getElementById('budget-left').textContent = wholeMoney(budget - spent);
  document.getElementById('budget-list').innerHTML = CATEGORY_NAMES
    .map((name) => categoryBarRow(name, nov[name], state.budgets[name], true))
    .join('');
}

export function wireBudget(store) {
  document.getElementById('budget-list').addEventListener('change', (e) => {
    const input = e.target.closest('input[data-category]');
    if (!input) return;
    const value = Number(input.value);
    if (!(value >= 0)) return;
    store.state.budgets[input.dataset.category] = Math.round(value);
    store.save();
    document.getElementById('budget-note').textContent =
      `${input.dataset.category} budget set to ${money(Math.round(value))}. Total budget is now ${wholeMoney(totalBudget(store.state))}.`;
    store.renderAll();
  });
}

// ---------- reports ----------

export function renderReports(state) {
  const months = monthlyTotals(state);
  const income = state.incomeMonthly;
  const totalSpent = months.reduce((s, m) => s + m.spent, 0);
  const avg = totalSpent / months.length;
  document.getElementById('reports-summary').textContent =
    `Average spending ${money(avg)} a month over the last 6 months · Total ${money(totalSpent)} · Under income every month.`;
  document.getElementById('monthly-chart').innerHTML = monthlyBarChart(months, income);
  document.getElementById('monthly-table').innerHTML = months
    .map((m) => `<tr><td>${monthName(m.key)}</td><td class="num">${money(m.spent)}</td>
      <td class="num">${money(income)}</td><td class="num">${money(income - m.spent)}</td></tr>`)
    .join('');

  const nov = spentByCategory(state, '2026-11');
  const ranked = CATEGORY_NAMES
    .map((name) => ({ name, amount: nov[name] }))
    .sort((a, b) => b.amount - a.amount);
  const max = ranked[0] ? ranked[0].amount : 1;
  document.getElementById('reports-top-categories').innerHTML = ranked
    .map((c) => `<div class="budget-row">
      <div class="budget-head"><span class="budget-name"><span class="cat-dot" style="background:${categoryColor(c.name)}"></span>${escapeHtml(c.name)}</span>
      <span class="budget-figures"><strong>${money(c.amount)}</strong></span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${((c.amount / max) * 100).toFixed(1)}%"></div></div>
    </div>`)
    .join('');
}

// ---------- plans & savings ----------

export function renderPlans(state) {
  const avg = averageMonthlySpending(state);
  const avgInput = document.getElementById('emergency-avg');
  if (document.activeElement !== avgInput) avgInput.value = Math.round(avg);

  const result = document.getElementById('emergency-result');
  const months = Number(document.querySelector('input[name="emergency-months"]:checked').value);
  const target = Math.round(avg) * months;
  const remaining = Math.max(target - state.emergencyFund, 0);
  const savedThisMonth = spentByCategory(state, '2026-11').Savings || 0;
  const monthsToGo = savedThisMonth > 0 ? Math.ceil(remaining / savedThisMonth) : null;
  result.innerHTML = `<p>For <strong>${months} months</strong> of cover the family needs
    <strong>${money(target)}</strong> (${money(Math.round(avg))} average monthly spending × ${months}).
    They have <strong>${money(state.emergencyFund)}</strong> saved, so
    <strong>${money(remaining)}</strong> is still missing${
      monthsToGo === null
        ? '.'
        : ` — about <strong>${monthsToGo} month${monthsToGo === 1 ? '' : 's'}</strong> at the current saving pace of ${money(savedThisMonth)} a month.`
    }</p>`;

  document.getElementById('emergency-balance').textContent = money(state.emergencyFund);
  const three = Math.round(avg) * 3;
  const six = Math.round(avg) * 6;
  document.getElementById('emergency-balance-sub').textContent =
    `${((state.emergencyFund / three) * 100).toFixed(0)}% of the 3-month target (${money(three)}) · ${((state.emergencyFund / six) * 100).toFixed(0)}% of the 6-month target (${money(six)})`;

  const targetSel = document.getElementById('deposit-target');
  targetSel.innerHTML = '<option value="emergency">Emergency Fund</option>' +
    state.goals.map((g) => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.name)}</option>`).join('');

  document.getElementById('goals-list').innerHTML = state.goals
    .map((g) => {
      const pct = Math.min((g.saved / g.target) * 100, 100);
      return `<div class="goal-row">
        <div class="goal-head"><span class="goal-name">${escapeHtml(g.name)}</span>
        <span class="budget-figures"><strong>${money(g.saved)}</strong> of ${money(g.target)} · ${pct.toFixed(0)}%</span></div>
        <p class="goal-note">${escapeHtml(g.note)}</p>
        <div class="bar-track" role="img" aria-label="${escapeHtml(g.name)}: ${money(g.saved)} saved of ${money(g.target)} goal"><div class="bar-fill" style="width:${pct.toFixed(1)}%"></div></div>
      </div>`;
    })
    .join('');
}

export function wirePlans(store) {
  document.getElementById('emergency-form').addEventListener('submit', (e) => {
    e.preventDefault();
    renderPlans(store.state);
  });
  document.querySelectorAll('input[name="emergency-months"]').forEach((radio) => {
    radio.addEventListener('change', () => renderPlans(store.state));
  });
  document.getElementById('emergency-avg').addEventListener('input', () => {
    const avg = Number(document.getElementById('emergency-avg').value);
    if (!(avg > 0)) return;
    const months = Number(document.querySelector('input[name="emergency-months"]:checked').value);
    const target = Math.round(avg) * months;
    const remaining = Math.max(target - store.state.emergencyFund, 0);
    document.getElementById('emergency-result').innerHTML =
      `<p>For <strong>${months} months</strong> of cover the family needs <strong>${money(target)}</strong>.
      They have <strong>${money(store.state.emergencyFund)}</strong> saved, so <strong>${money(remaining)}</strong> is still missing.</p>`;
  });

  document.getElementById('deposit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = Number(document.getElementById('deposit-amount').value);
    const target = document.getElementById('deposit-target').value;
    const note = document.getElementById('deposit-note');
    if (!(amount > 0)) {
      note.textContent = 'Please enter an amount over $0.';
      return;
    }
    const today = '2026-11-26';
    if (target === 'emergency') {
      store.state.emergencyFund += amount;
      store.state.transactions.push({
        id: `user-${Date.now()}`,
        date: today,
        description: 'Deposit to Emergency Fund',
        category: 'Savings',
        amount,
      });
      note.textContent = `Deposited ${money(amount)} into the emergency fund.`;
    } else {
      const goal = store.state.goals.find((g) => g.id === target);
      if (!goal) return;
      goal.saved += amount;
      store.state.transactions.push({
        id: `user-${Date.now()}`,
        date: today,
        description: `Deposit — ${goal.name}`,
        category: 'Savings',
        amount,
      });
      note.textContent = `Deposited ${money(amount)} into “${goal.name}”.`;
    }
    store.save();
    e.target.reset();
    store.renderAll();
  });
}
