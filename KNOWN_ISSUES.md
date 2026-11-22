# Known issues and scaling bottlenecks

Everything here is a known limit of the free, serverless design. Each item lists what happens, when it starts to hurt, and the planned fix.

## Online play

| # | Issue | Impact | Planned fix |
|---|-------|--------|-------------|
| 1 | **Free public PeerJS signalling server** (`0.peerjs.com`) has no uptime guarantee or rate-limit promise. | If many rooms start at once, joins can fail or the server can be down. Room creation is the only step that needs it. | Self-host `peerjs-server` on a free/cheap tier (Fly.io, Render, Railway) and pass `host/port/path` to `new Peer(...)`. |
| 2 | **No TURN relay.** Only STUN is used. | Players behind symmetric NATs (some mobile carriers, corporate or campus Wi-Fi) cannot connect. They get "Could not connect". | Add a TURN service (Cloudflare Calls, Metered, Twilio free tiers) via `config.iceServers`. |
| 3 | **Host-authoritative.** The host's browser runs the game. | If the host closes the tab, loses signal or their phone sleeps, the room freezes. Rejoin works for players; the host's reload resumes the room under the same code, but a long outage can lose the room code to the signalling server. | Move game authority to a small server (e.g. a WebSocket or Cloudflare Durable Object per room) so no player is special. |
| 4 | **Mobile browsers throttle background tabs.** | A host who switches apps pauses live-match playback and can drop connections. | Wake Lock API while hosting; ultimately fix #3. |
| 5 | **Full state is pushed on every change.** Finished matches are slimmed, but the push still grows with the series and goes to every player. A live Test sends about 450 over snapshots at once. | Fine for 6 players. On slow mobile data the first push of a Test match (~100 KB+) can lag. | Send diffs, compress (e.g. CompressionStream), and stream snapshots over time instead of up front. |
| 6 | **No accounts, no abuse protection.** Anyone with a room code can join while the lobby is open. | Griefing is possible (a stranger can join an open lobby). The host can kick. Names are sanitised, and every action is validated on the host. | Optional room password, and rate limiting once there is a server. |
| 7 | **5-character room codes**, collision-checked only against the live broker. | Negligible now (about 33M codes). | Fine until a server exists. |
| 8 | **Clients trust the host.** A modified host build could cheat or change results. | Irrelevant for friends. Matters for any ranked or public play. | Server authority (#3). |

## Game and data

| # | Issue | Impact | Planned fix |
|---|-------|--------|-------------|
| 9 | **Ratings, stats and captain traits are approximations.** Some stats for active players are rounded and marked `≈`. | Disputes about a player's rating. | Source verified stats (Cricsheet / ESPNcricinfo data), keep the 0-100 ratings in a separate data file so they can be tuned. |
| 10 | **Engine balance is tuned with simulation, not real play.** Test and T20 numbers were calibrated on CPU-only matches (see `tests/calib.js`). | Edge cases: T20 chasers win about 53%, Tests are drawn about 13% (real Tests are drawn more). | Playtest and adjust constants in the `FMT` table at the top of the format data. |
| 11 | **Impact player logic is rule-based.** It uses fixed thresholds. | It is used in about 60% of team-matches. It can look odd in rare states. | Tune thresholds from more simulations, add per-case tests. |
| 12 | **State is kept in `localStorage`** (about 5 MB per origin). | A full 60-match Test/T20 series with scorecards is a few hundred KB, which is fine. The page silently ignores a full storage. | Compress stored results, or drop old scorecards after a series. |
| 13 | **One page, ~1,200 lines of dense JavaScript in `index.html`.** | Hard to review and patch as it grows. | Split into modules (data, engine, net, views) with a small build step. |

## Platform

| # | Issue | Impact | Planned fix |
|---|-------|--------|-------------|
| 14 | **Third-party CDNs:** PeerJS from unpkg (with jsDelivr fallback) and Google Fonts. | Offline or blocked CDN means online rooms cannot start; local pass-and-play still works. | Vendor `peerjs.min.js` and the fonts into the repo. |
| 15 | **Tested with a simulated browser and a fake network only**, not on real devices. | Layout or WebRTC quirks on specific phones/browsers (especially iOS Safari) may exist. | Add Playwright browser tests and a manual device checklist. |
| 16 | **Accessibility and localisation not audited.** | Screen reader and keyboard support is basic. English only. | Audit and fix. |
| 17 | **The clipboard button needs HTTPS.** | On plain HTTP it falls back to a prompt dialog. | Always serve over HTTPS (GitHub Pages does). |

## Priority order if the game gets popular

1. Self-hosted PeerJS server (#1) and a TURN service (#2). Cheap and the biggest reliability win.
2. Wake Lock for hosts (#4), and state compression or diffs (#5).
3. Server-authoritative rooms (#3, #8) if public or ranked play is wanted.
4. Verified data (#9), balance tuning (#10, #11), and modular code with browser tests (#13, #15).
