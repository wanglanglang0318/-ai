import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const releaseDir = resolve(rootDir, 'release')

const copyList = [
  'dist',
  'server',
  'package.json',
  'package-lock.json',
  '.env.example',
  'start.bat',
  'start.sh',
]

if (!existsSync(resolve(rootDir, 'dist/index.html'))) {
  console.error('[错误] 请先运行 npm run build')
  process.exit(1)
}

if (existsSync(releaseDir)) {
  rmSync(releaseDir, { recursive: true, force: true })
}
mkdirSync(releaseDir, { recursive: true })

for (const item of copyList) {
  const src = resolve(rootDir, item)
  const dest = resolve(releaseDir, item)
  if (!existsSync(src)) continue
  cpSync(src, dest, { recursive: true })
}

writeFileSync(
  resolve(releaseDir, '使用说明.txt'),
  `带货文案生成器 - 部署包

1. 复制 .env.example 为 .env，填入 API Key
2. Windows: 双击 start.bat
   Mac/Linux: chmod +x start.sh && ./start.sh
3. 浏览器打开 http://localhost:8080

加密 Key: npm run encrypt-key -- <你的Key>
`,
  'utf8',
)

console.log('\n打包完成: release/')
console.log('将 release 文件夹复制到目标机器，配置 .env 后运行 start.bat 即可\n')
