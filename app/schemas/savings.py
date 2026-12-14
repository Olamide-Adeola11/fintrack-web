from pydantic import BaseModel, Field
from datetime import date


class SavingsGoalCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    target_amount: float = Field(gt=0)
    current_amount: float = Field(default=0, ge=0)
    deadline: date | None = None


class SavingsGoalUpdate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    target_amount: float = Field(gt=0)
    current_amount: float = Field(ge=0)
    deadline: date | None = None
