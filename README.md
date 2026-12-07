# One File Apps

Small, personal apps and games, each a single self-contained HTML file, built with AI. No app store, no sign-up, no server. They run in any browser and keep data on your device.

| App | What it is | Open it |
|---|---|---|
| **ODI Super Series** | Auction 90 cricket greats and play a full league and Final with up to 6 managers (ODI, Test, T20) | [`/odi-super-series/`](odi-super-series/) |
| **Unsnoozed** | A 100-day routine rebuild: daily tasks, notes, time, photos and an Instagram story | [`/unsnoozed/`](unsnoozed/) |

<p>
<a href="odi-super-series/"><img src="odi-super-series/previews/banner.png" width="49%" alt="ODI Super Series preview"></a>
<a href="unsnoozed/"><img src="unsnoozed/previews/banner.png" width="49%" alt="Unsnoozed preview"></a>
</p>

Live: [ODI Super Series](https://sparshkhurana3.github.io/one-file-apps/odi-super-series/) · [Unsnoozed](https://sparshkhurana3.github.io/one-file-apps/unsnoozed/)

Each app can be **installed** (it gets its own icon and works offline) or **downloaded** as one `.html` file. The landing page has both options.

## The skill behind them

[`skills/single-page-app-builder`](skills/single-page-app-builder/SKILL.md) is a Claude skill for making apps like these, fitted to you.

- **First use:** it interviews you in a few short rounds about your devices, the look you like, how you like to work, your personality and what you want from games. It saves the answers as your profile.
- **After that:** every app it builds follows your profile, so you don't start from a blank page.
- **Files:** [`profile-template.md`](skills/single-page-app-builder/profile-template.md) is the blank profile, and [`examples/example-profile.md`](skills/single-page-app-builder/examples/example-profile.md) is the filled profile behind both apps above.

To use it, download the `single-page-app-builder` folder and add it to Claude as a skill. Then ask for an app.

## Make your own

Describe the app you want, react to the previews, and ask for one `index.html` per folder with a short README. Add it here as a new folder.

## Layout

```
odi-super-series/   the cricket game (index.html, PWA files, tests, previews)
unsnoozed/          the 100-day routine tracker (index.html, install files, previews)
skills/             the single-page-app-builder skill
index.html          landing page: open, install or download each app
```

Each app folder has its own README.
