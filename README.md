# My Ledger

A simple personal ledger for tracking income and expenses in euro. Everything runs and stays in your browser: transactions are saved to localStorage, so there is no account, no server, and nothing leaves your device.

[Open My Ledger](https://tidy-tally-trail.lovable.app)

## Screenshots

![My Ledger dashboard with euro balances and five example transactions](./sample-ledger.png)

Captured with the built-in example transactions, not personal financial data.

## What it does

- Total balance, total income and total expenses (all time), plus income, expenses and net for the current month
- Add, edit and delete transactions, with undo on delete
- Pick any date for a transaction, not just today
- Categories for income (salary, freelance, investment, gift, other) and expenses (food, transport, utilities, entertainment, shopping, healthcare, other)
- Transactions grouped by month, each month labelled with its net
- Search descriptions, filter by type and category; the filtered count and net are shown
- Backup to a JSON file, import a backup (replaces the current ledger), and export CSV for spreadsheets
- Light and dark mode, following your device by default
- Keyboard shortcut: press `N` to add a transaction
- Starts empty. Example transactions are one click away if you want to look around first

Amounts accept both `12.50` and `12,50`, and are rounded to whole cents so totals never drift.

## Your data

- Stored in the browser's localStorage under `my-ledger:transactions:v1`, on this device only
- Open tabs stay in sync
- Clearing the browser's site data deletes the ledger, so download a JSON backup now and then. Importing a backup replaces the current ledger and reports any invalid entries it skipped
- If saved data cannot be read, the app starts empty, shows a warning, and keeps the unreadable data aside under `my-ledger:transactions:corrupt-backup` instead of overwriting it

## Limitations

- Amounts are always shown in euro (en-IE formatting); there is no currency setting
- One ledger per browser profile; no accounts, no sync between devices except by backup file
- No recurring transactions, budgets or charts yet

## Tech stack

- React 18, TypeScript, Vite (SWC)
- Tailwind CSS with shadcn/ui (Radix primitives)
- react-router-dom, date-fns, lucide-react, next-themes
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
npm run build      # production build into dist/
npm run preview    # preview the production build
npm run lint       # ESLint
npm run typecheck  # TypeScript, no emit
npm run test       # Vitest
```

## Deploying

It is a static site. `npm run build` produces `dist/`, which any static host can serve. There are no environment variables and no backend to configure.

## Architecture

```mermaid
flowchart TD
    A["React ledger view: forms, filters and totals"] --> B["useLedger: transaction state and updates"]
    B --> C["ledger-io: validate and convert stored transactions"]
    C <-->|"Save on the current device"| D["Browser localStorage"]
    B <-->|"User-controlled transfer"| E["JSON backup and restore; CSV export"]
```

## Local setup

```mermaid
flowchart TD
    A["Node.js and npm"] --> B["npm ci"]
    B --> C["npm run dev: local ledger"]
    B --> D["npm run test"]
    B --> E["npm run build: static dist output"]
```
