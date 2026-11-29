import type { Ui } from "@domain/locale";
import type { Entry, Link } from "@domain/profile";
import type { PageModel, PageSection } from "@application/composePage";
import { PLANT_ORDER } from "@domain/pixel";
import { describeFootprint, footprint } from "@domain/footprint";
import { flagSvg, plantSvg } from "@infrastructure/html/pixelSvg";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const isExternal = (url: string) => url.startsWith("http");

function renderEntry(e: Entry, index: number, offset: number, ui: Ui): string {
  const title = e.url
    ? `<a href="${escapeHtml(e.url)}"${isExternal(e.url) ? ' rel="noopener"' : ""}>${escapeHtml(e.title)}</a>`
    : escapeHtml(e.title);
  const meta = e.meta ? `<span class="meta">${escapeHtml(e.meta)}</span>` : "";
  const kind = PLANT_ORDER[(index + offset) % PLANT_ORDER.length] ?? "sprout";
  return `<li class="entry${e.url ? " linked" : ""}"><span class="plant">${plantSvg(kind)}</span><div class="entry-body"><h3>${title}</h3>${meta}<p>${escapeHtml(e.body)}</p>${renderPoints(e.points)}${renderFormulas(e.formulas, ui)}</div></li>`;
}

/** The greeting, with its closing full stop and the blinking cursor gathered into one spot that raises a pirate flag when hovered. */
function renderGreeting(greeting: string): string {
  const stop = greeting.endsWith(".") ? "." : "";
  const text = stop ? greeting.slice(0, -1) : greeting;
  return `${escapeHtml(text)}<span class="hero-end">${stop}<span class="cursor" aria-hidden="true"></span><span class="flag" aria-hidden="true">${flagSvg()}</span></span>`;
}

const linkAttrs = (url: string) => `href="${escapeHtml(url)}"${isExternal(url) ? ' rel="noopener"' : ""}`;

function renderPoints(points?: string[]): string {
  return points?.length ? `<ul class="points">${points.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul>` : "";
}

/** Folded away until asked for, so the entry reads as a short note first; a plain <details>, so it needs no script. */
function renderFormulas(formulas: { name: string; expr: string; note: string }[] | undefined, ui: Ui): string {
  if (!formulas?.length) return "";
  const tiles = formulas
    .map((f) => `<li><span class="formula-name">${escapeHtml(f.name)}</span><code class="formula-expr">${escapeHtml(f.expr)}</code><span class="formula-note">${escapeHtml(f.note)}</span></li>`)
    .join("");
  return `<details class="formulas-fold"><summary>${escapeHtml(ui.showRules)} <span class="fold-count">${formulas.length}</span></summary><ul class="formulas">${tiles}</ul></details>`;
}

function renderTags(tags?: string[]): string {
  return tags?.length ? `<ul class="tags">${tags.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>` : "";
}

/** A case-study card: a tended plot with a name, what it is, what it proves and what it's made of. */
function renderCard(e: Entry, index: number, ui: Ui): string {
  const kind = PLANT_ORDER[index % PLANT_ORDER.length] ?? "sprout";
  const title = e.url ? `<a ${linkAttrs(e.url)}>${escapeHtml(e.title)}</a>` : escapeHtml(e.title);
  const more = e.url ? `<span class="card-more" aria-hidden="true">${escapeHtml(e.url.includes("github.com") ? ui.cardSource : ui.cardOpen)} →</span>` : `<span class="card-more private">${escapeHtml(ui.cardPrivate)}</span>`;
  return `<li class="card${e.url ? " linked" : ""}">
    <div class="card-head"><span class="plant">${plantSvg(kind)}</span><div><h3>${title}</h3>${e.meta ? `<span class="meta">${escapeHtml(e.meta)}</span>` : ""}</div></div>
    <p>${escapeHtml(e.body)}</p>
    ${renderPoints(e.points)}
    <div class="card-foot">${renderTags(e.tags)}${more}</div>
  </li>`;
}

function renderSection(s: PageSection, ui: Ui): string {
  const intro = s.intro ? `<p class="section-intro">${escapeHtml(s.intro)}</p>` : "";
  const epigraph = s.epigraph
    ? `<figure class="epigraph"><blockquote><p>${escapeHtml(s.epigraph.text)}</p></blockquote><figcaption>${escapeHtml(s.epigraph.author)}${s.epigraph.source ? `, <cite>${escapeHtml(s.epigraph.source)}</cite>` : ""}</figcaption></figure>`
    : "";
  const offset = (s.letter.charCodeAt(0) - 97) * 3;
  const list =
    s.layout === "cards"
      ? `<ul class="cards">${s.entries.map((e, i) => renderCard(e, i, ui)).join("")}</ul>`
      : `<ul class="entries">${s.entries.map((e, i) => renderEntry(e, i, offset, ui)).join("")}</ul>`;
  return `<section id="${s.id}" class="section">
  <h2><span class="letter" aria-hidden="true">${s.letter}.</span>${escapeHtml(s.title)}</h2>
  ${intro}
  ${epigraph}
  ${list}
</section>`;
}

