import type { SubjectKnowledge } from '../types'

export const physicalSciencesKnowledge: SubjectKnowledge = {
  subject: 'Physical Sciences',
  topics: [
    {
      id: 'ps-newtons',
      title: 'Newton’s laws of motion',
      keywords: ['newtons', 'force', 'forces', 'newtons laws', 'f=ma', 'friction', 'normal force', 'free body diagram', 'acceleration', 'inertia'],
      explanation: 'First law: objects keep their velocity unless a net force acts (inertia). Second law: Fnet = ma — acceleration is proportional to net force and inversely proportional to mass. Third law: every action has an equal and opposite reaction on a different body. Exams ask you to draw free-body diagrams and apply Fnet = ma on horizontal planes, slopes and lifts.',
      simpler: 'Push something and it speeds up — F = ma. Nothing pushes it, it keeps doing what it was doing. And whatever you push pushes back on you.',
      example: 'A 5 kg box accelerates at 2 m/s²: Fnet = 5 × 2 = 10 N. If friction is 4 N, the applied force must be 10 + 4 = 14 N.',
      quiz: [
        { question: 'Fnet = ma is Newton’s:', options: ['First law', 'Second law', 'Third law', 'Law of gravitation'], answerIndex: 1, explanation: 'The second law links net force, mass and acceleration.' },
        { question: 'Friction always acts:', options: ['In the direction of motion', 'Opposite to the direction of motion', 'Upwards', 'Downwards'], answerIndex: 1, explanation: 'Friction opposes sliding — it points against the motion (or tendency to move).' },
        { question: 'Newton’s third law forces act on:', options: ['The same object', 'Two different objects', 'Only stationary objects', 'Only moving objects'], answerIndex: 1, explanation: 'Action and reaction pairs always act on different bodies — they never cancel on one object.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'ps-momentum',
      title: 'Momentum and impulse',
      keywords: ['momentum', 'impulse', 'collision', 'conservation', 'elastic', 'inelastic', 'p=mv', 'fnet delta t'],
      explanation: 'Momentum p = mv is conserved in every isolated collision: total p before = total p after. Impulse J = Fnet·Δt = Δp — the same force over a longer time means a smaller force, which is why airbags work. In elastic collisions kinetic energy is also conserved; in inelastic ones it is not.',
      simpler: 'Mass times speed is momentum, and in a crash the total momentum never changes — it just moves between the objects.',
      example: 'A 2 kg trolley at 3 m/s hits a stationary 1 kg trolley and they stick: 2(3) = (2+1)v, so v = 6 ÷ 3 = 2 m/s.',
      quiz: [
        { question: 'The unit of momentum is:', options: ['N', 'kg·m/s', 'J', 'W'], answerIndex: 1, explanation: 'p = mv, so kilogram metres per second.' },
        { question: 'In an isolated system, total momentum:', options: ['Increases', 'Decreases', 'Is conserved', 'Becomes zero'], answerIndex: 2, explanation: 'Conservation of momentum is the core exam rule for collisions.' },
        { question: 'Airbags reduce injury because they:', options: ['Reduce Δp', 'Increase the contact time, reducing force', 'Increase momentum', 'Reduce mass'], answerIndex: 1, explanation: 'Same change in momentum over more time means a smaller force on the person.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'ps-projectile',
      title: 'Vertical projectile motion',
      keywords: ['projectile', 'gravity', 'free fall', 'kinematics', 'equations of motion', 'velocity', 'displacement', '9.8', 'thrown', 'dropped'],
      explanation: 'Objects moving vertically have constant acceleration g = 9.8 m/s² downward. Use the equations: v = u + at, s = ut + ½at², v² = u² + 2as. Choose a positive direction first — velocity, displacement and acceleration are signed. At maximum height v = 0 momentarily.',
      simpler: 'Gravity pulls everything down at 9.8 m/s every second. Sign the directions, plug u, a and t into the three motion equations, and solve.',
      example: 'A ball dropped (u = 0) falls 3 s: v = 0 + 9.8×3 = 29.4 m/s down, and s = ½×9.8×9 = 44.1 m down.',
      quiz: [
        { question: 'At maximum height, an object’s velocity is:', options: ['9.8 m/s', 'Zero', 'Maximum', 'Negative'], answerIndex: 1, explanation: 'The object stops moving up for an instant before falling — v = 0 but a is still g.' },
        { question: 'Gravitational acceleration near Earth’s surface is:', options: ['9.8 m/s²', '10 m', '6.7 m/s²', '0'], answerIndex: 0, explanation: 'g = 9.8 m/s² downward — use it for all free-fall problems.' },
        { question: 'v² = u² + 2as is used when:', options: ['Time is known', 'Time is unknown', 'Velocity is zero', 'Mass is given'], answerIndex: 1, explanation: 'This equation links velocities and displacement without needing time.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'ps-organic',
      title: 'Organic chemistry',
      keywords: ['organic', 'alkane', 'alkene', 'alkyne', 'functional group', 'homologous', 'isomer', 'iupac', 'esterification', 'hydrocarbon'],
      explanation: 'Organic molecules are carbon-based. Alkanes have single bonds (CₙH₂ₙ₊₂), alkenes a double bond (CₙH₂ₙ), alkynes a triple bond (CₙH₂ₙ₋₂). Name them by IUPAC: longest chain, number the functional group lowest, name substituents. Structural isomers share a molecular formula but differ in arrangement. Key reactions: combustion, substitution, addition, elimination and esterification.',
      simpler: 'Carbon chains named by length (meth-, eth-, prop-…) plus the bond type (-ane, -ene, -yne). Count the longest chain, number from the end nearest the functional group.',
      example: 'CH₃CH=CHCH₃ is but-2-ene: four carbons (but-), double bond starting at carbon 2, alkene ending -ene.',
      quiz: [
        { question: 'The general formula of alkenes is:', options: ['CₙH₂ₙ₊₂', 'CₙH₂ₙ', 'CₙH₂ₙ₋₂', 'CₙHₙ'], answerIndex: 1, explanation: 'One double bond removes two hydrogens from the alkane formula.' },
        { question: 'Isomers have the same:', options: ['Structure', 'Molecular formula', 'Boiling point', 'Name'], answerIndex: 1, explanation: 'Same atoms, different arrangement — that is what defines isomers.' },
        { question: 'Esterification reacts an alcohol with:', options: ['An alkane', 'A carboxylic acid', 'Water', 'An alkene'], answerIndex: 1, explanation: 'Alcohol + carboxylic acid → ester + water.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'ps-moles',
      title: 'Moles and stoichiometry',
      keywords: ['moles', 'mole', 'molar mass', 'stoichiometry', 'n=m', 'avogadro', 'concentration', 'limiting reagent'],
      explanation: 'The mole links mass to particles: n = m/M (mass ÷ molar mass). Concentration c = n/V, and at STP gas volume = n × 22.4 dm³. Balanced equations give mole ratios — convert everything to moles, compare with the ratio to find the limiting reagent, then convert back to the asked quantity.',
      simpler: 'Chemists count atoms in giant packets called moles. Mass ÷ molar mass tells you how many packets you have; the equation tells you how they swap.',
      example: '10 g of CaCO₃ (M = 100 g/mol): n = 10 ÷ 100 = 0.1 mol — about 6.02×10²² formula units.',
      quiz: [
        { question: 'n = m ÷ M means:', options: ['Moles = mass × molar mass', 'Moles = mass ÷ molar mass', 'Mass = moles ÷ molar mass', 'Molar mass = moles × mass'], answerIndex: 1, explanation: 'Divide the mass you have by how much one mole weighs.' },
        { question: '1 mol contains approximately:', options: ['6.02 × 10²³ particles', '22.4 particles', '1.6 × 10⁻¹⁹ particles', '12 particles'], answerIndex: 0, explanation: 'Avogadro’s number — 6.02 × 10²³.' },
        { question: 'Concentration c =', options: ['V ÷ n', 'n ÷ V', 'm ÷ M', 'n × V'], answerIndex: 1, explanation: 'Moles of solute per dm³ of solution: c = n/V.' },
      ],
      needsEducatorReview: true,
    },
  ],
}
