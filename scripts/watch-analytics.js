'use strict';

(() => {
  const backend = globalThis.QuantumCloud;
  if (!backend?.configured) return;

  const saveDelay = 8000;
  const retryDelay = 20000;
  const pending = new Map();
  const sent = new Map();
  let owner = backend.user?.id;
  let timer;
  let sending = false;

  function schedule(delay) {
    if (timer) return;
    timer = setTimeout(() => {
      timer = undefined;
      void flush();
    }, delay);
  }

  async function flush() {
    if (sending || !pending.size) return;
    clearTimeout(timer);
    timer = undefined;
    sending = true;
    let delay = saveDelay;
    try {
      for (const [key, item] of [...pending]) {
        if (item.details.p_user_id !== backend.user?.id) continue;
        try {
          const ranges = item.details.p_ranges;
          for (let i = 0; i < ranges.length; i += 200) {
            await backend.recordVideoProgress({ ...item.details, p_ranges: ranges.slice(i, i + 200) });
          }
          if (item.details.p_user_id === backend.user?.id) sent.set(key, item.signature);
        } catch (error) {
          if (error.code !== '42501' && error.code !== '22023') {
            delay = retryDelay;
            break;
          }
        }
        if (pending.get(key) === item) pending.delete(key);
      }
    } finally {
      sending = false;
      if (pending.size) schedule(delay);
    }
  }

  function remember(event) {
    const video = event.target;
    if (!(video instanceof HTMLVideoElement) || !video.closest('#daily-view') || !video.played.length) return;
    const learner = backend.user?.id;
    if (!learner || !Number.isFinite(video.duration)) return;
    const route = /^#(beginner|intermediate|advanced)\/day\/([1-9]|[12]\d|30)(?:\/([1-4]))?$/.exec(location.hash);
    if (!route) return;
    const [, course, day, lecture = '1'] = route;
    const src = lectureMedia[`${course}/${day}/${lecture}`]?.video;
    if (!src || (video.dataset.courseMedia ?? video.getAttribute('src')) !== src) return;
    const live = Array.from({ length: video.played.length }, (_, i) => [video.played.start(i), video.played.end(i)]);
    const duration = Math.round(video.duration * 1000);
    const ranges = mergeRanges([...savedRanges(`profile:${learner}`, src), ...live]).map(([start, end]) => [
      Math.max(0, Math.round(start * 1000)), Math.min(duration, Math.round(end * 1000)),
    ]).filter(([start, end]) => start < end);
    if (!ranges.length) return;
    const key = `${learner}/${course}/${day}/${lecture}/${src}`;
    const signature = JSON.stringify(ranges);
    if (sent.get(key) === signature || pending.get(key)?.signature === signature) return;
    pending.set(key, { signature, details: {
      p_user_id: learner, p_course: course, p_day: Number(day), p_lecture: Number(lecture),
      p_video: src, p_duration_ms: duration, p_ranges: ranges,
    } });
    if (event.type === 'timeupdate') schedule(saveDelay);
    else void flush();
  }

  for (const event of ['timeupdate', 'pause', 'ended']) document.addEventListener(event, remember, true);
  window.addEventListener('online', () => void flush());
  document.addEventListener('visibilitychange', () => { if (document.hidden) void flush(); });
  window.addEventListener('cloudaccount', () => {
    if (owner === backend.user?.id) return;
    owner = backend.user?.id;
    pending.clear();
    sent.clear();
  });
})();
