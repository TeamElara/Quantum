# One Month homepage and Quantum in Four

Open `index.html` in a browser for the One Month homepage replica. Its styles, fonts, and artwork are included locally in `one-month-assets`. Course, account, and footer links use the original site.

## Quantum prototype

Team Elara's hackathon prototype for a four-week introduction to quantum computing. The homepage lists the courses. Quantum Computing Foundations has a dedicated syllabus and a playable Week 1 lesson. Weeks 2–4 describe the planned curriculum.

Open `quantum.html` in a browser for the quantum prototype. It runs locally without a build step, sign-in, or external API.

## Demo

1. Choose **Get started**, open the first lesson, and measure the empty circuit. All 100 runs should return `0`.
2. Add `X` and measure again. All 100 runs should return `1`.
3. Reset and add `H`. The expected probabilities are 50% for each outcome. Sampled counts will usually vary.
4. Add another `H`. All runs should return `0` again. Answer the quick check to mark Week 1 complete in that browser.

The lab simulates one ideal qubit with X and H gates. Each run starts with a fresh qubit in `|0⟩`.
