import type { Metadata } from 'next';
import WanchinchonWorkerPlayground from '@/components/WanchinchonWorkerPlayground';

export const metadata: Metadata = {
    title: 'Wanchinchon Playground',
    description: 'Editor experimental de Wanchinchon 0.7 con enteros, listas, bucles, caracteres y traza.',
};

export default function WanchinchonPlaygroundPage() {
    return (
        <main className="containerx py-10 md:py-16">
            <header className="page-intro">
                <p className="hero-topic">Construir</p>
                <h1 className="mt-3">Wanchinchon Playground</h1>
                <p>Prueba Wanchinchon 0.7 experimental con enteros seguros, listas, bucles y caracteres Unicode. Revisa nombres antes de ejecutar, explora la traza y selecciona versiones anteriores. El código corre en tu navegador y no se envía a un servidor.</p>
            </header>
            <WanchinchonWorkerPlayground />
        </main>
    );
}
