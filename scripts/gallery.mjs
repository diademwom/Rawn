#!/usr/bin/env node
// Purpose: Builds the theme gallery for Rawn's site: public/themes/index.html, with each theme's screenshots copied
//          from previews/themes/<id>/<version>/ to public/previews/themes/<id>/<version>/.
// Usage: node scripts/gallery.mjs            (after `diadem-repo build`, before the Pages upload)
// Notes: Calomir's built-in theme isn't a gemstone, but diademwom/themes photographs it too (its shots.json says
//        builtin): it's shown first, as built in. Whether a theme has dark and light modes comes from its theme.json. Screenshots are taken in diademwom/themes (scripts/screenshots.mjs) and pushed here; each version folder
//        has shots.json listing them. A theme uses the screenshots of its published version, else its newest ones,
//        else shows none. Titles and descriptions come from packages/themes/<id>/gemstone.json. The page is static:
//        the data is written into it, and a small script switches modes and runs the full-size viewer. No network
//        requests besides the images. Plain Node, no dependencies.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const out = join(root, "public");
const INDEX = "https://diademwom.github.io/Rawn/index.json";
const KEY = /ed25519:[A-Za-z0-9+/=]+/.exec(readFileSync(join(root, "README.md"), "utf8"))?.[0] ?? "";

function compareVersions(a, b) {
  const parse = (version) => version.split(/[.-]/).map((part) => (/^\d+$/.test(part) ? Number(part) : part));
  const [x, y] = [parse(a), parse(b)];
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) {
    if (x[i] === undefined) return 1; // 1.0.0 > 1.0.0-beta
    if (y[i] === undefined) return -1;
    if (x[i] !== y[i]) return typeof x[i] === typeof y[i] ? (x[i] < y[i] ? -1 : 1) : typeof x[i] === "number" ? -1 : 1;
  }
  return 0;
}

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const escape = (text) => String(text).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

const themes = [];
const packages = join(root, "packages", "themes");
for (const id of existsSync(packages) ? readdirSync(packages).sort() : []) {
  const gemstonePath = join(packages, id, "gemstone.json");
  if (!existsSync(gemstonePath)) continue;
  const gemstone = readJson(gemstonePath);
  const previews = join(root, "previews", "themes", id);
  const versions = existsSync(previews) ? readdirSync(previews).filter((version) => existsSync(join(previews, version, "shots.json"))).sort(compareVersions) : [];
  const version = versions.includes(gemstone.version) ? gemstone.version : versions.at(-1);
  let shots = [];
  if (version !== undefined) {
    const target = join(out, "previews", "themes", id, version);
    mkdirSync(target, { recursive: true });
    cpSync(join(previews, version), target, { recursive: true });
    shots = readJson(join(previews, version, "shots.json")).shots.map((shot) => ({ ...shot, src: `../previews/themes/${id}/${version}/${shot.file}` }));
  }
  const modes = [...new Set(shots.map((shot) => shot.mode))];
  // Whether it has dark and light modes, from the theme itself (screenshots may be missing).
  const contexts = Object.keys(readJson(join(packages, id, "theme.json")).modifiers?.mode?.contexts ?? {});
  const twoModes = contexts.includes("dark") && contexts.includes("light");
  themes.push({ id, title: gemstone.title, description: gemstone.description ?? "", version: gemstone.version, shotsVersion: version ?? null, requires: gemstone.requires?.calomir ?? null, modes, twoModes, shots });
}

// Calomir's built-in theme: not a gemstone here, but photographed too (shots.json says builtin, with its own title
// and description). It comes first.
const previewsRoot = join(root, "previews", "themes");
for (const id of existsSync(previewsRoot) ? readdirSync(previewsRoot).sort() : []) {
  if (themes.some((theme) => theme.id === id)) continue;
  const versions = readdirSync(join(previewsRoot, id)).filter((version) => existsSync(join(previewsRoot, id, version, "shots.json"))).sort(compareVersions);
  const version = versions.at(-1);
  const manifest = version === undefined ? undefined : readJson(join(previewsRoot, id, version, "shots.json"));
  if (manifest?.builtin !== true) continue;
  const target = join(out, "previews", "themes", id, version);
  mkdirSync(target, { recursive: true });
  cpSync(join(previewsRoot, id, version), target, { recursive: true });
  const shots = manifest.shots.map((shot) => ({ ...shot, src: `../previews/themes/${id}/${version}/${shot.file}` }));
  const modes = [...new Set(shots.map((shot) => shot.mode))];
  themes.unshift({ id, title: manifest.title, description: manifest.description ?? "", version, shotsVersion: version, requires: null, modes, twoModes: modes.length > 1, shots, builtin: true });
}

