"use client";

import { useState } from 'react';
import { Check, Copy, Trash2 } from 'lucide-react';
import PrivateWorkspaceVault from '@/components/PrivateWorkspaceVault';
import type { PrivateWorkspaceData, WorkLog } from '@/lib/privateWorkspaceVault';

const emptyLog: Omit<WorkLog, 'id'> = {
    date: '',
    category: 'Conversación laboral',
    participants: '',
    hours: '',
    facts: '',
    documents: '',
    nextSteps: '',
};

const meetingChecklist = [
    {
        title: 'Antes',
        items: [
            'Anota qué necesitas aclarar y lleva tus preguntas.',
            'Prepara documentos personales a los que tengas derecho de acceso.',
            'Si te presentan un documento, puedes pedir una copia y tiempo para revisarlo.',
        ],
    },
    {
        title: 'Durante',
        items: [
            'Registra hechos, fechas, propuestas y respuestas con tus propias palabras.',
            'Pregunta cuál es la decisión, su fecha efectiva y qué opciones tienes.',
            'Pide copia y desglose de cualquier propuesta, además de quién dará seguimiento.',
        ],
    },
    {
        title: 'Después',
        items: [
            'Anota los acuerdos, pendientes, responsables y fechas.',
            'Busca orientación laboral independiente si no entiendes un documento o una propuesta.',
            'No guardes código, datos de clientes ni archivos confidenciales de la empresa.',
        ],
    },
];

