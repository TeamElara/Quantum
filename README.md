# Quantum in Four

Open `index.html` directly in a browser to use Team Elara’s quantum learning prototype offline. The homepage, syllabus, profiles and lab share this file so browser storage works across views. The earlier `quantum.html` and `course.html` links still open their corresponding views.

**Sign Up** creates a browser-local username and PIN. **Log In** reopens that profile in the same browser. Signing out returns to guest progress. Profiles are a convenience for a local demo, and clearing site data removes them. All lessons are also available as a guest.

**Get started** opens Quantum Computing Foundations. Week 1 includes a working simulation and quiz. Weeks 2–4 are syllabus previews. The two additional course cards preview planned topics.

## Demo

1. Choose **Get started**, open the first lesson, and measure the empty circuit. All 100 runs should return `0`.
2. Add `X` and measure again. All 100 runs should return `1`.
3. Reset and add `H`. The expected probabilities are 50% for each outcome. Sampled counts will usually vary.
4. Add another `H`. All runs should return `0` again. Answer the quick check to mark Week 1 complete in that browser.

The lab simulates one ideal qubit with X and H gates. Each run starts with a fresh qubit in `|0⟩`.
