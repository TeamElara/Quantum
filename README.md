# Quantum in Four

Open `index.html` directly in a browser, or run `python3 serve.py` and open http://127.0.0.1:8080. Python’s own `http.server` is not enough: the page loads about thirty files at once, and videos cannot be skipped through.

There are three courses. Beginner is free. Intermediate and Advanced are paid. Anyone can browse the roadmaps and prices. Log in to try the first lecture in a course, then enroll to open the rest.

| Course | Length | Price | Chapters |
|---|---|---|---|
| Beginner | 30 days | Free | 8 |
| Intermediate | 30 days | Placeholder | 11 |
| Advanced | 30 days | Placeholder | 9 |

Each course starts at Chapter 1. Its chapters are scheduled across Days 1–28. Day 29 is for revision, and Day 30 has a final self-check. Chapter pages have daily readings, a worked example, a common mistake and three self-check questions. Intermediate and Advanced open with a readiness check. The schedule and titles are in `chapter-plan.js`, and the readings are in the three `chapters-*.js` files.

**Beginner is fully written.** It has four lectures a day for 30 days, 120 in all, in the order of the Beginner course PDF. Each lecture has the explanation, formulas, tables, drawings, worked examples, a “Remember” box and a question at the end. The text is in `notes-beginner-1.js` to `notes-beginner-4.js`, one file per week. `notes.js` lists the simple marks used in them, and `figures.js` makes the drawings. Another course switches to this format by getting its own notes files.

Intermediate and Advanced have short chapter readings and 120 short practice lectures. Every course has four weekly tests. Prices and currency are in `plans.js`.

The **View full roadmap** button on each course opens a day-by-day outline at `#level/roadmap`, including chapter links, practice lectures and the final review.

**Not real yet.** The checkout is a test. It asks for no card details and takes no money (`PAYMENTS_LIVE` in `plans.js`). The email tick on the enroll page sends nothing yet (`MAIL_LIVE` in `plans.js`); it only keeps the address in the browser. Accounts, enrolment, progress and streaks are kept in the visitor's own browser, which means they do not follow them to another device and can be edited by them. Selling courses for real needs a payment provider and a server that checks who has paid.

**The checklist** sits under the roadmap on each course page and ticks itself (`checklist.js`). Nobody can tick it by hand.

- In Beginner, a lecture is ticked when the answer to its question is opened, and a chapter when all its lectures are.
- In the other courses, notes are ticked when the learner scrolls to the end of the chapter.
- Videos and animations are ticked once 80% of the video has been played (`WATCH_SHARE`). The count uses the video's own time: double speed still needs 80% of the content, skipped parts do not count, and replaying a part does not count twice. It carries on where the learner left off.
- Practice lectures are ticked when the question is answered, and, if the lecture has a video, when 80% of that is watched too.
- Tests are ticked when the quick check is answered correctly, and the final self-check when all six answers have been opened.

**Four questions a day** are in `daily.js`. Seven days of questions repeat until more rows are added. Finishing all four adds a day to the streak of anyone who is signed in.

**Qubit**, the cat in the corner, answers two questions: which course to take, and what suits the thing you are preparing for. It follows a short script in `mascot.js`, so it costs nothing to run and sends nothing anywhere.

The **Circuit lab** runs 100 simulated measurements of a one-qubit circuit. The **Resources** section links to Team Elara’s full library in `resources.html`.

## Design

The homepage opens on one person in front of a galaxy written in 34 real equations of quantum mechanics, with a plain headline that says what the site teaches. A short scroll brings the camera closer, and three famous ideas go round the person like electrons round an atom. Each is drawn live: the tunnelling wave is a real solution of the one-dimensional Schrödinger equation, and the double-slit dots land by the odds the wave gives.

When the person's hand opens, all three light up. The universe then goes nearly dark and a question and one search bar appear on the right, straight on the scene: people ask about a concept and get the lecture's own explanation, with a link to it on the roadmap. It is an overlay on the same screen, not a page. Scrolling on brings the three courses, today's four questions, a few resources and the common questions. The same galaxy stands beside every lecture, where the light spreads as the learner gets on.

