const SCRIPTS = {
    dexie: 'https://unpkg.com/dexie@4.4.7',
    exportImport: 'https://unpkg.com/dexie-export-import@4.4.2',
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


// checks if dexie modules are imported
// if not: imports them
let _dexieReady;
function ensureDexie() {
    return _dexieReady ??= (async () => {
        await loadScript(SCRIPTS.dexie);
        await loadScript(SCRIPTS.exportImport);
    })();
}


async function exportIDB(dbName = "rhythm_typer") {
    // ensure that dexie modules are imported
    await ensureDexie();

    // create dexie connection, export db into a blob
    // create a blob URI, and download it into a file
    const db = new Dexie(dbName);
    try {
        await db.open();
        const theBlob = await db.export();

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


async function importIDB(options = { overwriteValues: true }) {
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

    // import dexie from file
    const db = await Dexie.import(file, options);
    try {
        return { ok: true, name: file.name, bytes: file.size, db: db.name };
    } finally {
        db.close();
    }
}