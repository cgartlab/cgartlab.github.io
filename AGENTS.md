# AGENTS.md — cgartlab.github.io

> **会话约定**：开始任何工作前，先读根目录 `LESSONS.md`（本仓库从真实失误沉淀的「教训→规则」清单）并遵循其中所有规则；遇到新失误按其 §维护 追加。依据：Anthropic Claude Code memory/best practices + 社区 lessons.md 惯例。

个人主站 (cgartlab.com)。Astro 7 + UnoCSS 66 + TypeScript 6 + pnpm 11 + Node 24，
Cloudflare Worker + Static Assets 部署。

本文档是 Agent 在本仓库工作的唯一依据。**改代码前先读对应章节**，尤其是「设备与文件系统约束」
和「KEY QUIRKS」——本仓库有多处**看起来像优化、实际是兼容性必需**的配置。

## 目录结构

```
cgartlab.github.io/
├── astro.config.ts          # i18n、Markdown 管线（unified）、Vite、站点
├── uno.config.ts            # Wind3 + Attributify + theme preset，非 Tailwind
├── wrangler.jsonc           # Worker + Static Assets + Cron + KV 绑定
├── pnpm-workspace.yaml      # nodeLinker / allowBuilds / trustPolicy / overrides（安全钉版）
├── tsconfig.json · eslint.config.mjs
├── package.json             # 脚本入口，packageManager 锁 pnpm@11.10.0
├── AGENTS.md · README.md · CONTRIBUTING.md · CHANGELOG.md
├── .github/                 # CI、PR/Issue 模板、Dependabot、labeler
├── public/                  # 静态资源，直映射站点根，不经构建处理
│   ├── fonts/ giscus/ images/ feeds/ icons/ sounds/ posts/
│   ├── llms.txt · github-repos.json   # 构建生成
│   └── robots.txt · favicon.ico · 站点验证 txt（Google / 微信）
├── scripts/                 # 构建与运维脚本（tsx 运行）
├── dist/                    # 构建产物（gitignore，Worker 静态资源目录）
└── src/                     # 全部源码；本机同时是 Obsidian vault 根
    ├── worker.mjs           # Worker 入口：重定向 / 缓存头 / 安全头 / TG 推送
    ├── config.ts            # 站点元数据、导航、颜色、评论、SEO 单一声明源
    ├── content.config.ts    # 内容集合定义（posts / about / agreement）
    ├── content/             # 内容唯一来源
    │   ├── posts/           # 文章（*.md）、专栏（column/）、作品（works/）
    │   ├── posts/_images/   # 文章配图（403 张）
    │   ├── posts/_files/    # 文章附件
    │   ├── posts/0-文章数据库.base   # Obsidian Bases：草稿/专栏/已发布文章/已发布专栏 四视图
    │   └── about/ agreement/  # 独立集合（《用户协议》，2026-11-17 由三份旧文档合并）
    ├── assets/              # icons/ templates/ lqip/ lqip-map.json
    ├── components/          # Astro 组件（含 Widgets/）
    ├── layouts/             # Layout.astro · Head.astro
    ├── pages/               # [...lang]/ 动态路由 · api/ · 404
    ├── plugins/             # remark / rehype 插件（Markdown 管线）
    ├── styles/              # 纯 CSS 层，不经 UnoCSS transform
    ├── lib/                 # tg.mjs · github-contributions.ts · noindex.mjs
    ├── utils/               # content / feed / glossary / page / description / search / cache
    ├── i18n/                # config · lang · path · ui
    ├── data/                # glossary.ts · links.ts · github-contributions.json
    ├── config/              # tag-meta.json（标签页 SEO 定制）
    ├── types/               # TS 类型声明
    └── .obsidian/           # Obsidian vault 配置（gitignore，设备本地）
```

### 顶层模块职责

| 目录 | 职责 | 改动影响 |
|------|------|---------|
| `src/content/` | 内容唯一来源（文章/专栏/作品/图） | 写作目标，构建时采集 |
| `src/plugins/` | Markdown 管线插件（管线共 6 remark + 8 rehype，其中本地 10 个：4 remark + 6 rehype，其余为 npm 包） | **顺序敏感**，插入须确认依赖 |
| `src/styles/` | 纯 CSS 层，不经 UnoCSS transform | 必须用 CSS 变量引用颜色 |
| `src/lib/` + `src/worker.mjs` | 服务端逻辑（RSS→TG 推送、缓存头、安全头）+ 首页装置的构建期 SVG 生成器（`home/`）与 vendored anatomy kit（`anatomy/`） | 改动需 `wrangler` 部署验证；装置改动见「首页装置」 |
| `src/components/Home/` | 首页舞台：`HomeStage.astro`（构建期拼 SVG）+ `stage.client.ts`（装配/拆解/轮换/放大/打字）+ `copy.client.ts` | 运行时只动类名与 CSS 变量，几何在构建期定死 |
| `public/` | 静态资源，直映射站点根 | 文件名 = 线上 URL |
| `scripts/` | 构建/运维脚本 | 见 COMMANDS |
| `.github/` | CI、模板、Dependabot | 仓库已转 **public**；`protect-main` ruleset 只有「禁止删除分支 / 禁止强推」两条规则（2026-11-15 实测 2 条、无 required checks）→ **不阻止不合规合并**，合并前仍须自行确认 CI 全绿与评审结论 |

## COMMANDS

```bash
pnpm dev                  # astro check → astro dev (HMR 热更新，快速迭代，但不代表最终产物样式)
pnpm build                # astro check → fetch-github-repos → build → generate-llms → apply-lqip (顺序重要)
pnpm preview              # astro preview --host (局域网可访问，使用 dist/ 生产构建产物，最接近线上效果)
pnpm lint / lint:fix      # eslint (antfu config, 忽略 src/content/**)
pnpm astro                # Astro CLI 透传
pnpm new-post "标题"       # 创建 MD 文章 (src/content/posts/)，专栏自动放入 column/
pnpm format-posts         # CJK 文本规范化 (autocorrect)
pnpm apply-lqip           # 生成 LQIP 占位图 (写入 src/assets/)
pnpm verify-feed          # 验证 RSS/Atom feed 输出 (CI 中使用)
pnpm check-columns        # 校验专栏 tag 与期号（缺 tag / 期号解析不出 / 重复）(CI 中使用)
pnpm audit-glossary       # 审计术语表引用完整性
pnpm sync-docs            # 同步核心文档自动生成数据块 (版本/统计/管线，勿手改)
pnpm sync-docs:check      # 校验数据块是否最新 (CI 中使用，stale 则退出码 1)
pnpm fetch-github-repos   # 拉取 GitHub 仓库列表 → public/github-repos.json (build 前置)
pnpm update-gh-contributions  # 更新贡献热力图数据 → src/data/github-contributions.json
```

> ✅ **`fix-internal-links` 已移除** — `scripts/fix-internal-links.ts` 在 commit `183c767` 删除，
> `package.json` 的失效入口已一并清理，不要恢复。

<!-- DOC-FACTS:START -->
> 自动生成数据（由 `pnpm sync-docs` 更新，勿手改）

> 技术栈：Astro 7.4.7 · TypeScript 6.0.3 · UnoCSS 66.14.0 · pnpm 11.10.0 · Node 24
> 内容：219 个文章文件（130 中文 + 89 英文），专栏 27 期
> Markdown 管线：6 remark + 8 rehype 插件
> 脚本：16 个（apply-lqip / astro / audit-glossary / build / check-columns / dev / fetch-github-repos / format-posts / lint / lint:fix / new-post / preview / sync-docs / sync-docs:check / update-gh-contributions / verify-feed）
<!-- DOC-FACTS:END -->

## KEY QUIRKS

