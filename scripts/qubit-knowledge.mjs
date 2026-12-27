// Writes what Qubit may look things up in: supabase/functions/qubit/knowledge.json
// Run it after changing the notes, before testing or deploying Qubit: npm run qubit:knowledge
import { readFile, writeFile } from 'node:fs/promises';
import { createContext, runInContext } from 'node:vm';

const root = new URL('../', import.meta.url);
const context = createContext({ localStorage: { getItem: () => null } });
const files = ['chapter-plan.js', 'chapters-beginner.js', 'chapters-intermediate.js', 'chapters-advanced.js', 'media.js', 'curriculum.js', 'notes.js', ...[1, 2, 3, 4].map((week) => `notes-beginner-${week}.js`)];
for (const name of files) runInContext(await readFile(new URL(name, root), 'utf8'), context, { filename: name });
const { courses, dailyCourses, chapterPlan, plainNotes } = runInContext('({ courses, dailyCourses, chapterPlan, plainNotes })', context);

const knowledge = {
  // Of the paid courses only what their pages already show to everyone
  courses: courses.map(({ id, level, title, pitch, prerequisites }) => ({ level, title, pitch, prerequisites, chapters: id === 'beginner' ? undefined : chapterPlan[id].map((chapter) => chapter.title) })),
  lectures: dailyCourses.beginner.flatMap(({ lectures }, d) => lectures.map((lecture, i) => ({
    day: d + 1,
    lecture: i + 1,
    title: lecture.title,
    lead: plainNotes(lecture.reading),
    text: plainNotes(lecture.lines.filter((line) => !line.startsWith('@ ')).join('\n').replace(/^\* /gm, '- ').replace(/^! /gm, 'Common mistake: ').replace(/^\+ /gm, 'Example: ').replace(/^= /gm, '').replaceAll(' ¦ ', '. ')),
  }))),
};
await writeFile(new URL('supabase/functions/qubit/knowledge.json', root), JSON.stringify(knowledge));
console.log(`Qubit can look things up in ${knowledge.lectures.length} lectures.`);
