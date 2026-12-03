import type { Metadata } from 'next';
import Link from 'next/link';
import DevTimeWorkspace from '@/components/DevTimeWorkspace';

export const metadata: Metadata = {
    title: 'DevTime',
    description: 'Registra manualmente tiempo de trabajo en un espacio local cifrado, sin vigilancia.',
};

export default function DevTimePage() {
    return (
        <main className="containerx py-10 md:py-16">
            <header className="page-intro">
                <p className="hero-topic">Trabajo profesional · privado por defecto</p>
                <h1 className="mt-3">DevTime: tu registro de tiempo</h1>
                <p>Registra sesiones que tú inicias, detienes o añades manualmente. DevTime no monitorea tu dispositivo ni envía registros a un servidor.</p>
            </header>
            <nav className="mt-5 flex flex-wrap gap-3" aria-label="Herramientas de trabajo">
                <Link className="btn-secondary" href="/trabajo-sostenible">DevProtect</Link>
                <Link className="btn-secondary" href="/devevidence">DevEvidence</Link>
            </nav>
            <DevTimeWorkspace />
        </main>
    );
}
