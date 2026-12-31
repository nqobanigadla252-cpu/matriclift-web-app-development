// Offline study-bot engine. Pure TypeScript — no AI, no network calls.
// Matching: normalisation + synonym expansion + Levenshtein fuzzy matching.

import type { BotReply, BotResource, BotTopic, SubjectKnowledge } from './types'
import { tryCalculate } from './calculators'

export type BotContext = { lastTopicId: string | null }
export type BotTurn = { replies: BotReply[]; context: BotContext }

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'what', 'whats', 'how', 'why', 'when', 'where', 'who',
  'do', 'does', 'did', 'can', 'could', 'should', 'would', 'will', 'shall', 'may', 'might', 'must',
  'i', 'me', 'my', 'we', 'you', 'your', 'it', 'its', 'this', 'that', 'these', 'those',
  'of', 'in', 'on', 'at', 'to', 'for', 'with', 'about', 'and', 'or', 'but', 'if', 'so',
  'tell', 'show', 'give', 'explain', 'teach', 'help', 'please', 'pls', 'mean', 'means', 'meaning',
  'be', 'been', 'being', 'have', 'has', 'had', 'get', 'got', 'make', 'know', 'wanna', 'want',
])

// Common learner phrasing → canonical terms used in keywords.
const SYNONYMS: Record<string, string> = {
  'quad': 'quadratic', 'parabola': 'quadratic', 'x2': 'quadratic', 'discrim': 'discriminant',
  'seq': 'sequence', 'seqs': 'sequence', 'series': 'sequence', 'progression': 'sequence',
  'diff': 'differentiation', 'derivative': 'differentiation', 'derivatives': 'differentiation',
  'trig': 'trigonometry', 'graphs': 'functions', 'graph': 'functions', 'prob': 'probability',
  'vat': 'vat', 'tax': 'vat', 'interest': 'interest', 'intrest': 'interest', 'int': 'interest',
  'ratios': 'ratio', 'liquidity': 'current', 'profitability': 'profit',
  'newton': 'newtons', 'newtons laws': 'newtons', 'force': 'newtons', 'forces': 'newtons',
  'motion': 'kinematics', 'projectile': 'kinematics', 'velocity': 'kinematics',
  'mole': 'moles', 'mol': 'moles', 'molar': 'moles', 'stoichiometry': 'moles',
  'scale': 'map', 'maps': 'map', 'scale drawing': 'map',
  'dna': 'dna', 'genes': 'genetics', 'genetic': 'genetics', 'inheritance': 'genetics',
  'evolution': 'evolution', 'nervous': 'nervous', 'neuron': 'nervous', 'neurons': 'nervous',
  'meiosis': 'meiosis', 'reproduction': 'meiosis', 'mitosis': 'meiosis',
  'weather': 'climate', 'cyclone': 'cyclones', 'cyclones': 'cyclones', 'storm': 'cyclones',
  'river': 'rivers', 'rivers': 'rivers', 'drainage': 'rivers', 'fluvial': 'rivers',
  'urban': 'settlement', 'rural': 'settlement', 'settlements': 'settlement',
  'trade': 'trade', 'exchange': 'exchange', 'forex': 'exchange', 'imports': 'trade', 'exports': 'trade',
  'inflation': 'inflation', 'cpi': 'inflation', 'prices': 'inflation',
  'business cycle': 'cycles', 'cycles': 'cycles', 'recession': 'cycles',
  'hr': 'human resources', 'staff': 'human resources', 'employees': 'human resources',
  'quality': 'quality', 'tqm': 'quality', 'ethics': 'ethics', 'csr': 'ethics',
  'investment': 'investment', 'invest': 'investment', 'shares': 'investment', 'jse': 'investment',
  'balance sheet': 'statements', 'income statement': 'statements', 'financials': 'statements',
  'bank recon': 'reconciliation', 'recon': 'reconciliation', 'reconcile': 'reconciliation',
  'budget': 'budgets', 'budgets': 'budgets', 'cash flow': 'budgets',
  'stock': 'inventory', 'inventory': 'inventory', 'fifo': 'inventory', 'weighted': 'inventory',
  'measurement': 'measurement', 'convert': 'measurement', 'conversion': 'measurement',
  'data': 'statistics', 'stats': 'statistics', 'mean': 'statistics', 'median': 'statistics', 'mode': 'statistics',
  'macro': 'macroeconomics', 'micro': 'microeconomics', 'gdp': 'macroeconomics', 'circular': 'macroeconomics',
  'monopoly': 'market failure', 'markets': 'market failure', 'externality': 'market failure',
  'development': 'development', 'growth': 'development', 'poverty': 'development', 'unemployment': 'development',
  'excretion': 'homeostasis', 'kidney': 'homeostasis', 'kidneys': 'homeostasis', 'temperature': 'homeostasis',
}

