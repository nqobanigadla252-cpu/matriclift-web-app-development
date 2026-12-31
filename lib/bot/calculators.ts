// Offline step-by-step calculators, one set per subject.
// Each returns { title, steps } or null when the input isn't that calculation.

export type CalcResult = { title: string; steps: string[] }

const num = String.raw`[-+]?\d+(?:[.,]\d+)?`
const parseNum = (value: string) => Number(value.replace(',', '.'))
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0+$/, '').replace(/\.$/, ''))

function numbersIn(text: string) {
  return (text.match(new RegExp(num, 'g')) ?? []).map(parseNum)
}

function hasAny(text: string, words: string[]) {
  const lower = text.toLowerCase()
  return words.some((word) => lower.includes(word))
}

/* ---------------- Mathematics ---------------- */

function quadratic(input: string): CalcResult | null {
  const norm = input.toLowerCase().replace(/\s+/g, '')
  // x² or x^2 pattern, optionally "solve" etc. Extract coefficients a, b, c.
  if (!/x(\^2|²)/.test(norm)) return null
  const match = norm.match(/([-+]?\d*\.?\d*)x(?:\^2|²)([-+]?\d*\.?\d*)x?([-+]?\d+(?:\.\d+)?)?=?0?/)
  if (!match) return { title: 'Quadratic equation', steps: ['I can solve quadratics in the form ax² + bx + c = 0.', 'Try something like: x² − 5x + 6 = 0'] }
  const a = match[1] === '' || match[1] === '+' ? 1 : match[1] === '-' ? -1 : parseNum(match[1])
  const b = match[2] === '' || match[2] === '+' ? 1 : match[2] === '-' ? -1 : parseNum(match[2])
  const c = match[3] ? parseNum(match[3]) : 0
  const d = b * b - 4 * a * c
  const steps = [
    `Equation: ${fmt(a)}x² ${b < 0 ? '−' : '+'} ${fmt(Math.abs(b))}x ${c < 0 ? '−' : '+'} ${fmt(Math.abs(c))} = 0`,
    `a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}`,
    `Discriminant: Δ = b² − 4ac = (${fmt(b)})² − 4(${fmt(a)})(${fmt(c)}) = ${fmt(d)}`,
  ]
  if (d < 0) {
    steps.push('Δ < 0 → no real roots (the parabola never cuts the x-axis).')
  } else if (d === 0) {
    const x = -b / (2 * a)
    steps.push(`Δ = 0 → one repeated root: x = −b / 2a = ${fmt(x)}`)
  } else {
    const r = Math.sqrt(d)
    const x1 = (-b + r) / (2 * a)
    const x2 = (-b - r) / (2 * a)
    steps.push(`√Δ = ${fmt(r)}`, `x = (−b ± √Δ) / 2a`, `x₁ = (${fmt(-b)} + ${fmt(r)}) / ${fmt(2 * a)} = ${fmt(x1)}`, `x₂ = (${fmt(-b)} − ${fmt(r)}) / ${fmt(2 * a)} = ${fmt(x2)}`)
  }
  return { title: 'Quadratic equation', steps }
}

function sequence(input: string): CalcResult | null {
  const norm = input.toLowerCase()
  if (!hasAny(norm, ['arithmetic', 'geometric', 'sequence', 'nth term', 'next term', 'common difference', 'common ratio'])) return null
  const nums = numbersIn(norm)
  const geometric = hasAny(norm, ['geometric', 'ratio'])
  const arithmetic = hasAny(norm, ['arithmetic', 'difference']) || (!geometric && nums.length >= 2)
  if (nums.length < 2) return null
  const nMatch = norm.match(/(?:term|n\s*=|find)\s*(\d+)/)
  const n = nMatch ? Number(nMatch[1]) : nums.length + 1
  const a = nums[0], second = nums[1]
  if (geometric) {
    const r = second / a
    const tn = a * Math.pow(r, n - 1)
    return {
      title: 'Geometric sequence',
      steps: [
        `First term a = ${fmt(a)}, second term = ${fmt(second)}`,
        `Common ratio r = ${fmt(second)} ÷ ${fmt(a)} = ${fmt(r)}`,
        `General term: Tₙ = a·rⁿ⁻¹`,
        `T${n} = ${fmt(a)} × ${fmt(r)}^(${n} − 1) = ${fmt(a)} × ${fmt(Math.pow(r, n - 1))} = ${fmt(tn)}`,
      ],
    }
  }
  if (arithmetic) {
    const d = second - a
    const tn = a + (n - 1) * d
    return {
      title: 'Arithmetic sequence',
      steps: [
        `First term a = ${fmt(a)}, second term = ${fmt(second)}`,
        `Common difference d = ${fmt(second)} − ${fmt(a)} = ${fmt(d)}`,
        `General term: Tₙ = a + (n − 1)d`,
        `T${n} = ${fmt(a)} + (${n} − 1) × ${fmt(d)} = ${fmt(a)} + ${fmt((n - 1) * d)} = ${fmt(tn)}`,
      ],
    }
  }
  return null
}

