from sqlalchemy import Column, String, DateTime, Enum, ForeignKey, Integer
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
import enum

from app.database import Base


class PlanEnum(str, enum.Enum):
    STARTER = "starter"
    PRO = "pro"
    BUSINESS = "business"


class SubscriptionStatusEnum(str, enum.Enum):
    ACTIVE = "active"
    CANCELED = "canceled"
    PAST_DUE = "past_due"


class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    team_id = Column(String(36), ForeignKey("teams.id", ondelete="CASCADE"), unique=True, nullable=False)
    
    plan = Column(Enum(PlanEnum), default=PlanEnum.STARTER)
    status = Column(Enum(SubscriptionStatusEnum), default=SubscriptionStatusEnum.ACTIVE)
    
    # Billing period
    current_period_start = Column(DateTime, nullable=False)
    current_period_end = Column(DateTime, nullable=False)
    
    # Usage
    ai_replies_used = Column(Integer, default=0)
    ai_replies_limit = Column(Integer, default=500)  # Starter plan default
    accounts_limit = Column(Integer, default=3)
    members_limit = Column(Integer, default=5)
    
    # Stripe (optional)
    stripe_customer_id = Column(String(255), nullable=True)
    stripe_subscription_id = Column(String(255), nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    team = relationship("Team", back_populates="subscription")
    
    def __repr__(self):
        return f"<Subscription {self.plan.value} for team {self.team_id}>"
    
    @property
    def is_active(self) -> bool:
        return self.status == SubscriptionStatusEnum.ACTIVE
    
    @property
    def ai_replies_remaining(self) -> int:
        return max(0, self.ai_replies_limit - self.ai_replies_used)

