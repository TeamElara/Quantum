'use strict';

const dailyCourses = {};

// Videos and animations for a chapter, keyed by level and chapter number. Use video files, not
// YouTube links, so that the checklist can tell how much was watched. For example:
//   'beginner/1': {
//     videos: [{ title: 'Waves in five minutes', src: 'media/beginner-1.mp4', captions: 'media/beginner-1.vtt' }],
//     animations: [{ title: 'A wave packet spreading', src: 'media/wave-packet.mp4' }],
//   },
const chapterMedia = {};

// Each day heading is followed by four lines of title, reading, practice, and solution.
function addLectureDays(level, material) {
  const days = material.trim().split(/^# /m).filter(Boolean).map((block) => {
    const [title, ...entries] = block.trim().split(/\r?\n/);
    const lectures = entries.filter(line => line.trim()).map(line => {
      const [name, reading, practice, solution] = line.split('¦').map(part => part.trim());
      if (!name || !reading || !practice || !solution) throw new Error(`Incomplete lecture in ${title}`);
      return { title: name, reading, practice, solution };
    });
    if (lectures.length !== 4) throw new Error(`Expected four lectures in ${title}`);
    return { title, lectures };
  });
  if (days.length !== 30) throw new Error(`Expected 30 days in ${level}`);
  dailyCourses[level] = days;
}

