# Rawn

The official gemstone repository of the Diadem apps. Apps that use [@diademwom/repo-client](https://github.com/Shalar/repo-client), such as Calomir, can add it and install what it offers with one click. Every gemstone is checked against a signed list.

**Index address:** `https://diademwom.github.io/Rawn/index.json`
**Public key:** `ed25519:O3JxBO31D5sH0OhAZ0HIMmoBA1hJNdskyinAJGiNG8w=`

In Calomir: Settings → System → Repositories → Add repository, then enter both values.

## What's in it

| Bucket | Gemstone | Notes |
|---|---|---|
| `widgets` | `calendar`: Calendar | Sonarr, Radarr, Lidarr, ICS and Home Assistant calendars. |
| `themes` | `calomir`: Calomir | Calomir's default theme with dark and light modes, and the Calomir logo as its icon. |

This repository holds only what is published. Widget source code lives in [diademwom/widgets](https://github.com/diademwom/widgets), which builds each widget and pushes every new version into `packages/widgets/` here. Calomir ships the `calomir` theme built in; the copy here is for other apps and as a reference package.

## Publishing

- Every push to `main`, and a weekly run, build `public/` with `diadem-repo build`, sign it with the `DIADEM_REPO_KEY` secret, and deploy it to GitHub Pages. The weekly run renews the signed list before it expires (30 days).
- Each gemstone lives in `packages/<bucket>/<id>/`. To publish an update, raise its version: a widget's comes from its `manifest.json`, anything else's from its `gemstone.json`.
- Don't edit `packages/widgets/` by hand: raise the widget's version in [diademwom/widgets](https://github.com/diademwom/widgets) and its CI publishes it here.
- To refresh the Calomir theme, run `node scripts/sync-calomir-theme.mjs ../Calomir` here.
- The format and every check clients make are in repo-client's [docs/FORMAT.md](https://github.com/Shalar/repo-client/blob/main/docs/FORMAT.md).

## Licence

This repository has two licences:

- **Code** is under the [MIT License](LICENSE). That covers the widgets, scripts, workflows and tooling.
- **Artwork, themes and icons** are under [CC BY 4.0](LICENSE-ASSETS), unless a gemstone's own folder says otherwise. That covers `packages/themes/` (including the Calomir logo) and `packages/icons/`. Credit them as "Shalar / Rawn".

The Calomir theme and the Calomir logo come from [Calomir](https://github.com/Shalar/Calomir), which is AGPL-3.0-or-later. Their author relicenses these copies under the terms above. The calendar widget's source is MIT in diademwom/widgets.