- **`trailingSlash: 'always'`** — 禁止修改，所有 URL 依赖该设置
- **pnpm only** — `package.json` 中 `packageManager` 强制 `pnpm@11.10.0`
- **LQIP 自动生成** — `src/assets/` 下图片由 `apply-lqip.ts` 管理，禁止手动编辑
- **文章图片** — 必须放在 `src/content/posts/_images/` 下
- **图片尺寸语法** — alt 支持 Obsidian 风格 `![描述|宽x高]`（也兼容仅 `|宽`）：`|` 后的纯数字段会解析为 `<img>` 的 `width`/`height`，且不会进入图注；`rehype-image-processor.mjs` 对**所有** `<img>` 剥离该尺寸段（含列表项内、与文字同行的图——这些不包 `<figure>`、不落 `width`），feed 走独立的 markdown-it 渲染（不经 rehype），在 `src/utils/feed.ts` 中同步剥离
- **正文字号 14px + 标题等比** — `.heti` 正文 `0.875rem`（14px），文章内标题按 14/17 ≈ 0.824 等比缩小（h1 26 / h2 23 / h3 20 / h4 16 / h5 15 / h6 13px，文章标题 30px），标题/正文比例约 1.65×；**改正文字号时必须同步缩放标题**，标题 `line-height` 已改为无单位比例。图注 `0.85em`、相关文章标签 `0.75rem` 同理
- **字体变量由 `preflights` 下发** — `unocss-preset-theme` 只为 `colors` 生成 `--un-preset-theme-colors-*`，**不处理 `fontFamily`**（其实现只遍历 preset 传入的 theme，数组值还会被按索引拆成多个变量）。`uno.config.ts` 因此用 `preflights` 自行下发 `--un-preset-theme-font-family-*`，供 `markdown.css` 与组件里的 `var(--un-preset-theme-font-family-serif)` 使用——**删掉该 preflight 会让文章标题全部退回 `font-sans`（OPPOSans）**；`font-serif` / `font-title` 等工具类编译为字面量栈，不受影响
- **版式 token 同由 `preflights` 下发** — 字号/行高/字重/不透明度的单一声明源是 `config.ts` 的 `themeConfig.typography`，`uno.config.ts` 据此下发 `--fs-1..5`（12/14/16/20/24px）/ `--lh-none|tight|body|relaxed`（1/1.25/1.5/1.75）/ `--fw-*`（400/500/600/700）/ `--op-dim|muted|strong`（0.4/0.6/0.8）；`src/styles` 与组件 `<style>` 里**只引用变量，不写原始值**。体系外例外：markdown.css 文章标题等比系（改正文字号必须同步缩放标题）、文章大标题与站点名展示字号、home 装置 clamp 流体字号、0.85em 图注、home 装置与热力图的不透明度渐变（有意语汇）。新增字号用网格档 `text-3/3.5/4/5/6`（=fs-1..5），勿引入第 6 档
- **ESLint 跳过** — `src/content/**` 完全忽略
- **pre-commit hook** — `simple-git-hooks` + `lint-staged` 自动 eslint --fix `.js/.ts/.astro`
- **Type suppressions** — 仅 1 处 (`@ts-expect-error` in MediaEmbed.astro)
- **`--at-apply` 已废弃** — `injectReset: true` 移除后，纯 CSS 文件中的 `--at-apply` 不再被 UnoCSS 处理，须转为显式 CSS 变量
- **颜色 token** — 所有颜色必须用 `oklch(var(--un-preset-theme-colors-*))` token，禁止裸色值 `#xxx`/`rgb()`。唯一例外：毛玻璃/阴影中的物理透明度 `rgba(0,0,0,α)` 和固定功能语义色（如错误红）
- **View Transitions 监听器** — 全局 `addEventListener` 必须配套 `astro:page-load`/`astro:before-swap`，`matchMedia` 需提取为模块级常量引用
- **iOS 滚动锁定** — 使用 `.scroll-lock` class（`overflow:hidden + position:fixed + width:100%`），开启前保存 `scrollY`，关闭后恢复
- **Shiki 双主题** — `shikiConfig.themes` 设 `light: 'github-light'` / `dark: 'github-dark'`，`.dark` 下代码高亮自动切换，无需额外 JS
- **Mermaid 排除 Shiki** — `syntaxHighlight.excludeLangs: ['mermaid']` 确保 Mermaid 代码块不被 Shiki 处理（要交给 Pele 读原文），由本地 `rehypeMermaidBlock` 改写成 `<pre class="mermaid">`
- **remark/rehype 顺序敏感** — 6 个 Remark + 8 个 Rehype 插件，后者依赖上游 ID 生成，插入新插件必须确认顺序
- **`color-mix()` 色彩空间差异** — 项目混用 `color-mix(in srgb, ...)` 和 `color-mix(in oklch, ...)`，不同浏览器渲染有细微色差
- **Giscus 主题 CSS 加载链路** — 主题 CSS 托管在本地 `public/giscus/`，通过绝对路径 `https://cgartlab.com/giscus/theme-*.css` 加载。必须用绝对路径，因为 Giscus iframe 的 origin 是 `giscus.app`，相对路径会解析为 `https://giscus.app/giscus/theme-*.css` → 404。改完重新部署即可生效，无需动上游仓库
- **`public/_headers` 不存在** — 已于 `25bb537`（#414）删除，缓存头/安全头全部由 `src/worker.mjs` 负责，不要在 `public/` 下重建
- **RSS/Atom 图片必须绝对化** — `src/utils/feed.ts` 的 `getAbsoluteImageUrl` 用 `import.meta.glob` 的键查表，
  而 markdown-it 会用 `mdurl.encode` 把链接目标里的中文/空格编码成 `%E4%B8%BA`/`%20`，两者不先对齐就必然查不到，
  `<img>` 会静默停留在 `../_images/...` 相对路径（第三方阅读器裂图）。查表前必须先 `decodeURIComponent`
  再剥 `../`/`./` 前缀，**顺序不能反**（前缀本身不被编码）
- **`pnpm lint` 当前不是绿的，且 CI 不跑它** — `54febc7` 对仓库跑过 prettier，与 antfu eslint config 的
  风格（2 空格 / 单引号 / 无分号）冲突，全仓约 1 万个 `style/*` error（formatting 类，`--fix` 可自动修）。
  因此：**不要在 bugfix PR 里跑 `eslint --fix`**（会把文件整体重排、淹没 diff），改完只跑 `pnpm build`
  + 相关脚本；统一格式化另开独立 PR
- **提交信息 hook 可被 `--no-verify` 绕过** — 上述格式基线冲突下，最小 diff 的修复需要用 `--no-verify`
  跳过 pre-commit 的 `eslint --fix`（PR #425 即如此），但必须在 PR 描述里说明理由
- **Bot 生成 issue 评估** — Daily Inspection Bot 会自动生成「最佳实践」类 issue（如「无测试覆盖」「硬编码值」「缺少冒烟测试」）。合并前必须评估实际风险：有没有真实 bug 历史、CI 是否已覆盖关键路径、ROI 值不值得。不值得修的应关闭并说明理由，而非盲目开 PR

## ARCHITECTURE

| Area | Path | Notes |
|------|------|-------|
| 内容集合 | `src/content.config.ts` | `posts`, `about`, `agreement` 三个集合 |
| i18n | `src/i18n/config.ts` | zh 默认, /en/ 路由前缀；zh-tw 基础设施（locale/UI/数据/文案）存在但**未启用**——`config.ts` 的 `moreLocales` 仅含 `en`，内容 schema 的 `lang` 字段不接受 `zh-tw` |
| 主题配置 | `src/config.ts` | 站点元数据、导航、颜色、评论、SEO |
| UnoCSS | `uno.config.ts` | Wind3 + Attributify + theme preset, 非 Tailwind |
| 路由 | `src/pages/[...lang]/` | 多语言前缀动态路由 |
| Telegram 推送 | `src/lib/tg.mjs` + Worker scheduled | RSS → 频道推送，KV 状态去重，Cron 每 15 分钟 + `/api/tg-notify` 手动触发 |
| Feed 生成 | `src/utils/feed.ts` + `pages/[...lang]/rss.xml.ts` / `atom.xml.ts` | `content:encoded` 图片绝对化（见 KEY QUIRKS）；zh/en 各一份 RSS + Atom |
| 评论 | Giscus（主用）+ Twikoo/Waline（需额外配置后启用），主题 CSS 本地托管于 `public/giscus/` |
| 表单 | `src/components/InquiryForm.astro` | Web3Forms，submit 监听器在 `astro:page-load` 内绑定 |
| 搜索 | 客户端搜索索引 (`api/search-index/[lang].json.ts`) |
| OG 图片 | `astro-og-canvas` + `canvaskit-wasm` 构建时生成，过滤草稿 |
| Wrangler | `wrangler.jsonc` | Workers + Static Assets (dist 目录)，含无尾斜杠 301 重定向 |
| TOC 高亮 | `Widgets/TOC.astro` | IntersectionObserver 驱动 `.toc-active` class，按 DOM 顺序排序 |
| Mermaid 图表 | `Widgets/MermaidLazy.astro` + `src/plugins/rehype-mermaid-block.mjs` | 构建期只做块改写（剥 `<code>` 包裹，留 `<pre class="mermaid">` 纯文本），渲染由浏览器端 **Pele**（Obsidian 1.15 同款）完成，IntersectionObserver 延迟挂载；主题切换靠 `--pele-*` CSS 变量实时生效，不重渲染 |
| 隐私同意 | `ConsentBanner.astro` | 三级 Cookie 同意（拒绝/仅功能/全部接受），聚焦陷阱，滚动锁定联动 |
| reduceMotion | `themeConfig.global.reduceMotion` | 启用后在 `<html>` 添加 `.reduce-motion` 类，禁用入场动画，启用 0.3s 颜色/边框过渡 |
| 主题上游 | `scripts/update-theme.ts` | 从 `radishzzz/astro-theme-retypeset` 合并主题更新 |
| GitHub 热力图 | `Widgets/GithubHeatmap.astro` + `src/lib/github-contributions.ts` | GitHub GraphQL API + 文件缓存 (`.temp/gh-contributions.json`, 2h TTL, 10s 超时)，构建时容错，用于 `[...lang]/works.astro` |
| Markdown 管线 | `astro.config.ts` | Remark 6 插件 + Rehype 8 插件，顺序敏感，插件间有依赖关系 |
| 样式分层 | `src/config.ts` + `uno.config.ts` + `src/styles/*.css` | 配置→UnoCSS 变量→纯 CSS，三层解耦，纯 CSS 不经过 UnoCSS transform |
| 暗色模式 | `uno.config.ts` + `src/styles/*.css` | unocss-preset-theme 生成 `:root`/`.dark` 两套 CSS 变量覆盖 |
| 字体系统 | `src/styles/font.css` + `uno.config.ts` fontFamily | 四组字体族（title/navbar/time/serif），Vite 插件在构建时重写 URL |
| 首页装置 | `src/lib/home/*.mjs` + `src/components/Home/` + `src/styles/home*.css` | 五台等距装置 + 控制台，构建期生成 SVG、运行期只装配/拆解/切换，见下节 |

## 首页装置（Home Stage）

一屏首页就是一台可换装的等距仪器：控制台固定在下方，五台装置（打字机 = 文章、放映机 = 作品、
报架 = 专栏、工具箱 = 资源、标签机 = 标签）轮流从井里升起、现场装配，悬停栏目键切换（触屏自动轮换）。

