import { SKIP, visit } from "unist-util-visit";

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
		visit(tree, "element", (node, index, parent) => {
			if (node.tagName !== "pre" || !parent) {
				return;
			}

			const code = node.children?.[0];
			if (code?.tagName !== "code") {
				return;
			}

			if (
				!code.properties?.className?.includes?.("language-mermaid")
			) {
				return;
			}

			// 收集 code 下的纯文本（hast 文本可能分多段）
			const source = (code.children ?? [])
				.map((child) => (child.type === "text" ? child.value : ""))
				.join("");

			parent.children[index] = {
				type: "element",
				tagName: "pre",
				properties: { className: ["mermaid"] },
				children: [{ type: "text", value: source }],
			};

			return SKIP;
		});
	};
}