/* ---------------- Accounting ---------------- */

function ratio(input: string, kind: 'current' | 'acid'): CalcResult | null {
  const norm = input.toLowerCase()
  const isAcid = hasAny(norm, ['acid', 'quick'])
  if (kind === 'acid' && !isAcid) return null
  if (kind === 'current' && isAcid) return null
  if (kind === 'acid' ? !isAcid : !hasAny(norm, ['current ratio', 'working capital', 'liquidity'])) return null
  const nums = numbersIn(norm)
  if (nums.length < 2) return { title: kind === 'acid' ? 'Acid-test ratio' : 'Current ratio', steps: ['Give me two amounts, e.g. "current ratio 180 000 and 90 000" (current assets ÷ current liabilities).'] }
  const [assets, liabilities] = nums
  const r = assets / liabilities
  const steps = kind === 'acid'
    ? [
        'Acid-test ratio = (Current assets − inventory) ÷ current liabilities',
        `Using the two amounts you gave: (${fmt(assets)}) ÷ ${fmt(liabilities)}`,
        `= ${fmt(r)} : 1`,
        r >= 1 ? 'Healthy — the business can pay short-term debts without selling stock.' : 'Below 1 : 1 — the business may struggle to pay debts quickly.',
      ]
    : [
        'Current ratio = current assets ÷ current liabilities',
        `= ${fmt(assets)} ÷ ${fmt(liabilities)}`,
        `= ${fmt(r)} : 1`,
        r >= 1.5 ? 'Healthy — comfortably above the usual 1.5 : 1 guideline.' : r >= 1 ? 'Workable, but a bit tight — CAPS usually wants around 1.5 : 1.' : 'Below 1 : 1 — liabilities exceed assets; liquidity is a problem.',
      ]
  return { title: kind === 'acid' ? 'Acid-test ratio' : 'Current ratio', steps }
}

function profitPercentage(input: string, kind: 'gross' | 'net'): CalcResult | null {
  const norm = input.toLowerCase()
  const wantsNet = hasAny(norm, ['net profit', 'net'])
  const wantsGross = hasAny(norm, ['gross profit', 'gross', 'markup', 'mark-up'])
  if (kind === 'net' && !wantsNet) return null
  if (kind === 'gross' && (!wantsGross || wantsNet && !wantsGross)) return null
  const nums = numbersIn(norm)
  const label = kind === 'net' ? 'Net profit percentage' : 'Gross profit percentage'
  if (nums.length < 2) return { title: label, steps: [`Give me the profit and sales figures, e.g. "${kind} profit 120 000 on sales of 400 000".`] }
  const [profit, sales] = nums
  const pct = (profit / sales) * 100
  return {
    title: label,
    steps: [
      `${kind === 'net' ? 'Net' : 'Gross'} profit % = ${kind === 'net' ? 'net' : 'gross'} profit ÷ sales × 100`,
      `= ${fmt(profit)} ÷ ${fmt(sales)} × 100`,
      `= ${fmt(pct)}%`,
      `For every R100 of sales, the business keeps R${fmt(pct)} as ${kind} profit.`,
    ],
  }
}

/* ---------------- Mathematical Literacy ---------------- */

