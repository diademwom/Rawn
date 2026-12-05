# Rawn

The official gemstone repository of the Diadem apps. Apps that use [@diademwom/repo-client](https://github.com/Shalar/repo-client), such as Calomir, can add it and install what it offers with one click. Every gemstone is checked against a signed list.

**Index address:** `https://diademwom.github.io/Rawn/index.json`
**Public key:** `ed25519:O3JxBO31D5sH0OhAZ0HIMmoBA1hJNdskyinAJGiNG8w=`

In Calomir: Settings → System → Repositories → Add repository, then enter both values.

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

## Licence

This repository has two licences:

- **Code** is under the [MIT License](LICENSE). That covers the widgets, scripts, workflows and tooling.
- **Artwork, themes and icons** are under [CC BY 4.0](LICENSE-ASSETS), unless a gemstone's own folder says otherwise. That covers `packages/themes/` and `packages/icons/`. Credit them as "Shalar / Rawn".

The calendar widget's source is MIT in diademwom/widgets.
