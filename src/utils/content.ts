import type { CollectionEntry } from 'astro:content'
import type { Language } from '@/i18n/config'
import type { Post } from '@/types'
import { getCollection, render } from 'astro:content'
import { defaultLocale } from '@/config'
import tagAliases from '@/config/tag-aliases.json'
import { memoize } from '@/utils/cache'

const metaCache = new Map<string, { minutes: number }>()

/**
 * 为文章添加元数据，包括阅读时间
 *
 * @param post 需要增强元数据的文章
 * @returns 带有阅读时间信息的增强文章
 */
async function addMetaToPost(post: CollectionEntry<'posts'>): Promise<Post> {
  const cacheKey = `${post.id}-${post.data.lang || 'universal'}`
  const cachedMeta = metaCache.get(cacheKey)
  if (cachedMeta) {
    return {
      ...post,
      remarkPluginFrontmatter: cachedMeta,
    }
  }

  const { remarkPluginFrontmatter } = await render(post)
  const meta = remarkPluginFrontmatter as { minutes: number }
  metaCache.set(cacheKey, meta)

  return {
    ...post,
    remarkPluginFrontmatter: meta,
  }
}

/**
 * 查找同一语言内的重复文章别名
 *
 * @param posts 需要检查的文章数组
 * @returns 关于重复别名的描述性错误消息数组
 */
export async function checkPostSlugDuplication(
  posts: CollectionEntry<'posts'>[],
): Promise<string[]> {
  const slugMap = new Map<
    string,
    { universal: boolean, langs: Map<string, number> }
  >()
  const duplicates: string[] = []

  posts.forEach((post) => {
    const lang = post.data.lang
    const slug = post.data.abbrlink || post.id

    let entry = slugMap.get(slug)
    if (!entry) {
      entry = { universal: false, langs: new Map() }
      slugMap.set(slug, entry)
    }

    if (!lang) {
      // 通用文章（lang: ''）渲染所有语言
      if (entry.universal) {
        duplicates.push(
          `在通用文章中发现重复的别名"${slug}"（适用于所有语言）`,
        )
      }
      entry.universal = true
    }
    else {
      const count = entry.langs.get(lang) || 0
      if (count > 0) {
        duplicates.push(`在"${lang}"语言文章中发现重复的别名"${slug}"`)
      }
      entry.langs.set(lang, count + 1)
    }
  })

  // 跨语言碰撞：通用文章渲染所有语言，与任意语言专属文章同 slug 时会在该语言
  // 路由下生成重复 URL（如 /en/posts/foo/ 由通用文章与 en 文章同时生成），
  // 构建期 Astro 会抛 duplicate route，此检查需提前以可读信息捕获
  for (const [slug, entry] of slugMap) {
    if (!entry.universal)
      continue
    for (const lang of entry.langs.keys()) {
      const url = lang === defaultLocale
        ? `/posts/${slug}/`
        : `/${lang}/posts/${slug}/`
      duplicates.push(
        `别名"${slug}"同时被通用文章与"${lang}"语言文章使用，将在 ${url} 生成重复路由`,
      )
    }
  }

  return duplicates
}

/**
 * 获取所有文章（包括置顶文章，生产环境中排除草稿）
 *
 * @param lang 需要筛选的语言代码，默认为站点默认语言
 * @returns 按语言筛选、增强元数据并按日期排序的文章
 */
async function _getPosts(lang?: Language) {
  const currentLang = lang || defaultLocale

  const filteredPosts = await getCollection(
    'posts',
    ({ data }: CollectionEntry<'posts'>) => {
      // 仅在开发模式下显示草稿
      const shouldInclude = import.meta.env.DEV || !data.draft
      return (
        shouldInclude && (data.lang === currentLang || data.lang === '')
      )
    },
  )

  const enhancedPosts = await Promise.all(filteredPosts.map(addMetaToPost))

  return enhancedPosts.sort(
    (a, b) => b.data.published.valueOf() - a.data.published.valueOf(),
  )
}

export const getPosts = memoize(
  // 在 memoize 包装层归一化 undefined → defaultLocale，
  // 确保 getPosts() 与 getPosts(defaultLocale) 共享同一缓存键
  (lang: Language = defaultLocale) => _getPosts(lang),
)

