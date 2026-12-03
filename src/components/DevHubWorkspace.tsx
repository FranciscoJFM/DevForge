"use client";

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import {
    ArrowUpRight,
    BookOpen,
    Bookmark,
    Check,
    Circle,
    Code2,
    FileText,
    FolderOpen,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import {
    createEmptyDevHubState,
    DEVFORGE_FAVORITES_KEY,
    DEVFORGE_RECENT_KEY,
    DEVHUB_STORAGE_KEY,
    isSafeDevHubPath,
    isSafeDevHubRepositoryUrl,
    MAX_DEVHUB_PROJECTS,
    MAX_DEVHUB_TASKS,
    parseDevHubState,
    parseSavedDevHubLinks,
    type DevHubState,
    type DevHubTask,
} from '@/lib/devHubStore';

const taskDestinations = [
    { href: '/rescue-center', label: 'Diagnóstico · Rescue Center' },
    { href: '/academia', label: 'Ruta de aprendizaje · Academia' },
    { href: '/wanchinchon/aprender', label: 'Lecciones · Wanchinchon' },
    { href: '/wanchinchon/playground', label: 'Programa · Wanchinchon' },
    { href: '/project-builder', label: 'Idea · Project Builder' },
    { href: '/documentos', label: 'Documento · Document Studio' },
];

const quickLinks = [
    { href: '/rescue-center', title: 'Resolver un error', detail: 'Diagnóstico guiado y próximos pasos', icon: Search },
    { href: '/project-builder', title: 'Diseñar un proyecto', detail: 'Convierte una idea en un plan técnico', icon: FolderOpen },
    { href: '/academia', title: 'Retomar una ruta', detail: 'Practica tecnologías con proyectos', icon: BookOpen },
    { href: '/wanchinchon/playground', title: 'Crear con Wanchinchon', detail: 'Abre tu editor y ejecuta un programa', icon: Code2 },
    { href: '/documentos', title: 'Preparar un documento', detail: 'Memoria técnica, pruebas y entregas', icon: FileText },
    { href: '/devforge31', title: 'Explorar DevForge 3.1', detail: 'Ver módulos de la vista previa', icon: ArrowUpRight },
];

const knownResourceTitles: Record<string, string> = {
    '/academia': 'Academia DevForge',
    '/devforge31': 'DevForge 3.1 Preview',
    '/devevidence': 'DevEvidence',
    '/devtime': 'DevTime',
    '/documentos': 'Document Studio',
    '/playground': 'Playground JavaScript',
    '/project-builder': 'Project Builder',
    '/rescue-center': 'Rescue Center',
    '/wanchinchon': 'Wanchinchon Lang',
    '/wanchinchon/aprender': 'Aprender Wanchinchon',
    '/wanchinchon/docs': 'Documentación Wanchinchon',
    '/wanchinchon/mundos': 'Mundos Wanchinchon',
    '/wanchinchon/playground': 'Wanchinchon Playground',
};

function titleForHref(href: string) {
    const pathname = href.split(/[?#]/u, 1)[0];
    if (knownResourceTitles[pathname]) return knownResourceTitles[pathname];
    const lastSegment = pathname.split('/').filter(Boolean).at(-1);
    if (!lastSegment) return 'Inicio de DevForge';
    return lastSegment.replaceAll('-', ' ').replace(/(^|\s)\p{L}/gu, character => character.toLocaleUpperCase('es'));
}

function loadErrorMessage(error: unknown) {
    return error instanceof Error ? error.message : 'No se pudo leer el espacio local de DevHub.';
}

export default function DevHubWorkspace() {
    const [state, setState] = useState<DevHubState>(createEmptyDevHubState);
    const [recent, setRecent] = useState<string[]>([]);
    const [favorites, setFavorites] = useState<string[]>([]);
    const [ready, setReady] = useState(false);
    const [blocked, setBlocked] = useState(false);
    const [loadError, setLoadError] = useState('');
    const [resourceError, setResourceError] = useState('');
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [projectName, setProjectName] = useState('');
    const [projectSummary, setProjectSummary] = useState('');
    const [repository, setRepository] = useState('');
    const [taskTitle, setTaskTitle] = useState('');
    const [taskHref, setTaskHref] = useState(taskDestinations[0].href);

    useEffect(() => {
        try {
            const rawState = localStorage.getItem(DEVHUB_STORAGE_KEY);
            if (rawState !== null) setState(parseDevHubState(rawState));
        } catch (storageError) {
            setBlocked(true);
            setLoadError(loadErrorMessage(storageError));
        }

        try {
            const rawRecent = localStorage.getItem(DEVFORGE_RECENT_KEY);
            if (rawRecent !== null) setRecent(parseSavedDevHubLinks(rawRecent));
        } catch (recentError) {
            setResourceError(loadErrorMessage(recentError));
        }

        try {
            const rawFavorites = localStorage.getItem(DEVFORGE_FAVORITES_KEY);
            if (rawFavorites !== null) setFavorites(parseSavedDevHubLinks(rawFavorites));
        } catch (favoritesError) {
            setResourceError(loadErrorMessage(favoritesError));
        } finally {
            setReady(true);
        }
    }, []);

    function persist(next: DevHubState, message: string) {
        if (blocked) {
            setError('Restablece el espacio local dañado antes de guardar cambios.');
            return false;
        }
        try {
            localStorage.setItem(DEVHUB_STORAGE_KEY, JSON.stringify(next));
            setState(next);
            setNotice(message);
            setError('');
            return true;
        } catch {
            setError('No se pudo guardar en este navegador. Comprueba el espacio disponible y vuelve a intentarlo.');
            return false;
        }
    }

    function addProject(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');
        if (state.projects.length >= MAX_DEVHUB_PROJECTS) {
            setError(`Puedes guardar hasta ${MAX_DEVHUB_PROJECTS} proyectos. Borra uno antes de añadir otro.`);
            return;
        }
        const name = projectName.trim();
        const summary = projectSummary.trim();
        const repo = repository.trim();
        if (!name) {
            setError('Escribe un nombre para el proyecto.');
            return;
        }
        if (repo && !isSafeDevHubRepositoryUrl(repo)) {
            setError('El repositorio debe usar una URL HTTPS válida y no incluir credenciales.');
            return;
        }
        const project = {
            id: crypto.randomUUID(),
            name,
            summary,
            repository: repo,
            createdAt: new Date().toISOString(),
        };
        if (persist({ ...state, projects: [project, ...state.projects] }, 'Proyecto guardado solo en este dispositivo.')) {
            setProjectName('');
            setProjectSummary('');
            setRepository('');
        }
    }

    function addTask(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');
        if (state.tasks.length >= MAX_DEVHUB_TASKS) {
            setError(`Puedes guardar hasta ${MAX_DEVHUB_TASKS} pendientes. Completa o elimina algunos antes de añadir otro.`);
            return;
        }
        const title = taskTitle.trim();
        if (!title || !isSafeDevHubPath(taskHref)) {
            setError('Escribe una tarea y selecciona un destino de DevForge.');
            return;
        }
        const task: DevHubTask = {
            id: crypto.randomUUID(),
            title,
            href: taskHref,
            completed: false,
            createdAt: new Date().toISOString(),
        };
        if (persist({ ...state, tasks: [task, ...state.tasks] }, 'Pendiente guardado en este dispositivo.')) setTaskTitle('');
    }

    function toggleTask(taskId: string) {
        const tasks = state.tasks.map(task => task.id === taskId ? { ...task, completed: !task.completed } : task);
        persist({ ...state, tasks }, 'Avance actualizado.');
    }

    function removeProject(projectId: string) {
        if (!window.confirm('¿Quitar este proyecto de tu espacio local?')) return;
        const projects = state.projects.filter(project => project.id !== projectId);
        persist({ ...state, projects }, 'Proyecto eliminado del espacio local.');
    }

    function removeTask(taskId: string) {
        const tasks = state.tasks.filter(task => task.id !== taskId);
        persist({ ...state, tasks }, 'Pendiente eliminado.');
    }

    function resetWorkspace() {
        if (!window.confirm('Esto elimina solamente los proyectos y pendientes de DevHub guardados en este navegador. ¿Continuar?')) return;
        try {
            localStorage.removeItem(DEVHUB_STORAGE_KEY);
            setState(createEmptyDevHubState());
            setBlocked(false);
            setLoadError('');
            setError('');
            setNotice('Se restableció el espacio de DevHub. Tus otros datos de DevForge no se modificaron.');
        } catch {
            setError('No se pudo restablecer el espacio de DevHub.');
        }
    }

    function openSearch() {
        window.dispatchEvent(new CustomEvent('devforge-open-search'));
    }

    const completedTasks = state.tasks.filter(task => task.completed).length;
    const pendingTasks = state.tasks.length - completedTasks;

    if (!ready) return <section className="panel mt-8 p-5" aria-live="polite">Cargando tu espacio local…</section>;

    return (
        <div className="mt-8 grid gap-5 lg:grid-cols-[14rem_minmax(0,1fr)]">
            <aside className="panel h-fit p-4 lg:sticky lg:top-24">
                <p className="mini-tag">Mi espacio</p>
                <nav className="mt-3 flex gap-2 overflow-x-auto lg:grid" aria-label="Secciones de DevHub">
                    <a className="site-nav-link whitespace-nowrap" href="#resumen">Resumen</a>
                    <a className="site-nav-link whitespace-nowrap" href="#proyectos">Proyectos</a>
                    <a className="site-nav-link whitespace-nowrap" href="#pendientes">Pendientes</a>
                    <a className="site-nav-link whitespace-nowrap" href="#aprendizaje">Aprender</a>
                    <a className="site-nav-link whitespace-nowrap" href="#recursos">Recientes y favoritos</a>
                    <a className="site-nav-link whitespace-nowrap" href="#documentos">Documentos</a>
                </nav>
                <div className="mt-4 border-t border-[color:var(--line)] pt-4">
                    <p className="subtle text-sm">Tus proyectos, pendientes, favoritos y recursos recientes se guardan sin cifrar en este navegador, no en la nube. No añadas secretos ni datos confidenciales.</p>
                    <button className="text-link mt-3 text-sm" type="button" onClick={resetWorkspace}>Restablecer mi espacio</button>
                </div>
            </aside>

            <div className="min-w-0 space-y-6">
                <section id="resumen" className="panel p-5 md:p-7" aria-labelledby="hub-summary-title">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <p className="hero-topic">TU ESPACIO DE DESARROLLO</p>
                            <h2 id="hub-summary-title" className="mt-2 text-2xl font-bold md:text-3xl">Resumen de tu espacio</h2>
                            <p className="subtle mt-2 max-w-2xl">Continúa un recurso, organiza un proyecto o convierte tu siguiente paso en una tarea concreta.</p>
                        </div>
                        <button className="btn-secondary" type="button" onClick={openSearch} aria-keyshortcuts="Control+K Meta+K">
                            <Search size={17} aria-hidden="true" /> Buscar <kbd className="search-shortcut">Ctrl / ⌘ K</kbd>
                        </button>
                    </div>
                    {(loadError || resourceError) && <p className="mt-4 rounded-lg border border-amber-700 p-3 text-sm" role="alert">{loadError}{resourceError && <span>{loadError ? ' ' : ''}{resourceError}</span>}{blocked && <span> Restablece el espacio para empezar de nuevo.</span>}</p>}
                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                        <article className="rounded-xl border border-[color:var(--line)] p-4">
                            <p className="subtle text-sm">Proyectos</p><p className="mt-1 text-2xl font-bold">{state.projects.length}</p>
                        </article>
                        <article className="rounded-xl border border-[color:var(--line)] p-4">
                            <p className="subtle text-sm">Pendientes</p><p className="mt-1 text-2xl font-bold">{pendingTasks}</p>
                        </article>
                        <article className="rounded-xl border border-[color:var(--line)] p-4">
                            <p className="subtle text-sm">Completados</p><p className="mt-1 text-2xl font-bold">{completedTasks}</p>
                        </article>
                    </div>
                </section>

                <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label="Accesos rápidos">
                    {quickLinks.map(({ href, title, detail, icon: Icon }) => (
                        <Link className="quick-tool" href={href} key={href}>
                            <Icon size={20} aria-hidden="true" />
                            <span><strong>{title}</strong><span>{detail}</span></span>
                        </Link>
                    ))}
                </section>

                <section id="proyectos" className="panel p-5 md:p-6" aria-labelledby="hub-projects-title">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div><h2 id="hub-projects-title" className="text-xl font-bold">Mis proyectos</h2><p className="subtle mt-1 text-sm">Organiza proyectos y, si quieres, enlaza un repositorio público.</p></div>
                        <details className="relative">
                            <summary className="btn-secondary"><Plus size={16} aria-hidden="true" /> Añadir proyecto</summary>
                            <form className="mt-3 grid w-full max-w-md gap-3 rounded-xl border border-[color:var(--line)] bg-[color:var(--surface)] p-4" onSubmit={addProject}>
                                <label><span className="mb-1 block font-semibold">Nombre</span><input className="field" maxLength={80} required value={projectName} onChange={event => setProjectName(event.target.value)} /></label>
                                <label><span className="mb-1 block font-semibold">Próximo objetivo (opcional)</span><textarea className="field min-h-20" maxLength={300} placeholder="No incluyas información confidencial." value={projectSummary} onChange={event => setProjectSummary(event.target.value)} /></label>
                                <label><span className="mb-1 block font-semibold">Repositorio HTTPS (opcional, sin credenciales)</span><input className="field" type="url" maxLength={500} placeholder="https://github.com/usuario/proyecto" value={repository} onChange={event => setRepository(event.target.value)} /></label>
                                <button className="btn-primary w-fit" type="submit" disabled={blocked}>Guardar proyecto</button>
                            </form>
                        </details>
                    </div>
                    {state.projects.length >= MAX_DEVHUB_PROJECTS && <p className="subtle mt-3 text-sm">Llegaste al límite de {MAX_DEVHUB_PROJECTS} proyectos guardados.</p>}
                    {state.projects.length ? <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                        {state.projects.map(project => <li className="rounded-xl border border-[color:var(--line)] p-4" key={project.id}>
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0"><h3 className="break-words font-bold">{project.name}</h3>{project.summary && <p className="subtle mt-2 whitespace-pre-wrap text-sm">{project.summary}</p>}</div>
                                <button className="btn-secondary min-h-10 px-3" type="button" aria-label={`Quitar proyecto ${project.name}`} onClick={() => removeProject(project.id)}><Trash2 size={16} aria-hidden="true" /></button>
                            </div>
                            {project.repository && <a className="text-link mt-3 inline-flex items-center gap-1 text-sm" href={project.repository} target="_blank" rel="noopener noreferrer">Abrir repositorio <ArrowUpRight size={14} aria-hidden="true" /></a>}
                        </li>)}
                    </ul> : <p className="subtle mt-4 rounded-lg border border-dashed border-[color:var(--line)] p-4">Aún no tienes proyectos. Añade uno para guardar su objetivo y, si es público, el enlace al repositorio.</p>}
                </section>

                <section id="pendientes" className="panel p-5 md:p-6" aria-labelledby="hub-tasks-title">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div><h2 id="hub-tasks-title" className="text-xl font-bold">Próximos pasos</h2><p className="subtle mt-1 text-sm">Anota una acción pequeña y enlázala con la herramienta donde la harás.</p></div>
                        <form className="grid w-full gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto] xl:w-auto" onSubmit={addTask}>
                            <label className="sr-only" htmlFor="devhub-task-title">Nuevo pendiente</label>
                            <input id="devhub-task-title" className="field" maxLength={140} required placeholder="Ej.: terminar una prueba" value={taskTitle} onChange={event => setTaskTitle(event.target.value)} />
                            <label className="sr-only" htmlFor="devhub-task-destination">Destino del pendiente</label>
                            <select id="devhub-task-destination" className="field sm:w-56" value={taskHref} onChange={event => setTaskHref(event.target.value)}>
                                {taskDestinations.map(destination => <option key={destination.href} value={destination.href}>{destination.label}</option>)}
                            </select>
                            <button className="btn-primary" type="submit" disabled={blocked}><Plus size={16} aria-hidden="true" /> Añadir</button>
                        </form>
                    </div>
                    {state.tasks.length >= MAX_DEVHUB_TASKS && <p className="subtle mt-3 text-sm">Llegaste al límite de {MAX_DEVHUB_TASKS} pendientes.</p>}
                    {state.tasks.length ? <ul className="mt-4 divide-y divide-[color:var(--line)]">
                        {state.tasks.map(task => <li className="flex flex-wrap items-center justify-between gap-3 py-3" key={task.id}>
                            <label className="flex min-w-0 items-center gap-3">
                                <input className="size-5 shrink-0" type="checkbox" checked={task.completed} onChange={() => toggleTask(task.id)} aria-label={`${task.completed ? 'Reabrir' : 'Completar'}: ${task.title}`} />
                                <span className={task.completed ? 'break-words text-[color:var(--muted)] line-through' : 'break-words'}>{task.title}</span>
                            </label>
                            <div className="flex items-center gap-2">
                                <Link className="text-link text-sm" href={task.href}>{titleForHref(task.href)}</Link>
                                <button className="btn-secondary min-h-10 px-3" type="button" aria-label={`Eliminar pendiente: ${task.title}`} onClick={() => removeTask(task.id)}><Trash2 size={16} aria-hidden="true" /></button>
                            </div>
                        </li>)}
                    </ul> : <p className="subtle mt-4 rounded-lg border border-dashed border-[color:var(--line)] p-4">Tu lista está vacía. Añade un próximo paso cuando quieras retomar un proyecto.</p>}
                </section>

                <section id="aprendizaje" className="panel p-5 md:p-6" aria-labelledby="hub-learning-title">
                    <h2 id="hub-learning-title" className="text-xl font-bold">Aprende y practica</h2>
                    <p className="subtle mt-1 text-sm">Accesos directos a rutas existentes. DevHub aún no guarda el avance interno de cada curso.</p>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        {[
                            { href: '/academia', title: 'Academia DevForge', detail: 'Explora rutas de Salesforce, Android, web y más.' },
                            { href: '/wanchinchon/aprender', title: 'Wanchinchon Academy', detail: 'Lecciones ejecutables para aprender el lenguaje.' },
                        ].map(item => <Link className="quick-tool" href={item.href} key={item.href}><BookOpen size={20} aria-hidden="true" /><span><strong>{item.title}</strong><span>{item.detail}</span></span></Link>)}
                    </div>
                </section>

                <section id="recursos" className="grid gap-4 md:grid-cols-2" aria-label="Recursos recientes y favoritos">
                    <article className="panel p-5">
                        <h2 className="flex items-center gap-2 text-lg font-bold"><Circle size={17} aria-hidden="true" /> Continúa donde te quedaste</h2>
                        {recent.length ? <ul className="mt-3 grid gap-2">{recent.slice(0, 5).map(href => <li key={href}><Link className="text-link inline-flex items-center gap-2" href={href}>{titleForHref(href)}<ArrowUpRight size={14} aria-hidden="true" /></Link></li>)}</ul> : <p className="subtle mt-3 text-sm">Tus recursos abiertos desde el buscador aparecerán aquí. Usa <kbd className="search-shortcut">Ctrl / ⌘ K</kbd> para buscar y guardar uno.</p>}
                    </article>
                    <article className="panel p-5">
                        <h2 className="flex items-center gap-2 text-lg font-bold"><Bookmark size={17} aria-hidden="true" /> Favoritos</h2>
                        {favorites.length ? <ul className="mt-3 grid gap-2">{favorites.slice(0, 5).map(href => <li key={href}><Link className="text-link inline-flex items-center gap-2" href={href}>{titleForHref(href)}<ArrowUpRight size={14} aria-hidden="true" /></Link></li>)}</ul> : <p className="subtle mt-3 text-sm">Guarda recursos desde el buscador con el icono de estrella para tenerlos a mano.</p>}
                    </article>
                </section>

                <section id="documentos" className="panel flex flex-wrap items-center justify-between gap-4 p-5 md:p-6" aria-labelledby="hub-documents-title">
                    <div><h2 id="hub-documents-title" className="text-xl font-bold">Documentos y entregas</h2><p className="subtle mt-1 text-sm">Prepara una memoria técnica, una entrega o evidencia para tu portafolio.</p></div>
                    <div className="flex flex-wrap gap-2">
                        <Link className="btn-secondary" href="/documentos"><FileText size={16} aria-hidden="true" /> Crear documento</Link>
                        <Link className="btn-secondary" href="/expediente"><Bookmark size={16} aria-hidden="true" /> Expediente</Link>
                    </div>
                </section>

                {error && <p className="text-red-200" role="alert">{error}</p>}
                {notice && <p className="subtle" role="status"><Check size={16} className="mr-1 inline" aria-hidden="true" />{notice}</p>}
            </div>
        </div>
    );
}
