#!/usr/bin/env node
// Purpose: Refreshes Rawn's copies of Calomir's calendar widget and default theme from a Calomir checkout.
// Usage: (in Calomir) npm run build:widgets   then   (here) node scripts/sync-calomir.mjs ../Calomir
// Notes: Copies the built widget (dist/widgets/calendar: manifest.json and ui/), the default theme and its logos
//        (the colour logo in dark mode, the light logo in light mode). The widget's version comes from its
//        manifest; raise the theme's version in packages/themes/calomir/gemstone.json when it changes.
import { cpSync, existsSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

const calomir = resolve(process.argv[2] ?? "../Calomir");
const root = resolve(import.meta.dirname, "..");
const widget = join(calomir, "dist", "widgets", "calendar");
if (!existsSync(join(widget, "manifest.json"))) {
  console.error(`No built calendar widget in ${widget}. Run "npm run build:widgets" in Calomir first.`);
  process.exit(1);
}
const target = join(root, "packages", "widgets", "calendar");
rmSync(target, { recursive: true, force: true });
cpSync(widget, target, { recursive: true });
const theme = join(root, "packages", "themes", "calomir");
cpSync(join(calomir, "src", "themes", "builtin", "calomir.theme.json"), join(theme, "theme.json"));
cpSync(join(calomir, "frontend", "public", "brand", "calomir-logo-color.svg"), join(theme, "icon-dark.svg"));
cpSync(join(calomir, "frontend", "public", "brand", "calomir-logo-light.svg"), join(theme, "icon-light.svg"));
console.log("Copied the calendar widget and the Calomir theme. Check git diff, and raise the theme's version if it changed.");
