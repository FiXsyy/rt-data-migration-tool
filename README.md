# RT IndexedDB Data Migration Tool

[![Latest Release](https://img.shields.io/badge/Latest-v1.0.3-green)](https://github.com/FiXsyy/rt-data-migration-tool/releases/tag/v1.0.3)
[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](https://choosealicense.com/licenses/mit/)
[![Rhythm Typer Website](https://img.shields.io/badge/Play-Rhythm_Typer-purple?logo=googlechrome&logoColor=white&color=%23852fc8)](https://rhythmtyper.net/)
[![Discord Server](https://img.shields.io/discord/1394764409913741342?label=Discord&logo=discord&logoColor=white&color=5865F2)](https://discord.gg/mgrE9Raf6Y)

One-liner tool for data migration between Rhythm Typer instances.\
Export your replays, scores, and maps out of your old client to your new one!

## Features

### Importing the tools into your browser:
```js
const { exportScoresIDB, exportMapsIDB, importIDB } = await import('https://cdn.jsdelivr.net/gh/FiXsyy/rt-data-migration-tool@v1.0.3/rt-idb-tools.js');
```

### Tools list:

Export a file containing all of the scores and replays data:
```js
await exportScoresIDB();
```

Export a file containing all of the maps data (careful, can be even tens of GB):
```js
await exportMapsIDB();
```

Import the files back into rhythm typer using a file picker (shows a button that opens a file picker):
```js
await importIDB();
```

## Step by step guide:
1. Open the Rhythm Typer instance you want to export data out of (can be a browser or a desktop client)
2. Press `CTRL+SHIFT+I` to open the browser devtools
3. Head into the **Console** tab
4. Copy and paste the code below into the console and press enter:
```js
const { exportScoresIDB, exportMapsIDB, importIDB } = await import('https://cdn.jsdelivr.net/gh/FiXsyy/rt-data-migration-tool@v1.0.3/rt-idb-tools.js');
```
> [!WARNING]
> If you haven't done it before on this browser you may need to input `allow pasting` into the console!
5. Copy and paste:
- this code if you want to export scores and replays:
```js
await exportScoresIDB();
```
- and/or this code if you want to export maps:
```js
await exportMapsIDB();
```
> [!WARNING]
> Careful! The map files can be up to tens of GB, ensure you have enough space for them!
6. Wait until the downloading is done, this may take a minute depending on how much data you have
7. After you got all the files you want, open the Rhythm Typer instance you want to import data into
8. Follow the steps 2-4 again, the process is the same
9. Copy and paste the code below:
```js
await importIDB();
```
10. A red button saying "Select backup file" should pop up in the middle of the game window, click it and select the file you want to import
11. Wait until it's done importing and relaunch your game to see the results!

## Related

Go check the [Rhythm Typer repo](https://github.com/andrewli336/RhythmTyper) to get the official desktop electron app!
