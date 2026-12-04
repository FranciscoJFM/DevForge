"use client";

import { useState } from 'react';
import { Check, Copy, ExternalLink, ShieldAlert } from 'lucide-react';

const situations = [
    {
        id: 'offer',
        label: 'Me ofrecen un finiquito',
        title: 'Pide el desglose antes de comparar',
        steps: [
            'Solicita por escrito el desglose de cada concepto y cómo se calculó.',
            'Confirma si las cantidades son brutas o netas y qué fecha consideran.',
            'Pide una copia de la propuesta para revisarla con asesoría independiente.',
        ],
        response: 'Gracias por compartir la propuesta. Solicito el desglose de cada concepto, confirmar si los importes son brutos o netos y una copia para revisarla con asesoría independiente antes de responder.',
    },
    {
        id: 'pressure',
        label: 'Me presionan para firmar',
        title: 'Pide una copia y tiempo para revisar',
        steps: [
            'Pide una copia completa de cualquier documento que te presenten.',
            'Solicita tiempo para leerlo y consultar asesoría laboral independiente.',
            'Anota qué te comunicaron y cuándo, usando un dispositivo personal.',
        ],
        response: 'Necesito una copia completa y tiempo para revisar el documento con asesoría independiente antes de tomar una decisión. Por favor, indíquenme por escrito el plazo y los siguientes pasos.',
    },
    {
        id: 'company-lawyer',
        label: 'Me atiende un abogado de la empresa',
        title: 'Distingue la representación de cada parte',
        steps: [
            'Pregunta quién representa a cada parte y quién dará seguimiento.',
            'Solicita por escrito las propuestas, documentos y plazos mencionados.',
            'Busca orientación independiente; no tienes que resolver dudas jurídicas con quien representa a la empresa.',
        ],
        response: 'Gracias por la explicación. Para comprender las opciones, solicito por escrito la propuesta y sus documentos de respaldo. Revisaré la información con asesoría independiente y compartiré mi respuesta después.',
    },
    {
        id: 'project-ended',
        label: 'Dicen que terminó mi proyecto',
        title: 'Pide que aclaren qué decisión tomaron',
        steps: [
            'Pregunta cuál es la decisión sobre tu relación laboral y desde qué fecha aplica.',
            'Solicita que identifiquen por escrito el proyecto y los documentos que sustentan la propuesta.',
            'Guarda tus propios registros y busca orientación antes de sacar conclusiones.',
        ],
        response: 'Para entender la situación, solicito que me indiquen por escrito cuál es la decisión, desde qué fecha aplicaría y qué documentos o propuesta debo revisar. También quisiera saber quién dará seguimiento.',
    },
    {
        id: 'no-contract',
        label: 'No tengo copia de mi contrato',
        title: 'Solicita tus documentos laborales',
        steps: [
            'Pide una copia de tu contrato y de los anexos o modificaciones que hayas firmado.',
            'Solicita que te confirmen por escrito cuándo y por qué medio la recibirás.',
            'No compartas documentos personales en canales públicos o con personas no verificadas.',
        ],
        response: 'Solicito una copia de mi contrato de trabajo y de los anexos o modificaciones que haya firmado. ¿Podrían confirmar por escrito cuándo y por qué medio puedo recibirlos?',
    },
    {
        id: 'already-signed',
        label: 'Ya firmé mi separación',
        title: 'Conserva copias y busca una revisión independiente',
        steps: [
            'Pide y conserva copia de todo lo que firmaste y de los comprobantes relacionados.',
            'Anota las fechas y circunstancias que recuerdes, sin alterar documentos.',
            'Consulta pronto a PROFEDET u otra asesoría laboral independiente sobre tu situación concreta.',
        ],
        response: 'Solicito una copia completa de los documentos que firmé y el desglose de los pagos o conceptos relacionados. Quiero revisar la documentación con asesoría laboral independiente; por favor, indíquenme el canal para recibirla.',
    },
    {
        id: 'access-removed',
        label: 'Me quitaron mis accesos',
        title: 'Protege tu información y pide un canal de contacto',
        steps: [
            'No intentes eludir controles ni copies código, datos de clientes o archivos de la empresa.',
            'Desde un canal personal, solicita instrucciones y un contacto para dar seguimiento.',
            'Registra la fecha y los hechos de memoria; conserva solo documentos personales a los que tengas acceso autorizado.',
        ],
        response: 'Noté que ya no tengo acceso a las herramientas de trabajo. ¿Podrían indicarme por escrito la razón, las instrucciones pendientes y el contacto para dar seguimiento a cualquier trámite o entrega?',
    },
];

const legalResources = [
    {
        title: 'PROFEDET',
        description: 'Orientación y servicios laborales gratuitos del Gobierno de México.',
        href: 'https://www.gob.mx/profedet/es/articulos/conoce-nuestros-servicios?idiom=es',
        linkLabel: 'Consultar servicios de PROFEDET',
    },
    {
        title: 'Ley Federal del Trabajo',
        description: 'Texto oficial publicado por la Cámara de Diputados. Consulta la versión vigente y los artículos aplicables a tu caso.',
        href: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf',
        linkLabel: 'Consultar la ley',
    },
    {
        title: 'Centro Federal de Conciliación y Registro Laboral',
        description: 'Información oficial sobre conciliación laboral y servicios del Centro Federal.',
        href: 'https://www.gob.mx/cfcrl',
        linkLabel: 'Consultar el CFCRL',
    },
];

