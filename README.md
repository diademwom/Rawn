# Rawn

The official gemstone repository of the Diadem apps. Apps that use [@diademwom/repo-client](https://github.com/Shalar/repo-client), such as Calomir, can add it and install what it offers with one click. Every gemstone is checked against a signed list.

**Index address:** `https://diademwom.github.io/Rawn/index.json`
**Public key:** `ed25519:O3JxBO31D5sH0OhAZ0HIMmoBA1hJNdskyinAJGiNG8w=`

In Calomir: Settings → System → Repositories → Add repository, then enter both values.

**Theme gallery:** [diademwom.github.io/Rawn/themes/](https://diademwom.github.io/Rawn/themes/) shows every theme in Calomir, in dark and light, on a desktop and a phone.

## What's in it

| Bucket | Gemstone | Notes |
|---|---|---|
| `widgets` | `calendar`: Calendar | Sonarr, Radarr, Lidarr, ICS and Home Assistant calendars. |
| `themes` | Several | Themes for Calomir. The list, with a description of each, is in [diademwom/themes](https://github.com/diademwom/themes). Calomir's own default theme is built into Calomir and isn't offered here. |

This repository holds only what is published. Widget source code lives in [diademwom/widgets](https://github.com/diademwom/widgets), which builds each widget and pushes every new version into `packages/widgets/` here. Themes live in [diademwom/themes](https://github.com/diademwom/themes), which checks each one with Calomir's own theme checks and pushes every new version into `packages/themes/`.

## Publishing

- Every push to `main`, and a weekly run, build `public/` with `diadem-repo build`, sign it with the `DIADEM_REPO_KEY` secret, and deploy it to GitHub Pages. The weekly run renews the signed list before it expires (30 days).
- Each gemstone lives in `packages/<bucket>/<id>/`. To publish an update, raise its version: a widget's comes from its `manifest.json`, anything else's from its `gemstone.json`.
- Don't edit `packages/widgets/` by hand: raise the widget's version in [diademwom/widgets](https://github.com/diademwom/widgets) and its CI publishes it here.
- Don't edit `packages/themes/` by hand either: raise the theme's version in [diademwom/themes](https://github.com/diademwom/themes) and its CI publishes it here.
- The format and every check clients make are in repo-client's [docs/FORMAT.md](https://github.com/Shalar/repo-client/blob/main/docs/FORMAT.md).
- `previews/themes/<id>/<version>/` holds each theme's screenshots for the gallery (WebP, listed in `shots.json`). They're taken in the real Calomir by diademwom/themes and pushed here with each new theme version; don't edit them by hand. They aren't gemstones: they're not in the signed index and don't count against a theme's size. `scripts/gallery.mjs` builds the gallery page from them and each theme's `gemstone.json`. `previews/themes/calomir/` holds Calomir's built-in theme, which isn't a gemstone here: the gallery shows it first, as built in.

## Licence

This repository has two licences:

- **Code** is under the [MIT License](LICENSE). That covers the widgets, scripts, workflows and tooling.
- **Artwork, themes and icons** are under [CC BY 4.0](LICENSE-ASSETS), unless a gemstone's own folder says otherwise. That covers `packages/themes/`, `packages/icons/` and the theme screenshots in `previews/`. Credit them as "Shalar / Rawn". The media in the screenshots is made up, posters included; the app logos in their menus belong to their owners.

The calendar widget's source is MIT in diademwom/widgets.
