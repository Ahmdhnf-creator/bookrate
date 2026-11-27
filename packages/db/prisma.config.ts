import 'dotenv/config'
import { defineConfig, env } from 'prisma/config'

// Prisma 7: `datasource.url` dipindah dari schema.prisma ke config file.
export default defineConfig({
  schema: 'schema.prisma',
  datasource: {
    url: env('DATABASE_URL'),
  },
})
