'use strict';

// For each chapter: goal, worked example, common mistake and three questions.
// The lectures themselves are in the notes-beginner files.
addChapterNotes('beginner', `
Learn the everyday physics and maths that the rest of this course uses. If you know nothing about quantum mechanics, start here.
Green light has a wavelength of 500 nm. What is its frequency? f = c/λ = 3.00 × 10⁸ ÷ (500 × 10⁻⁹) = 6.0 × 10¹⁴ Hz. That is 600 million million cycles every second.
Mixing units. Change nm to m, and eV to J, before using a formula in standard units.
Which has the higher frequency, red light or violet light? ¦ Violet, because its wavelength is shorter.
If the speed of a ball doubles, what happens to its kinetic energy? ¦ It becomes four times larger.
A box holds 3 red balls and 1 blue ball. What is the probability of picking blue? ¦ ¼, or 0.25.

See the experiments that classical physics could not explain, and the new idea each one forced.
Light of wavelength 400 nm falls on sodium, whose work function is about 2.28 eV. Do electrons come out? The photon energy is 1240/400 = 3.10 eV. This is more than 2.28 eV, so electrons do come out, with a maximum energy of 3.10 − 2.28 = 0.82 eV. The longest wavelength that works is 1240/2.28 ≈ 544 nm.
“Very bright red light will eventually release electrons, because the energy builds up.” In the ordinary photoelectric effect each electron absorbs one photon, so energy from many weak photons does not add up.
What does doubling the brightness do to the maximum electron energy? ¦ Nothing. It doubles the number of electrons.
Which has more energy, a red photon or a blue one? ¦ Blue, because its frequency is higher.
What energy photon is emitted when hydrogen drops from n = 3 to n = 2? ¦ 13.6 × (1/4 − 1/9) = 1.89 eV, which is red light at 656 nm.

Understand why neither “wave” nor “particle” fully describes light or matter.
Compare the wavelength of an electron with that of a thrown ball. An electron accelerated through 100 volts has a wavelength of about 0.12 nm, similar to the spacing of atoms in a crystal, so crystals diffract it. A 0.16 kg ball at 40 m/s has λ = 6.63 × 10⁻³⁴ ÷ (0.16 × 40) ≈ 1.0 × 10⁻³⁴ m. This is far smaller than an atomic nucleus, so no experiment could show its interference.
“The electron splits in half and goes through both slits.” No one ever detects half an electron. The probability wave goes through both slits, and each detection finds one whole electron.
What happens to the de Broglie wavelength if the speed doubles? ¦ It halves.
Why do we need many electrons to see the stripes? ¦ Each electron makes only one spot. The pattern appears in the statistics.
Does the interference return if you switch on the detector but ignore its reading? ¦ No. The record exists whether or not anyone reads it.

Learn the central rules: states, superposition, and how measurement outcomes get their probabilities.
A system is in the state 0.6 |A⟩ + 0.8 |B⟩. Result A has the value 10 and result B has the value 20. The probabilities are 0.6² = 0.36 and 0.8² = 0.64, which add up to 1. The expectation value is 0.36 × 10 + 0.64 × 20 = 16.4.
“Superposition just means we don’t know which state it is in.” If that were true, probabilities would simply add and there would be no interference.
If a = −0.6, what is P(A)? ¦ 0.36. The sign does not change this probability, though it can affect interference.
You measure and find A. What will you find if you measure the same thing again at once? ¦ A again.
Can both amplitudes be 0.5 in a two-state system? ¦ No. The probabilities would add up to only 0.5.

Understand what Heisenberg’s principle says, and what it does not say.
An electron is confined to a region with Δx = 0.1 nm, about the size of an atom. What is the smallest spread in its speed? Δp ≥ 1.055 × 10⁻³⁴ ÷ (2 × 10⁻¹⁰) = 5.3 × 10⁻²⁵ kg m/s. Dividing by the electron mass, 9.11 × 10⁻³¹ kg, gives Δv ≥ 5.8 × 10⁵ m/s, or about 580 km/s.
“Uncertainty is important for everyday objects too.” The relation applies to them, but ℏ is so small that the limit is far below anything measurable for a ball or a car.
If Δx is made ten times smaller, what happens to the minimum Δp? ¦ It becomes ten times larger.
Would perfect instruments remove the uncertainty? ¦ No. It is a property of quantum states.
Can an electron in an atom have exactly zero kinetic energy? ¦ No. Confinement requires a spread in momentum.

See where energy levels come from, and how they explain atoms and the periodic table.
An electron is trapped in a box 1 nm long. Find its lowest energy, and the photon needed to raise it to the next level. E₁ = h²/(8mL²) ≈ 0.376 eV. The next level is E₂ = 4E₁ ≈ 1.504 eV. The gap is about 1.13 eV, which matches a photon of wavelength 1240/1.13 ≈ 1100 nm, in the infrared.
“Electrons orbit the nucleus like planets.” An electron in an energy level has no moving path. Its probability pattern stays the same over time.
What happens to the energy levels if the box is made twice as long? ¦ They become four times lower.
How many electrons can the n = 3 shell hold? ¦ 2 × 3² = 18.
Is n = 2, ℓ = 2 allowed? ¦ No. The largest ℓ is n − 1 = 1.

Meet three effects with no everyday counterpart.
Atoms are prepared with spin “up” along the vertical axis. They pass through a horizontal measurement, and only those giving “right” are kept. These are then measured vertically. What fraction of the original atoms ends as “down”? Half pass the horizontal step. Half of those then give “down”. The answer is ½ × ½ = ¼. Without the middle step, the answer would have been zero.
“Measuring one entangled particle sends a signal to the other.” The results are correlated, but nothing the first person does changes the statistics that the second person sees.
How many results can a spin measurement on an electron give? ¦ Two, along any axis.
Why don’t we see people tunnel through walls? ¦ The probability falls so steeply with mass and thickness that it is zero for all practical purposes.
What did experiments on Bell’s limit rule out? ¦ Explanations in which each particle carries its own local, pre-set answers.

Connect the ideas so far to devices you already use.
Estimate the energy of the photons used in a 3 tesla MRI scanner, at 128 MHz. E = hf = 6.63 × 10⁻³⁴ × 1.28 × 10⁸ = 8.5 × 10⁻²⁶ J, or about 5.3 × 10⁻⁷ eV. Breaking a chemical bond takes a few eV, so these photons are millions of times too weak to do so.
“A quantum computer tries every answer at once and picks the best.” Measuring gives only one result. A useful algorithm must arrange interference so that good answers become likely.
What sets the colour of an LED? ¦ The size of the energy gap in its semiconductor.
Which quantum effect does a scanning tunnelling microscope use? ¦ Tunnelling of electrons between the tip and the surface.
What is a qubit? ¦ A two-state quantum system used to store information.
`, false);
