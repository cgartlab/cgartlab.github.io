import type { Preset } from 'unocss'
import {
  defineConfig,
  presetAttributify,
  presetWind3,
  transformerDirectives,
  transformerVariantGroup,
} from 'unocss'
import presetTheme from 'unocss-preset-theme'
import { themeConfig } from './src/config.ts'

const { light, dark } = themeConfig.color
const { fontSize, lineHeight, fontWeight, opacity } = themeConfig.typography

// 字体族：主题的单一来源。font.css 里以 @font-face 定义各字体
const fontFamily = {
  title: ['Snell-Black', 'EarlySummer-Subset', 'EarlySummer', 'ui-serif', 'Georgia', 'Cambria', 'Times New Roman', 'Times', 'serif'],
  navbar: ['STIX-Italic', 'EarlySummer-Subset', 'EarlySummer', 'ui-serif', 'Georgia', 'Cambria', 'Times New Roman', 'Times', 'serif'],
  time: ['Snell-Bold', 'ui-serif', 'Georgia', 'Cambria', 'Times New Roman', 'Times', 'serif'],
  serif: ['STIX', 'EarlySummer', 'ui-serif', 'Georgia', 'Cambria', 'Times New Roman', 'Times', 'serif'],
  sans: ['OPPOSans', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'Noto Sans', 'sans-serif'],
}

export default defineConfig({
  presets: [
    presetWind3(),
    presetAttributify(),
    presetTheme({
      theme: {
        dark: {
          colors: {
            ...dark,
            note: 'oklch(70.7% 0.165 254.624 / 0.8)', // blue-400
            tip: 'oklch(76.5% 0.177 163.223 / 0.8)', // emerald-400
            important: 'oklch(71.4% 0.203 305.504 / 0.8)', // purple-400
            warning: 'oklch(82.8% 0.189 84.429 / 0.8)', // amber-400
            caution: 'oklch(70.4% 0.191 22.216 / 0.8)', // red-400
          },
        },
      },
    }) as Preset<object>,
  ],
  // 与 Wind3 数字字号网格对齐的 token 映射：
  //   text-3 = 12px = --fs-1 · text-3.5 = 14px = --fs-2 · text-4 = 16px = --fs-3
  //   text-5 = 20px = --fs-4 · text-6 = 24px = --fs-5
  //   （text-8/text-9 为站点名展示字号，体系外；文章标题等比系见 markdown.css/AGENTS）
  theme: {
    colors: {
      ...light,
      note: 'oklch(48.8% 0.243 264.376 / 0.8)', // blue-700
      tip: 'oklch(50.8% 0.118 165.612 / 0.8)', // emerald-700
      important: 'oklch(49.6% 0.265 301.924 / 0.8)', // purple-700
      warning: 'oklch(55.5% 0.163 48.998 / 0.8)', // amber-700
      caution: 'oklch(50.5% 0.213 27.518 / 0.8)', // red-700
    },
    fontFamily,
    // 字重工具类消费同一套 token；字号不映射到 theme.fontSize：
    // UnoCSS 对字符串字号会额外输出 line-height:1，压扁全站行高；
    // 数字字号工具类仍与 token 数值对齐（text-3/3.5/4/5/6 = 12/14/16/20/24px）
    fontWeight: {
      normal: 'var(--fw-regular)',
      medium: 'var(--fw-medium)',
      semibold: 'var(--fw-semibold)',
      bold: 'var(--fw-bold)',
    },
    // leading-relaxed 从 1.625 归入 --lh-relaxed(1.75)，与 .heti 长文行高一致
    lineHeight: {
      relaxed: 'var(--lh-relaxed)',
    },
  },
  // unocss-preset-theme 只为 colors 下发 CSS 变量（其实现只遍历 preset 传入的 theme
  // 选项，且数组值会按索引拆成多个变量），font-family 从不生成变量 —— 于是 markdown.css
  // 与组件里 var(--un-preset-theme-font-family-*) 整条声明被浏览器丢弃，标题退回继承的
  // font-sans（OPPOSans）、与列表标题的 serif 不统一。这里按同一命名自行下发，保持单一来源。
  // 版式 token（--fs-* / --lh-* / --fw-* / --op-*）同理在此下发，见 config.ts 的 typography。
  preflights: [
    {
      getCSS: () =>
        `:root{${Object.entries(fontFamily)
          .map(([k, v]) => `--un-preset-theme-font-family-${k}:${v.join(', ')}`)
          .join(';')};${Object.entries(fontSize)
          .map(([k, v]) => `--fs-${k}:${v}`)
          .join(';')};${Object.entries(lineHeight)
          .map(([k, v]) => `--lh-${k}:${v}`)
          .join(';')};${Object.entries(fontWeight)
          .map(([k, v]) => `--fw-${k}:${v}`)
          .join(';')};${Object.entries(opacity)
          .map(([k, v]) => `--op-${k}:${v}`)
          .join(';')}}`,
    },
  ],
  rules: [
    ['scrollbar-hidden', {
      'scrollbar-width': 'none',
      '-ms-overflow-style': 'none',
    }],
  ],
  shortcuts: {
    'uno-desktop-column': 'absolute left-[min(calc(100vw-19rem),calc(50vw+21rem))] w-14rem',
    'uno-decorative-line': 'mb-4.5 h-0.5 w-16 bg-secondary/50 lg:(mb-6 w-11)',
    'uno-round-border': 'border border-secondary/5 rounded border-solid',
    // Semantic color shortcuts — thin aliases over presetWind3 color utilities
    // so that opacity modifiers work correctly (e.g. c-secondary/60).
    // unocss-preset-theme replaces theme.colors.* with var(--un-preset-theme-colors-*)
    // so text-primary / text-secondary etc. already resolve to the correct
    // dark-mode CSS variable at build time.
    'c-primary': 'text-primary',
    'c-secondary': 'text-secondary',
    'c-highlight': 'text-highlight',
    'c-note': 'text-note',
    'c-tip': 'text-tip',
    'c-important': 'text-important',
    'c-warning': 'text-warning',
    'c-caution': 'text-caution',
    // Footer: 12px, relaxed line-height
    'text-footer': 'text-xs leading-normal',
  },
  // safelist forces unocss-preset-theme to emit CSS variable definitions for
  // ALL theme colors, even those not referenced by any utility in source files.
  // Without this, colors only used in raw CSS (global.css, extension.css, etc.)
  // like 'background' and 'highlight' never get their --un-preset-theme-colors-*
  // variables generated, so oklch(var(--un-preset-theme-colors-background)) in
  // global.css resolves to an invalid color and the browser discards it entirely.
  safelist: [
    'bg-background',
    'bg-stage',
    'bg-stage-dim',
    'bg-brass',
    'bg-paper',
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
  ],
  variants: [
    (matcher) => {
      if (!matcher.startsWith('cjk:')) {
        return matcher
      }
      return {
        matcher: matcher.slice(4),
        selector: s => `${s}:is(:lang(zh), :lang(ja), :lang(ko))`,
      }
    },
  ],
  transformers: [
    transformerDirectives(),
    transformerVariantGroup(),
  ],
})
