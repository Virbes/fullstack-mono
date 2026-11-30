from collections.abc import Sequence

from fastapi import APIRouter
from sqlalchemy import select

from app.api.deps import DBSession
from app.models.item import Item
from app.schemas.item import ItemRead

router = APIRouter(prefix="/items", tags=["items"])


@router.get("", response_model=list[ItemRead])
def list_items(db: DBSession) -> Sequence[Item]:
    return db.scalars(select(Item).order_by(Item.id)).all()
