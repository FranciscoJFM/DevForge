export type WorkLog = {
    id: string;
    date: string;
    category: string;
    participants: string;
    hours: string;
    facts: string;
    documents: string;
    nextSteps: string;
};

export type EvidenceEntry = {
    id: string;
    date: string;
    project: string;
    contribution: string;
    outcome: string;
    validation: string;
    blocker: string;
};

export type TimeEntry = {
    id: string;
    date: string;
    project: string;
    activity: string;
    minutes: number;
    notes: string;
};

export type PrivateWorkspaceData = {
    version: 1;
    workLogs: WorkLog[];
    evidence: EvidenceEntry[];
    timeEntries: TimeEntry[];
};

export type VaultEnvelope = {
    format: 'devforge-private-vault';
    version: 1;
    iterations: number;
    salt: string;
    iv: string;
    ciphertext: string;
};

const PBKDF2_ITERATIONS = 310_000;
const MAX_VAULT_BYTES = 3_000_000;

function bytesToBase64(bytes: Uint8Array) {
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
}

function base64ToBytes(value: string) {
    const binary = atob(value);
    return Uint8Array.from(binary, character => character.charCodeAt(0));
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isPrivateWorkspaceData(value: unknown): value is PrivateWorkspaceData {
    if (!isRecord(value) || value.version !== 1) return false;
    return Array.isArray(value.workLogs)
        && value.workLogs.every(isWorkLog)
        && Array.isArray(value.evidence)
        && value.evidence.every(isEvidenceEntry)
        && Array.isArray(value.timeEntries)
        && value.timeEntries.every(isTimeEntry);
}

function isWorkLog(value: unknown): value is WorkLog {
    return isRecord(value)
        && typeof value.id === 'string'
        && typeof value.date === 'string'
        && typeof value.category === 'string'
        && typeof value.participants === 'string'
        && typeof value.hours === 'string'
        && typeof value.facts === 'string'
        && typeof value.documents === 'string'
        && typeof value.nextSteps === 'string';
}

function isEvidenceEntry(value: unknown): value is EvidenceEntry {
    return isRecord(value)
        && typeof value.id === 'string'
        && typeof value.date === 'string'
        && typeof value.project === 'string'
        && typeof value.contribution === 'string'
        && typeof value.outcome === 'string'
        && typeof value.validation === 'string'
        && typeof value.blocker === 'string';
}

function isTimeEntry(value: unknown): value is TimeEntry {
    return isRecord(value)
        && typeof value.id === 'string'
        && typeof value.date === 'string'
        && typeof value.project === 'string'
        && typeof value.activity === 'string'
        && typeof value.minutes === 'number'
        && Number.isFinite(value.minutes)
        && value.minutes >= 0
        && typeof value.notes === 'string';
}

export function isVaultEnvelope(value: unknown): value is VaultEnvelope {
    if (!isRecord(value)
        || value.format !== 'devforge-private-vault'
        || value.version !== 1
        || typeof value.iterations !== 'number'
        || !Number.isInteger(value.iterations)
        || value.iterations < 150_000
        || value.iterations > 1_000_000
        || typeof value.salt !== 'string'
        || typeof value.iv !== 'string'
        || typeof value.ciphertext !== 'string') return false;
    try {
        return base64ToBytes(value.salt).byteLength === 16
            && base64ToBytes(value.iv).byteLength === 12
            && base64ToBytes(value.ciphertext).byteLength >= 16;
    } catch {
        return false;
    }
}

export function createEmptyPrivateWorkspace(): PrivateWorkspaceData {
    return { version: 1, workLogs: [], evidence: [], timeEntries: [] };
}

async function deriveKey(passphrase: string, salt: Uint8Array<ArrayBuffer>, iterations: number, cryptoApi: Crypto) {
    const material = await cryptoApi.subtle.importKey(
        'raw',
        new TextEncoder().encode(passphrase),
        'PBKDF2',
        false,
        ['deriveKey'],
    );
    return cryptoApi.subtle.deriveKey(
        { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
        material,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt'],
    );
}

async function encryptData(data: PrivateWorkspaceData, key: CryptoKey, cryptoApi: Crypto) {
    const plaintext = new TextEncoder().encode(JSON.stringify(data));
    if (plaintext.byteLength > MAX_VAULT_BYTES) {
        throw new Error('La bóveda alcanzó el límite de tamaño para un respaldo local.');
    }
    const iv = cryptoApi.getRandomValues(new Uint8Array(12));
    const ciphertext = await cryptoApi.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext);
    return { iv: bytesToBase64(iv), ciphertext: bytesToBase64(new Uint8Array(ciphertext)) };
}

export async function createVault(
    passphrase: string,
    data: PrivateWorkspaceData,
    cryptoApi: Crypto = globalThis.crypto,
) {
    if (passphrase.length < 12) throw new Error('Usa una frase de contraseña de al menos 12 caracteres.');
    if (!isPrivateWorkspaceData(data)) throw new Error('Los datos de la bóveda no tienen un formato válido.');
    const salt = cryptoApi.getRandomValues(new Uint8Array(16));
    const key = await deriveKey(passphrase, salt, PBKDF2_ITERATIONS, cryptoApi);
    const encrypted = await encryptData(data, key, cryptoApi);
    const envelope: VaultEnvelope = {
        format: 'devforge-private-vault',
        version: 1,
        iterations: PBKDF2_ITERATIONS,
        salt: bytesToBase64(salt),
        ...encrypted,
    };
    return { envelope, key, data };
}

export async function unlockVault(
    passphrase: string,
    envelope: VaultEnvelope,
    cryptoApi: Crypto = globalThis.crypto,
) {
    if (!isVaultEnvelope(envelope)) throw new Error('El respaldo de la bóveda no tiene un formato válido.');
    const key = await deriveKey(passphrase, base64ToBytes(envelope.salt), envelope.iterations, cryptoApi);
    let plaintext: ArrayBuffer;
    try {
        plaintext = await cryptoApi.subtle.decrypt(
            { name: 'AES-GCM', iv: base64ToBytes(envelope.iv) },
            key,
            base64ToBytes(envelope.ciphertext),
        );
    } catch {
        throw new Error('No se pudo abrir la bóveda. Revisa la frase de contraseña o el archivo de respaldo.');
    }
    let value: unknown;
    try {
        value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(plaintext));
    } catch {
        throw new Error('El contenido descifrado de la bóveda no es válido.');
    }
    if (!isPrivateWorkspaceData(value)) throw new Error('La estructura de datos de la bóveda no es válida.');
    return { key, data: value };
}

