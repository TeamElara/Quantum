'use strict';

const chapterPlan = {};

function addCourseNotes(id, chapters) {
  chapterPlan[id] = chapters;
}

function topicsForDay(chapter, day) {
  const days = chapter.last - chapter.first + 1;
  const offset = day - chapter.first;
  const start = Math.floor(offset * chapter.topics.length / days);
  const end = Math.floor((offset + 1) * chapter.topics.length / days);
  return { start, topics: chapter.topics.slice(start, end) };
}
