from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.models.user import User
from app.models.team import TeamMember
from app.models.comment import Comment, CommentStatusEnum, SentimentEnum, UrgencyEnum, RiskLevelEnum, CategoryEnum
from app.models.social_account import PlatformEnum
from app.schemas.comment import CommentResponse, CommentAnalysis
from app.core.security import get_current_user
from app.services.ai_service import ai_service

router = APIRouter(prefix="/comments", tags=["Comments"])


def get_user_team_id(user: User, db: Session) -> str:
    """Get the team ID for a user"""
    membership = db.query(TeamMember).filter(TeamMember.user_id == user.id).first()
    if not membership:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="チームに所属していません"
        )
    return membership.team_id


@router.get("/", response_model=List[CommentResponse])
async def list_comments(
    status: Optional[str] = None,
    platform: Optional[str] = None,
    sentiment: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List comments for the user's team"""
    team_id = get_user_team_id(current_user, db)
    
    query = db.query(Comment).filter(Comment.team_id == team_id)
    
    if status:
        query = query.filter(Comment.status == status)
    if platform:
        query = query.filter(Comment.platform == platform)
    if sentiment:
        query = query.filter(Comment.sentiment == sentiment)
    
    comments = query.order_by(Comment.posted_at.desc()).offset(skip).limit(limit).all()
    
    return comments


@router.get("/{comment_id}", response_model=CommentResponse)
async def get_comment(
    comment_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific comment"""
    team_id = get_user_team_id(current_user, db)
    
    comment = db.query(Comment).filter(
        Comment.id == comment_id,
        Comment.team_id == team_id
    ).first()
    
    if not comment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="コメントが見つかりません"
        )
    
    return comment


@router.post("/{comment_id}/analyze", response_model=CommentAnalysis)
async def analyze_comment(
    comment_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Analyze a comment with AI"""
    team_id = get_user_team_id(current_user, db)
    
    comment = db.query(Comment).filter(
        Comment.id == comment_id,
        Comment.team_id == team_id
    ).first()
    
    if not comment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="コメントが見つかりません"
        )
    
    # Perform AI analysis
    analysis = ai_service.analyze_comment(
        content=comment.content,
        platform=comment.platform.value,
        rating=comment.rating
    )
    
    # Update comment with analysis results
    comment.sentiment = SentimentEnum(analysis.sentiment)
    comment.urgency = UrgencyEnum(analysis.urgency)
    comment.risk_level = RiskLevelEnum(analysis.risk_level)
    comment.category = CategoryEnum(analysis.category)
    
    db.commit()
    
    return analysis


@router.patch("/{comment_id}/status")
async def update_comment_status(
    comment_id: str,
    status: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update comment status"""
    team_id = get_user_team_id(current_user, db)
    
    comment = db.query(Comment).filter(
        Comment.id == comment_id,
        Comment.team_id == team_id
    ).first()
    
    if not comment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="コメントが見つかりません"
        )
    
    try:
        comment.status = CommentStatusEnum(status)
        db.commit()
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="無効なステータスです"
        )
    
    return {"message": "ステータスを更新しました"}


@router.get("/stats/summary")
async def get_comment_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get comment statistics for dashboard"""
    team_id = get_user_team_id(current_user, db)
    
    total = db.query(Comment).filter(Comment.team_id == team_id).count()
    unreplied = db.query(Comment).filter(
        Comment.team_id == team_id,
        Comment.status.in_([CommentStatusEnum.NEW, CommentStatusEnum.UNREPLIED])
    ).count()
    high_risk = db.query(Comment).filter(
        Comment.team_id == team_id,
        Comment.risk_level == RiskLevelEnum.HIGH
    ).count()
    
    # Sentiment breakdown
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
        "total": total,
        "unreplied": unreplied,
        "high_risk": high_risk,
        "sentiment": {
            "positive": positive,
            "neutral": neutral,
            "negative": negative
        }
    }

