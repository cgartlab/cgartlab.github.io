/**
 * 校验 RSS/Atom Feed 内容与实际发布的文章是否一致
 * 用法: pnpm verify-feed 或 tsx scripts/verify-feed.ts
 *
 * 注意: Feed 默认只包含最新的 25 篇文章，因此"文章存在但 Feed 中缺失"
 * 不是问题。只有"Feed 中存在但文章已删除"才是真正的数据不一致问题。
 *
 * 同时断言「审美提升（shenmei）系列」的归属约定（见 AGENTS.md「CONTENT CONVENTIONS」）：
 * - 不进 /posts/ 列表与首页「最新发布」（getRegularPosts 按 shenmei/ 目录或 审美提升 标签排除）
 * - 保留在 RSS/Atom 中：feed 里的 shenmei 条目必须与「按发布时间取前 25 篇」窗口内的 shenmei 一致
 *
 * 本脚本无法 import src/utils/content.ts（它依赖 astro:content），
 * 故在脚本内镜像 getShenmeiPosts / getRegularPosts 的判据；改动那边时请同步这里。
 */

import fs from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import glob from 'fast-glob'

interface Discrepancy {
  type: 'missing_in_posts'
  slug: string
  title?: string
}

interface FeedItem {
  link: string
  title: string
}

interface PostFrontmatterPartial {
  title?: string
  published?: string
  draft?: boolean
  abbrlink?: string
  lang?: string
  tags?: string[]
  pin?: boolean
}

interface PostMeta {
  slug: string
  title: string
  /** 相对 src/content/posts 的路径，正斜杠分隔（如 shenmei/审美提升 001.md） */
  id: string
  lang: string
  tags: string[]
  published?: string
  pin?: boolean
}

const FEED_WINDOW = 25

/** getShenmeiPosts() 的判据：shenmei/ 目录 或 带「审美提升」标签（见 src/utils/content.ts） */
function isShenmei(post: PostMeta): boolean {
  return post.id.startsWith('shenmei/') || post.tags.includes('审美提升')
}

/** 与 src/utils/feed.ts 一致的语言筛选：lang 为空（通用）计入所有语言 */
function matchesLang(post: PostMeta, lang: string): boolean {
  return post.lang === lang || post.lang === ''
}

/**
 * 剥 CDATA 包装并反转义实体。
 *
 * feed 库（xml-js）把 title/description 一律写成 <![CDATA[…]]>。原先的正则
 * /<!\[CDATA\[([^\]]*)\]\]>/ 遇到标题里含 "]" 就会匹配失败，退化到非 CDATA 分支
 * 后同样匹配不上，最终报出空标题。这里改为先取内层文本再剥包装。
 *
 * 与 src/lib/tg.mjs 的 stripCDATA 同源：两边运行在不同的运行时（构建脚本 vs
 * Worker），不互相 import，各自维护一份。
 */
function unwrapTagText(raw: string): string {
  const trimmed = raw.trim()

  // xml-js 遇正文内嵌的 "]]>" 会拆成 ]]]]><![CDATA[>，先还原再剥
  const inner = trimmed.startsWith('<![CDATA[') && trimmed.endsWith(']]>')
    ? trimmed.slice(9, -3).replace(/\]\]\]><!\[CDATA\[>/g, ']]>')
    : trimmed

  return inner
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, '\'')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .trim()
}

/**
 * 解析 RSS（<item>）或 Atom（<entry>）Feed。
 * RSS 的链接是 <link>…</link>，Atom 的是 <link href="…"/>，两种都要认。
 */
async function parseFeed(xmlPath: string): Promise<FeedItem[]> {
  const content = await fs.readFile(xmlPath, 'utf-8')
  const isAtom = /<entry>/.test(content)
  const blockRegex = isAtom ? /<entry>([\s\S]*?)<\/entry>/g : /<item>([\s\S]*?)<\/item>/g
  const items: FeedItem[] = []

  let match

  while (true) {
    match = blockRegex.exec(content)
    if (!match)
      break
    const itemContent = match[1]
    const link = isAtom
      ? itemContent.match(/<link[^>]+\bhref="([^"]+)"/)?.[1]
      : itemContent.match(/<link>([^<]*)<\/link>/)?.[1]
    const titleRaw = itemContent.match(/<title(?:\s[^>]*)?>([\s\S]*?)<\/title>/)

    if (link) {
      items.push({
        link: link.trim().replace(/\/$/, ''),
        title: titleRaw ? unwrapTagText(titleRaw[1]) : '',
      })
    }
  }

  return items
}

function unquote(value: string): string {
  if ((value.startsWith('"') && value.endsWith('"'))
    || (value.startsWith('\'') && value.endsWith('\''))) {
    return value.slice(1, -1)
  }
  return value
}

