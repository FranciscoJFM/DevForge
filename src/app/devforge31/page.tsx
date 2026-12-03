import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, Clock3, ShieldCheck, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
    title: 'DevForge 3.1 Preview',
    description: 'Vista previa incremental de herramientas locales para desarrollo, trabajo profesional y Wanchinchon.',
};

const previewModules = [
    {
        title: 'DevProtect',
        description: 'Prepara reuniones y organiza hechos en una bóveda cifrada local. No es asesoría legal ni archivo de evidencia inmutable.',
        href: '/trabajo-sostenible',
        label: 'Abrir preparación laboral',
        icon: ShieldCheck,
    },
    {
        title: 'DevEvidence',
        description: 'Registra contribuciones, resultados y validaciones con alias, y crea un resumen que puedes revisar antes de compartir.',
        href: '/devevidence',
        label: 'Registrar una contribución',
        icon: Sparkles,
    },
    {
        title: 'DevTime',
        description: 'Anota sesiones que tú inicias o agrega tiempo manualmente. No monitorea actividad ni aplicaciones.',
        href: '/devtime',
        label: 'Abrir registro de tiempo',
        icon: Clock3,
    },
    {
        title: 'Wanchinchon',
        description: 'Aprende con la gramática 0.4 y prueba Explain Engine 0.5, que describe la traza real del runtime.',
        href: '/wanchinchon',
        label: 'Explorar Wanchinchon',
        icon: BookOpen,
    },
];

export default function DevForge31PreviewPage() {
    return (
        <main className="containerx py-10 md:py-16">
            <header className="page-intro">
                <p className="hero-topic">DevForge 3.1 · preview incremental</p>
                <h1 className="mt-3">Construye software. Defiende el valor de quien lo crea.</h1>
                <p>Esta vista previa conecta herramientas técnicas con recursos para organizar el trabajo y cuidar la carrera profesional, sin reemplazar las páginas existentes.</p>
            </header>
            <div className="mt-6 flex flex-wrap gap-3">
                <Link className="btn-primary" href="/devhub">Abrir mi espacio</Link>
                <Link className="btn-primary" href="/wanchinchon/aprender">Aprender Wanchinchon</Link>
                <Link className="btn-secondary" href="/devforge-3">Ver DevForge 3.0</Link>
            </div>
            <section className="mt-8 grid-cards" aria-label="Módulos de DevForge 3.1">
                {previewModules.map(({ title, description, href, label, icon: Icon }) => (
                    <article className="panel p-5" key={title}>
                        <Icon size={22} className="text-[color:var(--accent)]" aria-hidden="true" />
                        <h2 className="mt-3 text-xl font-bold">{title}</h2>
                        <p className="subtle mt-2 min-h-16">{description}</p>
                        <Link className="btn-secondary mt-4" href={href}>{label}</Link>
                    </article>
                ))}
            </section>
            <section className="panel mt-8 p-5 md:p-7" aria-labelledby="preview-limits">
                <h2 id="preview-limits" className="text-xl font-bold">Alcance de esta vista previa</h2>
                <ul className="subtle mt-3 list-disc space-y-2 pl-5">
                    <li>El espacio laboral guarda datos cifrados en el navegador; no hay sincronización en la nube.</li>
                    <li>La copia de respaldo de la bóveda es cifrada; los archivos de resumen que exportes son texto sin cifrar.</li>
                    <li>Wanchinchon 0.5 es un preview de explicación de trazas sobre la gramática/runtime 0.4, no un compilador nuevo.</li>
                    <li>La interfaz aún requiere pruebas de navegador, accesibilidad y rendimiento antes de una publicación de producción.</li>
                </ul>
                <p className="subtle mt-5 text-sm">La estrategia de migración, privacidad, validación y criterios de aceptación está documentada en el repositorio junto a esta integración.</p>
            </section>
        </main>
    );
}
