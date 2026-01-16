from sqlalchemy import Column, String, DateTime, Enum, ForeignKey, Integer, Text
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
import enum

from app.database import Base
from app.models.social_account import PlatformEnum


class SentimentEnum(str, enum.Enum):
    POSITIVE = "positive"
    NEUTRAL = "neutral"
    NEGATIVE = "negative"


class UrgencyEnum(str, enum.Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class RiskLevelEnum(str, enum.Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"
    NONE = "none"


class CategoryEnum(str, enum.Enum):
    SERVICE = "service"
    PRODUCT = "product"
    DELIVERY = "delivery"
    PRICE = "price"
    INQUIRY = "inquiry"
    COMPLAINT = "complaint"
    OTHER = "other"


class CommentStatusEnum(str, enum.Enum):
    NEW = "new"
    UNREPLIED = "unreplied"
    REPLIED = "replied"


class Comment(Base):
    __tablename__ = "comments"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    team_id = Column(String(36), ForeignKey("teams.id", ondelete="CASCADE"), nullable=False)
    social_account_id = Column(String(36), ForeignKey("social_accounts.id", ondelete="CASCADE"), nullable=False)
    
    # External data
    external_id = Column(String(255), nullable=False)
    author_name = Column(String(255), nullable=False)
    author_avatar = Column(String(500), nullable=True)
    content = Column(Text, nullable=False)
    rating = Column(Integer, nullable=True)  # 1-5 for Google reviews
    platform = Column(Enum(PlatformEnum), nullable=False)
    posted_at = Column(DateTime, nullable=False)
    
    # AI Analysis results
    sentiment = Column(Enum(SentimentEnum), nullable=True)
    urgency = Column(Enum(UrgencyEnum), nullable=True)
    risk_level = Column(Enum(RiskLevelEnum), nullable=True)
    category = Column(Enum(CategoryEnum), nullable=True)
    
    # Status
    status = Column(Enum(CommentStatusEnum), default=CommentStatusEnum.NEW)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    team = relationship("Team", back_populates="comments")
    social_account = relationship("SocialAccount", back_populates="comments")
    reply_drafts = relationship("ReplyDraft", back_populates="comment", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Comment {self.id[:8]}... from {self.author_name}>"

