import type { Enquiry } from './enquiry'
export const statuses = ['New', 'In progress', 'Resolved'] as const
export type Status = (typeof statuses)[number]
export type Submission = Omit<Enquiry, 'website'>
export type EnquiryRecord = Submission & { status: Status; createdAt: string; version: string }
export type InboxPage = { email: string; expiresAt: number; entries: EnquiryRecord[]; next: string }
