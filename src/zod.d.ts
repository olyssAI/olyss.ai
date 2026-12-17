declare module 'next/dist/compiled/zod' {
  interface Field {
    trim(): Field
    min(n: number, message?: string): Field
    max(n: number, message?: string): Field
    email(message: string): Field
    uuid(): Field
    optional(): Field
    default(value: string): Field
  }
  export const z: {
    string(): Field
    enum(values: [string, ...string[]]): Field
    object(shape: Record<string, Field>): { strict(): unknown }
  }
}