export function normalize(text: string) {
  return text.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9%\s]/g, ' ').replace(/\s+/g, ' ').trim()
}

export function tokens(text: string) {
  return normalize(text).split(' ').filter((word) => word.length > 0 && !STOP_WORDS.has(word))
}

function lev(a: string, b: string) {
  if (a === b) return 0
  const m = a.length, n = b.length
  if (!m || !n) return Math.max(m, n)
  let prev = Array.from({ length: n + 1 }, (_, i) => i)
  for (let i = 1; i <= m; i++) {
    const cur = [i]
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    prev = cur
  }
  return prev[n]
}

// Tolerate small misspellings: distance 1 for words ≥4 chars, 2 for words ≥7 chars.
function fuzzyMatch(word: string, candidate: string) {
  if (word === candidate) return true
  const maxDist = candidate.length >= 7 ? 2 : candidate.length >= 4 ? 1 : 0
  return maxDist > 0 && Math.abs(word.length - candidate.length) <= maxDist && lev(word, candidate) <= maxDist
}

function expandTokens(words: string[]) {
  const expanded = new Set<string>()
  for (const word of words) {
    expanded.add(word)
    const synonym = SYNONYMS[word]
    if (synonym) expanded.add(synonym)
  }
  return expanded
}

export function scoreTopic(query: string, topic: BotTopic) {
  const qNorm = normalize(query)
  const qTokens = expandTokens(tokens(query))
  let score = 0
  for (const keyword of topic.keywords) {
    const kNorm = normalize(keyword)
    if (!kNorm) continue
    if (kNorm.includes(' ')) {
      // Phrase keyword: reward full phrase, partial credit per fuzzy word
      if (qNorm.includes(kNorm)) score += 6
      else for (const part of kNorm.split(' ')) {
        for (const word of qTokens) if (fuzzyMatch(word, part)) { score += 1; break }
      }
      continue
    }
    for (const word of qTokens) {
      if (fuzzyMatch(word, kNorm)) { score += kNorm.length >= 6 ? 3 : 2; break }
    }
  }
  // Title words carry weight too
  for (const part of normalize(topic.title).split(' ')) {
    for (const word of qTokens) if (fuzzyMatch(word, part)) { score += 2; break }
  }
  return score
}

export function matchTopic(query: string, topics: BotTopic[]) {
  let best: BotTopic | null = null
  let bestScore = 0
  for (const topic of topics) {
    const s = scoreTopic(query, topic)
    if (s > bestScore) { bestScore = s; best = topic }
  }
  return bestScore >= 3 && best ? { topic: best, score: bestScore } : null
}

const EXAMPLE_RE = /\b(example|eg|e\.g|sample|demonstrate|show me|worked)\b/
const SIMPLER_RE = /\b(simpler|simply|simple|easier|easy|el5|dumb|layman|again|rephrase|understand|confus)\b/
const MORE_RE = /\b(more|detail|deeper|expand|elaborate|continue)\b/
const QUIZ_RE = /\b(quiz|test me|questions?|mcq|practice|practise|exam)\b/
const RESOURCE_RE = /\b(notes?|paper|papers|memo|document|file|resource|download|pdf|past ?paper|guideline|book)\b/
const GREETING_RE = /^(hi|hello|hey|sawubona|molo|hoe gaan|good (morning|afternoon|evening)|yo|sup)\b/
const THANKS_RE = /\b(thanks|thank you|thx|cool|great|nice|awesome|helpful)\b/

function resourceMatches(query: string, topic: BotTopic | null, resources: BotResource[]) {
  const qNorm = normalize(query)
  const qTokens = expandTokens(tokens(query))
  const scored = resources.map((res) => {
    const haystack = `${res.title} ${res.fileName}`
    const hNorm = normalize(haystack)
    let score = 0
    for (const word of qTokens) if (hNorm.includes(word)) score += 2
    for (const word of expandTokens(tokens(haystack))) {
      for (const q of qTokens) if (fuzzyMatch(q, word)) { score += 1; break }
    }
    if (topic) for (const keyword of topic.keywords.slice(0, 4)) {
      const kNorm = normalize(keyword)
      if (kNorm && hNorm.includes(kNorm)) score += 2
    }
    if (qNorm.includes(`term ${res.term}`)) score += 2
    return { res, score }
  })
  return scored.filter((item) => item.score >= 2).sort((a, b) => b.score - a.score).slice(0, 3).map((item) => item.res)
}

