from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta

from app.database import get_db
from app.models.user import User
from app.models.team import TeamMember
from app.models.comment import Comment, CommentStatusEnum, SentimentEnum, RiskLevelEnum
from app.models.reply import ReplyDraft, DraftStatusEnum
from app.models.social_account import SocialAccount, PlatformEnum
from app.models.subscription import Subscription
from app.core.security import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


def get_user_team_id(user: User, db: Session) -> str:
    """Get the team ID for a user"""
    membership = db.query(TeamMember).filter(TeamMember.user_id == user.id).first()
    if not membership:
        raise HTTPException(
            status_code=403,
            detail="チームに所属していません"
        )
    return membership.team_id


@router.get("/stats")
async def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get main dashboard statistics"""
    team_id = get_user_team_id(current_user, db)
    
    # Unreplied comments
    unreplied_count = db.query(Comment).filter(
        Comment.team_id == team_id,
        Comment.status.in_([CommentStatusEnum.NEW, CommentStatusEnum.UNREPLIED])
    ).count()
    
    # High risk comments
    risk_count = db.query(Comment).filter(
        Comment.team_id == team_id,
        Comment.risk_level == RiskLevelEnum.HIGH
    ).count()
    
    # Average response time (mock - would need reply timestamps in production)
    avg_response_hours = 2.4
    
    # Google rating (from social accounts)
    google_account = db.query(SocialAccount).filter(
        SocialAccount.team_id == team_id,
        SocialAccount.platform == PlatformEnum.GOOGLE
    ).first()
    google_rating = google_account.rating if google_account else None
    
    return {
        "unreplied_count": unreplied_count,
        "risk_count": risk_count,
        "avg_response_hours": avg_response_hours,
        "google_rating": google_rating
    }


@router.get("/sentiment-breakdown")
async def get_sentiment_breakdown(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get sentiment breakdown for pie chart"""
    team_id = get_user_team_id(current_user, db)
    
    total = db.query(Comment).filter(
        Comment.team_id == team_id,
        Comment.sentiment.isnot(None)
    ).count()
    
    if total == 0:
        return {
            "positive": 0,
            "neutral": 0,
            "negative": 0,
            "positive_percent": 0,
            "neutral_percent": 0,
            "negative_percent": 0
        }
    
    positive = db.query(Comment).filter(
        Comment.team_id == team_id,
        Comment.sentiment == SentimentEnum.POSITIVE
    ).count()
    
    neutral = db.query(Comment).filter(
        Comment.team_id == team_id,
        Comment.sentiment == SentimentEnum.NEUTRAL
    ).count()
    
    negative = db.query(Comment).filter(
        Comment.team_id == team_id,
        Comment.sentiment == SentimentEnum.NEGATIVE
    ).count()
    
    return {
        "positive": positive,
        "neutral": neutral,
        "negative": negative,
        "positive_percent": round(positive / total * 100, 1),
        "neutral_percent": round(neutral / total * 100, 1),
        "negative_percent": round(negative / total * 100, 1)
    }


@router.get("/platform-breakdown")
async def get_platform_breakdown(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get comments count by platform"""
    team_id = get_user_team_id(current_user, db)
    
    platforms = {}
    for platform in PlatformEnum:
        count = db.query(Comment).filter(
            Comment.team_id == team_id,
            Comment.platform == platform
        ).count()
        platforms[platform.value] = count
    
    return platforms


@router.get("/rating-trend")
async def get_rating_trend(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get Google rating trend over time (mock data for now)"""
    # In production, this would query historical rating data
    return [
        {"month": "1月", "rating": 4.2},
        {"month": "2月", "rating": 4.3},
        {"month": "3月", "rating": 4.1},
        {"month": "4月", "rating": 4.4},
        {"month": "5月", "rating": 4.5},
        {"month": "6月", "rating": 4.6},
        {"month": "7月", "rating": 4.5},
    ]


@router.get("/usage")
async def get_usage_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get subscription usage statistics"""
    team_id = get_user_team_id(current_user, db)
    
    subscription = db.query(Subscription).filter(
        Subscription.team_id == team_id
    ).first()
    
    if not subscription:
        return {
            "plan": "starter",
            "ai_replies_used": 0,
            "ai_replies_limit": 500,
            "accounts_used": 0,
            "accounts_limit": 3,
            "members_used": 1,
            "members_limit": 5
        }
    
    accounts_count = db.query(SocialAccount).filter(
        SocialAccount.team_id == team_id
    ).count()
    
    members_count = db.query(TeamMember).filter(
        TeamMember.team_id == team_id
    ).count()
    
    return {
        "plan": subscription.plan.value,
        "ai_replies_used": subscription.ai_replies_used,
        "ai_replies_limit": subscription.ai_replies_limit,
        "accounts_used": accounts_count,
        "accounts_limit": subscription.accounts_limit,
        "members_used": members_count,
        "members_limit": subscription.members_limit,
        "current_period_end": subscription.current_period_end.isoformat()
    }


@router.get("/recent-alerts")
async def get_recent_alerts(
    limit: int = 5,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get recent high-risk comments as alerts"""
    team_id = get_user_team_id(current_user, db)
    
    alerts = db.query(Comment).filter(
        Comment.team_id == team_id,
        Comment.risk_level.in_([RiskLevelEnum.HIGH, RiskLevelEnum.MEDIUM])
    ).order_by(Comment.posted_at.desc()).limit(limit).all()
    
    return [
        {
            "id": alert.id,
            "content": alert.content[:100] + "..." if len(alert.content) > 100 else alert.content,
            "platform": alert.platform.value,
            "risk_level": alert.risk_level.value,
            "posted_at": alert.posted_at.isoformat()
        }
        for alert in alerts
    ]

