interface Preset {
  bg: string;
  primary: string;
  accent: string;
  muted: string;
}

interface OklchColor {
  l: number;
  c: number;
  h: number;
}

interface RuleResult {
  id: string;
  label: string;
  pass: boolean;
}

const PRESETS: Record<string, Preset> = {
  obsidian: {
    bg: "#0e0c15",
    primary: "#c4b5fd",
    accent: "#a78bfa",
    muted: "#9ca3af",
  },
  plum: {
    bg: "#16111d",
    primary: "#d8b4fe",
    accent: "#c084fc",
    muted: "#a8a29e",
  },
  neon: {
    bg: "#1a1a2e",
    primary: "#ff00ff",
    accent: "#00ff00",
    muted: "#444466",
  },
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [r, g, b];
}

function toLinear(v: number): number {
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function hexToLinearRgb(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex);
  return [toLinear(r), toLinear(g), toLinear(b)];
}

function luminance(hex: string): number {
  const [r, g, b] = hexToLinearRgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: string, b: string): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

function hexToOklch(hex: string): OklchColor {
  const [r, g, b] = hexToLinearRgb(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bVal = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const C = Math.hypot(a, bVal);
  let H = (Math.atan2(bVal, a) * 180) / Math.PI;
  if (H < 0) H += 360;
  return { l: L, c: C, h: H };
}

function hueDistance(h1: number, h2: number): number {
  const d = Math.abs(h1 - h2) % 360;
  return d > 180 ? 360 - d : d;
}

function evaluateRules(
  bg: string,
  primary: string,
  accent: string,
  muted: string,
  scope: string,
): RuleResult[] {
  const crPrimary = contrastRatio(bg, primary);
  const crAccent = contrastRatio(bg, accent);
  const crMuted = contrastRatio(bg, muted);

  const okBg = hexToOklch(bg);
  const okP = hexToOklch(primary);
  const okA = hexToOklch(accent);
  const okM = hexToOklch(muted);

  const minCr = scope === "both" ? 4.5 : 4.5;
  const bgL = okBg.l;
  const modeOk = scope === "light" ? bgL > 0.7 : scope === "dark" ? bgL < 0.35 : bgL < 0.35 || bgL > 0.7;

  return [
    {
      id: "CLR001",
      label: `Primary contrast >= 4.5:1 (${crPrimary.toFixed(2)}:1)`,
      pass: crPrimary >= minCr,
    },
    {
      id: "CLR002",
      label: `Accent contrast >= 4.5:1 (${crAccent.toFixed(2)}:1)`,
      pass: crAccent >= minCr,
    },
    {
      id: "CLR003",
      label: `Muted text >= 3.0:1 (${crMuted.toFixed(2)}:1)`,
      pass: crMuted >= 3.0,
    },
    {
      id: "CLR005",
      label: `Primary chroma <= 0.22 (${okP.c.toFixed(3)})`,
      pass: okP.c <= 0.22,
    },
    {
      id: "CLR006",
      label: `Accent chroma <= 0.22 (${okA.c.toFixed(3)})`,
      pass: okA.c <= 0.22,
    },
    {
      id: "CLR009",
      label: `Hue harmony <= 60 deg (${hueDistance(okP.h, okA.h).toFixed(0)} deg)`,
      pass: hueDistance(okP.h, okA.h) <= 60,
    },
    {
      id: "CLR010",
      label: `Background L (${bgL.toFixed(2)}) matches ${scope} scope (muted C ${okM.c.toFixed(3)})`,
      pass: modeOk && okM.c <= 0.08,
    },
  ];
}

function renderWheel(colors: string[]): void {
  const svg = document.getElementById("oklch-wheel");
  if (!svg) return;

  const ns = "http://www.w3.org/2000/svg";
  const children: SVGElement[] = [];

  const ring = document.createElementNS(ns, "circle");
  ring.setAttribute("cx", "75");
  ring.setAttribute("cy", "75");
  ring.setAttribute("r", "56");
  ring.setAttribute("fill", "none");
  ring.setAttribute("stroke", "currentColor");
  ring.setAttribute("stroke-opacity", "0.25");
  ring.setAttribute("stroke-width", "1.75");
  children.push(ring);

  const center = document.createElementNS(ns, "circle");
  center.setAttribute("cx", "75");
  center.setAttribute("cy", "75");
  center.setAttribute("r", "3");
  center.setAttribute("fill", "currentColor");
  children.push(center);

  for (const hex of colors) {
    const ok = hexToOklch(hex);
    const rad = (ok.h * Math.PI) / 180;
    const radius = Math.min(52, Math.max(12, ok.c * 220));
    const x = 75 + Math.cos(rad) * radius;
    const y = 75 + Math.sin(rad) * radius;

    const dot = document.createElementNS(ns, "circle");
    dot.setAttribute("cx", x.toFixed(1));
    dot.setAttribute("cy", y.toFixed(1));
    dot.setAttribute("r", "7");
    dot.setAttribute("fill", hex);
    dot.setAttribute("stroke", "currentColor");
    dot.setAttribute("stroke-width", "1.5");
    children.push(dot);
  }

  svg.replaceChildren(...children);
}

function renderRules(results: RuleResult[]): void {
  const list = document.getElementById("oklch-rules");
  if (!list) return;

  const rows = results.map((r) => {
    const li = document.createElement("li");
    li.className = `rule-badge ${r.pass ? "pass" : "fail"}`;

    const span = document.createElement("span");
    span.textContent = `${r.id} · ${r.label}`;

    const strong = document.createElement("strong");
    strong.textContent = r.pass ? "PASS" : "FAIL";

    li.append(span, strong);
    return li;
  });

  list.replaceChildren(...rows);
}

function initTabs(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-subtab]"));
  const panels = Array.from(document.querySelectorAll<HTMLElement>("[data-tab-section]"));
  if (tabs.length === 0 || panels.length === 0) return;

  const activate = (target: string): void => {
    for (const tab of tabs) {
      const active = tab.dataset.subtab === target;
      tab.setAttribute("aria-selected", active ? "true" : "false");
    }
    for (const panel of panels) {
      const active = panel.dataset.tabSection === target;
      panel.hidden = !active;
    }
  };

  for (const tab of tabs) {
    tab.addEventListener("click", () => {
      const target = tab.dataset.subtab ?? "demos";
      activate(target);
      history.replaceState(null, "", `#${target}`);
    });
  }

  const hash = window.location.hash.replace("#", "");
  if (hash === "linter-suite" || hash === "apps-tools" || hash === "demos") {
    activate(hash);
  }
}