/**
 * 解析文章 frontmatter 的少量字段（title / published / draft / abbrlink / lang / tags / pin）。
 * 换行符必须兼容 CRLF：Obsidian / Windows 编辑过的文章会写成 \r\n，
 * 只认 \n 会让整篇被静默跳过（表现为「已删除但仍在 Feed 中」的误报）。
 */
function parseFrontmatter(content: string): PostFrontmatterPartial | null {
  const frontmatterMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!frontmatterMatch)
    return null

  const frontmatter: PostFrontmatterPartial = {}
  let inTags = false

  for (const line of frontmatterMatch[1].split(/\r?\n/)) {
    const trimmed = line.trim()
    if (inTags) {
      if (!trimmed)
        continue
      if (trimmed.startsWith('- ')) {
        frontmatter.tags ??= []
        frontmatter.tags.push(unquote(trimmed.slice(2).trim()))
        continue
      }
      inTags = false
    }

    const colonIndex = line.indexOf(':')
    if (colonIndex === -1)
      continue

    const key = line.slice(0, colonIndex).trim()
    const value = unquote(line.slice(colonIndex + 1).trim())

    if (key === 'title') {
      frontmatter.title = value
    }
    else if (key === 'published') {
      frontmatter.published = value
    }
    else if (key === 'draft') {
      frontmatter.draft = value === 'true'
    }
    else if (key === 'abbrlink') {
      frontmatter.abbrlink = value
    }
    else if (key === 'lang') {
      frontmatter.lang = value
    }
    else if (key === 'pin') {
      frontmatter.pin = value !== '' && value !== '0' && value !== 'false'
    }
    else if (key === 'tags') {
      if (value.startsWith('[')) {
        frontmatter.tags = value
          .slice(1, -1)
          .split(',')
          .map(item => unquote(item.trim()))
          .filter(Boolean)
      }
      else if (value === '') {
        inTags = true
      }
    }
  }

  return frontmatter
}

async function getPublishedPosts(contentDir: string): Promise<PostMeta[]> {
  const files = await glob('**/*.md', {
    cwd: contentDir,
    ignore: ['_images/**', '_files/**', '**/_*/**'],
  })

  const posts: PostMeta[] = []

  for (const file of files) {
    try {
      const filePath = path.join(contentDir, file)
      const content = await fs.readFile(filePath, 'utf-8')
      const frontmatter = parseFrontmatter(content)
      if (!frontmatter)
        continue
      if (frontmatter.draft)
        continue

      let slug = path.basename(file, path.extname(file))
      if (frontmatter.abbrlink)
        slug = frontmatter.abbrlink

      posts.push({
        slug,
        title: frontmatter.title ?? slug,
        id: file.split(path.sep).join('/'),
        lang: frontmatter.lang ?? '',
        tags: frontmatter.tags ?? [],
        published: frontmatter.published,
        pin: frontmatter.pin ?? false,
      })
    }
    catch {
      // Skip files that can't be read
    }
  }

  return posts
}

function extractSlugFromUrl(url: string): string {
  const match = url.match(/\/posts\/([^/]+)\/?$/)
  return match ? match[1] : ''
}

async function verifyFeedConsistency(feedPath: string): Promise<{
  feedItems: FeedItem[]
  postSlugs: Set<string>
  discrepancies: Discrepancy[]
}> {
  const contentDir = 'src/content/posts'

  try {
    await fs.access(feedPath)
  }
  catch {
    console.warn(`⚠️  RSS Feed 文件不存在，跳过校验: ${feedPath}`)
    return { feedItems: [], postSlugs: new Set(), discrepancies: [] }
  }

  const feedItems = await parseFeed(feedPath)
  const feedSlugs = feedItems.map(item => extractSlugFromUrl(item.link)).filter(Boolean)

  const posts = await getPublishedPosts(contentDir)
  const postSlugs = new Set(posts.map(p => p.slug))

  const discrepancies: Discrepancy[] = []

  // Only report truly problematic cases: deleted posts still in feed
  for (const slug of feedSlugs) {
    if (!postSlugs.has(slug)) {
      const item = feedItems.find(i => extractSlugFromUrl(i.link) === slug)
      discrepancies.push({
        type: 'missing_in_posts',
        slug,
        title: item?.title,
      })
    }
  }

  return { feedItems, postSlugs, discrepancies }
}

interface ShenmeiCheck {
  lang: string
  feedFile: string
  /** 该语言全部已发布 shenmei 数（getShenmeiPosts 口径） */
  published: number
  /** 按发布时间取前 25 篇窗口内的 shenmei 数（feed 应包含的数量） */
  expected: number
  /** feed 中实际 shenmei 条目 slug */
  actual: string[]
  ok: boolean
  detail: string
}

