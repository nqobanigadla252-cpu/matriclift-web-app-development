import type { SubjectKnowledge } from '../types'

export const businessStudiesKnowledge: SubjectKnowledge = {
  subject: 'Business Studies',
  topics: [
    {
      id: 'bs-environments',
      title: 'Business environments',
      keywords: ['business environments', 'micro environment', 'market environment', 'macro environment', 'swot', 'pestle', 'porters', 'legislation'],
      explanation: 'Businesses operate in three environments: micro (inside the business — vision, management, resources; full control), market (customers, competitors, suppliers; some influence) and macro (PESTLE — political, economic, social, technological, legal, environmental; no control). SWOT analysis maps internal strengths/weaknesses against external opportunities/threats; Porter’s Five Forces analyses competition.',
      simpler: 'Micro = your own business (you control it). Market = customers and competitors (you influence it). Macro = big outside forces like the economy and law (you only adapt).',
      example: 'A load-shedding schedule is a macro-environment factor — a bakery cannot control it, only adapt with generators or changed hours.',
      quiz: [
        { question: 'PESTLE analyses the:', options: ['Micro environment', 'Market environment', 'Macro environment', 'Internal strengths'], answerIndex: 2, explanation: 'Political, Economic, Social, Technological, Legal, Environmental — the big external forces.' },
        { question: 'SWOT’s "T" stands for:', options: ['Targets', 'Threats', 'Trends', 'Teams'], answerIndex: 1, explanation: 'Threats are external dangers the business must prepare for.' },
        { question: 'Competitors belong to the:', options: ['Micro environment', 'Market environment', 'Macro environment', 'None'], answerIndex: 1, explanation: 'The market environment sits between full control and no control.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'bs-hr',
      title: 'Human resources function',
      keywords: ['human resources', 'hr', 'recruitment', 'selection', 'induction', 'training', 'employment contract', 'salary determination', 'skills development'],
      explanation: 'HR manages people: recruitment (job analysis → advertisement → applicants), selection (screening → interviews → offers), induction, training and skills development, salary determination, and compliance with labour law (BCEA, LRA, EEA, SDA, OHSA). Know the difference between recruitment (attracting applicants) and selection (choosing the best one).',
      simpler: 'HR finds people, hires them legally, trains them and keeps them. Recruitment fills the room with candidates; selection picks the winner.',
      example: 'BCEA basics: max 45 ordinary hours/week, overtime at 1.5× pay, and employees get annual, sick and family responsibility leave.',
      quiz: [
        { question: 'Recruitment means:', options: ['Choosing the best candidate', 'Attracting applicants for a vacancy', 'Firing staff', 'Training workers'], answerIndex: 1, explanation: 'Recruitment attracts the pool; selection picks from it.' },
        { question: 'The BCEA regulates:', options: ['Tax', 'Basic working conditions like hours and leave', 'Imports', 'Pollution'], answerIndex: 1, explanation: 'The Basic Conditions of Employment Act sets minimum work standards.' },
        { question: 'Induction happens:', options: ['Before the interview', 'When a new employee starts', 'At retirement', 'During recruitment'], answerIndex: 1, explanation: 'Induction orients new staff — rules, people, safety and their role.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'bs-quality',
      title: 'Quality of performance',
      keywords: ['quality', 'tqm', 'quality assurance', 'quality control', 'quality management', 'sabs', 'continuous improvement', 'quality circles'],
      explanation: 'Quality management runs on four concepts: quality assurance (building systems to prevent defects), quality control (inspecting outputs), quality management (overseeing both), and TQM (quality in every business function, everyone involved). Tools include quality circles, continuous improvement (Kaizen), SABS standards and benchmarking.',
      simpler: 'Quality control catches mistakes after they happen; quality assurance designs them out beforehand; TQM makes everyone responsible for quality.',
      example: 'A bakery tasting every batch is quality control; writing a recipe-and-checklist system so mistakes cannot happen is quality assurance.',
      quiz: [
        { question: 'Quality assurance focuses on:', options: ['Inspecting finished goods', 'Preventing defects through systems', 'Firing poor workers', 'Marketing'], answerIndex: 1, explanation: 'QA is proactive — building quality into the process.' },
        { question: 'TQM involves:', options: ['Only managers', 'Only inspectors', 'Everyone in the business', 'Only customers'], answerIndex: 2, explanation: 'Total Quality Management makes quality everyone’s job.' },
        { question: 'Quality circles are:', options: ['Groups solving workplace problems', 'Social clubs', 'Management meetings', 'Customer complaints'], answerIndex: 0, explanation: 'Small employee groups meet to improve quality and productivity.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'bs-investment',
      title: 'Investment and the JSE',
      keywords: ['investment', 'invest', 'jse', 'shares', 'risk', 'return', 'portfolio', 'dividends', 'fixed deposit', 'unit trusts'],
      explanation: 'Investment options range from fixed deposits and RSA retail bonds (low risk, low return) to unit trusts, property and ordinary shares on the JSE (higher risk, higher return). Assess risk versus return, liquidity, and time horizon; diversification spreads risk across a portfolio. Shares return dividends plus capital growth.',
      simpler: 'Low risk = safe but slow growth (fixed deposits). High risk = shares and property — bigger swings, bigger possible reward. Never put everything in one basket.',
      example: 'Buying shares worth R10 000 that pay R600 dividends and rise to R11 000 gives a return of 1 600 ÷ 10 000 = 16%.',
      quiz: [
        { question: 'The safest investment is generally a:', options: ['Ordinary share', 'Fixed deposit', 'Property', 'Cryptocurrency'], answerIndex: 1, explanation: 'Fixed deposits guarantee capital and interest — low risk, modest return.' },
        { question: 'Diversification means:', options: ['Investing in one strong share', 'Spreading investments to reduce risk', 'Selling everything', 'Only buying property'], answerIndex: 1, explanation: 'A mix of assets means one bad investment cannot sink you.' },
        { question: 'Shares are traded in South Africa on the:', options: ['SARB', 'JSE', 'SARS', 'Reserve market'], answerIndex: 1, explanation: 'The Johannesburg Stock Exchange is SA’s share market.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'bs-ethics',
      title: 'Professionalism and ethics',
      keywords: ['ethics', 'professionalism', 'csr', 'csi', 'corporate social', 'unethical', 'fraud', 'conflict of interest', 'king code'],
      explanation: 'Ethics = doing what is morally right, not just legal; professionalism = competent, respectful conduct. Unethical issues include unfair advertising, pricing, tax evasion, insider trading and sexual harassment. CSR is the broader duty to society; CSI is specific projects. The King Code guides good corporate governance — transparency, accountability and responsibility.',
      simpler: 'Legal is the floor, ethics is higher. CSR = the company’s duty to society generally; CSI = the actual projects it funds.',
      example: 'A business dumping waste legally-but-harmfully is acting unethically; funding a school feeding scheme is CSI under its CSR programme.',
      quiz: [
        { question: 'CSI refers to:', options: ['Corporate tax', 'Corporate Social Investment projects', 'Staff salaries', 'Product quality'], answerIndex: 1, explanation: 'CSI is the company investing in community development projects.' },
        { question: 'The King Code governs:', options: ['Tax law', 'Corporate governance', 'Import rules', 'Wages'], answerIndex: 1, explanation: 'King reports set SA’s standard for ethical leadership and governance.' },
        { question: 'Insider trading is:', options: ['Legal trading', 'Using confidential information to trade shares', 'Exporting goods', 'Hiring relatives'], answerIndex: 1, explanation: 'Trading on non-public information is both unethical and illegal.' },
      ],
      needsEducatorReview: true,
    },
  ],
}
