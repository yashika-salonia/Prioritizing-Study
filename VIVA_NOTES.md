# Prioritizing Study — Viva Questions & Answers (Top 10)

Use these 10 concise Q&As to explain your architecture, hand-written DSA implementation, and design decisions clearly during your final-year CSE presentation.

---

### 1. Why did you write your own Hash Map instead of using JavaScript's built-in `Map` or plain objects?
**Answer:** Writing `CustomHashMap` from scratch in `src/dsa/hashMap.ts` demonstrates core data-structure mechanics directly: a polynomial rolling hash function (prime 31), collision resolution via separate chaining (bucket arrays), and dynamic resizing (doubling capacity when load factor exceeds 0.75). That keeps average insert/lookup time at **O(1)** so grouping `E` topic entries runs in **O(E)** average time.

---

### 2. Why did you choose Merge Sort over Quick Sort or Bubble Sort to rank topics?
**Answer:** Merge Sort guarantees **O(T log T)** time in the best, average, and worst cases, whereas Quick Sort can degrade to **O(T²)** on already-sorted inputs with poor pivot choice, and Bubble Sort is **O(T²)**. Merge Sort is also **stable**, meaning topics with identical average marks keep deterministic ordering, and our implementation does not mutate the original array.

---

### 3. Why is 0/1 Knapsack DP needed here instead of a Greedy algorithm?
**Answer:** A greedy strategy (picking the highest-mark topic or highest marks-per-hour ratio first) can leave leftover hours unused and miss a better combination. For example, with **6 hours left**, if Topic A takes 4h (14 marks, 3.5/h) and Topics B & C each take 3h (10 marks, 3.33/h), Greedy picks A for **14 marks**, while 0/1 Knapsack picks B + C for **20 marks**. Because you either study a topic completely (1) or skip it (0), 0/1 Knapsack DP guarantees the optimal subset.

---

### 4. Can your 0/1 Knapsack DP handle decimal average marks? Why must hours be whole numbers?
**Answer:** Yes—average marks per paper can be decimals (like `8.5` or `11.25`) because they are stored as the **values inside the DP cells** and added/compared directly. Study hours (`weight`) and hours left (`W`) must be **whole numbers** because they are used as discrete **column indices (`0..W`)** in the 2D table `dp[i][w]`.

---

### 5. What is the time and space complexity of your 0/1 Knapsack solver, and can space be optimized?
**Answer:** Time complexity is **O(T × W)** and space complexity is **O(T × W)**, where `T` is the number of topics and `W` is the remaining hours. If we only needed the maximum expected marks number, space could be reduced to **O(W)** using a 1D array iterated backwards. However, we intentionally keep the full 2D `(T + 1) × (W + 1)` table so we can **backtrack** which exact topics were selected and **display the full DP table** on the *How It Works* page.

---

### 6. How does your Hash Map handle both single-entry topic marks and multi-year PYQ marks?
**Answer:** First, we count the number of **distinct non-null exam years** across all entries (defaulting to `1` if years are left blank). For each topic, `averageMarksPerPaper = totalMarks / totalPapers`. If a student enters each syllabus topic once with its marks and no year, `totalPapers = 1`, so the marks are used directly. If they enter marks across 3 years, dividing by total papers gives the true average marks per paper so a rare one-off topic cannot outrank a topic that appears every year.

---

### 7. How do you avoid case-sensitivity duplicates like `"Deadlocks"` and `"deadlocks "`?
**Answer:** Inside `groupEntriesByTopic`, every topic name is trimmed and lowercased (`displayTopic.toLowerCase()`) before hashing into `CustomHashMap`. That ensures `"Deadlocks"` and `"deadlocks "` map to the same bucket and accumulate into one topic cleanly while keeping the clean display title.

---

### 8. How does backtracking reconstruct the "Study" and "Skip for now" lists from the DP table?
**Answer:** Starting from the bottom-right cell `dp[n][W]`, we loop `i` from `n` down to `1`. If topic `i` fits in the remaining hours and `dp[i][w]` strictly improves over `dp[i-1][w]` by matching `dp[i-1][w - hours_i] + marks_i`, we mark topic `i` as **Study** and subtract `hours_i` from `w`; otherwise we mark it **Skip for now** and move up to row `i - 1`.

---

### 9. Why did you choose `localStorage` instead of a backend database and login system?
**Answer:** Prioritizing Study is a lightweight personal exam-prep tool for one subject at a time. Keeping the app 100% client-side with `localStorage` eliminates server latency, authentication friction, and database hosting costs, works offline after loading, and still persists the student's topics, marks, completed study checklist, and study plan across browser refreshes (with an instant Reset button).

---

### 10. What are the main limitations of this model, and how do you handle them?
**Answer:** Historical topic marks do not guarantee future exam questions, and study-hour estimates are subjective. We clearly state this disclaimer in the UI, make every topic's marks and study hours editable in real time so students can test "what-if" scenarios, and show the exact DP table on the *How It Works* page so every recommendation is transparent rather than a black box.
