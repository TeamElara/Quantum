'use strict';

addChapterNotes('intermediate', `
Check your preparation in algebra, calculus, and introductory quantum ideas before moving to operators.
Be ready to work with wave speed, momentum, energy units, and probability. Try the questions below before opening their answers.
Planck’s rule E = hf and the matter-wave rule λ = h/p connect experimental thresholds and fringes to energy and momentum.
The Born rule squares amplitudes. Indistinguishable paths can interfere before measurement; distinguishable alternatives contribute probabilities.
Position and momentum spreads obey ΔxΔp ≥ ℏ/2. The infinite-well energy scale is proportional to L⁻² at fixed mass.
Hydrogen’s bound energies depend on n in the elementary Coulomb model. Orbital quantum numbers determine angular structure and the available projection states.
A spin measurement depends on its axis. Finite barriers can transmit, and a Bell pair can have strong joint correlations with random local outcomes.
Review complex conjugation, derivatives, definite integrals, and elementary differential equations. The equations y″ = −k²y and y″ = κ²y recur in wave matching.
A 620 nm photon has energy about 2.0 eV using hc ≈ 1240 eV·nm. A slow electron’s wavelength halves when its speed doubles at fixed mass.
Square the coherent sum only after adding amplitudes. The order changes the prediction.
Two indistinguishable amplitudes are 0.6 and −0.2. Find the probability. ¦ |0.6 − 0.2|² = 0.16.
Find ∫₀¹ x² dx. ¦ [x³/3]₀¹ = 1/3.
How does the ground energy change when an infinite well is half as wide? ¦ It becomes four times as large.

Represent normalized states with complex vectors and connect observables to eigenvalues.
A phase factor exp(iθ) has unit magnitude. A single overall phase does not change a physical ray, while relative phases can change interference.
A bra is the conjugate transpose of its ket. Their inner product is the overlap and ⟨ψ|ψ⟩ gives the norm squared.
An orthonormal basis resolves the identity as Σ|n⟩⟨n|. The overlap with each basis vector is the coefficient in the expansion.
Hermitian matrices have real eigenvalues and suitable orthogonal eigenvectors. Unitary matrices preserve inner products and describe reversible transformations.
Solve det(A − aI) = 0 for eigenvalues, then solve the linear equations for each eigenspace. Normalize a chosen set of independent eigenvectors.
For X = [[0,1],[1,0]], the characteristic polynomial is a² − 1. The normalized (1,1) and (1,−1) vectors have eigenvalues +1 and −1.
The bra of (1,i)/√2 is (1,−i)/√2. Using an ordinary transpose incorrectly gives a zero norm.
What happens to the norm under a unitary change of basis? ¦ It stays the same.
How are ⟨u|v⟩ and ⟨v|u⟩ related? ¦ They are complex conjugates.
Is diag(1,i) Hermitian? ¦ No, its second entry is not real.

Use the postulates to connect preparations, measurement outcomes, and time evolution.
An ideal observable is Hermitian. Its spectral projectors supply outcome probabilities and conditioned states; composite systems use tensor products.
A closed system obeys iℏ ∂ₜψ = Hψ. For one particle in a scalar potential, H contains the kinetic differential operator and the potential.
An energy eigenstate acquires exp(−iEt/ℏ). A superposition of energies can develop changing relative phases and time-dependent densities.
At ordinary finite potential jumps, ψ and its first derivative are continuous for fixed mass. Hard walls and singular potentials impose different conditions.
For a real one-dimensional potential, the continuity equation is ∂ₜρ + ∂ₓj = 0. Integrating it connects changes of regional probability to boundary current.
Ehrenfest’s theorem for an operator without explicit time dependence gives d⟨A⟩/dt = (i/ℏ)⟨[H,A]⟩. For position this yields d⟨x⟩/dt = ⟨p⟩/m.
If a two-energy superposition has gap ΔE, their relative phase changes by −ΔEt/ℏ. A phase difference of π is reached after πℏ/|ΔE|.
The Schrödinger equation advances a state between measurements. It does not specify an individual random outcome from a probability distribution.
What makes norm-preserving closed evolution possible? ¦ Hermiticity of H, which makes the evolution unitary.
Is the position density of one stationary energy eigenstate time-dependent? ¦ No, its time factor is a common phase.
If more current enters an interval than leaves, what happens to its probability? ¦ It increases.

Solve basic one-dimensional potentials and verify flux, matching, and normalization.
A narrow free wave packet travels near the group velocity p₀/m. Curvature in the energy–momentum dispersion produces spreading.
The infinite well has sine eigenfunctions with nodes at both walls. Their energies increase quadratically with n.
A finite well supports bound energies below the continuum. Match oscillating interior solutions to exponentially decaying exterior tails.
For a potential step, changing wavenumber can produce reflection even when both regions are classically allowed.
Match both interfaces of a finite barrier to predict its transmitted flux. For opaque below-barrier cases the exponential decay controls its sensitivity to width.
An attractive one-dimensional delta well V = −gδ(x), g positive, gives a continuous wavefunction with a derivative jump and one bound state.
At a step with k₂ = k₁/2 and equal mass, matching gives r = 1/3 and t = 4/3. Current ratios are R = 1/9 and T = 8/9.
The transmission probability is a current ratio. It is not simply |t|² when the incoming and outgoing wave numbers differ.
Does increasing well width raise the hard-wall energies? ¦ No. At fixed n they fall as 1/L².
Why can an evanescent tail lack transmitted flux? ¦ A pure decaying solution supplies no travelling current in a semi-infinite region.
What quantity stays continuous at a delta potential? ¦ The wavefunction, while its first derivative jumps.

Work with three representations of the harmonic oscillator and identify its experimental relevance.
Quadratic approximations near smooth potential minima model oscillators in molecules, electromagnetic modes, and other systems.
The levels are Eₙ = ℏω(n + 1/2). Adjacent transitions have the same gap in the ideal oscillator.
The ladder operators a and a† decrease or increase n with coefficients √n and √(n+1). With N = a†a, H = ℏω(N + 1/2).
The coordinate functions have a Gaussian factor times Hermite polynomials. Their parity alternates and n counts interior nodes.
A coherent state is an eigenstate of a. It has a Poisson excitation distribution and an oscillator center following classical phase-space motion.
With oscillator length ℓ = √(ℏ/(mω)), x = ℓ(a + a†)/√2. Acting on |0⟩ yields ℓ|1⟩/√2 and hence ⟨1|x|0⟩ = ℓ/√2.
Zero-point energy is part of the spectrum. It is not removed by pretending the oscillator can sit at x = p = 0.
What is a|3⟩? ¦ √3|2⟩.
How many interior nodes has the n = 2 state? ¦ Two.
Is a generic nonzero coherent state an eigenstate of H? ¦ No. It has weights across several number states.

Determine which observables are compatible, uncertain, or conserved.
The commutator [A,B] = AB − BA measures order dependence. Operators acting on different tensor factors commute.
Commuting finite-dimensional Hermitian operators can share an eigenbasis, chosen carefully within degenerate subspaces.
The Robertson bound is ΔAΔB ≥ |⟨[A,B]⟩|/2 in the appropriate domain. A zero expectation value does not make a noncommuting pair compatible.
If A has no explicit time dependence and commutes with H, it is conserved under the closed evolution.
Energy–time uncertainty statements involve a time scale, such as how long expectation values take to change. They do not treat time as a position-like operator in this setting.
For X and P in position space, differentiating xψ gives ψ + xψ′. The extra ψ term leaves [X,P]ψ = iℏψ.
A short observation or a broad line does not allow energy conservation to be violated.
Compute [A,I]. ¦ Zero.
If [H,A] = 0 and A is time independent, what happens to ⟨A⟩? ¦ It stays constant under the closed dynamics.
Does a zero Robertson lower bound prove A and B commute? ¦ No. Only the commutator’s expectation in that state is zero.

Connect quantized rotation observables with spin readouts and composite angular momentum.
Angular momentum components satisfy [Jₓ,Jᵧ] = iℏJ_z and cyclic equivalents. J² commutes with each component.
Spherical harmonics are simultaneous eigenfunctions of orbital L² and L_z, indexed by integer ℓ and m.
For spin-½, Sᵢ = ℏσᵢ/2 in terms of the Pauli matrices. Each axis gives the eigenvalues ±ℏ/2.
A pure qubit’s Bloch vector has unit length. Its projection along a measurement axis gives the expectation value of the corresponding Pauli observable.
A field along Z gives spin precession about Z. The precession appears as a relative phase between the two projection components.
Combining j₁ and j₂ yields total j from |j₁ − j₂| to j₁ + j₂ in integer steps.
Two spin-½ systems give one singlet with j = 0 and a triplet with j = 1. Their dimensions 1 + 3 equal the product dimension 4.
You can know total J² and J_z together. The three Cartesian components do not generally have sharp simultaneous values.
How many m values does ℓ = 2 have? ¦ Five, from −2 to +2.
What Bloch direction represents |0⟩? ¦ Positive Z in the usual basis.
What total j values result from adding 1 and 1/2? ¦ 1/2 and 3/2.

Separate the Coulomb problem and distinguish spatial density, the spectrum, and selection rules.
Separate center-of-mass motion first and use the electron–nucleus reduced mass for the relative coordinate.
In a central potential write ψ = R(r)Yℓₘ. For u = rR, the radial equation contains an effective centrifugal term ℏ²ℓ(ℓ+1)/(2μr²).
The ideal bound energies scale as −1/n². The radial functions have n − ℓ − 1 radial nodes.
The radial probability integrates position density over a spherical shell. It includes the r² volume factor, so its peak need not match the peak of position density.
The pure Coulomb spectrum is independent of ℓ and m at fixed n before corrections such as spin–orbit and fields.
A leading electric-dipole transition changes orbital ℓ by one and uses Δm = 0 or ±1 for the relevant polarization.
For n = 3, the possible ℓ values are 0, 1, and 2. Their projection multiplicities 1 + 3 + 5 give nine orbital states before spin.
An energetically possible line need not be strong. A transition also depends on the coupling operator and its matrix element.
How many radial nodes has 3p? ¦ One, since n = 3 and ℓ = 1.
What is μ in the limit of an infinitely heavy nucleus? ¦ The electron mass.
Is a direct s-to-s electric-dipole transition allowed in the ideal central model? ¦ No, its Δℓ is zero.

Construct exchange-symmetric states and connect the symmetry to familiar many-particle behavior.
Swapping identical bosons preserves the state, while swapping identical fermions changes its sign. The constraint applies to the full state.
For orthogonal a and b, add or subtract |a⟩|b⟩ and |b⟩|a⟩ and divide by √2 for normalized states.
Exchange terms arise because alternatives cannot be labeled by distinct particle identities. Their sign changes the predictions for joint statistics.
In helium, the two-electron state includes spatial and spin symmetry. Electron–electron interaction prevents an exact independent hydrogenic description.
A Fermi gas fills distinct modes, up to a Fermi energy at zero temperature in the ideal model.
In an ideal boson gas under appropriate conditions, a macroscopic occupation can develop in the lowest mode. This is Bose–Einstein condensation.
Two electrons can share an orbital with a spin singlet. The spatial part is then symmetric and the spin part antisymmetric, giving an acceptable total state.
Pauli exclusion concerns the complete one-particle state. It does not ban electrons from sharing a spatial orbital.
What sign does a fermionic state acquire under exchange? ¦ −1.
What happens to the antisymmetric combination when a = b? ¦ It vanishes.
Can identical bosons occupy the same mode? ¦ Yes. Multiple occupation is allowed.

Describe entanglement with tensor products, compare Bell predictions, and model basic qubit operations.
The dimension of a composite state space is the product of subsystem dimensions. Operators act on a specified factor or couple several factors.
A bipartite pure state is a product if it can be written as one tensor product. A rank-two matrix of two-qubit coefficients cannot factor.
Bell states are four orthonormal maximally entangled two-qubit states. Their measurement correlations depend on the chosen axes.
A partial trace over the other subsystem gives the correct state for unconditioned local statistics. A pure joint state can give a mixed local one.
Bell inequalities bound correlations in certain local models under assumptions about the measurement settings. Suitable entangled-state predictions exceed those bounds.
A qubit gate is a unitary on one or more qubits. H and controlled-X can produce a Bell state from |00⟩.
Apply H to the first qubit of |00⟩. Then apply controlled-X with the first qubit as control. The result is (|00⟩ + |11⟩)/√2.
Perfect agreement in Z does not prove entanglement. Compare a Bell state with an incoherent 00/11 mixture in the X basis.
What is each reduced state of Φ⁺? ¦ I/2.
What is the dimension for two qubits? ¦ Four.
Do local statistics alone send the other observer’s chosen message? ¦ No.

Use first approximations to reason about perturbed levels, light, and solids.
For H = H₀ + λV and an isolated nondegenerate eigenstate |n⟩, the linear energy shift is λ⟨n|V|n⟩.
A normalized trial state gives an energy expectation at or above the true ground energy. Optimizing the trial family improves the bound.
Off-diagonal coupling mixes nearby levels and can turn a crossing into an avoided crossing. The strength relative to the gap determines the mixing.
A periodic drive near a two-level energy gap can transfer population. Resonance and coupling matrix elements control the response.
A periodic crystal potential gives extended Bloch states labeled by crystal momentum. Its bands and gaps organize elementary solid-state behavior.
For the two-state matrix [[0,g],[g,Δ]], exact energies are (Δ ± √(Δ²+4g²))/2. If |g| ≪ Δ with Δ positive, the lower energy shifts by about −g²/Δ.
A low variational estimate is an upper bound on the ground energy, not a lower bound.
What first-order shift comes from a constant potential c? ¦ c for every normalized state.
Why can nondegenerate perturbation theory fail near a crossing? ¦ The small energy denominator makes mixing large.
What sets the drive frequency for a resonant two-level transition? ¦ The gap divided by ℏ gives the angular frequency.
`);
