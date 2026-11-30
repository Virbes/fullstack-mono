import { NavLink, Outlet } from 'react-router-dom';


const links = [
    { to: "/", label: "Inicio", end: true },
    { to: "/items", label: "Items (GET)", end: false },
    { to: "/messages", label: "Messages (GET + POST)", end: false },
];


export default function Layout() {
    return (
        <div className="shell">
            <header className="nav">
                <span className="brand">Virsato</span>
                <nav>
                    {links.map((link) => (
                        <NavLink key={link.to} to={link.to} end={link.end}>
                            {link.label}
                        </NavLink>
                    ))}
                </nav>
            </header>

            <main>
                <Outlet />
            </main>
        </div>
    )
}