| 件 | 位置 | 职责 |
|---|---|---|
| 构建期几何 | `src/lib/home/{typewriter,cinema,newsrack,toolbox,labels,chassis}.mjs` | 每台装置返回 `part()` 序列（SVG 片段 + 入场轴 + 名次），坐标全在构建期定死 |
| 几何工具 | `src/lib/home/frame.mjs` | 相机与 `axisStyle(P, from, to, travel)`：产出 `--axis-*` / `--travel` / `--pivot-*`，六份 CSS 共用 |
| 等距 kit | `src/lib/anatomy/` | vendored anatomy kit（`iso-kit` / `lathe` / `tube` / `gl`），带 LICENSE，勿改上游语义 |
| 组装 | `src/components/Home/HomeStage.astro` | 调上述模块拼成一张 `<svg class="iso-svg">`，含 `well` 井口坐标 |
| 运行时 | `src/components/Home/stage.client.ts` | 装配/退场/轮换/放大/打字，只写类名与 CSS 变量，不生成几何 |
| 样式 | `src/styles/home.css` + `src/styles/home-devices/*.css` | 舞台、装配关键帧、放大羽化、标签墙；装置各自一份 CSS |
| 预览 | `scripts/home-stage/build.mjs` + `shot.mjs` | 生成独立预览页与截图，**禁用 `.home-module` 动画** → 整机 rise 与盖板开合只能在真实页面验证 |

不可违反的几条：

- **相机固定** azimuth 90 / elevation 18 / focal 1200 / center `[0,0,55]`；要「推近」是缩放 `.iso-svg`，不是改相机
- **入场必须是机械动作**（滑入 / 落入 / 铰链 / 旋入 / 螺纹），**禁止 `opacity` 淡入**；每台 ≥ 2 秒
- **入场运动由几何轴心决定**：零件沿自己被装上的那根轴平移、绕自己的几何轴心缩放（用 `axisStyle`，别手写 `translate`）
- **退场按建机逆序逐件下落**进井，不是整体被吸走
- **软阴影必须是 SVG 滤镜**（`<filter><feGaussianBlur>` + `filter: url(#home-soft-N)`），**不能用 CSS `filter: blur()`**：WebKit 会直接忽略作用在 SVG 元素上的 CSS 滤镜，Safari 里阴影就变成硬边
- **放大时边缘不得硬切**：`zoomIn()` 给 `.home-stage` 加 `is-zoomed`，由 `home.css` 下发 6 段高斯肩部 `mask`（与视频画面同一套）。mask 必须挂在 `.home-stage` 上——挂在 `.iso-svg` 上会把 SVG 内容整体裁掉
- **标签墙整体缩放**（`fitWall()`，≤ 2.2 倍、占舞台宽 92%），每张票的 `--fly-*` / `--out-*` 要按新比例重算，原始值存 `data-*` 避免二次缩放
- **打字机每次上台都从空白纸开始**：`applyModule()` 在 `posts` 上台时，若 `s.shown >= s.total`
  会先回卷（`s.shown = 0; paint(s, 0)`）再 `startTour()`。`startTour()` 在纸打满后拒绝启动，
  而回卷原本只有「鼠标移出舞台」这一条路——手机靠自动轮换回来时纸永远是打满的，表现为
  「打字动画有时不播放」。2026-11-05 实测：修复前第二次轮换纸面停在 97 个字不动，修复后从 0 重打。
- **标签墙贴满后收成图谱**（#488）：`tag-graph.client.ts` 在 `.home-tag-wall` 里放一个
  `<foreignObject><canvas>`，与墙共享坐标系和 `fitWall()` 写的 `--wall-scale`（也因此自动吃
  `.home-stage` 的羽化 mask 与放大）。**网是椭圆**：所有节点（29 个标签 + 桥点）沿黄金角螺旋铺在
  一个椭圆里，画布比纸面**更高**（向上扩，脚不动）才有形状，所以 `fitWall()` 只量 `.home-ticket`
  的纸面宽度、**不量整组**——量整组会让网反过来把墙缩小。枢纽（多篇文章带的 tag）在螺旋上按等距槽位
  铺开，不按重量堆在中心；层次只靠**大小与墨色深浅**（primary / secondary），**不用强调色**。
  票上的 `data-uses` 给权重、`data-tag` 给悬停要显示的完整标签（印刷时可能被省略号截断）。
  连线烘焙进离屏层、每 3 帧刷一次，节点每帧重绘。**帧率分三档、且只降不升**：桌面 30 fps /
  紧凑布局 24 fps（`(max-width: 899px), (hover: none)`）/ 达不到预算再降到 20 fps 并减少烘焙，
  仍不达标就**冻结成静止网**（`data-tier="static"`，悬停照样重绘）——真机掉帧比降质更难看。
  节奏门限有两条：页面已经比预算慢时每帧都画（卡门限只会白丢帧），否则按到期时间画并留 2 ms 余量；
  **不要改回「每隔 n 帧画一次」的计数器**，它在阈值附近振荡，实测 21 fps 的抖动感。
  舞台离屏或页签隐藏即停 rAF；`reduce-motion` 只画一帧静止图，但悬停仍会重绘。
  收网后标签机自身的 7 个无限循环动画（滚轮/切刀/打印头/指示灯/纸卷/灯晕）用
  `animation-play-state: paused` 停在最后一帧——它们叠在网后面持续重绘，是中端手机掉帧的主因。
  **量墙要量 `.home-tag-paper`，不能量 `.home-tag-wall`**：网自己的 `<foreignObject>` 就挂在
  `.home-tag-wall` 里，直接量墙会把画布算进 bbox —— 每画一次网，下一次测量就跟着长大一次
  （`fitWall()` 的 `paperW` 也同理，2026-11-05）。票在构建期（`labels.mjs`）被包进这层分组，
  再加元素时要么放进分组里，要么另起分组。
  **网的框只能在票贴满那一刻量**：贴票的 ~10 s 里 `getBBox()` 读到的是还在飞的票
  （实测 132×127，而墙是 625×370），量早了整张网点云会缩在墙的一角。所以
  `startTagGraph()` 先用当期框建网，到收网前一刻（`gathered` 置位、加 `.is-gathered` 之前）
  再 `remeasure()` 一次并重投影（布局是归一化螺旋，重投影只做算术）。
  **节点数是设计的量，不是越多越好**：`NODE_TARGET = 38`（29 个标签 + 9 个桥点）、
  `EDGE_TARGET = 68`，平均每个点 3–4 条连线。90 个点铺在 645×305 的墙上被读者形容为
  「密集恐惧」（2026-11-05）——标签一个都不能少，要调就调填充点（`bridges`）与连线预算。
  **改票的入场时序必须同步 `STICK_END`**，否则网的起点会踩在还没贴完的墙上
- **触屏判定** `(max-width: 899px), (hover: none)`：自动轮换，点键直接跳页；DWELL = posts 4s / works 30s / column 14s / resource 8s / tags 18s，且先等入场动画放完
  （tags 由 12s 提到 18s：#488 的图谱要等 29 张票贴满墙才开始收拢，最后一张在 ~10.5s，
  12s 的停留会在网第一次浮动前就换机——触屏只有自动轮换这一条路，等于功能永远看不到）
- **文案**：标题逐字打字（强调色光标），纸带打完后多走一行留白；`最新发布：` 整行统一字号
- **入场只能播一次，且只由模块起播**：首台机器在 HTML 里就带 `.is-active`（给没有 JS 的读者一张静态图），
  而这个类自己就挂着 `home-module-rise`——所以 CSS 会在首帧起播、模块随后删类再播。2026-11-03 实测：
  149 ms 起播 → ~640 ms 被掐断 → 1901 ms 重播，正是「首次访问动画播两次」的成因。现在由
  `HomeStage.astro` 的内联脚本下发两个类：`home-pre`（「模块还没接管」，此期间整机与零件一律
  `animation: none !important`，入场只能由 `seatDevice()` 起播；mount 后移除，离页时再加回）与
  `home-hold`（可见性守卫，模块接管或 3.5 s 超时后解除，无 JS 时退回静态图）；`stage.client.ts` 在
  mount 尾部解除两者，并在 `astro:before-swap` 按新文档是否带舞台重新上守卫（客户端路由进首页同样只播一次）。
  改这三处任何一处都必须重验：rise 起播次数 = 1
- 文章列表已迁到 `/posts/`，`/search` 由 Worker 301 到首页搜索浮层
- **不要为了省布局把闲置装置移出布局**（`display: none`）——实测无收益（#484）：`--drop` 靠
  `getBBox()` 测量，闲置装置也必须**先量再藏**，而那次测量本身（5 台约 700 ms）就是开场窗口的主要长任务；
  `display:none` 只是把布局工作推到每次激活（切换侧实测同样无净收益）。真要优化得走构建期 `--drop`

## CONTENT CONVENTIONS

| 字段 | 类型 | 必需 |
|------|------|------|
| `title` | string | 是 |
| `published` | date | 是 |
| `tags` | string[] | 否 (专栏必须含 `专栏` tag) |
| `draft` | boolean | 否 (默认 false) |
| `lang` | `''` / `'en'` | 否（zh-tw 未启用，schema 不接受） |
| `abbrlink` | string | 否 (小写字母+数字+连字符) |

- 英文版文件名加 `-en` 后缀，如 `文章.md` + `文章-en.md`
- 双语文章的 URL slug 共用中文文件名（去掉 `-en` 后缀）
- **`abbrlink` 是双语的粘合剂，不是可选项**：`src/pages/[...lang]/posts/[slug].astro` 靠它把中英版本
  配对生成 hreflang 互指，`ColumnGallery` 靠它提取期号（`weekly-16` → `16`）。中英两版必须写同一个值
