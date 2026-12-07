---
name: single-page-app-builder
description: Use when building a single-page HTML app or game for someone. On first use it interviews them about their style, devices, workflow and personality, saves a profile, then builds every app to that profile.
---

# Single-page app and game builder

Build small personal apps and games as one self-contained HTML file, shaped to one person's taste. This skill has two parts:

1. **An interview** that fills in a profile the first time it is used.
2. **A build process** that applies that profile to every app after that.

Ready-made apps built this way live in the same repository: ODI Super Series (the root of the site) and Unsnoozed (`/unsnoozed/`). `examples/example-profile.md` shows a filled-in profile.

## Step 0: Check for a profile

Look for `PROFILE.md` next to this file.

- If it exists and its `status` line says `filled`, read it and go to **Building**.
- If it is missing, or still says `status: blank`, run **The interview** before building anything. If the person asked for a specific app, say in one line that a few quick questions come first so the app fits them, then ask.
- If the person says "skip", build with the defaults marked *(default)* in `profile-template.md`, and note that the profile is still blank.

## The interview

Ask in short rounds of no more than four questions each. Offer clickable choices where the tool allows it, and always let the person type their own answer. Skip anything they have already told you in the conversation. Keep the whole interview to four rounds at most.

**Round 1: Devices and use**
- Which device do you mostly use apps on: phone (Android or iPhone), tablet or computer?
- Who is it for: just you, your family or friends, or the public?
- Do you need it to work across devices? (A backup file to move data around, or nothing needed.)
- Should it work offline?

**Round 2: Look and feel**
- Which overall mood? Show three directions with a palette and fonts, for example: retro terminal, clean minimal, playful colorful, dark neon. Then ask them to pick.
- Light or dark background?
- Any colors, fonts or apps whose look you love or hate?
- How much animation: none, subtle or lively?

**Round 3: How you like to work**
- Do you want options to choose from (three directions side by side), or one best guess?
- Do you want preview images of key screens before you try it?
- How short should replies be: one line, or a short explanation of what changed?
- Where will the app live: just in this chat, a GitHub repository (which one), or shared on social media?

**Round 4: Personality and goals** (all optional; say so)
- In a few words, how would you describe yourself when you use apps: practical, playful, competitive, organised, a tinkerer?
- What motivates you: streaks and stats, sharing progress, beating friends, calm and simplicity?
- Anything that annoys you in apps (sign-ups, clutter, notifications, ads)?
- If games: which genres, solo or with friends, touch or keyboard, and whether you want high scores.

### After the interview

1. Copy `profile-template.md` to `PROFILE.md` and fill it in with the answers. Use their words. Write "not asked" or "no preference" rather than guessing.
2. Under **Personality notes**, record only what they said or clearly showed. Never infer traits like age, gender, health or background.
3. Show the profile in a short summary and ask if anything is wrong.
4. Save it:
   - If you can write to this skill's folder, save `PROFILE.md` there and change its status to `filled`.
   - If you cannot (for example, the skill is installed read-only), give them the filled `PROFILE.md` as a file. Also offer to save it as an updated version of this skill.
5. From then on, when they show a new preference or change an old one, offer to update the profile.

## Building

1. **Plan from the profile.** Read the device, look, workflow and personality sections. If the profile says they like options, show three directions before building. If it says previews, render key screens first.
2. **One `index.html`.** Inline CSS and JS only. Load fonts from a CDN with a system fallback. Use real buttons and inputs, visible focus, and respect reduced motion. Size for their main device first; on phones, design for a 390px-wide screen with touch targets of at least 44px and no sideways scrolling.
3. **Data with no backend.** Use localStorage or IndexedDB, always inside try/catch. If the profile needs cross-device use, add Export and Import of one backup file (including any photos) and remind the user to back up at key points.
4. **Guard rails.** Put destructive actions like reset behind a two-tap confirm. Validate inputs. Use a one-time setup screen when the app needs setting up. Add an About button with an info dialog.
5. **Sharing.** If the profile mentions sharing progress, add a share image sized 1080x1920 for stories, with key content clear of the top and bottom 250px. A web page cannot post to social apps, so offer Save image and Copy caption.
6. **Check it.**
   - Syntax-check the script with `node --check`.
   - Test in a headless browser such as Playwright. Fake dates by editing saved data, and screenshot the main states.
   - Say plainly what was not tested.
7. **Deliver.**
   - Publish it as an artifact if the session supports that.
   - Also hand over a repository-ready folder: `app-name/index.html` and `README.md`.
   - If the profile names a GitHub repository, add the app as a new folder on a branch and open a pull request. Never overwrite the repository's existing root files.
   - If GitHub access is not linked, say so and give the upload steps. Never pretend a push worked.

## Games

Before the first game, check the profile's games answers. If they are blank, ask these first:

- genre
- solo or with friends (online or one screen)
- touch or keyboard controls
- difficulty
- whether to keep a local high-score list

Record the answers in the profile.
