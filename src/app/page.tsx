import Link from 'next/link';
import { Boxes, BookOpen, Braces, BriefcaseBusiness, FileCode2, GitPullRequest, HeartHandshake, LayoutDashboard, ShieldAlert, ShieldCheck, Terminal, Workflow } from 'lucide-react';
import HeroWorkbench from '@/components/HeroWorkbench';
import HomeSearch from '@/components/HomeSearch';

const quickLinks = [
    { name: 'Crear un documento', detail: 'Word, PDF, Excel y Markdown', href: '/documentos', icon: FileCode2 },
    { name: 'Cliente HTTP', detail: 'Envía peticiones reales y lee respuestas', href: '/cliente-http', icon: Braces },
    { name: 'Integration Lab', detail: 'Practica REST, SOAP y OpenAPI', href: '/integration-lab', icon: Workflow },
    { name: 'Playground', detail: 'Escribe y prueba JavaScript', href: '/playground', icon: Terminal },
    { name: 'Preparar una entrega', detail: 'Lista de liberación y reversión', href: '/documentos?plantilla=liberacion', icon: GitPullRequest },
    { name: 'Resolver un error', detail: 'Diagnóstico y soluciones QuickFix', href: '/debug#quickfix', icon: GitPullRequest },
];

const entryPaths = [
    { name: 'Resuelve', detail: 'Diagnóstico guiado por problema', href: '/rescue-center', icon: ShieldCheck },
    { name: 'Aprende', detail: 'Rutas y proyectos guiados', href: '/academia', icon: BookOpen },
    { name: 'Crea', detail: 'Lenguaje de mundos y sucesos', href: '/wanchinchon', icon: Boxes },
    { name: 'Practica', detail: 'Laboratorios, código y diagnósticos', href: '/herramientas', icon: Terminal },
    { name: 'Crece', detail: 'Inglés, carrera y trabajo sostenible', href: '/empleo', icon: BriefcaseBusiness },
    { name: 'Protégete', detail: 'Límites, acuerdos y canales de apoyo', href: '/devprotect', icon: ShieldCheck },
];

const routes = [
    ['Salesforce', 'Apex, SOQL, LWC y Flow', '/academia/salesforce'],
    ['Android', 'Kotlin, Compose y WorkManager', '/academia/android'],
    ['Web', 'JavaScript, TypeScript y React', '/academia/web-react'],
];