const button = (l: Link, kind: "primary" | "ghost") => `<a class="btn btn-${kind}" ${linkAttrs(l.url)}>${escapeHtml(l.label)}</a>`;

const landscape = (ui: Ui): string => `<div class="sky-band">
<canvas id="scene" class="scene" role="img" aria-label="${escapeHtml(ui.sceneTop)}"></canvas>
</div>`;

/** A banner between the two halves of the content: another stretch of country, with a flock of birds crossing it. */
const landscapeMid = (ui: Ui): string => `<div class="sky-band sky-band-mid">
<canvas id="scene-mid" class="scene" role="img" aria-label="${escapeHtml(ui.sceneMid)}"></canvas>
</div>`;

/** The same land, mirrored and without the windmill or the fox, closing the page above the footer. */
const LANDSCAPE_FOOT = `<div class="sky-band sky-band-foot">
<canvas id="scene-foot" class="scene" aria-hidden="true"></canvas>
</div>`;

/** `version` is appended to the stylesheet and script URLs, so a new deploy is never paired with a cached old stylesheet. */
/** How much energy the page costs to deliver: a build-time estimate, which the client replaces with this visit's measured bytes. */
function energyNote(ui: Ui, firstVisitBytes: number | undefined): string {
  if (!firstVisitBytes) return "";
  const text = describeFootprint(ui.energyFirst, footprint(firstVisitBytes), ui.htmlLang);
  return `<p class="note energy"><span class="energy-leaf" aria-hidden="true"></span><span id="energy" data-first="${firstVisitBytes}" data-live="${escapeHtml(ui.energyLive)}" data-cached="${escapeHtml(ui.energyCached)}" aria-live="polite">${escapeHtml(text)}</span> <a href="https://sustainablewebdesign.org/estimating-digital-emissions/" rel="noopener">${escapeHtml(ui.energyMethod)}</a></p>`;
}

export function renderPage(
  page: PageModel,
  opts: {
    timeZone: string;
    ui: Ui;
    version?: string;
    /** Path from this page up to the site root: empty for the English page, "../" for a page one folder down. */
    base?: string;
    /** Where this page's two languages live, relative to this page. */
    urls: { en: string; pt: string };
    /** Compressed bytes a first visit downloads (page, styles, script, font), for the footer's energy note. */
    firstVisitBytes?: number;
  },
): string {
  const { ui } = opts;
  const base = opts.base ?? "";
  const asset = (path: string): string => `${base}${path}${opts.version ? `?v=${opts.version}` : ""}`;
  const other = ui.switchLang === "pt" ? opts.urls.pt : opts.urls.en;
  const { profile } = page;
  const menu = page.sections
    .filter((s) => s.inMenu)
    .map((s) => `<a href="#${s.id}" aria-keyshortcuts="${s.letter}" title="${escapeHtml(ui.shortcutTitle.replace("{key}", s.letter))}"><span class="letter">${s.letter}.</span> ${escapeHtml(s.title)}</a>`)
    .join("");
  const links = profile.links
    .map((l) => `<a href="${escapeHtml(l.url)}"${isExternal(l.url) ? ' rel="noopener"' : ""}>${escapeHtml(l.label)}</a>`)
    .join("");
  const facts = profile.facts.map((f) => `<li>${escapeHtml(f)}</li>`).join("");
  const stats = profile.stats
    .map((st) => `<li><span class="stat-value">${escapeHtml(st.value)}</span><span class="stat-label">${escapeHtml(st.label)}</span></li>`)
    .join("");
  // The content falls into two halves around the middle banner: what I do and have done, then how I think and what else I make.
  const splitAt = page.sections.findIndex((s) => s.id === "experience") + 1;
  const firstHalf = page.sections.slice(0, splitAt || page.sections.length);
  const secondHalf = page.sections.slice(splitAt || page.sections.length);
  const status = profile.availability
    ? `<p class="status"><span class="status-dot" aria-hidden="true"></span>${escapeHtml(profile.availability)}</p>`
    : "";
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    description: profile.headline,
    inLanguage: ui.htmlLang,
    address: { "@type": "PostalAddress", addressLocality: profile.place },
    sameAs: profile.links.filter((l) => isExternal(l.url)).map((l) => l.url),
  }).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="${escapeHtml(ui.htmlLang)}" data-tz="${escapeHtml(opts.timeZone)}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>${escapeHtml(page.documentTitle)}</title>
