from sqlalchemy import Column, String, DateTime, Enum, ForeignKey, Integer, Float, Text
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
import enum

from app.database import Base


class PlatformEnum(str, enum.Enum):
    GOOGLE = "google"
    INSTAGRAM = "instagram"
    TIKTOK = "tiktok"
    FACEBOOK = "facebook"


class ConnectionStatusEnum(str, enum.Enum):
    CONNECTED = "connected"
    DISCONNECTED = "disconnected"
    ERROR = "error"


class SocialAccount(Base):
    __tablename__ = "social_accounts"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    team_id = Column(String(36), ForeignKey("teams.id", ondelete="CASCADE"), nullable=False)
    platform = Column(Enum(PlatformEnum), nullable=False)
    account_name = Column(String(255), nullable=False)
    account_id = Column(String(255), nullable=False)
    
    # OAuth tokens (encrypted in production)
    access_token = Column(Text, nullable=True)
    refresh_token = Column(Text, nullable=True)
    token_expires_at = Column(DateTime, nullable=True)
    
    # Account info
    followers = Column(Integer, default=0)
    rating = Column(Float, nullable=True)
    review_count = Column(Integer, nullable=True)
    
    status = Column(Enum(ConnectionStatusEnum), default=ConnectionStatusEnum.CONNECTED)
    
    connected_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    team = relationship("Team", back_populates="social_accounts")
    comments = relationship("Comment", back_populates="social_account", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<SocialAccount {self.platform.value}:{self.account_name}>"

