from typing import Any, Optional

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from .ai_model import load_ai_model, predict_movies
from .auth import create_access_token, decode_token, get_password_hash, verify_password
from .database import Base, engine, get_db
from .models import Movie, User
from .schemas import UserCreate

app = FastAPI(title="Film Recommendation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")


@app.on_event("startup")
def startup_event():
    load_ai_model()


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    payload = decode_token(token)
    if not payload or not (email := payload.get("sub")):
        raise HTTPException(status_code=401, detail="Invalid token")

    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


def normalize_age_code(age_value: Optional[int]) -> int:
    if age_value is None:
        return 25
    age = int(age_value)

    if age in {1, 18, 25, 35, 45, 50, 56}:
        return age
    if age < 18:
        return 1
    if age <= 24:
        return 18
    if age <= 34:
        return 25
    if age <= 44:
        return 35
    if age <= 49:
        return 45
    if age <= 55:
        return 50
    return 56


def parse_enneagram_type(value: Optional[str]) -> int:
    if value is None:
        raise HTTPException(status_code=400, detail="enneagram_type is required")

    digits = "".join([c for c in str(value).strip() if c.isdigit()])
    if not digits:
        raise HTTPException(status_code=400, detail="invalid enneagram_type")
    return int(digits)


def normalize_instinctual_variant(value: Optional[str]) -> str:
    if value is None:
        raise HTTPException(status_code=400, detail="instinctual_variant is required")

    variant = str(value).strip().lower()
    if variant not in {"sp", "so", "sx"}:
        raise HTTPException(status_code=400, detail="instinctual_variant must be sp, so or sx")
    return variant


@app.post("/register")
def register(user: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == user.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = User(
        email=user.email,
        hashed_password=get_password_hash(user.password),
        enneagram_type=str(parse_enneagram_type(user.enneagram_type)),
        instinctual_variant=normalize_instinctual_variant(user.instinctual_variant),
        age_code=normalize_age_code(user.age_code),
        is_active=True,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"msg": "User created", "user_id": new_user.id}


@app.post("/token")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")

    return {
        "access_token": create_access_token(data={"sub": user.email}),
        "token_type": "bearer",
    }


@app.get("/predict")
def get_recommendations(
    age_code: Optional[int] = None,
    top_n: int = 12,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    final_age_code = normalize_age_code(age_code if age_code is not None else current_user.age_code)
    user_profile = {
        "enneagram_type": parse_enneagram_type(current_user.enneagram_type),
        "instinctual_variant": normalize_instinctual_variant(current_user.instinctual_variant),
    }

    predictions = predict_movies(
        enneagram_type=user_profile["enneagram_type"],
        instinctual_variant=user_profile["instinctual_variant"],
        age_code=final_age_code,
        top_n=top_n,
    )

    if not predictions:
        raise HTTPException(status_code=404, detail="No recommendations available")

    movie_ids = [int(item["MovieId"]) for item in predictions if isinstance(item, dict) and "MovieId" in item]
    if not movie_ids:
        raise HTTPException(status_code=404, detail="No movie IDs returned")

    movies = db.query(Movie).filter(Movie.id.in_(movie_ids)).all()
    movie_map = {movie.id: movie for movie in movies}
    if not movie_map:
        raise HTTPException(status_code=404, detail="No matching movies found")

    recommendations = []
    prediction_map = {int(item["MovieId"]): item for item in predictions if isinstance(item, dict) and "MovieId" in item}

    for rank, movie_id in enumerate(movie_ids, start=1):
        movie = movie_map.get(movie_id)
        if movie is None:
            continue

        prediction = prediction_map.get(movie_id, {})
        recommendations.append(
            {
                "id": movie.id,
                "title": movie.title,
                "year": getattr(movie, "year", None),
                "genre": getattr(movie, "genre", None),
                "poster_url": getattr(movie, "poster_url", None),
                "predicted_rating": float(prediction.get("Predicted_Rating")) if prediction.get("Predicted_Rating") is not None else None,
                "content_rating": prediction.get("Content_Rating"),
                "reason": f"Top {rank} recommendation",
            }
        )

    return {"recommendations": recommendations}
