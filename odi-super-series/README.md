# ODI Super Series

A browser game for up to 6 managers. Auction ninety cricket greats, build your side and play a full league and Final.

![ODI Super Series](previews/banner.png)

<p>
<img src="previews/home.png" width="260" alt="Home screen: host, join or play on one device">
<img src="previews/auction.png" width="260" alt="Auction: a player card with ratings and the bid">
</p>

- **Formats:** ODI (50 overs), Test (5 days, declarations, follow-on, draws) and T20 (12-player squads with an impact player).
- **Players:** up to 6 real managers online through a room code, plus optional CPU teams to fill the remaining spots (or none).
- **Devices:** works on phones, tablets and computers. It is one static page with no server of its own.
- **Modes:** host an online room, join with a code, or share one screen on a single device.

## Play

Open https://sparshkhurana3.github.io/one-file-apps/odi-super-series/, then choose one of:

1. **Create room**: you get a 5-character code. Friends open the page, choose **Join a room** and type it (or open your invite link).
2. **Play on this device**: pass the screen around.

**Install:** tap **Install** in the top bar (Chrome, Edge, Android), or on iPhone open it in Safari, tap Share, then **Add to Home Screen**. It launches like an app and local games work offline.

**Download:** save [`index.html`](index.html) and open it in any browser. Local games work without internet; online rooms need a connection.

## Run it yourself

It is a static site. On GitHub Pages it lives at `/odi-super-series/`. Serve this folder with any static host (GitHub Pages, Netlify, Cloudflare Pages) or locally:

```
python3 -m http.server 8080   # then open http://localhost:8080
```

## How online play works

The host's browser runs the whole game. Other players send requests (bid, toss call, captain pick) and receive the game state back, over WebRTC through [PeerJS](https://peerjs.com) using its free public signalling server. The host must keep the page open.

## Tests

Node 12 or newer, no dependencies. Run them from this folder. The tests run the page's script against a stub DOM and an in-memory fake PeerJS:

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
