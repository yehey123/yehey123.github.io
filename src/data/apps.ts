export interface AppEntry {
  name: string;
  summary: string;
  repo: string;
}

export const apps: AppEntry[] = [
  {
    name: "lint-index",
    summary: "Central registry and sync source for 14 static analysis linters and 190 rules.",
    repo: "https://github.com/yehey123/lint-index",
  },
  {
    name: "web-lint",
    summary: "HTML, CSS, and Astro design-system gate enforcing spacing, contrast, and link hygiene.",
    repo: "https://github.com/yehey123/web-lint",
  },
  {
    name: "spec-lint",
    summary: "Requirement and specification traceability linter for Markdown engineering specs.",
    repo: "https://github.com/yehey123/spec-lint",
  },
  {
    name: "spending-tracker",
    summary: "Personal expense and budget ledger with deterministic categorization.",
    repo: "https://github.com/yehey123/spending-tracker",
  },
  {
    name: "compounding_visualizer",
    summary: "Interactive compounding and contribution schedule explorer.",
    repo: "https://github.com/yehey123/compounding_visualizer",
  },
];
