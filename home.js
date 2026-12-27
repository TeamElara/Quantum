'use strict';

// The question box finds a lecture and shows its explanation when the learner has access.
(() => {
  const form = document.querySelector('#ask-form');
  const field = document.querySelector('#ask-text');
  const reply = document.querySelector('#ask-reply');
  const plain = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[-–—]/g, ' ').replace(/tunnelling/g, 'tunneling').replace(/quantised|quantisation/g, 'quantized').replace(/[^a-z0-9ψλ ]/g, '');
  // Words that carry no concept, so that whole questions work too
  const SKIP = new Set('the a an of in on at to for and or with by from what whats is are was how does do did why when where who which can could i im me my we you it its this that be about explain tell teach show learn know understand want wanna please mean means meaning work works working happen happens quantum mechanics physics concept topic idea theory basics effect principle paradox experiment have has had'.split(' '));
  // Everyday words that the lectures call something else
  const ALSO = { cat: 'superposition', schrodingers: 'schrodinger', laser: 'coherent light', atom: 'hydrogen', atoms: 'atomic', computer: 'qubits', computing: 'qubits', computers: 'qubits', qubit: 'qubits', led: 'light emitting', light: 'photon', tunnel: 'tunneling', entangled: 'entanglement', slits: 'slit', waves: 'wave', photons: 'photon' };
  const index = courses.flatMap((course) => dailyCourses[course.id].map((topic, i) => ({
    course, number: i + 1, title: topic.title.replace(/^Month-end/, 'Final'), name: plain(topic.title),
    parts: topic.lectures.map((lecture, i) => ({ number: i + 1, title: lecture.title, text: lecture.reading, name: plain(lecture.title), body: plain(lecture.reading ?? '') })),
  })));
  const notesIndex = courses.flatMap(course => chapterPlan[course.id].flatMap((chapter, i) =>
    chapter.topics.map(({ title }, j) => ({ course, title, chapter: i + 1, topic: j + 1, name: plain(title) }))));
  // The questions people ask most, each sent to the lecture that answers it: course, topic, lecture
  const KNOWN = [
    [/\bcat\b|superposition/, 'beginner', 23, 3], [/double slit|two slit|youngs/, 'beginner', 4, 2], [/tunnel/, 'beginner', 18, 1],
    [/stern|gerlach/, 'beginner', 22, 2], [/^spin$|electrons? spin/, 'beginner', 22, 1], [/entangle|spooky|\bepr\b|bell state/, 'beginner', 26, 1],
    [/qubit|quantum comput/, 'beginner', 23, 1], [/uncertainty|heisenbergs?$/, 'beginner', 11, 3], [/photoelectric/, 'beginner', 1, 2],
    [/duality|wave particle/, 'beginner', 1, 3], [/broglie|matter wave/, 'beginner', 1, 4], [/^photons?$|^light$/, 'beginner', 1, 1],
    [/schrodingers? (wave )?equation|^schrodingers?$/, 'intermediate', 10, 1], [/wave ?function|^psi$|^ψ$/, 'beginner', 8, 2], [/born rule/, 'beginner', 6, 1],
    [/hydrogen|^atoms?$|energy levels?/, 'beginner', 20, 3], [/orbital/, 'beginner', 21, 1], [/collapse|^measurements?$|observer/, 'beginner', 10, 2],
    [/^perturbation/, 'advanced', 10, 1], [/exclusion/, 'advanced', 19, 3], [/decoherence/, 'advanced', 9, 1], [/laser/, 'beginner', 27, 4], [/\bleds?\b/, 'beginner', 27, 3],
    [/zero point/, 'beginner', 19, 3], [/harmonic|oscillator/, 'beginner', 19, 2], [/in a box|square well|infinite well/, 'beginner', 13, 1], [/^interference$/, 'beginner', 3, 1],
  ];
  const starts = (text, word) => ` ${text}`.includes(` ${word}`);

  function search(text) {
    // "Schrödinger's cat" is about superposition, not about the equation
    const asked = plain(text).replace(/schrodingers? cat/g, 'cat');
    const left = asked.split(' ').filter((word) => word && !SKIP.has(word));
    const words = left.map((word) => ALSO[word] || word);
    const pick = (id, number, lecture) => { const topic = index.find((item) => item.course.id === id && item.number === number); return { topic, part: topic.parts[lecture - 1] }; };
    if (!words.length) return /quantum/.test(asked) ? [pick('beginner', 1, 1)] : [];
    const known = KNOWN.find(([shape]) => shape.test(asked) || shape.test(left.join(' ')));
    const first = known && pick(...known.slice(1));
    const found = [];
    for (const topic of index) {
      let score = 0;
      let met = 0;
      const worth = topic.parts.map(() => 0);        // which lecture of the topic says most about it
      for (const word of words) {
        let best = starts(topic.name, word) ? 12 : 0;
        topic.parts.forEach((part, i) => {
          const here = starts(part.name, word) ? 7 : starts(part.body, word) ? 2 : 0;
          worth[i] += here;
          best = Math.max(best, here);
        });
        if (best) met++;
        score += best;
      }
      if (met) found.push({ topic, met, score, part: topic.parts[worth.indexOf(Math.max(...worth))] });
    }
    // the most words answered, then the best match, then the easier course
    found.sort((a, b) => b.met - a.met || b.score - a.score);
    // a match on only some of the words has to be a title, not a passing mention
    const good = found.filter((hit) => hit.met === found[0].met && (hit.met === words.length || hit.score >= 7));
    return (first ? [first, ...good.filter((hit) => hit.topic !== first.topic)] : good).slice(0, 3);
  }

  function answer(text) {
    const query = plain(text).trim();
    const words = query.split(' ').filter(word => word.length > 1 && !SKIP.has(word));
    const note = notesIndex.find(item => item.name === query) ??
      (words.length > 1 && notesIndex.find(item => words.every(word => starts(item.name, word))));
    if (note) {
      const { course, title, chapter, topic } = note;
      return `<p>${escaped(title)} · ${course.level}</p><a class="ref" href="${notesRoute(course, chapter, topic)}">Read topic notes${arrowIcon}</a>`;
    }
    const [best] = search(text);
    if (!best) return '<p>That isn’t in the lectures yet. Try a single word, like “waves” or “energy”.</p>';
    const { topic, part } = best;
    const access = mayOpen(topic.course.id, topic.number, part.number);
    const label = access ? 'Open lecture' : activeName ? 'Enroll to view lecture' : 'Log in to view lecture';
    return `<p>${escaped(access ? part.text ?? part.title : part.title)}</p><a class="ref" href="${dailyRoute(topic.course, topic.number, part.number)}">${label}${arrowIcon}</a>`;
  }

  function ask(text) {
    field.value = text;
    reply.innerHTML = answer(text);
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = field.value.trim();
    if (text) ask(text); else field.focus();
  });
  field.addEventListener('input', () => { if (!field.value) reply.innerHTML = ''; });
  window.addEventListener('profilechange', () => {
    if (reply.childElementCount && field.value.trim()) ask(field.value.trim());
  });
  document.querySelector('.ask-try').addEventListener('click', (event) => {
    if (event.target.matches('button')) ask(event.target.textContent);
  });
  // Pressing one of the three glowing ideas asks about it
  document.addEventListener('ask', (event) => ask(event.detail));
})();
