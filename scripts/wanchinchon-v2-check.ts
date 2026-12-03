import { parseV2, runV2 } from '../src/lib/wanchinchon-v2';
import { explainWanchinchonTrace } from '../src/lib/wanchinchonExplain';
import { wanchinchonLessons } from '../src/lib/wanchinchonLessons';
import { parseV2 as parseWorkerV2 } from '../public/wanchinchon/engine/v2.js';
import { executeV2 as executeWorkerV2 } from '../public/wanchinchon/engine/runtime-v2.js';

const source = `mundo Familia
  ser Persona
    rasgo nombre: texto = "Sin nombre"
    rasgo edad: numero = 0
    nace(nombre: texto, edad: numero)
      yo.nombre = nombre
      yo.edad = edad
    fin
    hacer saluda() -> texto
      devuelve "Hola, soy " + yo.nombre
    fin
  fin
  hacer doble(n: numero) -> numero
    devuelve n * 2
  fin
  chon hijo = crea Persona("Luna", 8)
  dice hijo.saluda()
  dice doble(hijo.edad)
  si hijo.edad >= 8
    dice "Edad suficiente"
  sino
    dice "Edad menor"
  fin
fin`;

const result = runV2(parseV2(source));
if (result.messages.join('|') !== 'Hola, soy Luna|16|Edad suficiente') {
    throw new Error(`Resultado inesperado: ${JSON.stringify(result.messages)}`);
}

const sumSource = `mundo Calculadora
  hacer suma(a: numero, b: numero) -> numero
    devuelve a + b
  fin
  fijo resultado: numero = suma(7, 5)
  dice "Resultado: " + resultado
fin`;
const sumResult = runV2(parseV2(sumSource));
if (sumResult.messages.join('|') !== 'Resultado: 12') {
    throw new Error(`Suma inesperada: ${JSON.stringify(sumResult.messages)}`);
}
const explanations = explainWanchinchonTrace(result.trace);
if (!explanations.some(message => message.startsWith('Cambió el estado: '))) {
    throw new Error(`La traza no explicó los cambios del programa: ${JSON.stringify(explanations)}`);
}
const workerOptions = {
    allowContracts: true,
    allowEncapsulation: true,
    strictSymbols: true,
    allowControlFlow: true,
    allowCharacters: true,
    allowCollections: true,
};
for (const lesson of wanchinchonLessons) {
    const lessonResult = executeWorkerV2(parseWorkerV2(lesson.code, workerOptions));
    if (lessonResult.messages.join('\n') !== lesson.expected) {
        throw new Error(`La lección ${lesson.slug} falló en Wanchinchon 0.6: ${JSON.stringify(lessonResult.messages)}`);
    }
}
console.log(JSON.stringify(result.messages));
console.log(JSON.stringify(sumResult.messages));
console.log(`${wanchinchonLessons.length} lecciones aprobadas con Wanchinchon 0.7`);