<meta name="description" content="${escapeHtml(page.description)}" />
<meta name="author" content="${escapeHtml(profile.name)}" />
<meta property="og:type" content="profile" />
<meta property="og:locale" content="${escapeHtml(ui.ogLocale)}" />
<link rel="alternate" hreflang="en" href="${escapeHtml(opts.urls.en)}" />
<link rel="alternate" hreflang="pt-PT" href="${escapeHtml(opts.urls.pt)}" />
<meta property="og:title" content="${escapeHtml(page.shareTitle)}" />
<meta property="og:description" content="${escapeHtml(page.description)}" />
<meta name="twitter:card" content="summary" />
<meta name="twitter:title" content="${escapeHtml(page.shareTitle)}" />
<meta name="twitter:description" content="${escapeHtml(page.description)}" />
<script type="application/ld+json">${jsonLd}</script>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ctext y='26' font-size='26'%3E%F0%9F%8C%BF%3C/text%3E%3C/svg%3E" />
<link rel="preload" href="${base}styles/fonts/pixelify-sans-latin.woff2" as="font" type="font/woff2" crossorigin />
<link rel="stylesheet" href="${asset('styles/fonts.css')}" />
<link rel="stylesheet" href="${asset('styles/tokens.css')}" />
<link rel="stylesheet" href="${asset('styles/base.css')}" />
<link rel="stylesheet" href="${asset('styles/layout.css')}" />
<link rel="stylesheet" href="${asset('styles/sections.css')}" />
<link rel="stylesheet" href="${asset('styles/garden.css')}" />
<link rel="stylesheet" href="${asset('styles/pro.css')}" />
</head>
<body>
<canvas id="weather" class="weather" aria-hidden="true"></canvas>
<canvas id="sparks" class="sparks" aria-hidden="true"></canvas>
<header class="top">
  <div class="bar">
    <nav class="menu" aria-label="${escapeHtml(ui.sectionsNav)}">${menu}</nav>
    <a class="lang" href="${escapeHtml(other)}" hreflang="${escapeHtml(ui.switchLang)}" lang="${escapeHtml(ui.switchLang)}" aria-label="${escapeHtml(ui.switchAria)}">${escapeHtml(ui.switchLabel)}</a>
    <button type="button" id="mode" class="mode" aria-pressed="false" aria-label="${escapeHtml(ui.modeSwitch)}" data-day="${escapeHtml(ui.day)}" data-night="${escapeHtml(ui.night)}"><span id="mode-icon" aria-hidden="true"></span><span id="mode-label">${escapeHtml(ui.day)}</span></button>
  </div>
</header>
<main>
  <section class="hero">
    ${status}
    <h1>${renderGreeting(profile.greeting)}</h1>
    <p class="headline">${escapeHtml(profile.headline)}</p>
    ${profile.intro.map((p) => `<p class="lead">${escapeHtml(p)}</p>`).join("")}
    <div class="actions">${button(profile.actions.primary, "primary")}${profile.actions.secondary.map((l) => button(l, "ghost")).join("")}</div>
    <ul class="stats" aria-label="${escapeHtml(ui.atAGlance)}">${stats}</ul>
    <ul class="facts">${facts}</ul>
  </section>
</main>
${landscape(ui)}
<main>
  ${firstHalf.map((sec) => renderSection(sec, ui)).join("\n")}
</main>
${landscapeMid(ui)}
<main>
  ${secondHalf.map((sec) => renderSection(sec, ui)).join("\n")}
</main>
${LANDSCAPE_FOOT}
<footer class="foot">
  <nav class="links" aria-label="${escapeHtml(ui.elsewhere)}">${links}</nav>
  <p class="note">${escapeHtml(profile.closingNote)}</p>
  ${energyNote(ui, opts.firstVisitBytes)}
  <p class="note shortcuts-hint">${escapeHtml(ui.shortcutsHint.replace("{first}", page.sections[0]?.letter ?? "a").replace("{last}", page.sections.at(-1)?.letter ?? "a"))}</p>
</footer>
<script type="module" src="${asset('main.js')}"></script>
</body>
</html>
`;
}
