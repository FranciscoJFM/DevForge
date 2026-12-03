import type { Metadata } from 'next';
import WanchinchonWorkerPlayground from '@/components/WanchinchonWorkerPlayground';

export const metadata: Metadata = {
    title: 'Wanchinchon Playground',
    description: 'Editor ejecutable de Wanchinchon con consola, estado, traza y explicación.',
};

export default function WanchinchonPlaygroundPage() {
    return (
        <main className="containerx py-10 md:py-16">
            <header className="page-intro">
                <p className="hero-topic">Construir</p>
                <h1 className="mt-3">Wanchinchon Playground</h1>
                <p>Prueba el preview 0.5 de Explain Engine o ejecuta programas con la gramática estable 0.4. El código corre en tu navegador y no se envía a un servidor.</p>
            </header>
            <WanchinchonWorkerPlayground />
        </main>
    );
}
