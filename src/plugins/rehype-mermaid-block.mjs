import { SKIP, visit } from 'unist-util-visit'

/**
 * 把 ```mermaid 代码块转成 <pre class="mermaid"> 纯文本容器。
 *
 * 取代 rehype-mermaid 的 `pre-mermaid` 策略：渲染交给客户端 Pele
 * （Obsidian 1.15 同款渲染库，见 src/components/Widgets/MermaidLazy.astro）。
 * 剥掉 <code class="language-mermaid"> 包裹，让 Pele 官方的
 * `pre.mermaid` 选择器直接命中，无 JS 时退化为等宽源码。
 */
export function rehypeMermaidBlock() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'pre' || !parent) {
        return
      }

      const code = node.children?.[0]
      if (code?.tagName !== 'code') {
        return
      }

      if (
        !code.properties?.className?.includes?.('language-mermaid')
      ) {
        return
      }

      // 收集 code 下的纯文本（hast 文本可能分多段）
      const source = (code.children ?? [])
        .map(child => (child.type === 'text' ? child.value : ''))
        .join('')

      // 两个类名各有用途：
      //   mermaid — Pele 官方 `pre.mermaid` 选择器 + 站点的 .mermaid / pre.mermaid 样式
      //   pele    — 命中 src/styles/extension.css 的 `.pele { --pele-* }` 主题映射，
      //             Pele 的 mount() 不会自己加这个类，必须由插件下发，否则整套
      //             --pele-bg/fg/line/accent 都是死代码
      parent.children[index] = {
        type: 'element',
        tagName: 'pre',
        properties: { className: ['mermaid', 'pele'] },
        children: [{ type: 'text', value: source }],
      }

      return SKIP
    })
  }
}
