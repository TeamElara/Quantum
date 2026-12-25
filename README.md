# Quantum in Four

Open `index.html` directly in a browser. For a local server, use one that allows many requests at once, because the page loads about twenty small files.

There are three courses. Beginner is free. Intermediate and Advanced are paid. A visitor opens a course page to see the roadmap, the tests and the price, can try one lecture, and enrolls to open the rest. Enrolling needs an account.

| Course | Length | Price | Topics |
|---|---|---|---|
| Beginner | 30 days | Free | 30, one a day |
| Intermediate | 60 days | placeholder | 30, two days each |
| Advanced | 120 days | placeholder | 30, four days each |

Prices, lengths and the currency are at the top of `plans.js`. Change them there and every page follows.

**Not real yet.** The checkout is a test. It asks for no card details and takes no money (`PAYMENTS_LIVE` in `plans.js`). Accounts, enrolment, progress and streaks are kept in the visitor's own browser, which means they do not follow them to another device and can be edited by them. Selling courses for real needs a payment provider and a server that checks who has paid.

**Four questions a day** are in `daily.js`. Seven days of questions repeat until more rows are added. Finishing all four adds a day to the streak of anyone who is signed in.

**Qubit**, the cat in the corner, answers two questions: which course to take, and what suits the thing you are preparing for. It follows a short script in `mascot.js`, so it costs nothing to run and sends nothing anywhere.

The **Circuit lab** runs 100 simulated measurements of a one-qubit circuit. The **Resources** section links to Team Elara’s full library in `resources.html`.

## Design

The homepage is one continuous scene, and scrolling is its clock. The liquid is a live solution of the free Schrödinger equation. The word "Quantum" dissolves into a sea, gathers again as Schrödinger’s cat, meets a wall it partly passes through, crosses two gaps, and builds the stripes that become the three courses. Each stop names one famous idea, explains it in a line, and says which course covers it.

A course page is a carpet that unrolls as you scroll. Its pattern is |ψ|² for an electron in a box, position across and time down, with a different starting place for each course. The course name, price, weeks, one formula per part and the path between topics are woven into it.

- `wave.js` is the liquid. It transforms a word or drawing once, multiplies each wave number by `exp(-ik²t/2)`, and transforms back every frame.
- `story.js` decides what the liquid shows. `filmKeys` holds the camera for each scroll position, in screens. `cast` decides which drawing is in the water. `.beat` elements in `index.html` set when each text appears.
- `carpet.js` draws the carpet. `roadmap.js` lays out a course page on it and pins each block to its place.
- `app.js` runs the pages, enrolling and the lecture player. `profiles.js` holds accounts.
- `mascot.js` draws Qubit and runs the chat.
- `motion.js` eases wheel scrolling and reveals elements marked `data-rise`. `sphere.js` draws the lab's Bloch sphere.
- Copper, silver and gold always mean Beginner, Intermediate and Advanced. Change them in `styles.css` (text and buttons), `wave.js` (lamps), `carpet.js` (wool) and `mascot.js` (Qubit's eyes).

Visitors who prefer reduced motion get still pages, and browsers without WebGL 2 get the same content without the scenes. Three earlier homepage ideas are kept in `options/`.

## Add videos and resources later

Written content is in `lectures-beginner.js`, `lectures-intermediate.js`, and `lectures-advanced.js`. In `curriculum.js`, add an entry to `lectureMedia` keyed by `level/day/lecture`, such as `beginner/1/1`. Use an optional `video` path and a `resources` array of `{ title, url }` entries. The lecture displays these sections once they have content.

## Course references

- [MIT Quantum Physics I](https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/)
- [MIT Quantum Physics II](https://ocw.mit.edu/courses/8-05-quantum-physics-ii-fall-2013/)
- [MIT Quantum Physics III](https://ocw.mit.edu/courses/8-06-quantum-physics-iii-spring-2018/)
- [Team Elara learning resources research](https://github.com/TeamElara/Quantum/commit/069fe87)
