'use strict';

// Four basic questions a day, the same four for everyone, and a streak for people
// with an account. Seven days of questions repeat for now. Add more rows to `QUESTIONS`,
// four per day, and the cycle grows by itself.
// Each row: question, three options, the index of the right one, and why.
const QUESTIONS = [
  ['Which light carries more energy per photon?', ['Red', 'Blue', 'They carry the same'], 1, 'Blue light has the higher frequency, and energy goes up with frequency.'],
  ['An electron lands on a screen in the double-slit experiment. What do you see?', ['One dot', 'A stripe', 'Two dots'], 0, 'Every arrival is a single dot. The stripes only show up after many of them.'],
  ['Two equal waves meet exactly out of step. What is left?', ['A wave twice as tall', 'The same wave', 'Nothing'], 2, 'Every crest meets a trough, so they cancel.'],
  ['What does a wavefunction tell you?', ['The electron’s exact path', 'How likely each result is', 'The electron’s colour'], 1, 'Square its size and you get the chance of finding the particle there.'],

  ['You measure a particle, then measure it again straight away in the same way. What happens?', ['You get the same result', 'You get a random result', 'The particle vanishes'], 0, 'The first look settles it, so an ideal second look agrees.'],
  ['What is quantum tunnelling?', ['Digging with lasers', 'A particle getting past a barrier it couldn’t climb', 'Light bending in glass'], 1, 'The wave fades inside the barrier, but a little of it can reach the far side.'],
  ['Make a barrier thicker. What happens to tunnelling?', ['It becomes less likely', 'It becomes more likely', 'Nothing changes'], 0, 'The wave has more distance to fade before it gets out.'],
  ['What is a qubit?', ['A tiny battery', 'A kind of atom', 'A system with two basic states that can be combined'], 2, 'It can be 0, 1 or a mix of both until you measure it.'],

  ['A coin-like qubit is in an equal mix of 0 and 1. What is the chance of measuring 0?', ['One quarter', 'One half', 'Certain'], 1, 'Equal parts give equal chances, so it is one half each.'],
  ['Double a particle’s momentum. What happens to its wavelength?', ['It halves', 'It doubles', 'It stays the same'], 0, 'Wavelength is Planck’s constant divided by momentum.'],
  ['What does the uncertainty principle limit?', ['How cold an atom can get', 'How fast light can go', 'How sharply position and momentum can both be set'], 2, 'Squeeze one and the other spreads out.'],
  ['Is the uncertainty principle caused by bad instruments?', ['Yes', 'No', 'Only with old ones'], 1, 'It comes from the wave itself, even with perfect instruments.'],

  ['An electron is trapped in a box. Which energies can it have?', ['Only certain steps', 'Any energy at all', 'Always zero'], 0, 'Only waves that fit between the walls are allowed.'],
  ['Make the box smaller. What happens to the lowest energy?', ['It goes down', 'It goes up', 'It becomes zero'], 1, 'A tighter fit means a shorter wave, and a shorter wave has more energy.'],
  ['Can that trapped electron sit perfectly still?', ['Yes, at zero energy', 'Yes, if the box is large', 'No'], 2, 'A wave that fits the box always has some energy left.'],
  ['Why do glowing gases show thin coloured lines?', ['Atoms can only jump between fixed levels', 'The glass filters the light', 'The gas is moving'], 0, 'Each jump gives out one exact colour.'],

  ['Hydrogen’s lowest level is −13.6 eV. What does the minus sign mean?', ['The electron moves backwards', 'The electron is bound to the atom', 'The measurement failed'], 1, 'You would have to add 13.6 eV to pull it free.'],
  ['What is an orbital?', ['A track the electron runs along', 'A ring made of metal', 'A cloud of where the electron might be'], 2, 'It describes chances, not a path.'],
  ['What is a node in a wavefunction?', ['A place where the particle is never found', 'The most likely place', 'The edge of the atom'], 0, 'The wave is zero there, so the chance is zero too.'],
  ['Chances of 0.2 and 0.5 are taken, and one outcome is left. What is its chance?', ['0.7', '0.3', '0.1'], 1, 'All the chances together must add up to 1.'],

  ['Two particles are entangled. What does measuring one tell you?', ['Nothing about the other', 'What to expect from the other', 'Where the other one is going'], 1, 'Their results are linked, however far apart they are.'],
  ['Can entanglement send a message faster than light?', ['No', 'Yes', 'Only in space'], 0, 'Each result on its own looks random. The link shows only when you compare notes.'],
  ['What does the X gate do to a qubit?', ['Erases it', 'Measures it', 'Swaps 0 and 1'], 2, 'It is the quantum version of a NOT.'],
  ['Apply an H gate twice in a row. What do you get?', ['A random state', 'The state you started with', 'Always 1'], 1, 'The second H undoes the first.'],

  ['What does an LED use to make light?', ['A tiny flame', 'Friction', 'Electrons dropping across an energy gap'], 2, 'The size of the gap sets the colour.'],
  ['Which tool uses tunnelling to see single atoms?', ['A scanning tunnelling microscope', 'A magnifying glass', 'A telescope'], 0, 'The tunnelling current changes sharply with tiny changes in distance.'],
  ['You detect which slit each electron goes through. What happens to the stripes?', ['They get brighter', 'They disappear', 'They turn blue'], 1, 'Once the path is recorded, the two paths no longer interfere.'],
  ['An experiment with a 35% chance runs 200 times. About how many successes?', ['7', '35', '70'], 2, 'Multiply 200 by 0.35. The real count will wobble around 70.'],
];

