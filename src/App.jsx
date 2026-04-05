import { useEffect, useMemo, useState } from "react";
import {
  categoryOptions,
  defaultRole,
  roleOptions,
  seedTransactions,
  trendSeries,
} from "./data";
import {
  buildAreaPath,
  buildLinePath,
  buildSpendingBreakdown,
  formatCurrency,
  formatDate,
  getMonthlyTotals,
  sortTransactions,
} from "./utils";

const storageKey = "zorvyn-finance-dashboard-state";

const colorPalette = ["#1f7a8c", "#bfdbf7", "#ff7f50", "#f2c14e", "#6a994e", "#9d4edd"];

const emptyDraft = {
  id: "",
  date: "",
  description: "",
  amount: "",
  category: categoryOptions[0],
  type: "expense",
};

function App() {
  const [transactions, setTransactions] = useState(seedTransactions);
  const [role, setRole] = useState(defaultRole);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date-desc");
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState(emptyDraft);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) return;

    try {
      const parsed = JSON.parse(saved);
      setTransactions(parsed.transactions || seedTransactions);
      setRole(parsed.role || defaultRole);
    } catch {
      window.localStorage.removeItem(storageKey);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        transactions,
        role,
      }),
    );
  }, [transactions, role]);

  const filteredTransactions = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    const filtered = transactions.filter((transaction) => {
      const matchesSearch =
        !normalizedSearch ||
        transaction.description.toLowerCase().includes(normalizedSearch) ||
        transaction.category.toLowerCase().includes(normalizedSearch);

      const matchesType = typeFilter === "all" || transaction.type === typeFilter;
      const matchesCategory =
        categoryFilter === "all" || transaction.category === categoryFilter;

      return matchesSearch && matchesType && matchesCategory;
    });

    return sortTransactions(filtered, sortBy);
  }, [transactions, search, typeFilter, categoryFilter, sortBy]);

  const overview = useMemo(() => {
    const totals = transactions.reduce(
      (accumulator, transaction) => {
        accumulator[transaction.type] += transaction.amount;
        return accumulator;
      },
      { income: 0, expense: 0 },
    );

    return {
      income: totals.income,
      expense: totals.expense,
      balance: totals.income - totals.expense,
    };
  }, [transactions]);

  const spendingData = useMemo(
    () => buildSpendingBreakdown(transactions).slice(0, 5),
    [transactions],
  );

  const monthlyTotals = useMemo(() => getMonthlyTotals(transactions), [transactions]);

  const insights = useMemo(() => {
    const topCategory = spendingData[0];
    const currentMonth = monthlyTotals[monthlyTotals.length - 1];
    const previousMonth = monthlyTotals[monthlyTotals.length - 2];
    const change = currentMonth && previousMonth ? currentMonth.net - previousMonth.net : 0;

    return [
      {
        label: "Highest spending category",
        value: topCategory
          ? `${topCategory.category} · ${formatCurrency(topCategory.amount)}`
          : "No expense data",
      },
      {
        label: "Monthly comparison",
        value:
          currentMonth && previousMonth
            ? `${change >= 0 ? "+" : "-"}${formatCurrency(Math.abs(change))} vs last month`
            : "Not enough monthly data",
      },
      {
        label: "Observation",
        value:
          overview.income > overview.expense
            ? "Cash flow is positive and operating margin is healthy."
            : "Expenses are exceeding income. Review recurring spend.",
      },
    ];
  }, [monthlyTotals, overview.expense, overview.income, spendingData]);

  const trendValues = trendSeries.map((item) => item.balance);
  const linePath = buildLinePath(trendValues, 460, 180);
  const areaPath = buildAreaPath(trendValues, 460, 180);

  function resetDraft() {
    setDraft(emptyDraft);
    setEditingId(null);
  }

  function openCreateModal() {
    resetDraft();
    setDraft({
      ...emptyDraft,
      date: new Date().toISOString().slice(0, 10),
      type: "expense",
    });
    setModalOpen(true);
  }

  function openEditModal(transaction) {
    setEditingId(transaction.id);
    setDraft({
      id: transaction.id,
      date: transaction.date,
      description: transaction.description,
      amount: String(transaction.amount),
      category: transaction.category,
      type: transaction.type,
    });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    resetDraft();
  }

  function handleSubmit(event) {
    event.preventDefault();

    const normalizedAmount = Number(draft.amount);
    if (!draft.date || !draft.description.trim() || !normalizedAmount || normalizedAmount < 0) {
      return;
    }

    const nextTransaction = {
      id: editingId || `txn-${crypto.randomUUID().slice(0, 8)}`,
      date: draft.date,
      description: draft.description.trim(),
      amount: normalizedAmount,
      category: draft.category,
      type: draft.type,
    };

    setTransactions((current) => {
      if (editingId) {
        return current.map((transaction) =>
          transaction.id === editingId ? nextTransaction : transaction,
        );
      }

      return [nextTransaction, ...current];
    });

    closeModal();
  }

  function handleResetData() {
    setTransactions(seedTransactions);
    setSearch("");
    setTypeFilter("all");
    setCategoryFilter("all");
    setSortBy("date-desc");
  }

  return (
    <div className="app-shell">
      <div className="background-orb background-orb-left" />
      <div className="background-orb background-orb-right" />

      <header className="hero">
        <div>
          <p className="eyebrow">Zorvyn Finance</p>
          <h1>Finance dashboard with role-based controls and useful signals.</h1>
          <p className="hero-copy">
            Track cash flow, inspect transactions, and surface spending patterns in a
            compact React interface.
          </p>
        </div>

        <div className="hero-actions">
          <label className="control-card">
            <span>Role</span>
            <select value={role} onChange={(event) => setRole(event.target.value)}>
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <div className="hero-badge">
            <strong>{role === "admin" ? "Admin access" : "Viewer access"}</strong>
            <span>
              {role === "admin"
                ? "Can add and edit transactions."
                : "Can inspect data but cannot change it."}
            </span>
          </div>
        </div>
      </header>

      <main className="dashboard-grid">
        <section className="panel summary-panel">
          <div className="section-head">
            <div>
              <p className="section-kicker">Overview</p>
              <h2>Financial summary</h2>
            </div>
          </div>

          <div className="summary-cards">
            <SummaryCard title="Total Balance" value={formatCurrency(overview.balance)} tone="balance" />
            <SummaryCard title="Income" value={formatCurrency(overview.income)} tone="income" />
            <SummaryCard title="Expenses" value={formatCurrency(overview.expense)} tone="expense" />
          </div>
        </section>

        <section className="panel chart-panel">
          <div className="section-head">
            <div>
              <p className="section-kicker">Trend</p>
              <h2>Balance trend</h2>
            </div>
            <span className="section-pill">6 months</span>
          </div>

          <div className="trend-chart">
            <svg viewBox="0 0 460 220" aria-label="Balance trend chart" role="img">
              <defs>
                <linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#1f7a8c" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#1f7a8c" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <g transform="translate(0, 12)">
                <path d={areaPath} fill="url(#areaFill)" />
                <path d={linePath} fill="none" stroke="#1f7a8c" strokeWidth="4" strokeLinecap="round" />
              </g>
            </svg>
            <div className="trend-labels">
              {trendSeries.map((point) => (
                <div key={point.label}>
                  <strong>{point.label}</strong>
                  <span>{formatCurrency(point.balance)}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="panel donut-panel">
          <div className="section-head">
            <div>
              <p className="section-kicker">Spending</p>
              <h2>Category breakdown</h2>
            </div>
          </div>

          <DonutChart data={spendingData} />
        </section>

        <section className="panel insights-panel">
          <div className="section-head">
            <div>
              <p className="section-kicker">Insights</p>
              <h2>What stands out</h2>
            </div>
          </div>

          <div className="insight-list">
            {insights.map((insight) => (
              <article key={insight.label} className="insight-card">
                <span>{insight.label}</span>
                <strong>{insight.value}</strong>
              </article>
            ))}
          </div>
        </section>

        <section className="panel transactions-panel">
          <div className="section-head transactions-head">
            <div>
              <p className="section-kicker">Transactions</p>
              <h2>Search, filter, and review activity</h2>
            </div>

            <div className="transaction-actions">
              <button className="ghost-button" type="button" onClick={handleResetData}>
                Reset data
              </button>
              <button
                className="primary-button"
                type="button"
                onClick={openCreateModal}
                disabled={role !== "admin"}
              >
                Add transaction
              </button>
            </div>
          </div>

          <div className="filter-grid">
            <label>
              <span>Search</span>
              <input
                type="search"
                placeholder="Search description or category"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>

            <label>
              <span>Type</span>
              <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
                <option value="all">All</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </label>

            <label>
              <span>Category</span>
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                <option value="all">All categories</option>
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>Sort</span>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                <option value="date-desc">Newest first</option>
                <option value="date-asc">Oldest first</option>
                <option value="amount-desc">Amount high to low</option>
                <option value="amount-asc">Amount low to high</option>
                <option value="description-asc">Description A-Z</option>
              </select>
            </label>
          </div>

          {filteredTransactions.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td>{formatDate(transaction.date)}</td>
                      <td>{transaction.description}</td>
                      <td>{transaction.category}</td>
                      <td>
                        <span className={`type-pill ${transaction.type}`}>{transaction.type}</span>
                      </td>
                      <td className={transaction.type === "income" ? "amount-income" : "amount-expense"}>
                        {transaction.type === "income" ? "+" : "-"}
                        {formatCurrency(transaction.amount)}
                      </td>
                      <td>
                        <button
                          className="inline-button"
                          type="button"
                          onClick={() => openEditModal(transaction)}
                          disabled={role !== "admin"}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <h3>No transactions found</h3>
              <p>Adjust the current filters or reset the dataset to see activity again.</p>
            </div>
          )}
        </section>
      </main>

      {modalOpen ? (
        <div className="modal-backdrop" role="presentation" onClick={closeModal}>
          <div className="modal-card" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <div className="section-head">
              <div>
                <p className="section-kicker">{editingId ? "Edit" : "Create"}</p>
                <h2>{editingId ? "Update transaction" : "Add transaction"}</h2>
              </div>
            </div>

            <form className="modal-form" onSubmit={handleSubmit}>
              <label>
                <span>Date</span>
                <input
                  type="date"
                  value={draft.date}
                  onChange={(event) => setDraft((current) => ({ ...current, date: event.target.value }))}
                  required
                />
              </label>

              <label>
                <span>Description</span>
                <input
                  type="text"
                  placeholder="Enter transaction name"
                  value={draft.description}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, description: event.target.value }))
                  }
                  required
                />
              </label>

              <label>
                <span>Amount</span>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="0.00"
                  value={draft.amount}
                  onChange={(event) => setDraft((current) => ({ ...current, amount: event.target.value }))}
                  required
                />
              </label>

              <label>
                <span>Category</span>
                <select
                  value={draft.category}
                  onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))}
                >
                  {categoryOptions.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>Type</span>
                <select
                  value={draft.type}
                  onChange={(event) => setDraft((current) => ({ ...current, type: event.target.value }))}
                >
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </label>

              <div className="modal-actions">
                <button className="ghost-button" type="button" onClick={closeModal}>
                  Cancel
                </button>
                <button className="primary-button" type="submit">
                  {editingId ? "Save changes" : "Create transaction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function SummaryCard({ title, value, tone }) {
  return (
    <article className={`summary-card ${tone}`}>
      <span>{title}</span>
      <strong>{value}</strong>
    </article>
  );
}

function DonutChart({ data }) {
  const radius = 74;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  if (!data.length) {
    return (
      <div className="empty-state small">
        <h3>No expense categories yet</h3>
        <p>Add expense transactions to populate the breakdown chart.</p>
      </div>
    );
  }

  return (
    <div className="donut-layout">
      <div className="donut-chart-wrap">
        <svg viewBox="0 0 220 220" aria-label="Spending breakdown chart" role="img">
          <circle cx="110" cy="110" r={radius} fill="none" stroke="#e8eef2" strokeWidth="24" />
          {data.map((segment, index) => {
            const dash = segment.share * circumference;
            const offset = circumference - cumulative;
            cumulative += dash;

            return (
              <circle
                key={segment.category}
                cx="110"
                cy="110"
                r={radius}
                fill="none"
                stroke={colorPalette[index % colorPalette.length]}
                strokeWidth="24"
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={offset}
                transform="rotate(-90 110 110)"
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        <div className="donut-center">
          <strong>{formatCurrency(data.reduce((sum, item) => sum + item.amount, 0))}</strong>
          <span>Total spend</span>
        </div>
      </div>

      <div className="legend-list">
        {data.map((segment, index) => (
          <div className="legend-item" key={segment.category}>
            <span className="legend-dot" style={{ backgroundColor: colorPalette[index % colorPalette.length] }} />
            <div>
              <strong>{segment.category}</strong>
              <span>
                {formatCurrency(segment.amount)} · {(segment.share * 100).toFixed(0)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
