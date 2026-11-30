from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class MessageCreate(BaseModel):
    """Lo que ENVÍA el Frontend."""

    author: str = Field(min_length=1, max_length=50)
    content: str = Field(min_length=1, max_length=500)


class MessageRead(BaseModel):
    """Lo que DEVUELVE el Backend."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    author: str
    content: str
    created_at: datetime
