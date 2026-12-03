"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Download, LockKeyhole, ShieldCheck, Trash2, Upload } from 'lucide-react';
import {
    createEmptyPrivateWorkspace,
    createVault,
    isVaultEnvelope,
    parseLegacyWorkLogs,
    unlockVault,
    updateVault,
    type PrivateWorkspaceData,
    type VaultEnvelope,
} from '@/lib/privateWorkspaceVault';

const STORAGE_KEY = 'devforge-private-workspace-v1';
const LEGACY_STORAGE_KEY = 'devforge-work-protect';
const MAX_BACKUP_FILE_BYTES = 4_100_000;

type UnlockedVault = {
    data: PrivateWorkspaceData;
    key: CryptoKey;
    envelope: VaultEnvelope;
};

export default function PrivateWorkspaceVault({
    children,
}: {
    children: (workspace: {
        data: PrivateWorkspaceData;
        save: (next: PrivateWorkspaceData) => Promise<boolean>;
    }) => ReactNode;
}) {
    const [ready, setReady] = useState(false);
    const [storageBlocked, setStorageBlocked] = useState(false);
    const [envelope, setEnvelope] = useState<VaultEnvelope | null>(null);
    const [unlocked, setUnlocked] = useState<UnlockedVault | null>(null);
    const [legacyAvailable, setLegacyAvailable] = useState(false);
    const [importLegacyOnSetup, setImportLegacyOnSetup] = useState(false);
    const [passphrase, setPassphrase] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [restorePassphrase, setRestorePassphrase] = useState('');
    const [restoreFile, setRestoreFile] = useState<File | null>(null);
    const restoreInput = useRef<HTMLInputElement>(null);
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        try {
            if (localStorage.getItem(LEGACY_STORAGE_KEY) !== null) setLegacyAvailable(true);
            const rawEnvelope = localStorage.getItem(STORAGE_KEY);
            if (rawEnvelope) {
                let parsed: unknown;
                try {
                    parsed = JSON.parse(rawEnvelope);
                } catch {
                    setStorageBlocked(true);
                    throw new Error('La bóveda local no contiene JSON válido. Restaura un respaldo o elimina explícitamente ese archivo.');
                }
                if (!isVaultEnvelope(parsed)) {
                    setStorageBlocked(true);
                    throw new Error('La bóveda local está dañada o usa una versión no compatible.');
                }
                setEnvelope(parsed);
            }
        } catch (loadError) {
            setError(loadError instanceof Error ? loadError.message : 'No se pudo leer la bóveda local.');
        } finally {
            setReady(true);
        }
    }, []);

    function writeEnvelope(nextEnvelope: VaultEnvelope) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextEnvelope));
        setEnvelope(nextEnvelope);
    }

    async function submitAccess(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');
        setNotice('');
        try {
            if (storageBlocked) throw new Error('Restaura una copia cifrada válida o elimina explícitamente la bóveda dañada antes de crear otra.');
            if (envelope) {
                const result = await unlockVault(passphrase, envelope);
                setUnlocked({ ...result, envelope });
                setPassphrase('');
                return;
            }
            if (passphrase !== confirmation) throw new Error('Las frases de contraseña no coinciden.');
            let data = createEmptyPrivateWorkspace();
            if (legacyAvailable && importLegacyOnSetup) {
                data = {
                    ...data,
                    workLogs: parseLegacyWorkLogs(localStorage.getItem(LEGACY_STORAGE_KEY)),
                };
            }
            const created = await createVault(passphrase, data);
            writeEnvelope(created.envelope);
            setUnlocked(created);
            setPassphrase('');
            setConfirmation('');
            if (legacyAvailable && importLegacyOnSetup) {
                localStorage.removeItem(LEGACY_STORAGE_KEY);
                setLegacyAvailable(false);
                setNotice('La bitácora anterior se importó a la bóveda cifrada y se eliminó su copia sin cifrar.');
            } else {
                setNotice('Bóveda creada. Los registros nuevos se guardarán cifrados en este navegador.');
            }
        } catch (accessError) {
            setError(accessError instanceof Error ? accessError.message : 'No se pudo abrir la bóveda.');
        }
    }

    async function save(next: PrivateWorkspaceData) {
        if (!unlocked) return false;
        setError('');
        try {
            const nextEnvelope = await updateVault(next, unlocked.key, unlocked.envelope);
            writeEnvelope(nextEnvelope);
            setUnlocked({ ...unlocked, data: next, envelope: nextEnvelope });
            return true;
        } catch (saveError) {
            setError(saveError instanceof Error ? saveError.message : 'No se pudo guardar la bóveda.');
            return false;
        }
    }

    async function importLegacy() {
        if (!unlocked) return;
        setError('');
        try {
            const oldLogs = parseLegacyWorkLogs(localStorage.getItem(LEGACY_STORAGE_KEY));
            const next = { ...unlocked.data, workLogs: [...oldLogs, ...unlocked.data.workLogs] };
            if (!await save(next)) return;
            localStorage.removeItem(LEGACY_STORAGE_KEY);
            setLegacyAvailable(false);
            setNotice('Los registros anteriores se cifraron y se eliminó la copia sin cifrar.');
        } catch (migrationError) {
            setError(migrationError instanceof Error ? migrationError.message : 'No se pudo migrar la bitácora anterior.');
        }
    }

    function exportBackup() {
        if (!unlocked) return;
        try {
            const blob = new Blob([JSON.stringify(unlocked.envelope, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = 'devforge-respaldo-cifrado.json';
            anchor.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            setNotice('Respaldo cifrado descargado. Sin la frase de contraseña no se puede recuperar.');
        } catch {
            setError('No se pudo descargar el respaldo cifrado.');
        }
    }

    async function restoreBackup() {
        if (!restoreFile) {
            setError('Selecciona un archivo de respaldo cifrado.');
            return;
        }
        setError('');
        try {
            if (restoreFile.size > MAX_BACKUP_FILE_BYTES) throw new Error('El respaldo supera el tamaño máximo permitido.');
            const parsed: unknown = JSON.parse(await restoreFile.text());
            if (!isVaultEnvelope(parsed)) throw new Error('El archivo no es un respaldo cifrado de DevForge compatible.');
            const result = await unlockVault(restorePassphrase, parsed);
            if (envelope && !window.confirm('Restaurar reemplazará la bóveda de este navegador. ¿Continuar?')) return;
            writeEnvelope(parsed);
            setStorageBlocked(false);
            setUnlocked({ ...result, envelope: parsed });
            setRestoreFile(null);
            if (restoreInput.current) restoreInput.current.value = '';
            setRestorePassphrase('');
            setNotice('Respaldo restaurado y abierto en este navegador.');
        } catch (restoreError) {
            setError(restoreError instanceof Error ? restoreError.message : 'No se pudo restaurar el respaldo.');
        }
    }

    function lock() {
        setUnlocked(null);
        setPassphrase('');
        setConfirmation('');
        setNotice('Bóveda bloqueada. Los datos descifrados se retiraron de la interfaz.');
    }

    function deleteVault() {
        if (!window.confirm('Esto eliminará la bóveda cifrada y los registros anteriores sin cifrar de este navegador. No se puede deshacer. ¿Continuar?')) return;
        try {
            localStorage.removeItem(STORAGE_KEY);
            localStorage.removeItem(LEGACY_STORAGE_KEY);
            setEnvelope(null);
            setUnlocked(null);
            setLegacyAvailable(false);
            setNotice('Se eliminaron los datos locales de DevForge.');
            setError('');
        } catch {
            setError('No se pudieron eliminar todos los datos locales.');
        }
    }

    function removeDamagedVault() {
        if (!window.confirm('Eliminará el archivo de bóveda dañado de este navegador. La bitácora anterior, si existe, se conservará. ¿Continuar?')) return;
        try {
            localStorage.removeItem(STORAGE_KEY);
            setStorageBlocked(false);
            setEnvelope(null);
            setError('');
            setNotice('Se eliminó la bóveda dañada. Los registros anteriores sin cifrar se conservaron.');
        } catch {
            setError('No se pudo eliminar la bóveda dañada.');
        }
    }

    if (!ready) return <section className="panel mt-8 p-5" aria-live="polite">Comprobando almacenamiento local…</section>;

    if (!unlocked) {
        return (
            <section className="panel mt-8 p-5 md:p-7" aria-labelledby="private-vault-title">
                <p className="mini-tag"><ShieldCheck size={15} aria-hidden="true" /> Solo en este navegador</p>
                <h2 id="private-vault-title" className="mt-3 text-2xl font-bold">{envelope ? 'Desbloquea tu espacio privado' : storageBlocked ? 'Revisa la bóveda local' : 'Crea tu espacio privado'}</h2>
                <p className="subtle mt-2 max-w-3xl">
                    Los registros de DevProtect, DevEvidence y DevTime se cifran localmente con AES-GCM y una frase de contraseña. No se envían a DevForge ni a la nube. Si pierdes la frase, no podremos recuperar la información.
                </p>
                {!storageBlocked && <form className="mt-5 grid max-w-xl gap-3" onSubmit={submitAccess}>
                    <label>
                        <span className="mb-2 block font-semibold">Frase de contraseña</span>
                        <input className="field" type="password" autoComplete={envelope ? 'current-password' : 'new-password'} minLength={envelope ? undefined : 12} required value={passphrase} onChange={event => setPassphrase(event.target.value)} />
                    </label>
                    {!envelope && <>
                        <label>
                            <span className="mb-2 block font-semibold">Repite la frase de contraseña</span>
                            <input className="field" type="password" autoComplete="new-password" minLength={12} required value={confirmation} onChange={event => setConfirmation(event.target.value)} />
                        </label>
                        {legacyAvailable && <label className="flex items-start gap-3 rounded-lg border border-amber-700 p-3">
                            <input className="mt-1" type="checkbox" checked={importLegacyOnSetup} onChange={event => setImportLegacyOnSetup(event.target.checked)} />
                            <span className="text-sm">Importar a la bóveda y borrar la bitácora anterior que estaba sin cifrar.</span>
                        </label>}
                    </>}
                    {!storageBlocked && <button className="btn-primary w-fit" type="submit">{envelope ? 'Desbloquear' : 'Crear bóveda cifrada'}</button>}
                </form>}
                {(envelope || storageBlocked) && <details className="mt-6 max-w-xl rounded-lg border border-[color:var(--line)] p-4">
                    <summary className="font-semibold">Restaurar un respaldo cifrado</summary>
                    <div className="mt-4 grid gap-3">
                        <label><span className="mb-2 block font-semibold">Archivo JSON cifrado</span><input ref={restoreInput} className="field" type="file" accept="application/json,.json" onChange={event => setRestoreFile(event.target.files?.[0] ?? null)} /></label>
                        <label><span className="mb-2 block font-semibold">Frase de contraseña del respaldo</span><input className="field" type="password" autoComplete="current-password" value={restorePassphrase} onChange={event => setRestorePassphrase(event.target.value)} /></label>
                        <button className="btn-secondary w-fit" type="button" onClick={restoreBackup}><Upload size={16} aria-hidden="true" /> Restaurar respaldo</button>
                    </div>
                </details>}
                {storageBlocked && <button className="btn-secondary mt-4" type="button" onClick={removeDamagedVault}>Eliminar solo la bóveda dañada</button>}
                {legacyAvailable && !envelope && <p className="mt-4 rounded-lg border border-amber-700 p-3 text-sm">Hay una bitácora antigua sin cifrar en este navegador. Si no la importas, permanecerá sin cifrar hasta que la migres o la elimines.</p>}
                {error && <p className="mt-4 text-red-200" role="alert">{error}</p>}
                {notice && <p className="subtle mt-4" role="status">{notice}</p>}
                <p className="subtle mt-4 max-w-3xl text-sm">
                    El cifrado protege los datos almacenados, pero no frente a malware, extensiones maliciosas, capturas de pantalla ni acceso al dispositivo mientras la bóveda está abierta. Los archivos exportados también requieren manejo seguro.
                </p>
            </section>
        );
    }

    return (
        <div className="mt-8">
            <section className="panel flex flex-wrap items-center justify-between gap-3 p-4" aria-label="Controles de la bóveda">
                <p className="subtle text-sm"><ShieldCheck size={16} className="mr-1 inline" aria-hidden="true" /> Bóveda cifrada y desbloqueada en este navegador.</p>
                <div className="flex flex-wrap gap-2">
                    <button className="btn-secondary" type="button" onClick={exportBackup}><Download size={16} aria-hidden="true" /> Respaldo cifrado</button>
                    <button className="btn-secondary" type="button" onClick={lock}><LockKeyhole size={16} aria-hidden="true" /> Bloquear</button>
                    <button className="btn-secondary" type="button" onClick={deleteVault}><Trash2 size={16} aria-hidden="true" /> Borrar datos</button>
                </div>
            </section>
            {legacyAvailable && <section className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-700 p-4">
                <p className="text-sm">Se encontró una bitácora antigua sin cifrar. Puedes migrarla y borrar la copia original.</p>
                <button className="btn-secondary" type="button" onClick={importLegacy}>Cifrar y migrar</button>
            </section>}
            <details className="mt-3 rounded-lg border border-[color:var(--line)] p-4">
                <summary className="font-semibold">Restaurar un respaldo cifrado</summary>
                <div className="mt-4 grid max-w-xl gap-3">
                    <label><span className="mb-2 block font-semibold">Archivo JSON cifrado</span><input ref={restoreInput} className="field" type="file" accept="application/json,.json" onChange={event => setRestoreFile(event.target.files?.[0] ?? null)} /></label>
                    <label><span className="mb-2 block font-semibold">Frase de contraseña del respaldo</span><input className="field" type="password" autoComplete="current-password" value={restorePassphrase} onChange={event => setRestorePassphrase(event.target.value)} /></label>
                    <button className="btn-secondary w-fit" type="button" onClick={restoreBackup}><Upload size={16} aria-hidden="true" /> Restaurar respaldo</button>
                </div>
            </details>
            {error && <p className="mt-3 text-red-200" role="alert">{error}</p>}
            {notice && <p className="subtle mt-3" role="status">{notice}</p>}
            {children({ data: unlocked.data, save })}
        </div>
    );
}
