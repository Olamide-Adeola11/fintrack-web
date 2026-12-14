from pydantic import BaseModel, Field
from datetime import date

class BudgetCreate(BaseModel):
    category: str = Field(min_length=2, max_length=50)
    amount: float = Field(gt=0)
    month: date


class BudgetUpdate(BaseModel):
    category: str = Field(min_length=2, max_length=50)
    amount: float = Field(gt=0)
    month: date