The roadmap is a set of solid steps. On the homepage there are three, one per course, with the price written on each. On a course page there are five, one for each teaching week and one for the final review. Choosing a step shows its chapters, practice lectures and any weekly test. The person stands on the step the learner has reached in the practice lectures.

- `home.js` runs the question box. Keyword matches show the lecture title and a direct link. The explanation appears when the learner can open that lecture. `KNOWN` sends the most common questions to the right lecture.
- `universe.js` draws the galaxy, the ground, the rings and the person. `writing.js` holds the handwriting as a picture. `person.js` is the figure, shared with the roadmap.
- `scene.js` holds the camera, the opening, the scroll and the three ideas, and decides how far the galaxy has lit up beside a lecture. `.beat` elements in `index.html` set when each text appears, in screens of scroll.
- `steps.js` draws the steps, pins, flags and dotted path. `LOOKS` holds the colours of each course.
- `roadmap.js` says where each step stands and lines the text up with it.
- `checklist.js` measures watching and reading, and draws the checklist.
- `app.js` runs the pages, enrolling and the lecture player. `profiles.js` holds accounts.
- `mascot.js` draws Qubit and runs the chat. Qubit steps out of sight while the search bar is up.
- `motion.js` eases wheel scrolling and reveals elements marked `data-rise`. `sphere.js` draws the lab's Bloch sphere.
- Copper, silver and gold always mean Beginner, Intermediate and Advanced. Change them in `styles.css` (text and buttons), `steps.js` (`LOOKS`) and `mascot.js` (Qubit's eyes).

Visitors who prefer reduced motion get still pictures, and browsers without WebGL 2 get the same content without the scenes. Three earlier homepage ideas are kept in `options/`. Earlier versions are on local branches: `design-2-liquid-carpet` (liquid homepage, carpet roadmap) and `design-3-universe-film` (the universe without the search), `design-4-plain-start` (no opening scene).

## Add videos and resources later

**Beside a Beginner lecture** there is a 16:9 place for a video, an animation or both. Put the file in `media/` and add one line to `media.js`:

```js
const lectureMedia = {
  'beginner/1/1': { video: 'media/what-is-quantum.mp4' },
  'beginner/3/1': { video: 'media/waves.mp4', animation: 'media/wave-moving.mp4' },
};
```

Video files, GIFs, web pages and YouTube links work. Until a lecture has one, the galaxy stands there with “Video coming soon”. Learners can hide this place, and the notes then take the room. It is visible by default, and the choice is remembered in the browser.

### The PDF files

Enrolled learners can download the notes: one PDF per day from each lecture and chapter page, and the whole Beginner course from the course page. The files are in `pdf/`. **After changing the notes, make them again** with `node tools/make-pdfs.mjs` (Node 22 and Google Chrome). `tools/print.css` holds the paper layout.

### Videos on a chapter page

For a chapter's videos and animations, add an entry to `chapterMedia` in `curriculum.js`, keyed by level and chapter number. They appear above the notes, and the checklist adds them by itself in place of "soon".

```js
const chapterMedia = {
  'beginner/1': {
    videos: [{ title: 'Waves in five minutes', src: 'media/beginner-1.mp4', captions: 'media/beginner-1.vtt' }],
    animations: [{ title: 'A wave packet spreading', src: 'media/wave-packet.mp4' }],
  },
};
```

Use video files such as MP4. The page cannot tell how much of an embedded YouTube video was watched. The host must support seeking (HTTP range requests), which most do, and so does `serve.py`.

Written content is in the `notes-beginner` files, `lectures-intermediate.js`, and `lectures-advanced.js`. An entry in `media.js` can also have a `resources` array of `{ title, url }` links, which appear under the lecture.

## Course references

- [MIT Quantum Physics I](https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/)
- [MIT Quantum Physics II](https://ocw.mit.edu/courses/8-05-quantum-physics-ii-fall-2013/)
- [MIT Quantum Physics III](https://ocw.mit.edu/courses/8-06-quantum-physics-iii-spring-2018/)
- [Team Elara learning resources research](https://github.com/TeamElara/Quantum/commit/069fe87)