- 中英结构应保持对应（`##` / `###` 层级与数量一致），便于对照维护
- 专栏/专栏放 `src/content/posts/column/`，正文标题里的 `No.xx` 与 `abbrlink` 的期号要一致
- **专栏文章必须带 `专栏`（英文 `Journal`）tag，且 `abbrlink` 能解析出期号**（`weekly-25` 与
  `column-25` 两种前缀都认，见 `src/utils/issue.ts`）。首页报架与 `/column/` 靠这两个字段列出这一期，
  漏掉任何一个都是「构建通过、CI 通过、页面上静默少一期」——2026-11-01 的 No.25 就是这么漏的。
  现在有三道防线：`getColumnPosts()` 目录或标签双判据、`pnpm new-post` 给 column/ 自动填 tag 与期号、
  CI 的 `pnpm check-columns` 校验（缺 tag / 解析不出期号 / 同语言期号重复都会红）
- **审美提升（`shenmei`）系列不进 `/posts/` 列表与首页「最新发布」，但保留在 RSS/Atom、标签页与搜索索引中**（用户 2027-01-01 拍板保持现状；`getRegularPosts` 按 `shenmei/` 目录或 `审美提升` 标签排除，`getShenmeiPosts` 双判据收录；`pnpm verify-feed` 已断言该约定）

## BRANCH STRATEGY

- **`dev-{kebab}`** — 代码/功能/样式开发
- **`write-{kebab}`** — 文章/专栏创作
- `main` 必须通过 PR 合并，合并后删除分支（仓库已开 `delete_branch_on_merge`）。
  ⚠️ **不要假设有服务端强制保护**：`gh api repos/cgartlab/cgartlab.github.io/rules/branches/main`
  实测返回 2 条规则，但只是 `deletion` 与 `non_fast_forward`（禁止删分支 / 禁止强推），
  **没有 required status checks，也没有 required reviews**；`allow_merge_commit` /
  `allow_rebase_merge` 均为 true。也就是说，CI 红着也能合、无评审也能合 —— 合并前必须人工确认
  CI 全绿与评审结论（2026-11-15 实测）

## COMMIT MESSAGE

必须符合 Conventional Commits 格式：
`<type>(<scope>): <描述>` — type 限 `feat|fix|docs|style|refactor|perf|test|chore|ci`

豁免前缀：`Merge ...`、`Revert ...` / `This reverts commit ...`、`vault backup: ...`

> ⚠️ **格式靠约定，没有强制校验**（2026-09-28 核实）：`simple-git-hooks` 只注册了 `pre-commit`
> （= `pnpm lint-staged`，仅作用于 `*.{js,ts,astro}`）。仓库内**没有** `commit-msg` hook，
> 也没有 commitlint 或 CI 侧校验 —— 格式写错不会自动报错，靠 reviewer 把关

## 写作环境（Obsidian）

本机用 Obsidian 写文章。**vault 根设在 `src/`，不是仓库根** —— 仓库根包含 `node_modules`（43k 文件），
会把启动从 ~1.7s 拖到 ~9.4s。

### 关键配置

| 项 | 值 |
|---|---|
| vault 根 | `D:\2-Area\github-repos\cgartlab.github.io\src`（672 文件）|
| 配置目录 | `src/.obsidian/`（被 `.gitignore:63` 忽略 → **纯设备本地**）|
| 新建文章 / 附件 | `content/posts` / `content/posts/_images` |
| 链接格式 | `relative`（现有 800+ 图片链接均为相对路径，**禁改 `absolute`**）|
| 模板 | `assets/templates` |
| 数据库 | `content/posts/0-文章数据库.base`（Obsidian Bases，4 视图：草稿/专栏/已发布文章/已发布专栏）|
| git 插件 | `basePath: ".."`（上溯到仓库根）|
| git 插件 | `refreshSourceControl: false`（关掉 7s 轮询 `git status`，ExFAT 上会卡死）|
| 渲染 | `translucency: false`（关毛玻璃，Windows 上收益最大）|
| 安全 | `file-recovery: true`（崩溃后可恢复未保存内容）|

### ⚠️ `userIgnoreFilters` 不隐藏文件浏览器

Obsidian 官方定义（从 `obsidian.asar` 提取原文）：

> Excluded files will be hidden in **Search, Graph View, and Unlinked Mentions**, less noticeable in **Quick Switcher and link suggestions**.

它**不影响 File Explorer**。隐藏侧栏目录必须用 **CSS 片段**：

- 文件：`src/.obsidian/snippets/hide-dev-folders.css`
- 启用：`appearance.json` → `enabledCssSnippets: ["hide-dev-folders"]`
- 选择器：`.nav-folder[data-path="X"]` + `.nav-folder:has(> .nav-folder-title[data-path="X"])`（`data-path` 可能落在外层或标题层，两个都写）
- 隐藏 `components/ pages/ layouts/ lib/ i18n/ styles/ plugins/ types/ utils/ data/ config/` + `_AGENTS_posts.md`，只留 `content/` + `assets/`

### 两个机制的职责划分

| 需求 | 用哪个 |
|---|---|
| 侧栏不显示开发目录 | **CSS 片段**（`data-path` 选择器）|
| 搜索/图谱不出现开发文件 | `userIgnoreFilters` |
| 加快启动 | vault 根不要包住 `node_modules` |

### `.base` 过滤器约定

`0-文章数据库.base` 是 **git 跟踪文件**（与配置目录不同），且被多设备共用，过滤器必须写成
**两种 vault 根都命中**的形式：

- ✅ `file.folder.contains("posts")` — repo-root vault（`src/content/posts/...`）与 `src/` vault（`content/posts/...`）都匹配
- ✅ `file.folder.contains("column")` — 同上
- ✅ `'!file.folder.contains("column")'` — 取反同样可移植，「已发布文章」视图靠它排除专栏
- ✅ `file.hasTag("专栏", "Journal")` — 按 tag 判定，不依赖目录位置，可与 folder 条件取 `or`
- ❌ `file.inFolder("src/content/posts/column")` — vault 相对路径，换 vault 根即失效

当前 4 个视图的过滤条件（commit `6fe6456` 做过可移植化，勿退回 `inFolder`）：

| 视图 | 条件 |
|------|------|
| 草稿 | `draft == true` |
| 专栏 | `folder.contains("column")` **或** `hasTag("专栏","Journal")` —— 目录与 tag 双判据 |
| 已发布文章 | `folder.contains("posts")` 且 `!folder.contains("column")` 且 `draft == false` |
| 已发布专栏 | `folder.contains("posts")` 且 `tags.contains("专栏")` 且 `draft == false` |

### 插件约定

保留：`global-proxy` · `obsidian-git` · `image-converter` · `obsidian-linter`

- **linter** — `lintOnSave: true` + 18 条规则；`displayChanged: false` 减少保存时弹窗开销；`foldersToIgnore` 必须是 **vault 相对路径**（`content/posts/_images`），裸名 `_images` 是失效项
- **image-converter** — `image-converter-image-alignments.json` 的 key 是 vault 相对路径，**换 vault 根后必须同步改写 key**
- **文件恢复** — `file-recovery` 必须在 `core-plugins.json` 中为 `true`

## 设备与文件系统约束

本机仓库位于 **ExFAT 卷（`D:`）**，这是为 macOS 读写刻意选择的格式。ExFAT 缺失的能力会直接影响工具链。

### ExFAT 的硬限制（均已实测）

| 能力 | 结果 |
|---|---|
| 目录 junction（`mklink /J`）| ✗ "需要 NTFS 驱动器" |
| 目录符号链接（`mklink /D`）| ✗ "设备不支持符号链接" |
| 硬链接（`mklink /H`）| ✗ "参数不正确" |
| 簇大小 128 KB | 小文件放大 5–10 倍 |

**因此「依赖放别处、仓库只引用」在本机不可实现** —— 三种链接机制全被文件系统拒绝，只能物理移入/移出。

### pnpm 配置的由来

`pnpm-workspace.yaml` 中的 `nodeLinker: hoisted` 不是优化，而是**兼容性必需**：

```yaml
nodeLinker: hoisted   # Windows exFAT 不支持 symlink
```

pnpm 默认的 `isolated` linker 依赖符号链接，ExFAT 不可用，故退化为扁平复制 —— 代价就是 43k 文件 / 5.8 GB。
**不要改回 `isolated`。**

**pnpm store 也必须放在 NTFS 卷。** pnpm 安装时会为项目在 store 里建一个注册用符号链接
（`registerProject`），ExFAT 建不出来，`pnpm install` 会直接失败：

```
EISDIR: illegal operation on a directory, symlink '..\..\..\<repo>' -> 'D:\pnpm-store\v11\projects\<hash>'
```

store 位置的优先级是 **全局 config.yaml > 用户级 `.npmrc`**，只改 `.npmrc` 不生效。正确做法是改
`%LOCALAPPDATA%\pnpm\config\config.yaml` 的 `storeDir`，指向 NTFS（如 `C:\pnpm-store`）。改完
`pnpm store path` 应返回新位置。

排查此类报错的思路：**不要盯报错的那个包。** 单独修它往往只是把错误推到下一个 CJS 依赖 ——
Vite 加载 `astro.config.ts` 时会把配置导入图里的依赖全部内联，任何 CJS 依赖都会炸。
真正常见的原因是 `node_modules` 与 lockfile 不一致，而对齐版本的前提是 `pnpm install` 能跑通。

### `pnpm-workspace.yaml` 的三块非直觉配置

该文件早已不只是 `nodeLinker`。下列配置同样**不是可选项**，改动前先确认影响：

