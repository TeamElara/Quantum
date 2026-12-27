'use strict';

// The Beginner tests. One question per line:
//   question ¦ right answer ¦ wrong ¦ wrong ¦ wrong ¦ why ¦ day.lecture to read again
// The page mixes the order of the questions and of the answers for every attempt.

addQuiz('beginner', '1', String.raw`
What is 10⁵ × 10⁻⁸? ¦ 10⁻³ ¦ 10¹³ ¦ 10⁻⁴⁰ ¦ 10³ ¦ To multiply powers of ten, add the powers: 5 + (−8) = −3. ¦ 1.3
About how wide is an atom? ¦ 0.1 nm ¦ 100 nm ¦ 0.1 mm ¦ 1 m ¦ An atom is about 0.1 nm, or 10⁻¹⁰ m, wide. ¦ 1.4
The speed of a ball doubles. What happens to its kinetic energy? ¦ It becomes 4 times larger ¦ It doubles ¦ It stays the same ¦ It becomes 8 times larger ¦ K = ½mv², and the speed is squared: 2 × 2 = 4. ¦ 2.2
A wave has a frequency of 5 Hz and a wavelength of 2 m. How fast does it move? ¦ 10 m/s ¦ 2.5 m/s ¦ 7 m/s ¦ 0.4 m/s ¦ v = fλ = 5 × 2 = 10 m/s. ¦ 3.2
Which light has the highest frequency? ¦ Violet ¦ Red ¦ Green ¦ They are all the same ¦ Violet has the shortest wavelength, and c = fλ never changes. ¦ 3.4
Where is almost all the mass of an atom? ¦ In the nucleus ¦ In the electrons ¦ Spread evenly through the atom ¦ In the space between the parts ¦ The nucleus holds more than 99.9% of the mass. ¦ 4.1
An event has probability 0.3. What is the probability that it does not happen? ¦ 0.7 ¦ 0.3 ¦ 1.3 ¦ 0.09 ¦ All the probabilities add up to 1. ¦ 4.2
What did Planck assume to explain the light from hot objects? ¦ Energy is exchanged only in whole packets ¦ Hot objects give off no ultraviolet at all ¦ Atoms move along fixed tracks ¦ Light has mass ¦ He assumed packets of size E = hf. High-frequency packets are expensive, so few appear. ¦ 5.4
A blackbody is made twice as hot. How much more power does it give off? ¦ 16 times as much ¦ Twice as much ¦ 4 times as much ¦ The same ¦ The power grows with T⁴, and 2⁴ = 16. ¦ 5.3
Red light frees no electrons from a metal. What could free them? ¦ Light of a higher frequency ¦ Much brighter red light ¦ Red light for a longer time ¦ Two red lamps together ¦ Each electron absorbs one photon. Only a higher frequency gives each photon more energy. ¦ 6.1
A 5 eV photon hits a metal with a work function of 3 eV. What is the largest energy an electron can leave with? ¦ 2 eV ¦ 8 eV ¦ 5 eV ¦ 15 eV ¦ K = hf − φ = 5 − 3 = 2 eV. ¦ 6.3
Why does hydrogen give off only certain colours? ¦ Its electron can only drop between fixed levels ¦ Its glass tube filters the light ¦ Its electron moves in circles ¦ It is a very light gas ¦ Each colour is the difference between two allowed levels. ¦ 7.4
`);

