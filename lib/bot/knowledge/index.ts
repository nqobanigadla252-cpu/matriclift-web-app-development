import type { SubjectKnowledge } from '../types'
import { mathematicsKnowledge } from './mathematics'
import { accountingKnowledge } from './accounting'
import { mathematicalLiteracyKnowledge } from './mathematical-literacy'
import { physicalSciencesKnowledge } from './physical-sciences'
import { economicsKnowledge } from './economics'
import { lifeSciencesKnowledge } from './life-sciences'
import { geographyKnowledge } from './geography'
import { businessStudiesKnowledge } from './business-studies'

const registry: Record<string, SubjectKnowledge> = {
  Mathematics: mathematicsKnowledge,
  Accounting: accountingKnowledge,
  'Mathematical Literacy': mathematicalLiteracyKnowledge,
  'Physical Sciences': physicalSciencesKnowledge,
  Economics: economicsKnowledge,
  'Life Sciences': lifeSciencesKnowledge,
  Geography: geographyKnowledge,
  'Business Studies': businessStudiesKnowledge,
}

export function getKnowledge(subject: string) {
  return registry[subject] ?? null
}
