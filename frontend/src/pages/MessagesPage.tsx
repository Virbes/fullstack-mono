import { useState, type FormEvent } from 'react';
import { useCreateMessage, useMessages } from '../api/queries';


export default function MessagesPage() {

    const [author, setAuthor] = useState('');
    const [content, setContent] = useState('');

    const messages = useMessages();
    const createMessage = useCreateMessage();

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        // Frontend → Backend: POST /api/v1/messages
        createMessage.mutate(
            { author: author.trim(), content: content.trim() },
            { onSuccess: () => setContent('') }
        )
    }

    return (
        <section>
            <h1>Messages (frontend {'-><-'} backend)</h1>
            <p className="muted">
                El formulario envía <code>POST /api/v1/messages</code>; la lista se lee con <code>GET /api/v1/messages</code> y se refresca cada 5 segundos.
            </p>

            <form onSubmit={handleSubmit} className="card form">
                <input
                    type="text"
                    placeholder="Tu nombre"
                    value={author}
                    maxLength={50}
                    onChange={(e) => setAuthor(e.target.value)}
                    required
                />
                <textarea
                    placeholder="Escribe tu mensaje"
                    value={content}
                    maxLength={500}
                    onChange={(e) => setContent(e.target.value)}
                    required
                />

                <button type="submit" disabled={createMessage.isPending}>
                    {createMessage.isPending ? 'Enviando' : 'Enviar'}
                </button>

                {createMessage.isError && <p className="error">{createMessage.error.message}</p>}
            </form>

            {messages.isPending && <p>Cargando mensajes...</p>}
            {messages.isError && <p className="error">{messages.error.message}</p>}

            <ul className="list">
                {messages.data?.map((message) => (
                    <li key={message.id} className="card">
                        <strong>{message.author}</strong>
                        <span>{message.content}</span>
                        <strong className="muted">{new Date(message.created_at).toLocaleString()}</strong>
                    </li>
                ))}
            </ul>
        </section>
    )
}
