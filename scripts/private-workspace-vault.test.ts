import { test } from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import {
    createEmptyPrivateWorkspace,
    createVault,
    parseLegacyWorkLogs,
    unlockVault,
    updateVault,
    type PrivateWorkspaceData,
} from '../src/lib/privateWorkspaceVault';

const cryptoApi = webcrypto as Crypto;
const passphrase = 'una frase local segura 2026';

test('vault encrypts and restores all workspace collections', async () => {
    const data: PrivateWorkspaceData = {
        version: 1,
        workLogs: [{
            id: 'w1', date: '2026-12-02', category: 'Reunión', participants: 'HR',
            hours: '', facts: 'nota privada', documents: '', nextSteps: '',
        }],
        evidence: [{
            id: 'e1', date: '2026-12-02', project: 'Alias', contribution: 'entrega',
            outcome: 'resultado', validation: 'prueba', blocker: '',
        }],
        timeEntries: [{
            id: 't1', date: '2026-12-02', project: 'Alias', activity: 'pruebas',
            minutes: 25, notes: 'nota',
        }],
    };
    const created = await createVault(passphrase, data, cryptoApi);

    assert.equal(created.envelope.format, 'devforge-private-vault');
    assert.equal(JSON.stringify(created.envelope).includes('nota privada'), false);
    assert.deepEqual((await unlockVault(passphrase, created.envelope, cryptoApi)).data, data);

    const changed = { ...data, workLogs: [] };
    const updated = await updateVault(changed, created.key, created.envelope, cryptoApi);
    assert.notEqual(updated.iv, created.envelope.iv);
    assert.deepEqual((await unlockVault(passphrase, updated, cryptoApi)).data, changed);
});

test('vault rejects wrong passwords and malformed workspace data', async () => {
    const created = await createVault(passphrase, createEmptyPrivateWorkspace(), cryptoApi);
    await assert.rejects(() => unlockVault('otra frase incorrecta', created.envelope, cryptoApi), /No se pudo abrir/u);
    await assert.rejects(
        () => createVault(passphrase, { version: 1, workLogs: [], evidence: [], timeEntries: [{ id: 'bad', minutes: -1 }] } as unknown as PrivateWorkspaceData, cryptoApi),
        /formato válido/u,
    );
});

test('legacy work logs parse without silently modifying browser storage', () => {
    const current = [{
        id: 'old-1', date: '2026-12-02', category: 'Conversación', participants: '',
        hours: '', facts: 'hecho', documents: '', nextSteps: '',
    }];
    assert.deepEqual(parseLegacyWorkLogs(JSON.stringify(current)), current);
    const migrated = parseLegacyWorkLogs(JSON.stringify({
        date: '2026-01-01', hours: '2', guard: 'mensajes', incident: 'hecho',
    }))[0];
    assert.match(migrated.id, /^migrated-\d+$/u);
    assert.deepEqual({ ...migrated, id: '' }, {
        id: '',
        date: '2026-01-01',
        category: 'Registro anterior',
        participants: '',
        hours: '2',
        facts: 'hecho\n\nGuardias o mensajes: mensajes',
        documents: '',
        nextSteps: '',
    });
    assert.throws(() => parseLegacyWorkLogs('{'), /sin cifrar/u);
});
