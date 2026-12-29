import { cp, mkdir, readdir, readFile, rm, unlink, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { runInContext, createContext } from 'node:vm';
import { build } from 'esbuild';
import { courseMediaPaths, privateMediaPrefix } from '../supabase/functions/_shared/course-media.js';

const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
const levels = ['beginner', 'intermediate', 'advanced'];
const sourceFiles = [
  ...levels.map(level => `chapters-${level}.js`), 'media.js', 'curriculum.js', 'notes.js',
  ...[1, 2, 3, 4].map(part => `notes-beginner-${part}.js`),
  'lectures-intermediate.js', 'lectures-advanced.js', 'day-guides.js', 'quiz.js', 'quiz-beginner.js',
];
const publicSources = ['notes.js', 'quiz.js'];  // code that the browser needs, without course material
const browserStorage = { getItem: () => null };
const context = createContext({ localStorage: browserStorage });

for (const name of ['chapter-plan.js', ...sourceFiles]) {
  runInContext(await readFile(new URL(name, root), 'utf8'), context, { filename: name });
}

const { chapterPlan, courses, dailyCourses, monthlyGuides, learningResources, chapterMedia, lectureMedia, hasNotes, quizzes } =
  runInContext('({ chapterPlan, courses, dailyCourses, monthlyGuides, learningResources, chapterMedia, lectureMedia, hasNotes, quizzes })', context);

const publicMedia = new Set();
const withoutCaptions = ({ captions, ...item }) => item;

function trackMediaAssets(course, item) {
  for (const value of [item.src, item.video, item.animation, item.poster]) {
    if (!value?.startsWith('media/')) continue;
    if (course !== 'beginner' || !/^media\/[\w.-]+\.(mp4|webm|m4v|mov|ogv|gif|png|jpe?g|webp|avif)$/i.test(value)) {
      throw new Error(`Media asset is not eligible for the public build: ${value}`);
    }
    publicMedia.add(value.slice('media/'.length));
  }
}

async function captionText(path) {
  if (!path) return null;
  if (!/^media\/[\w.-]+\.vtt$/i.test(path)) throw new Error(`Expected a WebVTT file in media/: ${path}`);
  const text = await readFile(new URL(path, root), 'utf8');
  if (!text.trimStart().startsWith('WEBVTT')) throw new Error(`Invalid WebVTT file: ${path}`);
  return text;
}

const publicChapterMedia = {};
const publicLectureMedia = {};
const content = [];
for (const course of courses) {
  const chapters = chapterPlan[course.id];
  const add = (resource, payload, preview = false) => {
    content.push({ course_id: course.id, resource, preview, payload });
  };

  for (const [index, chapter] of chapters.entries()) {
    const number = index + 1;
    const { example, mistake, checks, topics } = chapter;
    const mediaKey = `${course.id}/${number}`;
    const media = chapterMedia[mediaKey];
    const captions = {};
    if (media) {
      publicChapterMedia[mediaKey] = {};
      for (const kind of ['videos', 'animations']) {
        if (!media[kind]) continue;
        for (const item of media[kind]) trackMediaAssets(course.id, item);
        if (course.id !== 'beginner' && media[kind].length) {
          throw new Error(`Paid videos must be assigned to a private lecture: ${mediaKey}`);
        }
        publicChapterMedia[mediaKey][kind] = media[kind].map(withoutCaptions);
        captions[kind] = await Promise.all(media[kind].map(item => captionText(item.captions)));
      }
    }
    add(`chapter/${number}`, { example, mistake, checks, captions });
    for (const [i, topic] of topics.entries()) {
      add(`topic/${number}/${i + 1}`, { body: topic.body }, index === 0 && i === 0);
    }
  }

  const questions = Array.from({ length: 6 }, (_, i) => {
    const chapter = chapters[Math.round(i * (chapters.length - 1) / 5)];
    return chapter.checks[i % chapter.checks.length];
  });
  add('review', { questions });

  const written = hasNotes(course.id);
  for (const [i, lesson] of course.lessons.entries()) {
    add(`${written ? 'weekly-written' : 'weekly'}/${i + 1}`, { ...lesson, quiz: quizzes[`${course.id}/${i + 1}`] });
  }
  if (quizzes[`${course.id}/final`]) add('final', { quiz: quizzes[`${course.id}/final`] });
  for (const [d, day] of dailyCourses[course.id].entries()) {
    for (const [i, lecture] of day.lectures.entries()) {
      const mediaKey = `${course.id}/${d + 1}/${i + 1}`;
      const source = lectureMedia[mediaKey];
      const media = source && withoutCaptions(source);
      if (media) {
        trackMediaAssets(course.id, media);
        if (course.id !== 'beginner' && (media.video || media.poster || media.animation)) {
          const paths = courseMediaPaths(course.id, d + 1, i + 1);
          if (media.video !== privateMediaPrefix + paths.video ||
              (media.poster && media.poster !== privateMediaPrefix + paths.poster) || media.animation) {
            throw new Error(`Paid lecture media must use its private video or poster path: ${mediaKey}`);
          }
        }
        publicLectureMedia[mediaKey] = media;
      }
      const captions = await captionText(source?.captions);
      add(`${written ? 'lecture-written' : 'lecture'}/${d + 1}/${i + 1}`, { lecture, guide: monthlyGuides[course.id]?.[d], media, captions }, d === 0 && i === 0);
    }
  }
}

for (const name of await readdir(new URL('pdf/', root))) {
  const match = /^quantum-in-four-(beginner|intermediate|advanced)-(all-notes|day-(\d{2}))\.pdf$/.exec(name);
  if (!match) continue;
  const [, course, , day] = match;
  const pdf = await readFile(new URL(`pdf/${name}`, root));
  content.push({ course_id: course, resource: `pdf/${day ? Number(day) : 'all'}`, preview: false, payload: { data: pdf.toString('base64') } });
}

const catalog = {
  courses: courses.map(({ lessons, ...course }) => ({ ...course, lessons: lessons.map(({ title }) => ({ title })) })),
  dailyCourses: Object.fromEntries(levels.map(level => [level, dailyCourses[level].map(({ title, lectures }) => ({
    title, lectures: lectures.map(lecture => ({ title: lecture.title, written: Boolean(lecture.lines) })),
  }))])),
  learningResources,
  chapterMedia: publicChapterMedia,
  lectureMedia: publicLectureMedia,
};

const js = value => JSON.stringify(value, null, 2).replaceAll('<', '\\u003c');
const meta = [`'use strict';`];
for (const [name, value] of Object.entries(catalog)) meta.push(`const ${name} = ${js(value)};`);
meta.push('const monthlyGuides = {};');
for (const level of levels) {
  const chapters = chapterPlan[level].map(({ title, first, last, progressId, goal, topics, readiness }) => ({
    title, first, last, progressId, goal, readiness, topics: topics.map(({ title, pages }) => ({ title, pages })),
  }));
  meta.push(`addCourseNotes(${js(level)}, ${js(chapters)});`);
}

await rm(dist, { recursive: true, force: true });   // nothing from an older build stays behind
await mkdir(dist, { recursive: true });
const files = [
  'index.html', 'auth-callback.html', 'auth-callback.js', 'resources.html', 'course.html', 'quantum.html', 'styles.css',
  'email-preferences.html', 'email-preferences.js', 'course-email-banner.jpg',
  'app.js', 'profiles.js', 'plans.js', 'chapter-plan.js', 'checklist.js', 'menu.js',
  'resources-data.js', 'resources.js', 'sphere.js', 'writing.js', 'person.js', 'universe.js', 'scene.js',
  'steps.js', 'roadmap.js', 'home.js', 'daily.js', 'motion.js', 'footer.js', 'mascot.js', 'figures.js', 'notes.js', 'quiz.js', 'certificate.js', 'qubit.js',
];
const hostedFiles = ['admin.html', 'admin.css', 'admin.js', 'watch-analytics.js', 'private-media-player.js'];
const generatedFiles = ['catalog.js', 'cloud-config.js', 'cloud.js', 'cloud.js.LEGAL.txt', 'media', ...hostedFiles];
const unexpected = (await readdir(dist)).filter(name => !files.includes(name) && !generatedFiles.includes(name));
if (unexpected.length) throw new Error(`Unexpected files in dist/: ${unexpected.join(', ')}`);
for (const name of files.filter(name => name !== 'index.html')) {
  await cp(new URL(name, root), new URL(name, dist), { recursive: true });
}
for (const name of hostedFiles) await cp(new URL(name, import.meta.url), new URL(name, dist));
const mediaOutput = new URL('media/', dist);
await mkdir(mediaOutput, { recursive: true });
for (const entry of await readdir(mediaOutput, { withFileTypes: true })) {
  if (entry.isDirectory()) throw new Error(`Unexpected directory in dist/media/: ${entry.name}`);
  if (!publicMedia.has(entry.name) || !entry.isFile()) await unlink(new URL(encodeURIComponent(entry.name), mediaOutput));
}
for (const name of publicMedia) await cp(new URL(`media/${name}`, root), new URL(name, mediaOutput));
let html = (await readFile(new URL('index.html', root), 'utf8')).replaceAll('\r\n', '\n');
const privateScripts = sourceFiles.filter(name => !publicSources.includes(name));
for (const name of privateScripts) html = html.replace(`  <script src="${name}" defer></script>\n`, '');
html = html.replace('  <script src="profiles.js" defer></script>', [
  '  <script src="cloud-config.js" defer></script>',
  '  <script src="cloud.js" defer></script>',
  '  <script src="profiles.js" defer></script>',
].join('\n'));
html = html.replace('  <script src="chapter-plan.js" defer></script>', [
  '  <script src="chapter-plan.js" defer></script>',
  '  <script src="catalog.js" defer></script>',
].join('\n'));
html = html.replace('  <script src="app.js" defer></script>', [
  '  <script src="app.js" defer></script>',
  '  <script src="private-media-player.js" defer></script>',
  '  <script src="watch-analytics.js" defer></script>',
].join('\n'));
if (privateScripts.some(name => html.includes(`src="${name}"`))) throw new Error('A private content script is still referenced');

const project = {
  url: process.env.PUBLIC_SUPABASE_URL?.trim() ?? '',
  key: process.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '',
};
if (process.env.VERCEL_ENV === 'production' && (!project.url || !project.key)) {
  throw new Error('Production needs PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_PUBLISHABLE_KEY');
}
if (project.key && !project.key.startsWith('sb_publishable_')) {
  throw new Error('Use a Supabase publishable key for PUBLIC_SUPABASE_PUBLISHABLE_KEY');
}
if (project.url && !/^https:\/\/[a-z0-9.-]+(?::[0-9]+)?\/?$/i.test(project.url)) {
  throw new Error('PUBLIC_SUPABASE_URL must be your HTTPS project URL');
}

await writeFile(new URL('index.html', dist), html);
await writeFile(new URL('catalog.js', dist), meta.join('\n\n') + '\n');
await writeFile(new URL('cloud-config.js', dist), `globalThis.QuantumConfig = ${js(project)};\n`);

await build({
  entryPoints: [fileURLToPath(new URL('cloud.js', root))],
  outfile: fileURLToPath(new URL('cloud.js', dist)),
  bundle: true,
  platform: 'browser',
  target: 'es2022',
  format: 'iife',
  minify: true,
  legalComments: 'linked',
});

const literal = value => `'${JSON.stringify(value).replaceAll("'", "''")}'::jsonb`;
const seed = [
  '-- Generated by npm run build. Import into the database, never the public website.',
  'begin;',
  'insert into public.course_content (course_id, resource, preview, payload)',
  'select course_id, resource, preview, payload',
  `from jsonb_to_recordset(${literal(content)}) as material(course_id text, resource text, preview boolean, payload jsonb)`,
  'on conflict (course_id, resource) do update set preview = excluded.preview, payload = excluded.payload;',
  'commit;',
  '',
].join('\n');
await writeFile(new URL('supabase/seed.sql', root), seed);
console.log(`Built the website in dist/ and prepared ${content.length} protected resources for Supabase.`);
if (!project.url || !project.key) console.log('Add the project URL and publishable key to .env to connect Google Sign-In.');
