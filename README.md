# Quantum in Four

Open `index.html` directly in a browser. Choose Beginner, Intermediate, or Advanced for a 30-day quantum mechanics track. Each day has a guide with a worked example and four written lectures with practice questions and revealable explanations, for 120 lectures per track. The original four weekly quizzes are available as optional reviews.

The course works offline. Guest and profile progress are stored separately in the browser, and clearing browser data removes progress. **Sign Up** creates a local profile and **Log In** reopens it in the same browser. The earlier `quantum.html` and `course.html` links still open the site.

The **Circuit lab** runs 100 simulated measurements of a one-qubit circuit. Apply one H gate to get an expected 50/50 split, or two H gates to return to the starting state.

The **Resources** section links to Team Elara’s full library in `resources.html`, with search and filters for level, topic, and cost. Weekly reviews include related recommendations from the library.

## Add videos and resources later

Written content is in `lectures-beginner.js`, `lectures-intermediate.js`, and `lectures-advanced.js`. In `curriculum.js`, add an entry to `lectureMedia` keyed by `level/day/lecture`, such as `beginner/1/1`. Use an optional `video` path and a `resources` array of `{ title, url }` entries. The lecture displays these sections once they have content.

## Course references

- [MIT Quantum Physics I](https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/)
- [MIT Quantum Physics II](https://ocw.mit.edu/courses/8-05-quantum-physics-ii-fall-2013/)
- [MIT Quantum Physics III](https://ocw.mit.edu/courses/8-06-quantum-physics-iii-spring-2018/)
- [Team Elara learning resources research](https://github.com/TeamElara/Quantum/commit/069fe87)