function DevProtectForm({
    data,
    save,
}: {
    data: PrivateWorkspaceData;
    save: (next: PrivateWorkspaceData) => Promise<boolean>;
}) {
    const [log, setLog] = useState(emptyLog);
    const [style, setStyle] = useState('Colaborativo');
    const [situation, setSituation] = useState('');
    const [copied, setCopied] = useState(false);
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState('');
    const [feedbackError, setFeedbackError] = useState('');

    async function saveLog() {
        setFeedbackError('');
        setNotice('');
        if (!log.facts.trim()) {
            setFeedbackError('Describe al menos los hechos principales antes de guardar.');
            return;
        }
        setSaving(true);
        const entry: WorkLog = { ...log, id: crypto.randomUUID() };
        try {
            if (await save({ ...data, workLogs: [entry, ...data.workLogs] })) {
                setLog(emptyLog);
                setNotice('Entrada cifrada y guardada en este navegador.');
            }
        } finally {
            setSaving(false);
        }
    }

    async function removeLog(id: string) {
        if (!window.confirm('¿Borrar esta entrada de la bitácora?')) return;
        if (await save({ ...data, workLogs: data.workLogs.filter(entry => entry.id !== id) })) {
            setNotice('Entrada borrada de la bóveda.');
        }
    }

    async function clearLogs() {
        if (!window.confirm('¿Borrar todas las entradas laborales de la bóveda? Esta acción no se puede deshacer.')) return;
        if (await save({ ...data, workLogs: [] })) setNotice('Se borraron las entradas laborales.');
    }

    const response = style === 'Firme'
        ? 'Entiendo la urgencia. Para evaluar la solicitud necesitamos confirmar el alcance, las dependencias y qué trabajo se pospone. Propongo acordar una decisión concreta, una persona responsable y una fecha de seguimiento.'
        : style === 'Formal'
            ? 'Solicito que revisemos por escrito el alcance, la prioridad y las condiciones de esta solicitud. Registraré el acuerdo alcanzado y haré seguimiento en la fecha acordada.'
            : 'Entiendo la urgencia de esta entrega. Para definir una solución viable, revisemos el alcance, las dependencias y qué prioridad quedaría pendiente. Propongo acordar una fecha, responsable y criterio de aceptación.';

    async function copyResponse() {
        try {
            await navigator.clipboard.writeText(situation ? `${response}\n\nContexto: ${situation}` : response);
            setCopied(true);
            setNotice('Respuesta copiada.');
            window.setTimeout(() => setCopied(false), 1800);
        } catch {
            setFeedbackError('No se pudo copiar. Selecciona y copia el texto manualmente.');
        }
    }

    return (
        <section className="devprotect-workspace panel mt-5 p-5 md:p-7" aria-labelledby="devprotect-title">
            <h2 id="devprotect-title" className="text-2xl font-bold">DevProtect: preparación y bitácora laboral</h2>
            <p className="subtle mt-2">
                Tus notas se cifran en este navegador y no se envían a un servidor. Evita guardar datos médicos, contraseñas, nombres completos innecesarios, información de clientes o secretos de la empresa.
            </p>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
                {meetingChecklist.map(section => (
                    <article className="rounded-xl border border-[color:var(--line)] p-4" key={section.title}>
                        <h3 className="font-bold">{section.title}</h3>
                        <ul className="subtle mt-2 list-disc space-y-2 pl-5 text-sm">
                            {section.items.map(item => <li key={item}>{item}</li>)}
                        </ul>
                    </article>
                ))}
            </div>

            <div className="mt-6 grid gap-5 lg:grid-cols-2">
                <div>
                    <h3 className="text-lg font-bold">Añadir una nota a la bitácora</h3>
                    <p className="subtle mt-1 text-sm">Registra hechos que recuerdes; distingue lo que se dijo de lo que quedó pendiente de confirmar.</p>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <label>
                            <span className="mb-2 block font-semibold">Fecha</span>
                            <input className="field" type="date" value={log.date} onChange={event => setLog(current => ({ ...current, date: event.target.value }))} />
                        </label>
                        <label>
                            <span className="mb-2 block font-semibold">Tema</span>
                            <select className="field" value={log.category} onChange={event => setLog(current => ({ ...current, category: event.target.value }))}>
                                <option>Conversación laboral</option>
                                <option>Reasignación o continuidad</option>
                                <option>Fin de proyecto o disponibilidad</option>
                                <option>Posible terminación</option>
                                <option>Cambio de condiciones</option>
                                <option>Jornada u horas adicionales</option>
                            </select>
                        </label>
                        <label>
                            <span className="mb-2 block font-semibold">Personas o roles presentes (mejor usa roles)</span>
                            <input className="field" maxLength={300} value={log.participants} onChange={event => setLog(current => ({ ...current, participants: event.target.value }))} placeholder="Ej.: Recursos Humanos, líder" />
                        </label>
                        <label>
                            <span className="mb-2 block font-semibold">Horas adicionales (si aplica)</span>
                            <input className="field" type="number" min="0" step="0.25" value={log.hours} onChange={event => setLog(current => ({ ...current, hours: event.target.value }))} />
                        </label>
                    </div>
                    <label className="mt-3 block">
                        <span className="mb-2 block font-semibold">Hechos y palabras que recuerdas</span>
                        <textarea className="field min-h-28" maxLength={5000} required value={log.facts} onChange={event => setLog(current => ({ ...current, facts: event.target.value }))} placeholder="¿Qué se comunicó? ¿Qué quedó sin confirmar?" />
                    </label>
                    <label className="mt-3 block">
                        <span className="mb-2 block font-semibold">Documentos ofrecidos o pendientes</span>
                        <textarea className="field min-h-20" maxLength={2000} value={log.documents} onChange={event => setLog(current => ({ ...current, documents: event.target.value }))} />
                    </label>
                    <label className="mt-3 block">
                        <span className="mb-2 block font-semibold">Acuerdos y próximos pasos</span>
                        <textarea className="field min-h-20" maxLength={2000} value={log.nextSteps} onChange={event => setLog(current => ({ ...current, nextSteps: event.target.value }))} placeholder="Incluye responsables y fechas si los conoces." />
                    </label>
                    <button type="button" className="btn-primary mt-4" onClick={saveLog} disabled={saving}>{saving ? 'Cifrando…' : 'Guardar entrada'}</button>
                </div>

                <div>
                    <h3 className="text-lg font-bold">Prepara qué decir</h3>
                    <label className="mt-4 block">
                        <span className="mb-2 block font-semibold">Estilo de respuesta</span>
                        <select className="field" value={style} onChange={event => setStyle(event.target.value)}>
                            <option>Colaborativo</option>
                            <option>Firme</option>
                            <option>Formal</option>
                        </select>
                    </label>
                    <label className="mt-3 block">
                        <span className="mb-2 block font-semibold">Contexto (opcional; no se guarda)</span>
                        <textarea className="field min-h-24" value={situation} onChange={event => setSituation(event.target.value)} placeholder="Ejemplo: quiero pedir que me expliquen las opciones..." />
                    </label>
                    <pre className="field mt-4 min-h-36 whitespace-pre-wrap text-sm" aria-live="polite"><code>{situation ? `${response}\n\nContexto: ${situation}` : response}</code></pre>
                    <button type="button" className="btn-secondary mt-3" onClick={copyResponse}>{copied ? <><Check size={16} /> Copiado</> : <><Copy size={16} /> Copiar respuesta</>}</button>
                </div>
            </div>

            <section className="mt-7 border-t border-[color:var(--line)] pt-5" aria-labelledby="devprotect-log-title">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 id="devprotect-log-title" className="text-lg font-bold">Entradas guardadas ({data.workLogs.length})</h3>
                        <p className="subtle mt-1 text-sm">Se conservan cifradas hasta que bloquees o borres la bóveda.</p>
                    </div>
                    {data.workLogs.length > 0 && <button type="button" className="btn-secondary" onClick={clearLogs}><Trash2 size={16} /> Borrar todas</button>}
                </div>
                {data.workLogs.length > 0 ? (
                    <ul className="mt-4 space-y-3">
                        {data.workLogs.map(entry => (
                            <li className="rounded-xl border border-[color:var(--line)] p-4" key={entry.id}>
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <p className="font-semibold">{entry.category} · {entry.date || 'Sin fecha'}</p>
                                        {entry.participants && <p className="subtle mt-1 text-sm">Presentes: {entry.participants}</p>}
                                        {entry.hours && <p className="subtle mt-1 text-sm">Horas adicionales registradas: {entry.hours}</p>}
                                    </div>
                                    <button type="button" className="btn-secondary" onClick={() => removeLog(entry.id)} aria-label={`Borrar entrada: ${entry.category}, ${entry.date || 'sin fecha'}`}><Trash2 size={16} /> Borrar entrada</button>
                                </div>
                                <p className="mt-3 whitespace-pre-wrap text-sm">{entry.facts}</p>
                                {entry.documents && <p className="subtle mt-2 whitespace-pre-wrap text-sm"><strong>Documentos:</strong> {entry.documents}</p>}
                                {entry.nextSteps && <p className="subtle mt-2 whitespace-pre-wrap text-sm"><strong>Próximos pasos:</strong> {entry.nextSteps}</p>}
                            </li>
                        ))}
                    </ul>
                ) : <p className="subtle mt-4">Todavía no hay entradas guardadas.</p>}
            </section>

            {notice && <p className="subtle mt-4" role="status">{notice}</p>}
            {feedbackError && <p className="mt-4 text-red-200" role="alert">{feedbackError}</p>}
            <p className="subtle mt-4 text-sm">
                Orientación general, no asesoría jurídica. Las reglas dependen del país y de los hechos; consulta una fuente oficial o asesoría laboral independiente antes de tomar decisiones.
            </p>
        </section>
    );
}

export default function DevProtectWorkspace() {
    return <PrivateWorkspaceVault>{workspace => <DevProtectForm {...workspace} />}</PrivateWorkspaceVault>;
}
