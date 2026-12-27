'use strict';

// Chapter titles and topics follow the supplied course outline. Numbers restart in each level.
const chapterPlan = {
  beginner: [
    {
      title: "Starting from zero",
      first: 1, last: 4,
      topics: [
        "Very small numbers and units",
        "Speed, momentum and energy",
        "Waves",
        "Light and colour",
        "What atoms are made of",
        "Probability and averages",
        "How to read the symbols",
      ],
    },
    {
      title: "Why classical physics was not enough",
      first: 5, last: 7,
      topics: [
        "The classical picture",
        "Blackbody radiation and Planck’s quantum",
        "The photoelectric effect",
        "Photons carry momentum",
        "Atomic spectra and the Bohr model",
      ],
    },
    {
      title: "Waves and particles",
      first: 8, last: 11,
      topics: [
        "What waves do",
        "Matter waves",
        "The double-slit experiment",
        "Finding out which slit",
        "Complementarity",
      ],
    },
    {
      title: "Quantum states and probability",
      first: 12, last: 15,
      topics: [
        "The quantum state",
        "Superposition",
        "The Born rule",
        "Why amplitudes matter",
        "Measurement",
        "Averages",
      ],
    },
    {
      title: "The uncertainty principle",
      first: 16, last: 18,
      topics: [
        "Position and momentum",
        "The relation",
        "What it does not mean",
        "Why atoms do not collapse",
        "Zero-point energy",
      ],
    },
    {
      title: "Energy levels and atoms",
      first: 19, last: 21,
      topics: [
        "Confinement creates levels",
        "Jumping between levels",
        "Orbitals replace orbits",
        "Quantum numbers",
        "Pauli’s principle and the periodic table",
      ],
    },
    {
      title: "Spin, tunnelling and entanglement",
      first: 22, last: 25,
      topics: [
        "Spin",
        "Spin measurements in different directions",
        "Quantum tunnelling",
        "Tunnelling in nature",
        "Entanglement",
        "What entanglement proves, and what it cannot do",
      ],
    },
    {
      title: "Quantum mechanics around us",
      first: 26, last: 28,
      topics: [
        "Lasers and LEDs",
        "Semiconductors and transistors",
        "MRI scanners",
        "Microscopes that see atoms",
        "Quantum computing and sensing",
      ],
    },
  ],
  intermediate: [
    {
      title: "Start here: prerequisites and Beginner revision",
      first: 1, last: 3,
      topics: [
        "What you must know before starting",
        "Revision: the experiments that started it",
        "Revision: states, amplitudes and measurement",
        "Revision: uncertainty and confinement",
        "Revision: atoms",
        "Revision: spin, tunnelling and entanglement",
        "The maths you need",
      ],
    },
    {
      title: "The mathematical toolkit",
      first: 4, last: 6,
      topics: [
        "Complex numbers and phases",
        "State vectors and inner products",
        "Bases and completeness",
        "Operators and Hermitian operators",
        "Eigenvalue problems",
      ],
    },
    {
      title: "The postulates and the Schrödinger equation",
      first: 7, last: 9,
      topics: [
        "The postulates",
        "The time-dependent Schrödinger equation",
        "Stationary states",
        "Boundary conditions",
        "Conservation of probability",
        "Expectation values and Ehrenfest’s theorem",
      ],
    },
    {
      title: "One-dimensional problems",
      first: 10, last: 12,
      topics: [
        "The free particle and wave packets",
        "The infinite square well",
        "The finite square well",
        "The potential step",
        "The barrier and tunnelling",
        "The delta-function well",
      ],
    },
    {
      title: "The harmonic oscillator",
      first: 13, last: 14,
      topics: [
        "Why it matters",
        "Energy levels",
        "The ladder method",
        "The wavefunctions",
        "Coherent states",
      ],
    },
    {
      title: "Observables, commutators and uncertainty",
      first: 15, last: 16,
      topics: [
        "Commutators",
        "Compatible observables",
        "The general uncertainty relation",
        "Conserved quantities",
        "Energy and time",
      ],
    },
    {
      title: "Angular momentum and spin",
      first: 17, last: 19,
      topics: [
        "The algebra",
        "Spherical harmonics",
        "Spin one-half",
        "The Bloch sphere",
        "Spin in a magnetic field",
        "Adding angular momenta",
      ],
    },
    {
      title: "The hydrogen atom",
      first: 20, last: 21,
      topics: [
        "Separating the problem",
        "The radial equation",
        "Energies and wavefunctions",
        "Where the electron is",
        "Degeneracy",
        "Transitions and selection rules",
      ],
    },
    {
      title: "Identical particles",
      first: 22, last: 23,
      topics: [
        "Exchange symmetry",
        "Building the states",
        "The exchange effect",
        "Helium",
        "Fermi gases",
        "Bose–Einstein condensation",
      ],
    },
    {
      title: "Two-particle states, entanglement and qubits",
      first: 24, last: 26,
      topics: [
        "Combining two systems",
        "Product states and entangled states",
        "The Bell states",
        "Measuring one half of a pair",
        "A short proof of Bell’s theorem",
        "Qubits and gates",
      ],
    },
    {
      title: "First approximations and real systems",
      first: 27, last: 28,
      topics: [
        "First-order perturbation theory",
        "The variational idea",
        "Two coupled levels",
        "Light and two-level atoms",
        "Electrons in crystals",
      ],
    },
  ],
  advanced: [
    {
      title: "Start here: prerequisites and full revision",
      first: 1, last: 4,
      topics: [
        "What you must know before starting",
        "Beginner revision: the core ideas",
        "Intermediate revision: the formal rules",
        "Intermediate revision: the solved systems",
        "Intermediate revision: commutators and angular momentum",
        "Intermediate revision: many particles and approximations",
        "The maths you need",
      ],
    },
    {
      title: "The formal structure",
      first: 5, last: 6,
      topics: [
        "Position and momentum representations",
        "The time-evolution operator",
        "Schrödinger and Heisenberg pictures",
        "Symmetries and generators",
        "The density operator",
      ],
    },
    {
      title: "Approximation methods for stationary states",
      first: 7, last: 10,
      topics: [
        "Non-degenerate perturbation theory",
        "Degenerate perturbation theory",
        "Fine structure of hydrogen",
        "Zeeman and Stark effects",
        "The variational method",
        "The WKB approximation",
      ],
    },
    {
      title: "Time-dependent systems",
      first: 11, last: 13,
      topics: [
        "The interaction picture",
        "Rabi oscillations",
        "Fermi’s golden rule",
        "Emission and absorption of light",
        "Sudden and adiabatic changes",
        "Berry’s phase",
      ],
    },
    {
      title: "Rotations and angular momentum",
      first: 14, last: 16,
      topics: [
        "Rotation operators",
        "Rotation matrices",
        "Clebsch–Gordan coefficients",
        "Tensor operators and the Wigner–Eckart theorem",
        "Selection rules from symmetry",
      ],
    },
    {
      title: "Scattering theory",
      first: 17, last: 19,
      topics: [
        "Cross-sections and the scattering amplitude",
        "The Lippmann–Schwinger equation",
        "The Born approximation",
        "Partial waves and phase shifts",
        "The optical theorem",
        "Resonances",
      ],
    },
    {
      title: "Path integrals and electromagnetic fields",
      first: 20, last: 22,
      topics: [
        "The propagator",
        "The sum over paths",
        "The classical limit",
        "Link to statistical physics",
        "Charged particles and gauge symmetry",
        "The Aharonov–Bohm effect",
        "Landau levels",
      ],
    },
    {
      title: "Entanglement, open systems and measurement",
      first: 23, last: 25,
      topics: [
        "Reduced states and Schmidt decomposition",
        "EPR and Bell’s theorem",
        "No-cloning and no-signalling",
        "Generalised measurements",
        "Decoherence",
        "The Lindblad equation",
        "The measurement problem and interpretations",
      ],
    },
    {
      title: "Many particles, light and relativity",
      first: 26, last: 28,
      topics: [
        "Second quantisation",
        "Interacting many-body systems",
        "The quantised electromagnetic field",
        "The Klein–Gordon equation",
        "The Dirac equation",
        "Towards quantum field theory",
      ],
    },
  ],
};

