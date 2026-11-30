import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { client } from './client';
import type { components } from './schema';

export type Health = components["schemas"]["HealthRead"];
export type Item = components["schemas"]["ItemRead"];
export type Message = components["schemas"]["MessageRead"];
export type MessageCreate = components["schemas"]["MessageCreate"];


// ---- Backend → Frontend (Solo lectura) ----

export function useHealth() {
    return useQuery({
        queryKey: ["health"],
        queryFn: async (): Promise<Health> => {
            const { data, error } = await client.GET("/api/v1/health");

            if (error || !data) {
                throw new Error("No se pudo consultar el estado del backend");
            }

            return data;
        }
    });
}

export function useItems() {
    return useQuery({
        queryKey: ["items"],
        queryFn: async (): Promise<Item[]> => {
            const { data, error } = await client.GET("/api/v1/items");

            if (error || !data) {
                throw new Error("No se pudieron cargar los items");
            }

            return data;
        }
    });
}



// ---- Ambos sentidos (lectura + escritura) ----

export function useMessages() {
    return useQuery({
        queryKey: ["messages"],
        queryFn: async (): Promise<Message[]> => {
            const { data, error } = await client.GET("/api/v1/messages");

            if (error || !data) {
                throw new Error("No se pudieron cargar los mensajes");
            }

            return data;
        },
        // Consulta periodica: si otra pestaña publica un mensaje, aparece aqui
        refetchInterval: 5000
    })
}

export function useCreateMessage() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (body: MessageCreate): Promise<Message> => {
            const { data, error, response } = await client.POST("/api/v1/messages", { body });

            if (error || !data) {
                throw new Error(
                    response.status === 422
                        ? "Datos inválidos: revisa el autor y el contenido"
                        : "No se pudo enviar el mensaje",
                );
            }

            return data;
        },
        // Tras escribir, se refresca la lista desde el servidor
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["messages"] })
    })
}
