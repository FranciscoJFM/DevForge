import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    createEmptyDevHubState,
    isSafeDevHubPath,
    isSafeDevHubRepositoryUrl,
    parseDevHubState,
    parseSavedDevHubLinks,
} from '../src/lib/devHubStore';

test('DevHub state starts empty and round-trips valid local projects and tasks', () => {
    const state = createEmptyDevHubState();
    assert.deepEqual(parseDevHubState(null), state);

    const saved = {
        version: 1,
        projects: [{
            id: 'project-1',
            name: 'Mi proyecto',
            summary: 'Siguiente paso',
            repository: 'https://github.com/example/project',
            createdAt: '2026-12-02T12:00:00.000Z',
        }],
        tasks: [{
            id: 'task-1',
            title: 'Revisar las pruebas',
            href: '/academia',
            completed: false,
            createdAt: '2026-12-02T12:00:00.000Z',
        }],
    };

    assert.deepEqual(parseDevHubState(JSON.stringify(saved)), saved);
});

test('DevHub rejects malformed data and unsafe links', () => {
    assert.throws(() => parseDevHubState('{'), /no se pueden leer/u);
    assert.throws(() => parseDevHubState(JSON.stringify({
        version: 1,
        projects: [],
        tasks: [{ id: 'x', title: 'Abrir', href: '//example.com', completed: false, createdAt: '' }],
    })), /formato incompatible/u);
    assert.equal(isSafeDevHubPath('javascript:alert(1)'), false);
    assert.equal(isSafeDevHubPath('//example.com'), false);
    assert.equal(isSafeDevHubPath('/foo\\bar'), false);
    assert.equal(isSafeDevHubPath('/foo\nbar'), false);
    assert.equal(isSafeDevHubPath('/wanchinchon/playground'), true);
    assert.equal(isSafeDevHubRepositoryUrl('http://github.com/example/project'), false);
    assert.equal(isSafeDevHubRepositoryUrl('https://user:pass@example.com/project'), false);
    assert.equal(isSafeDevHubRepositoryUrl('https://github.com/example/project'), true);
});

test('saved search links are validated, deduplicated and bounded to local paths', () => {
    assert.deepEqual(parseSavedDevHubLinks(JSON.stringify(['/academia', '/academia', '/devhub'])), ['/academia', '/devhub']);
    assert.throws(() => parseSavedDevHubLinks(JSON.stringify(['/academia', 'https://example.com'])), /formato no compatible/u);
    assert.throws(() => parseSavedDevHubLinks('{'), /No se pudieron leer/u);
});
