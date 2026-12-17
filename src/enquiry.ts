import { z } from 'next/dist/compiled/zod'
import { contexts, type Context } from './model'
export type Enquiry = {
  name: string
  email: string
  company: string
  context: Context
  message: string
  website: string
  id: string
}
export type Errors = Partial<Record<keyof Enquiry, string>>
export const schema = z
  .object({
    name: z.string().trim().min(1, 'Enter your name.').max(100, 'Use up to 100 characters.'),
    email: z.string().trim().email('Enter a valid work email.').max(254),
    company: z.string().trim().max(160).optional().default(''),
    context: z.enum(Object.keys(contexts) as [string, ...string[]]),
    message: z.string().trim().min(1, 'Describe what you would like to improve.').max(3000),
    website: z.string().max(0).optional().default(''),
    id: z.string().uuid(),
  })
  .strict() as {
  safeParse: (
    input: unknown,
  ) =>
    | { success: true; data: Enquiry }
    | { success: false; error: { issues: { path: string[]; message: string }[] } }
}
