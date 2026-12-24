'use strict';
addLectureDays('intermediate', `
# Kets and coordinates
Vectors in a basis ¦ A ket is an abstract vector. A column records its coordinates only after selecting an ordered basis, so the same state can have several different columns. ¦ What is the column of |0⟩ in the ordered basis (|1⟩, |0⟩)? ¦ (0, 1)ᵀ.
Complex superposition ¦ A vector space over the complex numbers allows states to be added with complex coefficients. The resulting direction can encode a relative phase even if the component magnitudes agree. ¦ Compare (1, 1)ᵀ and (1, i)ᵀ. Are they parallel? ¦ No. Multiplying by a common factor cannot change only the second coordinate.
Norm and scaling ¦ The standard complex norm squared is the sum of coordinate magnitudes squared in an orthonormal basis. Dividing by the norm makes a nonzero vector into a normalized ket. ¦ Normalize (2, i). ¦ (2, i)/√5.
Physical rays ¦ Two normalized vectors related by a unit-modulus scalar predict identical outcomes for all measurements. They represent one physical pure state, or ray. ¦ Identify whether (1, 0)ᵀ and (i, 0)ᵀ are the same ray. ¦ Yes, their ratio is the phase i.
# Bras and inner products
Hermitian conjugation ¦ The bra associated with a ket is the conjugate transpose. Complex conjugation is needed so that the inner product of a vector with itself is a nonnegative real number. ¦ Find the bra of (1, i)/√2. ¦ (1, −i)/√2.
Orthogonality ¦ Two vectors are orthogonal if their inner product is zero. Orthogonal does not mean that they have disjoint support among the original basis coordinates. ¦ Show (1, 1) and (1, −1) are orthogonal. ¦ Their dot product is 1 − 1 = 0.
Projections and overlaps ¦ The inner product ⟨u|ψ⟩ extracts the coefficient along normalized u when u belongs to an orthonormal basis. Its squared magnitude measures the weight in that direction. ¦ Find ⟨+|0⟩ for |+⟩ = (1,1)/√2. ¦ 1/√2.
Cauchy–Schwarz ¦ The modulus of an inner product never exceeds the product of the norms. For two normalized vectors this makes the overlap magnitude at most one. ¦ When can normalized states reach overlap magnitude one? ¦ When they are parallel and differ only by a phase.
# Changes of basis
Constructing basis columns ¦ Put the new orthonormal basis coordinates into the columns of U, using the old basis to describe each column. U maps coordinates in the new basis into the old basis. ¦ What maps old coordinates into new coordinates? ¦ U†, the inverse of a unitary U.
The X basis ¦ Plus and minus states have computational coordinates (1, ±1)/√2. They are eigenstates of the matrix X that swaps the two computational basis vectors. ¦ Apply X to the minus vector. ¦ Its coordinates become (−1, 1)/√2, which equals −|−⟩.
Completeness in a basis ¦ The sum of rank-one projectors over an orthonormal basis equals I. Applying it to a vector expands the vector into basis directions with overlap coefficients. ¦ Expand |0⟩ using plus and minus. ¦ |0⟩ = (|+⟩ + |−⟩)/√2.
An invariant norm ¦ A unitary change of coordinates preserves the vector norm even though individual coefficients change. This ensures that probabilities in any complete orthonormal measurement sum to one. ¦ Compare Z and X coordinates of |0⟩. ¦ In Z they are (1,0); in X they are (1,1)/√2. Both have norm one.
# Linear operators
Columns as images ¦ A matrix column is the image of the corresponding input basis vector. This makes it straightforward to construct an operator by writing what it does to basis states. ¦ Build the matrix that swaps |0⟩ and |1⟩. ¦ Its columns are (0,1)ᵀ and (1,0)ᵀ.
Operator order ¦ In AB|ψ⟩, B acts first, followed by A. Reversing the order can change the state if the two operators do not commute. ¦ Which operator acts first in ZX|0⟩? ¦ X. It produces |1⟩, then Z gives −|1⟩.
Matrix adjoint ¦ Conjugate and transpose to form A†. This reverses the order in a product, so (AB)† = B†A†. ¦ Find the adjoint of a diagonal matrix diag(i, 2). ¦ diag(−i, 2).
Norm preservation ¦ A unitary satisfies U†U = I. As a result it preserves all inner products, not just norms of individual basis vectors. ¦ Is diag(1, 2) unitary? ¦ No. It doubles the norm of the second basis vector.
# Eigenvectors and projectors
An eigenvector equation ¦ If A|v⟩ = a|v⟩, applying A only scales the vector. The scale a is its eigenvalue, and the zero vector is excluded from the definition. ¦ Identify the eigenvalue of Z for |1⟩. ¦ −1.
Outer products ¦ An outer product |u⟩⟨v| is an operator, unlike the scalar inner product. On input |ψ⟩ it returns |u⟩ multiplied by the overlap ⟨v|ψ⟩. ¦ Apply |1⟩⟨0| to |0⟩. ¦ It returns |1⟩.
A rank-one projector ¦ P = |v⟩⟨v| is a projector when v is normalized. Applying it twice is the same as applying it once because the first application already selects the target direction. ¦ Find P|1⟩ for P = |0⟩⟨0|. ¦ Zero, because the overlap is zero.
A degenerate eigenspace ¦ A repeated eigenvalue can correspond to a subspace of states. Its spectral projector is the sum of projectors onto orthonormal vectors that span that subspace. ¦ If A = I, how many different eigenvalues are there? ¦ One. The entire space is the eigenspace of eigenvalue one.
# Observables and spectra
Why Hermitian operators ¦ A Hermitian matrix equals its adjoint and has a real spectrum. Its spectral projectors represent mutually exclusive outcomes of an ideal projective measurement. ¦ Is diag(1, i) Hermitian? ¦ No. Its second entry does not equal its conjugate.
Diagonal representation ¦ In an eigenbasis, an observable is diagonal and its entries are the eigenvalues. In a different basis it may have off-diagonal entries while retaining the same eigenvalues. ¦ Can a basis change alter the allowed spin outcomes? ¦ No. It changes the matrix representation, not the spectrum.
Measuring a projector ¦ A projector has eigenvalues zero and one. It can model whether a state is found in a given subspace, with probability of yes equal to ⟨ψ|P|ψ⟩. ¦ Measure P₀ on |+⟩. What is the probability of yes? ¦ 1/2.
Compatible observables ¦ Commuting finite-dimensional Hermitian operators can be diagonalized in a common basis. A common basis may require choosing the right vectors inside degenerate subspaces. ¦ Can every orthonormal basis be used to diagonalize I and Z together? ¦ No. I is diagonal everywhere, but Z still requires its own eigenbasis.
# Measurement probabilities
Projector form of Born’s rule ¦ For a projective outcome with projector P, its probability is ‖Pψ‖². Since P†P = P, this is also the expectation ⟨ψ|P|ψ⟩. ¦ Compute P₀ probability for (√3/2, 1/2). ¦ The first coefficient squared is 3/4.
Post-measurement state ¦ For an observed outcome with nonzero probability, normalize the projected state P|ψ⟩ by √p. This describes an ideal projective readout. ¦ Find the new state for outcome 1 from |+⟩ in Z. ¦ The projected vector is |1⟩/√2. After normalization it is |1⟩.
Ignoring the result ¦ A projective measurement with an unread result averages the projected branches. This can destroy off-diagonal coherence in the basis that was measured. ¦ What are the Z outcome weights after measuring |+⟩ and discarding the record? ¦ The state is an equal mixture of |0⟩ and |1⟩.
Order of readouts ¦ After a readout, subsequent probabilities use the state prepared by that outcome. Changing the measurement order can change the distribution of the final result. ¦ Start Z-up, measure X, then Z. What final probability is Z-up? ¦ 1/2, since either X eigenstate yields Z-up with probability 1/2.
# Statistical moments
Expectation value ¦ For discrete eigenvalues, the expected value is their probability-weighted average. In operator form it is ⟨ψ|A|ψ⟩. ¦ Find the mean of ±1 with probabilities 0.75 and 0.25. ¦ 0.75 − 0.25 = 0.5.
Second moment ¦ The second moment is the expectation of A², not the square of the first moment. For the spectrum ±1 the second moment is one for every normalized state. ¦ Find ⟨Z²⟩ for a Z eigenstate. ¦ One.
Variance ¦ Variance is ⟨A²⟩ − ⟨A⟩². It vanishes when every possible result in a state is the same eigenvalue. ¦ With mean 0.5 for ±1, find the variance. ¦ 1 − 0.25 = 0.75.
Standard error of a mean ¦ For independent preparations with variance σ², the sample mean has variance σ²/N. Increasing sample size reduces sampling error without changing the quantum dispersion of single shots. ¦ Quadruple N. What happens to the standard error? ¦ It halves.
# Commutators and uncertainty
Compute a commutator ¦ The commutator [A,B] = AB − BA measures dependence on the order of application. A zero commutator does not imply the operators are the same. ¦ Find [A,I]. ¦ AI − IA = 0.
Pauli anticommutation ¦ Different Pauli matrices anticommute. With the usual conventions, ZX = iY and XZ = −iY, giving [Z,X] = 2iY. ¦ What is ZX + XZ? ¦ Zero.
Robertson lower bound ¦ For appropriate states and observables, ΔAΔB ≥ |⟨[A,B]⟩|/2. The right side can depend on the state and may vanish even for noncommuting operators. ¦ Does a zero bound imply AB = BA? ¦ No. Only the expectation of their commutator vanishes in that state.
Canonical commutation ¦ On suitable wavefunctions, X acts by multiplication and P by −iℏ times differentiation. The derivative product rule gives [X,P]ψ = iℏψ. ¦ Which term survives XPψ − PXψ? ¦ The derivative acting on the explicit x in xψ leaves iℏψ.
# Hamiltonian dynamics
The Schrödinger equation ¦ For a closed system, iℏ ∂ₜ|ψ⟩ = H|ψ⟩. The Hermitian Hamiltonian controls phase rates and changes of superposition, depending on the initial state. ¦ What units must H have? ¦ Energy, since ℏ multiplied by an inverse time has energy units.
An energy eigenstate ¦ If H|n⟩ = Eₙ|n⟩, the solution multiplies |n⟩ by exp(−iEₙt/ℏ). This preserves all outcome probabilities for that component alone. ¦ What happens for Eₙ = 0? ¦ Its phase factor is one.
Norm conservation ¦ Differentiate ⟨ψ|ψ⟩ using the Schrödinger equation and its adjoint. The two terms cancel for Hermitian H, leaving total probability unchanged. ¦ What operator property makes the cancellation work? ¦ H† = H.
Energy differences ¦ Shifting H by cI multiplies the evolution by exp(−ict/ℏ). The shift has no effect on relative phases and hence does not change closed-system probabilities. ¦ What happens to the beat frequency? ¦ It depends on a gap and stays unchanged.
# Matrix exponentials
Diagonal Hamiltonians ¦ In an energy basis, exponentiating a diagonal H exponentiates each entry separately. This is an efficient way to evolve a superposition when the spectrum is known. ¦ Evolve (1,1)/√2 with energies 0 and E. ¦ (1, exp(−iEt/ℏ))/√2.
A Pauli square ¦ If A² = I, its even powers reduce to I and its odd powers to A. This yields exp(−iθA) = cos θ I − i sin θ A. ¦ Find exp(−iπX/2). ¦ −iX, an X operation up to a common phase.
Unitarity of evolution ¦ For Hermitian H, the adjoint of exp(−iHt/ℏ) is exp(+iHt/ℏ). They are inverses because both depend on the same operator. ¦ What is U(t)† for a time-independent H? ¦ U(−t).
Time-independent composition ¦ Evolution under a fixed H forms a one-parameter group: U(t₁)U(t₂) = U(t₁ + t₂). Distinct Hamiltonians in sequence generally need separate ordered factors. ¦ Simplify U(t)U(−t). ¦ I.
# Pictures of evolution
Schrödinger picture ¦ In the Schrödinger picture the state evolves and observables without explicit time dependence stay fixed. The expectation is evaluated with the evolved ket and bra. ¦ Write the expectation of A at time t. ¦ ⟨ψ(t)|A|ψ(t)⟩.
Heisenberg picture ¦ Keep the initial state fixed and put time dependence into A_H(t) = U†AU. It gives the same expected outcomes as evolving the state. ¦ What is A_H(0)? ¦ A, since U(0) = I.
Conserved observables ¦ With no explicit time dependence, an observable commuting with H is unchanged under U†AU. All projective measurement probabilities of that observable are constant. ¦ Does H commute with its own evolution? ¦ Yes. U is a function of H.
An operator equation of motion ¦ For fixed H and no explicit dependence, dA_H/dt = (i/ℏ)[H,A_H]. This expresses change entirely through a commutator. ¦ What does [H,A_H] = 0 imply? ¦ The time derivative vanishes.
# Continuity and current
Probability density ¦ In position space ρ = ψ*ψ. Its time dependence can redistribute probability locally even when the total integral stays at one. ¦ Does conservation of total probability imply constant ρ at every point? ¦ No. Probability can flow between regions.
Current in one dimension ¦ For a real scalar potential the current is j = (ℏ/m) Im(ψ*∂ₓψ). A right-traveling plane wave A exp(ikx) gives j = ℏk|A|²/m. ¦ Reverse k. What changes? ¦ The current reverses sign.
A local balance ¦ The continuity equation ∂ₜρ + ∂ₓj = 0 says that net outward current reduces probability in an interval. This result assumes closed evolution with a real potential. ¦ If more current enters an interval than leaves, what happens? ¦ Its integrated probability increases.
Standing-wave current ¦ For a real spatial eigenfunction times a common time phase, ψ*∂ₓψ is real. Consequently the probability current vanishes in a bound standing state of this form. ¦ Does zero current imply zero density? ¦ No. A standing wave can have nonzero density everywhere except its nodes.
# Free wave packets
A momentum expansion ¦ A free packet is a superposition of momentum waves. Each component evolves by exp(−ip²t/(2mℏ)), so unequal momenta acquire phase at different rates. ¦ Which components have the same phase rate, +p and −p? ¦ They do, since their kinetic energies are equal.
Group velocity ¦ For a narrow band around k₀, group velocity is dω/dk at k₀. With ω = ℏk²/(2m), it equals ℏk₀/m. ¦ Express it using p₀. ¦ v_g = p₀/m.
Phase velocity ¦ A plane wave’s phase velocity is ω/k. For a nonrelativistic free particle it equals ℏk/(2m), distinct from the velocity of a narrow packet envelope. ¦ Compare phase and group velocities for positive k. ¦ The phase velocity is half the group velocity.
Free spreading ¦ Faster and slower momentum components separate because the free dispersion is curved. A narrower starting position packet generally contains a broader momentum distribution. ¦ Why does a heavier particle spread more slowly at fixed momentum spread? ¦ Its velocity spread Δp/m is smaller.
# One-dimensional matching
The stationary equation ¦ In a flat segment, −ℏ²ψʺ/(2m) = (E − V)ψ. The sign of E − V distinguishes sinusoidal solutions from exponential solutions. ¦ What equation type appears for E below V? ¦ Real exponential growth and decay components.
Finite jumps ¦ For a finite step and fixed mass, integrating the stationary equation across the interface gives continuous ψ and continuous first derivative. Curvature can jump because V jumps. ¦ Which derivative may be discontinuous at a finite step? ¦ The second derivative.
A delta potential ¦ For V(x) = gδ(x), the wavefunction stays continuous but its derivative jumps by 2mgψ(0)/ℏ² across the origin. This follows by integrating the equation across the singularity. ¦ For g = 0, what jump remains? ¦ None.
Choosing physical branches ¦ A bound state must decay at both distant ends, while a one-sided scattering setup has no incoming wave on the far side. These conditions eliminate unphysical coefficients. ¦ Which exponential may remain for x → +∞ in a forbidden bound region? ¦ The decaying exponential.
# Scattering coefficients
Amplitude ratios ¦ The reflection and transmission amplitudes compare coefficients of traveling waves. These coefficients have phases as well as magnitudes. ¦ Is a transmission amplitude generally the same as a probability? ¦ No. Probability uses a ratio of currents.
Current normalization ¦ For the same mass, T = (k_out/k_in)|t|² for propagating input and output waves. A differing wave number changes the current carried by equal amplitudes. ¦ Find T for k_out/k_in = 2 and |t|² = 0.3. ¦ 0.6.
A step result ¦ At an above-threshold step, matching with unit incoming amplitude gives r = (k₁ − k₂)/(k₁ + k₂) for equal mass. At equal wave numbers reflection vanishes. ¦ Find R for k₂ = k₁/3. ¦ r = 1/2 and R = 1/4.
Total reflection with a phase ¦ A semi-infinite forbidden side carries no outgoing traveling flux. The reflected flux is then all of the input flux, but the reflection amplitude can still have an energy-dependent phase. ¦ Does R = 1 require r = +1? ¦ No. It requires |r| = 1.
# Bound states and parity
Normalizability in a well ¦ Bound eigenfunctions must be square integrable and satisfy the matching conditions. Solving the boundary conditions simultaneously selects discrete allowed energies. ¦ Which growing exponential must be removed in the right exterior? ¦ The one proportional to exp(+κx).
Parity symmetry ¦ If V(x) = V(−x), the Hamiltonian commutes with reflection. Nondegenerate eigenstates can be chosen with definite even or odd parity. ¦ What value does a continuous odd state have at x = 0? ¦ Zero.
Overlap of opposite parities ¦ The inner-product integrand for an even and an odd state is odd. Integration over symmetric limits then gives zero if the integral exists. ¦ Why are even and odd normalized well eigenstates orthogonal? ¦ Their overlap integrand cancels between opposite positions.
Finite and infinite barriers ¦ Raising a finite well’s outer walls reduces penetration and drives its lower states toward infinite-well states of the same width. At finite height the tails alter their energies. ¦ Does the finite-well wave vanish at a wall by definition? ¦ No.
# The harmonic oscillator spectrum
Dimensionless oscillator ¦ Set ξ = x/ℓ with ℓ = √(ℏ/(mω)). The dimensionless stationary Hamiltonian is proportional to −∂ξ² + ξ², the same shape for all masses and frequencies. ¦ What happens to ℓ as m increases at fixed ω? ¦ It decreases as 1/√m.
Finding the ground shape ¦ An ansatz exp(−ξ²/2) yields an eigenfunction of the oscillator because its second derivative contains ξ² − 1. The ξ² terms cancel when acted on by the oscillator Hamiltonian. ¦ What energy remains after the cancellation? ¦ ℏω/2.
Higher eigenfunctions ¦ Higher oscillator eigenfunctions are a Gaussian times Hermite polynomials. Their parity alternates and n counts both the energy step and the number of nodes. ¦ Is n = 3 even or odd? ¦ Odd.
Width of the ground state ¦ The ground probability density is proportional to exp(−x²/ℓ²), so its standard deviation is ℓ/√2. This differs from the parameter ℓ in the wavefunction. ¦ Find Δx in terms of m and ω. ¦ √(ℏ/(2mω)).
# Ladder operators
Raising and lowering ¦ The operators a† and a change the oscillator excitation by one. Their action includes √(n + 1) and √n respectively to account for normalization. ¦ Apply a to |3⟩. ¦ √3|2⟩.
The vacuum condition ¦ The ground state satisfies a|0⟩ = 0. Rather than producing a state below the ground, the lowering operation annihilates this state. ¦ Evaluate a†a|0⟩. ¦ Zero.
The number operator ¦ N = a†a has eigenvalues n, and H = ℏω(N + 1/2). This algebra separates equally spaced excitations from the zero-point offset. ¦ What is the energy of N = 2? ¦ 5ℏω/2.
Position matrix elements ¦ The position operator is x = ℓ(a + a†)/√2. Its matrix elements connect states differing by one excitation because each ladder operator changes n by one. ¦ Is ⟨0|x|2⟩ nonzero? ¦ No. Neither term turns |2⟩ into |0⟩ in one step.
# Coherent and squeezed states
Coherent-state definition ¦ A coherent state is a normalized eigenstate of the annihilation operator, a|α⟩ = α|α⟩. It is a superposition of number states even though α is a definite complex parameter. ¦ Is |α⟩ usually an energy eigenstate? ¦ No. Only the vacuum case α = 0 is a single number state.
Number statistics ¦ A coherent state has a Poisson number distribution with mean |α|². Both mean and variance of N equal this value. ¦ Find the mean for α = 2i. ¦ |2i|² = 4.
Classical center motion ¦ Under ideal oscillator dynamics a coherent state’s phase-space center rotates at angular frequency ω. Its quadrature widths retain their ground-state values while the envelope moves. ¦ What happens to |α| during evolution under the ideal oscillator? ¦ Its magnitude remains constant.
Squeezing ¦ Squeezing reduces the variance of one quadrature while increasing that of a conjugate quadrature. It does not evade the uncertainty bound on their product. ¦ Can ideal squeezing make both conjugate variances arbitrarily small at once? ¦ No.
# Orbital angular momentum
Angular generators ¦ The operators Lₓ, Lᵧ, L_z generate spatial rotations. They obey [Lₓ,Lᵧ] = iℏL_z and cyclic versions of this relation. ¦ Write [Lᵧ,L_z]. ¦ iℏLₓ.
Total magnitude ¦ L² commutes with each component, so a common basis may use L² and L_z. Their respective eigenvalues are ℏ²ℓ(ℓ + 1) and ℏm. ¦ For ℓ = 1, find the L² eigenvalue. ¦ 2ℏ².
Magnetic quantum numbers ¦ For orbital angular momentum at fixed ℓ, m runs from −ℓ to ℓ in integer steps. This gives 2ℓ + 1 directional projection states. ¦ How many projection states for ℓ = 2? ¦ Five.
Raising the projection ¦ L₊ raises m by one without changing ℓ. It annihilates the state with m already at ℓ. ¦ Apply L₊ to |ℓ=2,m=2⟩. ¦ Zero.
# Spin rotations
Pauli spin matrices ¦ Spin components for spin-½ are Sᵢ = ℏσᵢ/2. The Pauli matrices themselves are dimensionless, each with eigenvalues ±1. ¦ What are S_z eigenvalues? ¦ ±ℏ/2.
Rotation about Z ¦ The spin unitary about Z through angle θ is exp(−iθZ/2). The two components pick up opposite phases, so the relative phase changes by θ. ¦ Rotate |+⟩ by θ = π. What ray results? ¦ The |−⟩ ray up to a common phase.
The Bloch vector ¦ A qubit density matrix can be written (I + r·σ)/2. For a pure state the Bloch vector has unit length, and its components are Pauli expectation values. ¦ Give r for |0⟩. ¦ (0, 0, 1).
Spinor rotation period ¦ A 2π rotation takes a spin-½ ket to its negative. The isolated spin ray is unchanged, but an interference comparison with an unrotated branch can reveal the relative sign. ¦ What does a 4π rotation do to the ket? ¦ It restores the original ket exactly.
# Combining spins
Product basis ¦ Two spin-½ systems have a four-dimensional state space. A product basis labels the Z-up or Z-down state of each subsystem separately. ¦ List the computational product states. ¦ |00⟩, |01⟩, |10⟩, and |11⟩.
Total projection ¦ Total S_z is S_z⊗I + I⊗S_z. Adding the individual projections gives total m = 1, 0, or −1 in units of ℏ. ¦ Find total m for |01⟩. ¦ Zero.
Triplet and singlet ¦ The three symmetric spin states belong to total spin one. The antisymmetric combination (|01⟩ − |10⟩)/√2 belongs to total spin zero. ¦ Is the singlet a product state? ¦ No.
Exchange symmetry in the coupled basis ¦ Swapping the two spin labels leaves each triplet vector fixed and multiplies the singlet by −1. This symmetry can matter when combining spin with orbital factors. ¦ What sign does the symmetric m = 0 triplet acquire? ¦ +1.
# Tensor operators
Local operation ¦ A⊗I applies A to the first subsystem while leaving the second factor alone on product inputs. Extend this rule by linearity to entangled inputs. ¦ Apply X⊗I to |01⟩. ¦ |11⟩.
A product of operators ¦ Operators on separate factors commute, since (A⊗I)(I⊗B) = A⊗B. This remains true even when the state itself is entangled. ¦ Simplify (Z⊗I)(I⊗X). ¦ Z⊗X.
Factorized expectation ¦ On a product state the expectation of A⊗B factors into subsystem expectations. On a correlated state it can fail to factor. ¦ For |00⟩, find ⟨Z⊗Z⟩. ¦ The product is (+1)(+1) = 1.
Controlled operations ¦ A controlled operation acts on a target only when the control is in the chosen basis state. Its linear action can map a product superposition to an entangled state. ¦ Apply controlled-X to (|00⟩ + |10⟩)/√2 with the first qubit as control. ¦ It produces (|00⟩ + |11⟩)/√2.
# Bell correlations
Correlation in Z ¦ The Bell state Φ⁺ has only |00⟩ and |11⟩ components in Z. Products of Z outcomes are always +1 even though each local mean is zero. ¦ Find ⟨Z⊗Z⟩ for Φ⁺. ¦ +1.
Correlation in X ¦ Expanding Φ⁺ in the X basis gives (|++⟩ + |−−⟩)/√2. The opposite X pairs cancel because the two terms contain opposite contributions to them. ¦ Find ⟨X⊗X⟩. ¦ +1.
A mixture for comparison ¦ A 50/50 mixture of |00⟩ and |11⟩ agrees in Z but shows independent fair outcomes when both are measured in X. It has no off-diagonal coherence between the two product states. ¦ Find ⟨X⊗X⟩ for the mixture. ¦ Zero.
Local marginals ¦ For Φ⁺ each subsystem has reduced state I/2. A single local measurement cannot by itself access the same correlation information as paired measurements. ¦ Is a local Z result biased toward 0? ¦ No. P(0) = 1/2.
# Density matrices
Outer product representation ¦ A pure state has ρ = |ψ⟩⟨ψ|. Diagonal entries in a basis are its probabilities and off-diagonal entries track coherences in that basis. ¦ Write the diagonals for |+⟩. ¦ Both are 1/2.
Statistical mixtures ¦ For an ensemble of states with probabilities pᵢ, average their density matrices. Averaging the kets would wrongly imply coherent amplitude addition. ¦ What is the density matrix of an equal |0⟩/|1⟩ mixture? ¦ I/2.
Trace as normalization ¦ The density operator has trace one and is positive semidefinite. The trace condition makes probabilities sum to one across a complete projective measurement. ¦ Find Tr(I/2) in dimension two. ¦ One.
Purity and eigenvalues ¦ Purity is Tr(ρ²). It equals one for a pure state and is below one for a mixed state in finite dimensions. ¦ Find the purity of I/2. ¦ Tr(I/4) = 1/2.
# Partial trace
Reduction formula ¦ The reduced state ρ_A is obtained by summing matrix elements over matching indices of subsystem B. This keeps all expectations of A⊗I unchanged. ¦ What is the result of tracing B out of ρ_A⊗ρ_B? ¦ ρ_A times Tr(ρ_B), which equals ρ_A.
Bell-state cross terms ¦ Cross terms such as |00⟩⟨11| vanish under trace over B because ⟨1|0⟩ = 0. The two remaining diagonal terms each carry weight one half. ¦ What reduced state is left? ¦ I/2.
Local unitary invariance ¦ Applying a unitary to B alone leaves the reduced state of A unchanged. The invariance follows from trace cyclicity on the traced subsystem. ¦ Can a remote local rotation change A’s single-subsystem probabilities? ¦ No when its result is ignored and the operation is local.
Expectation via trace ¦ For a mixed state, compute ⟨A⟩ = Tr(ρA). On a pure state this expression reduces to the bra–operator–ket form. ¦ Find Tr((I/2)Z). ¦ Zero.
# Parity and translation
Symmetry and conserved expectation ¦ If a symmetry commutes with a time-independent Hamiltonian, its associated observable is conserved when such a generator exists. Directly check the commutator for the specified system. ¦ Does spatial parity generally commute with a potential displaced from the origin? ¦ No, unless reflection is defined about its actual symmetry center.
Parity selection ¦ An operator odd under parity has zero diagonal expectation in a parity eigenstate. This follows by reflecting position in the expectation integral. ¦ Find ⟨x⟩ in an even oscillator ground state. ¦ Zero.
Translation by a distance ¦ Spatial translations are generated by momentum. In position space exp(−iaP/ℏ) acting on ψ shifts the wavefunction to ψ(x − a). ¦ In which direction does the density center move when a is positive? ¦ Towards larger x.
Translation invariant Hamiltonian ¦ A uniform potential gives a Hamiltonian made from P² and a constant. It commutes with P, so the momentum distribution is conserved. ¦ Can the position distribution still spread? ¦ Yes. Momentum-dependent phases cause spreading.
# Review with operator calculations
Projector completeness check ¦ Add the projectors onto plus and minus in the computational basis. Their off-diagonal entries cancel and their two diagonal sums equal one. ¦ What operator is produced? ¦ I.
An X-expectation check ¦ Expectation depends on relative phase. For a state α|0⟩ + β|1⟩, ⟨X⟩ = 2 Re(α*β). ¦ Evaluate it for (1,i)/√2. ¦ Zero because α*β is purely imaginary.
A phase-rotation check ¦ A Z rotation can convert relative phase into an X readout difference. Starting with |+⟩, θ = π rotates the state to the |−⟩ ray. ¦ What probability of X-plus follows? ¦ Zero.
A partial-trace check ¦ The reduced state of a product pure state is pure on each side. In contrast, the Bell-state marginals each have purity 1/2. ¦ Compare the purity of subsystem A in |00⟩ and Φ⁺. ¦ One and one half respectively.
# Month-end spin experiment
Choose the initial state ¦ A useful test isolates one mechanism by controlling the preparation. Start with |0⟩ and use H to prepare an X eigenstate before introducing relative phase. ¦ Which X eigenstate does the preparation give? ¦ |+⟩.
Predict interference ¦ Between two H gates, a Z phase rotation changes final Z probabilities. For θ, the probability of measuring 1 is sin²(θ/2) for input |0⟩. ¦ Find P(1) at θ = π/2. ¦ 1/2.
Contrast a dephased control ¦ Removing all Z coherence before the last H gives I/2 when the populations are equal. Subsequent unitary rotations leave that mixed state unchanged. ¦ What is P(1) for the dephased control? ¦ 1/2, independent of θ.
Report the inference ¦ A phase-dependent output distinguishes coherent interference from a phase-insensitive mixture in this setup. State the control assumptions and what the output actually measures. ¦ Why compare several phase settings rather than one? ¦ At some individual phases the pure and dephased predictions match.
`);
