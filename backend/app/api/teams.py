from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.user import User
from app.models.team import Team, TeamMember, RoleEnum, MemberStatusEnum
from app.schemas.team import TeamCreate, TeamResponse, TeamMemberResponse
from app.core.security import get_current_user

router = APIRouter(prefix="/teams", tags=["Teams"])


@router.get("/", response_model=List[TeamResponse])
async def list_user_teams(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List teams the user belongs to"""
    memberships = db.query(TeamMember).filter(
        TeamMember.user_id == current_user.id
    ).all()
    
    teams = []
    for membership in memberships:
        team = db.query(Team).filter(Team.id == membership.team_id).first()
        if team:
            member_count = db.query(TeamMember).filter(
                TeamMember.team_id == team.id,
                TeamMember.status == MemberStatusEnum.ACTIVE
            ).count()
            teams.append({
                "id": team.id,
                "name": team.name,
                "created_at": team.created_at,
                "member_count": member_count
            })
    
    return teams


@router.post("/", response_model=TeamResponse, status_code=status.HTTP_201_CREATED)
async def create_team(
    team_data: TeamCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new team"""
    team = Team(name=team_data.name)
    db.add(team)
    db.flush()
    
    # Add current user as owner
    membership = TeamMember(
        user_id=current_user.id,
        team_id=team.id,
        role=RoleEnum.OWNER,
        status=MemberStatusEnum.ACTIVE
    )
    db.add(membership)
    db.commit()
    db.refresh(team)
    
    return {
        "id": team.id,
        "name": team.name,
        "created_at": team.created_at,
        "member_count": 1
    }


@router.get("/{team_id}/members", response_model=List[TeamMemberResponse])
async def list_team_members(
    team_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List team members"""
    # Verify user is member of team
    membership = db.query(TeamMember).filter(
        TeamMember.team_id == team_id,
        TeamMember.user_id == current_user.id
    ).first()
    
    if not membership:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="このチームへのアクセス権がありません"
        )
    
    members = db.query(TeamMember).filter(TeamMember.team_id == team_id).all()
    
    result = []
    for member in members:
        user = db.query(User).filter(User.id == member.user_id).first()
        if user:
            result.append({
                "id": member.id,
                "user_id": user.id,
                "user_name": user.name,
                "user_email": user.email,
                "role": member.role.value,
                "status": member.status.value,
                "created_at": member.created_at
            })
    
    return result


@router.post("/{team_id}/invite")
async def invite_member(
    team_id: str,
    email: str,
    role: str = "staff",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Invite a new member to the team"""
    # Verify user is admin or owner
    membership = db.query(TeamMember).filter(
        TeamMember.team_id == team_id,
        TeamMember.user_id == current_user.id
    ).first()
    
    if not membership or membership.role == RoleEnum.STAFF:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="メンバーを招待する権限がありません"
        )
    
    # Check if user exists
    invited_user = db.query(User).filter(User.email == email).first()
    
    if not invited_user:
        # In production, send invitation email
        return {
            "message": f"{email}に招待メールを送信しました",
            "status": "pending"
        }
    
    # Check if already a member
    existing = db.query(TeamMember).filter(
        TeamMember.team_id == team_id,
        TeamMember.user_id == invited_user.id
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="このユーザーは既にチームメンバーです"
        )
    
    # Add as member
    new_member = TeamMember(
        user_id=invited_user.id,
        team_id=team_id,
        role=RoleEnum(role),
        status=MemberStatusEnum.ACTIVE
    )
    db.add(new_member)
    db.commit()
    
    return {"message": f"{email}をチームに追加しました"}


@router.patch("/{team_id}/members/{member_id}/role")
async def update_member_role(
    team_id: str,
    member_id: str,
    role: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a member's role"""
    # Verify user is owner
    user_membership = db.query(TeamMember).filter(
        TeamMember.team_id == team_id,
        TeamMember.user_id == current_user.id
    ).first()
    
    if not user_membership or user_membership.role != RoleEnum.OWNER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="権限を変更する権限がありません"
        )
    
    # Update member role
    member = db.query(TeamMember).filter(
        TeamMember.id == member_id,
        TeamMember.team_id == team_id
    ).first()
    
    if not member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="メンバーが見つかりません"
        )
    
    try:
        member.role = RoleEnum(role)
        db.commit()
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="無効な役割です"
        )
    
    return {"message": "役割を更新しました"}


@router.delete("/{team_id}/members/{member_id}")
async def remove_member(
    team_id: str,
    member_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Remove a member from the team"""
    # Verify user is admin or owner
    user_membership = db.query(TeamMember).filter(
        TeamMember.team_id == team_id,
        TeamMember.user_id == current_user.id
    ).first()
    
    if not user_membership or user_membership.role == RoleEnum.STAFF:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="メンバーを削除する権限がありません"
        )
    
    member = db.query(TeamMember).filter(
        TeamMember.id == member_id,
        TeamMember.team_id == team_id
    ).first()
    
    if not member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="メンバーが見つかりません"
        )
    
    # Cannot remove owner
    if member.role == RoleEnum.OWNER:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="オーナーは削除できません"
        )
    
    db.delete(member)
    db.commit()
    
    return {"message": "メンバーを削除しました"}