| 配置 | 当前值 | 说明 |
|------|--------|------|
| `allowBuilds` | `esbuild` / `sharp` / `simple-git-hooks` / `workerd` 均 `false` | 显式禁用这 4 个包的安装期构建脚本（引入自 commit `195059c`「配置 pnpm 禁用部分包的自动构建」）。**不要顺手删**，删掉等于恢复构建脚本执行 |
| `trustPolicy` | `no-downgrade`；`trustPolicyExclude` 与 `onlyTrustedDependencies` 同为 rollup 插件 / chokidar / semver | 这 3 个包必须执行构建脚本，故在例外名单里成对出现。其余包走 pnpm 默认信任策略 |
| `overrides` | 28 条安全与兼容钉版 | 见下节 |

### `overrides` 是漏洞处理的主战场

`pnpm audit --prod` 是 **CI 硬门禁**，而告警绝大多数来自**传递依赖**，上游直接依赖短期内不会发新版：

| 传递依赖 | 引入方 | 钉版 |
|----------|--------|------|
| `undici@7` | `miniflare`（精确钉 `7.29.0`）| `^7.29.1`（GHSA-3wwx-pv8p-q78v 解压 DoS），**只约束 7.x**，astro 链上的 8.x 不受影响 |
| `svgo@4` / `sharp` | `astro-compress` | `^4.1.0` / `^0.35.4` |
| `js-yaml@4` | `@astrojs/internal-helpers`（astro 链）| `^4.3.2`（maxTotalMergeKeys 空 merge 源 CPU DoS）|
| `fast-uri` | `ajv`（`^3.0.1`）| `^3.1.9`（authority 注入 + 主机混淆 + scheme 伪造 / 路径等价 / 首段冒号 scheme 注入）|
| `minimatch` | `eslint` → `@eslint/config-array`、`@typescript-eslint/typescript-estree` | `^11.0.1`（GHSA-g3hv-75wg-m249 globparts 放大 DoS）；10.x 无修补版，补丁线直接跳到 11.x |

> **2026-12-22 移除了两条**：`dompurify@3` 与 `mermaid@10`。图表从 Mermaid 换成 Pele 后，
> `mermaid` / `rehype-mermaid` 已不在依赖树内，这两条钉版变成空转（lockfile 里只剩 overrides 段那两行）。
> 以后再加回 Mermaid 或任何渲染库时，重新按下面流程钉版。

**处理流程：`pnpm audit --prod` 报错 → 确认引入方与受影响版本区间 → 在 `overrides` 钉同 minor 补丁 →
每条 override 必须带注释写明「谁引入 / 哪个版本修 / 是否同 minor」**（现有 28 条中，安全类均已按此格式）。
优先钉补丁版本而不是升级直接依赖，可避免把不相关的大版本一起拖进来。

历史上因此反复红过 CI：#402、#406、#431、#438 —— 每次修复都只动 `pnpm-lock.yaml` +
`pnpm-workspace.yaml`，不动 `package.json` 的直接依赖。

### 启动性能对照（实测）

| vault 根 | 文件数 | 启动总时长 | Vault 段 |
|---|---|---|---|
| 仓库根 | 45,404 | 9,384 ms | 7,827 ms |
| `src/` | 672 | ~1,700 ms | ~200 ms |

瓶颈恒在 `Loading file metadata`。

### Git 维护记录

`.git` 曾被 macOS AppleDouble 与历史大文件撑大：

- `.git/` 内囤积 **1004 个 `._*` AppleDouble 文件**（Syncthing/SMB 传输产生），每个占 128 KB 簇 ≈ **128 MB 纯垃圾**。清理：`find .git -name "*._*" -delete`
- 历史中含有 `.copilot-index/copilot-index-*.json` 的 **4 个版本共 ~178 MB**（工作区已移除但历史未清），是剩余 139 MB pack 的主体 → 彻底清除需 `git filter-repo`（改写历史，需 force push）
- 已启用：`core.untrackedCache=true`、`feature.manyFiles=true`
- `git gc --prune=now` 后：`.git` 307 MB → **159 MB**，3 pack → 1 pack，`git status` 0.103s → 0.061s

> ⚠️ `core.untrackedCache=true` 会让 `git status` **漏报未跟踪文件**。核对新增文件时必须加
> `--untracked-files=all` 或指定路径，否则会误判「没有新文件」。

### 已弃用

- **Syncthing** 已完全停用，残留文件于 **2026-09-28 全部清理**（`.stignore`、`.stignore-common`、
  `scripts/syncthing-cleanup.{sh,ps1}`、`scripts/SYNCTHING-SETUP.md`、`scripts/clean-sync-conflicts.sh`），
  新增文件不需再考虑其规则。若历史遗留的 `*.sync-conflict-*` 文件再次出现，直接删除即可
- **`.nojekyll` 已删除** — GitHub Pages 时代残留；站点由 Cloudflare Worker + Static Assets 托管，
  该文件无任何作用
- `scripts/` 下唯一未挂 `package.json` 的脚本是 `update-theme.ts`（**仍在用**，主题上游同步，
  见 ARCHITECTURE）。DOC-FACTS 的「脚本：N 个」指 `package.json` 的入口数，不等于目录内文件数

## CI/CD

- push `main` → Cloudflare Worker + Static Assets 自动部署（Cloudflare Git 集成，非 GitHub Actions 部署）
- `ci.yml` 依次执行：`pnpm install --config.trustPolicy=off` → `pnpm audit --prod`（依赖漏洞门禁）→ `pnpm build` → `pnpm verify-feed` → `pnpm sync-docs:check`
  （**注意：CI 不跑 `pnpm lint`**，见 KEY QUIRKS 的 lint 基线条目）
- **`pnpm audit --prod` 是硬门禁**：报出的多为传递依赖漏洞，修复路径是在 `pnpm-workspace.yaml` 的
  `overrides` 里钉补丁版本（只动 lockfile + workspace 文件），而不是升级直接依赖。
  完整处理流程与现有 28 条钉版见「设备与文件系统约束 → `overrides` 是漏洞处理的主战场」
- 其他 workflow：PR 审查（`pr-review.yml`）、PR 分类（`pr-triage.yml`）、定时维护（`maintenance.yml`）、贡献数据更新（`update-contributions.yml`，每周日 cron）
- 域名：cgartlab.com

> **发文章会让 `sync-docs:check` 失败**：文章数/专栏数变了，`README.md` 与 `AGENTS.md` 的 DOC-FACTS
> 数据块就过时了。发布内容后在同一个 PR 里跑一次 `pnpm sync-docs` 并提交。

## CLOUDFLARE CONFIGURATION

站点通过 **Worker + Static Assets** 托管（非 Cloudflare Pages）。

| 配置项 | 值 |
|--------|-----|
| Worker 名称 | `cgartlab` |
| 主入口 | `src/worker.mjs` |
| 静态资源目录 | `./dist` (Astro build) |
| 兼容日期 | `2026-05-02` + `nodejs_compat` |
| 可观测性 | 已启用 |
| 路由 | `cgartlab.com`, `www.cgartlab.com` (custom_domain) |
| Cron 触发 | `*/15 * * * *` (Telegram 推送) · `*/5 * * * *` (可用性监控) ※ |
| KV 绑定 | `TG_STATE` (Telegram 推送去重状态) ※ |
| 创建 / 最后修改 | 2026-07-12 / 2026-07-13 |

※ 定义于 `wrangler.jsonc`：KV namespace `TG_STATE` id 为 `5826fda6e7d94b64afd31d73cbff6c65`。
Worker Secret（`TG_BOT_TOKEN` / `TG_CHANNEL_ID` / `TG_NOTIFY_SECRET`）需 `wrangler secret put` 配置。
可用性监控（`*/5` cron）的告警频道走可选 secret `TG_ALERT_CHAT_ID`：**未配置时只 console.warn，
绝不回落到 `TG_CHANNEL_ID`**（那是读者频道）。状态存 KV `health:status`，由 `GET /api/health-watch` 只读暴露。

### Worker 行为

按顺序执行（`src/worker.mjs`）：

0. **`/api/tg-notify` POST 手动触发** — 校验 `x-tg-secret` 头后推送，401 未授权
0b. **`/api/health-watch` GET** — 只读返回 KV `health:status`（无数据时 `{ok:true,pending:true}`），`Cache-Control: no-store`
0c. **`/downloads/CGArtLab-FUI-Data.json` 的 CORS** — 仅该路径下发 `Access-Control-Allow-Origin: *`，OPTIONS 返回 204（给 CEP 面板读清单）
1. www → non-www 301
2. `/feed` 与 `/feed/` → `https://cgartlab.com/rss.xml` 301
2b. **旧法律页 301** — `/terms`、`/privacy`、`/disclaimer`（含 `/en/` 前缀）→ `/agreement/`
   （2026-11-17 三份文档合并为《用户协议》，规则表见 `LEGAL_ALIASES`；只匹配「语言前缀 + 旧名」一层，避免误伤内容路径）
3. **404 页面别名拦截** — `/404`、`/404/`、`/404.html` 直接返回 404 正文
4. 尾斜杠强制 301（跳过含 `.` 的文件路径）
5. 目录 → index.html
6. asset 未命中 → 404 页面兜底（跟随资源层规范化重定向取正文，`Cache-Control: public, max-age=60`）
7. 缓存头按文件类型：指纹资源 / CSS / JS / 字体 → 1 年 immutable；图片 → 30 天；HTML → `max-age=3600, stale-while-revalidate=600`（同时下发 `Cloudflare-Cdn-Cache-Control`）
8. 兜底 catch → 404 `max-age=60`

