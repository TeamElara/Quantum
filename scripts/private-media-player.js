'use strict';

function mountPrivateCourseVideo(container, { course, day, lecture, title, media, label }) {
  const video = document.createElement('video');
  video.controls = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.setAttribute('aria-label', `Video: ${title}`);
  video.dataset.courseMedia = media.video;
  if (media.captions) {
    const track = document.createElement('track');
    track.kind = 'captions';
    track.srclang = 'en';
    track.label = 'English';
    track.src = media.captions;
    video.append(track);
  }

  const status = document.createElement('p');
  status.className = 'auto-note';
  status.setAttribute('role', 'status');
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.className = 'btn btn-quiet';
  retry.textContent = 'Retry video';
  retry.hidden = true;
  if (container.id === 'lecture-media') {
    container.replaceChildren(video);
    label.before(status, retry);
  } else {
    container.replaceChildren(video, status, retry);
  }
  followLecture(video, label, course, day, lecture);

  let expiresAt = 0;
  let pending = false;
  let failed = false;
  let restorePoint = null;

  async function refresh() {
    if (pending || !video.isConnected) return;
    pending = true;
    failed = false;
    retry.hidden = true;
    status.textContent = 'Opening video…';
    const { position, resume, rate } = restorePoint ?? {
      position: video.currentTime, resume: !video.paused && !video.ended, rate: video.playbackRate,
    };
    restorePoint = { position, resume, rate };
    const started = performance.now();
    try {
      const mediaLinks = await globalThis.QuantumCloud.signedLectureMedia(course, day, lecture);
      if (!video.isConnected) return;
      expiresAt = started + mediaLinks.expiresIn * 1000;
      video.onloadedmetadata = () => {
        video.onloadedmetadata = null;
        restorePoint = null;
        video.currentTime = Math.min(position, video.duration || position);
        video.playbackRate = rate;
        if (resume && !video.ended) void video.play().catch(() => {});
      };
      if (mediaLinks.poster) video.poster = mediaLinks.poster;
      video.src = mediaLinks.video;
      status.textContent = '';
    } catch (error) {
      if (!video.isConnected) return;
      failed = true;
      video.removeAttribute('src');
      video.removeAttribute('poster');
      video.load();
      status.textContent = error.message;
      retry.hidden = false;
    } finally {
      pending = false;
    }
  }

  function keepPlaying() {
    if (!failed && expiresAt && performance.now() >= expiresAt) void refresh();
  }

  for (const event of ['play', 'seeking', 'waiting', 'timeupdate']) {
    video.addEventListener(event, keepPlaying);
  }
  video.addEventListener('error', () => {
    if (pending || failed) return;
    if (expiresAt - performance.now() <= 4000) {
      void refresh();
    } else {
      failed = true;
      status.textContent = 'Video playback failed.';
      retry.hidden = false;
    }
  });
  retry.addEventListener('click', refresh);
  void refresh();
}