function card(theme) {
  const find = (page, device, mode) => theme.shots.find((shot) => shot.page === page && shot.device === device && shot.mode === mode);
  const mode = theme.modes.includes("dark") ? "dark" : theme.modes[0];
  const desktop = find("home", "desktop", mode);
  const phone = find("home", "phone", mode);
  const toggles = theme.modes.length > 1
    ? `<div class="modes" role="group" aria-label="Mode">${theme.modes.map((each) => `<button type="button" data-mode="${each}" aria-pressed="${String(each === mode)}">${each === "dark" ? "Dark" : "Light"}</button>`).join("")}</div>`
    : `<span class="chip">${theme.twoModes ? "Dark and light" : "One look"}</span>`;
  const picture = desktop === undefined
    ? `<div class="shots empty"><p>No screenshots yet.</p></div>`
    : `<button type="button" class="shots" data-open aria-label="View ${escape(theme.title)} full size">
        <img class="desktop" src="${desktop.src}" width="${desktop.width}" height="${desktop.height}" alt="${escape(theme.title)} on a desktop: Home with widgets" loading="lazy">
        ${phone === undefined ? "" : `<img class="phone" src="${phone.src}" width="${phone.width}" height="${phone.height}" alt="${escape(theme.title)} on a phone" loading="lazy">`}
      </button>`;
  const stale = theme.shotsVersion !== null && theme.shotsVersion !== theme.version ? ` <span class="chip">Screenshots of ${escape(theme.shotsVersion)}</span>` : "";
  return `<article class="theme" id="${escape(theme.id)}" data-theme="${escape(theme.id)}" data-mode="${escape(mode ?? "")}">
    ${picture}
    <div class="about">
      <div class="heading"><h2>${escape(theme.title)}</h2>${toggles}</div>
      <p>${escape(theme.description)}</p>
      <p class="meta">${theme.builtin === true ? `<span class="chip">Built into Calomir · no install needed</span>` : `<span class="chip">${escape(theme.id)} ${escape(theme.version)}</span>`}${theme.requires === null ? "" : ` <span class="chip">Calomir ${escape(theme.requires)} or later</span>`}${stale}</p>
    </div>
  </article>`;
}

