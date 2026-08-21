import jwt
from fastapi import Depends, HTTPException, status, Header
from typing import Optional
from utils.config import settings

class AuthenticatedUser:
    def __init__(self, user_id: str, role: str, email: str = "", full_name: str = ""):
        self.id = user_id
        self.user_id = user_id
        self.role = role
        self.email = email
        self.full_name = full_name

def get_current_user(authorization: Optional[str] = Header(None)) -> AuthenticatedUser:
    """
    Extracts and verifies Bearer JWT token from Authorization header.
    If no header provided, returns anonymous / default user for development flexibility.
    """
    if not authorization:
        # Development fallback if header is omitted
        return AuthenticatedUser(
            user_id="anonymous",
            role="NORMAL",
            email="guest@easitex.com",
            full_name="Guest User"
        )
    
    parts = authorization.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authorization header format. Must be Bearer <token>"
        )
    
    token = parts[1]
    
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])
        return AuthenticatedUser(
            user_id=payload.get("id") or payload.get("userId") or payload.get("sub", ""),
            role=payload.get("role", "NORMAL").upper(),
            email=payload.get("email", ""),
            full_name=payload.get("fullName", "")
        )
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="JWT token has expired."
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid JWT token."
        )