export default function SOSLaboral() {
    const [selectedId, setSelectedId] = useState(situations[0].id);
    const [copied, setCopied] = useState(false);
    const [copyError, setCopyError] = useState('');
    const situation = situations.find(item => item.id === selectedId) ?? situations[0];

    async function copyResponse() {
        setCopyError('');
        try {
            await navigator.clipboard.writeText(situation.response);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        } catch {
            setCopied(false);
            setCopyError('No se pudo copiar. Selecciona y copia manualmente la respuesta que aparece arriba.');
        }
    }

    return (
        <div className="devprotect-page">
            <section className="sos-hero" id="sos" aria-labelledby="sos-title">
                <p className="hero-topic">DevForge / DevProtect</p>
                <p className="sos-eyebrow">TU CARRERA. TUS DERECHOS. TU DIGNIDAD.</p>
                <h1 id="sos-title">Tu talento merece respeto.</h1>
                <p className="sos-intro">Orientación educativa para afrontar una situación laboral difícil, pedir información y encontrar apoyo independiente.</p>
                <p className="sos-privacy"><ShieldAlert size={18} aria-hidden="true" /> Sin registro. Tu selección no se guarda ni se envía.</p>
            </section>

            <section className="mt-8" aria-labelledby="sos-choice-title">
                <div className="section-heading">
                    <div>
                        <h2 id="sos-choice-title" className="section-title">¿Qué está pasando ahora?</h2>
                        <p className="subtle mt-2">Elige una situación para ver pasos prácticos y una respuesta que puedes copiar.</p>
                    </div>
                </div>
                <div className="sos-layout">
                    <div className="sos-options" role="group" aria-label="Situaciones laborales">
                        {situations.map(item => (
                            <button
                                key={item.id}
                                type="button"
                                aria-pressed={selectedId === item.id}
                                onClick={() => {
                                    setSelectedId(item.id);
                                    setCopied(false);
                                    setCopyError('');
                                }}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                    <article className="sos-guidance" aria-live="polite">
                        <p className="mini-tag">Orientación inicial · México</p>
                        <h3>{situation.title}</h3>
                        <ol className="sos-steps">
                            {situation.steps.map((step, index) => <li key={step}><span>{index + 1}</span>{step}</li>)}
                        </ol>
                        <div className="sos-response">
                            <h4>¿Qué puedo decir?</h4>
                            <p>{situation.response}</p>
                            <button type="button" className="btn-secondary mt-4" onClick={copyResponse}>
                                {copied ? <><Check size={16} aria-hidden="true" /> Copiado</> : <><Copy size={16} aria-hidden="true" /> Copiar respuesta</>}
                            </button>
                            {copyError && <p className="mt-3 text-red-200" role="alert">{copyError}</p>}
                        </div>
                        <a className="btn-primary mt-5" href={legalResources[0].href} target="_blank" rel="noreferrer">
                            Buscar asesoría laboral gratuita <ExternalLink size={16} aria-hidden="true" />
                        </a>
                    </article>
                </div>
                <p className="sos-disclaimer">Orientación educativa, no asesoría jurídica. Las opciones dependen de los documentos y circunstancias de cada persona; consultar esta página no determina derechos ni resultados.</p>
            </section>

            <section className="mt-12" aria-labelledby="sos-basics-title">
                <h2 id="sos-basics-title" className="section-title">Pasos que pueden ayudarte a aclarar la situación</h2>
                <div className="mt-5 grid gap-4 md:grid-cols-3">
                    <article className="panel p-5">
                        <h3 className="text-lg font-bold">Pide información por escrito</h3>
                        <p className="subtle mt-2 leading-7">Solicita copia de documentos y propuestas, un desglose de conceptos y fechas claras. Confirma si las cantidades son brutas o netas.</p>
                    </article>
                    <article className="panel p-5">
                        <h3 className="text-lg font-bold">Tómate tiempo para entender</h3>
                        <p className="subtle mt-2 leading-7">Si no entiendes un documento o te sientes presionado, puedes pedir una copia y consultar orientación independiente antes de responder.</p>
                    </article>
                    <article className="panel p-5">
                        <h3 className="text-lg font-bold">Cuida tus registros</h3>
                        <p className="subtle mt-2 leading-7">Anota fechas y hechos con tus propias palabras. Conserva solo documentos personales a los que tengas acceso autorizado; no copies información confidencial de la empresa.</p>
                    </article>
                </div>
            </section>

            <section className="mt-12" id="derechos" aria-labelledby="devlegal-title">
                <div className="section-heading">
                    <div>
                        <p className="pill">DevLegal · recursos oficiales</p>
                        <h2 id="devlegal-title" className="section-title mt-3">Conoce dónde verificar tus derechos</h2>
                        <p className="subtle mt-2 max-w-3xl">Consulta fuentes oficiales y solicita apoyo independiente. La información general no sustituye la revisión de tu caso por una persona especialista.</p>
                    </div>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                    {legalResources.map(resource => (
                        <article className="panel flex flex-col items-start p-5" key={resource.title}>
                            <h3 className="text-lg font-bold">{resource.title}</h3>
                            <p className="subtle mt-2 flex-1 leading-7">{resource.description}</p>
                            <a className="text-link mt-4 inline-flex items-center gap-2" href={resource.href} target="_blank" rel="noreferrer">
                                {resource.linkLabel} <ExternalLink size={15} aria-hidden="true" />
                            </a>
                        </article>
                    ))}
                </div>
                <p className="subtle mt-4 text-sm">La legislación y los servicios pueden cambiar. Verifica la versión y los canales vigentes directamente en cada fuente oficial.</p>
            </section>
        </div>
    );
}
