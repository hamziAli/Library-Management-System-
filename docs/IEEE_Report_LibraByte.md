# CS372 – Human Computer Interaction & UI Graphics
# Semester Project Report (IEEE Format)

---

## Front Cover

- **Project Title:** LibraByte — Library Management System (HCI-Driven Frontend Design & Analysis)
- **Course:** CS372 – Human Computer Interaction & UI Graphics
- **Group Members:**
  1. `[Student Name 1]` — `[Reg. No. / Roll No.]`
  2. `[Student Name 2]` — `[Reg. No. / Roll No.]`
  3. `[Student Name 3]` — `[Reg. No. / Roll No.]`
  4. `[Student Name 4]` — `[Reg. No. / Roll No.]` *(remove if 3-member group)*
- **Instructor:** `[Instructor Name]`
- **Submission Date:** 14 December 2026
- **Repository:** `https://github.com/hamziAli/Library-Management-System-.git`

---

## Abstract

Manual and legacy library circulation workflows frequently suffer from slow counter processing, poor visibility of book availability, unprevented borrowing rule errors, and a lack of self-service tools for students. This report presents the design, implementation, and usability evaluation framework of **LibraByte**, a responsive, frontend-first Library Management System developed for CS372. Rather than prioritizing backend complexity, LibraByte applies Human-Computer Interaction (HCI) theory—including Shneiderman's Eight Golden Rules, Norman's Design Principles, Nielsen's Ten Heuristics, Dix's usability principles, Fitts' Law, Gestalt grouping, Keystroke-Level Modeling (KLM), and WCAG 2.1 AA accessibility—across 13 interactive views and 6 global overlays built with React, Vite, and a client-side Model-View-Controller (MVC) architecture. The interface pairs a calm editorial aesthetic with role-based workspaces for circulation librarians and student/faculty members, dual novice-wizard and expert-scanner workflows, reversible actions via an Undo stack, and an integrated Usability Study Mode for empirical evaluation.

---

## I. Introduction

### A. Project Overview
University and departmental libraries serve high volumes of daily visitors during peak transitions between lectures. While the physical library relies on structured shelving and clear signage, the software tools used at circulation desks often create friction through dense layouts, code-driven inputs, and silent rule failures. **LibraByte** addresses these usability gaps through an interactive web application focused on interface clarity, error prevention, responsiveness, and accessibility.

### B. Problem Statement
Conventional paper registers, spreadsheets, and legacy desktop library portals exhibit five recurring usability breakdowns:
1. **Slow Desk Circulation:** Staff must cross-reference separate book and borrower records during peak queues.
2. **Low Status Visibility:** Neither staff nor students can immediately verify whether a specific copy is on the shelf, on loan, overdue, or held for another reader.
3. **Preventable Human Errors:** Manual due-date calculation, missed overdue blocks, uncollected fines, and duplicate ISBN entries occur frequently without system constraints or undo support.
4. **Absence of Student Self-Service:** Students cannot remotely verify shelf locations, renew active loans, or reserve borrowed titles, increasing counter congestion.
5. **Steep Learning Curves:** Legacy interfaces rely on memory recall of codes rather than recognition, causing anxiety for new staff members.

### C. Project Objectives
To address the above issues, LibraByte targets five measurable usability objectives:
- **O1 (Learnability):** A first-time librarian completes a standard book issue without external help in ≤ 45 s with ≥ 90% task success.
- **O2 (Efficiency):** An experienced librarian completes a book issue via keyboard shortcuts and barcode scanning in ≤ 10 s (KLM prediction: 7.31 s).
- **O3 (Findability):** A student verifies book availability and physical shelf location in ≤ 20 s with ≥ 95% success.
- **O4 (Error Control):** Maintain ≤ 0.5 errors per task, with all reversible errors recoverable via inline guidance or Undo.
- **O5 (Satisfaction):** Achieve a System Usability Scale (SUS) score ≥ 80 across participant testing.

---

## II. Problem Analysis

