import type { SubjectKnowledge } from '../types'

export const mathematicsKnowledge: SubjectKnowledge = {
  subject: 'Mathematics',
  topics: [
    {
      id: 'math-functions',
      title: 'Functions and graphs',
      keywords: ['functions', 'quadratic', 'parabola', 'hyperbola', 'exponential graph', 'domain', 'range', 'inverse', 'turning point', 'asymptote'],
      explanation: 'A function gives exactly one output for every input. In Matric you work mainly with parabolas (y = a(x − p)² + q), hyperbolas (y = a/(x − p) + q), and exponential graphs (y = a·b^(x − p) + q). Learn to read the turning point, intercepts, asymptotes, domain and range, and to sketch inverse functions by reflecting in the line y = x.',
      simpler: 'A function is a rule: put in x, get out one y. The shape (parabola, hyperbola, exponential) tells you the story — turning point for parabolas, asymptotes for hyperbolas and exponentials.',
      example: 'For y = 2(x − 1)² − 8: turning point is (1; −8), axis of symmetry x = 1, y-intercept is 2(0−1)² − 8 = −6, and the domain is all real numbers while the range is y ≥ −8.',
      quiz: [
        { question: 'For y = a(x − p)² + q, the turning point is:', options: ['(p; q)', '(−p; q)', '(q; p)', '(a; q)'], answerIndex: 0, explanation: 'In turning-point form, p shifts the graph horizontally and q vertically, so the turning point is (p; q).' },
        { question: 'The inverse of a function is found by:', options: ['Reflecting in the x-axis', 'Swapping x and y', 'Multiplying by −1', 'Squaring both sides'], answerIndex: 1, explanation: 'An inverse swaps inputs and outputs, so you interchange x and y and solve for y.' },
        { question: 'y = a/(x − p) + q has a horizontal asymptote at:', options: ['x = p', 'y = q', 'y = 0', 'x = q'], answerIndex: 1, explanation: 'The +q shifts the whole hyperbola up by q, so the horizontal asymptote is y = q.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'math-sequences',
      title: 'Sequences and series',
      keywords: ['sequences', 'series', 'arithmetic', 'geometric', 'common difference', 'common ratio', 'nth term', 'sigma', 'sum to infinity'],
      explanation: 'Arithmetic sequences add a constant difference d (Tₙ = a + (n−1)d); geometric sequences multiply by a constant ratio r (Tₙ = a·rⁿ⁻¹). You must find terms, sums (Sₙ = n/2[2a + (n−1)d] and Sₙ = a(rⁿ−1)/(r−1)) and, for −1 < r < 1, the sum to infinity S∞ = a/(1−r).',
      simpler: 'Arithmetic = keep adding the same number. Geometric = keep multiplying by the same number. Series just means adding the terms up.',
      example: 'For 5; 9; 13; 17; … the difference d = 4, so Tₙ = 5 + (n−1)·4 = 4n + 1. The 20th term is 4(20) + 1 = 81.',
      quiz: [
        { question: 'In 3; 7; 11; 15; … the common difference is:', options: ['3', '4', '7', '21'], answerIndex: 1, explanation: '7 − 3 = 4, and each step adds 4.' },
        { question: 'S∞ exists only when:', options: ['r > 1', 'r = 0', '−1 < r < 1', 'a < 1'], answerIndex: 2, explanation: 'The terms must shrink toward zero, which only happens when the ratio is between −1 and 1.' },
        { question: 'Tₙ = a·rⁿ⁻¹ describes a:', options: ['Arithmetic sequence', 'Geometric sequence', 'Quadratic sequence', 'Fibonacci sequence'], answerIndex: 1, explanation: 'Multiplying by r each time is the signature of a geometric sequence.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'math-calculus',
      title: 'Differential calculus',
      keywords: ['calculus', 'differentiation', 'derivative', 'first principles', 'tangent', 'stationary point', 'rate of change', 'cubic'],
      explanation: 'Differentiation finds the instantaneous rate of change — the gradient of the tangent. The power rule says d/dx(xⁿ) = n·xⁿ⁻¹. You must also differentiate from first principles using f′(x) = lim[h→0] (f(x+h) − f(x))/h, find tangent equations, and locate stationary points where f′(x) = 0.',
      simpler: 'Differentiation tells you how fast the graph is climbing at one exact point — the slope of the tangent line.',
      example: 'If f(x) = 3x² − 4x + 1, then f′(x) = 6x − 4. The stationary point is where 6x − 4 = 0, so x = 2/3 and f(2/3) = −1/3.',
      quiz: [
        { question: 'd/dx (x³) =', options: ['x²', '3x²', '3x³', 'x⁴/4'], answerIndex: 1, explanation: 'The power rule brings the exponent down and subtracts one: 3x².' },
        { question: 'A stationary point occurs where:', options: ['f(x) = 0', 'f′(x) = 0', 'x = 0', 'f′(x) > 0'], answerIndex: 1, explanation: 'The gradient is zero at stationary points — the tangent is horizontal there.' },
        { question: 'The gradient of the tangent to f at x = 2 is:', options: ['f(2)', 'f′(2)', '(f(2) − f(0))/2', 'f″(2)'], answerIndex: 1, explanation: 'The derivative evaluated at a point is exactly the tangent gradient there.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'math-trigonometry',
      title: 'Trigonometry',
      keywords: ['trigonometry', 'trig', 'sine', 'cosine', 'tangent', 'identities', 'compound angles', 'sine rule', 'cosine rule', '2d 3d'],
      explanation: 'Grade 12 trig covers identities (sin²θ + cos²θ = 1 and tanθ = sinθ/cosθ), reduction formulae for angles like 180°−θ, compound and double angle formulae, solving trig equations with general solutions, and the sine, cosine and area rules for non-right-angled triangles including 2D/3D problems.',
      simpler: 'Trig is about linking angles and side lengths. Identities let you rewrite expressions, and the sine/cosine rules solve any triangle, not just right-angled ones.',
      example: 'Solve 2sinθ = 1 for θ ∈ [0°; 360°]: sinθ = ½, so θ = 30° or θ = 180° − 30° = 150°.',
      quiz: [
        { question: 'sin²θ + cos²θ equals:', options: ['0', '1', 'tanθ', '2'], answerIndex: 1, explanation: 'This is the fundamental Pythagorean identity — always 1.' },
        { question: 'sin(180° − θ) =', options: ['−sinθ', 'sinθ', 'cosθ', '−cosθ'], answerIndex: 1, explanation: 'In the second quadrant sine stays positive: sin(180° − θ) = sinθ.' },
        { question: 'The cosine rule is used when you have:', options: ['Two angles and a side', 'Three sides', 'A right angle only', 'Only the area'], answerIndex: 1, explanation: 'With three sides (or two sides and the included angle) you need the cosine rule.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'math-probability',
      title: 'Probability',
      keywords: ['probability', 'chance', 'venn', 'independent', 'mutually exclusive', 'tree diagram', 'counting principle', 'factorial'],
      explanation: 'Probability = favourable outcomes ÷ total outcomes. Key rules: P(A or B) = P(A) + P(B) − P(A and B); mutually exclusive events have P(A and B) = 0; independent events satisfy P(A and B) = P(A)·P(B). The counting principle, factorials and arrangements with/without repetition complete the topic.',
      simpler: 'Probability is a fraction: what you want ÷ everything that could happen. "And" usually means multiply (independent), "or" usually means add.',
      example: 'A bag has 4 red and 6 blue balls. P(red then blue without replacement) = 4/10 × 6/9 = 24/90 = 4/15.',
      quiz: [
        { question: 'If A and B are mutually exclusive, P(A and B) =', options: ['P(A)·P(B)', '0', '1', 'P(A) + P(B)'], answerIndex: 1, explanation: 'Mutually exclusive means they cannot happen together — zero overlap.' },
        { question: 'P(A or B) = P(A) + P(B) −', options: ['P(A and B)', 'P(A)·P(B)', '1', 'P(not A)'], answerIndex: 0, explanation: 'You subtract the overlap so it is not counted twice.' },
        { question: 'The letters of CAT can be arranged in:', options: ['3 ways', '6 ways', '9 ways', '27 ways'], answerIndex: 1, explanation: '3! = 3 × 2 × 1 = 6 arrangements.' },
      ],
      needsEducatorReview: true,
    },
  ],
}
