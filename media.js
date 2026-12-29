'use strict';

/* The video and the animation beside each lecture.

   1. Put the file in the `media` folder.
   2. Add a line below. The key is course/day/lecture. For Day 1, Lecture 1 of Beginner:

        'beginner/1/1': { video: 'media/what-is-quantum.mp4' },

   A lecture can have both. The learner then gets two buttons, Video and Animation:

        'beginner/3/1': { video: 'media/waves.mp4', animation: 'media/wave-moving.mp4' },

   What works: video files (.mp4, .webm), pictures and GIFs, a web page (.html), or a YouTube link.
   The best shape is 16:9, for example 1920 × 1080. Other shapes are shown whole, with black at the sides.
   Optional: poster: 'media/first-picture.jpg' and captions: 'media/waves.vtt' for the video.

   A lecture without a line here shows “Coming soon” in that place.
   Only video files can count how much was watched. With one, the lecture is ticked after 80% of it. */

const lectureMedia = {
  'beginner/1/1': { video: 'media/beginner-1-1.mp4', captions: 'media/beginner-1-1.vtt', poster: 'media/beginner-1-1.jpg' },
  'beginner/1/2': { video: 'media/beginner-1-2.mp4', captions: 'media/beginner-1-2.vtt', poster: 'media/beginner-1-2.jpg' },
  'beginner/1/3': { video: 'media/beginner-1-3.mp4', captions: 'media/beginner-1-3.vtt', poster: 'media/beginner-1-3.jpg' },
  'beginner/1/4': { video: 'media/beginner-1-4.mp4', captions: 'media/beginner-1-4.vtt', poster: 'media/beginner-1-4.jpg' },
  'beginner/2/1': { video: 'media/beginner-2-1.mp4', captions: 'media/beginner-2-1.vtt', poster: 'media/beginner-2-1.jpg' },
  'beginner/2/2': { video: 'media/beginner-2-2.mp4', captions: 'media/beginner-2-2.vtt', poster: 'media/beginner-2-2.jpg' },
  'beginner/2/3': { video: 'media/beginner-2-3.mp4', captions: 'media/beginner-2-3.vtt', poster: 'media/beginner-2-3.jpg' },
  'beginner/2/4': { video: 'media/beginner-2-4.mp4', captions: 'media/beginner-2-4.vtt', poster: 'media/beginner-2-4.jpg' },
  'beginner/3/1': { video: 'media/beginner-3-1.mp4', captions: 'media/beginner-3-1.vtt', poster: 'media/beginner-3-1.jpg' },
  'beginner/3/2': { video: 'media/beginner-3-2.mp4', captions: 'media/beginner-3-2.vtt', poster: 'media/beginner-3-2.jpg' },
  'beginner/3/3': { video: 'media/beginner-3-3.mp4', captions: 'media/beginner-3-3.vtt', poster: 'media/beginner-3-3.jpg' },
  'beginner/3/4': { video: 'media/beginner-3-4.mp4', captions: 'media/beginner-3-4.vtt', poster: 'media/beginner-3-4.jpg' },
  'beginner/4/1': { video: 'media/beginner-4-1.mp4', captions: 'media/beginner-4-1.vtt', poster: 'media/beginner-4-1.jpg' },
  'beginner/4/2': { video: 'media/beginner-4-2.mp4', captions: 'media/beginner-4-2.vtt', poster: 'media/beginner-4-2.jpg' },
  'beginner/4/3': { video: 'media/beginner-4-3.mp4', captions: 'media/beginner-4-3.vtt', poster: 'media/beginner-4-3.jpg' },
  'beginner/4/4': { video: 'media/beginner-4-4.mp4', captions: 'media/beginner-4-4.vtt', poster: 'media/beginner-4-4.jpg' },
  'beginner/5/1': { video: 'media/beginner-5-1.mp4', captions: 'media/beginner-5-1.vtt', poster: 'media/beginner-5-1.jpg' },
  'beginner/5/2': { video: 'media/beginner-5-2.mp4', captions: 'media/beginner-5-2.vtt', poster: 'media/beginner-5-2.jpg' },
  'beginner/5/3': { video: 'media/beginner-5-3.mp4', captions: 'media/beginner-5-3.vtt', poster: 'media/beginner-5-3.jpg' },
  'beginner/5/4': { video: 'media/beginner-5-4.mp4', captions: 'media/beginner-5-4.vtt', poster: 'media/beginner-5-4.jpg' },
  'beginner/6/1': { video: 'media/beginner-6-1.mp4', captions: 'media/beginner-6-1.vtt', poster: 'media/beginner-6-1.jpg' },
  'beginner/6/2': { video: 'media/beginner-6-2.mp4', captions: 'media/beginner-6-2.vtt', poster: 'media/beginner-6-2.jpg' },
  'beginner/6/3': { video: 'media/beginner-6-3.mp4', captions: 'media/beginner-6-3.vtt', poster: 'media/beginner-6-3.jpg' },
  'beginner/6/4': { video: 'media/beginner-6-4.mp4', captions: 'media/beginner-6-4.vtt', poster: 'media/beginner-6-4.jpg' },
  'beginner/7/1': { video: 'media/beginner-7-1.mp4', captions: 'media/beginner-7-1.vtt', poster: 'media/beginner-7-1.jpg' },
  'beginner/7/2': { video: 'media/beginner-7-2.mp4', captions: 'media/beginner-7-2.vtt', poster: 'media/beginner-7-2.jpg' },
  'beginner/7/3': { video: 'media/beginner-7-3.mp4', captions: 'media/beginner-7-3.vtt', poster: 'media/beginner-7-3.jpg' },
  'beginner/7/4': { video: 'media/beginner-7-4.mp4', captions: 'media/beginner-7-4.vtt', poster: 'media/beginner-7-4.jpg' },
  'beginner/15/1': { video: 'media/beginner-15-1.mp4', captions: 'media/beginner-15-1.vtt', poster: 'media/beginner-15-1.jpg' },
  'beginner/15/2': { video: 'media/beginner-15-2.mp4', captions: 'media/beginner-15-2.vtt', poster: 'media/beginner-15-2.jpg' },
  'beginner/15/3': { video: 'media/beginner-15-3.mp4', captions: 'media/beginner-15-3.vtt', poster: 'media/beginner-15-3.jpg' },
  'beginner/15/4': { video: 'media/beginner-15-4.mp4', captions: 'media/beginner-15-4.vtt', poster: 'media/beginner-15-4.jpg' },
  'beginner/16/1': { video: 'media/beginner-16-1.mp4', captions: 'media/beginner-16-1.vtt', poster: 'media/beginner-16-1.jpg' },
  'beginner/16/2': { video: 'media/beginner-16-2.mp4', captions: 'media/beginner-16-2.vtt', poster: 'media/beginner-16-2.jpg' },
  'beginner/16/3': { video: 'media/beginner-16-3.mp4', captions: 'media/beginner-16-3.vtt', poster: 'media/beginner-16-3.jpg' },
  'beginner/16/4': { video: 'media/beginner-16-4.mp4', captions: 'media/beginner-16-4.vtt', poster: 'media/beginner-16-4.jpg' },
  'beginner/17/1': { video: 'media/beginner-17-1.mp4', captions: 'media/beginner-17-1.vtt', poster: 'media/beginner-17-1.jpg' },
  'beginner/17/2': { video: 'media/beginner-17-2.mp4', captions: 'media/beginner-17-2.vtt', poster: 'media/beginner-17-2.jpg' },
  'beginner/17/3': { video: 'media/beginner-17-3.mp4', captions: 'media/beginner-17-3.vtt', poster: 'media/beginner-17-3.jpg' },
  'beginner/17/4': { video: 'media/beginner-17-4.mp4', captions: 'media/beginner-17-4.vtt', poster: 'media/beginner-17-4.jpg' },
  'beginner/18/1': { video: 'media/beginner-18-1.mp4', captions: 'media/beginner-18-1.vtt', poster: 'media/beginner-18-1.jpg' },
  'beginner/18/2': { video: 'media/beginner-18-2.mp4', captions: 'media/beginner-18-2.vtt', poster: 'media/beginner-18-2.jpg' },
  'beginner/18/3': { video: 'media/beginner-18-3.mp4', captions: 'media/beginner-18-3.vtt', poster: 'media/beginner-18-3.jpg' },
  'beginner/18/4': { video: 'media/beginner-18-4.mp4', captions: 'media/beginner-18-4.vtt', poster: 'media/beginner-18-4.jpg' },
  'beginner/19/1': { video: 'media/beginner-19-1.mp4', captions: 'media/beginner-19-1.vtt', poster: 'media/beginner-19-1.jpg' },
  'beginner/19/2': { video: 'media/beginner-19-2.mp4', captions: 'media/beginner-19-2.vtt', poster: 'media/beginner-19-2.jpg' },
  'beginner/19/3': { video: 'media/beginner-19-3.mp4', captions: 'media/beginner-19-3.vtt', poster: 'media/beginner-19-3.jpg' },
  'beginner/19/4': { video: 'media/beginner-19-4.mp4', captions: 'media/beginner-19-4.vtt', poster: 'media/beginner-19-4.jpg' },
  'beginner/20/1': { video: 'media/beginner-20-1.mp4', captions: 'media/beginner-20-1.vtt', poster: 'media/beginner-20-1.jpg' },
  'beginner/20/2': { video: 'media/beginner-20-2.mp4', captions: 'media/beginner-20-2.vtt', poster: 'media/beginner-20-2.jpg' },
  'beginner/20/3': { video: 'media/beginner-20-3.mp4', captions: 'media/beginner-20-3.vtt', poster: 'media/beginner-20-3.jpg' },
  'beginner/20/4': { video: 'media/beginner-20-4.mp4', captions: 'media/beginner-20-4.vtt', poster: 'media/beginner-20-4.jpg' },
  'beginner/21/1': { video: 'media/beginner-21-1.mp4', captions: 'media/beginner-21-1.vtt', poster: 'media/beginner-21-1.jpg' },
  'beginner/21/2': { video: 'media/beginner-21-2.mp4', captions: 'media/beginner-21-2.vtt', poster: 'media/beginner-21-2.jpg' },
  'beginner/21/3': { video: 'media/beginner-21-3.mp4', captions: 'media/beginner-21-3.vtt', poster: 'media/beginner-21-3.jpg' },
  'beginner/21/4': { video: 'media/beginner-21-4.mp4', captions: 'media/beginner-21-4.vtt', poster: 'media/beginner-21-4.jpg' },
};
