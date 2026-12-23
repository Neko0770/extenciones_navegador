# Browser extensions

My own, very lightweight extensions for **Chromium** browsers (Vivaldi, Chrome, Edge, Brave, Opera).
No libraries or frameworks, only the permissions they need, and no data sent to any server.

| Extension | What it does | Permissions |
| --- | --- | --- |
| [No Sponsor](extensions/no-sponsor/) | Hides sponsored results on Google, Startpage and Amazon | Only those sites, CSS only |
| [Volume Boost](extensions/volume-boost/) | Boosts the tab's volume up to x5 without distortion | No site until you click its button |
| [YouTube Custom](extensions/youtube-custom/) | A cleaner YouTube: no Shorts on Home, original titles, your preferred languages | youtube.com |
| [Obsidian Quick Notes](extensions/obsidian-quick-notes/) | Quick notes and tasks in your Obsidian vault, only in the folders you allow | Obsidian on your own computer |

The extensions' interface is in English and Spanish: they follow the browser's language (English for any other language).

## Install
1. Download or clone the repo.
2. Open `vivaldi://extensions` (or `chrome://extensions`, `edge://extensions`…).
3. Turn on **Developer mode**. Leave it on: Chromium disables unpacked extensions when it is off.
4. Click **Load unpacked** and pick the extension's folder inside `extensions/` (for example `extensions/youtube-custom`).

The browser will warn that the extension doesn't come from the store: that's normal for extensions loaded this way.
To update, pull the changes and click the extension's reload button.

## Development
You need Node 22 or newer (there are no dependencies to install).

```bash
npm test        # logic tests (node --test)
npm run check   # manifests, referenced files, syntax and no sensitive data
```

```
extensions/<extension>/   one folder per extension: manifest.json, README.md, icons/ and its code
tests/                    tests for the logic of each extension
scripts/check.mjs         repo checks used by `npm run check`
docs/PLAN.md              work plan
```

The logic that can be tested is kept apart from the DOM (`logic.js`, `routing.js`, `policy.js`, `tasks.js`).

## License
[MIT](LICENSE) © 2026 Angel (Neko0770)
