
from pydantic import BaseModel, Field
from typing import Literal
from datetime import datetime, timezone


class TransactionCreate(BaseModel):
    title: str = Field(min_length=2, max_length=100)

    amount: float = Field(gt=0)

    type: Literal["income", "expense"]

    category: str

    description: str | None = None

    transaction_date: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

class TransactionUpdate(BaseModel):
    title: str = Field(min_length=2, max_length=100)
    amount: float = Field(gt=0)
    type: Literal["income", "expense"]
    category: str
    description: str | None = None
    transaction_date: datetime