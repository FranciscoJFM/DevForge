export const DEVHUB_STORAGE_KEY = 'devforge-hub-v1';
export const DEVFORGE_RECENT_KEY = 'devforge-recent';
export const DEVFORGE_FAVORITES_KEY = 'devforge-favorites';
export const MAX_DEVHUB_PROJECTS = 12;
export const MAX_DEVHUB_TASKS = 30;

export type DevHubProject = {
    id: string;
    name: string;
    summary: string;
    repository: string;
    createdAt: string;
};

export type DevHubTask = {
    id: string;
    title: string;
    href: string;
    completed: boolean;
    createdAt: string;
};

export type DevHubState = {
    version: 1;
    projects: DevHubProject[];
    tasks: DevHubTask[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isSafeDevHubPath(value: unknown): value is string {
    return typeof value === 'string'
        && value.startsWith('/')
        && !value.startsWith('//')
        && !value.includes('\\')
        && !/[\u0000-\u001f]/u.test(value);
}

export function isSafeDevHubRepositoryUrl(value: string) {
    if (!value) return true;
    try {
        const url = new URL(value);
        return url.protocol === 'https:' && !url.username && !url.password;
    } catch {
        return false;
    }
}

function isDevHubProject(value: unknown): value is DevHubProject {
    return isRecord(value)
        && typeof value.id === 'string' && value.id.length > 0 && value.id.length <= 80
        && typeof value.name === 'string' && value.name.trim().length > 0 && value.name.length <= 80
        && typeof value.summary === 'string' && value.summary.length <= 300
        && typeof value.repository === 'string' && value.repository.length <= 500 && isSafeDevHubRepositoryUrl(value.repository)
        && typeof value.createdAt === 'string' && value.createdAt.length <= 40;
}

function isDevHubTask(value: unknown): value is DevHubTask {
    return isRecord(value)
        && typeof value.id === 'string' && value.id.length > 0 && value.id.length <= 80
        && typeof value.title === 'string' && value.title.trim().length > 0 && value.title.length <= 140
        && isSafeDevHubPath(value.href)
        && typeof value.completed === 'boolean'
        && typeof value.createdAt === 'string' && value.createdAt.length <= 40;
}

export function createEmptyDevHubState(): DevHubState {
    return { version: 1, projects: [], tasks: [] };
}

export function parseDevHubState(raw: string | null): DevHubState {
    if (raw === null) return createEmptyDevHubState();
    let value: unknown;
    try {
        value = JSON.parse(raw);
    } catch {
        throw new Error('El espacio local de DevHub contiene datos que no se pueden leer.');
    }
    if (!isRecord(value) || value.version !== 1) {
        throw new Error('El espacio local de DevHub tiene un formato incompatible.');
    }
    const projects = value.projects;
    const tasks = value.tasks;
    if (!Array.isArray(projects)
        || projects.length > MAX_DEVHUB_PROJECTS
        || !projects.every(isDevHubProject)
        || !Array.isArray(tasks)
        || tasks.length > MAX_DEVHUB_TASKS
        || !tasks.every(isDevHubTask)) {
        throw new Error('El espacio local de DevHub tiene un formato incompatible.');
    }
    return { version: 1, projects, tasks };
}

export function parseSavedDevHubLinks(raw: string | null): string[] {
    if (raw === null) return [];
    let value: unknown;
    try {
        value = JSON.parse(raw);
    } catch {
        throw new Error('No se pudieron leer tus accesos guardados del buscador.');
    }
    if (!Array.isArray(value) || !value.every(isSafeDevHubPath)) {
        throw new Error('Los accesos guardados del buscador tienen un formato no compatible.');
    }
    return [...new Set(value)].slice(0, 30);
}
