import type { Metadata } from 'next';
import Link from 'next/link';
import DevEvidenceWorkspace from '@/components/DevEvidenceWorkspace';

export const metadata: Metadata = {
    title: 'DevEvidence',
    description: 'Registra contribuciones profesionales verificables en una bóveda cifrada local.',
};

export default function DevEvidencePage() {
    return (
        <main className="containerx py-10 md:py-16">
            <header className="page-intro">
                <p className="hero-topic">Trabajo profesional · privado por defecto</p>
                <h1 className="mt-3">DevEvidence: evidencia de tu trabajo</h1>
                <p>Organiza contribuciones, resultados, validaciones y bloqueos para preparar una conversación, una entrega o tu portafolio.</p>
            </header>
            <nav className="mt-5 flex flex-wrap gap-3" aria-label="Herramientas de trabajo">
                <Link className="btn-secondary" href="/trabajo-sostenible">DevProtect</Link>
                <Link className="btn-secondary" href="/devtime">DevTime</Link>
            </nav>
            <DevEvidenceWorkspace />
        </main>
    );
}
