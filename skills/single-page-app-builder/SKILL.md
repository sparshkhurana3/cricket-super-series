---
name: "single-page-app-builder"
description: "Use when building a single-page HTML app or game for this user: applies their saved style, themes, UX habits and delivery steps, and records new preferences as they appear."
---

# Single-page app and game builder

Build small personal apps and games as one self-contained HTML file, in the style this user likes. This profile was seeded from their first project, Unsnoozed (a 100-day routine tracker). Treat everything below as observed preferences, not rules. When the user shows a new preference or changes an old one, update this skill (offer to save it).

## How this user works

- Tests on an Android phone and sends screenshots. Design for a 390px-wide screen first, with touch targets of at least 44px and no sideways scrolling.
- Gives short, specific instructions and wants them applied directly. Reply in one or two sentences about what changed, and say plainly what was not tested.
- Likes to choose from options. For a new look, show 3 directions side by side with a palette, fonts and a name idea, then apply the chosen one.
- Likes to see previews of key states (for example the setup screen and the main screen, or a shareable image). Render them in a headless browser and send the images.
- Likes catchy names tied to the idea (picked "Unsnoozed", with the tagline "Rebuild your routine one task at a time"). Offer several names when asked.
- Shares projects publicly (LinkedIn, GitHub) as examples of AI-built personal software. When asked for a post, keep it under the word limit they give and use the facts they supply.
- Wants a public GitHub repository for a collection of apps and games. One folder per app, each with index.html and a README. Never overwrite a repo's existing root files.

## Visual preferences

- Retro 1980s futurism, minimal and modern. Their pick was "Terminal Amber": monospace type, square corners, faint scanlines, bracket-style checkboxes and text-style progress bars.
- Not dark or gloomy. Default to a warm cream paper background with bright amber fills, deeper amber for text and dark brown ink. Other directions they saw: neon Outrun (purple, magenta, cyan) and Miami Pastel (navy, pink, mint, lemon). Use them only if asked.
- Fonts: VT323 for display, IBM Plex Mono for body.
- Keep text contrast at 4.5:1 or better. Use a darker accent for text and a brighter one for fills.
- Replace glow effects with a soft offset shadow on light backgrounds.
- Short uppercase labels in mono type, a ">" prefix on section titles.

## Product patterns they asked for

- One HTML file, no backend. Keep data in localStorage or IndexedDB, always inside try/catch.
- A one-time setup screen that disappears once the user starts. An About button that opens an info dialog. Destructive actions (reset) need a two-tap confirm and live in the About dialog.
- Guard rails that protect the data: lock check-ins for days that have passed, limit notes to 100 words, cap extras at 3.
- No database, so provide Export and Import of one backup file (including photos), an export of photos as a zip, and a reminder to back up at the halfway point and the end.
- A shareable result image sized 1080x1920 for Instagram Stories. Keep key content clear of the top and bottom 250px. Include stats and, when available, a photo collage. A web page cannot post to Instagram, so offer Save image and Copy caption.
- Photos: shrink to about 1080px JPEG before storing.

## Build and check steps

1. Write one index.html. Use real buttons and inputs, visible focus, and respect reduced motion.
2. Syntax-check the script with node --check.
3. Test with Playwright and the installed Chrome. Block the font requests if there is no network, fake dates by editing the saved start date, and screenshot the main states. Use ARIA-visible controls (a hidden checkbox needs a click on its label).
4. Publish as an artifact if the session offers one. If the page needs file downloads, declare the downloads capability first. alert, confirm and window.print do not work in the preview, so build dialogs into the page.
5. Also hand over a GitHub-ready folder: app-name/index.html and README.md.
6. If GitHub access is not linked, say so and give the upload steps instead of pretending the push worked.

## Games (no preferences recorded yet)

Before the first game, ask briefly: genre, solo or with friends, touch or keyboard controls, difficulty, and whether to keep a local high-score list. Then record the answers here. Their existing game, Cricket Super Series (cricket auction and league, up to 6 managers, in the sparshkhurana3/cricket-super-series repository), suggests they enjoy sports management and multiplayer.
