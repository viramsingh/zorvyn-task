# Finance Dashboard UI

A React + Vite finance dashboard built for the assignment brief. It focuses on clean information hierarchy, responsive layout, frontend-only role simulation, and well-contained client-side state.

## Features

- Dashboard overview with total balance, income, and expenses
- Time-based visualization using an SVG balance trend chart
- Categorical visualization using a donut-style spending breakdown
- Transactions table with search, filtering, and sorting
- Frontend role switcher:
  - `Viewer` can inspect data
  - `Admin` can add and edit transactions
- Insights section with highest spending category, monthly comparison, and a simple observation
- Empty states for missing transaction/chart data
- Local storage persistence for transactions and selected role
- Responsive layout for desktop and mobile widths

## Tech Stack

- React
- Vite
- Plain CSS

## Getting Started

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

## Project Structure

```text
src/
  App.jsx
  data.js
  main.jsx
  styles.css
  utils.js
```

## Approach

- Built the app as a single-page React dashboard with local state managed from the top-level `App` component.
- Kept charts dependency-free by rendering them with SVG, which makes the solution lightweight and easy to review.
- Used mock financial data and simple derived selectors for summary metrics, insights, category spend, and filtered/sorted transactions.
- Simulated RBAC behavior entirely in the frontend, as requested by the assignment.

## Assumptions

- Currency is displayed in USD for consistency.
- The dashboard is evaluation-focused, so data comes from mocked transactions rather than an API.
- Editing and creation are limited to admins in the UI, while viewers remain read-only.