function topicsForDay(chapter, day) {
  const days = chapter.last - chapter.first + 1;
  const offset = day - chapter.first;
  const start = Math.floor(offset * chapter.topics.length / days);
  const end = Math.floor((offset + 1) * chapter.topics.length / days);
  return { start, titles: chapter.topics.slice(start, end) };
}

// Courses with full written lectures leave out the one-line topic notes
function addChapterNotes(level, source, withTopics = true) {
  const blocks = source.trim().split(/\r?\n\s*\r?\n/);
  const chapters = chapterPlan[level];
  if (blocks.length !== chapters.length) throw new Error(`Incorrect chapter count for ${level}`);
  blocks.forEach((block, index) => {
    const chapter = chapters[index];
    const lines = block.split(/\r?\n/);
    const goal = lines.shift();
    const topicNotes = withTopics ? lines.splice(0, chapter.topics.length) : [];
    const [example, mistake, ...questions] = lines;
    const checks = questions.map(line => line.split(' ¦ '));
    if (!goal || !example || !mistake || checks.length !== 3 || checks.some(pair => pair.length !== 2 || pair.some(text => !text))) {
      throw new Error(`Incomplete ${level} chapter ${index + 1}`);
    }
    Object.assign(chapter, { goal, topicNotes, example, mistake, checks });
  });
}