const courses = [
  {
    id: 'beginner', level: 'Beginner', title: 'Foundations of Quantum Mechanics',
    pitch: 'Start with waves and probability, then explore atoms, spin and the technology quantum mechanics makes possible.',
    prerequisites: 'Simple school algebra. No physics and no calculus.',
    outcome: 'Explain why quantum mechanics was needed, what a quantum state is, how probabilities work, and where quantum effects appear in everyday technology.',
    lessons: [
      {
        title: 'Photons and energy', objective: 'Use E = hf and energy levels to explain what light can do.',
        reading: [
          'Light comes in photons. Each photon has energy E = hf, so its frequency sets its energy. The brightness of the light sets only how many photons there are.',
          'A metal keeps its electrons until one photon brings enough energy to pay the work function. An atom has fixed levels, and it gives off a photon whose energy is the difference between two of them.'
        ],
        example: 'A photon of 310 nm has 1240 ÷ 310 = 4.0 eV. On a metal with a work function of 2.5 eV, the fastest electrons leave with 4.0 − 2.5 = 1.5 eV.',
        practice: 'Light of 500 nm falls on a metal with a work function of 2.0 eV. Do electrons come out, and with how much energy at most?',
        solution: 'The photon energy is 1240 ÷ 500 = 2.48 eV. This is more than 2.0 eV, so electrons come out with at most 0.48 eV.',
        question: 'Red light releases no electrons from a metal. What could release them?',
        options: ['Much brighter red light.', 'Light with a higher frequency, such as violet.', 'Red light shining for a longer time.'],
        answer: 1, explanation: 'Each electron absorbs one photon. Only a higher frequency gives each photon more energy.'
      },
      {
        title: 'Waves and probability', objective: 'Turn amplitudes into probabilities and explain interference.',
        reading: [
          'Every moving thing has a wavelength, λ = h/p. In the double slit, each electron makes one dot, and many dots build up stripes.',
          'A state such as a |A⟩ + b |B⟩ has amplitudes a and b. The chance of A is |a|². When a result can happen in two ways and nothing records which, add the amplitudes first and square afterwards.'
        ],
        example: 'With amplitudes 0.6 and 0.8, the probabilities are 0.36 and 0.64. They add up to 1, as they must.',
        practice: 'Two ways that cannot be told apart have amplitudes 0.5 and −0.5. Find the probability with no record of the way, and with a record.',
        solution: 'With no record: 0.5 − 0.5 = 0, and 0² = 0. With a record: 0.25 + 0.25 = 0.5.',
        question: 'What probability goes with an amplitude of −1/2?',
        options: ['−1/2', '1/4', '1/2'],
        answer: 1, explanation: 'Square the amplitude: (−1/2)² = 1/4. The sign disappears.'
      },
      {
        title: 'Uncertainty and energy levels', objective: 'Explain why confined particles have fixed energies and never rest.',
        reading: [
          'The spreads in position and momentum obey Δx Δp ≥ ℏ/2 for every state. A particle held in a small space must have a large spread in momentum, so it can never be completely still.',
          'A confined wave must fit between its walls. That allows only certain wavelengths, and so only certain energies: Eₙ = n²h²/8mL².'
        ],
        example: 'In a box whose lowest level is 2 eV, the second level is 4 × 2 = 8 eV and the third is 9 × 2 = 18 eV.',
        practice: 'The ground state of a box is 3 eV. Which photon lifts the electron to the second level?',
        solution: 'The second level is 4 × 3 = 12 eV. The photon must carry the difference, 12 − 3 = 9 eV.',
        question: 'What happens to the lowest energy when the box is made twice as long?',
        options: ['It doubles.', 'It is cut in half.', 'It becomes one quarter as large.'],
        answer: 2, explanation: 'The energy depends on 1/L², so doubling L divides it by four.'
      },
      {
        title: 'Spin, tunnelling and entanglement', objective: 'Predict simple results for three effects with no everyday counterpart.',
        reading: [
          'A spin measurement gives only up or down. Measuring one direction erases what you knew about another. At a thin barrier, the wave shrinks but does not vanish, so a particle can be found on the far side with the energy it had.',
          'Two entangled particles share one state. Each result alone is random, but together they fit perfectly. No message can be sent this way.'
        ],
        example: 'Of 1000 atoms that are “up”, 500 come out “right” of a horizontal box. Measured vertically again, 250 of those are “down”.',
        practice: 'Every extra 0.1 nm of a barrier makes tunnelling ten times less likely. How much less likely is it when the barrier becomes 0.3 nm thicker?',
        solution: 'Three steps of ten: 10 × 10 × 10 = 1000 times less likely.',
        question: 'Which change makes tunnelling less likely?',
        options: ['Making the barrier thicker.', 'Making the barrier thinner.', 'Using a lighter particle.'],
        answer: 0, explanation: 'The wave shrinks by the same factor in each step, so a thicker barrier leaves less of it on the far side.'
      }
    ]
  },
  {
    id: 'intermediate', level: 'Intermediate', title: 'States, Operators & Dynamics',
    pitch: 'Use operators and the Schrödinger equation to study wells, spin, atoms and entangled states.',
    prerequisites: 'Beginner-level quantum mechanics, complex numbers, basic matrices and introductory calculus.',
    outcome: 'Calculate measurement probabilities, solve standard model problems and apply a first-order approximation.',
    lessons: [
      {
        title: 'State vectors and bases', objective: 'Express a state in two orthonormal bases.',
        reading: [
          'A ket is a vector in a complex inner-product space. In an orthonormal basis, its coefficients are projections onto the basis vectors. Changing basis changes the coefficients while the underlying state stays the same.',
          'For a spin-½ system, the Z basis has |0⟩ and |1⟩. The X basis consists of |+⟩ = (|0⟩ + |1⟩)/√2 and |−⟩ = (|0⟩ − |1⟩)/√2.'
        ],
        example: 'Adding |+⟩ and |−⟩ cancels their |1⟩ components. Dividing their sum by √2 gives |0⟩.',
        practice: 'Write |1⟩ as a linear combination of |+⟩ and |−⟩.',
        solution: "|1⟩ = (|+⟩ − |−⟩)/√2. Subtracting cancels |0⟩ and leaves √2|1⟩ before dividing.",
        question: 'What is the probability of obtaining |+⟩ when measuring |0⟩ in the X basis?',
        options: ['0', '1/2', '1'],
        answer: 1, explanation: 'The coefficient ⟨+|0⟩ is 1/√2, whose squared magnitude is 1/2.'
      },
      {
        title: 'Observables and expectation values', objective: 'Separate possible outcomes from their average.',
        reading: [
          'A quantum observable is represented by a Hermitian operator. A projective measurement returns an eigenvalue, with probabilities determined by the projections of the state onto the eigenspaces.',
          'The expectation value is the average of many measurements on identically prepared systems. It can fall between eigenvalues and need not be an outcome of any individual run.'
        ],
        example: 'If spin measurements return +ℏ/2 with probability 3/4 and −ℏ/2 with probability 1/4, their expectation value is ℏ/4.',
        practice: 'For a Z measurement with outcomes +1 and −1, compute the expectation value if P(+1) = 0.2.',
        solution: "Multiply each outcome by its probability and add. (+1)(0.2) + (−1)(0.8) = −0.6.",
        question: 'Can an expectation value lie between the only two possible measurement outcomes?',
        options: ['Yes, when both outcomes have nonzero probability.', 'No, it must equal an eigenvalue.', 'Only if the observable is non-Hermitian.'],
        answer: 0, explanation: 'The expectation value is a weighted average, even when each shot returns just one eigenvalue.'
      },
      {
        title: 'Time evolution and phase', objective: 'Describe how energy eigenstates change in time.',
        reading: [
          'The time-dependent Schrödinger equation relates the change of the state to the Hamiltonian. For a time-independent Hamiltonian, a component with energy E gets the phase factor exp(−iEt/ℏ).',
          'A common phase applied to every component has no effect on measurement probabilities. A relative phase between components can matter when the state is measured in a different basis.'
        ],
        example: 'In a superposition of energies E₁ and E₂, the phase of the second component relative to the first evolves by −(E₂ − E₁)t/ℏ.',
        practice: 'Calculate the first positive time at which two components with energy gap ΔE gain a relative phase of π in magnitude.',
        solution: "The relative phase accumulates in magnitude at rate ΔE/ℏ. Set ΔEt/ℏ = π to get t = πℏ/ΔE.",
        question: 'What determines the rate of change of the relative phase?',
        options: ['The number of measurements.', 'The sum of the two energies.', 'The energy difference.'],
        answer: 2, explanation: 'Dividing one phase factor by the other cancels the common part and leaves the energy difference.'
      },
      {
        title: 'Spin and incompatible measurements', objective: 'Predict the result of changing spin-measurement axes.',
        reading: [
          'Spin operators for different axes generally do not commute. A spin state with a definite Z result is a superposition of the two X outcomes.',
          'After an ideal projective X measurement, the state is in the corresponding X eigenstate. Measuring along Z now gives two possible results, even if the original preparation had a definite Z value.'
        ],
        example: 'Starting with |0⟩, an X-basis measurement yields |+⟩ or |−⟩. Either post-measurement state gives 0 and 1 with equal probability in Z.',
        practice: 'Draw a three-step sequence that prepares Z-up, measures X, and measures Z again. Write the probabilities down for both branches.',
        solution: "The X measurement yields each branch with probability 1/2. Each branch gives Z-up with probability 1/2, so the total is (1/2)(1/2) + (1/2)(1/2) = 1/2.",
        question: 'After preparing Z-up and then measuring X, what is the probability of Z-up on the final Z measurement?',
        options: ['1', '1/2', '0'],
        answer: 1, explanation: 'Each of the possible X eigenstates has overlap squared of 1/2 with Z-up.'
      }
    ]
  },
  {
    id: 'advanced', level: 'Advanced', title: 'Quantum Systems & Approximations',
    pitch: 'Study perturbation theory, scattering, path integrals and open quantum systems.',
    prerequisites: 'Beginner- and Intermediate-level quantum mechanics, linear algebra, differential equations and basic Fourier methods.',
    outcome: 'Choose approximation methods, analyze reduced states and explain how scattering and path integrals describe dynamics.',
    lessons: [
      {
        title: 'Tensor products and entanglement', objective: 'Distinguish product states from entangled pure states.',
        reading: [
          'The state space of a composite system is the tensor product of its subsystem spaces. A pure state is separable when it factors as a single tensor product of subsystem states.',
          'For the Bell state (|00⟩ + |11⟩)/√2, no such factorization exists. Measuring both systems in Z gives correlated outcomes, while each individual outcome is unbiased.'
        ],
        example: '|0⟩ ⊗ |+⟩ = (|00⟩ + |01⟩)/√2 is a product state because the first system is always |0⟩.',
        practice: 'Arrange the Bell amplitudes into a 2×2 matrix with subsystem A indexing the rows. Compare its rank with the rank of a nonzero product state.',
        solution: "The coefficient matrix is diagonal with entries 1/√2 and 1/√2. Its rank is two. For a product state the matrix is an outer product of two coefficient vectors and has rank one.",
        question: 'Which amplitude matrix rank indicates an entangled pure state for two qubits?',
        options: ['0', '1', '2'],
        answer: 2, explanation: 'A factorized state gives an outer product, which has rank one. Rank two rules out factorization.'
      },
      {
        title: 'Density matrices and partial trace', objective: 'Find the reduced state of one subsystem.',
        reading: [
          'A pure state |ψ⟩ is represented by the density matrix |ψ⟩⟨ψ|. A statistical mixture is represented by a weighted sum of such matrices. Both are positive matrices with unit trace.',
          'The partial trace over subsystem B produces the state needed to predict measurements on A alone. A globally pure state can give a mixed reduced state when the subsystems are entangled.'
        ],
        example: 'Tracing out one qubit of (|00⟩ + |11⟩)/√2 leaves I/2. The cross terms vanish because ⟨0|1⟩ = 0.',
        practice: 'Write the four outer-product terms of the Bell-state density matrix. Apply the partial trace to each term separately.',
        solution: "Trace over the second ket and bra in each term. The |00⟩⟨00| and |11⟩⟨11| terms leave |0⟩⟨0| and |1⟩⟨1|. The off-diagonal terms vanish. The factor 1/2 gives I/2.",
        question: 'What is the purity Tr(ρ²) of the single-qubit state ρ = I/2?',
        options: ['1', '1/2', '0'],
        answer: 1, explanation: 'ρ² = I/4 and the identity on a qubit has trace two, giving purity 1/2.'
      },
      {
        title: 'First-order perturbation theory', objective: 'Estimate an energy shift from a weak potential.',
        reading: [
          'For H = H₀ + λV and an isolated, nondegenerate unperturbed eigenstate |n⟩, the term linear in λ in the energy is λ⟨n|V|n⟩.',
          'This approximation is useful when the perturbation couples the selected state weakly compared with relevant energy gaps. At a degeneracy, one must first resolve the perturbation within the degenerate subspace.'
        ],
        example: 'For a parity eigenstate and an odd perturbation in a symmetric domain, the expectation of V vanishes. The leading nonzero energy change may appear at higher order.',
        practice: 'Consider adding a constant potential c to every point in a well. Calculate the first-order energy change for each normalized state.',
        solution: "For a constant potential c, the expectation value is c⟨n|n⟩ = c. Every energy is shifted by c, exactly in this case.",
        question: 'Which matrix element gives the first-order shift for an isolated state |n⟩?',
        options: ['λ⟨n|V|n⟩', 'λ⟨n|H₀|n⟩', 'λ Tr(V)'],
        answer: 0, explanation: 'The linear correction is the expectation value of the perturbation in the unperturbed eigenstate.'
      },
      {
        title: 'Identical particles and capstone', objective: 'Use exchange symmetry to construct two-particle states.',
        reading: [
          'Exchanging two identical bosons preserves the total state vector, while exchanging two identical fermions changes its sign. The exchange condition applies to the total state, including spin.',
          'For orthogonal single-particle states a and b, the symmetric and antisymmetric two-particle combinations are proportional to |a⟩|b⟩ ± |b⟩|a⟩. Setting a = b makes the antisymmetric combination vanish.'
        ],
        example: 'Two spin-½ fermions can share a spatial orbital if their spin state is antisymmetric. They cannot share the same complete single-particle state.',
        practice: 'Normalize the symmetric and antisymmetric combinations for a ≠ b, then take a = b and explain which combination survives.',
        solution: "For orthogonal a and b, use 1/√2 for either sign. As an algebraic substitution, a = b cancels the antisymmetric expression. The symmetric expression is proportional to |a⟩|a⟩, which is already normalized.",
        question: 'What happens to the antisymmetric expression when both complete single-particle states are identical?',
        options: ['Its norm doubles.', 'It becomes symmetric.', 'It vanishes.'],
        answer: 2, explanation: 'The two terms become identical with opposite signs and cancel.'
      }
    ]
  }
];

const learningResources = [
  { level: 'Beginner', title: 'Essence of Linear Algebra', provider: '3Blue1Brown', url: 'https://www.3blue1brown.com/topics/linear-algebra', description: 'Review vectors, matrices, basis changes, and eigenvectors visually.' },
  { level: 'Beginner', title: 'Quantum Physics I', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/', description: 'Lectures and problem sets on wave mechanics and one-dimensional potentials.' },
  { level: 'Intermediate', title: 'Quantum Physics II', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/8-05-quantum-physics-ii-fall-2013/', description: 'Study quantum formalism, spin, and angular momentum.' },
  { level: 'Intermediate', title: 'PhET Interactive Simulations', provider: 'University of Colorado Boulder', url: 'https://phet.colorado.edu/en/simulations/filter?subjects=physics', description: 'Explore wave interference and other physics concepts with interactive simulations.' },
  { level: 'Advanced', title: 'Quantum Physics III', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/8-06-quantum-physics-iii-spring-2018/', description: 'Work through perturbation theory and the physics of identical particles.' }
];
