export type WanchinchonTraceEntry = { type: string; detail?: unknown; line?: unknown; [key: string]: unknown };

export function explainWanchinchonTrace(trace: WanchinchonTraceEntry[]) {
    return trace.map(entry => {
        if (entry.type === 'event') return `Ocurrió el suceso: ${String(entry.event ?? entry.detail)}.`;
        if (entry.type === 'change') {
            const subject = [entry.entity, entry.trait].filter(Boolean).join('.');
            if (entry.detail) return `Cambió el estado: ${String(entry.detail)}.`;
            if (entry.trait === '[privado]') return `Cambió un rasgo privado de ${String(entry.entity ?? 'un ser')}; sus valores se ocultaron.`;
            return `Cambió ${subject || 'el estado'}: ${String(entry.before)} → ${String(entry.after)}.`;
        }
        if (entry.type === 'condition') return `Se evaluó una condición: ${entry.passed === true || entry.detail === 'sí' ? 'la rama si se ejecutó' : 'la rama sino se ejecutó'}.`;
        if (entry.type === 'declare') return `Se declaró una variable o constante: ${String(entry.detail)}.`;
        if (entry.type === 'message') return `El programa mostró: ${String(entry.value ?? entry.detail)}.`;
        if (entry.type === 'emit') return `Se emitió el suceso: ${String(entry.event ?? entry.detail)}.`;
        if (entry.type === 'call') return `Se llamó a una función: ${String(entry.detail)}.`;
        if (entry.type === 'move') return `Se movió ${String(entry.entity ?? 'una entidad')} de ${String(entry.from)} a ${String(entry.to)}.`;
        return `Ejecución: ${entry.type}.`;
    });
}
