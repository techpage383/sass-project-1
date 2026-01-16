from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class CommentAnalysis(BaseModel):
    sentiment: str  # positive, neutral, negative
    urgency: str  # high, medium, low
    risk_level: str  # high, medium, low, none
    category: str  # service, product, delivery, price, inquiry, complaint, other


class CommentResponse(BaseModel):
    id: str
    platform: str
    author_name: str
    author_avatar: Optional[str] = None
    content: str
    rating: Optional[int] = None
    posted_at: datetime
    status: str
    
    # AI Analysis
    sentiment: Optional[str] = None
    urgency: Optional[str] = None
    risk_level: Optional[str] = None
    category: Optional[str] = None
    
    created_at: datetime
    
    class Config:
        from_attributes = True

