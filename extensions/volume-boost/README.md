# Volume Boost

Boosts the tab's volume **up to x5** with one click. Another click puts it back as it was.

## How it works
- When you click the button, the extension injects a small script into the tab and routes the audio of its
  `<video>` and `<audio>` elements through Web Audio: x5 gain plus a limiter so peaks don't distort.
- When you turn it off, the gain goes back to x1 and the sound is no longer processed.
- The button's badge shows **x5** while it's on. Reloading the page puts everything back to normal.
- You can give it a keyboard shortcut in `vivaldi://extensions/shortcuts`.

## Permissions
- `activeTab` + `scripting`: the extension **can't read any website** until you click its button,
  and then only in that tab.

## Limitations
- It only boosts the video or audio of the main page, not the one in iframes (for example, a YouTube video embedded in another site).
- Videos served from another domain without CORS permission are left alone: Web Audio would mute them.
- If the page hasn't received any click yet, the browser won't let the audio start: the badge shows "…"
  and it turns on at the first click on the page.
- It doesn't work on the browser's internal pages or in the extension store (badge "!").
