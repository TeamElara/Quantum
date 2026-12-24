'use strict';
addLectureDays('beginner', `
# Why quantum mechanics?
Photon energy ¦ Light exchanges energy in photons. A photon of frequency f carries E = hf, so beam brightness and energy per photon describe different things. ¦ Red or blue light has more energy per photon? ¦ Blue has higher frequency.
The photoelectric threshold ¦ For a simple metal surface, maximum emitted electron kinetic energy is hf − Φ, with Φ the work function. Increasing brightness below threshold leaves each photon below the required energy. ¦ Find Kmax for hf = 5 eV and Φ = 2 eV. ¦ 3 eV.
Electron diffraction ¦ Electrons arriving one at a time make local detector marks. A regularly spaced crystal can organize many marks into peaks, evidence that their propagation has wave properties. ¦ Does one mark reveal the pattern? ¦ No. The pattern comes from many detections.
Matter wavelength ¦ De Broglie wavelength is λ = h/p. A larger momentum gives a shorter wavelength, which can make diffraction features harder to resolve at fixed geometry. ¦ Double the momentum. ¦ The wavelength halves.
# Reading waves
Wavelength ¦ Wavelength is a spatial period. Measure the separation between neighboring crests at one time, or from one trough to the next. ¦ Crests occur at 2 cm and 6 cm. Find λ. ¦ 4 cm.
Frequency ¦ Frequency counts cycles per second. The period T is the time for one cycle, and f = 1/T. ¦ A cycle takes 0.25 seconds. Find f. ¦ 4 Hz.
Wave speed ¦ One full spatial cycle passes a location per period, giving v = fλ for a sinusoidal traveling wave. ¦ Find λ at 6 m/s and 2 Hz. ¦ 3 m.
Phase ¦ Phase describes the point reached within a cycle. Shifting a sine wave by half a period flips the sign at each point. ¦ What phase change is a quarter-cycle? ¦ π/2 radians.
# Interference
Adding displacements ¦ Superposition adds wave amplitudes before calculating intensity. Positive and negative contributions can offset one another at the same point. ¦ Add +3 and −5. ¦ The net displacement is −2.
In-phase waves ¦ Two contributions of equal magnitude and phase produce twice the amplitude. A quantity proportional to amplitude squared becomes four times the one-wave value. ¦ If a = 0.2, find (2a)². ¦ 0.16.
Opposite phases ¦ Equal amplitudes with a phase difference of π cancel. Unequal amplitudes leave a residual even when their phases oppose. ¦ Add +0.5 and −0.2. ¦ The residual amplitude is +0.3.
Coherence ¦ A repeatable relative phase gives stable interference fringes. If the phase wanders randomly, the interference term can average away in many trials. ¦ Why does a drifting phase blur fringes? ¦ The bright and dark locations shift between trials.
# Double-slit evidence
Two coherent paths ¦ With indistinguishable alternatives, add the two path amplitudes for one screen location. Only then square the magnitude to obtain its probability density. ¦ Add paths with amplitudes a and −a. ¦ The predicted density at that location is zero.
Localized detection ¦ A detector can register one arrival at a definite location even while the ensemble follows a wave-like distribution. These are statements about different scales of observation. ¦ What does a single detection tell you? ¦ Its observed location, not the whole distribution.
Which-path records ¦ A reliable path detector correlates the alternatives with distinguishable records. Ignoring those records does not restore interference in screen statistics. ¦ When should adding path probabilities replace adding path amplitudes? ¦ When distinguishable records make the interference cross terms vanish.
Fringe spacing ¦ In the usual small-angle far-field setup the spacing is about λL/d, with screen distance L and slit separation d. Increasing d crowds the fringes. ¦ Double L while holding λ and d fixed. ¦ The separation of neighboring fringes doubles.
# Probability fundamentals
Outcomes and events ¦ An event can contain several distinct outcomes. If two outcomes are mutually exclusive, their probabilities can be added. ¦ Find P(left or center) for probabilities 0.3 and 0.4. ¦ 0.7.
Normalization ¦ A complete set of exclusive possibilities carries total probability one. An incomplete table may leave a residual probability for an unlisted event. ¦ Complete 0.2 + 0.5 + p = 1. ¦ p = 0.3.
Expected counts ¦ N repetitions of an event with probability p have an expected count Np. A repeated experiment can give a different count even with a correctly modeled probability. ¦ Find the expected successes in 200 runs at p = 0.35. ¦ 70.
Observed frequency ¦ Divide observed successes by the number of trials to estimate a probability. For a small sample, the observed frequency can differ noticeably from the expected rate. ¦ Compute the rate for 28 successes in 80 trials. ¦ 0.35.
# The Born rule
Squaring an amplitude ¦ The probability of an outcome in an orthonormal basis is the squared magnitude of its coefficient. Negative amplitudes do not imply negative probabilities. ¦ Find the probability of a coefficient −0.6. ¦ 0.36.
Normalize two numbers ¦ Divide the coefficient vector by its norm. The norm is the square root of the sum of squared magnitudes, not the sum of coefficients. ¦ Normalize (1, −1). ¦ (1/√2, −1/√2).
Three alternatives ¦ Coefficients of different magnitudes produce unequal probabilities. Coefficients with opposite signs but equal magnitudes have identical probabilities in the given basis. ¦ Give probabilities for (1/√2, 1/2, −1/2). ¦ (1/2, 1/4, 1/4).
Phase-sensitive combinations ¦ The states with coefficients (a, a) and (a, −a) have the same component probabilities. A measurement that combines components can distinguish them by interference. ¦ Which sum cancels? ¦ a + (−a) = 0.
# Complex amplitudes
Imaginary numbers ¦ The imaginary unit satisfies i² = −1. Multiplying by i rotates a complex number by a quarter-turn rather than changing its magnitude. ¦ Simplify i³. ¦ i²i = −i.
Conjugation ¦ Replace i by −i to take a complex conjugate. Multiplying a complex amplitude by its conjugate gives its squared magnitude. ¦ Find |3 + 4i|². ¦ 3² + 4² = 25.
The unit circle ¦ A complex phase exp(iθ) has unit magnitude, with real coordinate cos θ and imaginary coordinate sin θ. It changes direction without changing length. ¦ Find exp(iπ). ¦ Its real coordinate is −1 and its imaginary coordinate is zero, so it equals −1.
Global versus relative phase ¦ Multiplying every amplitude by a common phase leaves predictions unchanged. Changing the phase of just one coefficient can change interference with another. ¦ Does multiplying an entire state by −1 change it physically? ¦ No. That is a global phase.
# Probability in space
A density has units ¦ A position density describes probability per unit length. Integrating it over length gives a dimensionless probability. ¦ What unit can a density plotted against meters have? ¦ m⁻¹.
The wavefunction ψ ¦ A position wavefunction is an amplitude function. Its squared magnitude gives the position density, while its phase still carries information relevant to other measurements. ¦ Compare the densities for ψ and −ψ. ¦ The densities are identical.
Uniform density ¦ A constant density over length L must equal 1/L to normalize. The probability of any contained interval depends on its length. ¦ Find the chance of observing the leftmost quarter. ¦ The interval is L/4, so the probability is 1/4.
Probability as area ¦ Density values alone do not say how likely entire regions are. A tall narrow feature and a wide short feature can have equal areas. ¦ Compare heights 2 and 1 with widths 0.2 and 0.4. ¦ Both areas equal 0.4.
# Reading wavefunction plots
Nodes ¦ A node is a zero of the amplitude. Squaring preserves that zero while removing the sign on adjacent lobes. ¦ Does a sign change mean negative density on one side? ¦ No. Density is nonnegative.
Probability peaks ¦ High density makes an interval containing the peak relatively likely for comparable widths. It does not make a single exact position certain. ¦ How do you estimate the chance near a peak? ¦ Integrate density over a region around it.
Symmetric densities ¦ A normalized density symmetric about the origin gives equal total probability on the two sides, assuming an ordinary continuous distribution. ¦ Find the probability for x positive. ¦ 1/2.
Amplitude and future behavior ¦ Initial densities can match while phases differ. Once formerly separated parts of the wave overlap, different relative phases can produce different densities. ¦ Which graph retains phase information, ψ or |ψ|²? ¦ ψ retains the information.
# Measurement procedures
Preparation versus readout ¦ State preparation defines the starting state. Measurement specifies the observable and the outcomes that the apparatus distinguishes. ¦ What is missing from “measure this qubit”? ¦ A specification of which basis or observable is measured.
Projective readout ¦ An ideal projective outcome leaves the state in the corresponding eigenspace. Repeating the same ideal readout immediately returns that outcome in the absence of intervening evolution. ¦ An initial Z shot returned 0. Predict an immediate repeat. ¦ 0 with certainty in this ideal model.
Independent trials ¦ To learn the original distribution, reset to the same initial state before each readout. Repeatedly measuring the same collapsed state samples a different preparation. ¦ How should you collect 100 shots? ¦ Prepare and measure the specified state afresh 100 times.
Changing measurements ¦ A state certain for one basis need not be certain for a different basis. The predictions are determined by its projections onto the new outcomes. ¦ Does a certain Z result guarantee a certain X result? ¦ No. The measurement basis has changed.
# Position and momentum
Localized packets ¦ A single plane wave extends indefinitely. Combining wave numbers makes a localized wave packet whose envelope gives a range of likely positions. ¦ Which requires more wave numbers, a narrow packet or a plane wave? ¦ A narrow packet needs multiple wave numbers.
Momentum of a component ¦ In one dimension p = ℏk. Signed k distinguishes phase propagation directions, and its magnitude sets the momentum magnitude. ¦ Compare k and −k. ¦ The momenta point in opposite directions with equal magnitude.
The uncertainty bound ¦ Standard deviations obey Δx Δp ≥ ℏ/2. This lower bound reflects the wave mathematics even with ideal instruments. ¦ Halve Δx for a state that remains at minimum uncertainty. ¦ Δp doubles.
Carrier and envelope ¦ The carrier oscillations set the central wave number, while envelope width controls the spread of wave numbers. Narrowing the envelope need not change the central momentum. ¦ What broadens if the envelope narrows but the carrier stays fixed? ¦ The momentum distribution.
# Potentials and energy
The electronvolt ¦ The electronvolt is an energy unit. One eV is the energy transferred to a charge of elementary magnitude across a one-volt difference. ¦ Compare 2 eV and 500 meV. ¦ 2 eV is four times larger.
Classically allowed regions ¦ For total energy E and potential V, nonrelativistic classical motion requires E − V ≥ 0. A negative difference signals a forbidden region in that model. ¦ Classify E = 3 eV and V = 5 eV. ¦ Classically forbidden.
Energy offsets ¦ Adding the same constant to all potentials shifts all energy eigenvalues by that constant. Differences between levels stay fixed, so transition frequencies do too. ¦ Levels at 2 and 5 eV each shift up by 8 eV. Find the gap. ¦ Still 3 eV.
Sketching turning points ¦ A classical turning point occurs when E = V(x) in a one-dimensional conservative model. There the instantaneous classical kinetic energy is zero. ¦ Where are turning points on a plot of V(x)? ¦ At intersections with the horizontal line E.
# Infinite square well
Hard walls ¦ In an infinite well the wavefunction vanishes at the walls. Inside, standing waves must satisfy both endpoint conditions. ¦ Can a nonzero constant state satisfy both walls? ¦ No. Its boundary values would remain nonzero.
Allowed wavelengths ¦ Exactly n half-wavelengths fit between the walls, with n a positive integer. Thus λₙ = 2L/n for well width L. ¦ Find λ₃ when L = 6 nm. ¦ 4 nm.
Level energies ¦ The allowed momentum magnitudes grow proportionally with n. Because kinetic energy is p²/(2m), the well energies satisfy Eₙ = n²E₁. ¦ Express E₄ in units of E₁. ¦ 16E₁.
Interior nodes ¦ An nth well state has n lobes separated by n − 1 interior nodes. The wavefunction alternates in sign from lobe to lobe. ¦ Count the interior nodes of n = 5. ¦ Four.
# Scaling a square well
Widening the box ¦ At a fixed level n and mass, energy scales with 1/L². A wider box permits a longer wavelength and a smaller momentum magnitude. ¦ Triple the box width. ¦ Each corresponding energy becomes one ninth as large.
Mass dependence ¦ For the same box and n, changing mass does not affect the wavelength condition. Energy does change through the inverse mass in p²/(2m). ¦ Double the mass at fixed n. ¦ The energy halves.
The midpoint ¦ Well states are proportional to sin(nπx/L) from 0 to L. At the midpoint even n gives zero, while odd n has maximal position density. ¦ Is n = 4 dense at the midpoint? ¦ No. That point is a node.
Gaps between levels ¦ A transition concerns the difference between the two level energies. For a photon carrying that energy, its frequency is the gap divided by Planck’s constant. ¦ Find E₃ − E₂ in units of E₁. ¦ 9 − 4 = 5.
# Time dependence
Stationary states ¦ A single energy eigenstate picks up only a common phase as time passes. Its position probability density is stationary even though the complex amplitude changes. ¦ Is its energy usually zero? ¦ No. “Stationary” refers to time-independent measurement statistics for that state.
Relative phase rates ¦ Two energy components evolve at rates E₁/ℏ and E₂/ℏ. Their relative phase rate is set by the energy difference. ¦ What happens to that rate if both energies shift by the same constant? ¦ It stays fixed.
Beating ¦ For a pair of components, each advance of 2π in relative phase restores their initial phase relation. The beat period is h divided by the magnitude of the energy gap. ¦ Double the gap. ¦ The beat period halves.
Observability of phase ¦ A common phase cannot affect a Born probability. Relative phase can reveal itself when the measured outcome combines multiple energy components. ¦ Which measurement can reveal beating, an energy-only count or a suitable position measurement? ¦ A suitable position measurement can show interference between different energy components.
# Finite wells
Bound-state tails ¦ A finite well can support states below the external potential. Their amplitudes generally penetrate the surrounding forbidden regions and decay outside the well. ¦ Is the amplitude forced to zero at a finite wall? ¦ No. It can have a nonzero decaying tail.
Bound versus scattering ¦ A bound state is localized and normalizable over all space. An ideal stationary scattering solution describes incoming and outgoing waves far from the potential step or well. ¦ Which is localized, a well bound state or a plane wave? ¦ The well bound state.
Depth and number of states ¦ Increasing the depth of a fixed-shape attractive well can make additional energy levels fall below the continuum. The count also depends on the particle mass and well width. ¦ Why does the label “finite” matter? ¦ There is a finite escape threshold above which scattering solutions are possible.
Decay length ¦ A larger gap between the barrier potential and particle energy increases the exponential decay constant. Larger decay constant means a shorter penetration length. ¦ Raise E toward the outside potential from below. ¦ The tail extends farther outside.
# Potential steps
Wave number across a step ¦ In a flat allowed region the momentum magnitude is set by E − V. Changing V changes wavelength across an abrupt interface. ¦ Enter a region of higher V while E remains above it. ¦ The momentum becomes smaller and the wavelength grows.
Above-step reflection ¦ A sudden step can reflect some of an incident quantum wave even when both sides are classically allowed. Reflection arises from matching waves across a change of wave number. ¦ What if the step height is zero? ¦ Matching needs no reflected component.
A semi-infinite barrier ¦ A constant step extending forever with V greater than E has a decaying solution on the far side. The evanescent tail has no transmitted traveling flux for the ideal stationary step. ¦ Is there density just inside the step? ¦ Usually yes, even without transmitted flux far away.
Flux conservation ¦ A real time-independent step without absorption conserves probability current. Relative reflected and transmitted currents sum to the incident current. ¦ Find R if T = 0.3. ¦ R = 0.7.
# Tunneling
A finite barrier ¦ A barrier can have an allowed region beyond it. A decaying solution across a finite forbidden region can connect to a traveling solution on the other side. ¦ Which is needed for transmitted traveling flux in this model? ¦ An allowed region beyond the finite barrier.
Varying width ¦ Below a sufficiently opaque rectangular barrier, transmission is approximately proportional to exp(−2κa). Here a is width and κ describes the amplitude decay in the barrier. ¦ Increase a at fixed κ. ¦ The transmitted fraction decreases.
Varying incident energy ¦ Bringing the incident energy closer to the barrier top decreases κ for a fixed below-barrier model. The decaying amplitude is then less suppressed over the same width. ¦ Which tunnels more easily through the same barrier, higher or lower incident energy below the top? ¦ Generally the higher incident energy.
Energy conservation ¦ A time-independent potential preserves total energy for a stationary scattering component. It changes transmission probability without lending energy to the particle. ¦ If V is the same before and after, do the incoming and transmitted kinetic energies differ? ¦ No.
# The harmonic oscillator
Quadratic approximation ¦ Near the bottom of a smooth stable potential, the leading position-dependent term is often quadratic. This produces the harmonic oscillator model for small displacements. ¦ Where is the minimum of V = kx²/2? ¦ x = 0 for positive k.
Energy spacing ¦ In the quantum oscillator Eₙ = ℏω(n + 1/2) for n from zero upward. The gaps are equal unlike those of an infinite square well. ¦ Find E₅ − E₃. ¦ 2ℏω.
Zero-point energy ¦ The ground state still has energy ℏω/2. Making both position and momentum exactly zero would contradict the uncertainty bound. ¦ If ℏω = 0.20 eV, find the ground energy. ¦ 0.10 eV.
Density near turning points ¦ The classical turning points solve E = V(x). The corresponding quantum state can have a nonzero tail where a classical particle with that energy could not go. ¦ Is the wavefunction cut off abruptly at a turning point? ¦ No.
# Atomic spectra
Spectral lines ¦ Isolated atoms have discrete bound energies. Transitions with photon emission or absorption appear near frequencies set by energy gaps. ¦ What does a set of resolved lines suggest about energies? ¦ The transitions have specific gaps.
Emission ¦ During emission, the atom loses energy and a photon can carry the difference. The photon energy is positive even when both bound level energies are negative. ¦ Find the emitted energy for −2 eV to −5 eV. ¦ 3 eV.
Hydrogen levels ¦ In the introductory hydrogen model, Eₙ = −13.6 eV/n². The binding energy decreases towards zero as n grows. ¦ Find E₂. ¦ −3.4 eV.
Ionization ¦ Ionization reaches the unbound continuum, while excitation between bound levels does not. Reaching zero from −3.4 eV in the simple hydrogen model uses 3.4 eV. ¦ What does excess photon energy become after ionization? ¦ It can become kinetic energy of the outgoing particle, with any recoil accounted for.
# Orbitals and probability
An orbital describes amplitudes ¦ An orbital is a spatial quantum state or an orbital approximation. It helps predict measurement distributions and is distinct from a trajectory through particular locations. ¦ What do you square to find position density? ¦ The orbital’s amplitude magnitude.
Phase colors ¦ Opposite colors in a real orbital drawing often mark opposite signs of ψ. Both signs give positive density when squared. ¦ Do these colors indicate two different electron charges? ¦ No.
Nodal planes ¦ A p orbital has an angular nodal plane dividing opposite-sign lobes. Its position density vanishes throughout the plane in the idealized model. ¦ What is the probability density on that plane? ¦ Zero.
Radial probability ¦ Spherical shells get larger as radius increases. To count probability in a thin shell, integrate over angles and include the shell volume. ¦ Why can radial probability peak away from a central density maximum? ¦ Shell volume tends to zero near the origin.
# Spin measurements
Spin projection ¦ Spin-½ measured along a chosen axis gives one of two projections. The outcomes are +ℏ/2 and −ℏ/2, so spin is a useful two-state example. ¦ How many projection results are possible along one axis? ¦ Two.
Stern–Gerlach beams ¦ A nonuniform magnetic field separates suitable atomic beams by their magnetic projections. In a two-outcome case this yields two spots rather than a continuum. ¦ What feature allows different projections to feel different forces? ¦ The magnetic-field gradient.
Prepare Z-up ¦ Selecting the positive result of an ideal Z apparatus prepares the beam in its corresponding eigenstate. A second ideal Z apparatus returns that result again. ¦ Predict the next Z result. ¦ Z-up.
Change the axis ¦ An X measurement on Z-up has two equally likely results for perpendicular axes. A definite result across every axis is not offered by a single spin-½ state. ¦ What is the X-up probability for Z-up? ¦ 1/2.
# Qubits and readout
A two-dimensional model ¦ A qubit uses a pair of basis states. Polarization and spin are physical examples, but the same state-vector rules apply despite different hardware. ¦ How many basis coefficients describe a pure qubit? ¦ Two complex coefficients with normalization and an irrelevant common phase.
The computational basis ¦ The labels |0⟩ and |1⟩ represent orthogonal states chosen for readout. Their coefficients α and β determine probabilities |α|² and |β|². ¦ What happens for α = 0 and β = 1? ¦ Outcome 1 is certain.
An equal superposition ¦ Equal positive amplitudes must each be 1/√2 to normalize a qubit. Measurements in Z then produce each outcome with probability 1/2. ¦ Why is a coefficient of 1/2 for each component wrong? ¦ The squared magnitudes would sum to 1/2 instead of one.
Coherence versus random bits ¦ A coherent qubit and a fair classical mixture can share the same Z report. An X measurement can distinguish the equal positive superposition, which is an X eigenstate, from the mixture. ¦ Does measuring only in Z distinguish these preparations? ¦ No.
# Gates in the circuit lab
The X gate ¦ X exchanges |0⟩ and |1⟩. When acting on a superposition it swaps the two amplitudes and leaves the norm fixed. ¦ Apply X to |1⟩. ¦ It gives |0⟩.
The H gate ¦ H maps |0⟩ to the equal positive superposition and |1⟩ to the equal relative-minus superposition. The phase distinguishes the two outputs despite identical Z probabilities. ¦ Give Z probabilities after H on |1⟩. ¦ 1/2 for each result.
Undoing H ¦ H is its own inverse. Applying it twice coherently restores the input by interference. ¦ Predict H then H on |0⟩. ¦ The final state is |0⟩.
An intervening measurement ¦ A Z readout between two H gates takes one branch and destroys the original coherent recombination. The last H acts on the selected basis state. ¦ What are final Z probabilities after H, measure Z, then H? ¦ 1/2 and 1/2 regardless of the intermediate result.
# Joint probability
Four possible pairs ¦ Two binary readouts have four ordered joint outcomes. A model may assign zero weight to some even when each individual outcome is possible. ¦ List the pairs. ¦ 00, 01, 10, and 11.
Marginals ¦ To ignore the second readout, sum over its alternatives. For example, the first outcome 0 includes both 00 and 01. ¦ P(00) = 0.3 and P(01) = 0.2. Find P(first 0). ¦ 0.5.
Conditional probability ¦ Once one outcome is known, the compatible cases are reweighted to sum to one. A correlated distribution can then change the prediction for the other outcome. ¦ In an equal 00/11 mixture, find P(second 1 given first 1). ¦ One.
Independent outcomes ¦ Independent events have joint probabilities equal to products of the marginals. Two independent Z measurements of equal superpositions produce four equal pair probabilities. ¦ Find P(01) in this case. ¦ 1/4.
# Entanglement
A Bell state ¦ The coherent state (|00⟩ + |11⟩)/√2 yields equal chances of matched Z outcomes. It cannot be expressed as one product of two single-qubit pure states. ¦ Is either qubit individually certain in Z? ¦ No. Each local result is unbiased.
Correlations can have several causes ¦ Tossing one fair coin and assigning the same result to both partners also creates matched outputs. Agreement in one basis alone cannot demonstrate the coherence present in a Bell state. ¦ What additional data would help? ¦ Correlations collected in complementary measurement bases.
Local randomness ¦ In a Bell pair each observer’s individual outcomes remain stochastic for the same local setting. Correlations become visible by comparing the paired records. ¦ Can an observer choose their individual result to send a message? ¦ No.
Record the settings ¦ Entanglement experiments record each preparation and the basis and result at both stations. Combining incompatible settings without labels can erase the evidence in the joint data. ¦ Why does a dataset need the basis for each shot? ¦ Predicted correlations depend on the two measurement settings.
# Quantum effects in devices
Tunneling microscopy ¦ A conducting tip near a surface can exchange electrons by tunneling. The resulting current depends strongly on separation, making small surface height changes observable. ¦ What happens when the tip retracts slightly at fixed conditions? ¦ The tunneling current usually falls sharply.
A semiconductor gap ¦ In a simple band model an energy gap separates occupied valence states from available conduction states. Excitation across the gap produces mobile carriers. ¦ Why does photon energy matter in optical excitation? ¦ A direct band-to-band transition must obtain the energy difference.
Light-emitting diodes ¦ In an LED, recombining carriers can release photons. A larger emission energy corresponds to greater frequency and a shorter wavelength. ¦ Which photon has more energy, one at 450 nm or 650 nm? ¦ The 450 nm photon.
Coherent light ¦ Stimulated emission adds radiation to a field mode matched to the stimulating light. Gain and mode selection help lasers sustain phase-correlated output. ¦ Does spontaneous emission by itself make an ordinary laser? ¦ No. Sustained gain and mode selection are also needed.
# Plan an experiment
Control one variable ¦ Change the physical quantity you are testing while holding other consequential parameters fixed. This makes it possible to associate a trend with the intended change. ¦ Which factors should stay fixed while changing slit separation? ¦ Wavelength and screen distance.
Choose a reference ¦ Compare a new preparation with a baseline under matching readout conditions. A reference may expose background effects shared by both experiments. ¦ Choose a baseline for a qubit experiment adding H. ¦ Run the same measurement with the same preparation and no gate.
Report measurement precision ¦ Give measured quantities units and report an estimate of uncertainty. A mismatch must be judged relative to the precision of the experiment. ¦ Which is more informative, 5 or 5 ± 1 mm? ¦ The second includes units and uncertainty.
Model versus observation ¦ Keep assumptions, predicted statistics, and recorded data separate when presenting results. A model matching one point may still disagree with the full trend. ¦ How would you improve a one-distance diffraction comparison? ¦ Measure multiple distances and compare the trend with the same model.
# Review with four calculations
Compare wavelengths ¦ Use a ratio to eliminate Planck’s constant in a wavelength comparison. Mass appears only indirectly when the momentum has already been provided. ¦ A’s momentum is three times B’s. Find λA/λB. ¦ 1/3.
Interference with complex amplitudes ¦ For two branches at relative phase π/2, the cross term in the squared magnitude vanishes. For real a, the pair a and ia lies along two perpendicular complex axes. ¦ Find |a + ia|². ¦ 2a².
Compare well levels ¦ In the same square well, ratios of energies are ratios of the squared quantum numbers. The common mass and width cancel. ¦ Find E₆/E₃. ¦ 4.
Compare barriers ¦ In the opaque below-barrier regime, greater κa produces lower transmission. Width and energy affect different factors in that product. ¦ Which changes κ directly, widening a constant barrier or raising its height? ¦ Raising its height increases κ. Widening changes a.
# Month-end demonstration
Choose a prediction ¦ A useful demonstration makes a quantitative prediction and identifies what is being held constant. The well model gives precise width ratios at fixed mass and level. ¦ Predict E at widths L and 2L. ¦ The level at the smaller width has four times the energy.
Make a circuit plan ¦ For measurements with X and H, specify the input, order of gates, and readout basis. Run the same circuit many times to compare its histogram with theory. ¦ Plan 100 shots after one H and after two H gates from |0⟩. ¦ Expect roughly 50/50 after one H and all zeros after two.
Interpret noise in the count ¦ A correct probability model predicts fluctuations as well as averages. For 100 independent fair outcomes the typical count fluctuation is about five around the mean of 50. ¦ Is 46 zeros out of 100 surprising for p = 1/2? ¦ No. It is within one standard deviation of the expected count.
Explain your result ¦ Describe the preparation, the transformation of amplitudes, and the measured outcomes. Use the prediction to explain a visible feature of the data. ¦ Explain two H gates versus H, readout, H. ¦ The coherent sequence reverses itself. The intermediate readout removes the coherence needed for that reversal.
`);
