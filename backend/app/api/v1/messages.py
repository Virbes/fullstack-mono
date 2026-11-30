from collections.abc import Sequence

from fastapi import APIRouter, Query, status
from sqlalchemy import select

from app.api.deps import DBSession
from app.models.message import Message
from app.schemas.message import MessageCreate, MessageRead

router = APIRouter(prefix="/messages", tags=["messages"])


@router.get("", response_model=list[MessageRead])
def list_messages(db: DBSession, limit: int = Query(default=50, ge=1, le=200)) -> Sequence[Message]:
    stmt = select(Message).order_by(Message.id.desc()).limit(limit)
    return db.scalars(stmt).all()


@router.post("", response_model=MessageRead, status_code=status.HTTP_201_CREATED)
def create_message(payload: MessageCreate, db: DBSession) -> Message:
    message = Message(**payload.model_dump())
    db.add(message)
    db.commit()
    db.refresh(message)  # Carga id y created_at generados por la BD

    return message
