from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from jose import jwt, JWTError

from ..database import get_db
from ..models import User
from ..schemas import UserCreate, UserOut, Token, RefreshIn
from ..auth import (hash_password, verify_password, create_token,
                    get_current_user, SECRET_KEY, ALGORITHM,
                    ACCESS_TTL, REFRESH_TTL)

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", status_code=201, response_model=UserOut)
def register(data: UserCreate, db=Depends(get_db)):
    if db.query(User).filter_by(email=data.email).first():
        raise HTTPException(409, "Пользователь с таким email уже существует")
    user = User(username=data.username, email=data.email,
                password_hash=hash_password(data.password))
    db.add(user); db.commit(); db.refresh(user)
    return user


@router.post("/login", response_model=Token)
def login(form: OAuth2PasswordRequestForm = Depends(), db=Depends(get_db)):
    user = db.query(User).filter_by(username=form.username).first()
    if not user or not verify_password(form.password, user.password_hash):
        raise HTTPException(401, "Неверный логин или пароль")
    return Token(
        access_token=create_token(str(user.id), ACCESS_TTL, "access"),
        refresh_token=create_token(str(user.id), REFRESH_TTL, "refresh"))


@router.post("/refresh", response_model=Token)
def refresh(body: RefreshIn):
    try:
        payload = jwt.decode(body.refresh_token, SECRET_KEY, algorithms=[ALGORITHM])
        if payload.get("type") != "refresh":
            raise JWTError()
        uid = payload["sub"]
    except JWTError:
        raise HTTPException(401, "Недействительный refresh-токен")
    return Token(access_token=create_token(uid, ACCESS_TTL, "access"),
                 refresh_token=create_token(uid, REFRESH_TTL, "refresh"))


@router.get("/profile", response_model=UserOut)
def profile(user=Depends(get_current_user)):
    return user
