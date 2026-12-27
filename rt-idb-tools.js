const SCRIPTS = {
    dexie: 'https://cdn.jsdelivr.net/npm/dexie@4.4.7',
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
    const res = await fetch(SCRIPTS.exportImport);
    if (!res.ok) throw new Error(`Failed to fetch ${SCRIPTS.exportImport}`);
    const code = await res.text();

    const target = 'clarinet.MAX_BUFFER_LENGTH = 10 * 1024 * 1024;';
    if (!code.includes(target)) throw new Error('Patch target not found');

    const patched = code.replace(target, 'clarinet.MAX_BUFFER_LENGTH = 200 * 1024 * 1024;');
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


export async function importIDB(import_options = {}) {
    // open file picker and get file from user
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.style.display = 'none';

    const file = await new Promise((resolve) => {
        input.onchange = () => resolve(input.files[0] || null);
        input.oncancel = () => resolve(null);
        input.click();
    });
    input.remove();

    if (!file) {
        console.warn('No file was selected');
        return { ok: false, reason: 'cancelled' };
    }

    // ensure that dexie modules are imported
    await ensureDexie();

    // makes an import options object
    const opts = {
        overwriteValues: true,
        chunkSizeBytes: 100 * 1024 * 1024,
        ...import_options,
    };

    // import dexie from file
    const db = await Dexie.import(file, opts);
    try {
        return { ok: true, name: file.name, bytes: file.size, db: db.name };
    } finally {
        db.close();
    }
}