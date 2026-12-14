# My Ledger

A simple personal ledger for tracking income and expenses in euro. Everything runs and stays in your browser: transactions are saved to localStorage, so there is no account, no server, and nothing leaves your device.

## What it does

- Shows total balance, total income and total expenses
- Lists transactions with category, description and date
- Add a transaction: income or expense, an amount, a category from a fixed list (salary, freelance, food, transport, utilities, and so on), and a description
- Delete a transaction
- Saves automatically to the browser's localStorage
- Seeds five example transactions on first run so the app isn't empty

## Limitations

- Amounts are always shown in euro (en-IE formatting); there is no currency setting
- New transactions are dated today; you can't pick a date
- No editing, no export or import, and no sync between devices or browsers
- Clearing the browser's site data deletes the ledger

## Tech stack

- React 18, TypeScript, Vite (SWC)
- Tailwind CSS with shadcn/ui (Radix primitives)
- react-router-dom, date-fns, lucide-react
- Vitest and Testing Library for tests

## Development

Requires Node.js and npm.

```sh
npm install
npm run dev
```

The dev server runs on http://localhost:8080.

Other scripts:

```sh
npm run build    # production build
npm run preview  # preview the production build
npm run lint     # ESLint
npm run test     # Vitest
```
