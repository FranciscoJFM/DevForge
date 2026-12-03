"use client";

import { useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import PrivateWorkspaceVault from '@/components/PrivateWorkspaceVault';
import type { EvidenceEntry, PrivateWorkspaceData } from '@/lib/privateWorkspaceVault';
import { downloadText } from '@/lib/localDownload';

function todayLocal() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function DevEvidenceForm({
    data,
    save,
}: {
    data: PrivateWorkspaceData;
    save: (next: PrivateWorkspaceData) => Promise<boolean>;
}) {
    const [entry, setEntry] = useState({
        date: todayLocal(),
        project: '',
        contribution: '',
        outcome: '',
        validation: '',
        blocker: '',
    });
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');

    async function addEntry() {
        setError('');
        setNotice('');
        if (!entry.project.trim() || !entry.contribution.trim()) {
            setError('Indica un proyecto —puede ser un alias— y tu contribución concreta.');
            return;
        }
        setSaving(true);
        const record: EvidenceEntry = {
            ...entry,
            project: entry.project.trim(),
            contribution: entry.contribution.trim(),
            id: crypto.randomUUID(),
        };
        try {
            if (await save({ ...data, evidence: [record, ...data.evidence] })) {
                setEntry({ ...entry, contribution: '', outcome: '', validation: '', blocker: '' });
                setNotice('Evidencia guardada cifrada en este navegador.');
            }
        } finally {
            setSaving(false);
        }
    }

    async function removeEntry(id: string) {
        if (!window.confirm('¿Borrar esta evidencia de la bóveda?')) return;
        if (await save({ ...data, evidence: data.evidence.filter(item => item.id !== id) })) {
            setNotice('Evidencia borrada.');
        }
    }

    function exportSummary() {
        const lines = [
            '# Registro de evidencia profesional',
            '',
            'Revisa y anonimiza este archivo antes de compartirlo. La descarga no está cifrada.',
            '',
            ...data.evidence.flatMap((item, index) => [
                `## ${index + 1}. ${item.project} — ${item.date || 'Sin fecha'}`,
                '',
                `- Contribución: ${item.contribution}`,
                `- Resultado: ${item.outcome || 'No indicado'}`,
                `- Validación: ${item.validation || 'No indicada'}`,
                `- Bloqueos: ${item.blocker || 'Ninguno indicado'}`,
                '',
            ]),
        ];
        try {
            downloadText('devforge-evidencia-profesional.md', lines.join('\n'));
            setNotice('Resumen descargado. El archivo no está cifrado; revísalo antes de compartirlo.');
        } catch {
            setError('No se pudo descargar el resumen.');
        }
    }

    return (
        <section className="panel mt-5 p-5 md:p-7" aria-labelledby="evidence-form-title">
            <header>
                <h2 id="evidence-form-title" className="text-2xl font-bold">Registra una contribución verificable</h2>
                <p className="subtle mt-2">Usa alias y resultados propios. No pegues código, tickets, datos de clientes ni material confidencial de tu empresa.</p>
            </header>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
                <label><span className="mb-2 block font-semibold">Fecha</span><input className="field" type="date" value={entry.date} onChange={event => setEntry({ ...entry, date: event.target.value })} /></label>
                <label><span className="mb-2 block font-semibold">Proyecto o alias</span><input className="field" maxLength={100} value={entry.project} onChange={event => setEntry({ ...entry, project: event.target.value })} placeholder="Ej.: Integración de pagos" /></label>
                <label className="md:col-span-2"><span className="mb-2 block font-semibold">¿Qué hiciste?</span><textarea className="field min-h-24" maxLength={3000} value={entry.contribution} onChange={event => setEntry({ ...entry, contribution: event.target.value })} placeholder="Describe tu responsabilidad concreta, sin nombres ni datos internos." /></label>
                <label><span className="mb-2 block font-semibold">Resultado observable</span><textarea className="field min-h-24" maxLength={1500} value={entry.outcome} onChange={event => setEntry({ ...entry, outcome: event.target.value })} placeholder="Ej.: reduje pasos manuales de 5 a 2." /></label>
                <label><span className="mb-2 block font-semibold">Cómo lo validaste</span><textarea className="field min-h-24" maxLength={1500} value={entry.validation} onChange={event => setEntry({ ...entry, validation: event.target.value })} placeholder="Ej.: 24 pruebas ficticias aprobadas." /></label>
                <label className="md:col-span-2"><span className="mb-2 block font-semibold">Bloqueos o dependencias (opcional)</span><textarea className="field min-h-20" maxLength={1500} value={entry.blocker} onChange={event => setEntry({ ...entry, blocker: event.target.value })} placeholder="Describe el bloqueo de forma neutral y sin atribuir intenciones." /></label>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
                <button className="btn-primary" type="button" onClick={addEntry} disabled={saving}>{saving ? 'Cifrando…' : 'Guardar evidencia'}</button>
                <button className="btn-secondary" type="button" onClick={exportSummary} disabled={!data.evidence.length}><Download size={16} aria-hidden="true" /> Exportar resumen</button>
            </div>
            {notice && <p className="subtle mt-3" role="status">{notice}</p>}
            {error && <p className="mt-3 text-red-200" role="alert">{error}</p>}
            <section className="mt-7 border-t border-[color:var(--line)] pt-5" aria-labelledby="evidence-list-title">
                <h3 id="evidence-list-title" className="text-lg font-bold">Evidencias guardadas ({data.evidence.length})</h3>
                {data.evidence.length ? <ul className="mt-4 grid gap-3">
                    {data.evidence.map(item => <li className="rounded-xl border border-[color:var(--line)] p-4" key={item.id}>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div><h4 className="font-bold">{item.project}</h4><p className="subtle text-sm">{item.date || 'Sin fecha'}</p></div>
                            <button className="btn-secondary" type="button" onClick={() => removeEntry(item.id)} aria-label={`Borrar evidencia de ${item.project}`}><Trash2 size={16} aria-hidden="true" /> Borrar</button>
                        </div>
                        <p className="mt-3 whitespace-pre-wrap">{item.contribution}</p>
                        {item.outcome && <p className="subtle mt-2"><strong>Resultado:</strong> {item.outcome}</p>}
                        {item.validation && <p className="subtle mt-2"><strong>Validación:</strong> {item.validation}</p>}
                        {item.blocker && <p className="subtle mt-2"><strong>Bloqueo:</strong> {item.blocker}</p>}
                    </li>)}
                </ul> : <p className="subtle mt-3">Aún no hay evidencias en la bóveda.</p>}
            </section>
        </section>
    );
}

export default function DevEvidenceWorkspace() {
    return <PrivateWorkspaceVault>{workspace => <DevEvidenceForm {...workspace} />}</PrivateWorkspaceVault>;
}
