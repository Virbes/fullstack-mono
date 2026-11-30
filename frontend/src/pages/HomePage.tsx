export default function HomePage() {
    return (
        <section>
            <h1>Virsato Monorepo</h1>
            <p>
                Esta es una página simple: no hace ninguna llamada al backend. Se sirve
                como parte del bundle de React.
            </p>

            <ul>
                <li>
                    <strong>Items</strong>: datos que viajan del backend al frontend
                    (solo lectura).
                </li>
                <li>
                    <strong>Mensajes</strong>: el frontend envía datos y el backend los
                    guarda y los devuelve.
                </li>
            </ul>
        </section>
    );
}
