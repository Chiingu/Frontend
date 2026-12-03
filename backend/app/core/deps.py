from fastapi import Request, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decode_token
from app.core.token_transport import extract_token, unauthorized
from app.models.models import User


def get_current_user(request: Request, db: Session = Depends(get_db)) -> User:
    token = extract_token(request)
    if not token:
        raise unauthorized("Not authenticated")

    user_id = decode_token(token)          # None if expired, bad signature, or malformed
    if user_id is None:
        raise unauthorized("Invalid or expired token")

    user = db.query(User).filter(User.id == user_id).first()
    if user is None:                       # e.g. account deleted
        raise unauthorized("User no longer exists")

    return user