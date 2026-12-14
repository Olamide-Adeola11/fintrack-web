from pydantic import BaseModel, Field
from typing import Literal


class CategoryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=50)
    type: Literal["income", "expense"]