const data = Object.fromEntries(themes.map((theme) => [theme.id, { title: theme.title, modes: theme.modes, shots: theme.shots }]));

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rawn themes</title>
<meta name="description" content="Themes for Calomir from the Rawn repository, in dark and light, on desktops and phones.">
<style>
:root { --bg: #f4f2ee; --surface: #ffffff; --text: #1f1d1a; --muted: #5e5a54; --border: #dcd7cf; --accent: #8a5a00; --chip: #ece7de; color-scheme: light; }
@media (prefers-color-scheme: dark) { :root { --bg: #15151a; --surface: #1f1f26; --text: #ecebf2; --muted: #a9a7b5; --border: #33333d; --accent: #f0b54a; --chip: #2a2a33; color-scheme: dark; } }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--text); font: 16px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
main { max-width: 1240px; margin: 0 auto; padding: 32px 16px 64px; }
h1 { margin: 0 0 4px; font-size: 2rem; }
.lead { margin: 0 0 24px; color: var(--muted); max-width: 46rem; }
a { color: var(--accent); }
.install { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 16px 20px; margin-bottom: 24px; display: grid; gap: 8px; }
.install h2 { margin: 0; font-size: 1.05rem; }
.install p { margin: 0; color: var(--muted); }
.copy { display: grid; grid-template-columns: 7rem minmax(0, 1fr) auto; gap: 8px; align-items: center; }
.copy code { overflow-wrap: anywhere; background: var(--chip); padding: 4px 8px; border-radius: 6px; font-size: 0.9rem; }
.toolbar { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; margin-bottom: 16px; }
button { font: inherit; color: inherit; cursor: pointer; }
.modes { display: inline-flex; border: 1px solid var(--border); border-radius: 999px; padding: 2px; gap: 2px; }
.modes button { border: none; background: transparent; padding: 4px 12px; border-radius: 999px; min-height: 32px; }
.modes button[aria-pressed="true"] { background: var(--accent); color: var(--bg); }
.copy button, .viewer .close, .viewer .step { border: 1px solid var(--border); background: var(--surface); border-radius: 8px; padding: 4px 12px; min-height: 32px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 34rem), 1fr)); gap: 24px; }
.theme { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; }
.shots { position: relative; display: block; width: 100%; padding: 0 0 6% 0; border: none; background: var(--chip); aspect-ratio: 16 / 10.6; }
.shots.empty { display: grid; place-items: center; color: var(--muted); padding: 0; }
.shots img { display: block; border-radius: 8px; box-shadow: 0 6px 24px rgb(0 0 0 / 0.28); }
.shots .desktop { position: absolute; left: 4%; top: 5%; width: 80%; height: auto; }
.shots .phone { position: absolute; right: 4%; bottom: 5%; width: 22%; height: auto; border-radius: 12px; }
.shots:focus-visible { outline: 3px solid var(--accent); outline-offset: -3px; }
.about { padding: 14px 18px 18px; min-width: 0; }
.heading { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; justify-content: space-between; }
.about h2 { margin: 0; font-size: 1.25rem; }
.about p { margin: 8px 0 0; color: var(--muted); }
.meta { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { display: inline-block; background: var(--chip); border-radius: 999px; padding: 2px 10px; font-size: 0.85rem; color: var(--muted); }
.viewer { width: min(96vw, 1500px); max-height: 94vh; padding: 0; border: 1px solid var(--border); border-radius: 14px; background: var(--surface); color: var(--text); }
.viewer::backdrop { background: rgb(0 0 0 / 0.7); }
.viewer .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 10px 14px; border-bottom: 1px solid var(--border); }
.viewer .bar h2 { margin: 0 auto 0 0; font-size: 1rem; }
.viewer .stage { display: grid; place-items: center; padding: 12px; background: var(--chip); }
.viewer .stage img { max-width: 100%; max-height: calc(94vh - 140px); width: auto; height: auto; border-radius: 8px; }
.viewer .caption { margin: 0; padding: 8px 14px 12px; color: var(--muted); font-size: 0.9rem; }
footer { margin-top: 40px; color: var(--muted); font-size: 0.9rem; }
@media (max-width: 560px) { .copy { grid-template-columns: minmax(0, 1fr) auto; } .copy span { grid-column: 1 / -1; } }
</style>
</head>
<body>
<main>
  <h1>Rawn themes</h1>
  <p class="lead">Themes for <a href="https://github.com/Shalar/Calomir">Calomir</a>, shown in Calomir itself: Home and a Settings dialog, on a desktop and a phone. Choose a picture to see every screenshot full size.</p>
  <section class="install" aria-labelledby="install">
    <h2 id="install">Install them</h2>
    <p>In Calomir, open Settings → System → Repositories → Add repository, enter these two values, then pick a theme under Settings → Appearance → Themes.</p>
    <div class="copy"><span>Index address</span><code>${escape(INDEX)}</code><button type="button" data-copy="${escape(INDEX)}">Copy</button></div>
    <div class="copy"><span>Public key</span><code>${escape(KEY)}</code><button type="button" data-copy="${escape(KEY)}">Copy</button></div>
  </section>
  <div class="toolbar">
    <p class="chip">${themes.length} themes</p>
    <div class="modes" role="group" aria-label="Show every theme in">
      <button type="button" data-all="dark" aria-pressed="false">Dark</button><button type="button" data-all="light" aria-pressed="false">Light</button>
    </div>
  </div>
  <div class="grid">
${themes.map(card).join("\n")}
  </div>
  <footer>The themes and these screenshots are under <a href="https://github.com/diademwom/Rawn/blob/main/LICENSE-ASSETS">CC BY 4.0</a>: credit "Shalar / Rawn". Their source is in <a href="https://github.com/diademwom/themes">diademwom/themes</a>. The media in the screenshots is made up; the app logos in their menus belong to their owners.</footer>
