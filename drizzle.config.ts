import type { Config } from 'drizzle-kit'

export default {
  schema: './src/lib/db/schema/index.ts',
  out: './migrations',
  driver: 'better-sqlite',
  dbCredentials: {
    url: './data/app.db',
  },
} satisfies Config
