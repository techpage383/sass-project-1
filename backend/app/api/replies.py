from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from app.database import get_db
from app.models.user import User
from app.models.team import TeamMember
from app.models.comment import Comment, CommentStatusEnum
from app.models.reply import ReplyDraft, DraftStatusEnum, AutoReplyRule
from app.models.social_account import PlatformEnum
from app.models.subscription import Subscription
from app.schemas.reply import (
    ReplyDraftCreate, ReplyDraftResponse, ReplyDraftUpdate,
    ReplyGenerateRequest, ReplyGenerateResponse,
    AutoReplyRuleCreate, AutoReplyRuleResponse, AutoReplyRuleUpdate
)
from app.core.security import get_current_user
from app.services.ai_service import ai_service

router = APIRouter(prefix="/replies", tags=["Replies"])


def get_user_team_id(user: User, db: Session) -> str:
    """Get the team ID for a user"""
    membership = db.query(TeamMember).filter(TeamMember.user_id == user.id).first()
    if not membership:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="チームに所属していません"
        )
    return membership.team_id


def check_ai_limit(team_id: str, db: Session) -> bool:
    """Check if team has remaining AI reply quota"""
    subscription = db.query(Subscription).filter(Subscription.team_id == team_id).first()
    if not subscription:
        return False
    return subscription.ai_replies_used < subscription.ai_replies_limit


def increment_ai_usage(team_id: str, db: Session):
    """Increment AI usage counter"""
    subscription = db.query(Subscription).filter(Subscription.team_id == team_id).first()
    if subscription:
        subscription.ai_replies_used += 1
        db.commit()


# ============ Reply Drafts ============

@router.get("/drafts", response_model=List[ReplyDraftResponse])
async def list_drafts(
    status: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List reply drafts"""
    team_id = get_user_team_id(current_user, db)
    
    query = db.query(ReplyDraft).filter(ReplyDraft.team_id == team_id)
    
    if status:
        query = query.filter(ReplyDraft.status == status)
    
    drafts = query.order_by(ReplyDraft.created_at.desc()).offset(skip).limit(limit).all()
    
    return drafts


@router.get("/drafts/with-comments")
async def list_drafts_with_comments(
    status: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List reply drafts with original comment data"""
    team_id = get_user_team_id(current_user, db)
    
    query = db.query(ReplyDraft).filter(ReplyDraft.team_id == team_id)
    
    if status:
        query = query.filter(ReplyDraft.status == status)
    
    drafts = query.order_by(ReplyDraft.created_at.desc()).offset(skip).limit(limit).all()
    
    result = []
    for draft in drafts:
        comment = db.query(Comment).filter(Comment.id == draft.comment_id).first()
        result.append({
            "id": draft.id,
            "comment_id": draft.comment_id,
            "content": draft.content,
            "status": draft.status.value if hasattr(draft.status, 'value') else draft.status,
            "created_at": draft.created_at.isoformat() if draft.created_at else None,
            "posted_at": draft.posted_at.isoformat() if draft.posted_at else None,
            "original_author": comment.author_name if comment else "Unknown",
            "original_content": comment.content if comment else "",
            "platform": comment.platform.value if comment and hasattr(comment.platform, 'value') else (comment.platform if comment else "google"),
        })
    
    return result


@router.get("/drafts/stats")
async def get_draft_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get draft statistics"""
    team_id = get_user_team_id(current_user, db)
    
    draft_count = db.query(ReplyDraft).filter(
        ReplyDraft.team_id == team_id,
        ReplyDraft.status == DraftStatusEnum.DRAFT
    ).count()
    
    approved_count = db.query(ReplyDraft).filter(
        ReplyDraft.team_id == team_id,
        ReplyDraft.status == DraftStatusEnum.APPROVED
    ).count()
    
    posted_count = db.query(ReplyDraft).filter(
        ReplyDraft.team_id == team_id,
        ReplyDraft.status == DraftStatusEnum.POSTED
    ).count()
    
    return {
        "draft": draft_count,
        "approved": approved_count,
        "posted": posted_count
    }


@router.post("/drafts", response_model=ReplyDraftResponse, status_code=status.HTTP_201_CREATED)
async def create_draft(
    draft_data: ReplyDraftCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new reply draft"""
    team_id = get_user_team_id(current_user, db)
    
    # Verify comment exists and belongs to team
    comment = db.query(Comment).filter(
        Comment.id == draft_data.comment_id,
        Comment.team_id == team_id
    ).first()
    
    if not comment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="コメントが見つかりません"
        )
    
    draft = ReplyDraft(
        team_id=team_id,
        comment_id=draft_data.comment_id,
        content=draft_data.content
    )
    db.add(draft)
    db.commit()
    db.refresh(draft)
    
    return draft


