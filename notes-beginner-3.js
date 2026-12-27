'use strict';

// Beginner notes, Days 15 to 21. The marks used here are explained in notes.js.
addNotes('beginner', String.raw`
# Measurement
## 4.7 | Drawing amplitudes as arrows
~ Draw an amplitude as an arrow. To add two amplitudes, put the arrows head to tail. To get the probability, square the length of the result.
Plus and minus are only the two extreme cases: exactly in step, and exactly out of step. But two waves can also be a **little** out of step. How do we add amplitudes then? With a very simple picture.
Draw each amplitude as an **arrow**:
- The **length** of the arrow is the size of the amplitude.
- The **direction** of the arrow is its phase, like the hand of a clock.
To add two amplitudes, put the second arrow where the first one ends. Draw a new arrow from the start to the end. Its length, squared, gives the probability.
@ arrows
Take two arrows of the same length a, and turn one of them:
| Difference in direction | What happens | Length squared
| 0° | They point the same way and add fully | 4a²
| 90° | They meet at a right angle | 2a²
| 180° | They point against each other and cancel | 0
Now you can explain the whole double-slit pattern. Pick a spot on the screen. An electron can reach it through the left slit, with one arrow, or through the right slit, with the other. In the middle, both paths are equally long, so both arrows point the same way: a **bright stripe**. Move a little to the side. One path becomes longer, so its arrow has turned a bit further, and the sum gets shorter. When the paths differ by half a wavelength, the arrows are opposite: a **dark stripe**. At one full wavelength the arrow has gone once around, and it is bright again. So the stripes fade smoothly into each other, just as in the real experiment.
And with a detector at the slits? Then a record exists, and we may not join the arrows. We square each one by itself and add: a² + a² = 2a², **everywhere**. No bright, no dark. The stripes are gone.
+ Two arrows have length 0.5 and a difference of 90°. What is the probability? ¦ Squares at a right angle add up: 0.5² + 0.5² = 0.25 + 0.25 ¦ The probability is 0.5, between the bright value 1 and the dark value 0
* Arrow length = size. Arrow direction = phase.
* Head to tail, then square the length.
* With a record, square each arrow first: no stripes.
? At a dark stripe, do the electrons from the left and right slit crash into each other? ¦ No. Even single electrons avoid it. The two arrows for the same electron point in opposite directions and cancel.

## 4.5 | What a measurement does
~ A measurement gives one definite result, and afterwards the state matches that result.
Before a measurement, a system can be in a superposition such as 0.6 |A⟩ + 0.8 |B⟩. You measure. What do you get?
**One definite result.** You get A, or you get B. The Born rule tells you the chances: 36% and 64%.
What happens to the state? Suppose the result was A. Measure the same thing again straight away. You get A. Again: A. And again: A. The 64% chance of B has completely disappeared.
So the measurement **changed the state**. Before, it was a superposition. After, it is simply |A⟩. This sudden change is often called the **collapse** of the state.
@ collapse
| Moment | State | Chance of A
| Before measuring | 0.6 |A⟩ + 0.8 |B⟩ | 36%
| Just after finding A | |A⟩ | 100%
This is very different from everyday measuring. When you measure the length of a table, the table does not change. In quantum mechanics, a measurement is something that **happens to** the system. It plays a part in making the result.
The words “just after” are important. If you wait, the state can change again by itself, and the result may be different later.
We are describing an ideal measurement here. In a real laboratory, some measurements destroy the system completely. When a camera detects a photon, the photon is gone.
+ A system in the state 0.6 |A⟩ + 0.8 |B⟩ is measured, and the result is B. You measure again at once. What is the chance of B? ¦ After the first result the state is |B⟩ ¦ So the chance of B is now 100%
* One measurement gives one definite result.
* Repeating it at once gives the same result.
? You measure and find A. What will you find if you measure the same thing again at once? ¦ A again.

## 4.5 | Is it really random?
~ Quantum mechanics predicts the odds but not the individual result, and no hidden reason has been found.
A dice looks random, but it is not truly so. If you knew exactly how it left your hand, how it spins and what the table is like, you could calculate the result. The randomness only shows how little we know.
Is a quantum result the same? Maybe there is a small hidden detail inside every atom that decides the result, and we have just not found it. Albert Einstein hoped so. He wrote that he did not believe that God plays dice.
As far as anyone has been able to test, there are no such **ordinary hidden details**. Take two atoms in exactly the same state, treat them in exactly the same way, and one gives A while the other gives B. There is no difference between them that would explain it. The randomness seems to belong to nature itself.
This is not just an opinion. In Chapter 7 you will learn about the experiments that tested it.
“Random” does not mean “anything can happen”. Quantum mechanics predicts the **probabilities** extremely precisely. Think of a radioactive material:
- Nobody can say when one particular atom will decay.
- But for a large piece, we can say very exactly how many will decay in the next hour.
Billions of random events together become something very regular. That is why your table is solid and reliable, even though every atom in it follows the rules of chance.
True randomness can even be useful. There are devices that use single photons to make random numbers for secret codes. Nobody can predict them, not even in principle.
* A single result cannot be predicted. The probabilities can, very exactly.
* No ordinary hidden cause has been found.
? What is the difference between the randomness of a dice and that of a quantum result? ¦ With a dice, more knowledge would let you predict the result. With a quantum result, as far as we can test, there is nothing more to know.

## 4.6 | Averages in quantum mechanics
~ The expectation value is the average result you get from measuring many copies of the same state.
You cannot predict one result, but you can predict the **average** of many. It is calculated exactly as on Day 4: multiply each value by its probability, and add.
In quantum mechanics this average is called the **expectation value**. To test it, you prepare many copies of the same state, measure each one **once**, and take the average.
+ A system is in the state 0.6 |A⟩ + 0.8 |B⟩. Result A has the value 10, and result B has the value 20. Find the expectation value ¦ Probabilities: 0.6² = 0.36 and 0.8² = 0.64 ¦ Average = 0.36 × 10 + 0.64 × 20 ¦ Average = 3.6 + 12.8 = 16.4
Look at the answer. The only possible results are 10 and 20. You will **never** measure 16.4. It is the average, not a result. It is like saying that a family has 1.8 children on average. No family has 1.8 children.
The name “expectation value” is a bit unlucky, because you should not *expect* to see it in one measurement. Everyone uses the name anyway.
Why must you use many copies, and not measure the same system many times? Because of collapse. After the first measurement, the state has changed. If the first result was 10, the next ones will be 10 as well, and you will learn nothing new.
**Chapter 4 on one page:**
| Rule | Formula
| A state is a superposition | |ψ⟩ = a |A⟩ + b |B⟩
| Probability is amplitude squared | P(A) = |a|²
| Something must happen | |a|² + |b|² = 1
| Two ways, no record | P = |a₁ + a₂|², or arrows head to tail
| After result A | the state is |A⟩
These few rules are the core of quantum mechanics. The rest of the course applies them.
* Expectation value = value × probability, added up.
* It is an average, and it may never appear as a single result.
? A result is 0 with probability 0.5 and 4 with probability 0.5. What is the expectation value? ¦ 0 × 0.5 + 4 × 0.5 = 2, even though 2 is never measured.

# The uncertainty principle
## 5.1 | Long waves and short pulses
~ A wave with one exact wavelength stretches on forever. A short pulse is a mixture of many wavelengths.
Today’s topic is one of the most famous ideas in science, and it starts with something simple about waves.
Imagine a perfect wave with crests evenly spaced, going on and on in both directions. Two questions:
- **What is its wavelength?** Easy. Measure from crest to crest. It is exact.
- **Where is the wave?** Hmm. It is everywhere. The question has no good answer.
Now imagine a single short splash moving across a pond:
- **Where is it?** Easy. It is right there.
- **What is its wavelength?** Hmm. There is only one bump. You have no repeating crests to measure.
@ packet
So there is a trade. A wave can have a clear wavelength **or** a clear position, but not both at once.
There is a deeper way to see it. How do you make a short pulse? You add many long waves with **different wavelengths**. In one place they are all in phase and build a tall bump. Everywhere else they are out of step and cancel. To make the bump **narrower**, you need to mix in **more** wavelengths.
So a narrow pulse is not one wavelength. It is a wide range of them.
Music shows the same thing. A long note has a clear pitch. A very short click has a clear moment but no pitch that you could sing.
None of this is quantum mechanics yet. It is true for every wave in the world. The surprise comes when we remember that **matter is described by waves too**.
* One exact wavelength: the wave is spread everywhere.
* A short pulse: many wavelengths mixed together.
? Why can a very short pulse not have one exact wavelength? ¦ It has no long row of crests to measure, and it can only be built by mixing many wavelengths.

## 5.1 | From waves to particles
~ Wavelength means momentum. So a particle cannot have both a sharp position and a sharp momentum.
Now we put two things together that you already know.
**From today:** a wave cannot have both an exact position and an exact wavelength.
**From Day 9:** the wavelength of a particle is tied to its momentum by p = h/λ.
Replace “wavelength” by “momentum” in the first sentence, and you get:
**A quantum state cannot have both a sharp position and a sharp momentum.**
That is the heart of the **uncertainty principle**. Werner Heisenberg found it in 1927. Look at how little we needed: only that matter is described by waves.
Two extreme cases:
| State | Position | Momentum
| A long, even wave | Could be anywhere | Very well defined
| A narrow pulse | Very well defined | A wide range of values
| Something in between | Somewhat spread | Somewhat spread
A real electron is usually the third kind: a **wave packet**, a bump with a few ripples in it. It has a rough position and a rough momentum.
Compare this with the first belief of the clockwork world on Day 5: “An object always has an exact position and an exact speed.” For a quantum particle this is not just hard to measure. It is **not true**. There is no state in which both are exact.
And without exact starting values, Newton’s method of predicting an exact future cannot even begin. That is the second belief gone as well.
* p = h/λ turns a fact about waves into a fact about particles.
* No quantum state has both an exact position and an exact momentum.
? Which fact about matter leads to the uncertainty principle? ¦ That matter is described by waves, with momentum linked to wavelength by p = h/λ.

## 5.2 | The relation
~ The spread in position times the spread in momentum can never be smaller than ℏ/2.
Now we make the idea exact. We need a number for “how sharp” something is. You met it on Day 4: the **spread**, written Δ.
- Δx is the spread in position results.
- Δp is the spread in momentum results.
A small Δx means that the position is almost the same every time. A large Δx means that it is scattered. Heisenberg’s relation says that for **every possible state**:
= Δx Δp ≥ {ℏ|2}
The symbol ℏ, “h-bar”, is just Planck’s constant divided by 2π:
= ℏ = {h|2π} = 1.055 × 10⁻³⁴ J s
And ≥ means “greater than or equal to”. So the product of the two spreads has a **smallest possible value**. It can be bigger, but never smaller.
Think of squeezing a balloon. Press it in one direction, and it bulges out in the other. Make Δx smaller, and Δp must grow. Make Δp smaller, and Δx must grow.
@ tradeoff
+ The smallest possible Δp for some state is 6 units. Now Δx is made 3 times smaller. What is the new smallest Δp? ¦ The product must stay at least the same ¦ If Δx is 3 times smaller, Δp must be 3 times larger ¦ 6 × 3 = 18 units
Notice how tiny ℏ is: a decimal point followed by 33 zeros. This is why nobody noticed the principle for so long.
* Δx Δp ≥ ℏ/2 for every state.
* Making one spread smaller makes the smallest possible value of the other larger.
? If Δx is made ten times smaller, what happens to the smallest possible Δp? ¦ It becomes ten times larger.

## 5.2 | Putting in numbers
~ For an electron in an atom, the smallest spread in speed is hundreds of kilometres per second.
Let us see what the relation means for a real electron. In an atom, it is confined to a space of about 0.1 nm.
+ An electron has Δx = 0.1 nm. What is the smallest spread in its speed? ¦ Change the units: 0.1 nm = 1 × 10⁻¹⁰ m ¦ Rearrange the relation: Δp ≥ ℏ/(2 Δx) ¦ Δp ≥ (1.055 × 10⁻³⁴) ÷ (2 × 10⁻¹⁰) = 5.3 × 10⁻²⁵ kg m/s ¦ Divide by the electron’s mass, 9.11 × 10⁻³¹ kg: Δv ≥ 5.8 × 10⁵ m/s ¦ That is about 580 km/s
580 kilometres **per second**. That is the *smallest* possible spread. So the idea of an electron sitting still at a certain place in an atom makes no sense at all.
Now do the same for something you can see.
+ A 0.16 kg ball has Δx = 0.001 mm = 10⁻⁶ m. What is the smallest spread in its speed? ¦ Δp ≥ (1.055 × 10⁻³⁴) ÷ (2 × 10⁻⁶) ≈ 5.3 × 10⁻²⁹ kg m/s ¦ Divide by 0.16 kg: Δv ≥ 3.3 × 10⁻²⁸ m/s
At that speed the ball would need almost ten billion years to cross the width of one atom. No instrument will ever notice it.
| | Electron in an atom | Ball
| Mass | 9.11 × 10⁻³¹ kg | 0.16 kg
| Smallest spread in speed | 580 km/s | 3.3 × 10⁻²⁸ m/s
| Does it matter? | It decides everything | Never
The relation is the same in both cases. Only the mass is different.
* For electrons in atoms, uncertainty is a huge effect.
* For everyday objects, it is there but far too small to notice.
? Why is the spread in speed so small for a ball? ¦ To get the speed, you divide the momentum spread by the mass, and the mass of a ball is enormous compared with an electron’s.

# What uncertainty really means
## 5.2 | How you would test it
~ You do not measure both on one particle. You measure position on some copies and momentum on others.
Here is a common picture: someone takes one electron, measures its position and then its momentum, and gets blurry answers. This is **not** what Δx and Δp mean.
A spread is something you can only see in **many** results. One number has no spread. So a proper test goes like this:
- Prepare a very large number of electrons, all in exactly the **same state**.
- Take half of them. Measure the **position** of each one, very accurately. Write down all the results.
- Take the other half. Measure the **momentum** of each one, very accurately. Write down all the results.
- Calculate the spread of each list. Those are Δx and Δp. Multiply them.
@ histograms
Every single measurement can be as accurate as you like. Each position comes out as a clear number. But the numbers are **different** from one electron to the next, even though all the electrons were prepared in the same way.
Heisenberg’s relation says that however you prepare the electrons, the product of the two spreads is never below ℏ/2. If you find a clever preparation that makes all the positions nearly the same, you will see that the momentum list has become very scattered.
So the principle is a statement about **states**, and about what can be prepared. It says that there is no state in which both lists are narrow.
! “You measure one electron and get a blurry position.” Each measurement gives a clear value. The spread is between the results of many identical copies.
* Δx and Δp come from many measurements on identical copies.
* The principle limits which states can exist.
? How many measurements do you need to find Δx? ¦ Many, on identically prepared copies. One result has no spread.

## 5.3 | It is not about bad instruments
~ Uncertainty is not caused by poor equipment or by a clumsy measurement. It belongs to the state itself.
You will often hear two explanations that are wrong or only half right.
**“Our instruments are not good enough yet.”** Wrong. Imagine perfect instruments with no error at all. The lists of results would still be spread out. No future technology will change this, because it is not a problem of technology.
**“To see an electron you must hit it with light, and that disturbs it.”** This is half right. Measuring does disturb things, and Heisenberg himself used this picture at first. But it gives the wrong idea. It sounds as if the electron **had** an exact position and momentum, and we clumsily knocked it. In fact, no such exact pair existed before the measurement either.
Remember the test in the last lecture. Position was measured on one group and momentum on **another** group. No electron was measured twice, so no measurement could disturb the next one. The relation holds anyway.
Think again of the splash on the pond. It has no exact wavelength. Is that because your ruler is bad? Or because you touched the water? No. A short splash simply **does not have** an exact wavelength. In the same way, a particle in a certain place does not have an exact momentum.
| Explanation | Correct?
| Bad instruments | No
| The measurement disturbs the particle | Disturbance is real, but it is not the reason
| The state has no exact values for both | Yes
* Perfect instruments would not remove the uncertainty.
* The spreads belong to the state, before any measurement.
? Would perfect instruments remove the uncertainty? ¦ No. It is a property of quantum states and not of the instruments.

## 5.3 | What you can still know
~ You can know either quantity as precisely as you like, but only at the cost of the other.
The name “uncertainty principle” makes some people think that everything in quantum mechanics is vague. It is really the opposite. Quantum mechanics makes some of the most precise predictions in all of science.
Let us be clear about what the principle allows:
- You **can** prepare a state with a very exact position. Then its momentum is very spread out.
- You **can** prepare a state with a very exact momentum. Then its position is very spread out.
- You **cannot** prepare a state in which both are exact.
And not every pair of quantities is like this. Position and momentum fight each other. But the mass and charge of an electron are exact and always the same. The energy of an electron in the lowest level of an atom is exact too. Two quantities that **can** both be exact are called *compatible*, and two that cannot are called *incompatible*. In Week 4 you will meet another incompatible pair: spin in two different directions.
Here is an example from a laboratory. Send electrons through a very narrow slit. The slit makes sure that each one has a well-known position, so Δx is small. What happens behind it? The beam **spreads out** widely. The electrons now have many different sideways momenta. The narrower the slit, the wider the spread.
You know this effect. It is the diffraction of Day 8. Diffraction and the uncertainty principle are the same thing, seen from two sides.
* One of the two can be exact, but not both.
* A narrower slit makes the beam spread more.
? You make a slit narrower. What happens to the beam of electrons behind it? ¦ It spreads out more, because a smaller Δx means a larger spread in sideways momentum.

## 5.3 | Three things people get wrong
~ Three wrong ideas about uncertainty that you will meet everywhere, and how to answer them.
The uncertainty principle is one of the most misused ideas in science. People quote it in films, in business talks and in arguments about life. Now that you understand it, you can spot the mistakes.
**1. “Everything is uncertain, so science cannot know anything.”**
The principle limits a very specific pair of quantities, by a very specific amount. It is itself an exact statement, tested in countless experiments. It does not say that all opinions are equally good.
**2. “Uncertainty is important for everyday objects too.”**
The relation applies to a ball or a car. But ℏ is so small that the limit is far below anything you could ever measure. If you do not know where your keys are, Heisenberg is not to blame.
**3. “A person who watches changes reality with the mind.”**
There is no mind in the relation Δx Δp ≥ ℏ/2. It is about the shape of a wave. It would be just as true in a universe without people.
A quick way to judge any claim about uncertainty is to ask three questions:
- Which two quantities is it about?
- How big is the effect for this object?
- Is it talking about spreads in many results?
If there is no clear answer, it is probably not physics.
+ An article says: “Because of the uncertainty principle, a doctor can never know your exact blood pressure.” Is this right? ¦ Blood pressure is an everyday quantity of a huge number of atoms ¦ The quantum limit is unmeasurably small ¦ The real reason for differences is that blood pressure changes and instruments have ordinary errors
* It is a precise law about specific pairs of quantities.
* It does not matter for everyday objects, and it needs no observer.
? A friend says, “The uncertainty principle proves that nothing can be known.” What would you answer? ¦ It limits only certain pairs, such as position and momentum. Each can still be known very precisely, and the limit itself is exact.

# Why atoms are stable
## 5.4 | The collapse that never happens
~ Classical physics says the electron should fall into the nucleus. The uncertainty principle helps explain why it does not.
On Day 7 we left a big question open. The nucleus is positive and the electron is negative, so they attract. Why does the electron not simply **fall in** and stay there? If it did, every atom would shrink to almost nothing. You could not exist.
The planets do not fall into the Sun because they move around it. But we saw that this does not save the electron. An electron going around in circles would radiate its energy away as light and spiral inwards in a tiny fraction of a second.
Quantum mechanics has a different answer, and you already have all the pieces.
Imagine the electron did fall onto the nucleus and stayed there. Then we would know its position almost exactly, so Δx would be extremely small. What does the uncertainty principle say then? Δp must be **extremely large**. And an electron with a very large spread in momentum cannot be sitting still. It would have an enormous energy of motion, far more than the nucleus could hold.
So “an electron resting on the nucleus” is not a possible state. It is like asking for a splash with an exact wavelength.
The electron does not need to run in circles to stay out. It does not need any force pushing it away. The wave simply **cannot be squeezed** into such a small space without a huge cost in energy.
That is one of the most satisfying results in this course. The same principle that sounds like a limit on knowledge is a reason why matter exists at all.
* An electron sitting on the nucleus would have a tiny Δx and so a huge Δp.
* A huge Δp means a huge energy of motion.
? Why can an electron not rest on the nucleus? ¦ Its position would be almost exact, so its momentum spread and its energy of motion would be enormous.

## 5.4 | Finding the best size
~ An atom settles at the size where the total energy is lowest: about 0.05 nm for hydrogen.
If the electron does not fall in, where does it stay? Two effects pull in opposite directions.
**Being close is good.** The nucleus attracts the electron. The closer it is, the lower its electrical (potential) energy. By itself, this would pull it all the way in.
**Being squeezed is bad.** The smaller the space, the smaller Δx is, and the larger Δp must be. So the energy of motion rises. By itself, this would push the electron far out.
Nature chooses the size at which the **total** energy is lowest.
@ atomsize
Look at the curve. On the far right the atom is large, and the electron gains energy by coming closer. On the far left the atom is tiny, and squeezing costs too much. In between is a lowest point, like the bottom of a valley. For hydrogen it lies at about **0.05 nm** from the nucleus.
| If the atom were | Electrical energy | Energy of motion | Total
| Much smaller | Very low | Extremely high | High
| Just right | Low | Moderate | **Lowest**
| Much larger | Higher | Very low | Higher
Now you can see why the electron cannot fall further in. It would **cost** energy, and there is nowhere to get it from. A ball at the bottom of a valley does not climb up the side by itself.
And because every hydrogen atom has the same ℏ, the same charge and the same electron mass, every hydrogen atom in the universe has the same size.
* The size of an atom is a balance between attraction and squeezing.
* Hydrogen is happiest at about 0.05 nm.
? What stops the atom from shrinking below its best size? ¦ Squeezing the electron raises its energy of motion by more than the attraction lowers its electrical energy.

## 5.5 | Zero-point energy
~ A confined particle can never be completely still. Its lowest possible energy is above zero.
Put a marble in a bowl. It rolls back and forth, slows down, and at last lies still at the bottom. It has the lowest possible energy: no motion, and no height.
Now put an electron in a tiny “bowl”. Can it lie still at the bottom?
Lying still at the bottom would mean **two exact things at once**: an exact position (the bottom) and an exact momentum (zero). That means Δx = 0 and Δp = 0. The uncertainty principle forbids it.
So even in its **lowest possible state**, a confined particle keeps some energy. This is called the **zero-point energy**. You cannot take it away. There is no lower state for the particle to go to.
@ zeropoint
| | Marble | Quantum particle
| Lowest energy | Exactly at the bottom | A little above the bottom
| Is it at rest? | Yes | No, never completely
| Can you remove the last bit of energy? | Yes | No
Even at absolute zero, the coldest temperature possible, atoms in a solid still jiggle a little. Cooling removes heat. It cannot remove the zero-point energy.
The tighter the space, the higher the zero-point energy, because a smaller Δx needs a bigger Δp. And a lighter particle has more of it, since K = p²/2m has the mass at the bottom.
! “Free energy!” Now and then someone claims to have a machine that runs on zero-point energy. It cannot work. It is already the lowest energy, so nothing can be taken out.
* Zero-point energy is the lowest energy of a confined particle, and it is above zero.
* It cannot be removed or used up.
? Can an electron in an atom have exactly zero kinetic energy? ¦ No. It is confined, so it must have a spread in momentum.

## 5.5 | The liquid that refuses to freeze
~ Helium stays liquid even near absolute zero, and zero-point energy is one reason why.
Is zero-point energy just theory? No. You can see it in a glass flask, with your own eyes.
Cool almost anything enough and it freezes. Water freezes at 0 °C. The air itself becomes solid if you make it cold enough. In a solid, the atoms have settled into fixed places.
**Helium** is the great exception. Cool it to about 4 degrees above absolute zero and it becomes a liquid. Now keep cooling: 3 degrees, 2 degrees, 1 degree, a thousandth of a degree. At normal pressure it **never freezes**. It stays liquid all the way down.
Why helium? Two things come together:
- **Helium atoms are very light.** Light particles have a large zero-point energy, so they never stop moving about.
- **Helium atoms hardly attract each other.** The pull that would hold them in fixed places is very weak.
So the zero-point motion wins. The atoms cannot settle down. If you press them together with about 25 times normal air pressure, helium does become solid, because the pressure forces the atoms into place.
Heavier atoms such as neon or argon have less zero-point motion and attract each other more, so they freeze in the ordinary way.
**Chapter 5 in short:**
- Waves cannot have both an exact place and an exact wavelength.
- So Δx Δp ≥ ℏ/2 for every state.
- It is a property of nature, not of our instruments.
- It helps explain why atoms do not collapse and why nothing confined is ever completely at rest.
* Zero-point motion keeps helium liquid at normal pressure.
* It is strongest for light atoms with weak attraction.
? Why does helium not freeze at normal pressure? ¦ Its atoms are light, so they have a large zero-point energy, and they attract each other only weakly. They never settle into fixed places.

# Where energy levels come from
## 6.1 | A guitar string
~ A string fixed at both ends can vibrate only in patterns that fit. Confinement creates a fixed set of possibilities.
We know that atoms have energy levels, like the steps of a staircase. But **why**? The answer is easy to hear. Pluck a guitar string.
The string is fixed at both ends, so it cannot move there. Any wave on it must be **zero at both ends**. Which waves fit?
@ standing
- One half-wave between the ends: fits.
- Two half-waves: fits.
- Three half-waves: fits.
- One and a half… no. It would not be zero at the end, and the end cannot move.
So only patterns with a **whole number of half-wavelengths** are possible. We number them n = 1, 2, 3, and so on. A wave like this, which vibrates in place and does not travel, is called a **standing wave**.
That is why a guitar string plays one clear note and not every sound at once. Nobody told the string which notes are allowed. The two fixed ends decide it.
In the first belief of classical physics, “any value is possible”. Here you see how a list of **separate** values can appear quite naturally. You do not need to put it in by hand. You need only two things:
- something that behaves like a **wave**
- something that **holds it in**
Electrons behave like waves. Atoms hold them in. You can probably already guess what comes next.
+ A string is 60 cm long. What is the longest wavelength that fits? ¦ The longest wave has just one half-wavelength between the ends ¦ Half a wavelength = 60 cm ¦ λ = 120 cm
* A confined wave must fit between its walls.
* Only whole numbers of half-wavelengths are possible.
? Why can a guitar string not vibrate with one and a quarter half-wavelengths? ¦ The wave would not be zero at one of the ends, and the ends are fixed.

## 6.1 | An electron in a box
~ An electron trapped between two walls has only certain wavelengths, just like a guitar string.
Take an electron and lock it in a very small box with hard walls. It can move freely inside, but it can never get out. Physicists call this the **particle in a box**. It is the simplest confined quantum system, and it teaches us almost everything about energy levels.
The electron is described by its wavefunction ψ. It can never be found outside the box, so ψ is zero there. To join up smoothly, ψ must also be **zero at the walls**. That is exactly the rule for the guitar string.
So in a box of length L, the allowed wavelengths are:
= λ_{n} = {2L|n},   n = 1, 2, 3, …
| n | Pattern | Wavelength
| 1 | One half-wave | 2L
| 2 | Two half-waves | L
| 3 | Three half-waves | ⅔ L
Now look at |ψ|², which shows where the electron is likely to be found:
- For n = 1, it is most likely in the **middle**, and never at the walls.
- For n = 2, it is likely on the left or on the right, but **never exactly in the middle**.
@ boxdensity
This is very unlike a ball bouncing between two walls. The ball would be found anywhere with equal chance. And how does the electron get from left to right if it is never in the middle? The question assumes that it travels along a path. It does not. It is a wave that fills the whole box at once.
+ A box is 2 nm long. What are the first two allowed wavelengths? ¦ n = 1: λ = 2 × 2 = 4 nm ¦ n = 2: λ = 4 ÷ 2 = 2 nm
* The wavefunction must be zero at the walls.
* Allowed wavelengths: 2L, L, ⅔L, …
? In the n = 2 state, where in the box will the electron never be found? ¦ Exactly in the middle, and at the two walls.

## 6.1 | The energy formula
~ Only certain wavelengths are allowed, so only certain energies are allowed: this is quantisation.
We have the allowed wavelengths. Turning them into energies takes three short steps, and you know all of them.
**Step 1.** Wavelength from the box: λ = 2L/n
**Step 2.** Wavelength gives momentum (Day 9): p = h/λ, so p = nh/2L
**Step 3.** Momentum gives energy (Day 2): E = p²/2m
Put step 2 into step 3:
= E_{n} = {n² h²|8 m L²},   n = 1, 2, 3, …
You have just derived one of the most famous results of quantum mechanics, using school algebra only.
What does it say?
- **Energy is quantised.** Only the values for n = 1, 2, 3 are allowed. An energy between two levels is impossible.
- **The lowest energy is not zero.** The smallest n is 1. That is the zero-point energy of Day 18.
- **The levels are not evenly spaced.** They grow like n²: 1, 4, 9, 16 times the lowest one.
@ levels
| n | Energy
| 1 | E₁
| 2 | 4 E₁
| 3 | 9 E₁
| 4 | 16 E₁
Why not n = 0? Then ψ would be zero everywhere, which means there is no electron in the box at all.
The lowest level is called the **ground state**. All the higher ones are called **excited states**.
Remember the third belief of the clockwork world, “energy can have any value”? It is gone now too. All three have fallen.
* E_{n} = n²h²/8mL²
* The levels go as 1, 4, 9, 16, …
* The lowest level is above zero.
? The ground state of a box has an energy of 2 eV. What is the energy of the third level? ¦ 9 × 2 = 18 eV, because the energy grows with n².

## 6.1 | Bigger box, closer levels
~ A smaller box or a lighter particle gives more widely spaced levels. That is why we see quantisation only in tiny things.
Look at the formula again, and this time at the **bottom**:
= E_{n} = {n² h²|8 m L²}
- **L is squared at the bottom.** Make the box twice as long, and every energy becomes four times smaller. The levels move closer together.
- **m is at the bottom.** A heavier particle has lower levels that are closer together.
So wide gaps need a **small** box and a **light** particle. An electron in an atom has both.
+ An electron is trapped in a box 1 nm long. Find its lowest energy, and the light needed to lift it to the next level ¦ E₁ = h²/(8mL²) ≈ 0.376 eV ¦ E₂ = 4 × 0.376 ≈ 1.504 eV ¦ The gap is 1.504 − 0.376 ≈ 1.13 eV ¦ Wavelength: 1240 ÷ 1.13 ≈ 1100 nm, which is infrared light
Now try a marble of 10 grams in a box 10 cm long. The gap between its levels is about 10⁻⁶³ J. That is so small that the staircase looks like a perfectly smooth ramp. The marble has energy levels too. Nobody will ever see them.
There is a beautiful use of this. **Quantum dots** are tiny crystals only a few nanometres wide. They act as boxes for electrons. By choosing the size, you choose the gap, and so the colour of the light:
| Dot size | Gap | Colour of light
| Smaller | Larger | Bluer
| Larger | Smaller | Redder
The same material gives different colours, only because the size is different. Quantum dots are used in some television screens, and the scientists who discovered them received the 2023 Nobel Prize in Chemistry.
* Double the length: energies become four times lower.
* Small box + light particle = clear quantum levels.
? What happens to the energy levels if the box is made twice as long? ¦ They become four times lower, because the energy depends on 1/L².

# Light from atoms
## 6.2 | Jumping between levels
~ An atom moves up a level by absorbing energy and down a level by releasing it.
An electron in an atom sits on one of its levels. It can move to another one, but only if the energy fits.
- **Going up** needs energy. The atom can take in a photon. This is called **absorption**.
- **Going down** releases energy. The atom can give off a photon. This is called **emission**.
If it happens with one photon, the energy of the photon must match the gap exactly:
= h f = E_{upper} − E_{lower}
@ jumps
Think of a ladder and not of a hill. You can stand on one rung or on another, but not between them. And to go up one rung you need a step of just the right size.
What if the photon has the **wrong** energy, a bit too little or a bit too much? Then the atom does not absorb it. The photon simply passes by. This is why glass is transparent: the photons of visible light do not match any gap that its electrons could use.
What happens to an atom in a higher level? Usually it does not stay there for long. After a very short time, often about a hundred-millionth of a second, it drops down by itself and gives off a photon. This is called **spontaneous emission**, and nobody can predict the exact moment. It is a matter of chance, as you learned on Day 15.
Every glowing thing around you, whether a neon sign, a candle or a phone screen, is made of countless electrons dropping down.
+ A level at −3.4 eV is above one at −13.6 eV. What photon is absorbed to go up? ¦ Gap = −3.4 − (−13.6) = 10.2 eV ¦ The photon must have 10.2 eV, which is ultraviolet
* Up: absorb. Down: emit.
* The photon’s energy equals the gap.
? An atom has a gap of 2 eV. What happens to a photon of 1.5 eV? ¦ It is not absorbed, because its energy does not match the gap.

## 6.2 | Working out the colours
~ Find the gap between two levels, then use 1240 divided by the gap to get the wavelength.
Let us calculate the light of hydrogen. You need just two formulas:
= E_{n} = −{13.6 eV|n²}
= λ (in nm) = {1240|gap (in eV)}
First the levels: E₁ = −13.6, E₂ = −3.40, E₃ = −1.51, E₄ = −0.85 and E₅ = −0.54 eV.
+ From n = 3 down to n = 2 ¦ Gap = −1.51 − (−3.40) = 1.89 eV ¦ λ = 1240 ÷ 1.89 ≈ 656 nm: red
+ From n = 4 down to n = 2 ¦ Gap = −0.85 − (−3.40) = 2.55 eV ¦ λ = 1240 ÷ 2.55 ≈ 486 nm: blue-green
+ From n = 2 down to n = 1 ¦ Gap = −3.40 − (−13.6) = 10.2 eV ¦ λ = 1240 ÷ 10.2 ≈ 122 nm: ultraviolet, which we cannot see
| Jump | Gap | Wavelength | Colour
| 3 → 2 | 1.89 eV | 656 nm | Red
| 4 → 2 | 2.55 eV | 486 nm | Blue-green
| 5 → 2 | 2.86 eV | 434 nm | Violet-blue
| 2 → 1 | 10.2 eV | 122 nm | Ultraviolet
These are exactly the lines you see from a hydrogen tube. The red one is so strong that it colours huge gas clouds in space. When you see a photograph of a pink-red nebula, you are looking at electrons falling from level 3 to level 2.
! Using the energy of the upper level as the energy of the photon. The photon carries the **difference** between the two levels.
* Photon energy = upper level − lower level.
* A bigger gap gives a shorter wavelength.
? Which jump gives the photon with more energy, 3 → 2 or 2 → 1? ¦ 2 → 1. The gap is 10.2 eV, compared with 1.89 eV.

## 6.2 | Reading the stars
~ Each element has its own set of gaps, so its light works like a fingerprint. That is how we know what stars are made of.
Nobody has ever been to a distant star. No spacecraft has brought a piece of one home. Yet we know very well what stars are made of. How?
We split their light into colours and look at the lines. Every element has its own number of protons, so it has its own energy levels, its own gaps and its own colours. No two elements share the same pattern.
There are two kinds of pattern:
- **Bright lines.** A hot, thin gas gives off light only at its own wavelengths.
- **Dark lines.** When white light passes through a cooler gas, the gas absorbs exactly those same wavelengths. They are then missing from the rainbow.
Sunlight shows the second kind. The hot inside of the Sun makes a full rainbow. Atoms in its cooler outer layers take out certain colours. So the rainbow of sunlight has hundreds of thin dark lines in it.
@ absorption
There is a wonderful story here. In 1868 astronomers saw a line in sunlight that did not match any known element. They decided it must be something new, and named it after the Greek word for the Sun, *helios*. It was **helium**. Only years later was it found on Earth. We discovered an element on the Sun first.
The same trick is used on Earth every day: to check the purity of metals, to look for poisons, and to test the air for pollution.
+ A star’s light has dark lines at 656 nm and 486 nm. What can you say? ¦ These match the hydrogen jumps between levels 2 and 3, and 2 and 4 ¦ So the star’s outer layers contain hydrogen
* Every element has its own pattern of lines.
* Bright lines: emitted. Dark lines: absorbed. The wavelengths are the same.
? Why does each element have a different pattern of lines? ¦ Each has its own energy levels, so the gaps between them, and the colours, are different.

## 6.3 | Orbitals replace orbits
~ An electron in an atom has no track. Its state is an orbital, which shows where it is likely to be found.
It is time to throw away the picture of tiny planets. In real atoms, electrons do **not** run around the nucleus on tracks. You know why: a track means an exact position and an exact momentum at every moment, and no quantum state has both.
So what replaces it? A **wavefunction**. The wavefunction of an electron in an atom is called an **orbital**. The name sounds like “orbit”, but the idea is quite different:
| Orbit (old picture) | Orbital (quantum picture)
| A line that the electron follows | A wave that fills a region
| Exact position at each moment | Only chances of being found
| Like a planet | Like a cloud of probability
As always, |ψ|² gives the probability. Where the cloud is dense, the electron is likely to be found. Where it is thin, it is unlikely.
@ orbital
An orbital has no sharp edge. It gets thinner and thinner as you go outwards and never quite ends. So how can books draw orbitals with clear shapes? They draw the region that contains about **90% of the probability**. It is a bit like drawing the border of a city that slowly fades into the countryside.
And here is something many people find surprising: the cloud **does not move**. For an electron in one energy level, the probability pattern stays the same over time. Nothing is circling. That is also why the atom does not radiate and collapse. A pattern that does not change sends out no light.
! “Electrons orbit the nucleus like planets.” An electron in an energy level has no moving path. Its probability pattern stays the same over time.
* An orbital is the wavefunction of an electron in an atom.
* Drawings usually show about 90% of the probability.
? What does the drawing of an orbital show? ¦ The region where the electron is very likely to be found, usually with about 90% probability. It is not a path.

# The structure of atoms
## 6.3 | The shapes of orbitals
~ An s orbital is a sphere. A p orbital has two lobes. The shape decides how atoms join together.
Orbitals come in different shapes. The shapes are the standing waves that fit around a nucleus in three dimensions, just as the patterns on a guitar string are the ones that fit between its two ends.
@ shapes
- **s orbitals** are round, like a ball. The electron is equally likely to be found in every direction.
- **p orbitals** have two lobes, like a dumbbell. There are three of them, pointing along three directions at right angles. We can call them left–right, front–back and up–down.
- **d and f orbitals** have more lobes and more complicated shapes. There are five d orbitals and seven f orbitals.
Between the two lobes of a p orbital is a flat zone where ψ is zero. The electron is never found there. It is the same as the middle of the box for n = 2.
The number in front, such as 1s, 2s or 2p, is the **level**. A larger number means a larger orbital, with the electron on average further from the nucleus. So 1s is a small ball and 2s is a bigger ball.
**Why do the shapes matter?** Because atoms join together through their outer orbitals. The direction of the lobes decides the angles between atoms, and so the shape of molecules. The water molecule is bent, not straight. That bend makes water the special liquid that it is. So quantum mechanics is behind all of chemistry.
+ Where can you never find an electron in the up–down p orbital? ¦ The lobes are above and below the nucleus ¦ Between them is a flat zone where ψ = 0 ¦ So it is never found in the flat plane through the nucleus
* s: a sphere. p: two lobes, three directions.
* The shapes decide how atoms bond.
? What is the difference between a 1s and a 2s orbital? ¦ Both are round, but 2s belongs to a higher level and is larger.

## 6.4 | Quantum numbers
~ Each orbital in hydrogen is labelled by three whole numbers: n, ℓ and mₗ. Spin adds a fourth.
Every house has an address: city, street, number. Every electron state in an atom has an address too. It is made of **quantum numbers**.
| Symbol | Name | Allowed values | What it sets
| n | Principal | 1, 2, 3, … | Energy and overall size
| ℓ | Orbital | 0 to n − 1 | Shape
| mₗ | Magnetic | −ℓ to +ℓ | Orientation (direction)
| mₛ | Spin | +½ or −½ | Spin up or down
The letters s, p, d and f are just other names for ℓ:
| ℓ | 0 | 1 | 2 | 3
| Letter | s | p | d | f
Notice that the numbers are **not free**. Each one limits the next. For n = 1, ℓ can only be 0. So the first level has only an s orbital. For n = 2, ℓ can be 0 or 1, so there is 2s and 2p.
And mₗ tells you how many orbitals of each kind there are. For ℓ = 1, it can be −1, 0 or +1. That is three values, so there are three p orbitals, exactly as in the last lecture.
+ List all the orbitals for n = 2 ¦ ℓ can be 0 or 1 ¦ ℓ = 0: mₗ = 0, so one 2s orbital ¦ ℓ = 1: mₗ = −1, 0, +1, so three 2p orbitals ¦ Total: 1 + 3 = 4 orbitals
+ Is n = 2, ℓ = 2 allowed? ¦ The largest ℓ is n − 1 = 1 ¦ So no. There is no 2d orbital
* n: size and energy. ℓ: shape. mₗ: direction. mₛ: spin.
* ℓ runs from 0 to n − 1, and mₗ from −ℓ to +ℓ.
? How many d orbitals are there? (For d, ℓ = 2.) ¦ Five. mₗ can be −2, −1, 0, +1 and +2.

## 6.5 | Pauli’s exclusion principle
~ No two electrons in an atom can have the same four quantum numbers.
Things like to be in their lowest state. A ball rolls to the bottom. So why do all the electrons in an atom not sit together in the lowest orbital, 1s?
In 1925 the Austrian physicist Wolfgang Pauli found the rule that prevents it. It is called the **Pauli exclusion principle**: no two electrons in an atom can share the same four quantum numbers.
Think of a theatre. Each seat can hold one person only. When the front row is full, the next people have to sit further back, whether they want to or not.
For electrons, one seat is one set of the four numbers. An orbital fixes three of them: n, ℓ and mₗ. The fourth, spin, has only two values. So:
**Each orbital holds at most two electrons, with opposite spins.**
@ filling
Now count the seats in each level, or **shell**. Level n has n² orbitals, with two electrons in each:
= most electrons in shell n = 2 n²
| Shell | Orbitals | Most electrons
| n = 1 | 1 | 2
| n = 2 | 4 | 8
| n = 3 | 9 | 18
| n = 4 | 16 | 32
Is there a force that pushes the electrons apart? They do repel each other electrically, but this rule is something else. It comes from the way identical electrons share one wavefunction. You can take it as one of the basic facts of nature.
+ Carbon has 6 electrons. Where do they go? ¦ Two go into 1s, and it is full ¦ Two go into 2s, and it is full ¦ The last two go into 2p
* One orbital: at most two electrons, with opposite spins.
* One shell: at most 2n² electrons.
? How many electrons can the n = 3 shell hold? ¦ 2 × 3² = 18.

## 6.5 and 6.6 | Why the periodic table looks as it does
~ Elements in the same column have similar outer electrons, so they behave alike.
Hang on any classroom wall, and there it is: the periodic table. Chemists put it together in the 1800s by noticing that certain properties repeat. They did not know why. Quantum mechanics gives the reason in two sentences:
- Electrons fill the orbitals from the lowest energy upwards, with two in each.
- Chemistry depends mostly on the **outermost** electrons, because these are the ones that other atoms meet.
Compare some neighbours:
| Element | Electrons | Outer shell | Behaviour
| Helium | 2 | Full | Reacts with almost nothing
| Lithium | 3 | One lone electron | Reacts very easily
| Neon | 10 | Full | Reacts with almost nothing
| Sodium | 11 | One lone electron | Reacts very easily
Helium and neon are in the same column. Their outer shells are full, so they are “content” and leave other atoms alone. Lithium and sodium have a single electron outside a full shell. It is easy to lose, so they react strongly. The same pattern of outer electrons gives the same chemistry.
Now imagine a world **without** the Pauli principle. All the electrons of every atom would drop into 1s. There would be no outer electrons, no different elements with different behaviour, no molecules like the ones we know, and nobody to ask about it.
**How do we know the right order?** For a long time the table was sorted by weight, and a few elements seemed to sit in the wrong place. In 1913 Henry Moseley settled it with X-rays. When a fast electron knocks out an **inner** electron of a heavy atom, an outer one drops into the gap, and the atom gives off an X-ray photon. It is the same jump as in hydrogen, only much bigger. For a drop from n = 2 to n = 1, Moseley found:
= E ≈ 10.2 eV × (Z − 1)²
Z is the number of protons. The −1 is there because the one electron left in the inner shell hides one unit of the charge. Each element fits the formula with its own whole number Z. So the place in the table is not just a label. It counts the protons.
+ Which X-ray energy do you expect for copper, with Z = 29? ¦ Z − 1 = 28, and 28² = 784 ¦ 10.2 × 784 ≈ 8000 eV ¦ The measured value is about 8050 eV
**Chapter 6 in short:** a confined wave has fixed levels, jumps between levels make light, orbitals replace orbits, and Pauli’s rule builds the periodic table.
* The outermost electrons decide the chemistry.
* Same column: similar outer electrons, similar behaviour.
* X-rays show that the order in the table counts the protons.
? Why do lithium and sodium behave alike? ¦ Both have a single electron in their outermost shell.
`);
