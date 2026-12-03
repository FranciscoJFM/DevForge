import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseV2 } from '../public/wanchinchon/engine/v2.js';
import { executeV2 } from '../public/wanchinchon/engine/runtime-v2.js';

const root = resolve(process.cwd());
const file = path => readFileSync(resolve(root, path), 'utf8');

test('Learning Experience routes and worker are present', () => {
    for (const path of [
        'src/app/wanchinchon/page.tsx',
        'src/app/wanchinchon/aprender/page.tsx',
        'src/app/wanchinchon/aprender/[slug]/page.tsx',
        'src/app/wanchinchon/docs/page.tsx',
        'src/app/wanchinchon/playground/page.tsx',
        'public/wanchinchon/wan-worker.mjs',
        'public/wanchinchon/engine/core.js',
        'public/wanchinchon/engine/v2.js',
        'public/wanchinchon/engine/runtime-v2.js',
    ]) {
        assert.ok(existsSync(resolve(root, path)), path);
    }
});

test('Worker uses version selection and real engines', () => {
    const worker = file('public/wanchinchon/wan-worker.mjs');
    assert.match(worker, /parseV2\(source,\{allowContracts:version==='0\.3'\|\|version==='0\.4'\|\|version==='0\.5',allowEncapsulation:version==='0\.4'\|\|version==='0\.5'\}\)/);
    assert.match(worker, /executeV2\(/);
    assert.match(worker, /run\(source/);
    assert.match(worker, /data\?\.version==='0\.1'/);
    assert.match(worker, /data\?\.version==='0\.3'/);
    assert.match(worker, /data\?\.version==='0\.4'/);
    assert.match(worker, /data\?\.version==='0\.5'/);
    assert.doesNotMatch(worker, /eval\(|new Function\(/);
});

test('Playground supports execution, stop, storage and export', () => {
    const playground = file('src/components/WanchinchonWorkerPlayground.tsx');
    for (const keyword of ['new Worker', 'terminate()', 'localStorage.setItem', 'new Blob', 'URL.createObjectURL', 'trace', 'variables', '0.1', '0.2', '0.3', '0.4', '0.5']) {
        assert.ok(playground.includes(keyword), keyword);
    }
});

test('0.3 contracts validate signatures and support polymorphic calls', () => {
    const source = `mundo Equipo
  contrato Hablador
    hacer saluda(mensaje: texto) -> texto
  fin
  ser Persona implementa Hablador
    rasgo nombre: texto = "Sin nombre"
    nace(nombre: texto)
      yo.nombre = nombre
    fin
    hacer saluda(texto: texto) -> texto
      devuelve "Hola, soy " + yo.nombre + ": " + texto
    fin
  fin
  hacer presentar(quien: Hablador) -> texto
    devuelve quien.saluda("equipo")
  fin
  fijo persona: Hablador = crea Persona("Luna")
  repite 2 veces
    dice presentar(persona)
  fin
fin`;

    const result = executeV2(parseV2(source, { allowContracts: true }));
    assert.equal(result.messages.join('\n'), 'Hola, soy Luna: equipo\nHola, soy Luna: equipo');
});

test('0.3 rejects missing or incompatible contract methods and invalid contract values', () => {
    const missingMethod = `mundo Prueba
  contrato Hablador
    hacer saluda() -> texto
  fin
  ser Robot implementa Hablador
  fin
fin`;
    const incompatibleMethod = `mundo Prueba
  contrato Hablador
    hacer saluda(mensaje: texto) -> texto
  fin
  ser Robot implementa Hablador
    hacer saluda(mensaje: numero) -> texto
      devuelve "no"
    fin
  fin
fin`;
    const invalidValue = `mundo Prueba
  contrato Hablador
    hacer saluda() -> texto
  fin
  fijo quien: Hablador = 7
fin`;

    assert.throws(() => parseV2(missingMethod, { allowContracts: true }), /debe implementar públicamente saluda/);
    assert.throws(() => parseV2(incompatibleMethod, { allowContracts: true }), /firma .* no coincide/);
    assert.throws(() => executeV2(parseV2(invalidValue, { allowContracts: true })), /Se esperaba Hablador/);
    assert.throws(() => parseV2(missingMethod), /requieren Wanchinchon 0\.3/);
});

test('0.2 programs remain executable without contract syntax', () => {
    const source = `mundo Compatibilidad
  hacer doble(n: numero) -> numero
    devuelve n * 2
  fin
  dice doble(6)
fin`;

    assert.equal(executeV2(parseV2(source)).messages.join('\n'), '12');
});

test('0.5 preview preserves 0.4 grammar and produces a real execution trace', () => {
    const source = `mundo Casa
  ser Niño
    rasgo feliz: logico = falso
  fin
  ser Wanchonchin
  fin
  cuando Niño pide Wanchonchin
    cambia Niño.feliz = verdadero
    dice "Wanchonchin listo"
  fin
  ocurre Niño pide Wanchonchin
fin`;

    const result = executeV2(parseV2(source, { allowContracts: true, allowEncapsulation: true }));
    assert.equal(result.messages.join('\n'), 'Wanchonchin listo');
    assert.ok(result.trace.some(entry => entry.type === 'event'));
    assert.ok(result.trace.some(entry => entry.type === 'change' && entry.trait === 'feliz'));
});

test('0.4 encapsulation hides private state and allows controlled access', () => {
    const source = `mundo Banco
  ser Cuenta
    privado rasgo saldo: numero = 0
    privado hacer montoValido(monto: numero) -> logico
      devuelve monto > 0
    fin
    hacer depositar(monto: numero) -> texto
      si yo.montoValido(monto)
        yo.saldo = yo.saldo + monto
        devuelve "Depositado"
      sino
        devuelve "Monto invalido"
      fin
    fin
    hacer consultarSaldo() -> numero
      devuelve yo.saldo
    fin
  fin
  chon cuenta = crea Cuenta()
  dice cuenta.depositar(20)
  dice cuenta.depositar(5)
  dice cuenta.depositar(-3)
  dice cuenta.consultarSaldo()
fin`;

    const ast = parseV2(source, { allowContracts: true, allowEncapsulation: true });
    const result = executeV2(ast);
    assert.equal(result.messages.join('\n'), 'Depositado\nDepositado\nMonto invalido\n25');
    assert.equal(Object.hasOwn(result.variables.cuenta, 'saldo'), false);
    const privateChanges = result.trace.filter(entry => entry.type === 'change' && entry.trait === '[privado]');
    assert.ok(privateChanges.length > 0);
    assert.ok(privateChanges.every(entry => entry.before === null && entry.after === null));
    assert.throws(() => parseV2(source, { allowContracts: true }), /requiere Wanchinchon 0\.4/);
});

test('0.4 blocks external access to private traits, methods and runtime internals', () => {
    const externalAccess = `mundo Banco
  ser Cuenta
    privado rasgo saldo: numero = 0
    privado hacer validar() -> logico
      devuelve verdadero
    fin
  fin
  chon cuenta = crea Cuenta()
  dice cuenta.saldo
fin`;
    const externalMethod = externalAccess.replace('dice cuenta.saldo', 'cuenta.validar()');
    const spoofedReceiver = externalAccess.replace('dice cuenta.saldo', `chon yo = cuenta
  dice yo.saldo`);
    const internalAccess = externalAccess.replace('dice cuenta.saldo', 'dice cuenta.__wanPrivateTraits.saldo');

    assert.throws(() => executeV2(parseV2(externalAccess, { allowContracts: true, allowEncapsulation: true })), /Rasgo privado: saldo/);
    assert.throws(() => executeV2(parseV2(externalMethod, { allowContracts: true, allowEncapsulation: true })), /Método privado: validar/);
    assert.throws(() => executeV2(parseV2(spoofedReceiver, { allowContracts: true, allowEncapsulation: true })), /Rasgo privado: saldo/);
    assert.throws(() => executeV2(parseV2(internalAccess, { allowContracts: true, allowEncapsulation: true })), /Propiedad reservada/);
});

test('0.4 private methods cannot satisfy public contract requirements', () => {
    const source = `mundo Contratos
  contrato Leible
    hacer leer() -> texto
  fin
  ser Archivo implementa Leible
    privado hacer leer() -> texto
      devuelve "secreto"
    fin
  fin
fin`;

    assert.throws(() => parseV2(source, { allowContracts: true, allowEncapsulation: true }), /debe implementar públicamente leer/);
});
