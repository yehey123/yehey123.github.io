# yehey123.github.io Requirements Specification

## 1. Goals

- **REQ-001**: Ship a static Astro portfolio at `https://yehey123.github.io` with `0` KB idle JavaScript by default, self-hosted `@fontsource/manrope` and `@fontsource/jetbrains-mono` (`tabular-nums`), and `0` Google Fonts CDN requests in `dist/` (`D1`).
- **REQ-002**: Maintain a `$0` hosting and analytics budget using GitHub Pages as canonical primary, Cloudflare Pages (`*.pages.dev`) as a hot mirror with `X-Robots-Tag: noindex`, and a scheduled GitHub Actions HTTP `200` uptime monitor (`D3`).
- **REQ-003**: Present an engineering-first portfolio covering `Overview`, `Projects`, and `Blog` with deterministic lint gates (`spec-lint`, `prose-lint`, `web-lint`) passing at `0` errors and `0` warnings.

## 2. Non-Goals

- **REQ-004**: Do not include a primary CTA button or any public `mailto:` email address in v1 (`D2`); visitors arrive from resume, GitHub, or LinkedIn.
- **REQ-005**: Do not run backend servers, databases, or paid SaaS services in v1 or Phase 2; interactive sandboxes in Phase 2 (`spending-tracker`, `compounding_visualizer`) run client-side with `dummy-seed.json`, `localStorage`, and a reset banner (`D4`).
- **REQ-006**: Do not disclose employer names, academic institutions, job titles, or proprietary metrics anywhere in the public site or repository (`SEC001`, `SEC002`).

## 3. Hosting and Domain

- **REQ-007**: Deploy canonical production builds to GitHub Pages at `https://yehey123.github.io` (`D3`) with `@astrojs/rss` and `@astrojs/sitemap` enabled.
- **REQ-008**: Deploy a hot mirror to Cloudflare Pages (`*.pages.dev`) with `X-Robots-Tag: noindex` headers (`D3`) and a manual cookieless Cloudflare Web Analytics beacon (`D4`).
- **REQ-009**: Run a scheduled GitHub Actions workflow checking HTTP `200` status on both `https://yehey123.github.io` and the `*.pages.dev` mirror (`D3`).

## 4. Architecture

- **REQ-010**: Build a `100dvh` application shell bounded at `max-width: 1536px` for `1440p`, `2K`, and `4K` framing, with root font scaling at `>=1920px` and `>=2560px`, and a single `<main data-scroll-region="primary">` (`overflow-y: auto; overscroll-behavior: contain`).
- **REQ-011**: Implement a collapsible navigation rail (`224px` expanded <-> `64px` collapsed) with `GO` monogram, `aria-expanded`, `aria-current="page"`, tooltips, `>=40px` interactive targets, zero visible `1`/`2`/`3` nav numbers, and zero `#stage-view-label` echo; on `390px` mobile viewports, render a 2-row CSS Grid header (`LAY004`).
- **REQ-012**: Support independent Dark (`#161618` with `C<=0.015`, `#A89CD6` with `C<=0.10`, `color-scheme: dark`) and Light (`#FAF9F7`, `#6338B8`, `color-scheme: light`) themes persisted in `localStorage`, using spacing scale `{0, 4, 8, 16, 24, 32, 48}`, neutral monochrome status rows (`CLR013`), uniform `.url-link` styling (`LNK002`), and `24x24` `stroke-width="1.75"` `currentColor` SVGs (`ICO001`-`ICO006`).
- **REQ-013**: Include persistent rail footer links to `https://github.com/yehey123` and `https://www.linkedin.com/in/gregtastecoffee` with `rel="noopener noreferrer"` (`D2`); reserve Emerald Green for `[data-cta="primary"]` if a primary CTA is added in a future release.

## 5. Content Inventory

- **REQ-014**: Provide `Overview`, `Projects`, and `Blog` routes (`nav_priority = ["Overview", "Projects", "Blog"]`), an interactive OKLCH contrast checker, a Day-1 honest empty `Blog` state with lazy `giscus` comments, and build-time `lint-index/registry.toml` sync (`14` linters / `190` rules) with a committed fallback JSON (`D4`).
- **REQ-015**: In Phase 2, add client-side dummy-data sandboxes (`dummy-seed.json` + `localStorage` + reset banner) for `spending-tracker` and `compounding_visualizer` (`D4`).

## 6. Privacy and CV Split

- **REQ-016**: Exclude all forbidden CV phrases (`Samsung`, `UP Manila`, `UP Diliman`, `University of the Philippines`, `Engineer II`, `50s -> 650ms`, `91.6%`, `90-95%`) from public pages, metadata, and `dist/` (`SEC001`, `SEC002`).

## 7. Lint Gates

- **REQ-017**: Enforce `spec-lint`, `prose-lint`, and `web-lint` (`web-lint.toml` with `max_js_bytes = 16384`, `max_css_bytes = 65536`, `max_image_bytes = 256000`) at `0` errors and `0` warnings before any Astro/JS/CSS code is committed.

## 8. Acceptance Criteria

- **REQ-018**: All verification gates pass with exit code `0` and `0` findings: `spec-lint check REQUIREMENTS.md`, `spec-lint check .`, `prose-lint check REQUIREMENTS.md`, and `spec-lint hook --event pre --target agy` returning `{}` for `src/pages/index.astro`.