@router.patch("/drafts/{draft_id}", response_model=ReplyDraftResponse)
async def update_draft(
    draft_id: str,
    update_data: ReplyDraftUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a reply draft"""
    team_id = get_user_team_id(current_user, db)
    
    draft = db.query(ReplyDraft).filter(
        ReplyDraft.id == draft_id,
        ReplyDraft.team_id == team_id
    ).first()
    
    if not draft:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="ドラフトが見つかりません"
        )
    
    if update_data.content is not None:
        draft.content = update_data.content
    
    if update_data.status is not None:
        try:
            new_status = DraftStatusEnum(update_data.status)
            draft.status = new_status
            if new_status == DraftStatusEnum.POSTED:
                draft.posted_at = datetime.utcnow()
                # Update comment status
                comment = db.query(Comment).filter(Comment.id == draft.comment_id).first()
                if comment:
                    comment.status = CommentStatusEnum.REPLIED
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="無効なステータスです"
            )
    
    db.commit()
    db.refresh(draft)
    
    return draft


@router.delete("/drafts/{draft_id}")
async def delete_draft(
    draft_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a reply draft"""
    team_id = get_user_team_id(current_user, db)
    
    draft = db.query(ReplyDraft).filter(
        ReplyDraft.id == draft_id,
        ReplyDraft.team_id == team_id
    ).first()
    
    if not draft:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="ドラフトが見つかりません"
        )
    
    db.delete(draft)
    db.commit()
    
    return {"message": "ドラフトを削除しました"}


# ============ AI Reply Generation ============

@router.post("/generate", response_model=ReplyGenerateResponse)
async def generate_replies(
    request: ReplyGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate AI reply options for a comment"""
    team_id = get_user_team_id(current_user, db)
    
    # Check AI limit
    if not check_ai_limit(team_id, db):
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail="AI返信の月間上限に達しました。プランをアップグレードしてください。"
        )
    
    # Get comment
    comment = db.query(Comment).filter(
        Comment.id == request.comment_id,
        Comment.team_id == team_id
    ).first()
    
    if not comment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="コメントが見つかりません"
        )
    
    # Generate replies
    options = ai_service.generate_replies(
        comment=comment.content,
        platform=comment.platform.value if hasattr(comment.platform, 'value') else comment.platform,
        num_options=request.num_options,
        use_emoji=request.use_emoji,
        sentiment=comment.sentiment.value if comment.sentiment and hasattr(comment.sentiment, 'value') else comment.sentiment
    )
    
    # Increment usage
    increment_ai_usage(team_id, db)
    
    return ReplyGenerateResponse(
        options=options,
        comment_id=request.comment_id
    )


# ============ Auto Reply Rules ============

@router.get("/rules", response_model=List[AutoReplyRuleResponse])
async def list_rules(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List auto reply rules"""
    team_id = get_user_team_id(current_user, db)
    
    rules = db.query(AutoReplyRule).filter(
        AutoReplyRule.team_id == team_id
    ).order_by(AutoReplyRule.created_at.desc()).all()
    
    return rules


@router.post("/rules", response_model=AutoReplyRuleResponse, status_code=status.HTTP_201_CREATED)
async def create_rule(
    rule_data: AutoReplyRuleCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create an auto reply rule"""
    team_id = get_user_team_id(current_user, db)
    
    rule = AutoReplyRule(
        team_id=team_id,
        name=rule_data.name,
        platform=PlatformEnum(rule_data.platform),
        min_rating=rule_data.min_rating,
        safe_only=rule_data.safe_only,
        template=rule_data.template
    )
    
    db.add(rule)
    db.commit()
    db.refresh(rule)
    
    return rule


@router.patch("/rules/{rule_id}", response_model=AutoReplyRuleResponse)
async def update_rule(
    rule_id: str,
    update_data: AutoReplyRuleUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update an auto reply rule"""
    team_id = get_user_team_id(current_user, db)
    
    rule = db.query(AutoReplyRule).filter(
        AutoReplyRule.id == rule_id,
        AutoReplyRule.team_id == team_id
    ).first()
    
    if not rule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="ルールが見つかりません"
        )
    
    for field, value in update_data.model_dump(exclude_unset=True).items():
        setattr(rule, field, value)
    
    db.commit()
    db.refresh(rule)
    
    return rule


@router.delete("/rules/{rule_id}")
async def delete_rule(
    rule_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete an auto reply rule"""
    team_id = get_user_team_id(current_user, db)
    
    rule = db.query(AutoReplyRule).filter(
        AutoReplyRule.id == rule_id,
        AutoReplyRule.team_id == team_id
    ).first()
    
    if not rule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="ルールが見つかりません"
        )
    
    db.delete(rule)
    db.commit()
    
    return {"message": "ルールを削除しました"}
