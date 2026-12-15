<div align="center">

# 📚 LibraByte

### Library Management System

A front-end-only, HCI-driven library management system built for **CS372 – Human Computer Interaction & UI Graphics** at GIK Institute.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Tested%20with-Vitest-6E9F18?logo=vitest&logoColor=white)
![License](https://img.shields.io/badge/License-Academic-blue)

</div>

---

## ✨ Overview

LibraByte is a complete library circulation system that runs entirely in the browser — no backend required. All data is seeded locally relative to today's date and persisted in `localStorage`, so the catalogue, loans, fines, and reservations always feel alive.

It serves two roles:

- **Librarian** — dashboard, catalogue management, issue/return circulation, member management
- **Member** — a mobile-first personal portal with loans, renewals, reservations, and recommendations

Every screen is designed around named HCI principles (Nielsen's heuristics, Fitts's law, recognition over recall, error prevention, accessibility), mapped screen-by-screen in [`docs/hci-principles-map.md`](docs/hci-principles-map.md).

## 🚀 Quick Start

```bash
git clone https://github.com/hamziAli/Library-Management-System-.git
cd Library-Management-System-
npm install
npm run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173`).

### Demo Accounts

Use the one-click **Demo librarian** / **Demo member** buttons on the sign-in screen, or sign in manually:

| Role | ID / Email |
|---|---|
| Librarian | `ayesha@librabyte.demo` |
| Member | `M-0042` or `hamza.raza@uni.edu.pk` |

The demo password is the `DEMO_PASSWORD` constant in `src/config/demo.js`.

## 🖥️ Features

**13 screens + 6 global overlays**, including:

- **Dashboard** — time-aware greeting, Fitts'-law CTA cards, clickable KPI tiles, Needs Attention list with inline reminders, recent activity with Undo, 7-day loans chart with an accessible table toggle
- **Catalogue** — debounced search with a Smart Search parser (`"available fantasy by tolkien"`, `"urdu novels"`, `"after 2010"`), removable filter chips, did-you-mean correction, grid/list toggle, URL-synced state
- **Book Details & Add/Edit** — copy-level actions, ISBN-10/13 checksum + duplicate detection, live cover preview, inline validation with error summary
- **Issue Wizard** — 3-step guided flow + barcode-scanner fast path, blocked-member explanation with override audit, draft recovery
- **Return & Renew** — scan-to-return batch list, automatic fine calculation with breakdown, reservation hold hand-off, overdue bulk reminders
- **Members** — surname display toggle, filter chips, loan progress bars, fine settlement
- **My Library** — member portal with due-date progress, one-tap renew with block explanations, reservation queue position, Smart Assist recommendations
- **Settings & Accessibility** — instant-apply Light/Dark/System themes, text-size scaling, high contrast, reduce motion, sounds, JSON export/import, recently-deleted restore
- **Help Center** — policy-synced task guides, printable shortcut sheet, replayable onboarding tour
- **Global** — command palette (`Ctrl/⌘ + K`), notifications, help drawer (`?`), voice assistant, virtual shelves, usability study mode (`?study=1`) with SUS scoring

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl/⌘ + K` | Open command palette |
| `/` | Focus search |
| `I` | Issue a book (librarian) |
| `R` | Return books (librarian) |
| `N` | New book / member |
| `E` | Edit current book |
| `G` then `D` / `C` / `M` | Go to Dashboard / Catalogue / Members |
| `?` | Keyboard shortcuts |
| `Esc` | Close drawer, modal, or palette |

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| UI | React 18, React Router 6 |
| Build | Vite 6 |
| Charts | Recharts |
| Icons / Fonts | Lucide, Fraunces + Inter (Fontsource) |
| Motion | Motion |
| Testing | Vitest, React Testing Library, jsdom |
| Linting | ESLint + jsx-a11y accessibility rules |

## 🏗️ Architecture

The codebase follows an **MVC separation**:

```
src/
├── model/       # schema, pure business rules (R1–R9), seed data,
│                # selectors, history, store (Context + useReducer + localStorage)
├── views/       # one folder per screen (Dashboard, Catalogue, Issue, …)
├── components/  # reusable presentational components
├── controller/  # smart query parser, scanner, shortcuts, toasts,
│                # study logger, ambient sound, voice assistant
├── layout/      # AppShell navigation frame
├── config/      # brand + demo account configuration
└── styles/      # design tokens and themes (CSS custom properties)
```

## 🧪 Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build |
| `npm test` | Run Vitest unit + UI integration tests |
| `npm run test:watch` | Tests in watch mode |
| `npm run lint` | ESLint + accessibility checks |

Tests cover the business rules, smart-query parser, voice assistant, and the full issue flow (`tests/`).

## 📄 Documentation

- [`docs/IEEE_Report_LibraByte.pdf`](docs/IEEE_Report_LibraByte.pdf) — IEEE-format project report
- [`docs/hci-principles-map.md`](docs/hci-principles-map.md) — HCI principle traceability, screen by screen
- [`docs/usability-test-kit.md`](docs/usability-test-kit.md) — usability testing protocol
- [`docs/iteration-log.md`](docs/iteration-log.md) — design iteration log

## 👤 Author

**Hamza Ali** — [@hamziAli](https://github.com/hamziAli)
CS372 HCI Semester Project, GIK Institute of Engineering Sciences and Technology

## 📝 License

Academic project — built for coursework at GIK Institute.
