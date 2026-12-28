'use strict';

// Beginner notes, Days 8 to 14. The marks used here are explained in notes.js.
addNotes('beginner', String.raw`
# What waves do
## 3.1 | Spreading and bending
~ Waves spread out and bend around edges. This bending is called diffraction.
Someone calls you from the next room. You cannot see them, but you can hear them. The sound came through the open door and then **spread out** in all directions, so it reached you around the corner. A tennis ball thrown through that door would just fly straight on.
This bending and spreading of waves is called **diffraction**. All waves do it. Send straight water waves towards a wall with a small gap, and on the other side they come out as half circles.
@ diffraction
How strongly a wave spreads depends on two sizes: the wavelength and the width of the gap.
- If the gap is **much wider** than the wavelength, the wave goes almost straight through.
- If the gap is **about the same size** as the wavelength, or smaller, the wave spreads out widely.
Sound has wavelengths of around a metre, similar to a door, so it bends around corners easily. Light has a wavelength of about 500 nm, which is hundreds of times thinner than a hair. A door is enormous compared with that, so light seems to travel in straight lines and gives sharp shadows. To see light spread, you need an extremely narrow slit.
This rule will be very useful soon. To see the wave behaviour of something, you need gaps about as small as its wavelength.
* Diffraction: waves spread after passing a gap or an edge.
* It is strong when the gap is about the size of the wavelength.
? Why can you hear around a corner but not see around it? ¦ Sound has a wavelength similar to the size of a doorway, so it spreads a lot. Light has a far shorter wavelength, so it hardly spreads.

## 3.1 | When waves overlap
~ When two waves meet, their heights add at every point. This is called superposition.
Throw two stones into a pond, a little apart. Two sets of ripples spread out and cross each other. They do not crash like cars. They pass straight through, and each carries on as if nothing had happened. But in the area where they overlap, something interesting goes on.
At each point, the water height is simply the **sum** of the two heights. Count above the middle line as positive and below it as negative:
| Wave 1 | Wave 2 | Together
| +2 cm | +2 cm | +4 cm
| +2 cm | −1 cm | +1 cm
| +2 cm | −2 cm | 0 cm
This rule is called **superposition**. The word just means “placing on top”.
The last row is the surprising one. Two waves are arriving, and the water is flat. Both waves are there, but at that point they cancel perfectly.
Take care with the minus signs. They are the whole story. If heights could only be positive, adding two waves could only ever give something bigger. Because heights can be negative, adding can also give something **smaller**, or nothing at all.
+ At one point, wave 1 has height +3 and wave 2 has height −5. What is the total? ¦ Add them with their signs: 3 + (−5) = −2 ¦ The water is 2 units below the middle line
Remember the word superposition. In a few days you will meet it again, and it will be the most important idea in the course.
* When waves overlap, add their heights with their signs.
* Waves pass through each other and carry on.
? Two waves have heights of +4 and −4 at a point. What do you see there? ¦ Nothing. They add to zero, so the water is flat at that point.

## 3.1 | Interference
~ Crest on crest makes a bigger wave. Crest on trough cancels. This is interference.
Now take two waves with the same wavelength and let them overlap. What you get depends on their **phase**, which you met on Day 3.
**In phase.** Crests meet crests, and troughs meet troughs. The heights add up to a wave twice as tall. This is **constructive interference**.
**Out of phase.** Crests meet troughs. The heights cancel. If the waves are equally strong, nothing is left. This is **destructive interference**.
@ interference
Usually the phase differs from place to place. One wave has travelled a little further than the other to reach some points. So some places get constructive interference and some get destructive. The result is a pattern of strong and weak zones, called an **interference pattern**. For light, you see bright and dark stripes.
The rule is easy to remember. Compare the two distances travelled:
- If they differ by a whole number of wavelengths (0, 1, 2, …), the waves arrive in phase: **bright**.
- If they differ by half a wavelength (½, 1½, 2½, …), they arrive out of phase: **dark**.
You have seen this already. The colours on a soap bubble come from light waves reflecting off the front and back of the thin film and interfering. Noise-cancelling headphones do the same with sound. They make a wave that is out of phase with the noise, so the two cancel.
+ Two light waves of 500 nm reach a point. One has travelled 1000 nm further. Bright or dark? ¦ 1000 ÷ 500 = 2 whole wavelengths ¦ A whole number means in phase, so the point is bright
* Constructive: in phase, bigger. Destructive: out of phase, cancels.
* The difference in distance decides which one you get.
? Two equal waves arrive with a difference of half a wavelength. What happens? ¦ They cancel. This is destructive interference.

## 3.1 | Why particles never cancel
~ Classical particles only add up. So whenever you see interference, something wave-like is happening.
Think about small balls, or bullets, fired at a wall. If 10 hit a spot from one gun and 10 hit it from another, you find 20 marks. Never zero. There is no such thing as a negative bullet that cancels a normal one.
So waves and classical particles differ in two basic ways:
| | Classical particle | Wave
| Where is it? | At one place | Spread out
| How does it arrive? | In whole lumps, one at a time | Smoothly, in any amount
| Two sources together | Numbers always add | Heights can add or cancel
| Pattern behind two gaps | Two heaps | Many stripes
This table is a testing tool. Suppose someone gives you an unknown thing and asks whether it is a wave or a particle. Send it through two narrow gaps and look at the pattern. **Stripes mean waves.** Interference is the clearest sign that something wave-like is happening.
In 1801 Thomas Young did this with light and saw stripes. That seemed to prove that light is a wave. Then Einstein and Compton showed that light also comes in lumps, like particles.
So light passes **both** tests. It makes stripes, and it arrives in whole photons. If that makes you uncomfortable, good. It made everyone uncomfortable. And it leads to an obvious next question: if light can behave like particles, can particles behave like light?
* Particles arrive in lumps and only add.
* Waves spread out and can cancel.
* Stripes behind two gaps are the signature of waves.
? You fire particles through two gaps and find a pattern of many stripes. What does it tell you? ¦ That something wave-like is involved, because classical particles would make only two heaps.

# Matter waves
## 3.2 | De Broglie’s idea
~ Every moving object has a wavelength: Planck’s constant divided by its momentum.
In 1924 a French student, Louis de Broglie (say “de Broy”), asked a simple question in his thesis. Light was thought to be a wave, and it turned out to behave like particles too. Nature likes symmetry. So could things we think of as particles, such as electrons, also behave like waves?
For a photon we already know that p = h/λ. De Broglie turned the formula around and claimed that it works for **everything**:
= λ = {h|p} = {h|m v}
This is called the **de Broglie wavelength**. The second form is for objects with mass that move much slower than light.
Read what it says. More momentum gives a **shorter** wavelength. So heavy or fast things have tiny wavelengths, and light, slow things have longer ones.
It was a very daring claim. There was no experiment behind it at that time, only an idea about symmetry. His examiners were unsure what to think and sent the thesis to Einstein, who liked it. Within three years, experiments proved it right.
You may ask, “A wave of what?” That is exactly the right question. It is not a wave of matter spread out like butter. The answer comes on Day 10, and then fully in Chapter 4.
+ An electron’s speed doubles. What happens to its wavelength? ¦ λ = h/(m v) ¦ v is at the bottom, so when v doubles, λ becomes half as long
* λ = h/p works for all matter, not only for light.
* More momentum means a shorter wavelength.
? Which has the longer wavelength at the same speed, an electron or a proton? ¦ The electron. It is much lighter, so it has less momentum and a longer wavelength.

## 3.2 | How big are matter waves?
~ An electron’s wavelength is about the size of an atom. A ball’s is far too small ever to notice.
If everything has a wavelength, why does a ball not bend around corners? Let us put in real numbers.
+ A 0.16 kg ball thrown at 40 m/s ¦ p = m v = 0.16 × 40 = 6.4 kg m/s ¦ λ = h/p = (6.63 × 10⁻³⁴) ÷ 6.4 ¦ λ ≈ 1.0 × 10⁻³⁴ m
How small is that? A nucleus is about 10⁻¹⁵ m wide. The wavelength of the ball is ten million million million times smaller than a nucleus. You learned on Day 8 that waves show themselves only when a gap is about the size of the wavelength. No gap like that exists. So no experiment could ever show the ball behaving like a wave.
+ An electron pushed by 100 volts ¦ Its momentum is about 5.4 × 10⁻²⁴ kg m/s ¦ λ = (6.63 × 10⁻³⁴) ÷ (5.4 × 10⁻²⁴) ¦ λ ≈ 1.2 × 10⁻¹⁰ m = 0.12 nm
Now compare that with an atom, which is about 0.1 nm wide. The electron’s wavelength is **about the same size as an atom**. Inside an atom, then, the wave behaviour of an electron cannot be ignored. It decides everything.
| Object | Wavelength | Can we see its waves?
| Thrown ball | 10⁻³⁴ m | Never
| Dust grain, drifting slowly | about 10⁻¹⁵ m or less | No
| Electron at 100 V | 0.12 nm | Yes, with crystals
| Green light | 500 nm | Yes, with a narrow slit
This is the real reason why the world looks classical to us. The quantum rules hold for everything, but h is so small that big things hide them completely.
* A big mass gives an unmeasurably small wavelength.
* An electron’s wavelength is about the size of an atom.
? Why do we never see a thrown ball make an interference pattern? ¦ Its wavelength is about 10⁻³⁴ m, far smaller than anything we could use as a slit.

## 3.2 | The proof: electrons diffract
~ In 1927 electrons were seen to diffract from crystals, exactly as waves do.
To test de Broglie’s idea you need a slit about 0.1 nm wide. Nobody could make one in the 1920s. But nature had already made it. In a **crystal**, atoms sit in neat rows, about 0.1 to 0.3 nm apart. The spaces between the rows act as a set of tiny slits.
In 1927 Clinton Davisson and Lester Germer in the United States fired electrons at a crystal of nickel and measured where they bounced. If electrons were just tiny balls, they would scatter smoothly in all directions. Instead, many electrons came off at **certain angles**, and very few in between. That is an interference pattern. When they used the angles to calculate the wavelength, it matched h/p.
In the same year, and separately, George Paget Thomson sent electrons through a very thin metal film and saw rings on a photographic plate. X-rays, which are certainly waves, give the same kind of rings.
@ rings
There is a lovely twist in the story. George’s father, J. J. Thomson, had shown that the electron is a **particle**. The son showed that it behaves like a **wave**. Each of them won a Nobel Prize for his experiments, and both were right.
This is not only a curiosity. Because fast electrons have wavelengths far shorter than light, an **electron microscope** can show details much smaller than any light microscope can.
* Rows of atoms in a crystal act as very narrow slits.
* Electrons scattered from crystals make an interference pattern.
* The measured wavelength agreed with λ = h/p.
? Why did the experiment use a crystal and not an ordinary slit? ¦ The spacing of atoms in a crystal is about the same as the wavelength of the electrons, so the wave effects show up clearly.

## 3.2 | How large can it get?
~ Wave behaviour has been seen in neutrons, atoms, molecules and even clumps of more than 7,000 atoms.
Electrons are special in some ways. They are very light, and as far as we know they have no smaller parts. Perhaps only the simplest particles behave like waves?
Experiments say no. Over the years, interference has been seen with bigger and bigger things:
| Object | Made of
| Electron | A single particle
| Neutron | Three smaller particles called quarks
| Whole atoms | Nucleus and electrons
| “Buckyballs” | 60 carbon atoms in the shape of a football
| Large molecules | Up to about 2,000 atoms
| Tiny clumps of sodium metal (2026) | More than 7,000 atoms
Each molecule or clump goes through the experiment as one whole thing, with one wavelength set by its **total** momentum.
So where is the line between the quantum world and the everyday world? As far as anyone has found, **there is no sharp line**. The rules do not suddenly change at some size. It just becomes harder and harder to see the wave effects, for two reasons:
- Heavier things have shorter wavelengths, so the stripes get closer together.
- Bigger things are constantly hit by air and light, and this ruins the pattern. You will see why on Day 11.
Such experiments are done in a very good vacuum, with slow particles, so that nothing disturbs them on the way.
! “Quantum mechanics is only true for tiny things.” As far as we know it is true for everything. We only **notice** it for tiny things.
* No size limit for wave behaviour has been found.
* For large objects the effects become too small or too easily disturbed.
? Does quantum mechanics stop working above a certain size? ¦ No limit has been found. The effects just become too small to notice.

# The double-slit experiment
## 3.3 | Setting up the experiment
~ Send something through two narrow slits and look at the pattern on a screen behind them.
The physicist Richard Feynman said that this one experiment contains the heart of quantum mechanics. It is simple to describe. We need three things: a **source** that fires something, a **barrier** with two narrow slits side by side, and a **screen** that records where things land.
@ doubleslit
Let us start with things we understand.
**Test 1: tiny balls.** Fire them at the barrier at random. Most hit it. Some pass through the left slit, others through the right one. On the screen you find two heaps, one behind each slit. With both slits open, the result is the left heap plus the right heap. No surprise.
**Test 2: water waves.** Now send waves. Each slit becomes a source of new round ripples, and the two sets overlap. At some places on the screen they arrive in phase and the water moves strongly. At others they arrive out of phase and the water is still. You get many stripes: strong, weak, strong, weak.
The important difference is this. Pick a spot on the screen where the waves cancel. If you **close** one slit, waves arrive there again. With waves, opening a second path can make **less** arrive at a spot. With balls, that could never happen.
| | One slit open | Both slits open
| Balls | One heap | Two heaps, simply added
| Waves | One broad patch | Many stripes
Now you know exactly what to look for. In the next lecture we fire electrons.
* Balls: two heaps that add up.
* Waves: stripes, with places where nothing arrives.
? With water waves, how can opening a second slit make a spot calmer? ¦ The second wave can arrive out of phase with the first and cancel it.

## 3.3 | Firing electrons
~ Each electron lands as a single dot, but thousands of dots together form stripes.
Now put electrons in the experiment. They have mass and charge, and you can count them one by one. Surely they will behave like balls.
Fire the first one. A single tiny dot appears on the screen. Fire another, and a second dot appears somewhere else. Each arrival is one whole electron at one place. You never see half a dot or a smear. So far they look exactly like **particles**.
Keep going. After 10 electrons, the dots look random. After a few hundred, you begin to feel that something is there. After many thousands, it is clear:
@ buildup
**Stripes.** The dots pile up in some bands and almost never land in others. It is the pattern of **waves**.
Look carefully at what this means. The dots are made by particles, one at a time. The *arrangement* of the dots is made by something that behaves like a wave. Nobody can tell you where the next electron will land. But we can tell you, very exactly, what the pattern will look like after a hundred thousand of them.
And there are places on the screen where electrons arrive if only one slit is open, but **stop arriving when you open the second one**. For balls this is impossible.
+ The spots land at random. So how can there be a pattern? ¦ Random does not mean “equally likely everywhere” ¦ Some places have a high probability and others have almost none ¦ After many electrons, the probabilities become visible
* One electron: one dot, in one place.
* Many electrons: an interference pattern.
? Why do we need many electrons to see the stripes? ¦ Each electron makes only one spot. The pattern appears only in the statistics of many spots.

## 3.3 | One at a time
~ The stripes appear even when electrons pass through one by one, so they cannot be interfering with each other.
Here is a natural explanation: maybe the electrons bump into each other on the way. Many electrons travel together, push each other around, and somehow arrange themselves into stripes.
It is a good idea, and it is easy to test. Turn the source down until there is **only one electron in the machine at a time**. Wait until it has landed before you send the next one. There is nothing for it to bump into.
The stripes still appear.
Think about how strange that is. The first electron lands and is gone. A minute later comes the next, then the next. No electron knows anything about the others. Yet every one of them avoids the dark bands. The dark bands exist only because **both** slits are open. So each single electron must somehow be affected by both slits.
But if you ask it, so to speak, “which slit did you use?”, the everyday answer does not work:
- “It went through the left one.” Then why does it matter that the right one is open?
- “It went through the right one.” Then why does it matter that the left one is open?
- “It split in two.” But nobody has ever detected half an electron.
All three answers use everyday pictures, and all three fail. This is not a trick, and it is not because of a bad experiment. It has been done with electrons, photons, atoms and molecules, always with the same result.
* The pattern builds up from single electrons, so they do not interfere with each other.
* Each electron is affected by both slits.
? How do we know that the stripes are not caused by electrons pushing each other? ¦ They appear even when only one electron is in the apparatus at a time.

## 3.3 | What goes through both slits?
~ A wave of probability goes through both slits and interferes with itself. The electron is then found at one place.
Let us put the facts together:
- Each electron is **found** as one whole particle at one spot.
- The pattern of spots is a **wave** pattern that needs both slits.
The solution that works is this. While an electron travels, it is not described by a path. It is described by a **wave**. This wave spreads out, passes through **both** slits, and overlaps with itself on the other side. Where the two parts arrive in phase, the wave is strong. Where they are out of phase, it cancels.
And what does the wave tell us? **How likely we are to find the electron at each place.** Where the wave is strong, many electrons land. Where it is zero, none do. It is a **wave of probability**.
So the wave is not the electron spread out like paint. When you look, you always find one whole electron. The wave carries the chances.
| Question | Answer
| What passes through both slits? | The probability wave
| What do we detect? | One whole electron at one place
| What do the stripes show? | Where the wave was strong or weak
You may want to ask what the electron is “really doing” between the slits and the screen. Quantum mechanics gives a perfect prediction of what you will find. It does not give a picture of a little ball following a line, because there is no such line.
In Chapter 4 you will learn how to calculate with this wave. It has a name, the wavefunction, and a symbol, ψ.
! “The electron splits in half and goes through both slits.” No one has ever detected half an electron. The probability wave goes through both, and each detection finds one whole electron.
* The wave spreads and interferes. The detection is at one point.
* The strength of the wave gives the probability.
? What does the wave in the double-slit experiment tell you? ¦ The probability of finding the electron at each place on the screen.

# Which slit?
## 3.4 | Watching the slits
~ If you record which slit each electron uses, the stripes disappear.
You are probably thinking: why not simply look? Put a small detector at the slits and see which one each electron goes through. Then we will know.
People have done this. The detector works well. Every electron is recorded at the left slit **or** at the right slit. Never at both, and never half at each. Good, so electrons do use one slit after all?
Now look at the screen. **The stripes are gone.** Instead there are two heaps that overlap, exactly as for tiny balls.
@ whichslit
Switch the detector off, and the stripes come back. Switch it on, and they vanish.
| Experiment | Do we know the slit? | Pattern
| Detector off | No | Stripes
| Detector on | Yes | Two overlapping heaps
So you cannot have both. You can find out which slit, or you can have the stripes. You cannot do an experiment that shows the path of every electron **and** keeps the full interference pattern.
That is why the question “which slit did it *really* go through when nobody was checking?” has no answer. If each electron had simply gone through one slit, we should see two heaps all the time. The stripes tell us that it is not true that each electron used just one slit. When we do check, we are doing a different experiment, and we get a different result.
* Detector on: we know the slit, and there are no stripes.
* Detector off: we do not know the slit, and there are stripes.
? What pattern do you get if you record the slit used by every electron? ¦ Two overlapping heaps with no stripes, just like ordinary particles.

## 3.4 | It is the record that matters
~ The stripes vanish whenever a record of the path exists, whether or not a person ever looks at it.
Many people explain the last lecture like this: “The detector bumps into the electron and spoils it.” There is some truth in it, since a detector does have to interact with the electron. But it is not the whole story. Making the detector gentler does not bring the stripes back, as long as it still tells the two paths apart.
The real rule is this. If **anything** in the world holds a record that could tell which slit was used, the interference is lost. The record may be in a detector, in a photon that bounced off, or in a single atom that changed a little. It needs only to exist.
And does a person have to look at it? **No.** Leave the detector running and throw its data away without reading it. The stripes are still gone. There is nothing special about a human mind here. “Observation” in quantum mechanics means an interaction that leaves a record. It does not mean someone watching.
What if the detector is poor, and only sometimes tells the paths apart? Then you get something in between: **faded stripes**.
| How good is the record? | Stripes
| No information | Full
| Some information | Faded
| Complete information | None
This also explains why we do not see big objects interfere. A large object is hit all the time by air molecules and light. Each hit carries away a small record of where it is. The world around it is always “watching”, so its stripes are gone almost at once. Physicists call this **decoherence**.
! “The electron knows that a person is looking.” Consciousness has nothing to do with it. A record in a machine is enough.
* What counts is whether a record of the path exists.
* Partial information gives partly faded stripes.
? You switch on the detector but ignore its reading. Do the stripes return? ¦ No. The record exists whether or not anyone reads it.

## 3.5 | Complementarity
~ Path information and interference are complementary: the more you have of one, the less you can have of the other.
Look at a cylinder, such as a can, lit from the side. Its shadow on the wall is a rectangle. Light it from above, and the shadow is a circle. Is the can a rectangle or a circle? Neither. Each shadow shows a real part of it, and no single shadow shows everything.
@ cylinder
Quantum objects are a bit like this. Some experiments show the wave side: stripes and interference. Others show the particle side: a definite slit or a definite spot. The two kinds of experiment need **different set-ups**, and you cannot do both fully at the same time. Niels Bohr called this **complementarity**.
For the double slit, it becomes an exact trade:
- Full path information: no interference.
- Full interference: no path information.
- A bit of one: a bit less of the other.
The can is only a comparison, and like all comparisons it has limits. You can walk around a can and see its true shape. With an electron, there is no hidden everyday shape that you would find if you were clever enough. “Wave” and “particle” are two words from our large-scale world. An electron is neither. It is a quantum object, and it follows quantum rules.
You will meet this kind of trade again in Chapter 5, where it becomes one of the most famous results in science: the uncertainty principle.
* Complementary: having more of one means having less of the other.
* The set-up of the experiment decides which side you see.
? Can one experiment show the full path of every electron and the full interference pattern? ¦ No. The two are complementary. More of one always means less of the other.

## 3.6 | Where the stripes fall
~ Bright stripes appear where the two paths differ by a whole number of wavelengths, so you can calculate exactly where they are.
You know **why** there are stripes. Now you can work out **where** they are. We need three lengths:
- d, the distance between the two slits
- D, the distance from the slits to the screen
- λ, the wavelength
The rule comes from Day 8. A point is bright if one path is longer than the other by 0, 1, 2, 3, … whole wavelengths. In the middle both paths are equal, so there is always a bright stripe there. Move to the side, and one path gets longer. When the difference reaches one full wavelength, you meet the next bright stripe.
@ doubleslit
If the screen is far away compared with the distance between the slits, this gives a very simple result:
= distance between stripes = {λ D|d}
Read it slowly, because every part makes sense:
- A **longer wavelength** puts the stripes further apart. Red light makes wider stripes than blue.
- A **screen further away** gives the pattern more room to spread.
- **Slits closer together** put the stripes further apart. This one surprises people.
+ Light of 500 nm falls on two slits 0.1 mm apart. The screen is 2 m away. How far apart are the stripes? ¦ Change the units: λ = 5 × 10⁻⁷ m, and d = 1 × 10⁻⁴ m ¦ λ D ÷ d = (5 × 10⁻⁷ × 2) ÷ (1 × 10⁻⁴) ¦ = 0.01 m, or 1 cm. You can see that with your own eyes
The formula also works backwards. Measure the stripes, and you can calculate the wavelength. This is how the wavelength of electrons was checked. For crystals there is a very similar rule, called **Bragg’s law**. It uses the distance between the layers of atoms.
**Chapter 3 in short:** waves can cancel, everything has a wavelength λ = h/p, single dots build up a wave pattern, and any record of the path removes the stripes. An electron is neither a small ball nor a water wave. Use a wave to work out the chances, and expect one whole particle when it is detected.
! Thinking that slits further apart give wider stripes. It is the other way round, because d is at the bottom.
* Stripe distance = λD/d.
* Longer wavelength or closer slits: wider stripes.
? You replace red light by blue light in the same double-slit experiment. What happens to the stripes? ¦ They move closer together, because blue light has a shorter wavelength.

# The quantum state
## 4.1 | What a state is
~ The quantum state is the complete description of a system. It gives the probability of every possible result.
How would you describe a car on a road? “It is at kilometre 12, moving north at 80 km/h.” Two facts are enough. In classical physics the **state** of an object is its position and speed. From this, everything else follows.
For an electron this does not work, because we have seen that it has no definite path. So we need a new kind of description. It is called the **quantum state**.
The quantum state is a list of information that lets you calculate **the probability of each possible result** of any measurement you might make. It does not tell you what you will find. It tells you what the chances are.
| | Classical state | Quantum state
| Describes | What the object is doing | The chances of each result
| Can you predict one result? | Yes, exactly | Usually only the probability
| Is something missing? | Nothing | Nothing, as far as we know
The last line is important. A weather forecast also gives probabilities, but only because we do not know enough about every cloud and wind. The quantum state is different. It is the **complete** description. As far as anyone has been able to test, there is no extra hidden information that we forgot to include.
So two electrons can be in **exactly the same state**, be measured in exactly the same way, and give **different results**. Neither of them was secretly different. This is something completely new.
* The state gives the probability of every possible result.
* It is the full description, not a summary of our ignorance.
? Two electrons are in the same quantum state. Must they give the same result when measured? ¦ No. The state sets only the probabilities, so the results can differ.

## 4.1 | The wavefunction
~ For a particle in space, the state is a wavefunction ψ(x): one number for every position.
On Day 10 we spoke about a wave that goes through both slits. Now we give it its proper name. For a particle that can move in space, the quantum state is written as a **wavefunction**, with the Greek letter ψ (say “psi”):
= ψ(x)
Read this as “psi of x”. It means that for every position x there is a number, ψ. Think of a weather map. For every town, the map gives a temperature. In the same way, the wavefunction gives a number for every place where the particle might be found.
@ wavefunction
What do the numbers mean?
- Where ψ is far from zero, the particle is **likely** to be found.
- Where ψ is zero, the particle is **never** found.
- ψ can be **positive or negative**, just like the height of a water wave.
The last point is what makes cancelling possible. If ψ were itself a probability, it could never be negative, and there would be no dark stripes. ψ is one step before the probability. On Day 14 you will learn the simple rule that turns ψ into a probability.
The wavefunction is not something you can photograph. It is not a cloud of electron material. It is the thing we calculate with, and everything it predicts has been confirmed.
+ A wavefunction is zero everywhere except between x = 0 and x = 1 nm. What do you know about the particle? ¦ It will never be found where ψ is zero ¦ So a measurement of its position will always give a value between 0 and 1 nm
* ψ(x) gives one number for every position.
* It can be positive or negative.
? What does it mean if ψ is zero at some place? ¦ The particle will not be found there.

## 4.1 | Systems with only two results
~ Some systems have only two possible results. Their state is just two numbers.
A wavefunction has a number for every position, and that is endlessly many numbers. Luckily, the most important ideas can be learned with something much simpler: a system with only **two** possible results.
Here are some real examples:
| System | Result 1 | Result 2
| An electron’s spin along one direction | Up | Down
| A photon at a half-silvered mirror | Passes through | Reflects
| An electron at the double slit | Left slit | Right slit
| An atom with two energy levels | Lower | Upper
Do not worry about what “spin” means yet. It has its own days in Week 4. For now, just think of a box with one button. Press it, and you get either A or B.
To describe such a system you need only **two numbers**, one for result A and one for result B. That is the complete quantum state. Nothing else is needed.
It is tempting to compare it with a coin. A coin also has two results. But a coin lying under your hand already **is** heads or tails, and you just do not know which. A quantum system in the general state is not like that, as you will see tomorrow.
Two-result systems are more than a learning tool. In a quantum computer, one of them is called a **qubit**, and it is the basic building block of the whole machine. So when you learn the rules for two results, you learn the rules of quantum computing too.
* The simplest quantum systems have two possible results.
* Their state is just two numbers.
* Such a system is called a qubit when it is used to store information.
? How many numbers do you need to describe the state of a system with two possible results? ¦ Two, one for each result.

## 4.1 | Writing states with kets
~ Physicists write a state as |ψ⟩ and read it as “ket psi”.
We need a short way to write “the system is in state A”. Physicists use a special bracket called a **ket**:
= |A⟩
Read it aloud as “ket A”. The bracket is only packaging. It says, “what is inside is the name of a quantum state”. Inside it you can write any label that helps you:
| Written | Read | Meaning
| |A⟩ | ket A | The state that surely gives result A
| |↑⟩ | ket up | Spin up
| |0⟩ | ket zero | The 0 state of a qubit
| |left⟩ | ket left | The electron is at the left slit
| |ψ⟩ | ket psi | A general state, whatever it may be
The notation was invented by the British physicist Paul Dirac. He split the word “bracket” into two halves, “bra” and “ket”. We only need the ket here.
What does it mean to be in state |A⟩? It means that if you measure, you will **certainly** get A. The probability is 1. In the same way, |B⟩ certainly gives B.
But these are only the two simple cases. The interesting question is what else is possible. Is there something **between** |A⟩ and |B⟩? For a coin the answer is no. For a quantum system the answer is yes, and tomorrow is all about it.
+ Write in symbols: “the qubit is in the state that surely gives 1” ¦ The label for that state is 1 ¦ So we write |1⟩ and say “ket one”
! Thinking |A⟩ is a number that you can add up on a calculator. It is the name of a state, like a label on a box.
* |ψ⟩ is just a neat way to write a quantum state.
* |A⟩ is the state that gives result A for certain.
? A system is in state |B⟩. What do you get when you measure it? ¦ B, every time.

# Superposition
## 4.2 | Combining two states
~ If a system can be in state A or in state B, it can also be in a combination of both.
On Day 8 you added two water waves, and their sum was also a possible wave. Quantum states work in the same way. If |A⟩ is a possible state and |B⟩ is a possible state, then this is also a possible state:
= |ψ⟩ = a |A⟩ + b |B⟩
It is called a **superposition** of A and B. The two numbers a and b say how much of each is in the mixture.
Think of colours on a screen. Red is a colour and green is a colour. Mix them, and you get yellow. Yellow is not “sometimes red and sometimes green”. It is a real colour of its own. A superposition is also a real state of its own, made by combining two others.
Some examples you already know:
- In the double-slit experiment, the electron is in the state a |left⟩ + b |right⟩.
- A photon at a half-silvered mirror goes into a |through⟩ + b |reflected⟩.
There are endlessly many superpositions, because a and b can take many values. There can be a lot of A and a little B, or equal parts of both.
What do you see when you measure? **Never “a bit of both”.** You get either A or B. The numbers a and b decide how often you get each one.
* A superposition is a combination of states: a |A⟩ + b |B⟩.
* It is a state of its own.
* A measurement still gives A or B, never a mixture.
? A system is in a superposition of A and B. Can a measurement give you “half A and half B”? ¦ No. Each measurement gives either A or B.

## 4.2 | Amplitudes
~ The numbers in front of the states are called amplitudes. They can be positive, negative or even complex.
Look again at the superposition:
= |ψ⟩ = a |A⟩ + b |B⟩
The numbers a and b are called **amplitudes**. An amplitude is not a probability, but it is closely related to one. A bigger amplitude (without looking at its sign) means a higher chance of getting that result.
The most important difference is the **sign**. A probability is always between 0 and 1. An amplitude can be **negative**. Compare these two states:
= |ψ₁⟩ = 0.7 |A⟩ + 0.7 |B⟩
= |ψ₂⟩ = 0.7 |A⟩ − 0.7 |B⟩
If you just measure “A or B?”, both states behave the same. You get about half A and half B each time. The minus sign seems to make no difference.
But they are **different states**. As soon as you let the two parts come together and interfere, one gives a bright stripe and the other a dark one. The sign is the phase you met with waves: plus and plus is in phase, and plus and minus is out of phase.
So amplitudes carry more information than probabilities do. They hold the chances **and** the phase.
You may read elsewhere that amplitudes can be **complex numbers**. These are numbers with two parts, and they allow phases between “in step” and “completely out of step”. We do not need them in this course. Positive and negative numbers are enough to understand every idea.
! Treating an amplitude as a probability. An amplitude of 0.7 does not mean a 70% chance. The rule for that comes tomorrow.
* Amplitudes are the numbers a and b.
* Unlike probabilities, they can be negative.
* The sign matters when parts of a state interfere.
? What can an amplitude be that a probability can never be? ¦ Negative (or complex).

## 4.2 | Superposition is not ignorance
~ A superposition is not a hidden A or B that we do not know. Interference proves it.
Someone tosses a coin and covers it with a hand. You say, “It is 50% heads and 50% tails.” But the coin already **is** one of them. The 50% is only about **your knowledge**. When the hand is lifted, you learn what was already there.
Is a superposition the same thing? Maybe the electron **really** goes through one slit, and we just do not know which?
It is a very reasonable guess, and it is wrong. The double slit shows why:
- Suppose half of the electrons really go left and half really go right.
- The left ones would make a heap behind the left slit, and the right ones a heap behind the right slit.
- The total would be **two heaps**. There would be no stripes.
But we do see stripes. So the guess “it is secretly one or the other” gives the wrong prediction. The electron is really in the superposition a |left⟩ + b |right⟩, and both parts are needed to make the pattern.
| | Covered coin | Superposition
| Is there already an answer? | Yes, but hidden | No
| Can the two options interfere? | No | Yes
| What does looking do? | Shows what was there | Produces a result
So do not say, “It is A or B, but we don’t know which.” It is also not quite right to say, “It is A and B at the same time”, although you will hear it often. The safest sentence is: “It is in a state that is neither simply A nor simply B, and a measurement will give one of them.”
! “Superposition just means we don’t know which state it is in.” If that were true, probabilities would simply add, and there would be no interference.
* A hidden coin has an answer. A superposition does not have one yet.
* Interference is the proof.
? Which experiment shows that an electron in a superposition is not secretly at just one slit? ¦ The double-slit experiment. Its stripes would not appear if each electron had used only one slit.

## 4.2 | Schrödinger’s cat
~ A famous story that asks why we never see superpositions of big things.
In 1935 Erwin Schrödinger, one of the founders of quantum mechanics, wanted to show how strange the theory is. He invented a story. No real cat was ever used.
A cat sits in a closed box. In the box there is also one radioactive atom, a detector and a bottle of poison. In one hour the atom has a 50% chance of decaying. If it decays, the detector notices, the bottle breaks, and the cat dies. If it does not decay, the cat lives. (On our homepage, the cat is only awake or asleep. We like cats.)
Now follow the rules. After an hour, the atom is in a superposition of “decayed” and “not decayed”. The cat’s fate depends on the atom. So it seems that the whole box is in a superposition:
= |not decayed, cat alive⟩ + |decayed, cat dead⟩
A cat that is neither simply alive nor simply dead? Schrödinger thought this was absurd, and that was his point. He was asking: **where does the quantum world end and the everyday world begin?**
You already know a large part of the answer. On Day 11 you learned that any record destroys interference. A cat is made of a huge number of atoms. It breathes, it is warm, and it touches the air and the box. All of this leaves records everywhere, in far less than a billionth of a second. So the two cases can never be brought together to interfere. For all practical purposes, the cat is either alive or dead long before you open the lid.
Physicists still discuss what exactly happens in a measurement and how best to describe it in words. But everyone agrees on what you will see when you open the box: one cat, in one condition.
* The cat is a thought experiment about big things and superposition.
* Large objects leave records everywhere, so we never see them interfere.
? Why do we never see interference between “cat alive” and “cat dead”? ¦ A cat constantly interacts with its surroundings. That leaves records everywhere, and any record destroys the interference.

# From amplitudes to probabilities
## 4.3 | The Born rule
~ The probability of a result is the square of its amplitude.
You now know that a state has amplitudes, and that they are not probabilities. In 1926 the German physicist Max Born found the missing link. It is very short:
= P(A) = |a|²,   P(B) = |b|²
In words: **square the amplitude to get the probability.** P(A) means “the probability of result A”. The vertical bars around a mean “the size of a, ignoring its sign”. For positive and negative numbers, you can just square them.
Squaring does two useful things:
- It removes the minus sign. (−0.6)² = 0.36, which is a perfectly good probability. So probabilities are never negative, as they should be.
- It makes big amplitudes count for much more than small ones.
+ A system is in the state |ψ⟩ = 0.6 |A⟩ + 0.8 |B⟩. Find the probabilities ¦ P(A) = 0.6² = 0.36, so 36% ¦ P(B) = 0.8² = 0.64, so 64% ¦ Check: 0.36 + 0.64 = 1
What does it mean in practice? Prepare 1000 systems in this same state and measure each one. About 360 will give A and about 640 will give B. For any single one, you cannot say which it will be.
This rule is where the theory touches the real world. Everything else in quantum mechanics is calculation with amplitudes. The Born rule turns the calculation into something you can check in a laboratory.
! Forgetting to square. An amplitude of 0.6 means a 36% chance, not a 60% chance.
* Probability = amplitude squared.
* The sign of an amplitude does not change its own probability.
? If a = −0.6, what is P(A)? ¦ 0.36. The sign disappears when you square it, though it can still matter for interference.

## 4.3 | Probabilities must add up to 1
~ The squares of all the amplitudes must add up to 1, because some result must occur.
On Day 4 you learned that all probabilities add up to 1, because something has to happen. If the probabilities are the squares of the amplitudes, then:
= |a|² + |b|² = 1
A state that follows this rule is called **normalised**. It is a simple check that you should do every time.
+ Can both amplitudes be 0.5? ¦ 0.5² + 0.5² = 0.25 + 0.25 = 0.5 ¦ This is not 1, so it is not a proper state ¦ It would mean that half the time nothing at all happens
So what are the amplitudes for a fair 50–50 state? Each probability must be ½. So each amplitude must be the number that gives ½ when squared:
= a = b = {1|√2} ≈ 0.707
You will see 1/√2 everywhere in quantum mechanics. It is not mysterious. It just means “fifty-fifty”:
= |ψ⟩ = {1|√2} |A⟩ + {1|√2} |B⟩
If you are given amplitudes that do not add up properly, you can fix them. Square them, add, take the square root, and divide every amplitude by the result.
+ Normalise the amplitudes 3 and 4 ¦ 3² + 4² = 9 + 16 = 25 ¦ √25 = 5 ¦ Divide by 5: the amplitudes are 0.6 and 0.8 ¦ Check: 0.36 + 0.64 = 1
! Checking that the amplitudes add up to 1. It is their **squares** that must add up to 1. For example, 0.6 + 0.8 = 1.4, and that is fine.
* |a|² + |b|² = 1 for every proper state.
* 1/√2 is the amplitude for a 50% chance.
? One result has amplitude 0.8. What is the size of the other amplitude in a two-result system? ¦ 0.6, because 1 − 0.64 = 0.36 and √0.36 = 0.6.

## 4.3 | Probability in space
~ For a wavefunction, |ψ(x)|² tells you how likely the particle is to be found near each position.
The Born rule also works for a wavefunction. There, every position has its own amplitude, ψ(x). Square it, and you get the chances of finding the particle around that place:
= |ψ(x)|²
@ density
Look at the two curves. The upper one is ψ. It goes above and below zero. The lower one is |ψ|². It is never negative. Where ψ is far from zero in **either** direction, |ψ|² is large. Where ψ crosses zero, |ψ|² is zero, and the particle is never found there.
There is one small point to be careful about. What is the chance of finding the particle at **exactly** x = 2.000000… with endless zeros? It is zero, because there are endlessly many exact points. It only makes sense to ask about a **small region**, for example between 2.0 and 2.1 nm. So |ψ(x)|² is a **probability density**, which means probability per unit length. The probability for a region is the **area** under the curve there.
It is like population on a map. A town has “people per square kilometre”. To get a number of people, you must choose an area.
And of course the total area under the whole curve is 1. The particle must be somewhere.
+ The density is about 0.2 per nm in a certain place. What is the chance of finding the particle in a small region 0.1 nm wide there? ¦ Probability ≈ density × width ¦ 0.2 × 0.1 = 0.02, or 2%
* |ψ|² is probability per unit length.
* The area under the curve gives the probability.
? At some place ψ is −0.5, and at another it is +0.5. Where is the particle more likely to be found? ¦ Equally likely in both, because the squares are the same.

## 4.4 | Why amplitudes matter
~ When a result can happen in two ways that cannot be told apart, add the amplitudes first and square afterwards.
Why do we need amplitudes at all? Why not work with probabilities from the start? Because **probabilities can never cancel**. They are never negative, so adding more can only make them bigger. And we know that nature does cancel things: remember the dark stripes.
Here is the rule. Suppose a result can happen in two different ways, and nothing in the world records which way it was. Then:
= P = |a₁ + a₂|²
**Add first, then square.** Let us see what this does:
| a₁ | a₂ | Add | Square: P
| 0.5 | 0.5 | 1 | 1
| 0.5 | −0.5 | 0 | 0
| 0.5 | 0 | 0.5 | 0.25
Look at the last row first. With only one way open, the probability is 0.25. Now open a second way. In the first row, the probability jumps to 1. That is not twice as much, but **four times** as much. In the second row it drops to 0. A second way was opened, and the result **stopped happening**.
And if there **is** a record of which way was used? Then the two ways can be told apart, and the rule changes. Square first, then add:
= P = |a₁|² + |a₂|²
With 0.5 and −0.5 this gives 0.25 + 0.25 = 0.5. No cancelling, and no stripes. That is exactly what happened when we put a detector at the slits.
! Squaring too early. If the ways cannot be told apart, always add the amplitudes before you square.
* No record of the way: add amplitudes, then square.
* A record exists: square each one, then add.
? Two ways that cannot be told apart have amplitudes 0.3 and −0.3. What is the probability of the result? ¦ Zero. The amplitudes add to 0, and 0² = 0.
`);
