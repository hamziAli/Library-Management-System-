# Usability Testing Kit & Protocol — LibraNest

Use this kit with **3–5 participants** to evaluate the application and collect empirical data for your IEEE report.

## 1. Consent Script (Read Aloud)
> "Thank you for helping us test LibraNest. We are testing the software, not you — there are no wrong answers. We will observe how you complete tasks and measure task time and ease ratings via Study Mode. You can pause or stop at any time."

## 2. How to Run Study Mode In-App
1. Open the app with `?study=1` (e.g. `http://localhost:5173/signin?study=1`) or go to **Settings › Study mode › Show floating Study panel**.
2. Set the **Participant ID** (`P1`, `P2`, `P3`, `P4`, `P5`).
3. Click **Start** on each task (`T1`–`T8`), let the participant complete it while thinking aloud, then click **Done** (or **Give up**).
4. Ask the participant to click the **SEQ (1–7)** rating immediately after each task.
5. After `T8`, open **Settings › Study mode** and have the participant complete the 10-item **SUS questionnaire** (score is computed automatically).
6. Click **Export CSV** and save as `P1_study.csv`..`P5_study.csv`.

## 3. Participant Tasks (`T1`–`T8`)

| ID | Role | Task Prompt | Success Criterion | Target |
|---|---|---|---|---|
| T1 | Librarian | Sign in as the demo librarian. | Dashboard reached | 15 s |
| T2 | Librarian | A student asks whether *Pride and Prejudice* is available and where it is. Find out. | Reports availability & Shelf C-02 | 20 s |
| T3 | Librarian | Issue *Pride and Prejudice* to Sara Khan (blocked by overdue book). | Understands block & resolves via Return or Override | 60 s |
| T4 | Librarian | Return `LN-00102-1` and `LN-00087-2` and collect any fine. | Batch completed with fine handled | 45 s |
| T5 | Librarian | Add a new book: ISBN `978-0-26-203384-8` (or scan), Title, Author, 2 copies, Shelf `D-04`. | Book added | 90 s |
| T6 | Librarian | Find which members have overdue books and send reminders. | Reminders sent | 40 s |
| T7 | Any | Increase the text size to Large or Extra large. | Text size ≥ Large | 20 s |
| T8 | Member | Sign in as Hamza, renew *Dune* and reserve *Atomic Habits*. | Both actions succeed | 45 s |

## 4. Usability Results Table Template (for IEEE Report)

| Participant | Profile | T1 (s) | T2 (s) | T3 (s) | T4 (s) | T5 (s) | T6 (s) | T7 (s) | T8 (s) | SUS Score |
|---|---|---|---|---|---|---|---|---|---|---|
| P1 | Staff / Desk | | | | | | | | | |
| P2 | Non-CS Student | | | | | | | | | |
| P3 | CS Student | | | | | | | | | |
| P4 | Mobile User | | | | | | | | | |
| **Average** | — | | | | | | | | | |