/**
 * 断言 shenmei 约定：Feed 包含审美提升系列，且数量与「发布窗口内」的已发布数一致。
 * 说明：feed 只取前 25 篇；若 shenmei 篇数大于 25 或不在窗口内，expected 会小于 published，
 * 这是 feed 的 25 篇上限所致，不是缺陷——断言比对的是「窗口内应出现」。
 */
async function verifyShenmeiInFeed(lang: string, feedPath: string): Promise<ShenmeiCheck> {
  const contentDir = 'src/content/posts'
  const posts = await getPublishedPosts(contentDir)
  const langPosts = posts.filter(p => matchesLang(p, lang))
  const shenmeiPosts = langPosts.filter(isShenmei)
  const windowPosts = [...langPosts]
    .sort((a, b) => new Date(b.published ?? 0).getTime() - new Date(a.published ?? 0).getTime())
    .slice(0, FEED_WINDOW)
  const expected = windowPosts.filter(isShenmei).map(p => p.slug).sort()

  const feedItems = await parseFeed(feedPath)
  const actual = feedItems
    .map(item => extractSlugFromUrl(item.link))
    .filter(slug => slug && shenmeiPosts.some(p => p.slug === slug))
    .sort()

  const same = expected.length === actual.length && expected.every((slug, i) => slug === actual[i])

  return {
    lang,
    feedFile: feedPath,
    published: shenmeiPosts.length,
    expected: expected.length,
    actual,
    ok: same,
    detail: same
      ? `${actual.length} 篇（窗口内应出现 ${expected.length} 篇，全部已发布 shenmei ${shenmeiPosts.length} 篇）`
      : `期望 [${expected.join(', ')}]，实际 [${actual.join(', ')}]`,
  }
}

interface ExcludedCheck {
  lang: string
  page: string
  /** 页面里出现的 shenmei slug */
  leaked: string[]
  ok: boolean
}

/**
 * 断言 /posts/ 列表页与首页「最新发布」不含 shenmei 链接。
 * 这是 getRegularPosts 排除逻辑的产物级兜底：即便脚本内镜像判据没覆盖到，
 * 只要页面真的渲染了 shenmei 链接就会红。
 */
