# backend/app/models.py

from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Float
from sqlalchemy.orm import relationship

from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)

    # DB'de VARCHAR
    enneagram_type = Column(String, nullable=True)
    instinctual_variant = Column(String, nullable=True)

    is_active = Column(Boolean, default=True)
    age_code = Column(Integer, nullable=False, default=25)

    # ratings FK: ratings.user_id -> users.id
    ratings = relationship("Rating", back_populates="user", cascade="all, delete-orphan")


class Movie(Base):
    __tablename__ = "movies"

    id = Column(Integer, primary_key=True, index=True)  # Eğer MovieLens MovieId ile aynıysa süper
    title = Column(String, nullable=False)
    year = Column(Integer, nullable=True)
    genre = Column(String, nullable=True)
    director = Column(String, nullable=True)
    poster_url = Column(String, nullable=True)

    ratings = relationship("Rating", back_populates="movie", cascade="all, delete-orphan")


class Rating(Base):
    __tablename__ = "ratings"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    movie_id = Column(Integer, ForeignKey("movies.id", ondelete="CASCADE"), nullable=False)

    rating = Column(Float, nullable=True)

    user = relationship("User", back_populates="ratings")
    movie = relationship("Movie", back_populates="ratings")

