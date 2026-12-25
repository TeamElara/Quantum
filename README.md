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

The homepage puts learning first. The first screen says what the site teaches, offers a search over all 90 topics, and shows the first question of the first lecture to answer on the spot. Below it are the three courses, three famous ideas as small live drawings, today's four questions, a few resources and the common questions. The tunnelling wave is a real solution of the one-dimensional Schrödinger equation, and the double-slit dots land by the odds the wave gives.

A person looking at a galaxy written in 34 real equations stands beside every lecture, where the light spreads as the learner gets on, and once at the end of the homepage.

The roadmap is a set of solid steps. On the homepage there are three, one per course, with the price written on each. On a course page there are five, one per part, and choosing a step shows its topics and its test. The person stands on the step the learner has reached.

- `home.js` runs the question to try, the topic search and the three drawings. A search result opens the roadmap at that topic, such as `#beginner/topic/18`.
- `universe.js` draws the galaxy, the ground and the person. `writing.js` holds the handwriting as a picture. `person.js` is the figure, shared with the roadmap.
- `scene.js` holds the camera and decides how far the galaxy has lit up.
- `steps.js` draws the steps, pins, flags and dotted path. `LOOKS` holds the colours of each course.
- `roadmap.js` says where each step stands and lines the text up with it.
- `app.js` runs the pages, enrolling and the lecture player. `profiles.js` holds accounts.
- `mascot.js` draws Qubit and runs the chat.
- `motion.js` eases wheel scrolling and reveals elements marked `data-rise`. `sphere.js` draws the lab's Bloch sphere.
- Copper, silver and gold always mean Beginner, Intermediate and Advanced. Change them in `styles.css` (text and buttons), `steps.js` (`LOOKS`) and `mascot.js` (Qubit's eyes).

Visitors who prefer reduced motion get still pictures, and browsers without WebGL 2 get the same content without the scenes. Three earlier homepage ideas are kept in `options/`. Earlier versions are on local branches: `design-2-liquid-carpet` (liquid homepage, carpet roadmap) and `design-3-universe-film` (the universe as the opening).

## Add videos and resources later

Written content is in `lectures-beginner.js`, `lectures-intermediate.js`, and `lectures-advanced.js`. In `curriculum.js`, add an entry to `lectureMedia` keyed by `level/day/lecture`, such as `beginner/1/1`. Use an optional `video` path and a `resources` array of `{ title, url }` entries. The lecture displays these sections once they have content.

## Course references

- [MIT Quantum Physics I](https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/)
- [MIT Quantum Physics II](https://ocw.mit.edu/courses/8-05-quantum-physics-ii-fall-2013/)
- [MIT Quantum Physics III](https://ocw.mit.edu/courses/8-06-quantum-physics-iii-spring-2018/)
- [Team Elara learning resources research](https://github.com/TeamElara/Quantum/commit/069fe87)
