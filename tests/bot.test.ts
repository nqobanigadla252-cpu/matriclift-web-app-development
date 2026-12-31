// Tests for the offline study bot: matching logic + every calculator.
// Run: node --experimental-transform-types tests/bot.test.ts
import { strict as assert } from 'node:assert'
import { respond, matchTopic, normalize, type BotContext } from '../lib/bot/engine'
import { tryCalculate } from '../lib/bot/calculators'
import { getKnowledge } from '../lib/bot/knowledge'

let passed = 0
let failed = 0
function check(name: string, fn: () => void) {
  try { fn(); passed++; console.log(`  ✓ ${name}`) }
  catch (error) { failed++; console.error(`  ✗ ${name}\n    ${(error as Error).message}`) }
}

const math = getKnowledge('Mathematics')!
const accounting = getKnowledge('Accounting')!
const mathLit = getKnowledge('Mathematical Literacy')!
const physSci = getKnowledge('Physical Sciences')!
const blank = (): BotContext => ({ lastTopicId: null })

console.log('\n-- Matching --')
check('exact keyword hits the right topic', () => {
  const match = matchTopic('what is natural selection?', getKnowledge('Life Sciences')!.topics)
  assert.equal(match?.topic.id, 'ls-evolution')
})
check('synonyms reach the topic (derivatives → differentiation)', () => {
  const match = matchTopic('help me with derivatives', math.topics)
  assert.equal(match?.topic.id, 'math-calculus')
})
check('small spelling mistakes still match (quadratc)', () => {
  const match = matchTopic('quadratc equations', math.topics)
  assert.ok(match, 'expected a match')
  assert.equal(match.topic.id, 'math-functions')
})
check('cross-subject nonsense does not match', () => {
  const match = matchTopic('quantum entanglement wormhole physics', math.topics)
  assert.equal(match, null)
})
check('vat keyword in math lit hits finance topic', () => {
  const match = matchTopic('how does vat work', mathLit.topics)
  assert.equal(match?.topic.id, 'ml-finance')
})

console.log('\n-- Conversation behaviour --')
check('greeting gets a friendly intro', () => {
  const turn = respond('hi', blank(), math, [])
  assert.equal(turn.replies[0].kind, 'text')
})
check('topic answer sets lastTopicId for follow-ups', () => {
  const turn = respond('what is trigonometry', blank(), math, [])
  assert.equal(turn.context.lastTopicId, 'math-trigonometry')
})
check('"give me an example" follows up on last topic', () => {
  const first = respond('explain calculus', blank(), math, [])
  const second = respond('give me an example', first.context, math, [])
  assert.equal(second.context.lastTopicId, 'math-calculus')
  assert.match((second.replies[0] as { text: string }).text, /worked example/i)
})
check('"explain that more simply" uses simpler text', () => {
  const first = respond('what is momentum', blank(), physSci, [])
  const second = respond('explain that more simply', first.context, physSci, [])
  assert.match((second.replies[0] as { text: string }).text, /simply put/i)
})
check('"quiz me" returns a quiz on the current topic', () => {
  const first = respond('tell me about probability', blank(), math, [])
  const second = respond('quiz me', first.context, math, [])
  assert.equal(second.replies[0].kind, 'quiz')
  assert.equal((second.replies[0] as { topicId: string }).topicId, 'math-probability')
})
check('unknown question admits it and suggests topics', () => {
  const turn = respond('who won the world cup in 1998', blank(), math, [])
  const text = (turn.replies[0] as { text: string }).text
  assert.match(text, /not sure/i)
  assert.match(text, /Functions and graphs/)
})
check('resource search links matching documents', () => {
  const resources = [{ id: 'r1', title: 'Trigonometry revision pack', fileName: 'trig-revision.pdf', subject: 'Mathematics', term: 2 }]
  const turn = respond('any notes on trigonometry?', blank(), math, resources)
  const resReply = turn.replies.find((r) => r.kind === 'resources')
  assert.ok(resReply, 'expected a resources reply')
  assert.equal((resReply as { resources: { id: string }[] }).resources[0].id, 'r1')
})
check('bot stays in its own subject', () => {
  const turn = respond('what is DNA?', blank(), accounting, [])
  const text = (turn.replies[0] as { text: string }).text
  assert.match(text, /Accounting/)
})

console.log('\n-- Mathematics calculators --')
check('quadratic x² − 5x + 6 = 0 → roots 3 and 2', () => {
  const r = tryCalculate('solve x^2 - 5x + 6 = 0', 'Mathematics')!
  const joined = r.steps.join(' ')
  assert.match(joined, /x₁ = .+ = 3/)
  assert.match(joined, /x₂ = .+ = 2/)
})
check('quadratic with no real roots says so', () => {
  const r = tryCalculate('x^2 + 2x + 5 = 0', 'Mathematics')!
  assert.match(r.steps.join(' '), /no real roots/i)
})
check('arithmetic sequence nth term', () => {
  const r = tryCalculate('arithmetic sequence 2, 5, 8 term 6', 'Mathematics')!
  assert.match(r.steps.join(' '), /T6 = 2 \+ \(6 − 1\) × 3 = 2 \+ 15 = 17/)
})
check('geometric sequence nth term', () => {
  const r = tryCalculate('geometric sequence 3, 6, 12 term 5', 'Mathematics')!
  assert.match(r.steps.join(' '), /T5 = 3 × 2\^\(5 − 1\) = 3 × 16 = 48/)
})