async function verifyShenmeiExcluded(lang: string, pagePath: string): Promise<ExcludedCheck> {
  const html = await fs.readFile(pagePath, 'utf-8')
  const slugs = Array.from(html.matchAll(/posts\/([a-z0-9-]+)\//g), m => m[1])
  const leaked = [...new Set(slugs.filter(slug => slug.startsWith('shenmei-')))].sort()
  return { lang, page: pagePath, leaked, ok: leaked.length === 0 }
}

interface ProductCheck {
  name: string
  file: string
  ok: boolean
  detail: string
}

/**
 * 断言 shenmei 仍保留在搜索索引与标签页中（用户拍板的约定：不进列表，但保留在订阅与检索里）。
 * 搜索索引按语言分文件（JSON 数组，取 slug 字段）；标签页只有中文一份（/tags/审美提升/），
 * 故只做一次全局断言，不与英文索引比对。
 */
async function verifyShenmeiKeptInProducts(): Promise<ProductCheck[]> {
  const results: ProductCheck[] = []
  const contentDir = 'src/content/posts'
  const posts = await getPublishedPosts(contentDir)
  const shenmeiPosts = posts.filter(isShenmei)
  const zhExpected = shenmeiPosts
    .filter(p => matchesLang(p, 'zh'))
    .map(p => p.slug)
    .sort()

  for (const lang of ['zh', 'en']) {
    const expected = shenmeiPosts
      .filter(p => matchesLang(p, lang))
      .map(p => p.slug)
      .sort()
    const indexFile = path.join('dist', 'api', 'search-index', `${lang}.json`)
    try {
      const raw = JSON.parse(await fs.readFile(indexFile, 'utf-8')) as Array<{ slug?: string }>
      const actual = raw.map(item => item.slug ?? '').filter(slug => slug.startsWith('shenmei-')).sort()
      const same = expected.length === actual.length && expected.every((slug, i) => slug === actual[i])
      results.push({
        name: `搜索索引 (${lang})`,
        file: indexFile,
        ok: same,
        detail: same ? `含 ${actual.length} 篇 shenmei` : `期望 ${expected.length} 篇，实际 ${actual.length} 篇`,
      })
    }
    catch {
      results.push({ name: `搜索索引 (${lang})`, file: indexFile, ok: false, detail: '文件不存在或无法解析' })
    }
  }

  const tagFile = path.join('dist', 'tags', '审美提升', 'index.html')
  try {
    const html = await fs.readFile(tagFile, 'utf-8')
    const actual = [...new Set(Array.from(html.matchAll(/\/posts\/(shenmei-\d+)\//g), m => m[1]))].sort()
    const same = zhExpected.length === actual.length && zhExpected.every((slug, i) => slug === actual[i])
    results.push({
      name: '标签页 /tags/审美提升/ (zh)',
      file: tagFile,
      ok: same,
      detail: same ? `含 ${actual.length} 篇 shenmei` : `期望 ${zhExpected.length} 篇，实际 ${actual.length} 篇`,
    })
  }
  catch {
    results.push({ name: '标签页 /tags/审美提升/ (zh)', file: tagFile, ok: false, detail: '文件不存在或无法读取' })
  }

  return results
}

function printReport(result: Awaited<ReturnType<typeof verifyFeedConsistency>>, label: string): void {
  const { feedItems, postSlugs, discrepancies } = result

  console.log(`\n📋 ${label} 校验报告`)
  console.log('='.repeat(50))
  console.log(`📬 Feed 条目数: ${feedItems.length}`)
  console.log(`📝 已发布文章数: ${postSlugs.size}`)
  console.log(`📌 Feed 限制: 最多显示 25 篇最新文章`)

  if (discrepancies.length === 0) {
    console.log(`\n✅ ${label} 内容与已发布文章完全一致！`)
    return
  }

  console.log(`\n🔴 ${label} 发现 ${discrepancies.length} 个问题:`)

  for (const item of discrepancies) {
    console.log(`   ⚠️  ${item.slug}${item.title ? ` (${item.title})` : ''} — 已删除但仍在 Feed 中`)
  }
}

async function main() {
  console.log('🔍 开始校验 RSS/Atom Feed...')

  const feedChecks = [
    { path: path.join('dist', 'rss.xml'), label: 'RSS Feed (zh)' },
    { path: path.join('dist', 'atom.xml'), label: 'Atom Feed (zh)' },
    { path: path.join('dist', 'en', 'rss.xml'), label: 'RSS Feed (en)' },
    { path: path.join('dist', 'en', 'atom.xml'), label: 'Atom Feed (en)' },
  ]

  let hasDiscrepancy = false

  try {
    for (const { path: feedPath, label } of feedChecks) {
      const result = await verifyFeedConsistency(feedPath)
      printReport(result, label)

      if (result.discrepancies.length > 0) {
        console.log('\n💡 提示: 重新构建网站以更新 Feed')
        hasDiscrepancy = true
      }
    }

    // —— 审美提升（shenmei）系列约定断言 ——
    console.log('\n📐 审美提升（shenmei）系列约定断言')
    console.log('='.repeat(50))
    console.log('约定: 不进 /posts/ 列表与首页「最新发布」；保留在 RSS/Atom、标签页与搜索索引中')

    for (const lang of ['zh', 'en']) {
      for (const format of ['rss.xml', 'atom.xml']) {
        const feedPath = lang === 'zh'
          ? path.join('dist', format)
          : path.join('dist', lang, format)
        const check = await verifyShenmeiInFeed(lang, feedPath)
        console.log(`${check.ok ? '✅' : '❌'} Feed 含 shenmei (${lang}, ${format}): ${check.detail}`)
        if (!check.ok)
          hasDiscrepancy = true
      }
    }

    const excludedPages = [
      { lang: 'zh', page: path.join('dist', 'posts', 'index.html') },
      { lang: 'en', page: path.join('dist', 'en', 'posts', 'index.html') },
      { lang: 'zh', page: path.join('dist', 'index.html') },
      { lang: 'en', page: path.join('dist', 'en', 'index.html') },
    ]
    for (const { lang, page } of excludedPages) {
      const check = await verifyShenmeiExcluded(lang, page)
      console.log(`${check.ok ? '✅' : '❌'} ${page} 不含 shenmei 链接${check.leaked.length > 0 ? `：泄漏 ${check.leaked.join(', ')}` : ''}`)
      if (!check.ok)
        hasDiscrepancy = true
    }

    for (const check of await verifyShenmeiKeptInProducts()) {
      console.log(`${check.ok ? '✅' : '❌'} ${check.name}: ${check.detail}`)
      if (!check.ok)
        hasDiscrepancy = true
    }

    if (hasDiscrepancy) {
      console.log('\n❌ 校验未通过')
      process.exit(1)
    }
    console.log('\n✅ 全部校验通过')
  }
  catch (error) {
    console.error('❌ 校验失败:', error)
    process.exit(1)
  }
}

main()
