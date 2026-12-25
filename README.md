# Quantum in Four

Open `index.html` directly in a browser. Choose Beginner, Intermediate, or Advanced for a 30-day quantum mechanics track. Each day has a guide with a worked example and four written lectures with practice questions and revealable explanations, for 120 lectures per track. The original four weekly quizzes are available as optional reviews.

The course works offline. Guest and profile progress are stored separately in the browser, and clearing browser data removes progress. **Sign Up** creates a local profile and **Log In** reopens it in the same browser. The earlier `quantum.html` and `course.html` links still open the site.

The **Circuit lab** runs 100 simulated measurements of a one-qubit circuit. Apply one H gate to get an expected 50/50 split, or two H gates to return to the starting state.

The **Resources** section links to Team Elara’s full library in `resources.html`, with search and filters for level, topic, and cost. Weekly reviews include related recommendations from the library.

## Design

The homepage is one continuous scene, and scrolling is its clock. The liquid is a live solution of the free Schrödinger equation: noise focuses into the word "Quantum", dissolves, collapses when measured, passes two slits, and builds stripes that become the three courses. Lectures use the same idea. A lecture's title starts blurred and sharpens as the learner works through it.

- `wave.js` is the WebGL 2 engine. It transforms a word once, multiplies each wave number by `exp(-ik²t/2)`, and transforms back every frame. It has no libraries and lowers its own resolution on slow machines.
- `story.js` decides what the engine shows. `filmKeys` holds the camera and light for each scroll position, in screens. `.beat` elements in `index.html` set when each text appears with `data-from` and `data-to`.
- `app.js` runs the pages and the lecture player. Space or the right arrow moves forward, the left arrow goes back, and Escape returns to the course.
- `motion.js` eases wheel scrolling and reveals elements marked `data-rise`. `sphere.js` draws the lab's Bloch sphere.
- `styles.css` holds the whole look. Red, blue, and violet always mean Beginner, Intermediate, and Advanced. They match hydrogen's three strongest visible lines.

Visitors who prefer reduced motion get a still page, and browsers without WebGL 2 get the same content without the scene.

## Add videos and resources later

Written content is in `lectures-beginner.js`, `lectures-intermediate.js`, and `lectures-advanced.js`. In `curriculum.js`, add an entry to `lectureMedia` keyed by `level/day/lecture`, such as `beginner/1/1`. Use an optional `video` path and a `resources` array of `{ title, url }` entries. The lecture displays these sections once they have content.

## Course references

- [MIT Quantum Physics I](https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/)
- [MIT Quantum Physics II](https://ocw.mit.edu/courses/8-05-quantum-physics-ii-fall-2013/)
- [MIT Quantum Physics III](https://ocw.mit.edu/courses/8-06-quantum-physics-iii-spring-2018/)
- [Team Elara learning resources research](https://github.com/TeamElara/Quantum/commit/069fe87)