addQuiz('beginner', '2', String.raw`
When does a wave spread out most after a gap? ¦ When the gap is about as wide as the wavelength ¦ When the gap is far wider than the wavelength ¦ When the wave is very weak ¦ When the wave is very fast ¦ Diffraction is strong when the gap and the wavelength are about the same size. ¦ 8.1
Two waves have heights +3 and −3 at one point. What do you see there? ¦ Nothing, they cancel ¦ A height of 6 ¦ A height of 3 ¦ A height of 9 ¦ Heights add with their signs: 3 + (−3) = 0. ¦ 8.2
An electron’s momentum doubles. What happens to its wavelength? ¦ It halves ¦ It doubles ¦ It stays the same ¦ It becomes 4 times longer ¦ λ = h/p, so twice the momentum gives half the wavelength. ¦ 9.1
Why do we never see a thrown ball make stripes? ¦ Its wavelength is far too small ¦ It has no wavelength at all ¦ It has no momentum ¦ Quantum rules do not hold for it ¦ Its wavelength is about 10⁻³⁴ m, far smaller than any slit could be. ¦ 9.2
What does one single electron leave on the screen of a double slit? ¦ One dot ¦ A faint set of stripes ¦ Two dots, one for each slit ¦ A smooth glow ¦ Every electron arrives whole, at one place. Stripes appear only after many. ¦ 10.2
Electrons are sent one at a time. Do stripes still build up? ¦ Yes ¦ No, they need company ¦ Only if someone watches ¦ Only with light ¦ So the electrons do not interfere with each other. Each one interferes with itself. ¦ 10.3
You record which slit each electron uses, but nobody reads the record. What happens to the stripes? ¦ They are gone ¦ They stay as they were ¦ They get brighter ¦ They come back later ¦ The record is enough. No person has to look. ¦ 11.2
You move the two slits closer together. What happens to the stripes? ¦ They move further apart ¦ They move closer together ¦ Nothing ¦ They disappear ¦ The distance is λD/d, and d is at the bottom. ¦ 11.4
What does a quantum state tell you? ¦ The probability of every possible result ¦ The exact result of every measurement ¦ The path of the particle ¦ Only the energy ¦ It is the full description, but usually it gives only probabilities. ¦ 12.1
Which experiment shows that a superposition is not just a hidden “one or the other”? ¦ The double slit ¦ Weighing an atom ¦ The photoelectric effect ¦ Heating a metal ¦ If each electron had used one slit, there would be two heaps and no stripes. ¦ 13.3
An amplitude is −0.6. What is the probability of that result? ¦ 0.36 ¦ −0.6 ¦ 0.6 ¦ −0.36 ¦ Square the amplitude: (−0.6)² = 0.36. ¦ 14.1
Which pair of amplitudes is a proper state? ¦ 0.6 and 0.8 ¦ 0.5 and 0.5 ¦ 1 and 1 ¦ 0.3 and 0.7 ¦ The squares must add up to 1: 0.36 + 0.64 = 1. ¦ 14.2
`);

addQuiz('beginner', '3', String.raw`
Two amplitude arrows of the same length point in opposite directions. What is the probability? ¦ Zero ¦ Twice the single value ¦ Four times the single value ¦ The same as for one arrow ¦ Head to tail, they end where they started, so the sum is zero. ¦ 15.1
You measure and find A. You measure the same thing again at once. What do you find? ¦ A ¦ B ¦ A or B, half and half ¦ Nothing ¦ After the first result the state is A. ¦ 15.2
A result is 0 with probability 0.5 and 10 with probability 0.5. What is the expectation value? ¦ 5 ¦ 10 ¦ 0 ¦ 20 ¦ 0 × 0.5 + 10 × 0.5 = 5, even though 5 is never measured. ¦ 15.4
Which wave has one exact wavelength? ¦ A long, even wave that goes on and on ¦ A short splash ¦ A single bump ¦ Any wave at all ¦ A short pulse is a mixture of many wavelengths. ¦ 16.1
The position spread of a state becomes ten times smaller. What happens to the smallest possible momentum spread? ¦ It becomes ten times larger ¦ It becomes ten times smaller ¦ It does not change ¦ It becomes zero ¦ Δx Δp cannot go below ℏ/2. ¦ 16.3
Would perfect instruments remove quantum uncertainty? ¦ No, it belongs to the state itself ¦ Yes, completely ¦ Only for electrons ¦ Only at low temperature ¦ No state has both an exact position and an exact momentum. ¦ 17.2
Why does the electron in hydrogen not fall into the nucleus? ¦ Squeezing it would cost too much energy of motion ¦ It has no electric charge ¦ The nucleus pushes it away ¦ It moves too fast on its track ¦ A tiny Δx needs a huge Δp, and so a huge kinetic energy. ¦ 18.1
What is zero-point energy? ¦ The lowest energy of a confined particle, which is above zero ¦ Energy that can be used for free ¦ The energy of empty batteries ¦ Energy at zero speed ¦ A confined particle can never be completely still. ¦ 18.3
The lowest level of a box is 2 eV. What is the second level? ¦ 8 eV ¦ 4 eV ¦ 2 eV ¦ 16 eV ¦ The energy grows with n², so E₂ = 4 × 2 = 8 eV. ¦ 19.3
An atom has a gap of 2 eV. Which single photon can it absorb? ¦ One of 2 eV ¦ One of 1.5 eV ¦ One of 1 eV ¦ Any photon above 0 eV ¦ The photon’s energy must match the gap. ¦ 20.1
What is an orbital? ¦ A wavefunction that shows where the electron is likely to be ¦ A track the electron runs along ¦ The surface of the nucleus ¦ A ring of light ¦ |ψ|² gives the chances. Nothing circles around. ¦ 20.4
How many electrons fit in the n = 2 shell? ¦ 8 ¦ 2 ¦ 4 ¦ 18 ¦ At most 2n² = 2 × 4 = 8. ¦ 21.3
`);

