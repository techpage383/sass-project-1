from sqlalchemy import Column, String, DateTime, Enum, ForeignKey, Integer, Boolean, Text
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
import enum

from app.database import Base
from app.models.social_account import PlatformEnum
from app.models.comment import SentimentEnum


class DraftStatusEnum(str, enum.Enum):
    DRAFT = "draft"
    APPROVED = "approved"
    POSTED = "posted"


class ReplyDraft(Base):
    __tablename__ = "reply_drafts"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    team_id = Column(String(36), ForeignKey("teams.id", ondelete="CASCADE"), nullable=False)
    comment_id = Column(String(36), ForeignKey("comments.id", ondelete="CASCADE"), nullable=False)
    
    content = Column(Text, nullable=False)
    status = Column(Enum(DraftStatusEnum), default=DraftStatusEnum.DRAFT)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    posted_at = Column(DateTime, nullable=True)
    
    # Relationships
    team = relationship("Team", back_populates="reply_drafts")
    comment = relationship("Comment", back_populates="reply_drafts")
    
    def __repr__(self):
        return f"<ReplyDraft {self.id[:8]}...>"


class AutoReplyRule(Base):
    __tablename__ = "auto_reply_rules"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    team_id = Column(String(36), ForeignKey("teams.id", ondelete="CASCADE"), nullable=False)
    
    name = Column(String(255), nullable=False)
    platform = Column(Enum(PlatformEnum), nullable=False)
    is_active = Column(Boolean, default=True)
    
    # Conditions
    min_rating = Column(Integer, nullable=True)  # e.g., 4 = 4 stars and above
    sentiment = Column(Enum(SentimentEnum), nullable=True)
    safe_only = Column(Boolean, default=True)  # Only apply to low-risk comments
    
    # Template
    template = Column(Text, nullable=False)
    
    # Stats
    reply_count = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    team = relationship("Team", back_populates="auto_reply_rules")
    
    def __repr__(self):
        return f"<AutoReplyRule {self.name}>"

