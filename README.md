# SplitSmart v2 — fully dynamic

React + Vite, no backend. Everything is stored in the browser's LocalStorage (`splitsmart-v2`).

## Features
- Multiple groups: create (name + members), switch, rename, delete
- Members: add, edit (rename), delete — names are looked up by ID, so a rename updates all old expenses and payments instantly
- Expenses: add / edit / delete, with date
- Equal split (choose which members take part) or custom split (live "remaining" check, "Fill equally")
- Settlements: smart minimum-transaction suggestions, "Mark paid", manual payments, undo
- Money maths in paise (no floating-point drift; odd paise are distributed fairly)
- Dark mode, responsive; data from the old v1 app is migrated automatically

## Run
```
npm install
npm run dev
```
Build: `npm run build` (Vercel: Vite preset, output `dist`).
