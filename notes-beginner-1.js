'use strict';

// Beginner notes, Days 1 to 7. The marks used here are explained in notes.js.
addNotes('beginner', String.raw`
# Very small numbers
## 1.1 | What quantum mechanics is about
~ Quantum mechanics is the set of rules that very small things, such as atoms, electrons and light, follow.
Look at any object near you: a cup, a phone, your own hand. If you could keep zooming in, you would first see fibres and cells, then molecules, then **atoms**. Everything around you is built from atoms, and atoms are built from even smaller pieces.
For big things, such as a ball, a car or a planet, we have very reliable rules. Throw a ball and you can work out where it will land. These rules are called **classical physics**. People expected the same rules to work for atoms too, only on a smaller scale.
They do not. Around the year 1900, experiments on light and atoms kept giving results that classical physics said were impossible. Scientists had to build a new set of rules. That set of rules is **quantum mechanics**.
It has a reputation for being strange, and some of it is. But it is also the most carefully tested theory we have, and the phone or laptop you are reading this on works because of it.
In this course we build it up slowly:
- Week 1: the basic physics and maths you need, and the experiments that broke the old rules.
- Week 2: how light and matter behave like waves and like particles.
- Week 3: probability, uncertainty and why atoms have fixed energy levels.
- Week 4: spin, tunnelling, entanglement, and the technology built on them.
You do not need any physics to begin. If you can add, multiply and divide, you are ready.
* Everything is made of atoms.
* Classical physics works for big things but fails for very small ones.
* Quantum mechanics is the set of rules for very small things.
? Why did scientists need a new theory around 1900? ¦ Experiments on light and atoms gave results that classical physics could not explain.

## 1.1 | Powers of ten
~ A power of ten is a short way to write very big and very small numbers without rows of zeros.
An atom is about 0.0000000001 metres wide. Writing that many zeros is slow, and it is easy to lose one. So we use **powers of ten**.
The small raised number is called the **power**, or exponent. When it is positive, it tells you how many times to multiply by ten:
= 10³ = 10 × 10 × 10 = 1000
When the power is negative, it tells you how many times to divide by ten:
= 10⁻³ = 1 ÷ 10 ÷ 10 ÷ 10 = 0.001
| Power | Number | In words
| 10⁶ | 1,000,000 | one million
| 10³ | 1000 | one thousand
| 10⁰ | 1 | one
| 10⁻³ | 0.001 | one thousandth
| 10⁻⁶ | 0.000001 | one millionth
| 10⁻⁹ | 0.000000001 | one billionth
For numbers that are not exact powers of ten, write a number between 1 and 10, then multiply by a power. This is called **scientific notation**. For example, 5000 is 5 × 10³ and 0.0005 is 5 × 10⁻⁴.
A quick way to do it: move the decimal point until you have a number between 1 and 10, and count the moves. Moving left gives a positive power. Moving right gives a negative one.
+ Write 0.00032 in scientific notation ¦ Move the decimal point right until you reach 3.2. ¦ That takes 4 moves to the right, so the power is −4. ¦ 0.00032 = 3.2 × 10⁻⁴
! Reading 10⁻³ as a negative number. It is not below zero. It is a small positive number, 0.001.
* A positive power means a big number. A negative power means a small one.
* 10⁰ is always 1.
? Write 45,000 in scientific notation. ¦ 4.5 × 10⁴. The decimal point moves 4 places to the left.

## 1.1 | Calculating with powers of ten
~ To multiply powers of ten, add the powers. To divide them, subtract.
Powers of ten do not only save space. They also make calculations with huge and tiny numbers easy.
**Multiplying: add the powers.** Look at why it works. 10² × 10³ means (10 × 10) × (10 × 10 × 10). That is five tens multiplied together, so the answer is 10⁵. The powers 2 and 3 simply added up.
= 10⁵ × 10⁻⁸ = 10⁵⁻⁸ = 10⁻³
**Dividing: subtract the powers.** Dividing cancels some of the tens, so the bottom power is taken away from the top one.
= {10⁸|10⁻⁷} = 10⁸⁻⁽⁻⁷⁾ = 10¹⁵
Taking away a negative number is the same as adding, which is why 8 − (−7) becomes 15.
When there are ordinary numbers in front, deal with them separately, and then deal with the powers.
+ Work out (3 × 10⁸) ÷ (5 × 10⁻⁷) ¦ First the front numbers: 3 ÷ 5 = 0.6 ¦ Then the powers: 8 − (−7) = 15, so we have 0.6 × 10¹⁵ ¦ Tidy up so the front number is between 1 and 10: 6 × 10¹⁴
Remember this answer. In Lecture 4 of Day 3 you will see that it is the frequency of green light.
! Adding the powers when adding numbers. The rule is only for multiplying. For 10³ + 10², work it out in full: 1000 + 100 = 1100.
* Multiply: add the powers. Divide: subtract the powers.
* Handle the front numbers and the powers separately.
? Work out (2 × 10⁴) × (4 × 10⁻⁹). ¦ 2 × 4 = 8, and 4 + (−9) = −5. The answer is 8 × 10⁻⁵.

## 1.1 | Units for tiny things
~ Physicists use small units, such as the nanometre and the electronvolt, so that numbers for atoms are easy to handle.
A number means nothing without a **unit**. “The length is 5” could mean 5 metres or 5 kilometres. In everyday life we choose a unit that fits: metres for a room, kilometres for a road. Tiny things need tiny units.
| Unit | Meaning | Used for
| nanometre (nm) | 10⁻⁹ m | Atoms and light waves
| joule (J) | Standard unit of energy | Everyday energy
| electronvolt (eV) | 1.602 × 10⁻¹⁹ J | Energy of one electron or one particle of light
| hertz (Hz) | One cycle per second | Frequency
A **nanometre** is a billionth of a metre. An atom is about 0.1 nm wide. A human hair is about 0.08 mm thick, which is roughly 800,000 atoms side by side.
A **joule** is about the energy needed to lift a small apple by one metre. That is far too big for one electron. So we use the **electronvolt**: the energy one electron gains when a 1 volt battery pushes it. Energies inside atoms are usually a few electronvolts, which are nice, simple numbers.
+ Change 2 eV into joules ¦ 1 eV = 1.602 × 10⁻¹⁹ J ¦ 2 × 1.602 × 10⁻¹⁹ = 3.204 × 10⁻¹⁹ J
+ Change 500 nm into metres ¦ 1 nm = 10⁻⁹ m ¦ 500 × 10⁻⁹ = 5 × 10⁻⁷ m
! Mixing units. Before you put numbers into a formula that uses standard units, change nm into m, and eV into J.
* 1 nm = 10⁻⁹ m, and an atom is about 0.1 nm wide.
* 1 eV is a tiny amount of energy that suits single electrons.
? Why do we not use joules for a single electron? ¦ A joule is enormous for one electron. We would always be writing powers like 10⁻¹⁹, so electronvolts are easier.

# Motion and energy
## 1.2 | Mass, speed and momentum
~ Momentum is mass times speed. It tells you how hard a moving object is to stop.
Three simple ideas describe a moving object.
**Mass** is how much matter an object has. We measure it in kilograms (kg). **Speed** is how far it goes in each second, measured in metres per second (m/s).
Now imagine catching a tennis ball that comes at you slowly. Easy. Now imagine the same ball coming very fast, or a bowling ball coming slowly. Both are harder to stop. So the “push” of a moving object depends on its mass and on its speed. We call this **momentum**, and use the letter p:
= p = m v
Here m is the mass and v is the speed. The unit is kg m/s.
Momentum also has a **direction**. A ball moving right and a ball moving left at the same speed have opposite momentum. We can write one as positive and the other as negative.
+ Find the momentum of a 0.06 kg tennis ball moving at 50 m/s ¦ p = m v ¦ p = 0.06 × 50 ¦ p = 3 kg m/s
Why do we care? In quantum mechanics, momentum turns out to be more important than speed. In Week 2 you will see that the momentum of an electron decides its wavelength.
! Thinking a light object always has little momentum. A light object moving very fast can have more momentum than a heavy one that is barely moving.
* p = m v
* More mass or more speed means more momentum.
* Momentum has a direction.
? A 2 kg ball moves at 3 m/s. What is its momentum? ¦ p = 2 × 3 = 6 kg m/s.

## 1.2 | Kinetic energy
~ Kinetic energy is the energy an object has because it is moving.
**Energy** is the ability to make something happen: to move, heat, bend or break something. A moving hammer can drive a nail into wood. A hammer lying on a table cannot. The difference is the energy of motion, called **kinetic energy**. We use the letter K:
= K = {1|2} m v²
The small 2 on v means “squared”, or v × v. This square matters a lot. If you double the speed, the kinetic energy does not double. It becomes 2 × 2 = 4 times bigger. At three times the speed, it is 9 times bigger. This is why a car crash at high speed is so much worse than one at low speed.
+ A 2 kg ball rolls at 3 m/s. Find its kinetic energy ¦ K = ½ m v² ¦ v² = 3 × 3 = 9 ¦ K = ½ × 2 × 9 = 9 J
+ Now the same ball at 6 m/s ¦ v² = 6 × 6 = 36 ¦ K = ½ × 2 × 36 = 36 J, which is four times as much
Kinetic energy has no direction. A ball moving left and a ball moving right at the same speed have the same kinetic energy.
! Squaring the whole thing. Only the speed is squared. First work out v × v, then multiply by the mass, then take half.
* K = ½ m v²
* Double the speed gives four times the energy.
? If the speed of a ball becomes three times larger, what happens to its kinetic energy? ¦ It becomes nine times larger, because the speed is squared.

## 1.2 | Potential energy and total energy
~ Potential energy is stored energy that depends on position. The total energy of an isolated system never changes.
Hold a ball high above the ground. It is not moving, so it has no kinetic energy. But let go, and it speeds up. The energy had to come from somewhere. It was stored in the ball’s **position**. Stored energy like this is called **potential energy**.
A stretched rubber band, a wound-up spring and a ball at the top of a hill all have potential energy. So does an electron near the centre of an atom, because an electrical force pulls on it. You will meet that one again and again.
As the ball falls, its potential energy goes down and its kinetic energy goes up by the same amount. The total stays the same:
= total energy = kinetic energy + potential energy
This is the law of **conservation of energy**. Energy in an isolated system is never created or destroyed. It only changes from one form to another.
@ hill
+ A ball has 20 J of potential energy at the top of a hill and starts from rest. What is its kinetic energy when 5 J of potential energy is left? ¦ The total is 20 + 0 = 20 J, and it cannot change ¦ Kinetic energy = 20 − 5 = 15 J
A ball with 20 J in total can never climb a hill that needs 25 J. It rolls up, stops and comes back. Keep this in mind. In Week 4 you will see that a quantum particle can sometimes appear on the other side of such a hill.
* Potential energy is stored in position.
* Energy changes form, but the total stays the same.
? A ball falls from a shelf. What happens to its potential energy? ¦ It turns into kinetic energy as the ball speeds up. The total stays the same until the ball hits the ground, where some becomes heat and sound.

## 1.2 | Linking energy and momentum
~ Kinetic energy can be written using momentum instead of speed: K = p²/2m.
You now know two formulas for a moving object: p = m v and K = ½ m v². They use the same m and v, so we can join them.
Start with the momentum, p = m v. Divide both sides by m, and you get v = p/m. Now put this in place of v in the kinetic energy formula:
= K = {1|2} m v² = {1|2} m × {p²|m²} = {p²|2m}
One m on top cancels one m at the bottom, and we are left with a very useful result:
= K = {p²|2m}
It says exactly the same thing as ½ m v². It just uses momentum. In quantum mechanics we usually know the momentum of a particle and not its speed, so this is the form you will see most.
+ An object of mass 2 kg has momentum 6 kg m/s. Find its kinetic energy ¦ p² = 6 × 6 = 36 ¦ 2m = 2 × 2 = 4 ¦ K = 36 ÷ 4 = 9 J
Check it the old way. The speed is p/m = 6/2 = 3 m/s, so K = ½ × 2 × 9 = 9 J. Both ways agree.
There is one more thing to read from the formula. The mass is at the bottom. So for the **same momentum**, a lighter object has **more** kinetic energy. That is why electrons, which are extremely light, can have a lot of energy with only a little momentum.
! Forgetting that these formulas are for speeds much lower than the speed of light. Close to the speed of light you need Einstein’s relativity. We will not need it for the electrons in this course.
* K = p²/2m is the same as K = ½ m v².
* With equal momentum, the lighter particle has more energy.
? If the momentum of a particle doubles, what happens to its kinetic energy? ¦ It becomes four times larger, because p is squared.

# Waves and light
## 1.3 | What a wave is
~ A wave is a pattern that repeats in space and time, like ripples on water.
Drop a stone into a pond. Ripples spread out in circles. Now watch a leaf floating on the water. The ripples travel outwards, but the leaf just bobs up and down in the same place. This shows what a **wave** really is: the pattern travels, and it carries energy, but the water itself does not travel along with it.
Sound is a wave in the air. A plucked guitar string carries a wave. Light is a wave too. All of them can be described with the same few words.
@ wave
- **Crest**: the highest point of the wave.
- **Trough**: the lowest point.
- **Wavelength**, written λ (say “lambda”): the distance from one crest to the next.
- **Amplitude**: the height of a crest, measured from the middle line.
The wavelength tells you how stretched out the wave is. The amplitude tells you how strong it is. For sound, a bigger amplitude is louder. For light, it is brighter.
+ On a pond, one crest is at 10 cm and the next is at 14 cm. Find the wavelength ¦ Wavelength is the distance between neighbouring crests ¦ λ = 14 − 10 = 4 cm
! Measuring the amplitude from trough to crest. That is twice the amplitude. Measure from the middle line to the crest.
* A wave moves a pattern and its energy, not the material.
* Wavelength is a distance. Amplitude is a height.
? Two waves have the same wavelength but one is taller. What is different about them? ¦ Their amplitude. The taller one has a bigger amplitude, so it is stronger.

## 1.3 | Frequency and wave speed
~ Frequency is how many crests pass each second. Speed equals frequency times wavelength.
Stand at one spot by the water and count the crests as they pass. The number that pass in one second is the **frequency**, written f. Its unit is the **hertz** (Hz). One hertz means one cycle per second.
The time for one full cycle is called the **period**, written T. If 5 crests pass in a second, each one takes 1/5 of a second. So:
= f = {1|T}
Now for the speed. In one second, f crests go past, and each is a distance λ behind the one before. So in one second the wave moves f lots of λ:
= v = f λ
This one formula works for every kind of wave: water, sound and light.
+ A wave has a frequency of 2 Hz and a wavelength of 3 m. How fast does it move? ¦ v = f λ ¦ v = 2 × 3 = 6 m/s
+ Sound travels at 340 m/s. What is the wavelength of a 170 Hz note? ¦ Rearrange the formula: λ = v/f ¦ λ = 340 ÷ 170 = 2 m
Look at what happens if the speed cannot change. When f goes up, λ must go down, so that the product stays the same. A **higher frequency means a shorter wavelength**. This is one of the most used facts in the course.
! Mixing up period and frequency. The period is a time in seconds. The frequency is a count per second.
* f = 1/T and v = f λ
* At a fixed speed, a shorter wavelength means a higher frequency.
? A wave takes 0.5 seconds for one cycle. What is its frequency? ¦ f = 1 ÷ 0.5 = 2 Hz.

## 1.3 | Phase
~ Phase tells you where a wave is in its cycle, for example at a crest or at a trough.
Two people walk side by side. If their left feet land at the same moment, they are in step. If one person’s left foot lands with the other’s right, they are out of step. Their speed is the same and their stride is the same. Only the timing is different.
Waves have the same idea, and it is called **phase**. The phase tells you which part of the cycle the wave is in at a given place and moment: at a crest, at a trough, or somewhere between.
@ phase
- Two waves are **in phase** if their crests line up.
- They are **out of phase** if the crest of one lines up with the trough of the other. That is a shift of half a wavelength.
One full cycle is often counted as 360 degrees, like going once around a circle. A half cycle is 180 degrees, and a quarter cycle is 90 degrees. Physicists also use radians, where a full circle is 2π and a half circle is π. You do not need to calculate with these now. Just remember that phase means “where in the cycle”.
Why does this small idea matter so much? When two waves meet, their phase decides whether they help each other or cancel each other out. Almost everything surprising in quantum mechanics comes from this.
+ Two identical waves are shifted by a full wavelength. Are they in phase? ¦ A shift of one full wavelength moves each crest exactly onto the next crest ¦ So yes, they are in phase again
* Phase is the position within a cycle.
* In phase: crests meet crests. Out of phase: crests meet troughs.
? One wave is shifted by half a wavelength from another. What does a crest line up with? ¦ A trough. The two waves are completely out of phase.

## 1.4 | Light and colour
~ Light is an electromagnetic wave. Its wavelength decides its colour.
**Light** is a wave made of electric and magnetic fields, so we call it an **electromagnetic wave**. Unlike sound or water waves, it needs no material to travel through. It crosses empty space from the Sun to us in about eight minutes.
In empty space all light travels at the same speed, written c:
= c = 3.00 × 10⁸ m/s
Since v = f λ works for every wave, for light we write:
= c = f λ
The speed c never changes, so a shorter wavelength **always** means a higher frequency. Our eyes see different wavelengths as different colours, from about 400 nm (violet) to 700 nm (red).
@ spectrum
Visible light is only a small slice. Ultraviolet and X-rays have shorter wavelengths. Infrared, microwaves and radio waves have longer ones. They are all the same kind of wave.
+ Green light has a wavelength of 500 nm. What is its frequency? ¦ Change the units first: 500 nm = 500 × 10⁻⁹ m = 5 × 10⁻⁷ m ¦ f = c/λ = (3.00 × 10⁸) ÷ (5 × 10⁻⁷) ¦ f = 6.0 × 10¹⁴ Hz
That is 600 million million cycles every second. No wonder we do not notice light waving.
! Putting 500 straight into the formula. The 500 is in nanometres, and c is in metres per second. Change nm into m first.
* c = f λ, and c is always the same in empty space.
* Violet: short wavelength, high frequency. Red: long wavelength, low frequency.
? Which has the higher frequency, red light or violet light? ¦ Violet, because its wavelength is shorter.

# Atoms, chance and symbols
## 1.5 | What atoms are made of
~ An atom is a tiny, heavy nucleus surrounded by light, negatively charged electrons.
Everything is made of atoms, and every atom has the same basic parts:
| Part | Charge | Where it is
| Proton | Positive (+) | In the nucleus
| Neutron | None | In the nucleus
| Electron | Negative (−) | Around the nucleus
The **nucleus** is the centre of the atom. It is made of protons and neutrons packed tightly together. The **electrons** are much lighter and surround it.
**Electric charge** is what holds the atom together. Opposite charges attract, and like charges repel. So the positive nucleus pulls on the negative electrons, and the electrons push each other away.
@ atom
The sizes are hard to believe. The nucleus is about ten thousand to a hundred thousand times smaller than the atom, yet it holds more than 99.9% of the mass. If the atom were as big as a sports stadium, the nucleus would be about the size of a pea at the centre.
The number of protons decides which element an atom is. One proton makes hydrogen, two make helium and six make carbon. A normal atom has as many electrons as protons, so its total charge is zero.
Drawings often show electrons running around the nucleus like planets around the Sun. It is a handy picture for now, but it is **wrong**. In Week 3 you will learn what electrons really do.
* Nucleus: protons and neutrons, tiny and heavy.
* Electrons: negative, very light, around the nucleus.
* Opposite charges attract. Like charges repel.
? Where is almost all of an atom’s mass? ¦ In the nucleus, which holds more than 99.9% of it.

## 1.6 | Probability
~ A probability is a number from 0 to 1 that says how likely something is.
Will it rain tomorrow? Will the coin land on heads? We often cannot be sure, but we can say how likely something is. A **probability** is a number that does this.
- 0 means impossible.
- 1 means certain.
- 0.5 means it happens half the time.
You can write the same probability as a fraction, a decimal or a percentage: ¼ = 0.25 = 25%.
If all results are equally likely, divide the number you want by the total number. A box holds 3 red balls and 1 blue ball. The probability of picking blue is 1 out of 4, or ¼.
**Rule 1. All the probabilities add up to 1.** Something must happen. For the box, ¾ for red plus ¼ for blue makes 1.
**Rule 2. For independent events, multiply.** Two events are independent if one does not affect the other, like two coin tosses. The probability of two heads in a row is:
= {1|2} × {1|2} = {1|4}
Probability does not tell you what will happen next. It tells you the pattern over many tries. Toss a coin 10 times and you may get 7 heads. Toss it 10,000 times and you will be close to half.
+ A dice is rolled twice. What is the probability of two sixes? ¦ One six has probability 1/6 ¦ The rolls are independent, so multiply: 1/6 × 1/6 = 1/36 ¦ That is about 0.028, or 2.8%
! Thinking a coin “remembers”. After five heads in a row, the next toss is still 50–50.
* Probabilities run from 0 to 1 and add up to 1.
* Independent events: multiply.
? The chance of rain is 0.3. What is the chance of no rain? ¦ 1 − 0.3 = 0.7, because the two must add up to 1.

## 1.6 | Averages and spread
~ The average is each value times its probability, added together. The spread says how far results typically fall from it.
Roll a normal dice many times and write down every number. What is the average? You could add up all the results and divide, but there is a shortcut. Multiply each value by its probability, then add:
= average = 1 × {1|6} + 2 × {1|6} + 3 × {1|6} + 4 × {1|6} + 5 × {1|6} + 6 × {1|6} = 3.5
Notice something odd. The average is 3.5, but no single roll can ever show 3.5. An average describes the whole set of results, not one result. The same thing happens in quantum mechanics.
The average alone does not tell the full story. Look at two groups of test scores:
| Group | Scores | Average
| A | 49, 50, 51 | 50
| B | 0, 50, 100 | 50
Both averages are 50, but group B is far more scattered. We need a second number for this. It is called the **spread**, or **standard deviation**. It says how far results typically fall from the average. Group A has a small spread, and group B has a large one.
We write the spread with the symbol Δ (say “delta”). So Δx means the spread in x. Remember this symbol, because the famous uncertainty principle in Week 3 is a statement about two spreads.
+ A game pays 10 points with probability 0.2 and 0 points with probability 0.8. What is the average? ¦ 10 × 0.2 = 2 ¦ 0 × 0.8 = 0 ¦ Average = 2 + 0 = 2 points per game
* Average = value × probability, added over all values.
* Spread = how scattered the results are. Its symbol is Δ.
? Can the average be a value you never actually get? ¦ Yes. The average roll of a dice is 3.5, which is on no face.

## 1.7 | How to read the symbols
~ Physics uses a few Greek letters and signs. Once you can say them aloud, the equations become short sentences.
Equations look scary mostly because of unfamiliar symbols. There are not many of them, and each one just stands for an idea you already know or will meet soon.
| Symbol | Say it | Meaning
| λ | lambda | Wavelength
| ψ | psi | Wavefunction, or quantum state
| Δx | delta x | Spread in x
| h | h | Planck’s constant, a very small fixed number
| ℏ | h-bar | Planck’s constant divided by 2π
| φ | phi | Work function, the energy needed to leave a metal
| ≥ | at least | Greater than or equal to
| ≈ | about | Approximately equal to
A few habits help you read any equation:
- Two letters side by side are multiplied. So m v means m × v.
- A line between two things means divide. So h/λ is h divided by λ.
- A small number at the bottom right is just a label. E₁ is “the first energy”, not E times 1.
- A small number at the top right is a power. x² is x × x.
Now read this one aloud: “the momentum equals Planck’s constant divided by the wavelength.”
= p = {h|λ}
That is a complete sentence written in five symbols. You will learn why it is true in the next chapter.
+ Read “Δx ≈ 0.1 nm” in words ¦ Δx is the spread in position ¦ ≈ means about ¦ “The spread in position is about 0.1 nanometres”
! Trying to memorise equations as pictures. Say each one as a sentence first. If you can say it, you understand it.
* You have finished the basics. Come back to this table whenever a symbol looks strange.
? What is the difference between E₂ and E²? ¦ E₂ is a label, “the second energy”. E² means E multiplied by itself.

# The old picture and where it broke
## 2.1 | The clockwork world
~ In classical physics, if you know where everything is and how it moves, you can predict its whole future.
Before 1900, physics described the world like a perfect clock. An object has a **definite position** and a **definite speed** at every moment. If you know both, and you know the forces acting on it, Newton’s laws tell you exactly where it will be next, and at every moment after that.
This works wonderfully. It predicts eclipses hundreds of years ahead. It lets us build bridges, engines and rockets, and land spacecraft on other planets.
Three beliefs were hidden inside this picture. They felt so natural that nobody questioned them:
- An object always has an exact position and an exact speed, whether or not anyone looks.
- With enough information, the future can be predicted with certainty.
- Energy can have any value at all. You can always add a little more or take a little away, like water from a tap.
Quantum mechanics changes **all three**. That is why it felt so shocking. As you go through the course, watch for the moment when each belief breaks.
Classical physics is not useless now. For anything much bigger than an atom, the quantum rules give nearly the same answers as Newton’s laws. The old rules are a very good approximation for the world we can see.
* Classical physics: exact position, exact speed, exact future.
* It assumes energy can have any value.
* It is still an excellent approximation for big things.
? What two things must you know about an object, besides the forces, to predict its future in classical physics? ¦ Its position and its speed at one moment.

## 2.1 | Light as a wave, and three puzzles
~ By 1900 light was understood as a wave, but three experiments refused to fit the old picture.
Classical physics treated light separately from objects. An object is in one place. Light is a **wave** that spreads through space. There were strong reasons to believe this. Two beams of light can cancel each other and make darkness, which only waves can do.
In this picture, the energy of a light wave depends on its **brightness**. A brighter wave carries more energy, and it can carry any amount you like, large or small.
By 1900 the classical picture explained planets, machines, heat and electricity very well. Some people thought physics was almost finished. But three things did not fit:
| Puzzle | What was strange
| Hot glowing objects | Theory predicted an endless amount of ultraviolet light. Real objects do not do that.
| Light striking metals | Weak blue light could knock electrons out. Very bright red light could not.
| The structure of atoms | Theory said atoms should collapse in an instant. They are perfectly stable.
All three failures involved very small amounts of energy, or very small sizes. That was the clue. The old rules were fine for big things and broke down for tiny ones.
In the rest of this chapter we take the puzzles one by one. Each forced scientists to accept one new idea, and together those ideas started quantum mechanics.
* Classical light is a spreading wave, and brightness sets its energy.
* Three puzzles: hot objects, light on metals, and atoms.
? What did the three failures of classical physics have in common? ¦ They all involved very small energies or very small sizes.

## 2.2 and 2.6 | Why hot things glow
~ Every warm object gives off light, and its colours depend on its temperature.
Heat a piece of metal. At first it looks the same, though you can feel the heat. Then it glows dull red, then orange, then almost white. Every warm object gives off radiation like this. Your own body does too, but in infrared, which eyes cannot see and thermal cameras can.
To study this, physicists imagined an ideal object that absorbs all light falling on it and gives off light only because of its temperature. It is called a **blackbody**. A small hole in a hot oven behaves almost like one.
The measurements showed two clear facts:
- Hotter objects give off much more light.
- Hotter objects peak at **shorter wavelengths**. That is why the colour moves from red towards blue. The surface of the Sun, at about 5770 K, peaks near 500 nm.
(K stands for kelvin, a temperature scale that starts at absolute zero, the coldest possible temperature. 0 °C is about 273 K.)
Each fact has its own simple law. **Wien’s law** gives the wavelength where the light is strongest. **The Stefan–Boltzmann law** gives the total power from each square metre:
= λ_{peak} (in nm) = {2,898,000|T (in K)}
= power ∝ T⁴
The sign ∝ means “grows in step with”. T⁴ is T × T × T × T, so the power rises extremely fast. Make an object twice as hot, and it gives off 2 × 2 × 2 × 2 = 16 times as much, at half the peak wavelength.
@ blackbody
+ At which wavelength does the Sun’s surface, at 5770 K, shine most strongly? ¦ λ = 2,898,000 ÷ 5770 ¦ λ ≈ 502 nm, in the green part of visible light
(Real surfaces give off a little less than an ideal blackbody. The fraction they manage is called their **emissivity**.)
Now the problem. When classical physics was used to calculate the curve, it matched at long wavelengths. But at short wavelengths it predicted more and more light, **without any limit**. According to the theory, an ordinary warm oven should pour out endless ultraviolet light and X-rays.
That is clearly nonsense. This failure was later named the **ultraviolet catastrophe**. The theory was not slightly wrong. It was wrong by an infinite amount.
* All warm objects give off radiation.
* Wien: twice as hot, half the peak wavelength. Stefan–Boltzmann: twice as hot, 16 times the power.
* Classical physics predicted endless ultraviolet light.
? Two stars look red and blue. Which one is hotter? ¦ The blue one, because hotter objects peak at shorter wavelengths.

## 2.2 | Planck’s quantum
~ Planck solved the puzzle by assuming energy is exchanged only in whole packets of size hf.
In 1900 the German physicist Max Planck found a formula that matched the measurements perfectly. To explain it, he had to make a strange assumption. The tiny vibrating parts of a hot object cannot give or take just any amount of energy. They can only exchange it in **whole packets**:
= E = n h f,   n = 0, 1, 2, 3, …
Here f is the frequency and n is a whole number. The h is a new fixed number of nature, **Planck’s constant**:
= h = 6.626 × 10⁻³⁴ J s
One packet is called a **quantum**, from the Latin word for “how much”. That is where quantum mechanics gets its name.
Think of a ramp and a staircase. On a ramp you can stand at any height. On a staircase you can stand on step 1 or step 2, but never on step 1½. Classical energy is a ramp. Planck’s energy is a staircase.
@ stairs
**Why does this fix the problem?** The size of a packet is hf, so high frequencies come in big, expensive packets. A warm object only has so much heat to share. It can easily afford the small packets, but it can hardly ever afford a big ultraviolet one. So very little ultraviolet comes out, just as we see.
Why does energy look smooth in daily life? Because h is so incredibly small. The steps of the staircase are far too tiny to notice.
+ How much energy is in one packet at 6 × 10¹⁴ Hz (green light)? ¦ E = h f ¦ E = 6.626 × 10⁻³⁴ × 6 × 10¹⁴ ¦ E ≈ 4.0 × 10⁻¹⁹ J, which is about 2.5 eV
* Energy is exchanged in packets of size hf.
* Higher frequency means a bigger packet.
? Can a vibration of frequency f have an energy of 2.5 hf in Planck’s picture? ¦ No. Only whole numbers of packets are allowed, such as 2hf or 3hf.

# Light as particles
## 2.3 | Light can knock out electrons
~ In the photoelectric effect, light pushes electrons out of a metal, but only if its frequency is high enough.
A metal is full of electrons that can move around inside it. If you shine light on a clean metal surface, some electrons can be knocked right out. This is the **photoelectric effect**. It is easy to describe, and it gave physicists a real shock.
Suppose light is a simple wave, as people believed. A brighter wave shakes the electrons harder. So we would expect:
- Any colour should work, as long as the light is bright enough.
- Brighter light should throw electrons out faster.
- With weak light you might have to wait while the energy builds up.
The experiments said the **opposite** on every point:
- Below a certain frequency, called the **threshold frequency**, no electrons come out at all, however bright the light.
- Above it, brighter light releases **more** electrons, but not faster ones.
- The maximum energy of the electrons rises in a straight line with the frequency.
And there is no waiting. Even very weak light of the right colour starts to release electrons at once.
@ photoelectric
A picture to help: imagine trying to knock a coconut off a stand. Throwing a thousand ping-pong balls does nothing, however many you throw. One heavy ball does it straight away. What matters is how much each single ball carries, not the total. That is exactly how light behaves here.
* Colour (frequency) decides **if** electrons come out.
* Brightness decides **how many** come out.
? Bright red light releases no electrons from a metal. Will making it ten times brighter help? ¦ No. Its frequency is below the threshold, so brightness makes no difference.

## 2.3 | Einstein’s photon
~ Light comes in packets called photons. Each one carries energy E = hf.
In 1905 Albert Einstein took Planck’s idea a big step further. Planck said that hot objects exchange energy in packets. Einstein said that **light itself is made of packets**. Today we call them **photons**. Each photon has energy:
= E = h f
Since f = c/λ, we can also write it using the wavelength:
= E = {h c|λ}
So a high-frequency, short-wavelength photon carries more energy. A violet photon has more energy than a red one, and an X-ray photon has thousands of times more.
Now the puzzle solves itself. **One photon gives its energy to one electron.** It is a one-to-one deal.
- If one photon has too little energy, the electron cannot get out. Sending more weak photons does not help, because each electron deals with only one at a time.
- Brighter light simply means **more photons** per second. More photons free more electrons, but each electron still gets the same amount.
So brightness and colour do two different jobs. Brightness sets the **number** of photons. Frequency sets the **energy of each one**.
| | Dim light | Bright light
| Red | Few weak photons | Many weak photons
| Blue | Few strong photons | Many strong photons
Einstein won the Nobel Prize for this explanation, and not for relativity.
! “Bright light has photons with more energy.” Bright light has more photons. The energy of each one depends only on the frequency.
* A photon is a packet of light with energy hf.
* One photon gives its energy to one electron.
? Which carries more energy, one red photon or one blue photon? ¦ One blue photon, because blue light has a higher frequency.

## 2.3 | The work function
~ Escaping from a metal costs energy. What is left over becomes the electron’s kinetic energy.
Electrons are held inside a metal. To get one out, you must pay a price in energy. The smallest price is called the **work function**, written φ. Each metal has its own value, usually a few electronvolts.
| Metal | Work function (about)
| Caesium | 2.1 eV
| Sodium | 2.28 eV
| Zinc | 4.3 eV
| Platinum | 5.6 eV
A photon arrives and gives all its energy, hf, to one electron. Part of it, φ, is spent on getting out. The rest stays with the electron as kinetic energy:
= K_{max} = h f − φ
It is like using a 10 dollar note at a ride that costs 6 dollars. You get in, and you have 4 dollars left. If your note is only worth 5 dollars, you do not get in at all. And you cannot combine it with someone else’s note.
Why “max”? Some electrons start deeper in the metal and lose extra energy on the way. The formula gives the energy of the luckiest ones, right at the surface.
The equation explains all three facts:
- If hf is smaller than φ, nothing comes out. That is the threshold: f₀ = φ/h.
- Brightness is not in the formula, so it cannot change the energy of the electrons.
- K grows in a straight line with f.
+ A 5 eV photon hits a metal with a work function of 2 eV. What is the maximum kinetic energy? ¦ K = hf − φ ¦ K = 5 − 2 = 3 eV
* Work function φ: the energy cost of leaving the metal.
* K_{max} = hf − φ
? A 3 eV photon hits zinc, which has a work function of 4.3 eV. What happens? ¦ No electron comes out. The photon has less energy than the price of escape.

## 2.3 | Working with photon energies
~ A handy shortcut: photon energy in eV is 1240 divided by the wavelength in nanometres.
The formula E = hc/λ uses very small numbers. If you put in h and c and change the units, everything collapses into one easy shortcut:
= E (in eV) = {1240|λ (in nm)}
Put the wavelength in nanometres, and you get the energy in electronvolts. No powers of ten needed.
| Light | Wavelength | Photon energy
| Red | 700 nm | 1.8 eV
| Green | 500 nm | 2.5 eV
| Violet | 400 nm | 3.1 eV
| Ultraviolet | 200 nm | 6.2 eV
Now you can solve a real photoelectric problem from start to finish.
+ Light of 400 nm falls on sodium, with a work function of 2.28 eV. Do electrons come out? ¦ Photon energy: 1240 ÷ 400 = 3.10 eV ¦ Compare: 3.10 is more than 2.28, so yes, electrons come out ¦ Maximum energy: 3.10 − 2.28 = 0.82 eV
+ What is the longest wavelength that works for sodium? ¦ The photon must have at least 2.28 eV ¦ λ = 1240 ÷ 2.28 ≈ 544 nm, which is green light ¦ Longer wavelengths, such as red, never work
The photoelectric effect is not just history. The same idea, light giving its energy to electrons one photon at a time, is at work in solar panels and in the camera of your phone.
! “Very bright red light will eventually release electrons, because the energy builds up.” Each electron absorbs one photon, so the energy of many weak photons does not add up.
* E (eV) = 1240 / λ (nm)
* First find the photon energy, then compare it with the work function.
? What is the energy of a photon with a wavelength of 620 nm? ¦ 1240 ÷ 620 = 2 eV.

# Momentum of light and the first atom model
## 2.4 | Photons carry momentum
~ A photon has no mass, but it still carries momentum: p = h/λ.
On Day 2 you learned that momentum is p = m v. A photon has **no mass**, so you might expect its momentum to be zero. But experiments show that light does push on things. The formula p = m v is only for objects with mass that move slowly. For light we need a different one:
= p = {h|λ}
In words: the momentum of a photon is Planck’s constant divided by its wavelength. A **shorter wavelength means more momentum**.
Look at how interesting this equation is. On the left is momentum, which we think of as belonging to particles. On the right is wavelength, which belongs to waves. The equation joins the two worlds, and the tiny number h is the bridge.
The push of one photon is incredibly small, so you do not feel sunlight pushing you. But in space, where nothing slows you down, it adds up. Spacecraft with large, thin mirrors called **solar sails** have been pushed along by sunlight alone.
+ Find the momentum of a green photon with a wavelength of 500 nm ¦ λ = 5 × 10⁻⁷ m ¦ p = h/λ = (6.63 × 10⁻³⁴) ÷ (5 × 10⁻⁷) ¦ p ≈ 1.3 × 10⁻²⁷ kg m/s, which is extremely small
! Using p = m v for light and getting zero. That formula needs mass. For photons use p = h/λ.
* p = h/λ for a photon.
* Short wavelength: high energy and high momentum.
? If the wavelength of light is cut in half, what happens to the momentum of each photon? ¦ It doubles, because the wavelength is at the bottom of the fraction.

## 2.4 | Compton’s experiment
~ X-rays bounce off electrons like balls, losing energy and momentum. This showed that photons behave like particles.
If photons really carry momentum, they should bounce off things like tiny balls. In 1923 Arthur Compton tested this. He sent X-rays at a target and measured the X-rays that came out in different directions.
In the old wave picture, the scattered X-rays should have exactly the **same** wavelength as the ones that went in. A wave shakes the electron at its own frequency, and the electron sends out waves of that same frequency.
Compton found something else. The scattered X-rays had a **longer wavelength**.
@ compton
Now use the photon picture. Think of one ball hitting another ball that is at rest. The moving ball gives away some of its energy and momentum, and moves off with less. A photon hits an electron, the electron jumps away, and the photon leaves with less energy. Less energy means a lower frequency, and a lower frequency means a longer wavelength. The numbers matched a two-ball collision exactly.
The change depends only on the angle at which the photon bounces. If it comes straight back, its wavelength grows by about 0.0049 nm, whatever its wavelength was at the start.
That is why X-rays were needed. For an X-ray of 0.07 nm, a change of 0.0049 nm is about 7% and easy to measure. For green light of 500 nm, it is only a thousandth of a percent.
After this experiment, very few physicists still doubted that photons are real.
* A photon can hit an electron and give it energy and momentum.
* The scattered light has a longer wavelength.
? Why does the wavelength of the X-ray get longer after the collision? ¦ The photon gives some energy to the electron. Less energy means a lower frequency, and so a longer wavelength.

## 2.5 | Atoms have barcodes
~ A hot, thin gas gives off only a few sharp colours, called spectral lines, and each element has its own pattern.
Send sunlight or the light of an old bulb through a prism and you see a full rainbow, with every colour blending into the next. Now do the same with a glowing tube of hydrogen gas. The rainbow is gone. Instead you see a few thin, bright lines of colour with darkness between them. These are called **spectral lines**.
@ lines
Each element has its own set of lines, like a barcode or a fingerprint. Neon always gives neon’s pattern, and sodium always gives sodium’s.
Classical physics could not explain this. In the old picture, an electron circles the nucleus like a planet. But an electron moving in a circle should give off light all the time, just as a radio aerial does. Two terrible things should follow:
- The light should be a smooth smear of colours, not sharp lines.
- The electron keeps losing energy, so it should spiral into the nucleus in a tiny fraction of a second.
In other words, classical physics said that **atoms cannot exist**. Yet here we are.
So the lines are a message. If an atom gives off only certain colours, it gives off only certain amounts of energy. And that suggests the electron inside can have only certain energies. It is a staircase again, not a ramp.
* A thin hot gas gives sharp lines, not a full rainbow.
* Every element has its own pattern.
* Classical physics said atoms should collapse.
? What do sharp spectral lines suggest about the energy of an electron in an atom? ¦ That it can have only certain values, not any value.

## 2.5 and 2.7 | The Bohr model
~ Bohr proposed that the electron in hydrogen has only certain energies, and gives off a photon when it drops between them.
In 1913 the Danish physicist Niels Bohr made a bold guess. The electron in a hydrogen atom can have **only certain energies**, given by a simple formula:
= E_{n} = −{13.6 eV|n²},   n = 1, 2, 3, …
The number n labels the level. Put in some values:
| Level | Energy
| n = 1 (ground state) | −13.6 eV
| n = 2 | −3.4 eV
| n = 3 | −1.51 eV
| n = 4 | −0.85 eV
**Why is the energy negative?** Zero means the electron is free, far from the nucleus. A trapped electron has less than that, like someone in a hole below ground level. It needs 13.6 eV to climb out from the bottom.
@ bohr
When the electron drops from a higher level to a lower one, the atom gives off one photon. The photon carries away exactly the **difference** between the two levels. Only certain differences exist, so only certain colours exist. That is the barcode.
+ What light comes out when hydrogen drops from n = 3 to n = 2? ¦ Energy difference: −1.51 − (−3.40) = 1.89 eV ¦ Wavelength: 1240 ÷ 1.89 ≈ 656 nm ¦ That is red light, and it is exactly the red line seen in hydrogen
**Can we see the levels without looking at light?** Yes. In 1914 James Franck and Gustav Hertz sent electrons through mercury vapour and slowly raised the voltage that pushed them. The current rose, but at about every 4.9 volts it suddenly dropped. Below 4.9 eV, an electron just bounces off a mercury atom and keeps its energy. At 4.9 eV it can lift the atom to its first higher level, and it is left with almost nothing. The atoms then gave off ultraviolet light of about 254 nm, and 1240 ÷ 254 is indeed 4.9 eV. The atom refuses any smaller amount.
The model was a great success, but part of it is wrong. Bohr imagined electrons moving on fixed circular tracks. They do not. The energies are right and the tracks are not, and Chapter 6 replaces them with something better.
* Only certain energies are allowed in an atom. Franck and Hertz showed it with electrons instead of light.
* Photon energy = higher level − lower level.
? How much energy is needed to pull the electron out of hydrogen from its lowest level? ¦ 13.6 eV, to go from −13.6 eV up to zero.
`);
