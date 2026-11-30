import createClient from 'openapi-fetch';
import type { paths } from './schema';

// Vacío = mismo origen (proxy de Vite en desarrollo, FastAPI en producción).
// Solo defines VITE_API_BASE_URL si sirves el API desde otro dominio.
const baseUrl = import.meta.env.VITE_API_BASE_URL ?? '';

export const client = createClient<paths>({ baseUrl });