console.log('\n-- Accounting calculators --')
check('current ratio shows working', () => {
  const r = tryCalculate('current ratio 240000 and 150000', 'Accounting')!
  assert.match(r.steps.join(' '), /240 ?000 ÷ 150 ?000/)
  assert.match(r.steps.join(' '), /= 1\.6 : 1/)
})
check('acid test ratio', () => {
  const r = tryCalculate('acid test ratio 80000 and 100000', 'Accounting')!
  assert.match(r.steps.join(' '), /= 0\.8 : 1/)
})
check('gross profit percentage', () => {
  const r = tryCalculate('gross profit 120000 on sales of 400000', 'Accounting')!
  assert.match(r.steps.join(' '), /= 30%/)
})
check('net profit percentage', () => {
  const r = tryCalculate('net profit 50000 on sales of 250000', 'Accounting')!
  assert.match(r.steps.join(' '), /= 20%/)
})

console.log('\n-- Mathematical Literacy calculators --')
check('VAT added to excl price', () => {
  const r = tryCalculate('vat on 200', 'Mathematical Literacy')!
  assert.match(r.steps.join(' '), /VAT = 200 × 15% = R30/)
  assert.match(r.steps.join(' '), /= R230/)
})
check('VAT removed from incl price', () => {
  const r = tryCalculate('price 230 including vat', 'Mathematical Literacy')!
  assert.match(r.steps.join(' '), /R30/)
  assert.match(r.steps.join(' '), /R200/)
})
check('simple interest', () => {
  const r = tryCalculate('simple interest on 5000 at 8% for 3 years', 'Mathematical Literacy')!
  assert.match(r.steps.join(' '), /= R1200/)
  assert.match(r.steps.join(' '), /Total amount = 5000 \+ 1200 = R6200/)
})
check('compound interest', () => {
  const r = tryCalculate('compound interest on 5000 at 8% for 3 years', 'Mathematical Literacy')!
  assert.match(r.steps.join(' '), /A = R6298\.56/)
})
check('map scale cm → km', () => {
  const r = tryCalculate('map scale 1:50000, 4cm', 'Mathematical Literacy')!
  assert.match(r.steps.join(' '), /4 × 50000 = 200000 cm/)
  assert.match(r.steps.join(' '), /= 2 km/)
})

console.log('\n-- Physical Sciences calculators --')
check('F = ma', () => {
  const r = tryCalculate('force f=ma 5 2', 'Physical Sciences')!
  assert.match(r.steps.join(' '), /F = 5 × 2 = 10 N/)
})
check('a = F ÷ m when acceleration asked', () => {
  const r = tryCalculate('acceleration of a 4 kg mass with force 20 N', 'Physical Sciences')!
  assert.match(r.steps.join(' '), /a = F ÷ m = 20 ÷ 4 = 5 m\/s²/)
})
check('equations of motion for a falling object', () => {
  const r = tryCalculate('object dropped falls for 3 s', 'Physical Sciences')!
  const joined = r.steps.join(' ')
  assert.match(joined, /v = u \+ at = 0 \+ 9\.8 × 3 = 29\.4 m\/s/)
  assert.match(joined, /= 44\.1 m/)
})
check('moles n = m ÷ M', () => {
  const r = tryCalculate('moles in 10 g where M is 100', 'Physical Sciences')!
  assert.match(r.steps.join(' '), /n = m ÷ M = 10 ÷ 100 = 0\.1 mol/)
})

console.log('\n-- Integrity --')
check('every subject has 5 topics with required fields', () => {
  for (const name of ['Mathematics', 'Accounting', 'Mathematical Literacy', 'Physical Sciences', 'Economics', 'Life Sciences', 'Geography', 'Business Studies']) {
    const knowledge = getKnowledge(name)!
    assert.ok(knowledge, `missing knowledge for ${name}`)
    assert.equal(knowledge.topics.length, 5, `${name} should have 5 topics`)
    for (const topic of knowledge.topics) {
      assert.ok(topic.title && topic.explanation && topic.simpler && topic.example, `${topic.id} missing fields`)
      assert.ok(topic.keywords.length >= 3, `${topic.id} needs ≥3 keywords`)
      assert.ok(topic.quiz.length >= 3, `${topic.id} needs ≥3 quiz questions`)
      for (const q of topic.quiz) assert.ok(q.options.length >= 3 && q.answerIndex < q.options.length && q.explanation, `${topic.id} quiz question malformed`)
      assert.equal(topic.needsEducatorReview, true, `${topic.id} should be flagged for educator review`)
    }
  }
})
check('normalize strips punctuation and case', () => {
  assert.equal(normalize("What's F=ma?"), 'whats f ma')
})

console.log(`\n${passed} passed, ${failed} failed\n`)
process.exit(failed ? 1 : 0)