/**
 * 获取所有非置顶文章
 *
 * @param lang 需要筛选的语言代码，默认为站点默认语言
 * @returns 非置顶文章，按语言筛选
 */
async function _getRegularPosts(lang?: Language) {
  const posts = await getPosts(lang)
  return posts.filter((post) => {
    if (post.data.pin)
      return false
    const tags = post.data.tags || []
    // 与 getColumnPosts() 同一套判据，两者互补：专栏不会同时出现在打字机的
    // 「最新发布」里，也不会因为漏写标签而从两边一起消失
    const isColumn
      = post.id.startsWith('column/')
        || tags.some(
          tag =>
            tag.toLowerCase() === '专栏'
            || tag.toLowerCase() === 'journal',
        )
    // 审美提升系列与专栏同理：归资源页，不进 /posts/ 列表与首页「最新发布」。
    // 判据同样是「目录 或 标签」双保险，避免漏写标签时静默漏掉。
    const isShenmei
      = post.id.startsWith('shenmei/')
        || tags.includes('审美提升')
    return !isColumn && !isShenmei
  })
}

export const getRegularPosts = memoize(_getRegularPosts)

/**
 * 获取置顶文章并按置顶优先级排序
 *
 * @param lang 需要筛选的语言代码，默认为站点默认语言
 * @returns 按置顶值降序排列的置顶文章
 */
async function _getPinnedPosts(lang?: Language) {
  const posts = await getPosts(lang)
  return posts
    .filter((post) => {
      if (!post.data.pin || post.data.pin <= 0)
        return false
      const tags = post.data.tags || []
      return !tags.some(
        tag =>
          tag.toLowerCase() === '专栏'
          || tag.toLowerCase() === 'journal',
      )
    })
    .sort((a, b) => (b.data.pin ?? 0) - (a.data.pin ?? 0))
}

export const getPinnedPosts = memoize(_getPinnedPosts)

/**
 * 按年份分组文章并在每一年内排序
 *
 * @param lang 需要筛选的语言代码，默认为站点默认语言
 * @returns 按年份分组的文章映射（年份降序），每一年内的文章按日期排序
 */
async function _getPostsByYear(lang?: Language): Promise<Map<number, Post[]>> {
  const posts = await getRegularPosts(lang)
  const yearMap = new Map<number, Post[]>()

  posts.forEach((post: Post) => {
    const year = post.data.published.getFullYear()
    let yearPosts = yearMap.get(year)
    if (!yearPosts) {
      yearPosts = []
      yearMap.set(year, yearPosts)
    }
    yearPosts.push(post)
  })

  // 在每一年内按完整日期降序排列
  yearMap.forEach((yearPosts) => {
    yearPosts.sort(
      (a, b) => b.data.published.valueOf() - a.data.published.valueOf(),
    )
  })

  return new Map([...yearMap.entries()].sort((a, b) => b[0] - a[0]))
}

export const getPostsByYear = memoize(_getPostsByYear)

/**
 * 按标签分组文章
 *
 * @param lang 需要筛选的语言代码，默认为站点默认语言
 * @returns 键为标签名称、值为具有该标签的文章数组的映射
 */
async function _getPostsGroupByTags(lang?: Language) {
  const posts = await getPosts(lang)
  const tagMap = new Map<string, Post[]>()

  posts.forEach((post: Post) => {
    const seen = new Set<string>()
    post.data.tags?.forEach((tag: string) => {
      // 别名与格式变体（如 tech-sharing）统一折进规范名，不生成重复标签页
      const canonical = getCanonicalTag(tag)
      if (seen.has(canonical))
        return
      seen.add(canonical)
      let tagPosts = tagMap.get(canonical)
      if (!tagPosts) {
        tagPosts = []
        tagMap.set(canonical, tagPosts)
      }
      tagPosts.push(post)
    })
  })

  return tagMap
}

export const getPostsGroupByTags = memoize(_getPostsGroupByTags)

