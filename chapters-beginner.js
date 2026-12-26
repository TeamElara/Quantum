'use strict';

addChapterNotes('beginner', `
Build a common vocabulary for the scales, waves, and probabilities used throughout the course.
A nanometre is 10⁻⁹ m. An electronvolt is about 1.60 × 10⁻¹⁹ J. Use powers of ten to compare an atomic radius with everyday distances.
For slow particles, momentum is p = mv and kinetic energy is K = mv²/2. Momentum has direction, whereas kinetic energy is a nonnegative scalar.
A wave repeats in space and time. Wavelength is a spatial period, frequency is cycles per second, amplitude measures size, and phase locates the wave within a cycle.
In vacuum, c = fλ. Violet light has a shorter wavelength and higher frequency than red light.
An atom consists of a tiny nucleus and electrons. Almost all its mass resides in the nucleus, while electron states determine most of its size and chemistry.
Probabilities of exhaustive, exclusive outcomes sum to one. The expected value is a weighted average; the spread describes how far measurements tend to lie from it.
The symbol ψ denotes a quantum state in the wavefunction representation. Δx is a spread, and ℏ = h/(2π). Read an equation by identifying the quantity on each side and its units.
A 500 nm light wave has λ = 5 × 10⁻⁷ m. Dividing 3 × 10⁸ m/s by λ gives f = 6 × 10¹⁴ Hz.
Use matching units before inserting numbers. The number 500 by itself is neither a wavelength in meters nor an energy.
Which has higher frequency in vacuum, red or violet light? ¦ Violet, because c is fixed and its wavelength is shorter.
If a ball’s speed doubles, what happens to its kinetic energy? ¦ It quadruples at fixed mass.
A box contains three red balls and one blue ball. What is P(blue) for a uniform draw? ¦ 1/4.

Connect three historical experiments with the quantum ideas they motivated.
Newtonian mechanics predicts trajectories from forces and initial conditions. Classical waves spread energy across a field. Both descriptions are useful within their domains.
The classical blackbody spectrum predicts too much high-frequency radiation. Planck obtained the observed shape by assigning oscillator energies in steps hf.
In the simple one-photon photoelectric model, Kmax = hf − Φ. The work function Φ sets a threshold frequency f₀ = Φ/h.
Light transfers momentum. For a photon in vacuum, E = pc and p = h/λ. A beam can therefore exert pressure even though photons have no rest mass.
Sharp atomic lines indicate energy gaps. The Bohr model reproduced the hydrogen energy pattern, but modern orbitals replace its assigned circular trajectories.
A 400 nm photon carries approximately 1240/400 = 3.10 eV. For a surface with work function 2.28 eV, Kmax = 0.82 eV.
Turning up the intensity of light below threshold does not increase the energy of each photon. In the one-photon model, changing frequency is what can cross the threshold.
Why did classical equilibrium radiation disagree with experiments at high frequency? ¦ It gave too much energy to high-frequency modes and predicted a divergent total.
What happens to photon momentum when wavelength halves? ¦ It doubles.
What physical quantity sets a spectral line’s frequency? ¦ The energy difference between the levels involved, divided by h.

Explain why traveling quantum amplitudes can create interference even when detections are localized.
Waves superpose point by point. Two equal waves in phase reinforce; equal contributions with opposite phase cancel.
A particle of momentum magnitude p has de Broglie wavelength λ = h/p. Diffraction is easier to resolve when that wavelength is comparable to features of the apparatus.
In a coherent double-slit setup, the amplitudes for the two paths add before squaring. Individual arrivals are local, but their histogram has fringes.
Reliable which-slit records correlate paths with distinguishable detector states. If those states are orthogonal, the interference term disappears when the records are ignored.
Complementarity describes the trade between path knowledge and interference visibility when comparing appropriate experimental arrangements.
An electron with p ≈ 6.6 × 10⁻²⁵ kg·m/s has λ ≈ 1 nm. A 0.16 kg ball at 30 m/s has λ ≈ 1.4 × 10⁻³⁴ m, far too small for a comparable everyday diffraction setup.
Single detector spots do not show an electron splitting into two pieces. The alternatives contribute amplitudes to the probability of each full detection.
What happens when equal amplitudes have opposite phase? ¦ They add to zero at that point.
Does doubling a particle’s momentum increase its de Broglie wavelength? ¦ No, it halves it.
Why may a perfect path record erase the fringes? ¦ The two alternatives leave orthogonal records, so their cross term vanishes in the screen statistics.

Use a state and a measurement basis to compute outcome probabilities.
A state gives amplitudes that determine the outcome statistics for specified measurements. In position space it is represented by ψ(x).
A superposition is a linear combination of states. Its relative phases can produce interference and distinguish it from a mixture.
In an orthonormal basis, an outcome probability is the coefficient’s squared magnitude. A normalized state gives total probability one.
Changing the sign of one coefficient can leave probabilities unchanged in one basis while changing them in another. Interference retains information about relative phase.
In an ideal projective readout, the observed outcome selects its eigenspace. An immediate repeat of the same measurement returns that outcome if nothing evolves in between.
An expectation value is a probability-weighted average over repeated preparations. It can lie between possible single-shot results.
With amplitudes 0.6 and 0.8, the two probabilities are 0.36 and 0.64. For outcome values 10 and 20 the expectation is 3.6 + 12.8 = 16.4.
A coherent combination is distinguishable from an unknown classical outcome once you measure in a basis that combines its branches.
What probability goes with amplitude −0.6? ¦ 0.36.
Do a common phase and a relative phase have the same observable effects? ¦ No. A common phase changes no prediction, while a relative phase can change interference.
Could 16.4 be the expectation of a measurement whose only results are 10 and 20? ¦ Yes. It is an average, even though no individual shot returns 16.4.

Connect localization, momentum spread, and the energy cost of confinement.
Localizing a packet requires multiple wavelengths. For one plane-wave component p = ℏk, so broad wave-number content also means broad momentum content.
For well-behaved position and momentum distributions, the standard deviations obey Δx Δp ≥ ℏ/2.
The bound is about the spread of distributions in a prepared state, independent of ordinary instrument error.
Confinement raises the kinetic energy scale. For an electron in an atom this competes with attraction to the nucleus and helps explain a finite ground-state size.
A harmonic oscillator’s lowest energy is ℏω/2. It cannot have both sharp position and sharp momentum at the bottom of its potential.
For Δx = 0.1 nm, the smallest allowed spread Δp is roughly 5.3 × 10⁻²⁵ kg·m/s. A sharper state in position would require a larger lower bound.
The bound can be negligible on an everyday scale even though it applies to all relevant states.
What happens to the lower bound on Δp if Δx halves? ¦ It doubles.
Does a better position detector eliminate the state’s uncertainty product? ¦ No. Device precision and the quantum spreads are distinct.
Can the oscillator ground state have both x and p exact? ¦ No. That would violate the uncertainty bound.

Explain how confined waves and electron states lead to energy levels and atomic structure.
An infinite well accepts standing waves with an integer number of half-wavelengths. For fixed mass and width, Eₙ = n²E₁.
A transition that emits a photon releases the gap between initial and final energies. Absorption can supply the energy for a transition in the opposite direction.
An orbital is a spatial state whose squared magnitude gives position density. Its lobes are not a picture of a moving particle’s trajectory.
Hydrogenic states are labeled by principal, orbital angular-momentum, and projection quantum numbers. Electron spin supplies another two-state label.
Fermion antisymmetry permits at most one electron in a complete one-electron state. Opposite spin states can share the same spatial orbital.
If E₁ = 0.38 eV in a box, E₂ = 1.52 eV. A transition from n = 2 to n = 1 releases approximately 1.14 eV.
A plotted p orbital’s two colors often show opposite amplitude signs. Neither lobe has negative position probability.
What happens to E₁ when the box width doubles? ¦ It becomes one quarter as large.
What does n = 3 imply for orbital ℓ in hydrogen? ¦ ℓ may be 0, 1, or 2.
Why can two electrons occupy the same spatial orbital? ¦ Their different spin states allow an antisymmetric total state.

Compare experiments on spin, barriers, and pairs of correlated quantum systems.
Spin is intrinsic angular momentum. A spin-½ particle yields one of two projections along any chosen axis, ±ℏ/2.
A spin prepared up along Z is certain in another Z measurement, but an ideal X measurement gives two equally likely results.
For an energy below a finite barrier, the wavefunction can decay inside and still support transmission into an allowed region on the far side.
Alpha decay illustrates tunnelling out of a binding region. The barrier makes decay probabilities sensitive to energies and the forbidden-region width.
An entangled pure state does not factor into one state per subsystem. A Bell state can have definite joint correlations with random individual outcomes.
Bell experiments distinguish quantum joint predictions from a class of local hidden-variable models under the relevant assumptions. Local outcomes cannot be chosen to communicate a message.
Prepare Z-up, measure X, then measure Z. Each X branch has probability 1/2 and gives Z-up with probability 1/2, so the total Z-up probability is 1/2.
Correlation is not a signal. The pattern is visible when observers compare their paired data and settings.
What are X-up and X-down probabilities for Z-up? ¦ 1/2 each.
What usually happens below a fixed-height barrier when its width increases? ¦ Transmission decreases.
Does agreement in one basis alone establish that two systems are entangled? ¦ No. A classical correlated mixture may give the same one-basis statistics.

Connect the course’s concepts to practical devices and learn to identify the physical mechanism behind each one.
Lasers use stimulated emission and suitable gain or mode selection. LEDs make photons when injected carriers recombine, with the band gap setting the rough scale.
Semiconductors have bands separated by a gap. A transistor uses a control signal to change charge transport and switch or amplify a current.
MRI uses nuclear spin in a magnetic field. Radio-frequency excitation and spatially varying fields help turn spin signals into an image.
A scanning tunnelling microscope senses a current that changes quickly with tip–surface separation, letting it map fine surface features.
Quantum computing manipulates coherent states. Quantum sensing uses effects such as phase accumulation to estimate physical quantities.
At 128 MHz, a radio photon has E = hf ≈ 8.5 × 10⁻²⁶ J. This energy scale is much smaller than a visible photon’s.
Interference can enhance or suppress selected outcomes. A quantum computer does not hand you a readable list of every branch.
Which emits shorter-wavelength light, a 3 eV or 2 eV transition? ¦ A 3 eV transition, since λ = hc/E.
What changes most sharply with distance in a scanning tunnelling microscope? ¦ The tunnelling current.
What physical property does MRI manipulate? ¦ Nuclear spin, using a magnetic field and radio-frequency pulses.
`);
