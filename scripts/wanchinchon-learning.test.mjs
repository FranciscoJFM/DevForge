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
        'docs/wanchinchon-0.6.md',
        'docs/wanchinchon-0.7.md',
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
    assert.match(worker, /allowContracts:\['0\.3','0\.4','0\.5','0\.6','0\.7'\]\.includes\(version\)/);
    assert.match(worker, /allowEncapsulation:\['0\.4','0\.5','0\.6','0\.7'\]\.includes\(version\)/);
    assert.match(worker, /strictSymbols:\['0\.5','0\.6','0\.7'\]\.includes\(version\),allowControlFlow:\['0\.6','0\.7'\]\.includes\(version\),allowCharacters:\['0\.6','0\.7'\]\.includes\(version\),allowCollections:version==='0\.7'/);
    assert.match(worker, /executeV2\(/);
    assert.match(worker, /run\(source/);
    assert.match(worker, /data\?\.version==='0\.1'/);
    assert.match(worker, /data\?\.version==='0\.3'/);
    assert.match(worker, /data\?\.version==='0\.4'/);
    assert.match(worker, /data\?\.version==='0\.5'/);
    assert.match(worker, /data\?\.version==='0\.6'/);
    assert.match(worker, /data\?\.version==='0\.7'/);
    assert.doesNotMatch(worker, /eval\(|new Function\(/);
});

test('Playground supports execution, stop, storage and export', () => {
    const playground = file('src/components/WanchinchonWorkerPlayground.tsx');
    for (const keyword of ['new Worker', 'terminate()', 'localStorage.setItem', 'new Blob', 'URL.createObjectURL', 'trace', 'variables', '0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7']) {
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

test('Text concatenation converts numeric values consistently', () => {
    const source = `mundo Salida
  fijo resultado: numero = 12
  dice "Resultado: " + resultado
fin`;

    assert.equal(executeV2(parseV2(source)).messages.join('\n'), 'Resultado: 12');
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

test('0.5 statically checks symbols while preserving 0.4 parsing behavior', () => {
    const unresolved = `mundo Prueba
  dice fantasma
fin`;

    assert.doesNotThrow(() => parseV2(unresolved, { allowContracts: true, allowEncapsulation: true }));
    assert.throws(() => parseV2(unresolved, { strictSymbols: true }), /Línea 2, columna 1: Símbolo desconocido: fantasma/);

    const unknownEntity = `mundo Prueba
  fijo ser = crea Fantasma()
fin`;
    assert.throws(() => parseV2(unknownEntity, { strictSymbols: true }), /Línea 2, columna 1: Ser inexistente: Fantasma/);

    const blockLocal = `mundo Ambito
  si verdadero
    chon temporal = 1
  fin
  dice temporal
fin`;
    assert.throws(() => parseV2(blockLocal, { strictSymbols: true }), /Línea 5, columna 1: Símbolo desconocido: temporal/);
});

test('0.5 symbol analysis respects functions and event-visible globals', () => {
    const source = `mundo Eventos
  ser Sensor
  fin
  ser Luz
  fin
  hacer duplicar(valor: numero) -> numero
    chon resultado: numero = valor * 2
    devuelve resultado
  fin
  cuando Sensor revisa Luz
    dice total
  fin
  chon total: numero = duplicar(4)
  ocurre Sensor revisa Luz
fin`;

    const ast = parseV2(source, { strictSymbols: true });
    assert.equal(executeV2(ast).messages.join('\n'), '8');

    const isolatedFunction = `mundo Aislado
  hacer leer() -> texto
    devuelve titulo
  fin
  chon titulo: texto = "no global"
fin`;
    assert.throws(() => parseV2(isolatedFunction, { strictSymbols: true }), /Línea 3, columna 1: Símbolo desconocido: titulo/);
});

test('0.6 adds bounded for/while loops, loop control and Unicode scalar characters', () => {
    const source = `mundo Control
  para indice desde 1 hasta 3
    dice indice
  fin
  para descenso desde 3 hasta 1 paso -1
    dice descenso
  fin
  chon contador: numero = 0
  mientras contador < 5
    cambia contador = contador + 1
    si contador == 2
      continua
    fin
    si contador == 4
      rompe
    fin
    dice contador
  fin
  fijo letra: caracter = 'ñ'
  fijo cohete: caracter = '\\u{1F680}'
  fijo coheteAlterno: caracter = '\\uD83D\\uDE80'
  dice letra
  dice cohete
  dice coheteAlterno
fin`;
    const options = { allowContracts: true, allowEncapsulation: true, strictSymbols: true, allowControlFlow: true, allowCharacters: true };
    const result = executeV2(parseV2(source, options));

    assert.equal(result.messages.join('\n'), '1\n2\n3\n3\n2\n1\n1\n3\nñ\n🚀\n🚀');
});

test('0.6 rejects invalid characters, reserved identifiers and loop control outside loops', () => {
    const options = { strictSymbols: true, allowControlFlow: true, allowCharacters: true };
    const invalidCharacter = `mundo Caracter
  fijo letra: caracter = 'ab'
fin`;
    const surrogate = `mundo Caracter
  fijo letra: caracter = '\\u{D800}'
fin`;
    const reservedName = `mundo Reservas
  chon mientras = 1
fin`;
    const outsideLoop = `mundo Control
  rompe
fin`;
    const zeroStep = `mundo Control
  para indice desde 1 hasta 3 paso 0
    dice indice
  fin
fin`;
    const infiniteLoop = `mundo Control
  mientras verdadero
    dice "sigue"
  fin
fin`;
    const escapedLoopVariable = `mundo Control
  para indice desde 1 hasta 1
    dice indice
  fin
  dice indice
fin`;

    assert.throws(() => parseV2(invalidCharacter, options), /exactamente un punto Unicode/);
    assert.throws(() => parseV2(surrogate, options), /punto Unicode valido/);
    assert.throws(() => parseV2(invalidCharacter, { strictSymbols: true }), /requieren Wanchinchon 0\.6/);
    assert.throws(() => parseV2(reservedName, options), /Palabra reservada: mientras/);
    assert.throws(() => parseV2(outsideLoop, options), /rompe.*solo puede usarse dentro de un bucle/);
    assert.throws(() => executeV2(parseV2(zeroStep, options)), /paso distinto de 0/);
    assert.throws(() => executeV2(parseV2(infiniteLoop, options), { maxSteps: 40 }), /Límite de pasos excedido/);
    assert.throws(() => parseV2(escapedLoopVariable, options), /Símbolo desconocido: indice/);
    assert.doesNotThrow(() => parseV2(reservedName, { strictSymbols: true }));
});

test('0.7 supports safe integers, dynamic lists, indexing and bounded mutation', () => {
    const source = `mundo Colecciones
  hacer duplicar(valor: entero) -> entero
    devuelve valor * 2
  fin
  fijo cantidad: entero = duplicar(3)
  chon datos: lista = [4, "cinco", verdadero]
  fijo grupo: lista = []
  grupo.agrega(cantidad)
  dice cantidad
  dice datos[0]
  dice datos.longitud
  datos.agrega(6)
  cambia datos[1] = "cinco!"
  dice datos.quita(0)
  dice datos[1]
  dice datos.longitud
  dice grupo[0]
  chon anidados: lista = [[1], [2, 3]]
  dice anidados[1][0]
fin`;
    const options = { allowContracts: true, allowEncapsulation: true, strictSymbols: true, allowCollections: true };
    const ast = parseV2(source, options);
    const result = executeV2(ast);

    assert.equal(ast.version, 7);
    assert.equal(result.messages.join('\n'), '6\n4\n3\n4\ntrue\n3\n6\n2');
    assert.ok(result.trace.some(entry => entry.type === 'change' && entry.entity === 'lista'));
});

test('0.7 rejects unsafe integer values, invalid indexes and circular lists', () => {
    const options = { strictSymbols: true, allowCollections: true };
    const decimalAsInteger = `mundo Enteros
  fijo cantidad: entero = 1.5
fin`;
    const invalidIndex = `mundo Indices
  fijo datos: lista = [1]
  dice datos[1]
fin`;
    const fractionalIndex = `mundo Indices
  fijo datos: lista = [1]
  dice datos[0.5]
fin`;
    const circular = `mundo Ciclo
  chon datos: lista = []
  datos.agrega(datos)
fin`;
    const indirectCircular = `mundo Ciclo
  chon primera: lista = []
  chon segunda: lista = [primera]
  primera.agrega(segunda)
fin`;
    const circularBeing = `mundo Ciclo
  ser Caja
    rasgo datos: lista = []
  fin
  chon datos: lista = []
  chon caja = crea Caja()
  datos.agrega(caja)
  cambia caja.datos = datos
fin`;
    const reservedName = `mundo Reservas
  chon entero = 1
fin`;
    const tooManyItems = `mundo Capacidad
  fijo datos: lista = [${Array.from({ length: 10001 }, () => '0').join(',')}]
fin`;
    const oldVersionList = `mundo Anterior
  fijo datos: lista = []
fin`;
    const oldVersionIdentifiers = `mundo Anterior
  chon entero = 4
  chon lista = 5
  dice entero + lista
fin`;
    const options06 = { strictSymbols: true, allowControlFlow: true, allowCharacters: true };

    assert.throws(() => executeV2(parseV2(decimalAsInteger, options)), /Se esperaba entero/);
    assert.throws(() => executeV2(parseV2(invalidIndex, options)), /Índice de lista fuera de rango/);
    assert.throws(() => executeV2(parseV2(fractionalIndex, options)), /Índice de lista fuera de rango/);
    assert.throws(() => executeV2(parseV2(circular, options)), /referencia circular/);
    assert.throws(() => executeV2(parseV2(indirectCircular, options)), /referencia circular/);
    assert.throws(() => executeV2(parseV2(circularBeing, options)), /referencia circular/);
    assert.throws(() => executeV2(parseV2(tooManyItems, options)), /más de 10000 elementos/);
    assert.throws(() => parseV2(reservedName, options), /Palabra reservada: entero/);
    assert.throws(() => parseV2(oldVersionList, options06), /requieren Wanchinchon 0\.7/);
    assert.doesNotThrow(() => parseV2(oldVersionIdentifiers, options06));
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