function vat(input: string): CalcResult | null {
  const norm = input.toLowerCase()
  if (!hasAny(norm, ['vat', '15%', 'value added', 'incl', 'excl'])) return null
  const nums = numbersIn(norm.replace(/15\s*%|1[.,]15|\d+\s*%/g, ' '))
  const amount = nums[0]
  if (amount === undefined) return { title: 'VAT at 15%', steps: ['Give me an amount, e.g. "VAT on 350" or "price 230 including VAT".'] }
  const inclusive = hasAny(norm, ['incl', 'inclusive', 'with vat', 'total'])
  const steps = inclusive
    ? [
        `Price including VAT = R${fmt(amount)}`,
        `VAT portion = amount × 15 ÷ 115`,
        `= ${fmt(amount)} × 15 ÷ 115 = R${fmt(amount * 15 / 115)}`,
        `Price excluding VAT = ${fmt(amount)} − ${fmt(amount * 15 / 115)} = R${fmt(amount * 100 / 115)}`,
      ]
    : [
        `Price excluding VAT = R${fmt(amount)}`,
        `VAT = ${fmt(amount)} × 15% = R${fmt(amount * 0.15)}`,
        `Price including VAT = ${fmt(amount)} + ${fmt(amount * 0.15)} = R${fmt(amount * 1.15)}`,
      ]
  return { title: 'VAT at 15%', steps }
}

function interest(input: string): CalcResult | null {
  const norm = input.toLowerCase()
  if (!hasAny(norm, ['interest', 'invest', 'loan', 'hire purchase', 'compound', 'simple'])) return null
  const nums = numbersIn(norm.replace(/%/g, ''))
  if (nums.length < 3) return { title: 'Interest', steps: ['Give me principal, rate and time, e.g. "simple interest on 5000 at 8% for 3 years".'] }
  const [p, r, t] = nums
  const compound = hasAny(norm, ['compound'])
  const steps = compound
    ? [
        `Compound interest: A = P(1 + i)ⁿ`,
        `P = R${fmt(p)}, i = ${fmt(r)}% = ${fmt(r / 100)}, n = ${fmt(t)}`,
        `A = ${fmt(p)} × (1 + ${fmt(r / 100)})^${fmt(t)}`,
        `A = R${fmt(p * Math.pow(1 + r / 100, t))}`,
        `Total interest earned = R${fmt(p * Math.pow(1 + r / 100, t) - p)}`,
      ]
    : [
        `Simple interest: SI = P × i × n`,
        `P = R${fmt(p)}, i = ${fmt(r)}% = ${fmt(r / 100)}, n = ${fmt(t)}`,
        `SI = ${fmt(p)} × ${fmt(r / 100)} × ${fmt(t)} = R${fmt(p * r / 100 * t)}`,
        `Total amount = ${fmt(p)} + ${fmt(p * r / 100 * t)} = R${fmt(p * (1 + r / 100 * t))}`,
      ]
  return { title: compound ? 'Compound interest' : 'Simple interest', steps }
}

function mapScale(input: string): CalcResult | null {
  const norm = input.toLowerCase()
  if (!hasAny(norm, ['scale', 'map', 'cm', 'kilometre', 'kilometer', 'km'])) return null
  const ratioMatch = norm.match(/1\s*[:/]\s*(\d+(?:,\d{3})*)/)
  const distMatch = norm.match(/(\d+(?:[.,]\d+)?)\s*cm/)
  if (!ratioMatch || !distMatch) return null
  const scale = parseNum(ratioMatch[1].replace(/[\s,]/g, ''))
  const cm = parseNum(distMatch[1])
  const realCm = cm * scale
  const km = realCm / 100000
  return {
    title: 'Map scale',
    steps: [
      `Scale 1 : ${fmt(scale)} means 1 cm on the map = ${fmt(scale)} cm in real life.`,
      `Map distance = ${fmt(cm)} cm`,
      `Real distance = ${fmt(cm)} × ${fmt(scale)} = ${fmt(realCm)} cm`,
      `Convert to km: ${fmt(realCm)} ÷ 100 000 = ${fmt(km)} km`,
    ],
  }
}

/* ---------------- Physical Sciences ---------------- */

