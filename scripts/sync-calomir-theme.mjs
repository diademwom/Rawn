#!/usr/bin/env node
// Purpose: Refreshes Rawn's copy of Calomir's default theme from a Calomir checkout.
// Usage: node scripts/sync-calomir-theme.mjs ../Calomir
// Notes: Copies the theme and its logos (the colour logo in dark mode, the light logo in light mode). Raise the
//        theme's version in packages/themes/calomir/gemstone.json when it changes. Widgets aren't synced here:
//        diademwom/widgets builds them and publishes each new version into packages/widgets/.
import { cpSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const calomir = resolve(process.argv[2] ?? "../Calomir");
const source = join(calomir, "src", "themes", "builtin", "calomir.theme.json");
if (!existsSync(source)) {
  console.error(`No Calomir theme at ${source}. Pass the path to a Calomir checkout.`);
  process.exit(1);
}
const theme = join(resolve(import.meta.dirname, ".."), "packages", "themes", "calomir");
cpSync(source, join(theme, "theme.json"));
cpSync(join(calomir, "frontend", "public", "brand", "calomir-logo-color.svg"), join(theme, "icon-dark.svg"));
cpSync(join(calomir, "frontend", "public", "brand", "calomir-logo-light.svg"), join(theme, "icon-light.svg"));
console.log("Copied the Calomir theme. Check git diff, and raise the theme's version if it changed.");
