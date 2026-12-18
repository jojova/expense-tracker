# Expense Tracker

Full-stack personal finance app for tracking income and expenses, built as a React + TypeScript SPA backed by a serverless NestJS API, AWS DynamoDB, and Firebase Authentication.

## Tech Stack

- **Frontend (`frontend/`)**: React 19, TypeScript, Vite, Tailwind CSS v4, DaisyUI, React Router, TanStack Query, Jotai, Recharts, Firebase Auth
- **Backend (`backend/`)**: NestJS 11, TypeScript, AWS SDK (DynamoDB), Firebase Admin SDK, Serverless Framework (AWS Lambda)

## Core Features

- **Authentication**: Google sign-in via Firebase Auth; backend endpoints are protected by `FirebaseAuthGuard` verifying Firebase ID tokens.
- **Transaction Management**: Create, edit, delete, and filter income/expense transactions by month, year, and category.
- **Analytics**: Interactive category totals and trend visualizations built with Recharts.

## Screenshots

| Home | Add Transaction |
| --- | --- |
| ![Home](docs/home.png) | ![Add Transaction](docs/add-transaction.png) |

| Spending Breakdown | Daily Trend |
| --- | --- |
| ![Spending Breakdown](docs/spending-breakdown.png) | ![Daily Trend](docs/daily-trend.png) |

## Project Structure

```text
.
├── backend/
│   ├── src/
│   │   ├── auth/           # Firebase Admin SDK & auth guard
│   │   ├── models/         # Transaction model
│   │   └── transactions/   # REST controller, service (DynamoDB), module
│   └── serverless.yaml     # AWS Lambda deployment config
└── frontend/
    └── src/
        ├── pages/          # Home, Add/Edit Transaction, Analysis
        ├── components/     # Navbar, cards, pickers, filters, charts
        ├── context/        # Firebase Auth context
        └── service/        # Authenticated API client
```

## Quick Start

### Backend

```bash
cd backend
npm install
npm run start:dev   # runs on PORT (default 3000)
```

### Frontend

```bash
cd frontend
npm install
npm run dev         # runs on http://localhost:5173
```
