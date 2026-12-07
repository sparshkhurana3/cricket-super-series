# One File Apps

Small, personal apps and games, each a single self-contained HTML file, built with AI. No app store, no sign-up, no server. They run in any browser and keep data on your device.

| App | What it is | Open it |
|---|---|---|
| **ODI Super Series** | Auction 90 cricket greats and play a full league and Final with up to 6 managers (ODI, Test, T20) | the root of this site |
| **Unsnoozed** | A 100-day routine rebuild: daily tasks, notes, time, photos and an Instagram story | [`/unsnoozed/`](unsnoozed/) |

## The skill behind them

[`skills/single-page-app-builder`](skills/single-page-app-builder/SKILL.md) is a Claude skill that records style preferences, design themes, UX patterns and build steps, so each new app starts from your taste instead of a blank page. Both apps above were built this way. Copy it, edit the preferences to match you, and add it as a skill.

## Make your own

Describe the app you want, react to the previews, and ask for one `index.html` per folder with a short README. Add it here as a new folder.

---

## ODI Super Series (the app at the root)

A browser game for up to 6 managers. Auction ninety cricket greats, build your side and play a full league and Final.

- **Formats:** ODI (50 overs), Test (5 days, declarations, follow-on, draws) and T20 (12-player squads with an impact player).
- **Players:** up to 6 real managers online through a room code, plus optional CPU teams to fill the remaining spots (or none).
- **Devices:** works on phones, tablets and computers. It is one static page with no server of its own.
- **Modes:** host an online room, join with a code, or share one screen on a single device.

## Play

Open the hosted page, then choose one of:

1. **Create room**: you get a 5-character code. Friends open the page, choose **Join a room** and type it (or open your invite link).
2. **Play on this device**: pass the screen around.

On a phone or in Chrome/Edge you can install it ("Add to Home Screen" / "Install") so it launches like an app.

## Run it yourself

It is a static site. Serve the folder with any static host (GitHub Pages, Netlify, Cloudflare Pages) or locally:

```
python3 -m http.server 8080   # then open http://localhost:8080
```

## How online play works

The host's browser runs the whole game. Other players send requests (bid, toss call, captain pick) and receive the game state back, over WebRTC through [PeerJS](https://peerjs.com) using its free public signalling server. The host must keep the page open.

## Tests

Node 12 or newer, no dependencies. The tests run the page's script against a stub DOM and an in-memory fake PeerJS:

```
node tests/test_online.js index.html     # host + 2 clients, whole ODI series, reconnects
node tests/test_local.js index.html      # local games with 1-6 managers, CPU fill options
node tests/test_formats.js index.html    # Test and T20 flows, impact player, online format switch
node tests/poolcheck.js index.html       # player pool sanity checks
node tests/calib.js index.html test 300  # simulate N matches (odi | test | t20) and print scoring stats
```

## Known drawbacks

See [KNOWN_ISSUES.md](KNOWN_ISSUES.md) for the current limits and the planned fixes if the game gets popular.

## Notes

Player ratings, stats and captain traits are approximations made for gameplay, not official records.
