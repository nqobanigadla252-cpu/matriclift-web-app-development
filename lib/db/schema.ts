import { bigint, boolean, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core'

export const users = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull(),
  image: text('image'),
  subjects: text('subjects'),
  role: text('role').notNull().default('learner'),
  createdAt: timestamp('createdAt', { withTimezone: false }).notNull(),
  updatedAt: timestamp('updatedAt', { withTimezone: false }).notNull(),
})

export const sessions = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt', { withTimezone: false }).notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt', { withTimezone: false }).notNull(),
  updatedAt: timestamp('updatedAt', { withTimezone: false }).notNull(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
})

export const accounts = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt', { withTimezone: false }),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt', { withTimezone: false }),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt', { withTimezone: false }).notNull(),
  updatedAt: timestamp('updatedAt', { withTimezone: false }).notNull(),
})

export const verifications = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt', { withTimezone: false }).notNull(),
  createdAt: timestamp('createdAt', { withTimezone: false }).notNull(),
  updatedAt: timestamp('updatedAt', { withTimezone: false }).notNull(),
})

export const educators = pgTable('educators', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  subject: text('subject').notNull(),
  initials: text('initials').notNull(),
  color: text('color').notNull(),
  bio: text('bio').notNull(),
  rating: text('rating').notNull(),
  fee: integer('fee').notNull(),
  languages: text('languages').notNull(),
  availability: text('availability').notNull(),
  phone: text('phone').notNull(),
  email: text('email').notNull(),
  userId: text('userId').notNull(),
  createdAt: timestamp('createdAt', { withTimezone: false }).notNull(),
  updatedAt: timestamp('updatedAt', { withTimezone: false }).notNull(),
  whatsapp: text('whatsapp'),
  photo: text('photo'),
  feeNotes: text('feeNotes').notNull(),
  visible: boolean('visible').notNull(),
})

export const learningMaterials = pgTable('learning_materials', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  type: text('type').notNull(),
  subject: text('subject').notNull(),
  term: integer('term').notNull(),
  fileName: text('fileName').notNull(),
  pathname: text('pathname').notNull(),
  url: text('url').notNull(),
  contentType: text('contentType').notNull(),
  sizeBytes: bigint('sizeBytes', { mode: 'number' }).notNull(),
  year: integer('year').notNull(),
  createdAt: timestamp('createdAt', { withTimezone: false }).notNull(),
  userId: text('userId').notNull(),
  status: text('status').notNull(),
  views: integer('views').notNull(),
  downloads: integer('downloads').notNull(),
  educatorName: text('educatorName'),
})

export const sessionRequests = pgTable('session_requests', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  learnerId: text('learnerId').notNull(),
  learnerName: text('learnerName').notNull(),
  learnerEmail: text('learnerEmail').notNull(),
  learnerPhone: text('learnerPhone'),
  subject: text('subject').notNull(),
  preferredTime: text('preferredTime').notNull(),
  notes: text('notes').notNull(),
  status: text('status').notNull(),
  meetingLink: text('meetingLink'),
  educatorReply: text('educatorReply'),
  createdAt: timestamp('createdAt', { withTimezone: false }).notNull(),
  updatedAt: timestamp('updatedAt', { withTimezone: false }).notNull(),
})

export const announcements = pgTable('announcements', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  status: text('status').notNull(),
  createdAt: timestamp('createdAt', { withTimezone: false }).notNull(),
  updatedAt: timestamp('updatedAt', { withTimezone: false }).notNull(),
})

export const quizzes = pgTable('quizzes', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  title: text('title').notNull(),
  subject: text('subject').notNull(),
  term: integer('term').notNull(),
  description: text('description').notNull(),
  questions: text('questions').notNull(),
  status: text('status').notNull(),
  educatorName: text('educatorName').notNull(),
  createdAt: timestamp('createdAt', { withTimezone: false }).notNull(),
  updatedAt: timestamp('updatedAt', { withTimezone: false }).notNull(),
})

export const quizSubmissions = pgTable('quiz_submissions', {
  id: text('id').primaryKey(),
  quizId: text('quizId').notNull(),
  learnerId: text('learnerId').notNull(),
  learnerName: text('learnerName').notNull(),
  learnerEmail: text('learnerEmail').notNull(),
  answers: text('answers').notNull(),
  score: integer('score').notNull(),
  maxScore: integer('maxScore').notNull(),
  pendingMarks: integer('pendingMarks').notNull(),
  createdAt: timestamp('createdAt', { withTimezone: false }).notNull(),
})

export const chatThreads = pgTable('chat_threads', {
  id: text('id').primaryKey(),
  learnerId: text('learnerId').notNull(),
  learnerName: text('learnerName').notNull(),
  learnerEmail: text('learnerEmail').notNull(),
  subject: text('subject').notNull(),
  createdAt: timestamp('createdAt', { withTimezone: false }).notNull(),
  updatedAt: timestamp('updatedAt', { withTimezone: false }).notNull(),
})

export const chatMessages = pgTable('chat_messages', {
  id: text('id').primaryKey(),
  threadId: text('threadId').notNull(),
  senderId: text('senderId').notNull(),
  senderName: text('senderName').notNull(),
  senderRole: text('senderRole').notNull(),
  body: text('body').notNull(),
  createdAt: timestamp('createdAt', { withTimezone: false }).notNull(),
})

export type EducatorRecord = typeof educators.$inferSelect
export type NewEducatorRecord = typeof educators.$inferInsert
export type LearningMaterialRecord = typeof learningMaterials.$inferSelect
export type NewLearningMaterialRecord = typeof learningMaterials.$inferInsert
export type SessionRequestRecord = typeof sessionRequests.$inferSelect
export type AnnouncementRecord = typeof announcements.$inferSelect
export type QuizRecord = typeof quizzes.$inferSelect
export type QuizSubmissionRecord = typeof quizSubmissions.$inferSelect
export type ChatThreadRecord = typeof chatThreads.$inferSelect
export type ChatMessageRecord = typeof chatMessages.$inferSelect