### A. Analysis of the Current Library Workflow
Observing campus library desks reveals a strong mismatch between human cognitive capabilities and legacy tools. Staff must remember borrowing quotas (e.g., 3 books for students vs. 5 for faculty), compute Sunday-adjusted due dates manually, and calculate daily late fines under queue pressure. Under high cognitive load, both **slips** (selecting the wrong borrower or copy) and **mistakes** (issuing to a member with overdue items) become likely. Meanwhile, students frequently walk to the library only to discover that all copies of a required textbook are checked out.

### B. Proposed Solution
LibraByte resolves these breakdowns using a **role-tailored, browser-based interface** backed by an offline-capable client-side MVC Model (`localStorage` persistence with relative date seeding):
- **Librarian Workspace:** Provides a status-first Dashboard, a Smart Search Catalogue, a 3-step guided Issue Wizard (alongside a keyboard/scanner fast path), a batch Scan-to-Return workflow with automatic fine computation, and Member Account management.
- **Member Portal ("My Library"):** Offers a mobile-first home screen displaying due-date progress bars, one-tap renewals with explicit block explanations, reservation queue positions, and a searchable catalogue displaying exact shelf and floor locations.

### C. Scope and Constraints
LibraByte implements full frontend interactivity—catalogue CRUD, issue, return, renew, reserve, fines, member management, accessibility customization, command palette, help center, and usability logging—without requiring a remote database server. Real email/SMS gateways, online payment processing, and multi-branch inventory sync are intentionally outside scope and documented as future extensions.

---

## III. User Analysis

### A. Target User Groups and Behavioural Variables
Three primary user segments were identified and analyzed across five behavioural dimensions:

| Behavioural Variable | Circulation Staff | Undergraduate Student | Faculty / Senior Assistant |
|---|---|---|---|
| **Activities** | Issues/returns 40–120 books/day; catalogs new stock | Searches 2–3×/week; borrows 1–3 books | Borrows long-term; performs batch desk operations |
| **Attitudes** | Seeks reliability; fears irreversible mistakes | Impatient; expects mobile-friendly speed | Values efficiency and minimal clutter |
| **Aptitudes** | Moderate desktop literacy; strong rule knowledge | High mobile and web fluency | Mixed; power users prefer keyboard speed |
| **Motivations** | Reduce counter queues; avoid fine disputes | Confirm shelf availability before visiting | Fast batch processing and advance holds |
| **Skills** | Moderate typing; uses USB barcode scanner | Fast mobile touch navigation | Proficient keyboard shortcut usage |

### B. User Personas
1. **Primary Persona — Ayesha Siddiqui (Circulation Librarian, 41):** Works on a 22" desk PC with a USB barcode scanner during noisy 1:00 pm queues. Needs large click targets, guided workflows, explicit rule displays, and safe Undo recovery.
2. **Secondary Persona — Hamza Raza (Undergraduate Student, 20):** Uses a smartphone between classes. Wants instant availability + shelf wayfinding, due-date warnings, and one-tap renewals.
3. **Expert Persona — Bilal Ahmed (Senior Library Assistant):** Processes high-volume returns and issues. Needs `Ctrl/⌘ + K` Command Palette, single-key shortcuts (`I`, `R`, `N`), and scanner auto-advance without obstructing Ayesha's guided interface.

### C. User Requirements
- **Functional Requirements:** Role-based Sign In (`FR1`), Live KPI Dashboard (`FR2`), Catalogue Search & Filters (`FR3`), Copy-level Book Details (`FR4`), Rule-validated Issue (`FR5`), Batch Return with Fine Handling (`FR6`), Book Add/Edit/Soft-Delete (`FR7`), Member Management (`FR8`), Member Self-Service Portal (`FR9`), Notifications (`FR10`), Accessibility Settings (`FR11`), Contextual Help & Tour (`FR12`), Command Palette (`FR13`), Smart Search (`FR14`), Global Undo (`FR15`), Study Mode Logger (`FR16`), and Safe-Place Error Page (`FR17`).
- **Non-Functional Requirements:** Immediate feedback ≤ 100 ms (`NFR1`), WCAG 2.1 AA contrast and keyboard navigation (`NFR2`), responsive layout from 360 px to 1920 px with ≥ 44 px targets (`NFR3`), offline capability (`NFR4`), persistent `localStorage` state (`NFR5`), and consistent library terminology (`NFR6`).

