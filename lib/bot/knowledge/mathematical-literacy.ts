import type { SubjectKnowledge } from '../types'

export const mathematicalLiteracyKnowledge: SubjectKnowledge = {
  subject: 'Mathematical Literacy',
  topics: [
    {
      id: 'ml-finance',
      title: 'VAT and personal finance',
      keywords: ['vat', 'tax', 'income tax', 'payslip', 'uif', 'inclusive', 'exclusive', '15%'],
      explanation: 'VAT is 15% added to the price of most goods and services. To add VAT multiply by 1.15; to remove VAT from an inclusive price divide by 1.15 (or multiply by 100/115). Payslips involve gross salary, deductions (PAYE tax, UIF at 1%, pension) and nett pay. Ask me "VAT on 350" or "price 230 including VAT" and I will show the working.',
      simpler: 'No VAT → add 15% (×1.15). Already has VAT → take it out (÷1.15). Nett pay is what lands in your account after deductions.',
      example: 'A shirt costs R230 including VAT. VAT = 230 × 15 ÷ 115 = R30; price before VAT = R200.',
      quiz: [
        { question: 'VAT in South Africa is:', options: ['10%', '14%', '15%', '18%'], answerIndex: 2, explanation: 'VAT has been 15% since April 2018.' },
        { question: 'R115 including VAT means the VAT amount is:', options: ['R17.25', 'R15', 'R100', 'R11.50'], answerIndex: 1, explanation: '115 × 15 ÷ 115 = R15 — the price was R100 plus R15 VAT.' },
        { question: 'UIF is deducted at:', options: ['1%', '7.5%', '15%', '28%'], answerIndex: 0, explanation: 'Both employee and employer contribute 1% of gross salary to UIF.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'ml-interest',
      title: 'Interest and investments',
      keywords: ['interest', 'simple interest', 'compound interest', 'investment', 'loan', 'hire purchase', 'deposit', 'growth'],
      explanation: 'Simple interest is calculated on the original amount only: SI = P × i × n. Compound interest grows on the new balance each period: A = P(1 + i)ⁿ. Compound always beats simple over time. Hire purchase = deposit + total instalments; compare it with the cash price to find the real cost.',
      simpler: 'Simple = interest on what you started with, every time. Compound = interest on interest — it snowballs.',
      example: 'R5 000 at 8% for 3 years: simple = 5 000 × 0.08 × 3 = R1 200 interest; compound = 5 000 × 1.08³ = R6 298.56 total.',
      quiz: [
        { question: 'Compound interest is calculated on:', options: ['The original amount only', 'The new balance each period', 'Only the deposit', 'The interest rate'], answerIndex: 1, explanation: 'Each period’s interest is added before the next is calculated.' },
        { question: 'Simple interest on R2 000 at 5% for 2 years is:', options: ['R100', 'R200', 'R210', 'R2 200'], answerIndex: 1, explanation: '2 000 × 0.05 × 2 = R200.' },
        { question: 'Hire purchase total cost =', options: ['Cash price only', 'Deposit + instalments', 'Interest only', 'Price − deposit'], answerIndex: 1, explanation: 'You pay a deposit plus all the monthly instalments — always more than cash.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'ml-measurement',
      title: 'Measurement and conversions',
      keywords: ['measurement', 'conversion', 'convert', 'area', 'volume', 'perimeter', 'surface area', 'units', 'recipe'],
      explanation: 'Know your conversions: 1 km = 1 000 m, 1 m = 100 cm, 1 kg = 1 000 g, 1 litre = 1 000 ml, 1 m² = 10 000 cm². Area of rectangle = length × width; volume = length × width × height; circumference = π × diameter. Recipes scale up or down by multiplying every ingredient by the same factor.',
      simpler: 'Converting is just multiplying or dividing by 10, 100 or 1 000. Bigger unit → smaller unit: multiply. Smaller → bigger: divide.',
      example: 'A room is 4 m × 3.5 m: area = 14 m². Carpet costs R180 per m² → 14 × 180 = R2 520.',
      quiz: [
        { question: '2.5 km equals:', options: ['250 m', '2 500 m', '25 000 m', '250 000 m'], answerIndex: 1, explanation: 'Multiply by 1 000: 2.5 × 1 000 = 2 500 m.' },
        { question: 'Volume of a box 3 m × 2 m × 1.5 m is:', options: ['6.5 m³', '9 m³', '7 m³', '4.5 m³'], answerIndex: 1, explanation: '3 × 2 × 1.5 = 9 m³.' },
        { question: 'To double a recipe for 4 people to 8 people you:', options: ['Add 4 to each ingredient', 'Multiply each by 2', 'Use half of each', 'Keep amounts the same'], answerIndex: 1, explanation: 'Scaling keeps the ratios — multiply every ingredient by 2.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'ml-maps',
      title: 'Maps, plans and scale',
      keywords: ['map', 'scale', 'plans', 'floor plan', 'distance', 'direction', '1:50000', 'number scale', 'bar scale'],
      explanation: 'A scale of 1 : 50 000 means 1 cm on the map = 50 000 cm (500 m) in real life. Real distance = map distance × scale, then convert cm to km by dividing by 100 000. To go the other way, convert real distance to cm and divide by the scale. Plans also test direction and position descriptions.',
      simpler: 'The scale number is just "how many times bigger real life is". Multiply the map cm by it, then turn cm into metres or km.',
      example: 'On a 1 : 50 000 map, 4 cm = 4 × 50 000 = 200 000 cm = 2 km. Ask me "map scale 1:50000 4cm" to see it worked out.',
      quiz: [
        { question: '1 : 25 000 means 1 cm on the map is:', options: ['25 m in real life', '250 m in real life', '2.5 km in real life', '25 km in real life'], answerIndex: 1, explanation: '25 000 cm = 250 m (divide by 100 for metres).' },
        { question: 'A real distance of 5 km on a 1 : 100 000 map is:', options: ['50 cm', '5 cm', '0.5 cm', '500 cm'], answerIndex: 1, explanation: '5 km = 500 000 cm ÷ 100 000 = 5 cm on the map.' },
        { question: 'To convert cm to km you divide by:', options: ['100', '1 000', '10 000', '100 000'], answerIndex: 3, explanation: '100 000 cm = 1 km (100 cm per m × 1 000 m per km).' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'ml-data',
      title: 'Data handling and probability',
      keywords: ['data', 'statistics', 'mean', 'median', 'mode', 'range', 'quartile', 'probability', 'two-way table', 'box and whisker'],
      explanation: 'Mean = total ÷ count; median = middle value of ordered data; mode = most frequent; range = biggest − smallest. Quartiles split data into quarters (Q1, median, Q3) and drive box-and-whisker plots. Probability uses two-way tables and tree diagrams: P = wanted ÷ total.',
      simpler: 'Mean = share it equally. Median = the one in the middle. Mode = the one that appears most. Range = top minus bottom.',
      example: 'Marks 5, 7, 7, 9, 12: mean = 40 ÷ 5 = 8, median = 7, mode = 7, range = 7.',
      quiz: [
        { question: 'The median of 3, 7, 9, 11, 15 is:', options: ['7', '9', '11', '45'], answerIndex: 1, explanation: 'The middle value of the ordered list is 9.' },
        { question: 'Q1 marks the:', options: ['Top 25% of data', 'Bottom 25% of data', 'Middle 50%', 'Highest value'], answerIndex: 1, explanation: 'Q1 is the point below which one quarter of the data falls.' },
        { question: 'P(rolling a 4 on a die) =', options: ['1/4', '1/6', '4/6', '1/2'], answerIndex: 1, explanation: 'One favourable outcome out of six equal outcomes.' },
      ],
      needsEducatorReview: true,
    },
  ],
}
