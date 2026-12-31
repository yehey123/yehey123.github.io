# yehey123.github.io

Personal developer portfolio and lint-suite catalog built with Astro, TypeScript, and Tailwind CSS.

## Stack

- Astro static site generator with View Transitions
- TypeScript (strict) and Tailwind CSS v4
- Canonical deployment on GitHub Pages with optional Cloudflare Pages mirror

## Local Commands

```sh
npm install
npm run dev
npm run check
npm run build
npm run preview
```

## Quality Gates

Every commit, push, and pull request is checked by the seven `yehey123` linters (`spec-lint`, `prose-lint`, `diff-guard`, `comment-lint`, `ts-lint`, `deploy-lint`, `web-lint`) via `.pre-commit-config.yaml` locally and `.github/workflows/quality-gates.yml` in GitHub Actions, plus `web-lint check dist` on the built output.