> ⚠️ 下面两处**看起来多余、实际必需**的处理，均由真实故障倒逼，改动时勿简化：
>
> 1. **`applySecurityHeaders()` 必须重建 Response**，不能就地 `resp.headers.set()`。
>    `Response.redirect()` 按 Fetch 规范产出的 headers guard 是 `immutable`，就地改会抛
>    `TypeError: immutable`，该异常被 `fetch()` 最外层 catch 吞成 404「Not Found」。
>    表现为 www→apex 301、`/feed`→rss 301、尾斜杠 301 **三条规则同时失效**，
>    即全站无尾斜杠 URL 全部 404。
> 2. **404 页面必须跟随资源层的规范化重定向取正文**。
>    `html_handling: "auto-trailing-slash"` 会把 `/404.html` 规范化成 307 → `/404`
>    （空 body），直接取会得到**全白的 404 页面**，且 404 响应里混进 `Location` 头；
>    而 `/404` 又被尾斜杠规则改成 `/404/`、资源层再改回 `/404`，三者叠加成**死循环**
>    （浏览器 ERR_TOO_MANY_REDIRECTS）。故必须在进资源层之前拦截三个别名。
>
> 验证方式：`wrangler dev --local` 起真实 workerd，直接 curl `/404.html`、`/404`、`/404/`
> 与一个不存在的路径，确认均返回 404 + 完整 HTML 且无 `Location` 头。

### Telegram 推送（`src/lib/tg.mjs`）

- 抓取 `https://cgartlab.com/rss.xml`（默认语言）→ 与 KV `TG_STATE` 中最后 GUID 对比 → 推送新文章。
  取 feed 走 `env.ASSETS.fetch()` 本地绑定，而非请求自身公开 URL（避免 Worker 自请求超时 522）
- 纯正则解析 RSS（不引入 XML 依赖）。**解析必须先剥 CDATA 包装再反转义**：feed 库把
  `title` / `description` / `content:encoded` 一律写成 `<![CDATA[…]]>`，漏剥会把标记当正文带进频道文案，
  且整段摘要会被「剥 HTML 标签」的正则整段吃掉（#424 修复）。剥法只切首尾标记，不用整段正则
  （`xml-js` 会把正文里的 `]]>` 拆成 `]]]]><![CDATA[>`）
- 消息用 **`parse_mode="HTML"`** 加粗标题，只转义 `& < >` 三个实体；TG 返回 400 时自动退回
  纯文本重发一次，避免一次转义疏漏就丢掉整篇文章
- **首次运行只建立 baseline**（记录最新 GUID），不推存量文章
- **只推默认语言（zh）**，英文版不进推送
- 并发保护：KV `push_lock`（get → put → 回读校验，带 TTL 自愈）防止 Cron 与手动触发重叠；
  长批次会续期锁，避免 429 重试期间锁过期造成重复推送

### DNS

- Apex `cgartlab.com` / `www` → AAAA `100::` (代理)
- MX：`route{1,2,3}.mx.cloudflare.net` (Cloudflare Email)
- SPF / DKIM / DMARC 已配置
- 子域名：via GitHub Pages (`designsystem`, `edic`)、Tunnel（多个服务）、直连 (NAS)
- 验证：Google Search Console、OpenAI、GitHub Pages

Zone ID: `40bc1e6e6b5ce02d16192609294ed2a2` / NS: `gerald`, `maeve` / Free Plan

## DEBUGGING

### 暗色模式失效排查清单

1. **查 git 历史** — `git log --oneline -20`，找最近合并的 PR，尤其是涉及 CSS/UnoCSS 的变更
   - 破坏点通常是最近一次"以为无害"的重构
2. **枚举所有 CSS 文件** — `git ls-files 'src/**/*.css'`
   - 确认每个文件都用 CSS 变量，没有残留 `--at-apply`（移除 `injectReset: true` 后它变成死代码）
3. **验证 UnoCSS 构建产物** — 搜索 `.astro/`
   ```bash
   Select-String -Path '.astro' -Pattern "\.dark.*--un-preset-theme-colors-background"
   ```
   - 确认存在 `.dark { --un-preset-theme-colors-background: ... }` 覆盖
4. **浏览器 DevTools** — 暗色模式下检查
   ```js
   getComputedStyle(document.documentElement)
     .getPropertyValue('--un-preset-theme-colors-background')
   ```
   - 亮色应含 `98%`，暗色应含 `22%`
5. **硬刷新排除缓存** — `Ctrl+Shift+R`

### 关键规则

- **修改配置层（UnoCSS/Vite）后必须验证构建产物** — 配置对不等于 CSS 对
- **用户提到"之前是好的"立即查 git 历史** — 不要在当前代码里反复重建
- **PR 改了部分文件时立即审计同类文件** — 很可能遗漏了同类文件
- **CSS 变量同时查 `:root` 和 `.dark`** — 单边有值不等于两边都生效
- **线上显示异常时先查部署版本** — `curl -s https://cgartlab.com/ | grep "关键标识"` 对比本地代码。
  Cloudflare 有缓存（HTML 10min / 边缘 30min），push main 后可能需要等缓存过期
- **跨域 iframe CSS 必须用绝对路径** — 见 KEY QUIRKS 的 Giscus 条目

## 样式架构

### 三层分层

| 层 | 位置 | 处理方 | 职责 |
|----|------|--------|------|
| 配置层 | `src/config.ts` | 项目代码 | 定义颜色、字体、布局 tokens 的单一声明源 |
| 桥梁层 | `uno.config.ts` | unocss-preset-theme | 转成 CSS 变量 `--un-preset-theme-colors-*`，生成亮色/暗色两套值 |
| 落地层 | `src/styles/*.css` + `.astro <style>` | 浏览器 / UnoCSS transform | 通过 CSS 变量引用颜色，不直接使用裸色值 |

### 颜色系统完整链条

```
src/config.ts → themeConfig.color (light/dark oklch 值)
       ↓
uno.config.ts → theme.colors (展开 light 语义色 + note/tip/important/warning/caution)
       ↓
unocss-preset-theme → 为每个出现在源码中的 utility class 生成 CSS 变量
       ↓
          ┌─ safelist → 强制生成仅在纯 CSS 文件中引用的变量
          │              (如 bg-background, text-highlight 等)
          ↓
src/styles/*.css → 使用 oklch(var(--un-preset-theme-colors-*))
```

**关键约束**：

- 所有颜色必须用 `oklch(var(--un-preset-theme-colors-*))` 格式，避免 `#xxx` / `rgb()`
- **暗色模式正文与标题统一为 `#d5b690`**（`oklch(79.4% 0.0623 72.4)`，2026-11-17 用户指定）：`primary` 与 `secondary` 同色，层级只靠字号/字重；`highlight`（橄榄绿）保持不变，链接、`<strong>`、导航高亮仍用它。改这两个 token 前先确认对比度（对 `oklch(22% 0.005 298)` 背景实测 7.4:1）
- **首页装置的墨色与正文色解耦**：装置几何统一用主题 token `stage`（主墨）与 `stage-dim`（次要墨，标签网的节点/连线用它；亮色 40% / 暗色 77%，即旧的 secondary 值），两者都在 `src/config.ts` 的 `color.light/dark` 里，暗色分别钉死 `oklch(92% 0.005 298)` / `oklch(77% 0.005 298)`（改造前的中性冷墨）。改 `primary/secondary` 不会让装置发紫；新增这类「固定装饰色」也走 config → `uno.config.ts` safelist（`bg-stage`）这条链，别在 `home.css` 里写死分量 —— 主题 token 存的是 **oklch 分量**，`oklch(var(--...))` 才是颜色；定义里写成完整 `oklch(…)` 会变成 `oklch(oklch(…))` → 无效 → SVG `fill` 回落成纯黑（2026-11-17 踩过：整台机器变黑剪影）。
- 物理透明度（毛玻璃/阴影/按钮悬停等）允许 `rgba(0,0,0,α)` 或 `color-mix(in srgb, oklch(...), transparent)`
- 新增语义色时必须同步更新：`uno.config.ts` 的 `theme.colors` → `presetTheme` 的 dark → `safelist`

### safelist 机制（易漏，重点）

`unocss-preset-theme` 只对**源码中实际出现的 utility class** 生成 CSS 变量。
`src/styles/*.css` 里的 `oklch(var(--un-preset-theme-colors-background))` 是纯 CSS 变量引用，
不是 UnoCSS utility，**不会触发变量生成**。

```ts
safelist: [
  'bg-background',
  'bg-highlight',
  'bg-note',
  'bg-tip',
  'bg-important',
  'bg-warning',
  'bg-caution',
  'text-background',
  'text-highlight',
  'text-note',
  'text-tip',
  'text-important',
  'text-warning',
  'text-caution',
]
```

safelist 通过列出源码中并不存在的 utility（如 `bg-background` 从未在任何 `.astro` 中出现）迫使
`unocss-preset-theme` 为它生成变量。

修改 `src/config.ts` 的主题颜色后必须同步检查：

- 新颜色**只在 raw CSS 中使用** → 加 `bg-{name}` / `text-{name}` 到 safelist
- 新颜色**也作为 utility 出现在组件里** → 无需 safelist

否则暗色模式变量不会发出，`oklch(var(--un-preset-theme-colors-{name}))` 解析为无效颜色，
表现为**切换暗色后颜色不变**。

## ASTRO 开发注意事项

### 内容集合（Content Collections）

定义于 `src/content.config.ts`，三个集合：

- `posts` — 文章/专栏/作品 MDX/MD 内容
- `about` — 关于页面
- `agreement` — 用户协议（合并后的服务条款 + 隐私政策 + 免责声明）

Frontmatter 类型安全由 Astro 自动推断：

```astro
---
import { getCollection } from 'astro:content'

const posts = await getCollection('posts')
---
```

### i18n 路由结构

