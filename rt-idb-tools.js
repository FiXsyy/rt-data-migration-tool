const SCRIPTS = {
    dexie: 'https://cdn.jsdelivr.net/npm/dexie@4.4.7/dist/dexie.min.js',
    exportImport: 'https://cdn.jsdelivr.net/npm/dexie-export-import@4.4.2',
};


// imports the specified module and adds to cache
// skips import if already in cache
const _scriptCache = new Map();
function loadScript(src) {
    if (!_scriptCache.has(src)) {
        _scriptCache.set(src, new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = src;
            s.onload = resolve;
            s.onerror = () => reject(new Error(`Failed to load ${src}`));
            document.head.appendChild(s);
        }));
    }
    return _scriptCache.get(src);
}


// loads and patches the dexie-export-import to increase max clarinet buffer length
// -- this is such a stupid thing, why is the max buffer hardcoded...
// -- insane things I have to do for all this to work ;-;
async function loadPatchedExportImport() {
    const src = `${SCRIPTS.exportImport}/dist/dexie-export-import.js`;
    const res = await fetch(src, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Failed to fetch ${src}: HTTP ${res.status}`);
    const code = await res.text();

    const target = /(MAX_BUFFER_LENGTH\s*=\s*)10\s*\*\s*1024\s*\*\s*1024/;
    if (!target.test(code)) {
        console.log({
            url: res.url,
            length: code.length,
            mentions: code.match(/.{0,40}MAX_BUFFER_LENGTH.{0,60}/g),
        });
        throw new Error('Patch target not found');
    }

    const patched = code.replace(target, '$1200 * 1024 * 1024').replace(/\/\/# sourceMappingURL=.*$/m, '');
    const url = URL.createObjectURL(new Blob([patched], { type: 'text/javascript' }));
    try {
        await loadScript(url);
    } finally {
        URL.revokeObjectURL(url);
    }
}


// checks if dexie modules are imported
// if not: imports them
let _dexieReady;
function ensureDexie() {
    return _dexieReady ??= (async () => {
        await loadScript(SCRIPTS.dexie);
        await loadPatchedExportImport();
    })();
}


async function _exportIDB(dbName, chunkSize = 1) {
    // ensure that dexie modules are imported
    await ensureDexie();

    // create dexie connection, export db into a blob chunk by chunk
    // create a blob URI, and download it into a file
    const db = new Dexie(dbName);
    try {
        await db.open();

        // set records per chunk to given value
        const theBlob = await db.export({
            numRowsPerChunk: chunkSize
        });

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const url = URL.createObjectURL(theBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${dbName}_${timestamp}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);

        return { db: dbName, bytes: theBlob.size };
    } finally {
        db.close();
    }
}


export async function exportScoresIDB() {
    return await _exportIDB("rhythm_typer", 500);
}


export async function exportMapsIDB() {
    return await _exportIDB("rhythm_typer_beatmaps", 1);
}


// prompts user to select a file using a button
function pickFileWithButton() {
    return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json,application/json';

        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'Select backup file';
        button.style.cssText = `
            background-color: red;
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            z-index: 2147483647;
            padding: 16px 32px;
            font-size: 18px;
            cursor: pointer;
        `;

        button.onclick = () => input.click();
        input.onchange = () => {
            const file = input.files[0];
            if (!file) return;
            button.remove();
            resolve(file);
        };

        document.body.appendChild(button);
    });
}


export async function importIDB(import_options = {}) {
    // prompt user to select a file
    const file = await pickFileWithButton();

    // ensure that dexie modules are imported
    await ensureDexie();

    // get database name from file metadata
    const meta = await DexieExportImport.peakImportFile(file);
    const name = meta.data.databaseName;

    // check if database exists
    if (!(await Dexie.exists(name))) {
        throw new Error(`${name} database does not exist! Couldn't import into it.`);
    }

    // open database and import file into it
    const db = new Dexie(name);
    try {
        await db.open();
        await db.import(file, {
            overwriteValues: true,
            acceptVersionDiff: true,
            acceptMissingTables: true,
            chunkSizeBytes: 100 * 1024 * 1024,
            ...import_options,
        })
        return { ok: true, name: file.name, bytes: file.size, db: name };
    } finally {
        db.close();
    }
}