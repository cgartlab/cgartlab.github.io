import type { SitemapItem } from '@astrojs/sitemap'
import { readdirSync, readFileSync } from 'node:fs'
import { join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { unified } from '@astrojs/markdown-remark'
import mdx from '@astrojs/mdx'
import partytown from '@astrojs/partytown'
import sitemap from '@astrojs/sitemap'
import Compress from 'astro-compress'
import { defineConfig } from 'astro/config'
import rehypeKatex from 'rehype-katex'

import rehypeSlug from 'rehype-slug'
import remarkDirective from 'remark-directive'
import remarkMath from 'remark-math'
import UnoCSS from 'unocss/astro'

import { base, defaultLocale, themeConfig } from './src/config'
import { langMap } from './src/i18n/config'
import { isNoindexPath } from './src/lib/noindex.mjs'
import { rehypeCodeCopyButton } from './src/plugins/rehype-code-copy-button.mjs'
import { rehypeExternalLinks } from './src/plugins/rehype-external-links.mjs'
import { rehypeGlossary } from './src/plugins/rehype-glossary.ts'
import { rehypeHeadingAnchor } from './src/plugins/rehype-heading-anchor.mjs'
import { rehypeImageProcessor } from './src/plugins/rehype-image-processor.mjs'
import { rehypeMermaidBlock } from './src/plugins/rehype-mermaid-block.mjs'
import { remarkContainerDirectives } from './src/plugins/remark-container-directives.mjs'
import { remarkGlossary } from './src/plugins/remark-glossary.ts'
import { remarkLeafDirectives } from './src/plugins/remark-leaf-directives.mjs'
import { remarkReadingTime } from './src/plugins/remark-reading-time.mjs'

const { url: site } = themeConfig.site
const { imageHostURL } = themeConfig.preload ?? {}
const imageConfig = imageHostURL
  ? { image: { domains: [imageHostURL], remotePatterns: [{ protocol: 'https' }] } }
  : {}

function buildLastmodMap(): {
  lastmodMap: Map<string, string>
  pairedAbbrlinks: Set<string>
} {
  const lastmodMap = new Map<string, string>()
  // 收集每个 abbrlink 对应的语言集合，用于判断双语文章配对
  const abbrlinkLangs = new Map<string, Set<string>>()
  const postsDir = fileURLToPath(new URL('./src/content/posts', import.meta.url))

  function walk(dir: string): void {
    const entries = readdirSync(dir, { withFileTypes: true })
    for (const entry of entries) {
      const fullPath = join(dir, entry.name)
      if (entry.isDirectory()) {
        walk(fullPath)
      }
      else if (entry.isFile() && /\.(?:md|mdx)$/.test(entry.name)) {
        const content = readFileSync(fullPath, 'utf-8')
        const frontmatter = content.split('---', 3)[1]
        if (!frontmatter)
          continue

        let updated = ''
        let published = ''
        let abbrlink = ''
        let lang = ''
        let isDraft = false

        for (const line of frontmatter.split('\n')) {
          const trimmed = line.trim()
          if (trimmed.startsWith('updated:'))
            updated = trimmed.slice('updated:'.length).trim()

          if (trimmed.startsWith('published:'))
            published = trimmed.slice('published:'.length).trim()

          if (trimmed.startsWith('abbrlink:'))
            abbrlink = trimmed.slice('abbrlink:'.length).trim()

          if (trimmed.startsWith('lang:'))
            lang = trimmed.slice('lang:'.length).trim()

          if (trimmed.startsWith('draft:'))
            isDraft = trimmed.slice('draft:'.length).trim() === 'true'
        }

        // Skip drafts — mirror the route filter so no dead keys or warnings are emitted
        if (isDraft)
          continue

        // 收集 abbrlink 的语言分布，用于判断双语文章配对（zh ↔ en）
        if (abbrlink) {
          let langSet = abbrlinkLangs.get(abbrlink)
          if (!langSet) {
            langSet = new Set<string>()
            abbrlinkLangs.set(abbrlink, langSet)
          }
          // lang 为空表示 universal（lang: '' 渲染所有语言）
          langSet.add(lang || 'universal')
        }

        const lastmod = updated || published
        if (!lastmod)
          continue

        // Generate slug
        let slug: string
        if (abbrlink) {
          slug = abbrlink
        }
        else {
          // Fallback must mirror post.id semantics (keeps '-en' suffix and subdir prefix),
          // matching the route layer (posts/[slug].astro uses post.id as the slug).
          // Normalize Windows separators so keys match real URLs on any platform.
          const relPath = fullPath.slice(postsDir.length + 1).split(sep).join('/')
          slug = relPath.replace(/\.(md|mdx)$/, '')
        }

        // Encode each path segment
        const encodedSlug = slug.split('/').map(encodeURIComponent).join('/')

        // Strip YAML quoting and inline comments so the map agrees with the
        // collection schema, which parses these via a real YAML parser
        const raw = lastmod.replace(/^["']|["']$/g, '').split(' #')[0].trim()
        const parsed = new Date(raw)
        if (Number.isNaN(parsed.valueOf())) {
          console.warn(`[sitemap] invalid lastmod "${lastmod}" in ${fullPath}, skipping`)
          continue
        }
        const lastmodIso = parsed.toISOString()

        // Determine which URL(s) this file serves based on its lang,
        // so zh/en files never overwrite each other regardless of readdirSync order
        if (lang === 'en') {
          lastmodMap.set(`/en/posts/${encodedSlug}/`, lastmodIso)
        }
        else if (lang === 'zh') {
          lastmodMap.set(`/posts/${encodedSlug}/`, lastmodIso)
        }
        else {
          // universal (lang '') renders in every locale
          lastmodMap.set(`/posts/${encodedSlug}/`, lastmodIso)
          lastmodMap.set(`/en/posts/${encodedSlug}/`, lastmodIso)
        }
      }
    }
  }

  walk(postsDir)

  // 双语配对：universal 文章（渲染所有语言）或同时存在 zh + en 版本
  const pairedAbbrlinks = new Set<string>()
  for (const [slug, langs] of abbrlinkLangs) {
    if (langs.has('universal') || (langs.has('zh') && langs.has('en')))
      pairedAbbrlinks.add(slug)
  }

  return { lastmodMap, pairedAbbrlinks }
}

const { lastmodMap, pairedAbbrlinks } = buildLastmodMap()

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always', // 不建议更改
  compressHTML: true,
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'viewport', // hover, tap, viewport, load
  },
  ...imageConfig,
  i18n: {
    locales: Object.entries(langMap).map(([path, codes]) => ({
      path,
      codes: [...codes] as [string, ...string[]],
    })),
    defaultLocale,
  },
  integrations: [
    UnoCSS({}),
    mdx(),
    partytown({
      config: {
        // ⚠️ 2026-11-17 起站内已没有 type="text/partytown" 的脚本：
        // GA / Umami 改成普通 async 脚本了（主线程读同意，dataLayer 必须同线程）。
        // 集成与 patches/@qwik.dev__partytown 目前是空转，移除需要动 lockfile，
        // 单独开 PR 处理，别在这里顺手删。
        forward: ['dataLayer.push', 'gtag'],
      },
    }),
    sitemap({
      serialize(item: SitemapItem): SitemapItem | undefined {
        const url = new URL(item.url)
        const pathname = url.pathname

        // 与 src/worker.mjs 的 noindex 规则保持同步：noindex 页面不应出现在 sitemap 中，
        // 否则 sitemap（收录信号）与 X-Robots-Tag（排除信号）相互冲突。
        // 两者共用 src/lib/noindex.mjs 的 isNoindexPath()，修改任一处必须同步另一处。
        // glossary 有意保留可索引，不在清单内。
        if (isNoindexPath(pathname))
          return undefined

        const lm = lastmodMap.get(pathname)
        const result: SitemapItem = lm ? { ...item, lastmod: lm } : { ...item }

        // 双语文章（zh ↔ en 配对）添加 hreflang alternate
        const slugMatch = pathname.match(/\/posts\/([^/]+)\/?$/)
        if (slugMatch) {
          const slug = decodeURIComponent(slugMatch[1])
          if (pairedAbbrlinks.has(slug)) {
            const encodedSlug = slugMatch[1]
            const zhUrl = `${site}/posts/${encodedSlug}/`
            const enUrl = `${site}/en/posts/${encodedSlug}/`
            result.links = [
              { lang: 'zh', hreflang: 'zh', url: zhUrl },
              { lang: 'en', hreflang: 'en', url: enUrl },
              { lang: 'x-default', hreflang: 'x-default', url: zhUrl },
            ]
          }
        }

        return result
      },
    }),
    Compress({
      CSS: true,
      HTML: true,
      Image: false,
      JavaScript: true,
      SVG: false,
    }),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [
        remarkDirective,
        remarkMath,
        remarkContainerDirectives,
        remarkLeafDirectives,
        remarkReadingTime,
        remarkGlossary,
      ],
      rehypePlugins: [
        rehypeKatex,
        rehypeMermaidBlock,
        rehypeSlug,
        rehypeHeadingAnchor,
        rehypeImageProcessor,
        rehypeGlossary,
        rehypeExternalLinks,
        rehypeCodeCopyButton,
      ],
    }),
    syntaxHighlight: {
      type: 'shiki',
      excludeLangs: ['mermaid'],
    },
    shikiConfig: {
      // 可用主题: https://shiki.style/themes
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
  },
  vite: {
    build: {
      chunkSizeWarningLimit: 1000,
    },
    plugins: [
      {
        name: 'prefix-font-urls-with-base',
        transform(code, id) {
          if (!id.split('?')[0].endsWith('src/styles/font.css')) {
            return null
          }

          return code.replace(/url\(\s*(['"]?)\/fonts\//g, `url($1${base}/fonts/`)
        },
      },
    ],
  },
  devToolbar: {
    enabled: false,
  },
})
