# YouTube Custom

A cleaner YouTube with the languages you want. Everything can be turned off from the extension's button
(or from its options).

## What it changes
**Pages**
- Removes **Shorts** from the sidebar and from the Home page. They stay in search (Shorts filter included).
- Sidebar without **Explore**, **More from YouTube**, **Report history** or the footer with links and copyright.
- The **You** section starts collapsed; it opens with the **Mostrar** (Show) button next to its title and
  remembers how you left it.
- Home filters: only **All, Music, Mixes, Podcasts, Gaming, Live and Shorts** (the ones YouTube offers).
- Channels open straight on the **Videos** tab.
- Forced dark mode.
- Ambient mode (cinematic lighting), the **Create** button and voice search stay.

**Languages**
- **Titles** in their original language, without automatic translation: on the video page and in lists.
- **Audio**: the English track by default; if the video is originally in Spanish, Spanish.
  If the original is in another language, it's still there to choose.
- **Subtitles**: Spanish; off on videos in Spanish. If there are no Spanish subtitles,
  it uses the automatic translation into Spanish.
- The **Audio track** and **Subtitles** menus only show English, Spanish and the original track.

## How it works (and why it's light)
- Everything that can be done with CSS (Shorts, sidebar, You section) is applied before the page is painted.
- `content.js` (isolated world) only acts when you navigate inside YouTube and batches page changes
  before checking them.
- Original titles are requested from `youtube.com/oembed` only for the videos that reach the screen,
  at most 4 at a time, and kept for the session so requests aren't repeated.
- `main.js` (page world) uses the player API for audio and subtitles, once per video: if you change them
  by hand afterwards, it doesn't touch them again.

## Permissions
- `storage` (the options) and access to `www.youtube.com`. It doesn't talk to any other site.

## Limitations
- It depends on how YouTube is built inside: if YouTube changes its page, some part may stop working
  until it's adjusted.
- Thumbnails translated by the video's author aren't changed.
- If a video only has one audio track and no automatic subtitles, its language can't be known
  and the subtitles are left as they are.
