from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class ReplyDraftCreate(BaseModel):
    comment_id: str
    content: str


class ReplyDraftUpdate(BaseModel):
    content: Optional[str] = None
    status: Optional[str] = None


class ReplyDraftResponse(BaseModel):
    id: str
    comment_id: str
    content: str
    status: str
    created_at: datetime
    posted_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class ReplyGenerateRequest(BaseModel):
    comment_id: str
    num_options: int = 3
    use_emoji: bool = True


class ReplyGenerateResponse(BaseModel):
    options: List[str]
    comment_id: str


class AutoReplyRuleCreate(BaseModel):
    name: str
    platform: str
    min_rating: Optional[int] = None
    sentiment: Optional[str] = None
    safe_only: bool = True
    template: str


class AutoReplyRuleUpdate(BaseModel):
    name: Optional[str] = None
    is_active: Optional[bool] = None
    min_rating: Optional[int] = None
    sentiment: Optional[str] = None
    safe_only: Optional[bool] = None
    template: Optional[str] = None


class AutoReplyRuleResponse(BaseModel):
    id: str
    name: str
    platform: str
    is_active: bool
    min_rating: Optional[int] = None
    sentiment: Optional[str] = None
    safe_only: bool
    template: str
    reply_count: int
    created_at: datetime
    
    class Config:
        from_attributes = True