```ts
// astro.config.ts
i18n: {
  locales: [
    { path: 'en', codes: ['en-US'] },
    { path: 'zh', codes: ['zh-CN'] },
    { path: 'zh-tw', codes: ['zh-TW'] },
  ],
  defaultLocale: 'zh',
}
```

路由文件位于 `src/pages/[...lang]/`。`zh` 为默认语言无 URL 前缀，`/en/` 带语言前缀。

zh-tw 的 locale/UI/数据/文案基础设施存在但**未启用**：`src/config.ts` 的 `moreLocales` 仅含 `en`
（`allLocales = ['zh','en']`），内容 schema 的 `lang` 不接受 `zh-tw`，因此**不要**给文章写
`lang: 'zh-tw'`（会 Zod 校验失败导致构建中断）。日后启用需改 `config.ts` 的 `moreLocales`，
并同步 `src/lib/noindex.mjs` 的 `LANG_PREFIXES`（noindex 正则依赖它）。通过 `Astro.currentLocale`
获取当前页语言。

### Markdown 插件管线（顺序敏感）

**Remark：**

1. `remarkDirective` — 解析 `::directive` 语法（基础，必须在容器/叶指令之前）
2. `remarkMath` — 识别 `$...$` / `$$...$$` LaTeX
3. `remarkContainerDirectives` — 自定义容器（警告框等）
4. `remarkLeafDirectives` — 叶节点指令
5. `remarkReadingTime` — 阅读时间
6. `remarkGlossary` — 术语表标记

**Rehype：**

