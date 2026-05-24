import { config } from 'dotenv'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')

if (!process.env.VERCEL) {
  config({ path: resolve(rootDir, '.env') })
}
