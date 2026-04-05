export const seedTransactions = [
  { id: "txn-001", date: "2026-04-04", description: "Payroll deposit", amount: 5200, category: "Salary", type: "income" },
  { id: "txn-002", date: "2026-04-03", description: "Office rent", amount: 1250, category: "Housing", type: "expense" },
  { id: "txn-003", date: "2026-04-02", description: "Meta ads campaign", amount: 340, category: "Marketing", type: "expense" },
  { id: "txn-004", date: "2026-04-01", description: "Client retainer", amount: 2400, category: "Consulting", type: "income" },
  { id: "txn-005", date: "2026-03-30", description: "Team lunch", amount: 92, category: "Food", type: "expense" },
  { id: "txn-006", date: "2026-03-29", description: "Cloud hosting", amount: 184, category: "Software", type: "expense" },
  { id: "txn-007", date: "2026-03-27", description: "Freelance payout", amount: 980, category: "Operations", type: "expense" },
  { id: "txn-008", date: "2026-03-25", description: "Affiliate payout", amount: 780, category: "Other Income", type: "income" },
  { id: "txn-009", date: "2026-03-22", description: "Laptop accessories", amount: 146, category: "Equipment", type: "expense" },
  { id: "txn-010", date: "2026-03-20", description: "Refund from vendor", amount: 120, category: "Refund", type: "income" },
  { id: "txn-011", date: "2026-03-18", description: "Insurance payment", amount: 265, category: "Insurance", type: "expense" },
  { id: "txn-012", date: "2026-03-15", description: "Subscription revenue", amount: 1640, category: "Subscriptions", type: "income" },
];

export const defaultRole = "viewer";

export const roleOptions = [
  { value: "viewer", label: "Viewer" },
  { value: "admin", label: "Admin" },
];

export const categoryOptions = [
  "Salary",
  "Consulting",
  "Subscriptions",
  "Other Income",
  "Refund",
  "Housing",
  "Marketing",
  "Food",
  "Software",
  "Operations",
  "Equipment",
  "Insurance",
];

export const trendSeries = [
  { label: "Nov", balance: 9600 },
  { label: "Dec", balance: 11200 },
  { label: "Jan", balance: 10850 },
  { label: "Feb", balance: 12480 },
  { label: "Mar", balance: 13820 },
  { label: "Apr", balance: 15460 },
];
