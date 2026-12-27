
# RT IndexedDB Tools

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](https://choosealicense.com/licenses/mit/)

Rhythm Typer one-liner IndexedDB browser console tool, made for exporting/importing scores, replays, and maps.
## Features

- Export scores and replays into json file
- Export maps into json file
- Import database from json file


## Usage/Examples

### How to import functions into a browser:
1. Go into the devtools console with `ctrl+shift+i`

2. Import the functions from the repo into your devtools console:
```js
const { exportScoresIDB, exportMapsIDB, importIDB } = await import('https://cdn.jsdelivr.net/gh/FiXsyy/rt-idb-tools@v1.0.2/rt-idb-tools.js');
```

### How to export and import IndexedDB data:

**You need to import the the functions with the code above to use the below functions!**

Export a file containing all of the scores and replays data:
```js
await exportScoresIDB();
```

Export a file containing all of the maps data:
```js
await exportMapsIDB();
```

Import the files back into rhythm typer using a file picker (shows a button that opens a file picker):
```js
await importIDB();
```
## Related

Go check the [Rhythm Typer repo](https://github.com/andrewli336/RhythmTyper) to get the official desktop electron app!
