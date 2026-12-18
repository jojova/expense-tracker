# Expense Tracker

Full-stack monorepo for tracking personal income and expenses, with Google sign-in via Firebase Authentication, transaction CRUD, and category/trend analysis.

## Tech Stack

- **Frontend (`frontend/`)**: React 19, TypeScript, Vite, Tailwind CSS v4, DaisyUI, React Router, TanStack Query, Jotai, Recharts, Firebase Auth
- **Backend (`backend/`)**: NestJS 11, TypeScript, AWS SDK (DynamoDB), Firebase Admin SDK, Serverless Framework (`@vendia/serverless-express`, AWS Lambda)

## Quick Start

### Backend

```bash
cd backend
npm install
npm run start:dev
```

Other scripts:
- `npm run build` — compile with `nest build`
- `npm run start:prod` — run `node dist/main`
- `npm run deploy` — build and run `serverless deploy --stage prod`

Required environment variables (`backend/.env`):
- `AWS_REGION_VAR`
- `AWS_ACCESS_KEY_ID_VAR`
- `AWS_SECRET_ACCESS_KEY_VAR`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`
- `PORT` (optional, defaults to `3000`)

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server runs on port `5173`.

Other scripts:
- `npm run build` — run `tsc -b && vite build`
- `npm run preview` — preview production build
- `npm run deploy` — build and deploy to Firebase Hosting (`npx firebase-tools deploy --only hosting`)

Required environment variables (`frontend/.env`):
- `VITE_API_ENDPOINT` (transactions API base URL)
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

## Project Structure

```text
.
├── backend/
│   ├── src/
│   │   ├── auth/           # FirebaseAuthGuard, FirebaseAdminService
│   │   ├── models/         # Transaction model
│   │   ├── transactions/   # TransactionsController, TransactionsService, TransactionsModule
│   │   ├── aws.config.ts
│   │   ├── main.ts
│   │   └── serverless.ts
│   └── test/
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── atoms/          # Jotai state (latestMonthAndYearAtom)
│       ├── components/     # UI components and layout
│       ├── context/        # AuthContext
│       ├── pages/          # HomePage, AddTransactionPage, EditTransactionPage, AnalysisPage, LoadingPage
│       ├── service/        # transactionServices API client
│       ├── types/          # TypeScript declarations
│       ├── App.tsx
│       └── main.tsx
└── README.md
```

## Notes

- `TransactionsService` queries a hardcoded DynamoDB table named `expense-tracker-multimodel-table`.
