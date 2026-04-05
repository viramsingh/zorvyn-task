export function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export function sortTransactions(transactions, sortBy) {
  const sorted = [...transactions];

  sorted.sort((left, right) => {
    if (sortBy === "date-desc") {
      return new Date(right.date) - new Date(left.date);
    }

    if (sortBy === "date-asc") {
      return new Date(left.date) - new Date(right.date);
    }

    if (sortBy === "amount-desc") {
      return right.amount - left.amount;
    }

    if (sortBy === "amount-asc") {
      return left.amount - right.amount;
    }

    return left.description.localeCompare(right.description);
  });

  return sorted;
}

export function buildLinePath(points, width, height) {
  if (!points.length) return "";

  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = Math.max(max - min, 1);

  return points
    .map((value, index) => {
      const x = (index / (points.length - 1 || 1)) * width;
      const y = height - ((value - min) / range) * height;
      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");
}

export function buildAreaPath(points, width, height) {
  if (!points.length) return "";

  const line = buildLinePath(points, width, height);
  return `${line} L ${width} ${height} L 0 ${height} Z`;
}

export function buildSpendingBreakdown(transactions) {
  const totals = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((accumulator, transaction) => {
      accumulator[transaction.category] = (accumulator[transaction.category] || 0) + transaction.amount;
      return accumulator;
    }, {});

  const totalAmount = Object.values(totals).reduce((sum, amount) => sum + amount, 0);

  return Object.entries(totals)
    .map(([category, amount]) => ({
      category,
      amount,
      share: totalAmount ? amount / totalAmount : 0,
    }))
    .sort((left, right) => right.amount - left.amount);
}

export function getMonthlyTotals(transactions) {
  const grouped = transactions.reduce((accumulator, transaction) => {
    const month = transaction.date.slice(0, 7);
    if (!accumulator[month]) {
      accumulator[month] = { income: 0, expense: 0 };
    }

    accumulator[month][transaction.type] += transaction.amount;
    return accumulator;
  }, {});

  return Object.entries(grouped)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([month, totals]) => ({ month, ...totals, net: totals.income - totals.expense }));
}
