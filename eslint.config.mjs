import antfu from '@antfu/eslint-config'

export default antfu({
  typescript: true,
  astro: true,
  unocss: true,
  // AGENTS.md 含代码块会被当作 JS 解析；src/lib/anatomy/** 是 vendored kit，勿改上游语义；
  // LinksList.astro 的 .map(para => <p>{para}</p>) 是 eslint-astro 的已知解析限制（构建正常）。
  ignores: ['src/content/**', 'AGENTS.md', 'src/lib/anatomy/**', 'src/components/LinksList.astro', 'pnpm-workspace.yaml'],
  rules: {
    'e18e/prefer-static-regex': 'off',
    'no-restricted-syntax': ['error', {
      selector: 'CallExpression[callee.type="Identifier"][callee.name="oklch"] > CallExpression[callee.type="Identifier"][callee.name="var"]',
      message: 'Do not use oklch(var(...)). Use var(...) directly or color-mix() instead.',
    }],
  },
}, {
  // 构建期脚本与首页装置几何：ESM/CJS 混用、机械式单行语句与函数提升写法是既有约定，
  // 且 src/lib/home 的几何时序由 AGENTS.md 严格约束，不为了 lint 重排它们。
  files: ['scripts/**/*.{mjs,ts}', 'src/lib/home/**/*.mjs'],
  rules: {
    'node/prefer-global/process': 'off',
    'node/prefer-global/buffer': 'off',
    'style/max-statements-per-line': 'off',
    'no-use-before-define': 'off',
    'regexp/no-unused-capturing-group': 'off',
    'regexp/no-super-linear-backtracking': 'off',
  },
}, {
  // 首页装置客户端脚本：辅助函数按调用顺序后置声明，保持装置装配逻辑不动
  files: ['src/components/Home/stage.client.ts'],
  rules: {
    'ts/no-use-before-define': 'off',
  },
})
