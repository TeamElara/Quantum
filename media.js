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

};