addQuiz('beginner', '4', String.raw`
How many results can a spin measurement on an electron give? ¦ Two ¦ One ¦ Three ¦ Any number ¦ Along any direction you get up or down, and nothing else. ¦ 22.2
Atoms are surely “up”. You measure them left–right, keep “right”, and measure up–down again. What do you find? ¦ Half up, half down ¦ All up ¦ All down ¦ None are left ¦ The middle measurement erased the earlier result. ¦ 22.4
What happens to the energy of a particle that tunnels through a steady barrier? ¦ It stays the same ¦ It is lost ¦ It is borrowed and paid back ¦ It doubles ¦ Only the chance of getting through is small. ¦ 23.4
Which change makes tunnelling less likely? ¦ A thicker barrier ¦ A lighter particle ¦ A thinner barrier ¦ A lower barrier ¦ The wave shrinks by the same factor in every step, so thickness matters a lot. ¦ 23.3
What does tunnelling do in the Sun? ¦ It lets protons fuse at the Sun’s temperature ¦ It cools the surface ¦ It holds the Sun together ¦ It makes sunspots ¦ In classical physics the protons would hardly ever get close enough. ¦ 24.2
What is definite in an entangled pair of opposite spins? ¦ That the two results are opposite ¦ That the first spin is up ¦ That the second spin is up ¦ Nothing at all ¦ The pair has a rule, but neither particle has its own value yet. ¦ 24.3
What did experiments on Bell’s limit rule out? ¦ That each particle carries its own pre-set answers ¦ That light has a speed limit ¦ That electrons have mass ¦ That measurement is possible ¦ The limit is broken, just as quantum mechanics predicts. ¦ 25.3
Can entanglement alone send a message? ¦ No ¦ Yes, faster than light ¦ Yes, but only slowly ¦ Only between two electrons ¦ Each side sees only random results until the lists are compared. ¦ 25.4
What comes out when a photon meets an excited atom and causes stimulated emission? ¦ Two identical photons ¦ One photon of lower energy ¦ No photon ¦ An electron ¦ The new photon is a copy of the first. This is how a laser works. ¦ 26.1
What sets the colour of an LED? ¦ The size of its energy gap ¦ The colour of its plastic ¦ The voltage of the mains ¦ Its temperature ¦ A bigger gap gives bluer light. ¦ 26.3
What does a scanning tunnelling microscope measure? ¦ A tiny current of tunnelling electrons ¦ Reflected light ¦ Sound from the atoms ¦ The weight of the surface ¦ The current changes about ten times for every 0.1 nm. ¦ 28.1
Where does the power of a quantum computer come from? ¦ Interference that makes right answers likely ¦ Trying every answer and reading them all ¦ Very fast ordinary bits ¦ Higher voltage ¦ A measurement gives only one result, so wrong answers must cancel first. ¦ 28.3
`);

