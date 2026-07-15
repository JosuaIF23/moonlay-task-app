from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict

from app.schemas.user import UserOut

TaskStatus = Literal["Todo", "In Progress", "Done"]


class TaskCreate(BaseModel):
    title: str
    description: str | None = None
    status: TaskStatus = "Todo"
    deadline: datetime | None = None
    assignee_id: int | None = None


class TaskUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    status: TaskStatus | None = None
    deadline: datetime | None = None
    assignee_id: int | None = None


class TaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str | None
    status: str
    deadline: datetime | None
    assignee_id: int | None
    assignee: UserOut | None
    created_at: datetime
    updated_at: datetime