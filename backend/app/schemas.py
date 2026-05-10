from pydantic import BaseModel, EmailStr, Field
from typing import Optional

# --- KULLANICI (USER) ŞEMALARI ---

class UserCreate(BaseModel):
    email: EmailStr
    password: str

    # DB'de varchar, bu yüzden str tutuyoruz (frontend artık "5" gönderecek)
    enneagram_type: Optional[str] = None

    # "sp" | "so" | "sx"
    instinctual_variant: Optional[str] = None

    # MovieLens age code: 1,18,25,35,45,50,56 (default 25)
    age_code: Optional[int] = Field(default=25)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: EmailStr
    enneagram_type: Optional[str] = None
    instinctual_variant: Optional[str] = None
    age_code: int
    is_active: bool

    class Config:
        from_attributes = True


# --- TOKEN (GİRİŞ) ŞEMALARI ---

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None


# --- FİLM (MOVIE) ŞEMALARI ---

class MovieBase(BaseModel):
    title: str
    year: int
    genre: str
    director: Optional[str] = None
    poster_url: Optional[str] = None

class MovieCreate(MovieBase):
    pass

class MovieResponse(MovieBase):
    id: int

    class Config:
        from_attributes = True
