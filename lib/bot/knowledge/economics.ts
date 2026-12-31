import type { SubjectKnowledge } from '../types'

export const economicsKnowledge: SubjectKnowledge = {
  subject: 'Economics',
  topics: [
    {
      id: 'eco-macro',
      title: 'Macroeconomics and the circular flow',
      keywords: ['macroeconomics', 'circular flow', 'gdp', 'national accounts', 'aggregate', 'injections', 'leakages', 'multiplier'],
      explanation: 'Macroeconomics studies the whole economy. The circular flow model shows money moving between households, businesses, government and the foreign sector. Injections (investment, government spending, exports) add money; leakages (saving, tax, imports) remove it. GDP measures total output — via production, income or expenditure methods — and the multiplier shows how one rand of spending creates more.',
      simpler: 'Money flows in circles: you earn it from businesses, spend it back to them. Government and trade add or drain money along the way. GDP counts everything produced.',
      example: 'If the multiplier is 4 and government invests R10 billion, total income generated = 4 × 10 = R40 billion.',
      quiz: [
        { question: 'Which is an injection into the circular flow?', options: ['Taxes', 'Savings', 'Exports', 'Imports'], answerIndex: 2, explanation: 'Exports bring foreign money in — injections are I, G and X.' },
        { question: 'GDP measures:', options: ['Total exports', 'Total output of an economy', 'Government income', 'Population growth'], answerIndex: 1, explanation: 'Gross Domestic Product is the value of all final goods and services produced.' },
        { question: 'A leakage from the circular flow is:', options: ['Investment', 'Government spending', 'Savings', 'Exports'], answerIndex: 2, explanation: 'Saving removes money from the flow — S, T and M are leakages.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'eco-micro',
      title: 'Microeconomics and market failure',
      keywords: ['microeconomics', 'market failure', 'monopoly', 'externalities', 'public goods', 'imperfect markets', 'perfect competition'],
      explanation: 'Microeconomics zooms into individual markets. Perfect competition has many sellers and no price control; monopolies and oligopolies do control prices. Markets fail through externalities (costs pushed onto others, like pollution), missing public goods, imperfect information, and imperfect competition — that is when government steps in with taxes, subsidies, laws or provision.',
      simpler: 'Sometimes the market gets it wrong — pollution hurts people who never agreed to it, and one big seller can overcharge. Government corrects these failures.',
      example: 'A factory polluting a river creates a negative externality — the cost of clean-up falls on the community, so government can tax the factory to internalise that cost.',
      quiz: [
        { question: 'A negative externality is:', options: ['A benefit to third parties', 'A cost imposed on third parties', 'A tax', 'A public good'], answerIndex: 1, explanation: 'Externalities affect people outside the transaction — negative ones impose costs like pollution.' },
        { question: 'A monopoly market has:', options: ['Many sellers', 'One seller', 'No barriers', 'Identical prices'], answerIndex: 1, explanation: 'Mono = one — a single dominant supplier sets the price.' },
        { question: 'Public goods like street lights are:', options: ['Excludable', 'Non-excludable and non-rival', 'Profitable', 'Private'], answerIndex: 1, explanation: 'You cannot stop people using them and one person’s use does not reduce another’s.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'eco-development',
      title: 'Economic growth and development',
      keywords: ['development', 'growth', 'poverty', 'unemployment', 'industrial policy', 'south africa', 'north south', 'globalisation'],
      explanation: 'Economic growth = rising real GDP; development = rising living standards (health, education, income). Compare developed "North" and developing "South" countries using indicators like GDP per capita, HDI, literacy and life expectancy. South Africa’s policies — GEAR, RDP, NDP, AsgiSA — aim at growth, jobs and reducing inequality.',
      simpler: 'Growth means the country produces more. Development means people actually live better. They are related but not the same thing.',
      example: 'South Africa’s NDP 2030 targets include cutting unemployment and growing GDP — growth creates jobs, development makes sure the jobs lift living standards.',
      quiz: [
        { question: 'Development is best measured by:', options: ['GDP alone', 'HDI (health, education, income)', 'Exports', 'Population size'], answerIndex: 1, explanation: 'The Human Development Index captures living standards, not just output.' },
        { question: 'The NDP is South Africa’s:', options: ['Tax policy', 'National Development Plan', 'Trade agreement', 'Currency policy'], answerIndex: 1, explanation: 'The National Development Plan is SA’s long-term growth strategy.' },
        { question: 'Unemployment in SA counts people who:', options: ['Do not want work', 'Are willing and able but cannot find work', 'Are under 15', 'Are retired'], answerIndex: 1, explanation: 'The official definition is those seeking work who cannot find it.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'eco-inflation',
      title: 'Inflation and business cycles',
      keywords: ['inflation', 'cpi', 'business cycle', 'cycles', 'recession', 'recovery', 'boom', 'monetary policy', 'interest rate'],
      explanation: 'Inflation = sustained rise in the general price level, measured by CPI. Types: demand-pull (too much spending) vs cost-push (production costs rising). Business cycles move through prosperity, recession, trough and recovery. The Reserve Bank fights inflation mainly by raising the repo rate, which makes borrowing expensive and cools spending.',
      simpler: 'Inflation means your money buys less. The economy breathes in (boom) and out (recession); the Reserve Bank adjusts interest rates to keep inflation near 3–6%.',
      example: 'If CPI rises from 160 to 168, inflation = (168 − 160) ÷ 160 × 100 = 5%.',
      quiz: [
        { question: 'Demand-pull inflation is caused by:', options: ['Rising costs', 'Too much spending chasing too few goods', 'Falling prices', 'Higher taxes'], answerIndex: 1, explanation: 'Demand outruns supply, so prices get pulled up.' },
        { question: 'The SARB’s main inflation-fighting tool is:', options: ['Printing money', 'The repo rate', 'VAT', 'Import tariffs'], answerIndex: 1, explanation: 'Raising the repo rate makes credit expensive, cooling spending and prices.' },
        { question: 'The lowest point of a business cycle is the:', options: ['Peak', 'Boom', 'Trough', 'Recovery'], answerIndex: 2, explanation: 'The trough is the bottom before recovery begins.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'eco-trade',
      title: 'International trade and exchange rates',
      keywords: ['trade', 'exchange rate', 'exports', 'imports', 'balance of payments', 'protectionism', 'free trade', 'rand', 'comparative advantage'],
      explanation: 'Countries trade because of comparative advantage — specialising where opportunity cost is lowest. The balance of payments records all money in and out (current account + financial account). The rand’s exchange rate is set by supply and demand; a weaker rand makes exports cheaper and imports dearer. Protectionism (tariffs, quotas, subsidies) shields local industries but raises prices.',
      simpler: 'Trade lets each country do what it does best. A weak rand means foreigners buy our goods cheaply — good for exporters, bad when we import.',
      example: 'If R18 buys $1 and the rand weakens to R20/$, an importer paying $10 000 now pays R200 000 instead of R180 000.',
      quiz: [
        { question: 'Comparative advantage means producing at:', options: ['The lowest cost', 'The lowest opportunity cost', 'The highest price', 'Zero cost'], answerIndex: 1, explanation: 'Specialise where you give up least — even if another country is better at everything.' },
        { question: 'A weaker rand makes exports:', options: ['More expensive', 'Cheaper for foreign buyers', 'Unchanged', 'Illegal'], answerIndex: 1, explanation: 'Foreigners need fewer dollars/euros to buy each rand’s worth of goods.' },
        { question: 'An import quota is an example of:', options: ['Free trade', 'Protectionism', 'A subsidy to exporters', 'Comparative advantage'], answerIndex: 1, explanation: 'Quotas limit imports to protect local producers.' },
      ],
      needsEducatorReview: true,
    },
  ],
}
