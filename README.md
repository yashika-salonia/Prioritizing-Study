# Prioritizing Study

**Prioritizing Study** is a client-side web application for students to enter syllabus topics and their marks from previous year question papers, rank which topics carry the highest marks, and generate an optimal study plan for the remaining hours before an exam.

## Features

1. **Home**: Explains the problem, walks through the 3-step workflow, and offers **Add topics & marks** and **Try sample data** (Operating Systems, 2022–2024).
2. **Add Topics**: Add syllabus topics and marks directly (with an optional exam year when combining multiple papers) and view the live grouped topic list.
3. **Review**: Editable table for `Syllabus Topic`, `Marks`, and optional `Year`.
4. **Plan**: Enter whole-number study hours per topic and total hours left to see **Study** (with interactive completion checkboxes to track finished topics), **Skip for now**, expected marks, and a ranked topic bar chart.
5. **How It Works**: Explains all three hand-written DSA algorithms, their time/space complexities, and displays the live filled 0/1 Knapsack DP table for the current data.
6. **Local Persistence**: Automatically saves your topics, marks, and study hours in `localStorage` with an in-app **Reset** button. No backend, database, or login required.

## Hand-Written DSA (`src/dsa/`)

All core algorithms are implemented from scratch with zero DSA libraries:

| Algorithm | File | Purpose | Time Complexity | Space Complexity |
| :--- | :--- | :--- | :--- | :--- |
| **Hash Map** (Separate Chaining) | `src/dsa/hashMap.ts` | Group entries by syllabus topic, count distinct years, and sum marks | `O(1)` avg lookup/insert, `O(E)` total | `O(E + T)` |
| **Merge Sort** | `src/dsa/mergeSort.ts` | Rank topics by average marks per paper (stable) | `O(T log T)` (best, avg, worst) | `O(T)` |
| **0/1 Knapsack DP** | `src/dsa/knapsack.ts` | Choose topics maximizing expected marks within `W` hours | `O(T × W)` | `O(T × W)` |

*`E` = number of topic entries, `T` = unique topics, `W` = whole hours left.*

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, TypeScript
- **Storage**: Browser `localStorage` (no database, API keys, or login)

## Run Locally

```bash
npm install
npm run test   # Runs unit tests for Hash Map, Merge Sort, and 0/1 Knapsack DP
npm run dev    # Starts Vite on http://localhost:3000
```

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import the repository in Vercel (framework preset: **Vite**).
3. Deploy — no environment variables or backend setup required.

## Disclaimer

- **Past papers do not guarantee future questions.** Expected marks reflect historical averages from the topic marks you enter, not exam predictions.