1. `rehypeKatex` — LaTeX 渲染
2. `rehypeMermaidBlock` — 本地插件，把 ` ```mermaid ` 代码块改写成 `<pre class="mermaid">`（取代 `rehype-mermaid` 的 `pre-mermaid` 策略，渲染交给浏览器端 Pele）
3. `rehypeSlug` — 标题 ID 生成（必须在 heading-anchor 之前）
4. `rehypeHeadingAnchor` — 锚链图标（依赖 rehypeSlug 的 ID）
5. `rehypeImageProcessor` — 图片路径处理
6. `rehypeGlossary` — 术语表超链接
7. `rehypeExternalLinks` — 外链安全属性
8. `rehypeCodeCopyButton` — 代码块复制按钮

**注意事项**：

- 添加新插件时注意插入顺序，尤其是依赖上游 ID 或 AST 结构的
- `excludeLangs: ['mermaid']` 防止 Shiki 把 mermaid 源码染成代码块（Pele 要读的是原文）
- rehype 阶段不再有 remark 的 directive 上下文

## UNOCSS 开发注意事项

### Preset 组成与职责

```ts
presets: [
  presetWind3(),        // Tailwind Wind3 原子类
  presetAttributify(),  // 属性化 class 写法
  presetTheme(...),     // 暗色模式 CSS 变量生成
]
```

- **presetWind3** — 提供 `text-*`、`bg-*`、`flex`、`grid`、`p-*` 等原子类。不是 Tailwind 3 的 1:1 复制，部分类名和断点有差异
- **presetAttributify** — `<div p="x-4 y-2" text="center">` 等价于 `class="px-4 py-2 text-center"`，Layout.astro 中广泛用于响应式布局
- **presetTheme** — 唯一负责暗色模式 CSS 变量生成的 preset

### Shortcuts 与语义别名

```ts
'c-primary': 'text-primary',
'c-secondary': 'text-secondary',
'c-note': 'text-note',
'text-footer': 'text-xs leading-normal',
```

opacity modifier 正常工作：`c-secondary/60` 等价于 `text-secondary/60`。

### Custom Variant: `cjk:`

```ts
(matcher) => {
  if (!matcher.startsWith('cjk:'))
    return matcher
  return {
    matcher: matcher.slice(4),
    selector: s => `${s}:is(:lang(zh), :lang(ja), :lang(ko))`,
  }
}
```

生成 `.tracking-wide:is(:lang(zh), :lang(ja), :lang(ko))` 形式的选择器，在 `markdown.css` 中用于
CJK 文本间距和断词优化。

### 纯 CSS 文件与 UnoCSS 的耦合关系

`src/styles/*.css` 通过 Vite 的 CSS pipeline 直接加载，**不经过 UnoCSS transform**：

- 其中的 `@apply` / `--at-apply` 不会被处理（`--at-apply` 已废弃）
- 颜色通过 `oklch(var(--un-preset-theme-colors-*))` 引用变量
- 字体通过 `var(--un-preset-theme-font-family-*)` 引用

### transformer

作用范围仅限 UnoCSS 处理的文件（`.astro` / `.vue` / `.jsx` 等）：

- **`transformerDirectives()`** — 允许 `@apply text-primary bg-highlight`
- **`transformerVariantGroup()`** — 允许 `hover:(text-primary bg-highlight)` 简写

### 常见陷阱

1. **新增颜色忘记同步 safelist** → 暗色模式无覆盖值，切换后颜色不变
2. **在纯 CSS 文件中使用 `--at-apply`** → 静默失效，死代码残留
3. **`color-mix(in srgb, ...)` 与 `(in oklch, ...)` 混用** → 不同浏览器渲染有差异
4. **Attributify 与 Astro `class:list` 的边界** — 两者不冲突，但避免在一个元素上混用两种写法的同类属性

## 环境差异：dev / preview / production

| 环境 | 命令 | 特点 |
|------|------|------|
| Development | `pnpm dev` | Vite 开发服务器，HMR，无构建压缩 |
| Preview | `pnpm build && pnpm preview` | 基于 `dist/` 生产产物，含 astro-compress 压缩结果 |
| Production | Cloudflare Worker + Static Assets | 最终生产环境，CDN 缓存，Worker 重写规则 |

### 关键差异

- **View Transitions 动画**（主题切换 clip-path、文章渐入等，定义于 `transition.css`）**只在
  MPA 导航（preview / 生产）下触发**，`pnpm dev` 的 HMR 不会触发 `::view-transition-*` 伪元素
- **UnoCSS 变量生成** — dev 下动态注入，可能覆盖缺失；build 下仅 safelist + 源码扫描
- **astro-compress**（CSS/HTML/JS）只在 `astro build` 阶段运行，dev 无压缩
- **LQIP 占位图** — `apply-lqip.ts` 只在 `pnpm build` 运行，dev 下图片没有 `--lqip:` 渐变背景，属正常现象
- **本机 Node 与 CI 不一致** — 本机 `node -v` = **v26.2.0**，CI 用 **Node 24**（`actions/setup-node`）。
  2026-11-01 实测两者都能跑通 `astro check`（0 errors）与 `pnpm build`（317 页）
- **受限文件沙箱会制造「假构建失败」** — 在受限沙箱下运行验证命令时，`tsx` 的 esbuild 子进程会
  `spawn EPERM`，Astro 加载 `astro.config.ts` 会报 `module is not defined`
  （`node_modules/extend/index.js`）。**两者都不是仓库问题**：同一条命令换到完整文件权限下即 exit 0。
  排查时先确认权限模式，再去查代码（见 `DEPENDENCY UPGRADE` 末条同名症状的真正成因）
- **受限沙箱下 pnpm 连 `pnpm -v` 都失败** — 报 `unable to open database file`（SQLite 打不开 store）。
  根因同上：受限令牌是低完整性级别，只能写工作区**根目录**，`src/`、`dist/`、`node_modules/` 实测一律
  `UnauthorizedAccessException`，而 pnpm 的 store 在 `D:\.pnpm-store`（工作区外）。**不是 pnpm 坏了**：
  完整权限下 `pnpm -v` = 11.10.0、`pnpm install --frozen-lockfile` 285 ms 报 up to date。
  构建/审计类验证一律先切完整权限（2026-11-01 实测）

### 双模式验证顺序

`pnpm dev` 和 `pnpm preview` 默认都用 4321 端口，不能同时跑：

1. 先 `pnpm dev` 快速迭代，确认无构建错误和运行时异常
2. `Ctrl+C` 停掉
3. `pnpm build && pnpm preview` 验证生产产物

需要来回对比时用 `pnpm preview --port 4322`，两者可同时运行。

### 调试流程

1. 确认修改在 `pnpm dev` 中正常
2. 跑 `pnpm build && pnpm preview` 验证生产构建产物
3. preview 与 dev 不一致时优先查：浏览器/边缘缓存（`Ctrl+Shift+R`）、`dist/` 里的 CSS 是否含修改、
   DevTools → Application → Cache Storage 清空
4. **不要直接认为是 CSS 逻辑错误** —— 多数 preview/dev 差异来自缓存或构建压缩

> **构建通过 ≠ 功能正确。** `astro check && astro build` 通过不代表样式/交互正确。
> 公式渲染、OG 图片、View Transitions、Mermaid、暗色模式必须 `pnpm build && pnpm preview` 实测。

## CODEX DEVELOPMENT

### Agent 行为规范

**基础五条**

- **任务边界** — 只做用户明确要求的修改。发现优化点或缺陷先报告，未经确认不得擅自执行
- **最小改动** — 优先局部修复、增量修改。禁止不必要的重构或依赖引入
- **先读再改** — 修改前必读相关文件、AGENTS.md、现有约定和配置
- **证据优先** — 不确定处明确标注，不猜测不存在的上下文
- **验证先行** — 每次变更后先跑最小相关检查（lint → typecheck → build），再扩大到完整验证

**机制先验证（本仓库高频踩坑点）**

- **不要凭设置名或直觉推断行为。** 「Excluded files」听起来像「隐藏文件」，实际只管搜索/图谱；
  `nodeLinker: hoisted` 看起来像性能优化，实际是 ExFAT 兼容性必需。**先查实现或实测，再下手。**
- 查证手段优先级：① 直接读实现（`obsidian.asar`、`node_modules/<pkg>`、`wrangler` 产物）
  ② 最小可证伪实验（如 `mklink` 实测）③ 联网查证
- 结论必须附**可复查的证据**（命令输出 / 文件行号 / 实测数字），不只给判断
- 凡涉及外部工具行为（Obsidian / Git / pnpm / Cloudflare），先确认版本与实现，再写规则

**可逆优先**

- 优先选择**瞬时且可回滚**的操作。例：同卷 `mv` 移动 `node_modules`（瞬间、可还原）优于重跑
  `pnpm install`（数十分钟）
- 破坏性操作（`rm -rf`、`git filter-repo`、`force push`）前先备份到 `.temp/`，并**在交付时给出回滚命令**
- 改设备级配置前先 `cp <file> .temp/<name>.bak`

**环境红线（违反会直接中断会话）**

- **禁止** `taskkill /F /IM node.exe` / `killall node` / `Stop-Process -Name node -Force`
  —— pi-web 自身就是 node 进程，全局杀 = 自杀
- 只按 PID 精确杀：`netstat -ano | grep ":PORT.*LISTEN"` → `taskkill /F /PID <PID>`
- 长驻服务（dev server）启动前先确认端口占用；kill 后等 2 秒再启动

**Git 纪律**

- **不要 `git add -A`** —— 只 add 自己新建/修改的明确文件（本工作区其他仓库混有未提交工作）
- 破坏性远端操作（`push`、删分支、改 ruleset）先确认
- 注意 `.gitignore` 与实际跟踪状态的差异：**已跟踪文件即使命中 ignore 规则仍会被跟踪**
  （如 `0-文章数据库.base`、`src/assets/lqip-map.json`）
- `git status` 干净 ≠ 无风险：`.obsidian/` 等设备本地文件根本不进版本控制，改动不会显现；
  且 `untrackedCache` 会漏报未跟踪文件（见「设备与文件系统约束」）

**本目录最高频的三类错误**

1. **把设备本地配置当仓库内容改** — `src/.obsidian/` 各设备独立，改它不影响其他设备；
   但 `0-文章数据库.base` 是共用文件，改动必须向后兼容
2. **改了 `app.json` 就以为生效** — vault 配置改动需重启 Obsidian；
   且 **`userIgnoreFilters` 不隐藏侧栏**（用 CSS 片段）
3. **在仓库根跑 `pnpm`** — `node_modules` 在根，但写作时它会被移出 vault；开发前先移回

### 交付前自验清单

**1. 边界情况全覆盖**

- 数值参数禁止硬编码 magic number（如 `80`、`120px`）—— 优先从 DOM 获取（offsetTop、scrollHeight），
  或使用已有的 CSS token / 变量

**2. 模式一致性**

- 颜色必须用 `oklch(var(--un-preset-theme-colors-*))` + `color-mix(in srgb, ...)` 处理透明度，
  禁止裸 `opacity` / `#xxx` / `rgb()`
- 优先 UnoCSS 原子类（`text-*` / `p-*` / `c-*`），次选手写 CSS；选择器层级不超过 3 层
- 同类文件修改应一起审计（改了 TOC.astro 就检查 `extension.css` 中的 TOC 样式）

**3. JS 监听器治理**

- 所有全局监听器必须在 `astro:page-load` 中注册、`astro:before-swap` 中清理
- 多监听器共存（scroll + click + hashchange）必须显式设计互斥逻辑和触发顺位

**4. 双语言与响应式验证**

- i18n 修改必须在所有启用语言（zh + en）中验证，不能假设中文正常即全部正常
- 布局修改须验证至少三种视口：≥1536px (2xl)、≥1024px (lg)、<768px (mobile)

**5. 构建通过 ≠ 功能正确**

- JS 交互类修改必须通过 `pnpm build && pnpm preview` 在浏览器中实际操作验证

**6. 首次交付原则**

- 涉及多文件的修改，交付前通读所有相关文件的完整内容，确认无遗漏
- 不确定处优先询问用户，而非自己猜一个值先交付再说

### 禁止事项（严格）

- 未经确认不得新增 npm/pnpm 依赖
- 不得修改 `trailingSlash: 'always'` 配置
- 不得手动编辑 `src/assets/` 下的 LQIP 图片或 `lqip-map.json`
- 不得对 `src/content/**` 运行 ESLint
- **不得把 vault 根改回仓库根**（包含 `node_modules`，启动会从 ~1.7s 涨到 ~9.4s）
- **不得把 `newLinkFormat` 改成 `absolute`**（会生成 `/content/posts/_images/x.png` 形式的断链，破坏 Astro 解析）
- 未经确认不得删除或改写 `src/.obsidian/` 设备级配置（改动前先备份到 `.temp/`）
- 不得把 `pnpm-workspace.yaml` 的 `nodeLinker` 改回 `isolated`（ExFAT 不支持 symlink）

## DEPENDENCY UPGRADE

遵循「分级 → 侦查 → 最小验证 → 渐进放行」四步，禁止看到 Dependabot PR 直接合并。

### 风险分级

| 等级 | 类型 | 策略 |
|------|------|------|
| 🟢 Patch (x.x.y) | bug fix | CI 全绿即可自动合并 |
| 🟡 Minor (x.y.z) | 新特性 | 批量合并，走标准验证管道 |
| 🔴 Major (y.x.z) | 破坏性 | 单个处理，人工迁移 + 专项验证 |
| 🔴 安全漏洞 | CVE | 优先于一切，当天处理 |

**major 永远不与 minor 混批。** Dependabot 批量 PR 若混入跨大版本包，必须拆分后再合并。

### 升级前侦查清单

1. 读官方 changelog + migration guide，逐个映射破坏性变更到项目实际用法
2. 检查 peerDependencies 兼容矩阵（`pnpm why <pkg>` / lockfile）—— 相邻依赖不兼容是翻车主因
3. 核对 engines（Node/pnpm 版本要求）与本地环境
4. 查上游是否停更或锁死依赖版本（如 rehype-katex@7 硬钉 katex `^0.16.0`，是 katex 升不动的根因）
5. grep 项目实际用法：不是「装了啥」而是「用了哪个 API」—— 按调用点排查移除/变更的选项

### 验证管道

```
pnpm lint → pnpm build → pnpm build && pnpm preview（实测：暗色/双语/公式/OG/交互）
```

- 升级构建链（UnoCSS/Vite/Astro）后必须检查构建产物，配置对 ≠ CSS 对
- 回滚保险：每个包的升级单独 commit + 独立分支，出问题 revert 单个 commit，lockfile 一起回滚

### 当前版本约束（决策记录）

- **katex 精确钉 `0.18.10`（override 单实例）** — rehype-katex@7.0.1 至今仍依赖 `katex: ^0.16.0`，
  2026-11 起改用 `overrides` 强制全树单一版本（`katex: 0.18.10`）：生成 HTML 的 katex 与页面加载的
  CSS 来自同一版本，0.18 起的 `katex-` 类名前缀变更（`.base` → `.katex-base`）天然对齐，不会破版。
  - **为什么不用 0.18.11**：该版本被上游标记 deprecated（"误发且含破坏性变更，请用 0.19.0"），
    故停在 0.18 线最后一个未被弃用的版本
  - **为什么暂不升 0.19**：0.19 把「缺失字形度量」并入 `strict` 语义（`strict: "error"` 下会变成
    构建错误）。当前全站无 LaTeX 内容，风险低，但升级时机交由后续独立 PR 决定
  - 升级后 `GHSA-238p-pmpm-9mq7` 已从 `auditConfig.ignoreGhsas` 移除，`pnpm audit --prod` 恢复真实门禁；
    本地复现需 `pnpm --config.registry=https://registry.npmjs.org/ audit --prod`（本机 registry 是
    npmmirror，缺 audit 端点）
  - 验证方式：全站无公式，构建不会触发 katex 渲染；必须临时加一篇 `$$...$$` 文章构建，核对生成 HTML
    的类名与 CSS 选择器一致后再删除（否则等于没验证）
- **Astro 7 + astro-og-canvas 升级已完成** — 当前 `astro@^7.3.3` + `astro-og-canvas@^0.13.2`。配套改动：
  1. `astro-og-canvas` 的 `param` 选项已移除（改由 endpoint 文件名自动推导），`OGImageRoute()` 改为 `await`
  2. Astro 7 默认 Markdown 处理器切换，已迁移到 `markdown.processor: unified({...})`（commit `3d18638e`），`markdown.remarkPlugins` / `rehypePlugins` 顶层配置已弃用
  3. 已验证 6 remark + 8 rehype 管线行为一致
  - ⚠️ 后续再升 Astro 大版本时，**必须重新验证整套 Markdown 管线**
- **`pnpm install` 必须先能跑通** — 版本对不齐时，`astro check` / `pnpm build` 会在加载
  `astro.config.ts` 阶段报 `module is not defined`（CJS 依赖被当作 ESM 内联）。这不是代码问题，
  先确认 `node_modules` 与 lockfile 一致（见「设备与文件系统约束」的 pnpm store 一节）

## NOTE

- **设备级配置是 `src/.obsidian/`**（vault 根在 `src/`），由 `.gitignore:63` 忽略，**不纳入 git 追踪**，各设备独立维护
- **`core.untrackedCache=true`** — 核对新增文件用 `git status --untracked-files=all`
- **`pnpm` 在本机的正确用法** — store 位置见「设备与文件系统约束」。若 `pnpm` 经 corepack 调用报
  `Cannot find module ...\corepack\dist\pnpm.js`，可改用 `./node_modules/.bin/<bin>` 直接调用
- **中文参数容易在 shell 里被搅乱** — 用 ASCII 通配或 `ls -b`；写文件后用 `cmp` 做字节比对验证