function initLinterFilter(): void {
  const pills = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-cat-filter]"));
  const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-linter-card]"));
  if (pills.length === 0 || cards.length === 0) return;

  for (const pill of pills) {
    pill.addEventListener("click", () => {
      const cat = pill.dataset.catFilter ?? "all";
      for (const p of pills) {
        p.setAttribute("aria-pressed", p === pill ? "true" : "false");
      }
      for (const card of cards) {
        const cardCat = card.dataset.linterCard ?? "";
        card.hidden = cat !== "all" && cardCat !== cat;
      }
    });
  }
}

function initOklchChecker(): void {
  const bgInput = document.getElementById("oklch-bg") as HTMLInputElement | null;
  const primaryInput = document.getElementById("oklch-primary") as HTMLInputElement | null;
  const accentInput = document.getElementById("oklch-accent") as HTMLInputElement | null;
  const mutedInput = document.getElementById("oklch-muted") as HTMLInputElement | null;
  if (!bgInput || !primaryInput || !accentInput || !mutedInput) return;

  let scope = "dark";
  const scopeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-scope]"));
  const presetBtns = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-preset]"));

  const update = (): void => {
    const bg = bgInput.value;
    const primary = primaryInput.value;
    const accent = accentInput.value;
    const muted = mutedInput.value;
    renderWheel([primary, accent, muted]);
    renderRules(evaluateRules(bg, primary, accent, muted, scope));
  };

  for (const input of [bgInput, primaryInput, accentInput, mutedInput]) {
    input.addEventListener("input", update);
  }

  for (const btn of scopeBtns) {
    btn.addEventListener("click", () => {
      scope = btn.dataset.scope ?? "dark";
      for (const b of scopeBtns) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      }
      update();
    });
  }

  for (const btn of presetBtns) {
    btn.addEventListener("click", () => {
      const key = btn.dataset.preset ?? "obsidian";
      const preset = PRESETS[key];
      if (!preset) return;
      bgInput.value = preset.bg;
      primaryInput.value = preset.primary;
      accentInput.value = preset.accent;
      mutedInput.value = preset.muted;
      update();
    });
  }

  update();
}

initTabs();
initLinterFilter();
initOklchChecker();