/**
 * 获取所有标签并按文章数量排序
 *
 * @param lang 需要筛选的语言代码，默认为站点默认语言
 * @returns 按受欢迎程度排序的标签数组（文章最多优先）
 */
async function _getAllTags(lang?: Language) {
  const tagMap = await getPostsGroupByTags(lang)
  const tagsWithCount = Array.from(tagMap.entries())

  tagsWithCount.sort((a, b) => b[1].length - a[1].length)
  return tagsWithCount.map(([tag]) => tag)
}

export const getAllTags = memoize(_getAllTags)

/**
 * 获取包含特定标签的所有文章
 *
 * @param tag 需要筛选文章的标签名称
 * @param lang 需要筛选的语言代码，默认为站点默认语言
 * @returns 包含指定标签的文章数组
 */
async function _getPostsByTag(tag: string, lang?: Language) {
  const tagMap = await getPostsGroupByTags(lang)
  // 旧别名（如 design-tool）也能查到归并后的规范标签文章
  return tagMap.get(getCanonicalTag(tag)) ?? []
}

export const getPostsByTag = memoize(_getPostsByTag)

/**
 * 获取所有专栏文章
 *
 * 判据是「文件在 column/ 目录下」**或**「带专栏标签」—— 两种都算。只用标签会静默
 * 漏掉忘写标签的文章（2026-11-01 的 No.25 就是这样从首页报架和 /column/ 一起消失
 * 的，构建与 CI 全都正常）；只用目录会漏掉放在别处、但确实属于专栏的文章。这与
 * Obsidian 里 0-文章数据库.base 的「专栏」视图是同一套双判据。
 *
 * @param lang 需要筛选的语言代码，默认为站点默认语言
 * @returns 专栏文章数组，按发布日期降序
 */
async function _getColumnPosts(lang?: Language) {
  const posts = await getPosts(lang)
  const columnTags = ['专栏', 'Journal']
  return posts.filter(
    post =>
      post.id.startsWith('column/')
      || columnTags.some(tag => post.data.tags?.includes(tag)),
  )
}

export const getColumnPosts = memoize(_getColumnPosts)

/**
 * 获取所有审美提升系列文章
 *
 * 与 getColumnPosts() 同一套双判据：「文件在 shenmei/ 目录下」**或**「带审美提升标签」。
 * 系列归资源页展示（/shenmei/），不进 /posts/ 列表与首页「最新发布」。
 *
 * @param lang 需要筛选的语言代码，默认为站点默认语言
 * @returns 系列文章数组，按发布日期降序
 */
async function _getShenmeiPosts(lang?: Language) {
  const posts = await getPosts(lang)
  return posts.filter(
    post =>
      post.id.startsWith('shenmei/')
      || post.data.tags?.includes('审美提升'),
  )
}

export const getShenmeiPosts = memoize(_getShenmeiPosts)

/**
 * 获取包含多个标签中任意一个的所有文章（去重）
 *
 * @param tags 需要筛选文章的标签名称数组
 * @param lang 需要筛选的语言代码，默认为站点默认语言
 * @returns 包含指定标签的文章数组（去重并按日期排序）
 */
async function _getPostsByTags(tags: string[], lang?: Language) {
  const tagMap = await getPostsGroupByTags(lang)
  const postMap = new Map<string, Post>()

  tags.forEach((tag) => {
    const posts = tagMap.get(getCanonicalTag(tag)) ?? []
    posts.forEach((post) => {
      postMap.set(post.id, post)
    })
  })

  return Array.from(postMap.values()).sort(
    (a, b) => b.data.published.valueOf() - a.data.published.valueOf(),
  )
}

// 内部 memoized 版本先声明，避免 getPostsByTags 包装函数引用时出现 TDZ 错误
const _memoizedPostsByTags = memoize(_getPostsByTags)

/**
 * 获取包含多个标签中任意一个的所有文章（去重）
 * 调用前对 tags 排序，确保 ["A","B"] 与 ["B","A"] 共享同一 memoize 缓存键
 *
 * @param tags 需要筛选文章的标签名称数组
 * @param lang 需要筛选的语言代码，默认为站点默认语言
 * @returns 包含指定标签的文章数组（去重并按日期排序）
 */
