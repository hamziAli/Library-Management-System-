# LibraByte — Library Management System (CS372 HCI Semester Project)

**LibraByte** is a front-end-only, HCI-driven **Library Management System** designed and implemented according to the **CS372 – Human Computer Interaction & UI Graphics** project specification.

> **Important note for submission:** Rename the brand in `src/config/brand.js` if desired so your group has a distinct identity, and fill in `docs/usability-test-kit.md` and `docs/iteration-log.md` with your real 3–5 user test results for your IEEE report.

---

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`).

### Other Commands

- `npm test` — Run all Vitest unit and React Testing Library UI integration tests
- `npm run build` — Build production bundle (`dist/`)
- `npm run lint` — Run ESLint + `eslint-plugin-jsx-a11y` accessibility checks

---

## Demo Accounts

No backend is required; all data is seeded locally (`src/model/seed.js`) relative to today's date and persisted in `localStorage`.

On the **Sign in** screen (`/signin`), use the one-click **Demo librarian** or **Demo member** buttons, or sign in manually using the placeholder constant `DEMO_PASSWORD` in `src/config/demo.js`:

- **Librarian:** `ayesha@librabyte.demo` (Ayesha Siddiqui — Circulation Librarian)
- **Member:** `M-0042` or `hamza.raza@uni.edu.pk` (Hamza Raza — BS Computer Science)

---

## Key Screens Implemented (13 Screens + 6 Global Overlays)

- **S01 Sign in** (`/signin`): Role switcher, pattern formatting (`m0042` → `M-0042`), Caps Lock warning, password toggle, one-click demo logins.
- **S02 Librarian Dashboard** (`/dashboard`): Time-aware greeting, large Fitts'-law CTA cards, 4 clickable KPI tiles, Needs Attention list with inline reminders, Recent Activity with Undo, 7-day Loans chart with accessible table toggle.
- **S03 Catalogue** (`/catalogue`): Debounced search, Smart Search parser (`"available fantasy by tolkien"`, `"urdu novels"`, `"after 2010"`), removable filter chips, Did-you-mean fuzzy correction, grid/list toggle, URL-synced history.
- **S04 Book Details** (`/books/:bookId`): Copy-level actions, privacy-aware member view, chunked ISBN, similar books, progressive disclosure, soft-delete protection.
- **S05 Add / Edit Book** (`/books/new`, `/books/:bookId/edit`): ISBN-10/13 checksum + duplicate detection, live WYSIWYG cover preview, inline blur validation, error summary box.
- **S06 Issue Wizard** (`/circulation/issue`): 3-step guided wizard + barcode scanner fast path, persistent `LibraryCard` summary, blocked-member explanation + override audit modal, draft recovery banner.
- **S07 Return & Renew** (`/circulation/return`): Scan-to-return batch list, automatic fine calculation + breakdown, fine forcing function (`Collected now` / `Add to account`), reservation hold hand-off, Active loans, Overdue bulk reminders, Reservation queue reordering.
- **S08 Members & S09 Member Profile** (`/members`, `/members/:memberId`): Surname display toggle (`First Last` / `Last, First`), filter chips, Add Member drawer, loan progress bars, fine settlement.
- **S10 Settings & Accessibility** (`/settings`): Instant-apply Light/Dark/System themes, Text Size scaling (`sm`–`xl`), High Contrast, Reduce Motion, Sounds, JSON export/import, Recently Deleted restore, Study Mode & SUS scoring.
- **S11 My Library** (`/my-library`): Mobile-first member portal with due-date progress bars, one-tap Renew with block explanations, reservation queue position, and Smart Assist recommendations.
- **S12 Help Center & G5 Help Drawer** (`/help`, `?` button): Policy-synced task guides, printable shortcut sheet, replayable onboarding tour.
- **S13 Not Found** (`/error`): Safe-place navigation recovery.
- **G2 Command Palette** (`Ctrl/⌘ + K`), **G3 Onboarding Tour**, **G4 Notifications**, **G6 Usability Study Mode** (`?study=1`).

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl/⌘ + K` | Open Command Palette |
| `/` | Focus Search |
| `I` | Issue a book (Librarian) |
| `R` | Return books (Librarian) |
| `N` | New book / member (on Catalogue / Members) |
| `E` | Edit current book (Book details) |
| `G` then `D` / `C` / `M` | Go to Dashboard / Catalogue / Members |
| `?` | Show Keyboard Shortcuts modal |
| `Esc` | Close drawer, modal, or palette |
