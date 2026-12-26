# Towershift Blitz

Four against four. Take the towers. Guard your home.

**[Get the game](https://amaan786lol.github.io/towershift-blitz/)**

| Device | How to play |
|---|---|
| Windows 10 or 11 | Extract [Windows 2.0](windows/Towershift-Blitz-Windows-2.0.zip) and open launcher.html in Microsoft Edge |
| Android 8 or newer | [Download the app](https://amaan786lol.github.io/towershift-blitz/Towershift-Blitz.apk) and open it |
| iPhone and iPad | [Open the game](https://amaan786lol.github.io/towershift-blitz/play/) in Safari, press Share, then Add to Home Screen |
| Mac and Chromebook | [Play in the browser](https://amaan786lol.github.io/towershift-blitz/play/) |

## Play with friends

One of you presses Play Online, then Make a room, and shares the four letters. Everyone else types them in. PC, Android and browser players can share a room.

Players in a room connect straight to each other, so they could see each other's internet address. Only share room codes with people you know.

## What is here

The files here are the website, with the game itself in `play/`. The legacy Windows version is in `pc/`, cut into pieces that the website joins again when you download it.

Towershift Blitz is a free homemade game. It uses [three.js](https://threejs.org), [PeerJS](https://peerjs.com) and the [Archivo](https://fonts.google.com/specimen/Archivo) font. Their licences sit next to their files.

## 2.0 — Hero Rush: Frostfall (web edition)

Open [the browser game](https://amaan786lol.github.io/towershift-blitz/play/) and choose **Realm Campaign**. Existing browser and installed-web players can use the launcher's **Update** tab to install version 2.0 without clearing their save. Frostfall contains five connected missions on three new maps: Frozen Village, Glacier Crossing and Frozen Throne. Capture furnace towers to stay warm, recover the royal crest and defeat both phases of the Frost King. The guardian becomes a playable hero after completing the campaign. Every quest can be replayed.

Rift Beacon joins the five starter heroes. Previously unlocked Captain Quack remains available to existing saves, along with Ali and all earned skins and progress. New heroes and campaign maps are currently solo-only, so existing online room clients remain compatible. The four remaining realms are shown as future content, not unlocked or playable yet.

The Android APK and legacy PC archive are older builds. Windows 2.0 bundles Frostfall and checks windows/latest.json for content updates. Keep the same folder and Edge profile. Local saves from the legacy app are separate. Its service worker caches the game for offline play after a successful load.

### Developer verification

Run `node tests/frostfall.test.mjs` from the repository root with Node 20+ for campaign logic, hero abilities, map geometry, save migration and reward tests. No npm install is required.
