from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.api.schemas import RuleOut, RuleStatusUpdate
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.models import Rule, User
from app.api.schemas import OnboardingRulesUpdate

router = APIRouter(
    prefix="/api/rules", 
    tags=["rules"], 
) 


@router.get("/", response_model=list[RuleOut])
def list_rules(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)):

    return db.query(Rule).filter(
        Rule.user_id == current_user.id
    ).order_by(Rule.priority).all()

@router.patch("/onboarding", response_model=list[RuleOut])
def update_onboarding_rules(
    payload: OnboardingRulesUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rules = db.query(Rule).filter(
        Rule.user_id == current_user.id,
        Rule.is_active == True
    ).all()

    by_name = {r.name: r for r in rules}

    rent = by_name.get("Rent lock")
    if rent:
        if payload.rent_amount is not None:
            rent.fixed_amount = payload.rent_amount
            rent.condition_value = payload.rent_amount

    tax = by_name.get("Tax")
    if tax:
        if payload.tax_percent is not None:
            tax.percentage = payload.tax_percent

    savings = by_name.get("Savings (capped)")
    if savings:
        if payload.savings_percent is not None:
            savings.percentage = payload.savings_percent
        if payload.savings_cap is not None:
            savings.condition_value = payload.savings_cap

    free = by_name.get("Free to spend")
    if free:
        if payload.free_percent is not None:
            free.percentage = payload.free_percent
    print(db.dirty)
    db.commit()

    return db.query(Rule).filter(
        Rule.user_id == current_user.id
    ).order_by(Rule.priority).all()



@router.patch("/{rule_id}/status", response_model=RuleOut)
def update_rule_status(
    rule_id: str,
    payload: RuleStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rule = db.query(Rule).filter(
        Rule.id == rule_id,
        Rule.user_id == current_user.id
    ).first()

    if rule is None:
        raise HTTPException(
            status_code=404,
            detail="Rule not found"
        )

    rule.is_active = payload.status

    try:
        db.commit()

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Could not update rule status"
        )

    db.refresh(rule)

    return rule
