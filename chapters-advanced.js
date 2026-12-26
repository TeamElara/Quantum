'use strict';

addChapterNotes('advanced', `
Check readiness for operator methods, approximations, scattering, and many-particle systems.
You will use linear algebra, differential equations, complex exponentials, and basic Fourier methods. Review any weak area before moving into the derivations.
Review the Born rule, coherent addition, uncertainty, confinement, spin, tunnelling, and entanglement. Keep amplitudes distinct from probabilities.
Work comfortably with bras, kets, observables, unitary evolution, and projectors. A density matrix will extend those ideas to ensembles and subsystems.
Be ready to match one-dimensional wavefunctions, solve the hard-wall well, and apply harmonic oscillator ladder operators.
Use the product rule for commutators and the angular momentum algebra to build coupled states. Confirm the dimensions of subspaces.
Review exchange symmetry, tensor products, and first-order perturbation theory. Small energy denominators signal when a degenerate or nonperturbative method is needed.
Practice Fourier transforms, matrix exponentials, Taylor expansions, and basic relativistic energy–momentum notation for the last chapter.
Canonical commutation gives [X,P²] = [X,P]P + P[X,P] = 2iℏP. The product rule matters because X and P cannot simply be rearranged.
Knowing a formula by name is insufficient preparation. Check its assumptions, units, and a limiting case with a concrete state.
Find the eigenvectors of the Pauli X matrix in the computational basis. ¦ The normalized sum and difference states, with eigenvalues +1 and −1.
What is a†|2⟩? ¦ √3|3⟩.
What ℓ values go with n = 3 in the basic hydrogen model? ¦ 0, 1, and 2.

Move between representations and use unitaries, symmetries, and density operators consistently.
The position and momentum amplitudes are Fourier transforms of each other. Localization in one representation is related to spread in the other.
For a time-independent self-adjoint H, U(t) = exp(−iHt/ℏ). A time-dependent Hamiltonian can require time ordering when operators at different times do not commute.
In the Schrödinger picture the state evolves, while in the Heisenberg picture A(t) = U†AU. Both give the same expectation values.
Continuous unitary symmetries have generators. If a time-independent generator commutes with H, its associated observable is conserved.
A density operator is positive semidefinite with trace one. Its moments and projective probabilities are traces of products with the relevant operators.
For H = ℏΩZ/2, the two Z components acquire phases exp(∓iΩt/2). This leaves Z probabilities fixed and rotates the X/Y Bloch components.
The density matrix I/2 cannot be distinguished, by a measurement of the qubit alone, from any preparation recipe that yields the same density matrix.
What operator generates translations? ¦ Momentum.
What is the purity Tr(ρ²) of I/2 in dimension two? ¦ 1/2.
Which quantity evolves in the Heisenberg picture for an observable with no explicit time dependence? ¦ Its operator representation changes as U†AU.

Choose stationary approximation methods by checking degeneracy, symmetry, and scale.
For an isolated, nondegenerate state, the first-order shift is λVₙₙ and the second-order term sums λ²|Vₘₙ|²/(Eₙ−Eₘ) over m ≠ n.
For degenerate levels, diagonalize the perturbation projected onto the degenerate subspace first. Those eigenvectors select the useful leading basis.
Hydrogen fine structure arises from relativistic kinetic corrections, spin–orbit coupling, and the Darwin term in a nonrelativistic expansion.
The Zeeman effect is field-induced splitting by magnetic coupling. The Stark effect arises from electric-field coupling and can depend on degeneracy.
The Rayleigh–Ritz method minimizes the energy over a trial subspace. The result bounds the ground-state energy from above.
For slowly varying allowed regions, WKB uses local phase ∫p dx/ℏ. The elementary WKB form fails at turning points, where connection formulas are needed.
For a symmetric well perturbed by an odd function, the first-order shift of a definite-parity state vanishes. Off-diagonal couplings can still produce a quadratic shift.
Never apply nondegenerate denominators blindly to a degenerate level.
What sets the sign of a higher state’s second-order contribution to the ground-energy shift? ¦ The denominator is negative, so its contribution is nonpositive.
Does enlarging a nested Ritz basis worsen its ground-energy upper bound? ¦ No. The minimum stays the same or decreases.
Where does the naive WKB amplitude diverge? ¦ At a turning point where the local wavenumber vanishes.

Track response to a drive and distinguish sudden, resonant, and adiabatic regimes.
The interaction picture removes known H₀ evolution. A perturbation’s matrix elements then carry phase factors set by the gaps of H₀.
On resonance in a driven two-level model, the excited population oscillates as sin²(Ωt/2), with Ω the Rabi angular frequency.
Fermi’s golden rule gives a weak-coupling transition rate into a continuum, proportional to the matrix element squared and the available density of states under its assumptions.
Absorption and stimulated emission couple to a drive; spontaneous emission requires the field’s quantum degrees of freedom in a microscopic account.
In a sudden change the initial state has little time to adjust and can be projected onto the new basis. In a sufficiently slow, gapped change it can follow an instantaneous eigenspace.
A closed adiabatic loop can generate a Berry phase beyond the dynamical phase. A relative version can be observed using interference.
With resonant Ω, the duration π/Ω is a π pulse transferring the ideal ground population to the excited state. At 2π/Ω the population returns.
A constant transition rate is not a universal substitute for coherent Rabi oscillations. The system and approximation determine which description applies.
What does doubling the final-state density do to a golden-rule rate at fixed coupling? ¦ It doubles the rate within the rule’s validity regime.
What makes the adiabatic condition hardest to satisfy? ¦ A small relevant gap or strong coupling from rapid changes in H.
Does a closed parameter loop force the geometric phase to vanish? ¦ No.

Use rotation symmetry and tensor rank to simplify angular-momentum calculations.
A rotation through θ about direction n is generated by n·J through U = exp(−iθ n·J/ℏ). Verify conventions before comparing signs.
The rotation matrix elements in a |j,m⟩ basis describe mixing among m values at fixed j. A rotation around Z only contributes phases in the J_z basis.
Clebsch–Gordan coefficients connect product and coupled bases. At fixed m, only product projections that sum to m appear.
The Wigner–Eckart theorem separates a tensor-operator matrix element into a symmetry factor and a reduced matrix element. This isolates geometry from dynamics.
Tensor rank and parity restrict transitions. A selection rule can give definite zeros even before computing radial integrals.
For an electric dipole in a central field, rank one and odd parity yield Δℓ = ±1 and Δm = 0 or ±1 as appropriate to the polarization.
Allowed by symmetry means that the selection rule does not force zero. It does not guarantee a large matrix element.
How many m values belong to j = 3/2? ¦ Four.
What is an ordinary Z rotation’s effect on a J_z eigenstate? ¦ It changes only its phase.
Can a product pair with m₁ + m₂ = 0 appear in a coupled m = 1 state? ¦ No.

Interpret scattering amplitudes and use conservation and approximations to check results.
For short-range elastic scattering, an outgoing spherical component has amplitude f(θ,φ)e^(ikr)/r. The differential cross-section is |f|².
The Lippmann–Schwinger equation writes the scattering state as the incident state plus G₀⁺V applied to the scattering state. The outgoing resolvent imposes the boundary condition.
In the first Born approximation, use the incident state in the interaction term. The resulting amplitude is proportional to the potential’s Fourier transform at the momentum transfer.
A central potential decouples partial waves by ℓ. Their phase shifts determine the elastic scattering amplitude, with low-energy s-waves often dominant.
With the standard three-dimensional elastic normalization, σtot = (4π/k) Im f(0). The forward amplitude encodes total outgoing flux.
A resonance can give a rapidly changing phase shift and a narrow response peak. Its width sets a lifetime scale near ℏ/Γ.
If f is isotropic and equal to a, dσ/dΩ = |a|². Integrating over the sphere gives σ = 4π|a|².
Do not compare a cross-section directly to a dimensionless probability. It has units of area.
Which partial wave has zero centrifugal barrier? ¦ ℓ = 0.
What invalidates the first Born approximation for some strong potentials? ¦ The actual scattering wave can be very different from the incident wave near the interaction.
What part of the forward amplitude appears in the optical theorem? ¦ Its imaginary part in the stated convention.

Compare path-integral and operator perspectives, then track electromagnetic phases consistently.
The propagator is the amplitude kernel that maps an initial position state to a later one. Integrating it against the initial wavefunction implements evolution.
In a path integral, alternatives contribute phases exp(iS/ℏ). Integrating over intermediate positions implements the composition of short-time kernels.
For action scales large compared with ℏ, phases away from stationary action often cancel rapidly. Stationary paths then organize the leading semiclassical contributions.
Imaginary time changes an oscillatory evolution operator into exponential damping, relating a trace of the kernel to the thermal partition function.
Minimal coupling replaces p with p − qA and includes qφ. Gauge changes adjust the potentials and wavefunction phases together so observables agree.
In the Aharonov–Bohm setup, a flux enclosed by interfering paths gives a relative phase qΦ/ℏ even when the particles move through field-free regions.
Uniform magnetic fields quantize transverse cyclotron motion into Landau levels, with ideal level spacing ℏ|q|B/m.
If the enclosed flux changes by h/|q|, the Aharonov–Bohm phase changes by one full cycle. The interference pattern is periodic in this flux.
The vector potential by itself is gauge dependent. Observable interference depends on the phase difference around the closed route.
Which paths organize the classical-limit approximation? ¦ Paths with stationary action.
What energy scale separates neighboring ideal Landau levels? ¦ ℏ|q|B/m.
Can the two paths enclose flux while the magnetic field vanishes along each path? ¦ Yes, the flux may lie in a region the paths surround.

Use reduced states and generalized measurements to distinguish local statistics from joint correlations.
The Schmidt coefficients of a pure bipartite state give the nonzero reduced eigenvalues when squared. A single nonzero coefficient describes a product.
A CHSH inequality bounds certain local models by 2 under its assumptions. Quantum correlations of a singlet reach 2√2 for suitable axes.
A unitary cannot clone arbitrary unknown pure states, since it preserves inner products. Local unconditioned operations do not let one party signal to another through entanglement alone.
A POVM uses positive effects that sum to I. Effects supply outcome probabilities, while a measurement instrument determines how the conditioned state changes.
Unobserved environment records suppress interference when their states become distinguishable. This does not require the combined system and environment to become mixed.
In the Markovian approximation, the Lindblad equation gives completely positive trace-preserving evolution when used with the appropriate Hamiltonian and dissipators.
Interpretations differ in what they take a measurement to mean. Distinguish interpretive claims from model-specific predictions that experiments can test.
For Φ⁺, tracing either qubit out removes the cross terms and leaves diag(1/2,1/2). Each local readout can be random even while the two outputs are correlated.
A Bell inequality violation does not deliver a controllable faster-than-light signal.
What are the single-subsystem eigenvalues of a maximally entangled pair of qubits? ¦ 1/2 and 1/2.
Do positive effects alone fix the post-measurement state? ¦ No. You also need to specify the measurement instrument.
Can decoherence reduce local purity while the total state stays pure? ¦ Yes, through entanglement with the environment.

Recognize when occupation-number or relativistic field descriptions are needed.
In occupation-number language, creation and annihilation operators change the occupancy of a mode. Bosonic commutators allow repeated occupation and fermionic anticommutators exclude it.
Many-body state sizes grow rapidly. Hartree–Fock, density-functional models, or tensor networks simplify different parts of the problem under different assumptions.
Each free electromagnetic field mode can be treated as a quantum oscillator. Photons are its occupation excitations.
The Klein–Gordon equation comes from the relativistic energy relation and suits a spin-zero quantum field. Its naive one-particle density is not generally positive.
The Dirac equation is first order in space and time and uses matrices whose anticommutation recovers the relativistic dispersion. It describes spin-½ degrees of freedom.
If energy is sufficient for creation and annihilation, fixed-particle-number mechanics has limited scope. In quantum field theory, particles label excitations of fields.
The electron’s reduced Compton wavelength ℏ/(mc) is about 3.86 × 10⁻¹³ m. Localization near that scale demands a relativistic treatment of the momentum.
Second quantization reorganizes the description in terms of modes and occupations. It does not mean measuring, or quantizing, the same observable twice.
What eigenvalues can a fermionic mode number operator have? ¦ Zero and one.
What is the Hilbert-space dimension for 50 distinct spin-½ degrees of freedom? ¦ 2⁵⁰.
How many components does a Dirac spinor have in the usual 3+1 dimensional representation? ¦ Four.
`);
