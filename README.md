# Towershift Blitz 2.11.3 · Installation guide

Open **Menu** on phones for Heroes, Install and settings. In the lobby, expand **Modes** to switch games. Ember, Moss, Echo and Flint are ready to play immediately.

![From left to right, Ember, Moss, Echo and Flint](heroes-2.1.1.webp)

[Meet the robots](https://amaan786lol.github.io/towershift-blitz/index.html#heroes) · [Web update](https://amaan786lol.github.io/towershift-blitz/index.html#update)

Already running 2.1 on Android or Windows? Open the launcher online and select **Update to 2.11.3**.

## Samsung and Android

1. [Download the Android 2.1.1 APK](https://github.com/amaan786lol/towershift-blitz/raw/refs/heads/main/Towershift-Blitz-Android-2.1.1.apk) on a phone with a current Android System WebView.
2. Open the file in Downloads and follow the installation prompts. If installation is blocked, [play in your browser](https://amaan786lol.github.io/towershift-blitz/play/).
3. Open **Blitz Frostfall** online and tap **Update to 2.11.3** before playing. For future content updates, open the app online and choose **Update** when offered.

Keep your original app. The new one installs alongside it and cannot import its local save automatically.

## Windows 10 and 11

**Already using Windows 2.0?** Open the same launcher online and choose **Update to 2.11.3**. Keep the folder and browser profile you already use.

1. For a new install, [download the Windows 2.11.3 ZIP](https://github.com/amaan786lol/towershift-blitz/raw/refs/heads/main/windows/Towershift-Blitz-Windows-2.11.3.zip).
2. Right-click the ZIP and choose **Extract All**. Pick a permanent folder.
3. Open **launcher.html** in Microsoft Edge and select **Play**. Solo matches work offline.

Keep the old desktop app if you still use its local save. The portable launcher stores progress separately.

## iPhone, iPad and web

[Open the game](https://amaan786lol.github.io/towershift-blitz/play/) in Safari and choose **Share → Add to Home Screen**. To update a browser installation, use the [Update tab](https://amaan786lol.github.io/towershift-blitz/#update) in the same browser and reopen the game.

## Frostfall campaign

Choose **Realm Campaign** to start five missions across Frozen Village, Glacier Crossing and Frozen Throne. Capture furnace towers, recover the royal crest and defeat both phases of the Frost King to unlock him. You can replay completed quests.

## Play with friends

One of you presses Play Online, then Make a room, and shares the four letters. Everyone else types them in. PC, Android and browser players can share a room.

Players in a room connect straight to each other, so they could see each other's internet address. Only share room codes with people you know.

## What is here

The files here are the website, with the game itself in `play/`. The legacy Windows version is in `pc/`, cut into pieces that the website joins again when you download it.

Towershift Blitz is a free homemade game. It uses [three.js](https://threejs.org), [PeerJS](https://peerjs.com) and the [Archivo](https://fonts.google.com/specimen/Archivo) font. Their licences sit next to their files.

### Developer verification

Run `node tests/frostfall.test.mjs` from the repository root with Node 20+ for campaign logic, hero abilities, map geometry, save migration and reward tests. No npm install is required.