### D. User Scenarios & Cognitive Task Analysis
Key scenarios drive the interface: (A) Peak-hour 12-second issue, (B) Blocked member recovery (showing Sara Khan's overdue book with direct *Go to return* or audited *Override*), (C) Mobile typo-tolerant search (*"harry poter"* → *Harry Potter*), and (D) Batch return of multiple copies with fine confirmation.

Using **Keystroke-Level Modeling (KLM)** (operators: `K = 0.28 s`, `P = 1.1 s`, `BB = 0.2 s`, `H = 0.4 s`, `M = 1.35 s`, scanner `R = 0.5 s`):
- **Novice Wizard Method:** `18.67 s` (mouse pointing + typing partial name + recognition selection + confirmation).
- **Expert Keyboard/Scanner Method:** `7.31 s` (`I` shortcut → member ID/scan → barcode scan auto-advance → `Enter`).
Supporting both paths satisfies both primary and expert personas without compromising learnability.

---

## IV. Design

### A. Information Architecture & Navigation
Navigation obeys the **Four Golden Rules**: users always see *where they are* (highlighted sidebar item with `aria-current="page"`, breadcrumbs, `document.title`), *what they can do* (one filled primary CTA per header), *where they are going* (outcome-labelled buttons like *"Issue to Hamza Raza"*), and *where they have been* (Recent Activity feed and URL-persisted catalogue filters so browser Back/Forward works naturally).

Global navigation is organized into 6 sidebar items (within Miller's `7 ± 2` working-memory limit): *Dashboard, Catalogue, Circulation, Members* (Work) and *Help, Settings* (Support). On screens `< 640 px`, member navigation switches to a 4-tab bottom bar positioned in the natural thumb zone.

### B. User Workflows & Initial Wireframes
Four core workflows were mapped prior to implementation:
1. **Issue Workflow:** Dashboard/Shortcut → Step 1 (Identify Member & Verify Eligibility) → Step 2 (Scan/Select Available Copy) → Step 3 (Review Summary & Due Date) → Commit with 8-second Undo Toast.
2. **Return Workflow:** Scan Copy Barcodes → Compute Late Days & Fines → Select Fine Resolution (*Collected now* / *Add to account*) → Complete Batch + Optional Reservation Hold Hand-off.
3. **Find & Reserve Workflow:** Search with Smart Query Chips → View Availability & Shelf/Floor → Walk to Shelf or Join Reservation Queue.
4. **Add Book Workflow:** Scan/Type ISBN → Validate Checksum & Duplicates → Enter Details with Live Cover Preview → Save or *Add book & add another*.

```text
Initial Wireframe — Issue Wizard (S06)
+---------------------------------------------------------------+
| Issue a book                                  * Ready to scan |
| (1) Member -------- (2) Book -------- (3) Confirm             |
+----------------------------------+----------------------------+
| Step 2: Which book?              | Issue Summary              |
| [ Scan barcode or search title ] | [LIBRARY CARD: Hamza Raza] |
|   * The Alchemist (2 available)  |  M-0042 | 1/3 loans used   |
|   * Dune (On loan)               |  Book: --   Due: --        |
|           [Back]      [Next ->]  |                            |
+----------------------------------+----------------------------+
```

### C. Visual Design System & Interface Designs
LibraByte employs a **Warm Editorial** visual language designed to lower visual fatigue and user anxiety:
- **Color Palette (`src/styles/tokens.css`):** Warm parchment background (`#F3EFE3`), crisp white cards (`#FFFFFF`), deep forest-olive primary actions (`#2C3527`, 12.5:1 contrast on white), and warm terracotta brand highlights (`#B86B3B` / `#C47D4E`). Status indicators (`Success`, `Warning`, `Danger`, `Info`) always combine color with an icon and text label.
- **Typography:** Paired `Fraunces` serif display headings with `Inter` sans-serif UI body text (`16 px` base, `rem`-scaled, `tabular-nums` for aligned fines and IDs).
- **Layout & Spacing:** 4-pt spacing grid, 12-column responsive layout, left-aligned text labels above inputs, right-aligned numeric columns, zebra-striped tables, and generated category-coded book covers.

#### Original Interface Screenshots *(Insert 5–8 original screenshots captured from the running app)*
1. `[Insert Screenshot 1: Log in screen showing LibraByte header, role selector, and editorial book illustration]`
2. `[Insert Screenshot 2: Librarian Dashboard with KPI tiles, Needs Attention list, and Weekly Loans chart]`
3. `[Insert Screenshot 3: Catalogue grid view with Smart Search chips ("Category: Fiction", "Status: Available")]`
4. `[Insert Screenshot 4: Issue Wizard showing Sara Khan's blocked member warning and Library Card summary]`
5. `[Insert Screenshot 5: Return Books batch view showing automatic fine breakdown and fine-collection forcing function]`
6. `[Insert Screenshot 6: Add Book form with inline ISBN validation and live WYSIWYG cover preview]`
7. `[Insert Screenshot 7: Member "My Library" mobile view (360 px) with due-date progress bars and bottom tabs]`
8. `[Insert Screenshot 8: Settings & Accessibility screen demonstrating Extra-Large text scaling / High Contrast]`

---

## V. Application of HCI Principles

LibraByte embeds established HCI frameworks directly into every view:

1. **Visibility of System Status (NH1 / DR-OBS):** Availability badges (*"2 of 4 copies available"*), due-date progress bars, `"All changes saved"` persistence indicator, live search counts (`aria-live="polite"`), and stepper progress keep users continuously informed.
2. **Match Between System and Real World (NH2 / PD-MET):** Uses physical library terminology (*Issue, Return, Renew, Reserve, Shelf C-07, Floor 1*), a visual `LibraryCard` metaphor, local currency (`PKR`), and `Fri, 25 Dec 2026` date formatting.
3. **Error Prevention & Slips vs. Mistakes (SH5 / NH5 / IM-ERR):**
   - *Constraints & Validation:* Category dropdowns, copy steppers, ISBN-10/13 checksum checks, duplicate ISBN detection (*"Add copies instead"*), and file-type validation naming invalid files.
   - *Forcing Function:* Batch returns with fines > PKR 0 disable completion until staff explicitly select *Collected now* or *Add to member's account*, preventing uncollected fine lapses.
   - *Helpful Error Messages (NH9):* Errors explain both what went wrong and how to fix it (e.g., *"Sara has 1 overdue book (Sapiens, 6 days, PKR 60). New loans are paused until it's returned. [Go to return] [Override…]"*).
4. **User Control, Freedom & Reversibility (SH6 / NH3):** An 8-second Undo toast restores exact snapshots for issues, returns, renewals, reservations, additions, edits, and deletions; soft-deleted books remain restorable under *Settings › Data*.
5. **Recognition Rather Than Recall & STM Load (NH6 / SH8 / HP-STM):** Autocomplete lists recent members/books, IDs and ISBNs are chunked (`M-0042`, `978-0-06-231500-7`), the Issue summary stays visible across wizard steps, and `Ctrl/⌘ + K` Command Palette exposes actions with shortcut hints.
6. **Fitts' Law & Touch Ergonomics (HP-FITTS):** Interactive targets meet a `44 × 44 px` minimum, Dashboard primary tasks use large CTA cards, table rows are full-width clickable, and destructive buttons sit away from primary confirmations.
7. **Flexibility & Efficiency (SH2 / DF-SUB):** Guided wizards serve novices, while keyboard shortcuts (`I`, `R`, `N`, `E`, `/`), Smart Search NL parsing, and burst barcode scanning serve expert staff.
8. **Accessibility & Individual Differences (HP-IND / HP-COLOR / WCAG 2.1 AA):** Meets ≥ 4.5:1 text contrast, never relies on color alone, enforces accessible form labels via `eslint-plugin-jsx-a11y`, supports `rem`-based text scaling up to XL (`1.25×`), Dark/High-Contrast modes, Reduced Motion, and toggleable single-key shortcuts.

---

## VI. Implementation

### A. Technologies and Tools
- **Frontend Framework:** React 18 (JSX) + Vite 6 build toolchain
- **Routing:** `react-router-dom` v6 (URL-synchronized filters and Help drawer state)
- **Icons & Visualization:** `lucide-react` (1.75 px stroke icons) and `recharts` (7-day loans chart with accessible table toggle)
- **Utilities & Offline Fonts:** `date-fns` for calendar/relative dates; `@fontsource/inter` and `@fontsource/fraunces` bundled locally for offline operation
- **Quality & Testing:** ESLint 9 with `eslint-plugin-jsx-a11y`, Vitest, and React Testing Library (`jsdom`)

### B. MVC Architecture
The codebase separates concerns cleanly:
- **Model (`src/model/`):** `schema.js`, `rules.js`, `seed.js`, `selectors.js`, `history.js`, `store.jsx` (Context + reducer + `localStorage` persistence).
- **View (`src/views/`, `src/components/`, `src/layout/`):** 13 screens, `AppShell`, and 20+ token-driven reusable components (`Button`, `TextField`, `Autocomplete`, `BookCover`, `LibraryCard`, `DataTable`, `Stepper`, `Modal`, `Drawer`, `Toast`, `ProgressBar`).
- **Controller (`src/controller/`):** `smartQuery.js`, `scanner.js`, `shortcuts.js`, `useToast.jsx`, `sound.js`, and `studyLogger.jsx`.

### C. Functionalities Verified
Automated checks executed against the final codebase passed completely:
- **Accessibility & Static Lint (`npm run lint`):** 0 errors, 0 warnings across all source and test files.
- **Automated Test Suite (`npm test`):** 3 test suites, 20 tests passing—covering `R1`–`R9` and ISBN checksums (`tests/rules.test.js`), Smart Search & typo suggestions (`tests/smartQuery.test.js`), and UI flows for Demo Login, Blocked/Eligible Issue Wizard, Fine Forcing Function on Batch Return, Member Renewal, and SUS computation (`tests/issue.flow.test.jsx`).
- **Production Build (`npm run build`):** Clean Vite production bundle compiled to `dist/`.

---

## VII. Usability Testing

### A. Evaluation Procedure
LibraByte uses a mixed-methods evaluation pipeline combining early analytical reviews and empirical user testing:
1. **Cognitive Walkthrough & Heuristic Evaluation:** Group walkthrough of the *Issue a book* task against Nielsen's 10 Heuristics.
2. **Moderated Think-Aloud Testing (3–5 Participants):** Participants representing circulation staff, non-technical students, power users, and mobile readers perform 8 standardized tasks (`T1`–`T8`) via the built-in **Study Mode** panel (`?study=1` or *Settings › Study mode*).
3. **Computer Logging & Subjective Scales:** Study Mode passively records task completion time, clicks, keystrokes, validation errors, Undo usage, Help drawer opens, and route paths, followed by a Single Ease Question (SEQ, 1–7) per task and a 10-item System Usability Scale (SUS) questionnaire exported to CSV.

### B. Participant Task Suite & Results Table *(Complete with observed participant data)*

| Task ID | Role | Task Description | Target Time | Observed Avg. Time | Success Rate | Avg. SEQ (1–7) |
|---|---|---|---|---|---|---|
| **T1** | Librarian | Sign in as demo librarian | 15 s | `[__ s]` | `[__ %]` | `[__]` |
| **T2** | Librarian | Find availability & shelf of *Pride and Prejudice* | 20 s | `[__ s]` | `[__ %]` | `[__]` |
| **T3** | Librarian | Issue *Pride and Prejudice* to Sara Khan (resolve block) | 60 s | `[__ s]` | `[__ %]` | `[__]` |
| **T4** | Librarian | Return `LN-00102-1` & `LN-00087-2` and handle fine | 45 s | `[__ s]` | `[__ %]` | `[__]` |
| **T5** | Librarian | Add new book with ISBN, 2 copies, shelf `D-04` | 90 s | `[__ s]` | `[__ %]` | `[__]` |
| **T6** | Librarian | Find overdue members and send reminders | 40 s | `[__ s]` | `[__ %]` | `[__]` |
| **T7** | Any | Increase text size to Large or Extra large | 20 s | `[__ s]` | `[__ %]` | `[__]` |
| **T8** | Member | Sign in as Hamza, renew *Dune* & reserve *Atomic Habits* | 45 s | `[__ s]` | `[__ %]` | `[__]` |

- **Overall Mean SUS Score:** `[__ / 100]` *(Target ≥ 80)*

### C. Identified Issues, Feedback, and Improvements *(Populate from `docs/iteration-log.md`)*

| Issue ID | Task | User Observation / Quote | Heuristic Violated | Severity (0–4) | Improvement Implemented | Verified in Round 2? |
|---|---|---|---|---|---|---|
| U1 | `[Task]` | `[Describe real observation]` | `[e.g. NH1]` | `[0–4]` | `[Describe UI fix]` | `[Yes/No]` |
| U2 | `[Task]` | `[Describe real observation]` | `[e.g. NH6]` | `[0–4]` | `[Describe UI fix]` | `[Yes/No]` |

---

## VIII. Conclusion

### A. Project Outcomes
LibraByte demonstrates how systematic HCI design transforms routine library circulation into a predictable, accessible, and low-error experience. By separating MVC layers, unifying all styling under design tokens, and supporting both guided wizards and keyboard/scanner accelerators, the prototype satisfies all CS372 implementation and architectural requirements.

### B. Limitations
- Persistence relies on browser `localStorage` rather than a centralized multi-user backend server.
- Email/SMS reminders and issue slip printing are simulated via UI feedback.
- Physiological evaluation (such as eye-tracking scan paths) was not conducted due to hardware constraints.
- Interface chrome is currently English-only, though Urdu book titles render with `dir="auto"` and `lang="ur"`.

### C. Future Improvements
Future iterations can connect the `src/model/store.jsx` reducer actions to a REST/GraphQL backend, add full Urdu RTL interface localization, introduce a single-screen self-service entrance kiosk mode, and package the app as an installable Progressive Web App (PWA) for offline desk continuity.

---

## IX. References (IEEE Style)

[1] A. Dix, J. Finlay, G. D. Abowd, and R. Beale, *Human-Computer Interaction*, 3rd ed. Harlow, UK: Pearson Prentice Hall, 2004.

[2] D. A. Norman, *The Design of Everyday Things*, Revised and Expanded ed. New York, NY, USA: Basic Books, 2013.

[3] B. Shneiderman, C. Plaisant, M. Cohen, S. Jacobs, N. Elmqvist, and N. Diakopoulos, *Designing the User Interface: Strategies for Effective Human-Computer Interaction*, 6th ed. Boston, MA, USA: Pearson, 2016.

[4] J. Nielsen, "10 Usability Heuristics for User Interface Design," Nielsen Norman Group, 1994 (updated 2024). [Online]. Available: https://www.nngroup.com/articles/ten-usability-heuristics/

[5] International Organization for Standardization, *ISO 9241-11:2018 — Ergonomics of human-system interaction — Part 11: Usability: Definitions and concepts*, Geneva, Switzerland, 2018.

[6] World Wide Web Consortium (W3C), *Web Content Accessibility Guidelines (WCAG) 2.1*, W3C Recommendation, 2018. [Online]. Available: https://www.w3.org/TR/WCAG21/

[7] J. Brooke, "SUS: A 'quick and dirty' usability scale," in *Usability Evaluation in Industry*, P. W. Jordan, B. Thomas, B. A. Weerdmeester, and I. L. McClelland, Eds. London, UK: Taylor & Francis, 1996, pp. 189–194.

[8] CS372 Course Lecture Notes, *Human Computer Interaction & UI Graphics*, Semester Project Brief and Decks 2–14, 2026.

---

## X. Turnitin Originality Report *(Attach Signed & Stamped Copies Before Submission)*

- **Similarity Index:** `[____ %]` *(Must not exceed 19%)*
- **AI Writing Index:** `[____ %]` *(Must not exceed 19%)*
- **Librarian Verification:** `[Signature & Official Stamp]`
