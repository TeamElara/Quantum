'use strict';

const dailyCourses = {};
const lectureMedia = {};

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
    prerequisites: 'School algebra. No calculus required.',
    outcome: 'Explain interference, quantum measurement and discrete energy levels, and recognize them in real devices.',
    lessons: [
      {
        title: 'Waves and interference', objective: 'Predict where waves reinforce or cancel.',
        reading: [
          'In a two-path experiment, amplitudes add before you calculate a probability. If the amplitudes arriving at a point have the same phase, they reinforce. If they have equal magnitude and opposite phase, they cancel.',
          'An interference pattern builds up from many individual detections. A single detection is localized, while the pattern of many detections reflects the wave-like behavior of the amplitudes.'
        ],
        example: 'If the two amplitudes at one point are a and −a, the total amplitude is zero. The Born rule then gives zero probability density at that point.',
        practice: 'Sketch two identical waves. Shift one by half a wavelength and draw their sum over one period.',
        solution: "A half-wavelength shift inverts the wave at every point. Crests line up with troughs, so the sum is a flat line at zero.",
        question: 'What happens when equal amplitudes have opposite phase?',
        options: ['Their sum is zero.', 'Their probabilities add first.', 'Their amplitude doubles.'],
        answer: 0, explanation: 'Amplitudes add first. Equal terms with opposite signs sum to zero.'
      },
      {
        title: 'Probability and measurement', objective: 'Turn amplitudes into probabilities and normalize a state.',
        reading: [
          'The wavefunction ψ describes probability amplitudes. In position space, |ψ(x)|² is a probability density. The probability of detecting a particle in an interval is the area under this density over that interval.',
          'For a finite set of orthogonal outcomes, square the magnitude of each amplitude and add the results. A normalized state has a total probability of one.'
        ],
        example: 'For amplitudes 3/5 and 4/5 in an orthonormal basis, the probabilities are 9/25 and 16/25. Together they sum to 1.',
        practice: 'For two equally likely outcomes, write a pair of equal, positive amplitudes that makes the total probability 1.',
        solution: "Use amplitudes 1/√2 and 1/√2. Each squares to 1/2, so their probabilities sum to one.",
        question: 'What probability goes with an amplitude of 1/2?',
        options: ['1/2', '1/4', '1'],
        answer: 1, explanation: 'The Born rule uses the square of the magnitude. (1/2)² = 1/4.'
      },
      {
        title: 'A particle in a box', objective: 'Use boundary conditions to explain discrete energy levels.',
        reading: [
          'In an infinite square well, the wavefunction vanishes at the two walls. Only standing waves with an integer number of half-wavelengths fit between them. Each allowed wave has a corresponding energy.',
          'For a box of length L, the energies are Eₙ = n²π²ℏ²/(2mL²), with n starting at 1. The lowest energy is positive because a constant nonzero wave cannot satisfy both boundary conditions.'
        ],
        example: 'For the same particle in the same box, E₂ = 4E₁ and E₃ = 9E₁.',
        practice: 'Sketch the first three standing waves and count their interior nodes. Compare the number of nodes with n.',
        solution: "The first three states have zero, one, and two interior nodes. For ψₙ(x) proportional to sin(nπx/L), the interior zeros are at x = kL/n for k = 1 through n − 1.",
        question: 'What happens to E₁ when the box length doubles?',
        options: ['It doubles.', 'It is cut in half.', 'It becomes one quarter as large.'],
        answer: 2, explanation: 'The energy is proportional to 1/L², so doubling L divides E₁ by four.'
      },
      {
        title: 'Tunneling and review', objective: 'Explain why a finite barrier can transmit a particle.',
        reading: [
          'At a finite barrier, a wavefunction can extend into the classically forbidden region. When the particle energy is below the barrier, the wave typically decays inside the barrier. A nonzero transmitted amplitude can remain on the far side.',
          'For the same incident energy and barrier height, increasing barrier width generally suppresses tunneling in the simple rectangular barrier model. This makes tunneling sensitive to changes in distance.'
        ],
        example: 'Compare two rectangular barriers with equal height. The wider barrier gives the decaying amplitude more room to fall before reaching the far wall.',
        practice: 'Draw a narrow and a wide barrier. Sketch the wave amplitude through each, then write one sentence connecting the transmitted amplitude to detection probability.',
        solution: "The amplitude decays across both barriers, with more decay over the wider one. At the same incident energy, a smaller transmitted amplitude gives a smaller transmission probability.",
        question: 'Which change generally reduces below-barrier transmission?',
        options: ['Making the barrier wider.', 'Making the barrier narrower.', 'Measuring the incident particle more precisely.'],
        answer: 0, explanation: 'A wider barrier gives the wavefunction more distance to decay, reducing transmission in this model.'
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
