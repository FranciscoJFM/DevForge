"use client";

import { useEffect, useState } from 'react';
import { Download, Pause, Play, Trash2 } from 'lucide-react';
import PrivateWorkspaceVault from '@/components/PrivateWorkspaceVault';
import type { PrivateWorkspaceData, TimeEntry } from '@/lib/privateWorkspaceVault';
import { downloadText } from '@/lib/localDownload';

function localDate() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function formatDuration(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remaining = seconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
}

function csvCell(value: string | number) {
    const text = String(value);
    const safeText = /^[\t\r ]*[=+\-@]/u.test(text) ? `'${text}` : text;
    return `"${safeText.replaceAll('"', '""')}"`;
}

function DevTimeForm({
    data,
    save,
}: {
    data: PrivateWorkspaceData;
    save: (next: PrivateWorkspaceData) => Promise<boolean>;
}) {
    const [project, setProject] = useState('');
    const [activity, setActivity] = useState('');
    const [notes, setNotes] = useState('');
    const [manualMinutes, setManualMinutes] = useState('');
    const [startedAt, setStartedAt] = useState<number | null>(null);
    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (startedAt === null) return;
        const timer = window.setInterval(() => setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000);
        return () => window.clearInterval(timer);
    }, [startedAt]);

    async function saveEntry(minutes: number) {
        setError('');
        setNotice('');
        if (!project.trim() || !activity.trim() || !Number.isFinite(minutes) || minutes <= 0) {
            setError('Indica proyecto, actividad y una duración mayor que cero.');
            return false;
        }
        setSaving(true);
        const entry: TimeEntry = {
            id: crypto.randomUUID(),
            date: localDate(),
            project: project.trim(),
            activity: activity.trim(),
            minutes: Math.round(minutes),
            notes: notes.trim(),
        };
        try {
            if (await save({ ...data, timeEntries: [entry, ...data.timeEntries] })) {
                setNotice(`Sesión de ${entry.minutes} min cifrada y guardada.`);
                setActivity('');
                setNotes('');
                setManualMinutes('');
                return true;
            }
            return false;
        } finally {
            setSaving(false);
        }
    }

    async function stopTimer() {
        if (startedAt === null) return;
        const minutes = Math.max(1, Math.round((Date.now() - startedAt) / 60_000));
        if (await saveEntry(minutes)) {
            setStartedAt(null);
            setElapsedSeconds(0);
        }
    }

    async function removeEntry(id: string) {
        if (!window.confirm('¿Borrar este registro de tiempo?')) return;
        if (await save({ ...data, timeEntries: data.timeEntries.filter(item => item.id !== id) })) {
            setNotice('Registro de tiempo borrado.');
        }
    }

    function exportCsv() {
        const lines = [
            ['Fecha', 'Proyecto', 'Actividad', 'Minutos', 'Notas'].map(csvCell).join(','),
            ...data.timeEntries.map(item => [item.date, item.project, item.activity, item.minutes, item.notes].map(csvCell).join(',')),
        ];
        try {
            downloadText('devforge-tiempo.csv', lines.join('\n'), 'text/csv;charset=utf-8');
            setNotice('CSV descargado. El archivo no está cifrado; revísalo antes de compartirlo.');
        } catch {
            setError('No se pudo descargar el registro.');
        }
    }

    return (
        <section className="panel mt-5 p-5 md:p-7" aria-labelledby="devtime-title">
            <header>
                <h2 id="devtime-title" className="text-2xl font-bold">Registra tiempo sin vigilancia</h2>
                <p className="subtle mt-2">El temporizador solo corre en esta pestaña. No monitorea actividad, teclado ni aplicaciones; cada registro requiere que tú lo guardes.</p>
                <p className="subtle mt-1 text-sm">El tiempo activo permanece en memoria hasta que lo detengas y guardes; bloquea la bóveda después de terminar la sesión.</p>
            </header>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
                <label><span className="mb-2 block font-semibold">Proyecto o alias</span><input className="field" maxLength={100} disabled={startedAt !== null} value={project} onChange={event => setProject(event.target.value)} placeholder="Ej.: Proyecto personal" /></label>
                <label><span className="mb-2 block font-semibold">Actividad</span><input className="field" maxLength={150} disabled={startedAt !== null} value={activity} onChange={event => setActivity(event.target.value)} placeholder="Ej.: pruebas de integración" /></label>
                <label className="md:col-span-2"><span className="mb-2 block font-semibold">Nota opcional</span><textarea className="field min-h-20" maxLength={1000} disabled={startedAt !== null} value={notes} onChange={event => setNotes(event.target.value)} placeholder="No incluyas datos confidenciales." /></label>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
                {startedAt === null
                    ? <button className="btn-primary" type="button" onClick={() => { setError(''); setStartedAt(Date.now()); }} disabled={!project.trim() || !activity.trim()}><Play size={16} aria-hidden="true" /> Iniciar temporizador</button>
                    : <button className="btn-primary" type="button" onClick={stopTimer} disabled={saving}><Pause size={16} aria-hidden="true" /> {saving ? 'Guardando…' : 'Detener y guardar'}</button>}
                <output className="rounded-lg border border-[color:var(--line)] px-4 py-2 font-mono text-xl" aria-live="off">{formatDuration(elapsedSeconds)}</output>
                <label className="flex items-center gap-2"><span className="font-semibold">Minutos manuales</span><input className="field w-28" type="number" min="1" step="1" value={manualMinutes} onChange={event => setManualMinutes(event.target.value)} /></label>
                <button className="btn-secondary" type="button" onClick={() => void saveEntry(Number(manualMinutes))} disabled={saving || startedAt !== null}>{saving ? 'Cifrando…' : 'Guardar tiempo manual'}</button>
            </div>
            {notice && <p className="subtle mt-3" role="status">{notice}</p>}
            {error && <p className="mt-3 text-red-200" role="alert">{error}</p>}
            <section className="mt-7 border-t border-[color:var(--line)] pt-5" aria-labelledby="devtime-list-title">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div><h3 id="devtime-list-title" className="text-lg font-bold">Tiempo registrado ({data.timeEntries.length})</h3><p className="subtle text-sm">Total: {data.timeEntries.reduce((total, item) => total + item.minutes, 0)} minutos.</p></div>
                    <button className="btn-secondary" type="button" onClick={exportCsv} disabled={!data.timeEntries.length}><Download size={16} aria-hidden="true" /> Exportar CSV</button>
                </div>
                {data.timeEntries.length ? <ul className="mt-4 grid gap-3">
                    {data.timeEntries.map(item => <li className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[color:var(--line)] p-4" key={item.id}>
                        <div><p className="font-bold">{item.project} · {item.minutes} min</p><p className="subtle text-sm">{item.date} · {item.activity}</p>{item.notes && <p className="subtle mt-2 whitespace-pre-wrap text-sm">{item.notes}</p>}</div>
                        <button className="btn-secondary" type="button" onClick={() => removeEntry(item.id)} aria-label={`Borrar registro de ${item.project}`}><Trash2 size={16} aria-hidden="true" /> Borrar</button>
                    </li>)}
                </ul> : <p className="subtle mt-3">Aún no hay tiempo registrado.</p>}
            </section>
        </section>
    );
}

export default function DevTimeWorkspace() {
    return <PrivateWorkspaceVault>{workspace => <DevTimeForm {...workspace} />}</PrivateWorkspaceVault>;
}
