'use strict';

// Four basic questions a day, the same four for everyone, and a streak for people
// with an account. The questions repeat after four weeks. Add more rows to `QUESTIONS` or to
// the plain list under it, four per day, and the cycle grows by itself.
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

// More questions, one per line: question ¦ right answer ¦ wrong ¦ wrong ¦ why.
// The place of the right answer is spread over the three buttons, the same way every time.
QUESTIONS.push(...`
How many atoms fit side by side across a human hair? ¦ About 800,000 ¦ About 800 ¦ About 8 ¦ An atom is about 0.1 nm wide, and a hair about 0.08 mm.
What does 10⁻³ mean? ¦ One thousandth ¦ Minus one thousand ¦ One thousand ¦ A negative power tells you to divide by ten, here three times.
Which energy unit suits a single electron? ¦ The electronvolt ¦ The joule ¦ The kilowatt-hour ¦ A joule is enormous for one electron.
What is momentum? ¦ Mass times speed ¦ Mass divided by speed ¦ Half the mass times speed ¦ It tells you how hard a moving thing is to stop.

A car goes three times as fast. How much more kinetic energy does it have? ¦ 9 times ¦ 3 times ¦ 6 times ¦ The speed is squared, and 3 × 3 = 9.
A leaf floats on a pond while ripples pass. What does it do? ¦ Bobs up and down ¦ Travels with the ripples ¦ Sinks ¦ The pattern moves on. The water, and the leaf, stay.
At a fixed speed, a shorter wavelength means what? ¦ A higher frequency ¦ A lower frequency ¦ The same frequency ¦ Speed is frequency times wavelength, so one goes up when the other goes down.
Which of these needs no material to travel through? ¦ Light ¦ Sound ¦ A water wave ¦ Light crosses empty space from the Sun to us.

What holds electrons near the nucleus? ¦ Opposite charges attract ¦ Gravity ¦ Glue-like particles between them ¦ The nucleus is positive and the electrons are negative.
Two fair coins are tossed. What is the chance of two heads? ¦ One quarter ¦ One half ¦ One third ¦ The tosses are independent, so multiply: ½ × ½.
What is the average roll of a normal dice? ¦ 3.5 ¦ 3 ¦ 6 ¦ An average may be a value you never actually roll.
You toss five heads in a row. What is the chance of heads next? ¦ One half ¦ Almost zero ¦ Almost certain ¦ The coin has no memory.

What did Planck say about energy? ¦ It is exchanged in whole packets ¦ It can never change ¦ It is always the same ¦ Each packet has the size hf.
Which star is hotter? ¦ The blue one ¦ The red one ¦ They are the same ¦ Hotter things shine most at shorter wavelengths.
What is a photon? ¦ A packet of light ¦ A kind of atom ¦ A camera part ¦ Each one carries energy hf.
Brighter light of the same colour has what? ¦ More photons ¦ Stronger photons ¦ Faster photons ¦ Brightness is the number. Colour sets the energy of each.

Light frees electrons from a metal. What is this called? ¦ The photoelectric effect ¦ The greenhouse effect ¦ Refraction ¦ Einstein explained it with photons in 1905.
Does a photon have momentum? ¦ Yes, though it has no mass ¦ No ¦ Only in glass ¦ Its momentum is h divided by its wavelength.
What can push a spacecraft with a solar sail? ¦ Sunlight ¦ Air ¦ Sound ¦ Photons carry momentum, and in space the tiny pushes add up.
How can we tell which elements are in a star? ¦ By the lines in its light ¦ By its size ¦ By its distance ¦ Every element has its own set of colours.

How much energy frees the electron from hydrogen’s lowest level? ¦ 13.6 eV ¦ 1 eV ¦ 1000 eV ¦ It has to climb from −13.6 eV to zero.
Why can you hear around a corner? ¦ Sound waves spread at the doorway ¦ Sound is a particle ¦ Walls copy the sound ¦ The wavelength of sound is about as big as a door.
Two crests meet. What do you get? ¦ A taller crest ¦ Flat water ¦ A hole ¦ Their heights add up.
How do noise-cancelling headphones work? ¦ They add a wave that is out of step ¦ They block all air ¦ They slow the sound ¦ Crest meets trough, and the noise cancels.

Does a thrown ball have a wavelength? ¦ Yes, but far too small to notice ¦ No ¦ Yes, about a metre ¦ It is about 10⁻³⁴ m.
Why can an electron microscope see smaller things than a light microscope? ¦ Fast electrons have a shorter wavelength ¦ Electrons are brighter ¦ It has bigger lenses ¦ Details smaller than the wavelength stay hidden.
What acted as the tiny slits that first showed electron waves? ¦ Rows of atoms in a crystal ¦ A spider’s web ¦ Two pinholes in paper ¦ The atoms are about one electron wavelength apart.
Which is the biggest of these that has been seen to interfere? ¦ A clump of 7,000 atoms ¦ A single electron ¦ A grain of sand ¦ It was done with sodium in 2026. No sharp size limit has been found.

Fire electrons at two slits one at a time. What builds up? ¦ Stripes ¦ Two heaps ¦ One spot ¦ Each electron interferes with itself.
Make the slits closer together. What do the stripes do? ¦ Spread apart ¦ Squeeze together ¦ Vanish ¦ The distance between stripes is λD/d.
Does a person have to look for the stripes to vanish? ¦ No, any record is enough ¦ Yes ¦ Only at night ¦ A machine that nobody reads has the same effect.
Is an electron a wave or a particle? ¦ Neither, in the everyday sense ¦ Only a wave ¦ Only a particle ¦ It is a quantum object. The experiment decides which side you see.

Can an amplitude be negative? ¦ Yes ¦ No ¦ Only for light ¦ That is why amplitudes can cancel.
Can a probability be negative? ¦ No ¦ Yes ¦ Only in quantum mechanics ¦ It is a squared size, so it runs from 0 to 1.
An amplitude is 0.8. What is the chance? ¦ 64% ¦ 80% ¦ 40% ¦ Square it: 0.8 × 0.8 = 0.64.
How do you read the symbol |ψ⟩? ¦ Ket psi ¦ Bar p ¦ Psi squared ¦ A ket is just a neat way to name a state.

What did Schrödinger’s cat story ask? ¦ Where the quantum world ends ¦ How cats sleep ¦ How to build a box ¦ No real cat was ever used.
Why do we never see a cat in two states at once? ¦ Its surroundings record it at once ¦ Cats are too clever ¦ Boxes are never closed ¦ Any record destroys the interference.
Quantum mechanics predicts single results. True? ¦ No, usually only the chances ¦ Yes, always ¦ Yes, for small atoms ¦ But it predicts the chances extremely well.
A state can give 10 or 20, half and half. What is the average? ¦ 15 ¦ 10 ¦ 30 ¦ Multiply each value by its chance and add.

What does Δx mean? ¦ The spread in position ¦ The speed ¦ The exact position ¦ It says how scattered many results are.
Send electrons through a narrower slit. What does the beam do? ¦ Spreads out more ¦ Gets narrower ¦ Stops ¦ A sharper position means a wider spread in momentum.
Does the uncertainty principle matter for a car? ¦ Not in any way you could measure ¦ Yes, a lot ¦ Only on motorways ¦ ℏ is far too small for that.
Which can be known exactly at the same time as the other? ¦ An electron’s mass and its charge ¦ Its position and its momentum ¦ Its up–down and left–right spin ¦ Only some pairs fight each other.

Why do atoms not collapse? ¦ Squeezing the electron costs too much energy ¦ The nucleus is empty ¦ Electrons are glued in place ¦ A smaller space means a larger momentum spread.
What is special about liquid helium? ¦ It never freezes at normal pressure ¦ It is the hottest liquid ¦ It is a metal ¦ Its light atoms keep moving, even near absolute zero.
Can zero-point energy run a machine? ¦ No, it is already the lowest energy ¦ Yes, easily ¦ Only in space ¦ There is no lower state to fall to.
What does a guitar string teach us about atoms? ¦ Only patterns that fit are allowed ¦ Atoms make music ¦ Strings are made of light ¦ A wave held at both ends has a fixed set of shapes.

A box has a lowest energy of 1 eV. What is the third level? ¦ 9 eV ¦ 3 eV ¦ 6 eV ¦ The energy grows with n², and 3² = 9.
What do quantum dots change to get a new colour? ¦ Their size ¦ Their paint ¦ Their weight ¦ A smaller dot has a bigger gap, so its light is bluer.
Why is glass clear? ¦ Visible photons fit none of its gaps ¦ It has no electrons ¦ It is a liquid ¦ A photon is absorbed only if its energy matches a gap.
Where was helium first discovered? ¦ In sunlight ¦ In a balloon ¦ In the sea ¦ Its lines were seen in 1868, and it is named after the Sun.

What shape is an s orbital? ¦ A ball ¦ A ring ¦ A dumbbell ¦ The electron is equally likely in every direction.
How many electrons fit in one orbital? ¦ Two ¦ One ¦ Eight ¦ They need opposite spins.
Which rule stops all electrons from sharing the lowest orbital? ¦ Pauli’s exclusion principle ¦ Newton’s first law ¦ The Born rule ¦ No two electrons in an atom share all four quantum numbers.
Why does helium hardly react with anything? ¦ Its outer shell is full ¦ It is too light ¦ It has no electrons ¦ Atoms with full shells leave others alone.

What did the Stern–Gerlach beam do? ¦ Split into two ¦ Spread into a smear ¦ Turn back ¦ Spin gives only two results.
Is an electron really spinning like a ball? ¦ No ¦ Yes ¦ Only when hot ¦ Spin is a built-in property, like charge.
Measure “up” twice in the same direction. What is the second result? ¦ Up ¦ Down ¦ Either, half and half ¦ The first result has set the state.
What does measuring left–right do to a known up–down spin? ¦ Erases it ¦ Doubles it ¦ Nothing ¦ The two cannot both be definite.

A particle tunnels through a barrier. What happens to its energy? ¦ It stays the same ¦ It is used up ¦ It doubles ¦ Only the chance of getting through is small.
What tunnels out in alpha decay? ¦ Two protons and two neutrons ¦ One electron ¦ A photon ¦ The package leaves the nucleus without climbing its wall.
Why can the Sun shine at “only” 15 million degrees? ¦ Protons tunnel through their repulsion ¦ It is on fire ¦ It reflects other stars ¦ Without tunnelling, fusion would be far too rare.
Could you walk through a wall by tunnelling? ¦ The chance is zero for all practical purposes ¦ Yes, if you are quick ¦ Yes, with practice ¦ You are far too heavy, and the wall is far too thick.

What did Einstein call “spooky action at a distance”? ¦ Entanglement ¦ Gravity ¦ Magnetism ¦ He hoped for a simpler explanation.
Whose test showed that hidden local answers do not work? ¦ John Bell’s ¦ Isaac Newton’s ¦ Marie Curie’s ¦ Experiments break his limit, and the 2022 Nobel Prize honoured that work.
Entangled spins are always opposite. One is up. The other is? ¦ Down ¦ Up ¦ Undecided ¦ Along the same direction, that is certain.
What can entanglement help two people share? ¦ A secret key ¦ A faster-than-light call ¦ Their thoughts ¦ And they notice if someone listens in.

What does the L in “laser” stand for? ¦ Light ¦ Long ¦ Line ¦ Light amplification by stimulated emission of radiation.
What must be true in a laser? ¦ More atoms are up than down ¦ All atoms are at rest ¦ The gas is frozen ¦ Only then does the light grow instead of fading.
Which LED colour needs the biggest gap? ¦ Blue ¦ Red ¦ Green ¦ Blue photons carry the most energy of the three.
What is silicon? ¦ A semiconductor ¦ A metal like copper ¦ A gas ¦ Its small gap lets us switch it on and off.

What is a transistor? ¦ A tiny switch ¦ A tiny battery ¦ A tiny lamp ¦ A small voltage turns a current on or off.
What is a “hole” in a semiconductor? ¦ A missing electron ¦ A drilled gap ¦ A broken atom ¦ It moves like a positive charge.
Which part of your body’s atoms does MRI use? ¦ The nuclei of hydrogen ¦ The electrons of iron ¦ The carbon bonds ¦ They have spin and act like small magnets.
Does MRI use X-rays? ¦ No, radio waves ¦ Yes ¦ Only for bones ¦ Its photons are far too weak to break molecules.

You read out a qubit. What do you get? ¦ 0 or 1 ¦ Both at once ¦ A colour ¦ A measurement gives one definite result.
How many amplitudes describe 3 qubits? ¦ 8 ¦ 3 ¦ 6 ¦ Every new qubit doubles the number.
Will quantum computers speed up everything? ¦ No, only certain problems ¦ Yes ¦ Only games ¦ Interference helps only when the problem has the right structure.
Why are qubits so hard to build? ¦ Any contact leaves a record and spoils them ¦ They are too heavy ¦ They need sunlight ¦ That is why they are kept cold and well shielded.

What makes atoms such good clocks? ¦ All atoms of one kind are identical ¦ They are heavy ¦ They tick loudly ¦ Every caesium atom absorbs exactly the same frequency.
What does GPS depend on? ¦ Atomic clocks ¦ Compasses ¦ Telescopes ¦ An error of a millionth of a second means about 300 metres.
Someone listens in on a quantum key. What gives them away? ¦ Mistakes in the key ¦ A loud noise ¦ A slower connection ¦ Measuring in the wrong direction disturbs the photons.
Which constant appears in nearly every quantum formula? ¦ Planck’s constant, h ¦ The number π only ¦ The speed of sound ¦ It is tiny, which is why daily life looks smooth.
`.trim().split('\n').filter(Boolean).map((line, i) => {
  const [question, right, a, b, why] = line.split(' ¦ ');
  const place = i % 3;
  const options = [a, b];
  options.splice(place, 0, right);
  return [question, options, place, why];
}));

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
