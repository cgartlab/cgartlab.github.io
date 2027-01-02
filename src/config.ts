import type { ThemeConfig } from '@/types'

export const themeConfig: ThemeConfig = {
  // SITE INFORMATION >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> START
  site: {
    // site title
    title: 'CG艺术实验室',
    // site subtitle
    subtitle: '探索数字创作的边界',
    // site description
    description:
      'CG艺术实验室（cgartlab.com）是一个专注于动态视觉设计、数字艺术、技术分享和知识管理的工作室。致力于为数字艺术爱好者、专业设计师和初学者以及商业客户，分享创作经验和提供服务。',
    // use i18n title/subtitle/description from src/i18n/ui.ts instead of static ones above
    i18nTitle: true, // true | false
    // author name
    author: 'ChenYang',
    // site url
    url: 'https://cgartlab.com',
    // base path
    // root directory for all pages and assets
    base: '/', // e.g., '/blog', '/docs'
    // favicon url
    // recommended formats: svg, png or ico
    favicon: '/icons/favicon.svg', // or https://cgartlab.com/favicon.svg
  },
  // SITE INFORMATION >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> END

  // COLOR SETTINGS >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> START
  color: {
    // default theme mode
    mode: 'auto', // light, dark, auto
    light: {
      // primary color
      // used for title, hover, etc
      // oklch color picker: https://oklch.com/
      'primary': 'oklch(25% 0.005 298)',
      // secondary color
      // used for post text
      'secondary': 'oklch(40% 0.005 298)',
      // background color
      'background': 'oklch(98% 0.012 85)', // #FFFAF0
      // highlight color - olive green
      // used for navbar underline, selected text bg, etc
      // 3.10:1 contrast against light background
      'highlight': 'oklch(41% 0.12 138)',
      // stage color - 首页装置的墨色
      // 与 primary 同色即可：装置在亮色下本来就该和正文同调
      'stage': 'oklch(25% 0.005 298)',
      // brass color - 装置（打字机压纸杆等）的黄铜件
      'brass': 'oklch(72% 0.052 74)',
      // paper color - 装置里纸张的固有色（亮色即票据/纸带的底色）
      'paper': 'oklch(99.2% 0.004 96)',
      // stage-dim - 标签网的次要墨（节点/连线），取自旧的 secondary 值
      'stage-dim': 'oklch(40% 0.005 298)',
    },
    dark: {
      // primary color（标题、链接、悬停态）
      // 2026-11-17：暗色模式的标题与正文统一为暖茶色 #d5b690（用户指定），
      // 强调色 highlight 保持不变；oklch 由 #d5b690 换算而来。
      'primary': 'oklch(79.4% 0.0623 72.4)',
      // secondary color（正文）
      // 与 primary 同色：层级改由字号/字重承担，不再靠明度差
      'secondary': 'oklch(79.4% 0.0623 72.4)',
      // background color
      'background': 'oklch(22% 0.005 298)',
      // highlight color - olive green
      // used for navbar underline, selected text bg, etc
      // 4.52:1 contrast against dark background
      'highlight': 'oklch(72% 0.14 138)',
      // stage color - 首页装置的墨色
      // 2026-11-17：暗色正文改成暖茶 #d5b690 后，装置不能跟着变紫，
      // 所以这里钉住改造前的中性冷墨（hue 298）。装置几何全部走这个 token。
      'stage': 'oklch(92% 0.005 298)',
      // brass color - 同上的暗色版本（略暗、略暖）
      'brass': 'oklch(68% 0.058 74)',
      // paper color - 暗色下不直接用，靠与 background 混合压暗
      // （labels.css 的票据、typewriter.css 的纸带都用这个 mix）
      'paper': 'oklch(99.2% 0.004 96)',
      // stage-dim - 同上的暗色版本（旧 secondary 值，保持网与装置同调）
      'stage-dim': 'oklch(77% 0.005 298)',
    },
  },
  // COLOR SETTINGS >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> END

  // TYPOGRAPHY SETTINGS >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> START
  // 版式 token 的单一声明源（与 color 同模式）：uno.config.ts 据此下发
  // --fs-* / --lh-* / --fw-* / --op-* 变量，src/styles 与组件 <style> 只引用变量。
  typography: {
    // 字号 5 档：1=12px 辅助/徽标 · 2=14px 正文（.heti 基准，勿单独改） · 3=16px 引导
    // · 4=20px 卡片/小标题 · 5=24px 页面标题。
    // 体系外例外（有意保留）：markdown.css 文章标题等比系（AGENTS 锁定）、
    // 文章大标题/站点名展示字号、home 装置 clamp 流体字号、0.85em 图注（随正文等比）。
    fontSize: {
      1: '0.75rem',
      2: '0.875rem',
      3: '1rem',
      4: '1.25rem',
      5: '1.5rem',
    },
    // 行高 4 档：无（图标/数字）· 紧凑（标题）· 正文 · 宽松（长文，.heti 用）
    lineHeight: {
      none: '1',
      tight: '1.25',
      body: '1.5',
      relaxed: '1.75',
    },
    // 字重 4 档（OPPOSans 只有 Regular/Bold 两张脸；medium/semibold 供衬线可变字体用）
    fontWeight: {
      regular: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
    },
    // 不透明度 3 档：交互态的淡/次/强调。
    // 例外：home 装置与 GithubHeatmap 的层级渐变是有意的视觉语汇，不进体系。
    opacity: {
      dim: '0.4',
      muted: '0.6',
      strong: '0.8',
    },
  },
  // TYPOGRAPHY SETTINGS >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> END

  // GLOBAL SETTINGS >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> START
  global: {
    // default language
    locale: 'zh', // de | en | es | fr | ja | ko | pl | pt | ru | zh | zh-tw
    // more languages
    // not fill in the locale code above again, can be an empty array []
    moreLocales: ['en'], // ['de', 'en', 'es', 'fr', 'ja', 'ko', 'pl', 'pt', 'ru', 'zh', 'zh-tw']
    // font styles for post text
    fontStyle: 'sans', // sans, serif
    // date format for posts
    dateFormat: 'YYYY-MM-DD', // YYYY-MM-DD, MM-DD-YYYY, DD-MM-YYYY, MONTH DAY YYYY, DAY MONTH YYYY
    // table of contents for posts
    toc: true, // true, false
    // KaTeX math rendering
    katex: true, // true, false
    // reduce motion
    reduceMotion: false, // true, false
    // max breadcrumb items for structured data
    maxBreadcrumbItems: 5, // 1-10
  },
  // GLOBAL SETTINGS >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> END

  // COMMENT SETTINGS >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> START
  comment: {
    // enable comment system
    enabled: true, // true, false
    // giscus
    // https://giscus.app/
    giscus: {
      repo: 'cgartlab/cgartlab.github.io',
      repoId: 'R_kgDONjVYtg',
      category: 'Announcements',
      categoryId: 'DIC_kwDONjVYts4C1Xlr',
      mapping: 'pathname',
      strict: '0',
      reactionsEnabled: '1',
      emitMetadata: '0',
      inputPosition: 'top',
    },
    // twikoo
    // https://twikoo.js.org/
    twikoo: {
      envId: '',
      // version: frontend version can be changed in package.json
    },
    // waline
    // https://waline.js.org/en/
    waline: {
      // server url

      // emoji url
      emoji: [
        'https://unpkg.com/@waline/emojis@1.2.0/tw-emoji',
        // 'https://unpkg.com/@waline/emojis@1.2.0/bmoji',
        // more emojis: https://waline.js.org/en/guide/features/emoji.html
      ],
      // gif search
      search: false, // true, false
      // image uploader
      imageUploader: false, // true, false
    },
  },
  // COMMENT SETTINGS >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> END

  // SEO SETTINGS >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> START
  seo: {
    // @twitter ID
    twitterID: '@cgartlab',
    // site verification
    verification: {
      // google search console
      // https://search.google.com/search-console
      google: '8khbCpQMGCKsofofozhN4HiFiJdTgh4thMH4hPjAEX8',
      // bing webmaster tools
      // https://www.bing.com/webmasters
      bing: '0a1a438e5ad54d9aa13d951bd5278ab2',
      // yandex webmaster
      // https://webmaster.yandex.com
      yandex: '',
      // baidu search
      // https://ziyuan.baidu.com
      baidu: 'sffrpCwYKC8GZmmT',
    },
    // google analytics
    // https://analytics.google.com
    googleAnalyticsID: 'G-P11QJ5R11Z',
    // umami analytics
    // https://cloud.umami.is
    umamiAnalyticsID: 'dab0e4b9-9cbf-43c3-af60-b09d3b545c38',
    // folo verification
    // https://folo.is/
    folo: {
      // feed ID
      feedID: '176704877999810560',
      // user ID
      userID: '41489823027795968',
    },
    // apiflash access key
    // automatically generate website screenshots for open graph images
    // get your access key at: https://apiflash.com/
    apiflashKey: '88d1af52b0eb40d08f7279b43add327d',
  },
  // SEO SETTINGS >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> END

  // FOOTER SETTINGS >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> START
  footer: {
    // social links
    links: [
      {
        name: 'Email',
        url: 'mailto:hello@cgartlab.com',
      },
      {
        name: 'RSS',
        url: '/rss.xml', // or /rss.xml
      },
      {
        name: 'Telegram',
        url: 'https://t.me/cg_artlab',
      },
      {
        name: 'GitHub',
        url: 'https://github.com/cgartlab',
      },
      {
        name: 'X',
        url: 'https://x.com/cgartlab',
      },
      {
        name: 'sspai',
        url: 'https://sspai.com/u/cgartlab/updates',
      },
      {
        name: 'Bilibili',
        url: 'https://space.bilibili.com/38043072',
      },
    ],
    // year of website start
    startYear: 2021,
    // enable word count display
    showWordCount: true, // true, false
  },
  // FOOTER SETTINGS >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> END

  // PRELOAD SETTINGS >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> START
  preload: {
    // image hosting url
    // optimize remote images in Markdown files to avoid cumulative layout shift
    imageHostURL: '',
    // custom google analytics js
    // for users who route analytics javascript to a customized domain
    // see https://gist.github.com/xiaopc/0602f06ca465d76bd9efd3dda9393738
    customGoogleAnalyticsJS: '',
    // custom umami analytics js
    // for users who deploy umami on their own, or route analytics javascript to a customized domain
    // see https://github.com/umami-software/umami/discussions/1026
    customUmamiAnalyticsJS: '',
  },
  // PRELOAD SETTINGS >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> END
}

export default themeConfig

export const base
  = themeConfig.site.base === '/'
    ? ''
    : themeConfig.site.base.replace(/\/$/, '')
export const defaultLocale = themeConfig.global.locale
export const moreLocales = themeConfig.global.moreLocales
export const allLocales = [defaultLocale, ...moreLocales]
