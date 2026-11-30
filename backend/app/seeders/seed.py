from sqlalchemy import func, select

from app.db import SessionLocal
from app.models.item import Item

SEED_ITEMS = [
    {"name": "Teclado mecánico", "description": "Switches táctiles, layout 75%"},
    {"name": "Monitor 27 pulgadas", "description": "Panel IPS, 144 Hz"},
    {"name": "Mouse ergonómico", "description": "Inalámbrico, 6 botones"},
    {"name": "Hub USB-C", "description": "7 puertos con carga pasante"},
]


def main() -> None:
    with SessionLocal() as db:
        total = db.scalar(select(func.count()).select_from(Item))

        if total:
            print("[seed] ya existen datos, no se inserta nada")
            return

        db.add_all([Item(**data) for data in SEED_ITEMS])
        db.commit()

        print(f"[seed] {len(SEED_ITEMS)} items insertados")


if __name__ == "__main__":
    main()


# uv run python -m app.seeders.seed