function fma(input: string): CalcResult | null {
  const norm = input.toLowerCase()
  if (!hasAny(norm, ['f=ma', 'f = ma', 'force', 'newton', 'acceleration', 'fnet', 'net force'])) return null
  const nums = numbersIn(norm)
  if (nums.length < 2) return { title: 'Newton’s Second Law (F = ma)', steps: ['Give me two values, e.g. "force on a 5 kg object accelerating at 2 m/s²" or "f=ma 5 2".'] }
  // Guess intent: "acceleration of X with force Y" → a = F/m; else F = ma with (m, a)
  const wantsA = hasAny(norm, ['accelerat']) && hasAny(norm, ['force'])
  const wantsM = hasAny(norm, ['mass']) && hasAny(norm, ['force', 'accelerat'])
  const [x, y] = nums
  if (wantsA) {
    const a = y / x
    return { title: 'a = F ÷ m', steps: [`F = ${fmt(y)} N, m = ${fmt(x)} kg`, `a = F ÷ m = ${fmt(y)} ÷ ${fmt(x)} = ${fmt(a)} m/s²`] }
  }
  if (wantsM) {
    const m = y / x
    return { title: 'm = F ÷ a', steps: [`F = ${fmt(y)} N, a = ${fmt(x)} m/s²`, `m = F ÷ a = ${fmt(y)} ÷ ${fmt(x)} = ${fmt(m)} kg`] }
  }
  return { title: 'F = ma', steps: [`m = ${fmt(x)} kg, a = ${fmt(y)} m/s²`, `F = ${fmt(x)} × ${fmt(y)} = ${fmt(x * y)} N`] }
}

function kinematics(input: string): CalcResult | null {
  const norm = input.toLowerCase()
  if (!hasAny(norm, ['velocity', 'projectile', 'fall', 'thrown', 'dropped', 'gravity', '9.8', 'displacement', 'v=u+at', 'vf', 'vi'])) return null
  const nums = numbersIn(norm)
  const g = hasAny(norm, ['9.8', 'gravity', 'fall', 'dropped', 'thrown']) ? 9.8 : null
  const u = hasAny(norm, ['dropped', 'rest', 'stationary']) ? 0 : nums[0] ?? 0
  const a = g ?? nums[1]
  const t = nums[nums.length - 1]
  if (a === undefined || t === undefined || nums.length < (g ? 1 : 2)) return { title: 'Equations of motion', steps: ['Give me values like "object falls for 3 s" or "u=4, a=2, t=5".'] }
  const v = u + a * t
  const s = u * t + 0.5 * a * t * t
  return {
    title: 'Equations of motion',
    steps: [
      `u = ${fmt(u)} m/s, a = ${fmt(a)} m/s², t = ${fmt(t)} s`,
      `Final velocity: v = u + at = ${fmt(u)} + ${fmt(a)} × ${fmt(t)} = ${fmt(v)} m/s`,
      `Displacement: s = ut + ½at² = ${fmt(u)}×${fmt(t)} + 0.5×${fmt(a)}×${fmt(t)}² = ${fmt(s)} m`,
    ],
  }
}

function moles(input: string): CalcResult | null {
  const norm = input.toLowerCase()
  if (!hasAny(norm, ['mole', 'mol', 'molar', 'n=m', 'n = m'])) return null
  const nums = numbersIn(norm)
  if (nums.length < 2) return { title: 'Moles', steps: ['Give me mass and molar mass, e.g. "moles in 10 g of a substance with M = 40 g/mol".'] }
  const [m, M] = nums
  const n = m / M
  return {
    title: 'n = m ÷ M',
    steps: [
      `Mass m = ${fmt(m)} g, molar mass M = ${fmt(M)} g/mol`,
      `n = m ÷ M = ${fmt(m)} ÷ ${fmt(M)} = ${fmt(n)} mol`,
      `That's about ${(n * 6.022e23).toExponential(2)} particles (× Avogadro's number).`,
    ],
  }
}

/* ---------------- dispatcher ---------------- */

export function tryCalculate(input: string, subject: string): CalcResult | null {
  switch (subject) {
    case 'Mathematics':
      return quadratic(input) ?? sequence(input)
    case 'Accounting':
      return ratio(input, 'acid') ?? ratio(input, 'current') ?? profitPercentage(input, 'net') ?? profitPercentage(input, 'gross')
    case 'Mathematical Literacy':
      return vat(input) ?? interest(input) ?? mapScale(input)
    case 'Physical Sciences':
      return kinematics(input) ?? moles(input) ?? fma(input)
    default:
      return null
  }
}
