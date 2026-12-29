# Quantum in Four

Open `index.html` directly for the offline design preview. For Google Sign-In, real Beginner enrollment, and synced checklists, run the Supabase build below.

## Google Sign-In and Supabase

1. Run `npm ci` with Node.js 22.9 or later. Copy `.env.example` to `.env` and set the Supabase project URL and **publishable** key.
2. In Google Auth Platform, create a **Web application** OAuth client. For local web development use `http://localhost:3000` as the JavaScript origin. Copy the Google callback URL shown in the Supabase Auth provider settings into Google's authorized redirect URIs. Enter the Google client ID and secret in the Supabase Google provider settings. The Google secret stays in that dashboard. [Google provider setup](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
3. Add `http://localhost:3000/auth-callback.html` to the development Supabase project's Auth redirect allowlist. For a hosted site, set its HTTPS site URL and allow the exact hosted `auth-callback.html` URL. [Redirect configuration](https://supabase.com/docs/guides/auth/redirect-urls)
4. Run `npm run build`, then apply the files in `supabase/migrations/` in order and the generated `supabase/seed.sql` to the development project, in that order. With Supabase CLI v3 and a project already linked, use `supabase db push --remote --include-seed` for the initial import. For subsequent content updates, execute the generated seed SQL through a PostgreSQL connection. A push may update the hash of a previously imported seed without executing it again. [Supabase CLI database push](https://supabase.com/docs/reference/cli/supabase-db-push)
5. Run `npm run dev` and open [the local website](http://localhost:3000). Every push to `codex/quantum-prototype` builds and publishes [the live site](https://quantum-in-four-mentor-demo.vercel.app) on Vercel. It does not change the database: after changing notes, tests or videos, run the new `supabase/seed.sql` there too. Run `npm test` to check the enrollment, content, and progress database policies locally.

The **Sign in** dialog offers Google and a passwordless email link through Supabase Auth. Open an email sign-in link in the browser that requested it. Configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) before sending links to learners outside the Supabase project team.

The database enrolls signed-in learners in Beginner, allows each learner to read their own enrollment and checklist rows, and serves the full course material after enrollment. Signed-in learners can open the first lecture and topic in each level before enrolling. Checklist updates are written to Supabase and retried if a network request fails. A new device loads the same enrollment and checklist when the learner signs in to the same account.

Course access lasts two calendar months from the enrollment timestamp, calculated in UTC. Free Beginner enrollment starts the period immediately. A future paid checkout must record the verified purchase timestamp as `enrolled_at`. Supabase blocks access to locked resources and new course activity at the deadline and keeps the learner's existing enrollment and checklist. Repeating free enrollment keeps the original deadline.

## Private course videos

The private **course-media** Storage bucket holds paid lecture videos and posters. To add Intermediate Day 1 Lecture 1, upload `intermediate/intermediate-1-1.mp4` and `intermediate/intermediate-1-1.jpg` to the bucket. Use `cacheControl: '0'` on uploads to avoid serving expired signed URLs from cache. Keep the bucket private.

In local `media.js`, set:

```js
'intermediate/1/1': {
  video: 'private-media/intermediate/intermediate-1-1.mp4',
  poster: 'private-media/intermediate/intermediate-1-1.jpg',
  captions: 'media/intermediate-1-1.vtt',
},
```

Omit `captions` when there is no WebVTT file. The build puts captions and notes in the seed and keeps the paid video and poster out of `dist/`. The `course-media` Edge Function checks the signed-in account and enrollment deadline before issuing a link for up to ten minutes. A signed-in learner can watch Day 1 Lecture 1 as a preview. Upload the private media and load the Intermediate seed before pushing the matching course content on a private repo.

## Course emails

- A confirmed new enrollment queues one branded welcome email. The mail includes the first lesson, roadmap and the actual access deadline.
- Supabase schedules one Day 01 reminder three hours after the learner's first successful sign-in under this rule. It checks for enrollment before sending and honors the email’s unsubscribe link. Prior sign-ins are not backfilled.
- The `course-mail` Edge Function sends through the Team Elara Gmail mailbox over SMTP on port 465. Configure `COURSE_MAIL_FROM` with the mailbox address and `COURSE_MAIL_GMAIL_APP_PASSWORD` with its Google app password in Supabase Edge Function Secrets. `COURSE_MAIL_REPLY_TO` is optional. Keep these credentials out of the browser and repository.
- Set the Vault value `course_mail_endpoint` to `https://<project-ref>.supabase.co/functions/v1/course-mail`. Cron runs the queue worker every minute, and the enrollment trigger requests an immediate run. Each worker call uses a single-use ticket that expires after 60 seconds.
- An operator can set `COURSE_MAIL_WORKER_KEY` as an Edge Function secret and use it as the `x-course-mail-key` header on `POST ?verify=1` to verify the mailbox without sending a message. A job marked `review` may have reached the mailbox provider before a connection was lost. Check Gmail Sent before resending it.

The build puts roadmap information in `dist/catalog.js` and private lesson material in the generated database seed. Serve `dist/` only. Keep the curriculum source files and the generated seed out of any public deployment. Access to the development repository also gives access to course scripts stored there.

For the offline preview with video seeking, run `python3 serve.py` and open [the offline site](http://127.0.0.1:8080).

There are three courses. Beginner is free. Intermediate and Advanced are paid. Anyone can browse the roadmaps and prices. Log in to try the first lecture in a course, then enroll to open the rest.

| Course | Length | Price | Chapters | Topics |
|---|---|---|---|---|
| Beginner | 30 days | Free | 8 | 50, all inside the 120 lectures |
| Intermediate | 30 days | Placeholder | 10 | 65 |
| Advanced | 30 days | Placeholder | 8 | 52 |

Each course starts at Chapter 1. The updated PDFs supply the numbered topics for Days 1–28. Day 29 is for revision, and Day 30 has a final self-check. In Intermediate and Advanced, the **Read notes** link on a roadmap or chapter opens detailed text and typeset equations for that topic, with the page range in the source PDF. In Beginner the topics are inside the lectures. Intermediate and Advanced also offer a readiness check. The three `chapters-*.js` files hold the curriculum and notes, and `chapter-plan.js` distributes topics across study days.

Beginner includes 120 full written lectures with examples, figures and end-of-lecture checks. The four `notes-beginner-*.js` files hold the lectures. Intermediate and Advanced each have 120 practice lectures. **Tests.** Beginner has four weekly tests of 12 questions and a final test of 25. 70% passes, and the order changes every time. The questions are in `quiz-beginner.js`, one per line, and `quiz.js` runs them. Each finished attempt sends a `testscore` event with `{ course, test, score, total }`. Passing everything and finishing the lectures opens the certificate (`certificate.js`), which the learner saves as a PDF. The browser decides who has finished, so a server has to confirm it before a certificate counts as proof. The other levels have four short checks and a final self-check.

The **View full roadmap** button opens the day-by-day outline at `#level/roadmap`. Beginner also has daily PDFs and one combined download for enrolled learners.

The Supabase build enables free Beginner enrollment and leaves paid enrollment closed until a payment provider is connected. The offline design preview uses browser-only accounts and test checkout. The daily-question streak lives in browser storage.

**The checklist** sits under the roadmap and ticks itself.

- In Beginner, a lecture is ticked when its last question is opened. In the other courses, topic notes are ticked when the learner reaches the end of the notes page, and a chapter’s notes when all its topics are read.
- Videos and animations are ticked once 80% of the video has been played (`WATCH_SHARE`). The count uses the video's own time: double speed still needs 80% of the content, skipped parts do not count, and replaying a part does not count twice. It carries on where the learner left off.
- Practice lectures are ticked when the question is answered, and, if the lecture has a video, when 80% of that is watched too.
- In Beginner, tests are ticked when they are passed. In the other courses, the quick check is ticked when it is answered correctly, and the final self-check when all six answers have been opened.

**Four questions a day** are in `daily.js`. There are 112 questions, so they repeat after four weeks. Finishing all four adds a day to the streak of anyone who is signed in.

**Qubit**, the cat in the corner, helps people pick a course by a short script, which costs nothing. Typed questions from signed-in learners use Groq and the Beginner lectures. See [Qubit’s answers](#qubits-answers).

The **Circuit lab** runs 100 simulated measurements of a one-qubit circuit. The **Resources** section links to Team Elara’s full library in `resources.html`.

## Qubit’s answers

A typed question goes to the Supabase function `qubit`, which finds the lectures that fit, sends them to Groq with the question, and passes the answer on as it is written. Lectures have an **Ask Qubit** button, and Qubit knows which lecture is open.

**The API key belongs on the server only.** Never put it in a file that is committed, in `cloud-config.js` or in a chat.

To try it on this computer, with the offline preview:

1. Put the key in `.env`, which git ignores: `GROQ_API_KEY=...`
2. Run `npm run qubit` in one terminal and `python3 serve.py` in another.

To put it on the hosted site:

1. Apply `supabase/migrations/20261228120000_qubit_limits.sql`.
2. In the Supabase dashboard, under Edge Functions, add the secrets `GROQ_API_KEY` and `QUBIT_ORIGINS` (the address of the site; several with commas between them).
3. Run `npm run qubit:knowledge` and then `supabase functions deploy qubit`. Do both again after changing the Beginner notes.

- **Limits.** 25 questions a day for each learner and 500 for the whole site, counted in the database. Change them with `QUBIT_PER_LEARNER` and `QUBIT_EVERYONE`. Groq's own limits also apply. [Groq rate limits](https://console.groq.com/docs/rate-limits)
- **Model.** `openai/gpt-oss-120b` through Groq, or the Groq model in `QUBIT_MODEL`.
- **Privacy.** The site records question counts. It sends the question, recent messages from the same chat and the matching Beginner notes to Groq. The request does not include the learner's account name or email. [Groq data controls](https://console.groq.com/docs/your-data)
- **Paid courses.** Qubit has only their public descriptions, so it cannot give their lectures away.
- **Files.** `supabase/functions/qubit/core.js` has the instructions and the search, `index.ts` the hosted function, `scripts/qubit-local.mjs` the local one, and `qubit.js` the part in the page. Until the server answers, lectures have no **Ask Qubit** button and Qubit keeps to the script.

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
