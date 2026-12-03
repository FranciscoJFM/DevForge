import type { Metadata } from 'next';
import DevHubWorkspace from '@/components/DevHubWorkspace';

export const metadata: Metadata = {
    title: 'Mi espacio',
    description: 'Continúa tus proyectos, próximos pasos y recursos de DevForge en este dispositivo.',
};

export default function DevHubPage() {
    return (
        <main className="containerx py-8 md:py-12">
            <header className="page-intro">
                <p className="hero-topic">DEVFORGE · ESPACIO PERSONAL</p>
                <h1 className="mt-3">¿Qué vamos a construir hoy?</h1>
                <p>Tu espacio personal local para organizar proyectos, aprendizaje, tareas y herramientas favoritas.</p>
            </header>
            <DevHubWorkspace />
        </main>
    );
}
