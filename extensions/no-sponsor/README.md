# No Sponsor

Hides sponsored results on **Google**, **Startpage** and **Amazon**.

## How it works
CSS only: the browser applies the rules before painting the page and the extension doesn't run a single
line of JavaScript, so it uses no CPU or memory.

- **Google** (`google.es` and `google.com`): the whole "Sponsored results" block (text ads at the top
  and bottom and the Shopping product carousel).
- **Startpage**: the ads above and below the results (Startpage gets them from Google).
- **Amazon** (`.es`, `.com`, `.co.uk`, `.de`, `.fr`, `.it`): sponsored products in search results,
  brand videos and banners, and the ad carousels on product pages.

## Permissions
It can only act on those sites and it only adds styles: it doesn't read or send anything.

## Adding another site
1. Create `sites/<site>.css` with the selectors of what you want to hide (`display: none !important`).
2. Add a block to `content_scripts` in `manifest.json` with its `matches` and the CSS file.
3. Reload the extension in `vivaldi://extensions`.

## Limitations
If Google, Startpage or Amazon change their pages, some ads may come back until the selectors are updated.
