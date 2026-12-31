import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REMOTE_URL =
  "https://raw.githubusercontent.com/yehey123/lint-index/main/registry.toml";
const LANGUAGE_LINTERS = new Set(["py-lint", "ts-lint", "web-lint"]);

function categorizeLinter(name, kind) {
  if (kind === "plugin") return "plugins";
  if (LANGUAGE_LINTERS.has(name)) return "languages";
  return "infra";
}

function parseStringArray(raw) {
  const items = [];
  const matches = raw.matchAll(/"([^"]*)"/g);
  for (const m of matches) {
    items.push(m[1]);
  }
  return items;
}

function parseRegistryToml(tomlText) {
  const linters = [];
  let current = null;
  let inRules = false;

  for (const rawLine of tomlText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line === "[[linters]]") {
      if (current) linters.push(current);
      current = {
        name: "",
        kind: "core",
        repo: "",
        languages: [],
        surfaces: [],
        summary: "",
        ruleCount: 0,
        category: "infra",
      };
      inRules = false;
      continue;
    }

    if (line === "[[linters.rules]]") {
      if (current) current.ruleCount += 1;
      inRules = true;
      continue;
    }

    if (!current || inRules) continue;

    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim();

    if (key === "name" || key === "kind" || key === "repo" || key === "summary") {
      const m = val.match(/^"(.*)"$/);
      if (m) current[key] = m[1];
    } else if (key === "languages" || key === "surfaces") {
      current[key] = parseStringArray(val);
    }
  }

  if (current) linters.push(current);

  for (const linter of linters) {
    linter.category = categorizeLinter(linter.name, linter.kind);
  }

  const ruleCount = linters.reduce((sum, l) => sum + l.ruleCount, 0);
  return {
    generatedAt: new Date().toISOString().slice(0, 10),
    linterCount: linters.length,
    ruleCount,
    surfaceCount: 4,
    linters,
  };
}

async function loadTomlSource(localPath, useRemote) {
  if (!useRemote) {
    try {
      return await readFile(localPath, "utf8");
    } catch {
      return null;
    }
  }
  return null;
}

async function fetchRemoteToml() {
  try {
    const res = await fetch(REMOTE_URL);
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

async function main() {
  const here = dirname(fileURLToPath(import.meta.url));
  const repoRoot = resolve(here, "..");
  const localToml = resolve(repoRoot, "../lint-index/registry.toml");
  const outPath = resolve(repoRoot, "src/data/lint-index.json");
  const useRemote = process.argv.includes("--remote");

  let tomlText = await loadTomlSource(localToml, useRemote);
  if (!tomlText) {
    tomlText = await fetchRemoteToml();
  }

  if (!tomlText) {
    try {
      const existing = await readFile(outPath, "utf8");
      const parsed = JSON.parse(existing);
      process.stdout.write(
        `lint-index offline fallback: ${parsed.linterCount} linters, ${parsed.ruleCount} rules\n`,
      );
      return;
    } catch {
      process.stderr.write("Failed to load lint-index registry.toml and no cached JSON exists.\n");
      process.exitCode = 1;
      return;
    }
  }

  const payload = parseRegistryToml(tomlText);
  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, JSON.stringify(payload, null, 2) + "\n", "utf8");
  process.stdout.write(
    `Synced ${payload.linterCount} linters and ${payload.ruleCount} rules to src/data/lint-index.json\n`,
  );
}

main();
