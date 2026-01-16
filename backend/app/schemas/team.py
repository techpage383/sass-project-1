from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class TeamCreate(BaseModel):
    name: str


class TeamMemberResponse(BaseModel):
    id: str
    user_id: str
    user_name: str
    user_email: str
    role: str
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class TeamResponse(BaseModel):
    id: str
    name: str
    created_at: datetime
    member_count: Optional[int] = 0
    
    class Config:
        from_attributes = True