addQuiz('beginner', 'final', String.raw`
Write 0.00045 in scientific notation. ¦ 4.5 × 10⁻⁴ ¦ 4.5 × 10⁴ ¦ 45 × 10⁻⁴ ¦ 4.5 × 10⁻³ ¦ The decimal point moves 4 places to the right. ¦ 1.2
A particle’s momentum doubles. What happens to its kinetic energy? ¦ It becomes 4 times larger ¦ It doubles ¦ It halves ¦ It does not change ¦ K = p²/2m, and p is squared. ¦ 2.4
Two waves are shifted by half a wavelength. What does a crest of one meet? ¦ A trough of the other ¦ A crest of the other ¦ The middle line ¦ Nothing in particular ¦ Half a wavelength means completely out of phase. ¦ 3.3
A game pays 20 points with probability 0.1 and nothing otherwise. What is the average per game? ¦ 2 ¦ 20 ¦ 10 ¦ 0.1 ¦ 20 × 0.1 + 0 × 0.9 = 2. ¦ 4.3
Which star is hotter, a red one or a blue one? ¦ The blue one ¦ The red one ¦ They are equally hot ¦ Colour says nothing about it ¦ Hotter objects peak at shorter wavelengths. ¦ 5.3
What is the energy of a photon of 310 nm? ¦ 4 eV ¦ 0.25 eV ¦ 310 eV ¦ 1.5 eV ¦ E = 1240 ÷ 310 = 4 eV. ¦ 6.4
Light of 4 eV falls on zinc, with a work function of 4.3 eV. What happens? ¦ No electrons come out ¦ Electrons leave with 0.3 eV ¦ Electrons leave with 8.3 eV ¦ Electrons leave after a while ¦ One photon has less energy than the price of escape. ¦ 6.3
What did Compton find when X-rays bounced off electrons? ¦ Their wavelength became longer ¦ Their wavelength became shorter ¦ Nothing changed ¦ They stopped ¦ The photon gave energy to the electron. ¦ 7.2
Hydrogen’s levels are −13.6 eV (n = 1) and −3.4 eV (n = 2). Which photon lifts the electron from 1 to 2? ¦ 10.2 eV ¦ 13.6 eV ¦ 3.4 eV ¦ 17 eV ¦ −3.4 − (−13.6) = 10.2 eV. ¦ 20.1
Which of these has the longest de Broglie wavelength at the same speed? ¦ An electron ¦ A proton ¦ A helium atom ¦ A dust grain ¦ λ = h/mv, so the lightest one wins. ¦ 9.1
What does the wave in the double-slit experiment describe? ¦ The probability of finding the electron ¦ The electron spread out like paint ¦ Sound in the machine ¦ The path of the electron ¦ Where the wave is strong, electrons are likely to land. ¦ 10.4
Two paths differ by one and a half wavelengths. What do you see there? ¦ A dark stripe ¦ A bright stripe ¦ Half the light ¦ A red spot ¦ A half wavelength extra means out of phase, so they cancel. ¦ 8.3
Two electrons are in the same state and are measured in the same way. Must the results agree? ¦ No ¦ Yes, always ¦ Only at the same time ¦ Only for spin ¦ The state sets only the probabilities. ¦ 12.1
A state is 0.8 |A⟩ − 0.6 |B⟩. What is the probability of B? ¦ 0.36 ¦ −0.6 ¦ 0.6 ¦ 0.64 ¦ (−0.6)² = 0.36. ¦ 14.1
Two ways to a result have amplitudes 0.5 and −0.5, and a record of the way exists. What is the probability? ¦ 0.5 ¦ 0 ¦ 1 ¦ 0.25 ¦ With a record, square each one first and then add: 0.25 + 0.25. ¦ 14.4
What does Δx Δp ≥ ℏ/2 say? ¦ Position and momentum cannot both be sharp ¦ Nothing can ever be measured ¦ Instruments are always poor ¦ Position is always unknown ¦ Each can be sharp, but only at the cost of the other. ¦ 16.3
Why does helium stay liquid near absolute zero at normal pressure? ¦ Its light, weakly attracted atoms keep moving ¦ It is always warm inside ¦ It is made of metal ¦ It has no atoms ¦ Its zero-point motion is large and its attraction is weak. ¦ 18.4
A box is made twice as long. What happens to its energy levels? ¦ They become 4 times lower ¦ They become twice as high ¦ They stay the same ¦ They become 4 times higher ¦ The energy depends on 1/L². ¦ 19.4
Is an orbital with n = 2 and ℓ = 2 allowed? ¦ No ¦ Yes ¦ Only in helium ¦ Only with spin up ¦ The largest ℓ is n − 1 = 1. ¦ 21.2
Why do elements in the same column of the periodic table behave alike? ¦ They have similar outer electrons ¦ They have the same mass ¦ They have the same number of protons ¦ They were found in the same year ¦ Chemistry depends mostly on the outermost electrons. ¦ 21.4
1000 atoms are “up”. They pass a left–right box, and only “left” is kept. How many of the original 1000 are then found “down”? ¦ 250 ¦ 500 ¦ 0 ¦ 1000 ¦ Half pass, and half of those are “down”: 500, then 250. ¦ 22.4
Each extra 0.1 nm makes tunnelling 10 times less likely. How much less likely is it with 0.2 nm more? ¦ 100 times ¦ 20 times ¦ 2 times ¦ 10 times ¦ Two steps of ten: 10 × 10. ¦ 23.3
Alice and Bob share pairs with opposite spins. Alice finds “up”. What does Bob find along the same direction? ¦ Down, for certain ¦ Up, for certain ¦ Up or down, half and half ¦ Nothing ¦ The two results are always opposite, at any distance. ¦ 25.1
Why does an insulator not conduct electricity? ¦ The gap to its empty band is too large ¦ It has no electrons ¦ Its atoms are too heavy ¦ Its bands are all empty ¦ Its lower band is full, so electrons have nowhere near to go. ¦ 26.4
Why can MRI photons not break molecules apart? ¦ Each one has far too little energy ¦ There are too few of them ¦ They move too slowly ¦ They are absorbed by the magnet ¦ They have millions of times less energy than a chemical bond, and weak photons do not add up. ¦ 27.4
`);
