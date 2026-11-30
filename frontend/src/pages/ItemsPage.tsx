import { useHealth, useItems } from '../api/queries';

export default function ItemsPage() {
    const health = useHealth();
    const items = useItems();

    return (
        <section>
            <h1>Items (backend → frontend)</h1>
            <p className="muted">
                Datos leídos con <code>GET /api/v1/items</code> y <code>GET /api/v1/health</code>
                (también existen <code>/health/live</code> y <code>/health/ready</code> para probes)
            </p>


            <div className="card">
                <strong>Estado del backend: </strong>
                {health.isPending && <span>consultando...</span>}
                {health.isError && <span className="error">sin conexión</span>}
                {health.data && (
                    <span>
                        {health.data.status} - entorno: {health.data.environment} - base de datos: {health.data.database}
                    </span>
                )}
            </div>

            {items.isPending && <p>Cargando items...</p>}
            {items.isError && <p className="error">{items.error.message}</p>}
            {items.data?.length === 0 && (
                <p className="muted">No hay items. Ejecuta el seed (SEED_DATA=true en el servicio init)</p>
            )}

            <ul className="list">
                {items.data?.map((item) => (
                    <li key={item.id} className="card">
                        <strong>{item.name}</strong>
                        <span className="muted">{item.description}</span>
                    </li>
                ))}
            </ul>
        </section>
    )
}
