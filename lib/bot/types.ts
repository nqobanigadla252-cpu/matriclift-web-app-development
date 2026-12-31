// Shared types for the offline study bot. No AI service — pure in-app logic.

export type QuizQuestion = {
  question: string
  options: string[]
  answerIndex: number
  explanation: string
}

export type BotTopic = {
  id: string
  title: string
  /** words/phrases learners might type — include synonyms and common misspellings */
  keywords: string[]
  /** plain-language explanation shown first */
  explanation: string
  /** even simpler rephrasing for "explain that more simply" */
  simpler: string
  /** worked example for "give me an example" */
  example: string
  quiz: QuizQuestion[]
  /** flagged until an educator checks the content — shown subtly in the UI */
  needsEducatorReview: boolean
}

export type SubjectKnowledge = {
  subject: string
  topics: BotTopic[]
}

export type BotResource = {
  id: string
  title: string
  fileName: string
  subject: string
  term: number
}

export type BotReply =
  | { kind: 'text'; text: string }
  | { kind: 'steps'; title: string; steps: string[] }
  | { kind: 'quiz'; topicId: string; topicTitle: string }
  | { kind: 'resources'; text: string; resources: BotResource[] }
