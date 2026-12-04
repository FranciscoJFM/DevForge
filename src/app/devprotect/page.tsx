import type { Metadata } from 'next';
import SOSLaboral from '@/components/SOSLaboral';

export const metadata: Metadata = {
    title: 'SOS Laboral | DevProtect',
    description: 'Orientación educativa, respuestas copiables y fuentes oficiales para situaciones laborales difíciles en México.',
};

export default function DevProtectPage() {
    return (
        <main className="containerx py-8 md:py-12">
            <SOSLaboral />
        </main>
    );
}
