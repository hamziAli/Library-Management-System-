# HCI Principles Traceability Map — LibraNest

This appendix maps course HCI principles directly to implemented views and components for report writing and Viva defense.

## 1. Global Architecture & Design System
- **MVC Separation (Deck 9):**
  - **Model (`src/model/`):** `schema.js`, `rules.js` (pure business rules R1–R9), `seed.js`, `selectors.js`, `history.js`, `store.jsx` (Context + `useReducer` + `localStorage`).
  - **View (`src/views/` & `src/components/`):** Presentational components styled exclusively via CSS custom properties (`src/styles/tokens.css`, `themes.css`).
  - **Controller (`src/controller/`):** `smartQuery.js`, `scanner.js`, `shortcuts.js`, `useToast.jsx`, `studyLogger.jsx`, `sound.js`.

## 2. Screen-by-Screen Principle Mapping

| Screen | File | Applied HCI Principles |
|---|---|---|
| **G1 AppShell** | `src/layout/AppShell.jsx` | `NAV-1..4`, `NH1`, `SH1`, `NH4`, `DL-CON`, `HP-STM` (6 nav items), `PAT-SAFE`, `NO7`, `HP-FITTS` (44px sidebar items), `DF-MT` (non-blocking help drawer) |
| **S01 Sign in** | `src/views/SignIn/SignIn.jsx` | `HP-EMO`, `NH8`, `NO5`, `NH5` (ID normalization, Caps Lock alert), `NH9` (preserves typed email on error), `DF-SUB`, `NO1`, `AFF` |
| **S02 Dashboard** | `src/views/Dashboard/Dashboard.jsx` | `NH1`, `DR-OBS`, `HP-FITTS` (large CTA cards), `SH2`, `NO1`, `NAV-4`, `DL-SYN`, `NO4`, `HP-GESTALT`, `HP-COLOR`, `LAY-ALN`, `PD-AGENT` |
| **S03 Catalogue** | `src/views/Catalogue/Catalogue.jsx` | `NH6`, `HP-RR`, `NH1`, `NH2`, `PD-MET`, `DF-SUB`, `NH7`, `IM-ERR`, `NH9`, `CM-MM` (URL query state), `HP-GESTALT`, `PD-DM` |
| **S04 Book Details** | `src/views/BookDetails/BookDetails.jsx` | `NO4`, `NH8`, `PAT-DISCLOSE`, `NH2`, `NH5` (delete guard), `PD-HYP`, `HP-STM` (chunked ISBN) |
| **S05 Add/Edit Book** | `src/views/BookForm/BookForm.jsx` | `NO5`, `NH5` (ISBN checksum & duplicate detection), `NH9`, `PD-DM` (live cover preview), `LAY-GRP`, `LAY-ORD`, `SH4`, `US-CSH`, `SH6`, `NH8` |
| **S06 Issue Wizard** | `src/views/Issue/Issue.jsx` | `US-WIZ`, `PAT-WIZ`, `NO2`, `SH2`, `NH7`, `DF-SUB`, `SH8`, `HP-STM` (persistent LibraryCard), `NO1`, `NH5`, `NH9`, `DR-REC`, `SH4`, `SH6`, `IM-GULF`, `DF-TM`, `HP-GESTALT` |
| **S07 Return & Renew** | `src/views/Return/Return.jsx` | `SH2`, `NH7`, `IM-ERR` (fine forcing function), `NH1`, `LAY-ALN`, `NH9`, `HP-GESTALT` (batch common fate), `DF-TM`, `SH6` |
| **S08 Members** | `src/views/Members/Members.jsx` | `LAY-ALN` (Last, First toggle & right-aligned numbers), `NH6`, `DF-MT`, `NO1`, `NH5`, `SH2` |
| **S09 Member Profile** | `src/views/MemberProfile/MemberProfile.jsx` | `PD-MET` (LibraryCard), `NH1`, `HP-GESTALT` (progress bars), `NH9`, `DR-REC`, `NO4` |
| **S10 Settings** | `src/views/Settings/Settings.jsx` | `DF-CUST`, `HP-IND`, `PD-DM` (instant apply + live preview), `NO6` (type RESET), `SH6`, `L10N` |
| **S11 My Library** | `src/views/MyLibrary/MyLibrary.jsx` | `NH1`, `HP-GESTALT`, `ID-PHYS` (mobile bottom tabs), `HP-FITTS`, `NH9`, `PD-AGENT`, `US-ASSIST`, `NH8` |
| **S12 Help Center** | `src/views/Help/Help.jsx` | `US-QR`, `US-TASK`, `US-FULL`, `US-TUT`, `NH10` |
| **S13 Not Found** | `src/views/NotFound/NotFound.jsx` | `PAT-SAFE`, `NH9`, `HP-EMO`, `NH2` |