const Daily = (() => {
  const card = document.querySelector('#daily-card');
  const strip = document.querySelector('#streak');
  const chip = document.querySelector('#streak-chip');
  if (!card) return null;
  const PER_DAY = 4;
  const flame = '<svg class="flame" aria-hidden="true" viewBox="0 0 20 24"><path d="M10.4 1.2c.6 4-4.9 6.6-4.9 12.2 0 .8.2 1.5.4 2.1-1-.6-1.7-1.8-1.8-3.2C2.6 13.700 2 15.200 2 16.600 2 20.400 5.500 23 10 23s8-2.800 8-7.200c0-6.200-6.200-8.300-7.600-14.600Z"/></svg>';

  // Days are counted in the visitor's own time zone
  const stamp = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const today = () => stamp(new Date());
  const shifted = (days) => { const d = new Date(); d.setDate(d.getDate() + days); return stamp(d); };
  function todaysSet() {
    const now = new Date();
    const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
    const sets = QUESTIONS.length / PER_DAY;
    return QUESTIONS.slice((day % sets) * PER_DAY, (day % sets) * PER_DAY + PER_DAY);
  }

  const keyFor = (name) => `quantum-in-four:daily:${name ? 'profile:' + name.toLowerCase() : 'guest'}`;
  let memory = null;       // used when the browser keeps nothing
  function read(name = activeName) {
    try { return JSON.parse(localStorage.getItem(keyFor(name))) ?? { days: [], date: '', picks: [] }; }
    catch { return memory ?? { days: [], date: '', picks: [] }; }
  }
  function write(record, name = activeName) {
    memory = record;
    try { localStorage.setItem(keyFor(name), JSON.stringify(record)); } catch { /* Kept for this visit only. */ }
  }
  function current() {
    const record = read();
    return record.date === today() ? record : { ...record, date: today(), picks: [] };
  }
  function streakOf(days) {
    const done = new Set(days);
    let at = done.has(today()) ? 0 : -1;
    let n = 0;
    while (done.has(shifted(at))) { n++; at--; }
    return n;
  }

  let showing = 0;
  function render(focus = false) {
    const set = todaysSet();
    const record = current();
    const finished = record.picks.length >= PER_DAY;
    if (!finished && showing > record.picks.length) showing = record.picks.length;
    const dots = set.map((_, i) => `<i class="${i < record.picks.length ? (record.picks[i] === set[i][2] ? 'right' : 'wrong') : i === showing ? 'now' : ''}"></i>`).join('');
    if (finished && showing >= PER_DAY) {
      const right = record.picks.filter((pick, i) => pick === set[i][2]).length;
      const n = streakOf(record.days);
      card.innerHTML = `<div class="daily-top"><span>Today’s four</span><span class="dots" aria-hidden="true">${dots}</span></div>
        <h3 tabindex="-1">${right} of 4 today.</h3>
        ${activeName
          ? `<p class="line">${n > 1 ? `That’s ${n} days in a row.` : 'Your streak starts today.'} Four new ones tomorrow.</p>`
          : '<p class="line">Four new ones tomorrow. Sign up and today counts as day one of your streak.</p><div class="actions"><button type="button" class="btn btn-primary" data-signup>Sign up and keep it</button></div>'}`;
    } else {
      const [question, options, answer, why] = set[showing];
      const pick = record.picks[showing];
      const answered = pick !== undefined;
      card.innerHTML = `<div class="daily-top"><span>Question ${showing + 1} of 4</span><span class="dots" aria-hidden="true">${dots}</span></div>
        <h3 tabindex="-1">${question}</h3>
        <div class="picks">${options.map((option, i) => `<button type="button" data-pick="${i}"${answered ? ' disabled' : ''} class="${answered && i === answer ? 'right' : answered && i === pick ? 'wrong' : ''}"><span>${option}</span></button>`).join('')}</div>
        <div class="why" role="status">${answered ? `<p>${pick === answer ? 'Right.' : 'Not quite.'} ${why}</p><button type="button" class="btn btn-primary" data-next>${showing === PER_DAY - 1 ? 'See how you did' : 'Next question'}</button>` : ''}</div>`;
    }
    if (focus) card.querySelector('h3').focus({ preventScroll: true });
    renderStreak(record);
  }

  function renderStreak(record) {
    const done = new Set(record.days);
    const n = streakOf(record.days);
    const week = [-6, -5, -4, -3, -2, -1, 0].map((shift) => {
      const date = new Date(); date.setDate(date.getDate() + shift);
      const hit = done.has(stamp(date));
      return `<li class="${hit ? 'hit' : ''}${shift === 0 ? ' today' : ''}"><i>${hit ? flame : ''}</i><span>${date.toLocaleDateString('en', { weekday: 'short' }).slice(0, 2)}</span></li>`;
    }).join('');
    strip.innerHTML = `<p class="streak-n"><strong>${activeName ? n : 0}</strong> day streak</p><ol aria-label="The last seven days">${week}</ol>
      ${activeName ? '' : '<button type="button" class="ref" data-signup>Sign up to keep a streak</button>'}`;
    chip.hidden = !activeName;
    chip.innerHTML = `${flame}<span>${n}<span class="sr-only"> day streak</span></span>`;
  }

  card.addEventListener('click', (event) => {
    const pick = event.target.closest('[data-pick]');
    if (pick) {
      const record = current();
      record.picks[showing] = Number(pick.dataset.pick);
      if (record.picks.length >= PER_DAY && !record.days.includes(today())) record.days.push(today());
      write(record);
      render();
      card.querySelector('[data-next]')?.focus({ preventScroll: true });
    }
    if (event.target.closest('[data-next]')) { showing++; render(true); }
  });
  document.addEventListener('click', (event) => { if (event.target.closest('[data-signup]')) openAccount(true); });

  // Signing up part-way through the day keeps what was answered as a guest
  window.addEventListener('profilechange', () => {
    if (activeName) {
      const guest = read('');
      const mine = read();
      if (guest.date === today() && guest.picks.length && !(mine.date === today() && mine.picks.length)) {
        mine.date = guest.date;
        mine.picks = guest.picks;
        if (guest.days.includes(today()) && !mine.days.includes(today())) mine.days.push(today());
        write(mine);
        write({ days: [], date: '', picks: [] }, '');
      }
    }
    showing = Math.min(current().picks.length, PER_DAY);
    render();
  });
  showing = Math.min(current().picks.length, PER_DAY);
  render();
  return { streak: () => streakOf(read().days) };
})();