export function getPostsByTags(tags: string[], lang?: Language) {
  return _memoizedPostsByTags([...tags].sort(), lang)
}

interface TagNameEntry {
  canonical: string
  aliases?: string[]
}

interface TagConcept {
  id: string
  names: Record<string, TagNameEntry>
}

const tagConcepts = tagAliases.concepts as TagConcept[]

// 标签名（规范名 + 别名）→ 规范名
const canonicalTagMap = new Map<string, string>()
// 规范名 → 所属概念，用于语言切换与语言支持判断
const tagConceptByCanonical = new Map<string, TagConcept>()

for (const concept of tagConcepts) {
  for (const entry of Object.values(concept.names)) {
    canonicalTagMap.set(entry.canonical, entry.canonical)
    tagConceptByCanonical.set(entry.canonical, concept)
    for (const alias of entry.aliases ?? [])
      canonicalTagMap.set(alias, entry.canonical)
  }
}

/**
 * 把标签写法归一到规范名（如 tech-sharing → Tech Sharing）。
 * 未登记在 tag-aliases.json 的标签原样返回。
 */
export function getCanonicalTag(tag: string): string {
  return canonicalTagMap.get(tag) ?? tag
}

/**
 * 标签所属概念的全部写法（各语言规范名与别名），用于匹配原始文章标签。
 */
function getTagConceptNames(tag: string): string[] {
  const concept = tagConceptByCanonical.get(getCanonicalTag(tag))
  if (!concept)
    return [tag]
  const names = new Set<string>()
  for (const entry of Object.values(concept.names)) {
    names.add(entry.canonical)
    for (const alias of entry.aliases ?? [])
      names.add(alias)
  }
  return [...names]
}

/**
 * 检查哪些语言支持特定标签
 *
 * @param tag 需要检查语言支持的标签名称
 * @returns 支持指定标签的语言代码数组
 */
async function _getTagSupportedLangs(tag: string): Promise<Language[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft)
  const { allLocales } = await import('@/config')

  const equivalentTags = getTagConceptNames(tag)

  return allLocales.filter(locale =>
    posts.some(
      post =>
        equivalentTags.some(equivalentTag =>
          post.data.tags?.includes(equivalentTag),
        )
        && (post.data.lang === locale || post.data.lang === ''),
    ),
  )
}

export const getTagSupportedLangs = memoize(_getTagSupportedLangs)

/**
 * 找到标签在目标语言里实际使用的名字（如 专栏 在英文版叫 Journal）。
 *
 * @param tag 当前语言的标签名
 * @param lang 目标语言
 * @returns 目标语言下确有文章使用的标签名；不存在时返回 null
 */
export async function getEquivalentTag(tag: string, lang: Language): Promise<string | null> {
  const concept = tagConceptByCanonical.get(getCanonicalTag(tag))
  if (!concept) {
    const normalized = getCanonicalTag(tag)
    return (await getPostsByTag(normalized, lang)).length > 0 ? normalized : null
  }
  // 同一概念在目标语言里的规范名；目标语言没有登记或没有文章时返回 null
  const target = concept.names[lang]?.canonical
  if (!target)
    return null
  return (await getPostsByTag(target, lang)).length > 0 ? target : null
}

/**
 * 获取所有文章的总字数
 * 中文字符、标点符号和英文单词每个计为一个字符
 *
 * @param lang 需要筛选的语言代码，默认为站点默认语言
 * @returns 总字数
 */
async function _getTotalWordCount(lang?: Language): Promise<number> {
  const posts = await getPosts(lang)
  let totalWords = 0

  for (const post of posts) {
    // 获取文章正文内容
    const textContent = post.body || ''

    // 计算中文字符（包括中文字符和标点符号）
    const chineseChars
      = textContent.match(/[\u4E00-\u9FA5\u3000-\u303F\uFF00-\uFFEF]/g)
        || []

    // 计算英文单词
    const englishWords = textContent.match(/[a-z]+/gi) || []

    totalWords += chineseChars.length + englishWords.length
  }

  return totalWords
}

export const getTotalWordCount = memoize(_getTotalWordCount)