export default function Home() {
    return <main>
        <section className="home-hero">
            <div className="containerx home-hero-inner">
                <div>
                    <p className="hero-topic">Salesforce <span>·</span> Android <span>·</span> Web</p>
                    <h1>¿Qué vamos a <span>construir hoy?</span></h1>
                    <p className="hero-description">Busca una herramienta, resuelve un problema o retoma tus proyectos y aprendizaje.</p>
                    <HomeSearch />
                    <div className="hero-actions">
                        <Link className="btn-sos" href="/devprotect"><ShieldAlert size={18} aria-hidden="true" /> SOS Laboral</Link>
                        <Link className="btn-primary" href="/devhub"><LayoutDashboard size={18} aria-hidden="true" /> Mi espacio</Link>
                        <Link className="btn-primary" href="/rescue-center"><Braces size={19} aria-hidden="true" /> Resolver un problema</Link>
                        <Link className="btn-secondary" href="/academia"><BookOpen size={18} aria-hidden="true" /> Comenzar a aprender</Link>
                    </div>
                    <nav aria-label="Cómo empezar" className="entry-paths">
                        {entryPaths.map(({ name, detail, href, icon: Icon }) => <Link href={href} key={name}>
                            <Icon size={19} aria-hidden="true" /><strong>{name}</strong><span>{detail}</span>
                        </Link>)}
                    </nav>
                </div>
                <HeroWorkbench />
            </div>
        </section>

        <section className="containerx home-section" aria-labelledby="home-tools">
            <div className="section-heading">
                <h2 id="home-tools" className="section-title">Herramientas de desarrollo</h2>
                <Link className="text-link" href="/herramientas">Ver todas</Link>
            </div>
            <div className="quick-tools">
                {quickLinks.map(({ name, detail, href, icon: Icon }) => <Link key={href} href={href} className="quick-tool">
                    <Icon size={22} aria-hidden="true" />
                    <span><strong>{name}</strong><span>{detail}</span></span>
                </Link>)}
            </div>
        </section>

        <section className="containerx home-section" aria-labelledby="home-academy">
            <div className="section-heading">
                <h2 id="home-academy" className="section-title">Elige tu próxima tecnología</h2>
                <Link className="text-link" href="/academia">Ver las 9 rutas</Link>
            </div>
            <div className="learning-board">
                {routes.map(([name, detail, href]) => <Link key={href} href={href}>
                    <span>{name}</span><span>{detail}</span><span className="learning-action">Ver ruta</span>
                </Link>)}
            </div>
        </section>

        <section className="containerx home-section home-people" aria-label="Recursos profesionales">
            <article className="home-feature">
                <HeartHandshake size={24} aria-hidden="true" />
                <h2>Empatía Jobs</h2>
                <p>Prepara tu CV, practica una entrevista y encuentra recursos para actuar ante un trato injusto.</p>
                <div className="flex flex-wrap gap-4">
                    <Link href="/empleo" className="text-link">Recursos de empleo</Link>
                    <Link href="/trabajo-sostenible" className="text-link">Trabajo sostenible</Link>
                </div>
            </article>
            <article className="home-feature">
                <ShieldCheck size={24} aria-hidden="true" />
                <h2>Seguridad e IA</h2>
                <p>Revisa dependencias, protege los datos y aprende a integrar código generado con ayuda de IA.</p>
                <div className="flex flex-wrap gap-4">
                    <Link href="/seguridad" className="text-link">Seguridad aplicada</Link>
                    <Link href="/ia-responsable" className="text-link">IA en el IDE</Link>
                </div>
            </article>
        </section>

        <section className="containerx home-section" aria-labelledby="home-human-first">
            <div className="home-human-first">
                <p className="hero-topic">DEVFORGE · HUMAN FIRST</p>
                <h2 id="home-human-first">Detrás de cada línea de código hay una persona.</h2>
                <p>Una persona con sueños, responsabilidades, una familia y un futuro que merece construir.</p>
                <p>Creemos que ningún desarrollador debería tener que elegir entre conservar su empleo y defender su dignidad.</p>
                <p>Creamos herramientas para aprender, trabajar, conocer nuestros derechos, proteger nuestro tiempo y afrontar los momentos difíciles.</p>
                <p>Porque desarrollar software no debería significar dejar de vivir.</p>
                <div className="home-human-first-footer">
                    <strong>Aprende. Construye. Protégete. Renace.</strong>
                    <Link className="btn-sos" href="/devprotect">Explorar DevProtect <ShieldAlert size={17} aria-hidden="true" /></Link>
                </div>
            </div>
        </section>

        <section className="containerx home-section" aria-labelledby="home-work-tools">
            <div className="microapp-feature">
                <div>
                    <p className="pill">Trabajo profesional · privado por defecto</p>
                    <h2 id="home-work-tools" className="section-title mt-3">Organiza tu trabajo y tus logros</h2>
                    <p>Registra contribuciones verificables y tiempo que tú decides anotar. Los datos se guardan en una bóveda cifrada local.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <Link href="/devevidence" className="btn-primary">Registrar evidencia</Link>
                    <Link href="/devtime" className="btn-secondary">Registrar tiempo</Link>
                    <Link href="/trabajo-sostenible" className="btn-secondary">Preparar una conversación</Link>
                </div>
            </div>
        </section>

        <section className="containerx home-section" aria-labelledby="home-wanchinchon">
            <div className="microapp-feature">
                <div>
                    <p className="pill">Wanchinchon 0.5 · preview experimental</p>
                    <h2 id="home-wanchinchon" className="section-title mt-3">Imagina un mundo. Dale vida con código.</h2>
                    <p>Todo comenzó con una toalla llamada wanchonchin. Aprende, escribe, ejecuta y explica tus propios programas.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <Link href="/wanchinchon/aprender" className="btn-primary">Iniciar curso</Link>
                    <Link href="/wanchinchon/playground" className="btn-secondary">Abrir playground</Link>
                    <Link href="/wanchinchon/docs" className="btn-secondary">Ver documentación</Link>
                    <Link href="/wanchinchon/mundos" className="btn-secondary">Explorar mundos</Link>
                </div>
            </div>
        </section>

        <section id="productos" className="containerx home-section" aria-labelledby="home-apps">
            <div className="microapp-feature">
                <div><h2 id="home-apps" className="section-title">CotizaFácil</h2>
                    <p>Arma una cotización en MXN, edita los conceptos y guarda el resultado como PDF.</p></div>
                <div className="flex flex-wrap gap-3">
                    <Link href="/apps/cotizafacil#demo" className="btn-primary">Probar la demo</Link>
                    <Link href="/apps" className="btn-secondary">Ver microapps</Link>
                </div>
            </div>
        </section>
    </main>;
}