</main>
<dialog class="viewer" aria-labelledby="viewer-title">
  <div class="bar">
    <h2 id="viewer-title"></h2>
    <button type="button" class="step" data-step="-1" aria-label="Previous screenshot">‹</button>
    <button type="button" class="step" data-step="1" aria-label="Next screenshot">›</button>
    <button type="button" class="close" data-close>Close</button>
  </div>
  <div class="stage"><img alt=""></div>
  <p class="caption" aria-live="polite"></p>
</dialog>
<script>
const THEMES = ${JSON.stringify(data).replace(/</g, "\\u003c")};
const PAGES = { home: "Home", settings: "Settings with a dialog open" };
const DEVICES = { desktop: "desktop", phone: "phone" };
const ORDER = [["home", "desktop"], ["home", "phone"], ["settings", "desktop"], ["settings", "phone"]];
function shotsOf(id, mode) {
  const shots = THEMES[id].shots.filter((shot) => shot.mode === mode);
  return ORDER.map(([page, device]) => shots.find((shot) => shot.page === page && shot.device === device)).filter(Boolean);
}
function setMode(card, mode) {
  const theme = THEMES[card.dataset.theme];
  if (!theme.modes.includes(mode)) return;
  card.dataset.mode = mode;
  for (const button of card.querySelectorAll("[data-mode]")) button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  const [desktop, phone] = shotsOf(card.dataset.theme, mode);
  const images = card.querySelectorAll(".shots img");
  if (desktop && images[0]) images[0].src = desktop.src;
  if (phone && images[1]) images[1].src = phone.src;
}
const preferred = matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
const setAll = (mode) => {
  for (const card of document.querySelectorAll(".theme")) setMode(card, mode);
  for (const button of document.querySelectorAll("[data-all]")) button.setAttribute("aria-pressed", String(button.dataset.all === mode));
};
setAll(preferred);
const viewer = document.querySelector(".viewer");
let showing = { id: "", list: [], at: 0 };
function draw() {
  const shot = showing.list[showing.at];
  if (!shot) return;
  const image = viewer.querySelector(".stage img");
  image.src = shot.src;
  image.alt = THEMES[showing.id].title + ": " + PAGES[shot.page] + " on a " + DEVICES[shot.device];
  viewer.querySelector(".caption").textContent = PAGES[shot.page] + " · " + shot.device + (shot.mode === "default" ? "" : " · " + shot.mode) + " (" + (showing.at + 1) + " of " + showing.list.length + ")";
}
document.addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target) return;
  const card = target.closest(".theme");
  if (target.dataset.mode && card) setMode(card, target.dataset.mode);
  else if (target.dataset.all) setAll(target.dataset.all);
  else if (target.hasAttribute("data-open") && card) {
    showing = { id: card.dataset.theme, list: shotsOf(card.dataset.theme, card.dataset.mode), at: 0 };
    viewer.querySelector("#viewer-title").textContent = THEMES[showing.id].title;
    draw();
    viewer.showModal();
  } else if (target.dataset.step) {
    showing.at = (showing.at + Number(target.dataset.step) + showing.list.length) % showing.list.length;
    draw();
  } else if (target.hasAttribute("data-close")) viewer.close();
  else if (target.dataset.copy) {
    navigator.clipboard?.writeText(target.dataset.copy).then(() => { target.textContent = "Copied"; setTimeout(() => { target.textContent = "Copy"; }, 1500); }, () => {});
  }
});
viewer.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    showing.at = (showing.at + (event.key === "ArrowRight" ? 1 : -1) + showing.list.length) % showing.list.length;
    draw();
  }
});
viewer.addEventListener("click", (event) => { if (event.target === viewer) viewer.close(); });
</script>
</body>
</html>
`;

mkdirSync(join(out, "themes"), { recursive: true });
writeFileSync(join(out, "themes", "index.html"), page);
console.log(`Gallery: ${themes.length} themes, ${themes.filter((theme) => theme.shots.length > 0).length} with screenshots → public/themes/index.html`);