export function respond(input: string, context: BotContext, knowledge: SubjectKnowledge, resources: BotResource[]): BotTurn {
  const query = input.trim()
  const replies: BotReply[] = []
  let lastTopicId = context.lastTopicId

  const push = (reply: BotReply) => replies.push(reply)
  const lastTopic = () => knowledge.topics.find((topic) => topic.id === lastTopicId) ?? null

  if (!query) return { replies, context }
  if (GREETING_RE.test(normalize(query))) {
    push({ kind: 'text', text: `Hi! I'm your ${knowledge.subject} study buddy. Ask me about a topic, say "quiz me", or paste a calculation — for example a quadratic like x² − 5x + 6 = 0.` })
    return { replies, context }
  }

  // 1) Calculators first — numbers + patterns are unambiguous.
  const calc = tryCalculate(query, knowledge.subject)
  if (calc) { push({ kind: 'steps', title: calc.title, steps: calc.steps }); return { replies, context } }

  // 2) Follow-up intents on the last topic.
  const wantsExample = EXAMPLE_RE.test(normalize(query))
  const wantsSimpler = SIMPLER_RE.test(normalize(query)) && !wantsExample
  const wantsMore = MORE_RE.test(normalize(query))
  const topic = matchTopic(query, knowledge.topics)?.topic ?? null
  const followup = (wantsExample || wantsSimpler || wantsMore) && !topic ? lastTopic() : null

  if (wantsExample && (topic ?? followup)) {
    const t = (topic ?? followup)!
    push({ kind: 'text', text: `Here's a worked example for ${t.title}:\n\n${t.example}` })
    lastTopicId = t.id
    return { replies, context: { lastTopicId } }
  }
  if ((wantsSimpler || wantsMore) && (topic ?? followup)) {
    const t = (topic ?? followup)!
    push({ kind: 'text', text: wantsSimpler ? `Simply put — ${t.title}:\n\n${t.simpler}` : `More on ${t.title}:\n\n${t.explanation}` })
    lastTopicId = t.id
    return { replies, context: { lastTopicId } }
  }

  // 3) Quiz intent — on the matched topic, or the last one.
  if (QUIZ_RE.test(normalize(query))) {
    const t = topic ?? lastTopic() ?? knowledge.topics[0]
    if (t) {
      lastTopicId = t.id
      push({ kind: 'quiz', topicId: t.id, topicTitle: t.title })
      return { replies, context: { lastTopicId } }
    }
  }

  // 4) Topic match → explanation (+ gently offer more).
  if (topic) {
    lastTopicId = topic.id
    push({ kind: 'text', text: `${topic.title}\n\n${topic.explanation}\n\nSay "give me an example", "explain simpler", or "quiz me".` })
    const found = resourceMatches(query, topic, resources)
    if (found.length) push({ kind: 'resources', text: 'I also found this in your library:', resources: found })
    return { replies, context: { lastTopicId } }
  }

  // 5) Resource search when they ask for materials.
  if (RESOURCE_RE.test(normalize(query)) || resourceMatches(query, lastTopic(), resources).length) {
    const found = resourceMatches(query, lastTopic(), resources)
    if (found.length) {
      push({ kind: 'resources', text: 'I found these resources in your library:', resources: found })
      return { replies, context }
    }
    push({ kind: 'text', text: `I couldn't find any uploaded ${knowledge.subject} resources matching that yet. Your educator may not have published them — check the ${knowledge.subject} terms for what's available.` })
    return { replies, context }
  }

  // 6) Unknown — be honest, suggest real topics.
  if (THANKS_RE.test(normalize(query))) {
    push({ kind: 'text', text: `Anytime! Keep going — you're doing the work that counts.` })
    return { replies, context }
  }
  const suggestions = knowledge.topics.slice(0, 4).map((topicItem) => topicItem.title).join(' · ')
  push({ kind: 'text', text: `I'm not sure about that one — I don't want to guess. I only cover ${knowledge.subject}. Try asking about: ${suggestions}, or say "quiz me".` })
  return { replies, context }
}
