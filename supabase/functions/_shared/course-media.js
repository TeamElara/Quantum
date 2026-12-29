export const privateMediaPrefix = 'private-media/';

export function courseMediaPaths(course, day, lecture) {
  if (!['intermediate', 'advanced'].includes(course) ||
      !Number.isInteger(day) || day < 1 || day > 30 ||
      !Number.isInteger(lecture) || lecture < 1 || lecture > 4) return null;

  const base = `${course}/${course}-${day}-${lecture}`;
  return { video: base + '.mp4', poster: base + '.jpg' };
}
