import type { SubjectKnowledge } from '../types'

export const accountingKnowledge: SubjectKnowledge = {
  subject: 'Accounting',
  topics: [
    {
      id: 'acc-statements',
      title: 'Company financial statements',
      keywords: ['statements', 'income statement', 'balance sheet', 'financial statements', 'retained income', 'equity', 'audit', 'companies'],
      explanation: 'Companies prepare an Income Statement (profit for the year), a Statement of Financial Position (assets, equity, liabilities) and a Cash Flow Statement. Know the structure: operating income and expenses feed into net profit before tax, then tax and dividends lead to retained income. Assets = equity + liabilities must always balance.',
      simpler: 'The income statement shows profit; the balance sheet shows what the business owns and owes on one day. They must balance because every asset is funded by someone.',
      example: 'If operating profit is R480 000, interest is R30 000 and tax is 28%, net profit = (480 000 − 30 000) × 72% = R324 000.',
      quiz: [
        { question: 'The Statement of Financial Position shows:', options: ['Profit over a year', 'Assets, equity and liabilities at a point in time', 'Only cash', 'Sales figures'], answerIndex: 1, explanation: 'It is a snapshot of what the business owns and owes on a specific date.' },
        { question: 'Retained income is calculated as:', options: ['Sales − expenses', 'Net profit − dividends', 'Assets − liabilities', 'Cash received − cash paid'], answerIndex: 1, explanation: 'Retained income is the profit kept in the business after paying dividends.' },
        { question: 'The basic accounting equation is:', options: ['A = E + L', 'E = A + L', 'A = L − E', 'L = A + E'], answerIndex: 0, explanation: 'Assets always equal equity plus liabilities.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'acc-ratios',
      title: 'Financial ratio analysis',
      keywords: ['ratio', 'ratios', 'current ratio', 'acid test', 'liquidity', 'solvency', 'return on equity', 'profitability', 'gearing'],
      explanation: 'Ratios turn statement figures into insight. Liquidity: current ratio (CA ÷ CL, aim ≈ 1.5:1) and acid-test ((CA − inventory) ÷ CL, aim ≈ 1:1). Profitability: gross/net profit percentages, mark-up and return on equity (net profit ÷ average equity). Risk: debt/equity gearing — under 0.5 is low risk, above 1 is high. You can ask me to calculate any of these.',
      simpler: 'Ratios answer three questions: can we pay our debts (liquidity), are we making money (profitability), and how much do we owe versus own (gearing/solvency).',
      example: 'Current assets R240 000, liabilities R150 000 → 240 000 ÷ 150 000 = 1.6 : 1 — comfortably liquid.',
      quiz: [
        { question: 'The acid-test ratio excludes:', options: ['Debtors', 'Inventory', 'Cash', 'Fixed deposits'], answerIndex: 1, explanation: 'Stock is the least liquid current asset, so the acid-test removes it.' },
        { question: 'Debt : equity of 0.3 : 1 indicates:', options: ['High risk', 'Low risk', 'Insolvency', 'Liquidity'], answerIndex: 1, explanation: 'Low gearing means the business relies mostly on owners, which is low risk.' },
        { question: 'Return on equity measures:', options: ['Profit ÷ sales', 'Net profit ÷ owners’ equity', 'Assets ÷ liabilities', 'Dividends ÷ shares'], answerIndex: 1, explanation: 'ROE shows what percentage shareholders earned on their investment.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'acc-reconciliation',
      title: 'Bank and creditors reconciliations',
      keywords: ['reconciliation', 'recon', 'bank reconciliation', 'creditors', 'debtors', 'outstanding deposit', 'eft', 'bank statement'],
      explanation: 'A bank reconciliation explains the difference between the bank statement balance and the Cash Journals balance. Outstanding deposits and unissued EFTs are adjusted on the statement side; bank charges, interest, debit orders and errors are recorded in the CRJ/CPJ first. The same logic applies to creditor and debtor reconciliations using the ledger account vs the statement.',
      simpler: 'Reconciliation = proving that "our books" and "the bank’s statement" tell the same story, by listing everything one side knows that the other does not yet.',
      example: 'Bank statement shows R12 400; an outstanding deposit of R3 000 and an unpaid EFT of R800 give a corrected balance of 12 400 + 3 000 − 800 = R14 600.',
      quiz: [
        { question: 'Bank charges are recorded in the:', options: ['Bank statement', 'Cash Payments Journal', 'General ledger only', 'Debtors ledger'], answerIndex: 1, explanation: 'Charges reduce the business’s cash, so they go through the CPJ first.' },
        { question: 'An outstanding deposit is:', options: ['An error', 'Money banked in the CRJ but not yet on the statement', 'A loan', 'A debit order'], answerIndex: 1, explanation: 'The business already recorded it — the bank just has not processed it yet.' },
        { question: 'A debit order appears on:', options: ['The CRJ', 'The bank statement and CPJ', 'Only the statement of financial position', 'The trial balance'], answerIndex: 1, explanation: 'The bank shows the payment; the business records it in the CPJ.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'acc-budgets',
      title: 'Cash budgets',
      keywords: ['budget', 'budgets', 'cash budget', 'projected', 'cash flow', 'receipts', 'payments'],
      explanation: 'A cash budget forecasts receipts and payments month by month, showing the expected closing bank balance. Only cash items appear — no depreciation or bad debts. Debtors are often collected over several months (e.g. 30% in the month of sale, 60% the next), which is the classic exam calculation.',
      simpler: 'A cash budget is a diary of money coming in and going out each month — it warns you before the bank account runs dry.',
      example: 'Sales of R100 000 in March collected 40% cash and 60% in April: March receipts = R40 000, April receipts = R60 000.',
      quiz: [
        { question: 'Which item is NOT in a cash budget?', options: ['Rent paid', 'Depreciation', 'Loan received', 'Cash sales'], answerIndex: 1, explanation: 'Depreciation is a non-cash expense — no money moves, so it stays out.' },
        { question: 'A cash budget helps a business to:', options: ['Calculate tax', 'Predict cash shortages', 'Value stock', 'Set prices'], answerIndex: 1, explanation: 'Its purpose is anticipating surplus or shortfall months ahead of time.' },
        { question: 'Closing bank balance =', options: ['Receipts − payments', 'Opening balance + receipts − payments', 'Sales − purchases', 'Profit + drawings'], answerIndex: 1, explanation: 'Carry last month’s balance forward, add money in, subtract money out.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'acc-inventory',
      title: 'Inventory valuation',
      keywords: ['inventory', 'stock', 'fifo', 'weighted average', 'perpetual', 'periodic', 'cost of sales', 'closing stock'],
      explanation: 'Trading businesses value closing stock by FIFO (first in, first out — oldest costs leave first) or weighted average (total cost ÷ total units). Under the perpetual system, cost of sales is recorded on every sale; under periodic it is calculated at year-end. Stock valuation affects both profit and the balance sheet figure.',
      simpler: 'When prices change during the year, FIFO says the old stock sells first; weighted average blends all prices into one average cost per unit.',
      example: 'Bought 10 units @ R100 and 10 @ R120. Weighted average = (1 000 + 1 200) ÷ 20 = R110/unit. Sell 12 units: cost of sales = R1 320; closing stock = 8 × R110 = R880.',
      quiz: [
        { question: 'Under FIFO, closing stock is valued at:', options: ['The oldest prices', 'The most recent prices', 'The average price', 'Selling price'], answerIndex: 1, explanation: 'The newest (most recent) purchases remain unsold, so they form closing stock.' },
        { question: 'In the perpetual system, cost of sales is recorded:', options: ['At year-end', 'On every sale', 'Never', 'Monthly'], answerIndex: 1, explanation: 'Every sale immediately updates both the stock and cost of sales accounts.' },
        { question: 'Weighted average cost =', options: ['Highest price', 'Total cost ÷ total units', 'Latest price', 'Sales ÷ units'], answerIndex: 1, explanation: 'You divide what all units cost by how many units there are.' },
      ],
      needsEducatorReview: true,
    },
  ],
}
