import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import App from './App';
import { client } from './api/client';

function renderAt(path: string) {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
        },
    });

    return render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter initialEntries={[path]}>
                <App />
            </MemoryRouter>
        </QueryClientProvider>,
    );
}

describe('App', () => {
    beforeEach(() => {
        vi.restoreAllMocks();
    });

    it('muestra la página de inicio', () => {
        renderAt('/');
        expect(screen.getByRole('heading', { name: /virsato monorepo/i })).toBeInTheDocument();
        expect(screen.getByText('Inicio')).toBeInTheDocument();
    });

    it('muestra items cargados desde el API', async () => {
        vi.spyOn(client, 'GET').mockImplementation(async (path) => {
            if (path === '/api/v1/health') {
                return {
                    data: { status: 'ok', environment: 'test', database: 'up' },
                    error: undefined,
                    response: new Response(),
                } as never;
            }
            if (path === '/api/v1/items') {
                return {
                    data: [{ id: 1, name: 'Teclado', description: '75%' }],
                    error: undefined,
                    response: new Response(),
                } as never;
            }
            throw new Error(`ruta inesperada: ${path}`);
        });

        renderAt('/items');

        expect(await screen.findByRole('heading', { name: /items/i })).toBeInTheDocument();
        await waitFor(() => {
            expect(screen.getByText('Teclado')).toBeInTheDocument();
        });
        expect(screen.getByText(/base de datos: up/i)).toBeInTheDocument();
    });

    it('lista mensajes y muestra el formulario', async () => {
        vi.spyOn(client, 'GET').mockImplementation(async (path) => {
            if (path === '/api/v1/messages') {
                return {
                    data: [
                        {
                            id: 1,
                            author: 'Ana',
                            content: 'Hola',
                            created_at: '2026-01-01T00:00:00Z',
                        },
                    ],
                    error: undefined,
                    response: new Response(),
                } as never;
            }
            throw new Error(`ruta inesperada: ${path}`);
        });

        renderAt('/messages');

        expect(await screen.findByRole('heading', { name: /messages/i })).toBeInTheDocument();
        expect(await screen.findByText('Ana')).toBeInTheDocument();
        expect(screen.getByText('Hola')).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/tu nombre/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /enviar/i })).toBeInTheDocument();
    });
});
