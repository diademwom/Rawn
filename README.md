# Rawn

The official gemstone repository of the Diadem apps. Apps that use [@diademwom/repo-client](https://github.com/Shalar/repo-client), such as Calomir, can add it and install what it offers with one click. Every gemstone is checked against a signed list.

**Index address:** `https://diademwom.github.io/Rawn/index.json`
**Public key:** `ed25519:…` (published here once the signing key is set up)

In Calomir: Settings → System → Repositories → Add repository, then enter both values.

## What's in it

| Bucket | Gemstone | Notes |
|---|---|---|
| `widgets` | `calendar`: Calendar | Calomir's calendar widget (Sonarr, Radarr, Lidarr, ICS and Home Assistant calendars). |
| `themes` | `calomir`: Calomir | Calomir's default theme with dark and light modes, and the Calomir logo as its icon. |

Calomir ships both of these built in, so a Calomir instance shows them as **Built in** and keeps its own copy. They're here for other apps and as reference packages.

## Publishing

- Every push to `main`, and a weekly run, build `public/` with `diadem-repo build`, sign it with the `DIADEM_REPO_KEY` secret, and deploy it to GitHub Pages. The weekly run renews the signed list before it expires (30 days).
- Each gemstone lives in `packages/<bucket>/<id>/`. To publish an update, raise its version: a widget's comes from its `manifest.json`, anything else's from its `gemstone.json`.
- To refresh the Calomir copies, run `npm run build:widgets` in Calomir, then `node scripts/sync-calomir.mjs ../Calomir` here.
- The format and every check clients make are in repo-client's [docs/FORMAT.md](https://github.com/Shalar/repo-client/blob/main/docs/FORMAT.md).

## Licence

The calendar widget and the Calomir theme and logo come from [Calomir](https://github.com/Shalar/Calomir), and are under the GNU Affero General Public License 3.0 or later.