export async function updateVault(
    data: PrivateWorkspaceData,
    key: CryptoKey,
    current: VaultEnvelope,
    cryptoApi: Crypto = globalThis.crypto,
) {
    if (!isPrivateWorkspaceData(data)) throw new Error('Los datos de la bóveda no tienen un formato válido.');
    return {
        ...current,
        ...await encryptData(data, key, cryptoApi),
    };
}

export function parseLegacyWorkLogs(raw: string | null): WorkLog[] {
    if (!raw) return [];
    let value: unknown;
    try {
        value = JSON.parse(raw);
    } catch {
        throw new Error('No se pudieron leer los registros anteriores sin cifrar.');
    }

    if (Array.isArray(value)) {
        if (!value.every(isWorkLog)) throw new Error('Los registros anteriores tienen un formato desconocido.');
        return value;
    }

    if (isRecord(value)
        && typeof value.date === 'string'
        && typeof value.hours === 'string'
        && typeof value.guard === 'string'
        && typeof value.incident === 'string') {
        return [{
            id: `migrated-${Date.now()}`,
            date: value.date,
            category: 'Registro anterior',
            participants: '',
            hours: value.hours,
            facts: [value.incident, value.guard && `Guardias o mensajes: ${value.guard}`]
                .filter(Boolean)
                .join('\n\n'),
            documents: '',
            nextSteps: '',
        }];
    }

    throw new Error('No se pudo reconocer el formato de los registros anteriores.');
}
