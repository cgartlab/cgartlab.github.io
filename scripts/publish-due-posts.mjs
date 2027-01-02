// 审美提升每日连载：把到期草稿翻为正式发布
// 由 .github/workflows/daily-publish.yml 每天北京时间 09:00（UTC 01:00）调用，
// 也可本地运行：node scripts/publish-due-posts.mjs [--date YYYY-MM-DD] [--dry-run]
//   --date     指定“今天”（默认取北京时间当前日期），用于测试
//   --dry-run  只报告将要发布的条目，不写回文件
// 漏跑自动补发：published 早于或等于“今天”的草稿会在下一次运行时一并发布。
import fs from 'node:fs'
import path from 'node:path'

const SHENMEI_PREFIX = 'shenmei-' // 目标系列：abbrlink 前缀（审美提升）
const POSTS_DIR = path.resolve('src/content/posts')
// 审美提升系列在 posts/shenmei/ 子目录（2026-12-25 从 posts 根目录迁入，
// 与 column/ 同一种组织方式：归资源页，不进文章列表）
const SHENMEI_DIR = path.join(POSTS_DIR, 'shenmei')

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const dateIdx = args.indexOf('--date')
const today
  = dateIdx !== -1 && /^\d{4}-\d{2}-\d{2}$/.test(args[dateIdx + 1] ?? '')
    ? args[dateIdx + 1]
    : new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10) // 北京时间

function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!m)
    return null
  const fm = {}
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Z][\w-]*):\s*(.*)$/i)
    if (kv)
      fm[kv[1]] = kv[2].trim()
  }
  return fm
}

const due = []
// 扫 shenmei/ 子目录；同时兼容该目录尚未建立时的根目录（防止迁移途中漏发）
const scanDirs = fs.existsSync(SHENMEI_DIR) ? [SHENMEI_DIR] : [POSTS_DIR]
for (const name of scanDirs.flatMap(dir =>
  fs.readdirSync(dir).filter(f => f.endsWith('.md')).map(f => path.join(dir, f)),
).sort()) {
  const file = name
  const text = fs.readFileSync(file, 'utf8')
  const fm = parseFrontmatter(text)
  if (!fm || !fm.abbrlink?.startsWith(SHENMEI_PREFIX))
    continue
  if (fm.draft !== 'true')
    continue
  const published = fm.published?.match(/^(\d{4}-\d{2}-\d{2})/)?.[1]
  if (!published || published > today)
    continue

  if (!dryRun) {
    const next = text.replace(/^draft: true$/m, 'draft: false')
    if (next === text)
      throw new Error(`${file}: 未找到 draft: true，中止`)
    fs.writeFileSync(file, next)
  }
  due.push(`${fm.abbrlink} (${published})`)
}

console.log(`北京日期 ${today}，到期草稿 ${due.length} 篇${dryRun ? '（dry-run，未写入）' : ''}`)
for (const item of due) console.log(`  发布 ${item}`)
console.log(due.length === 0 ? '无待发布内容' : `LIST=${due.map(d => d.split(' ')[0]).join(',')}`)
