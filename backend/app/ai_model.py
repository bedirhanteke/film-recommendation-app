from __future__ import annotations

from pathlib import Path
import pickle

import numpy as np
import pandas as pd
import tensorflow as tf
from sklearn.metrics.pairwise import cosine_similarity

BASE_DIR = Path(__file__).resolve().parents[1]
MODELS_DIR = BASE_DIR / "models"
DATA_DIR = BASE_DIR / "data"

MODEL_PATH = MODELS_DIR / "ncf_enneagram_model.keras"
PREP_PATH = MODELS_DIR / "ncf_enneagram_model_preprocessing.pkl"

MOVIES_CSV = DATA_DIR / "movies_enriched.csv"
RATINGS_CSV = DATA_DIR / "alt_rating_hazir.csv"
USERS_CSV = DATA_DIR / "users_final_encoded.csv"


# =============================================================================
# GLOBALS
# =============================================================================

model: tf.keras.Model | None = None
bundle: dict = {}


# =============================================================================
# HELPERS
# =============================================================================

def _normalize_content_rating(s: pd.Series) -> pd.Series:
    return (
        s.fillna("NR")
        .astype(str)
        .str.strip()
        .str.upper()
    )


def _is_minor(age_code: int) -> bool:
    # MovieLens: age_code == 1 => <18
    return int(age_code) == 1


def _allowed_ratings(age_code: int) -> set[str]:
    # <18 için güvenli liste
    if _is_minor(age_code):
        return {"G", "PG", "PG-13"}
    # yetişkin: hepsi (filtre yok)
    return set(bundle["content_encoder"].classes_)


def _safe_transform_labelencoder(le, values, fallback_value):
    """
    LabelEncoder.transform unknown value'da hata verir.
    Unknown gelirse fallback'e çevirir.
    """
    classes = set(le.classes_)
    fixed = [v if v in classes else fallback_value for v in values]
    return le.transform(fixed)


def _encoder_expects_str(le) -> bool:
    # LabelEncoder classes_[0] tipi üzerinden karar
    try:
        return isinstance(le.classes_[0], str)
    except Exception:
        return False


def _cast_id_series_to_encoder_dtype(series: pd.Series, le) -> pd.Series:
    """
    UserId/MovieId kolonlarını encoder sınıf tipine göre cast eder.
    - encoder string sınıfı kullanıyorsa -> str
    - değilse -> int
    """
    if _encoder_expects_str(le):
        return series.astype(str)

    # numeric bekliyor
    s = pd.to_numeric(series, errors="coerce")
    s = s.fillna(-1).astype("int64")  # -1: invalid
    return s


def _normalize_age_code(age_code: int | None) -> int:
    """
    age_code normalde 1,18,25,35,45,50,56 olmalı.
    Yanlış/None gelirse 25'e düşür.
    """
    if age_code is None:
        return 25
    try:
        v = int(age_code)
    except Exception:
        return 25
    if v in {1, 18, 25, 35, 45, 50, 56}:
        return v
    # gerçek yaş gelirse map
    if v < 18:
        return 1
    if 18 <= v <= 24:
        return 18
    if 25 <= v <= 34:
        return 25
    if 35 <= v <= 44:
        return 35
    if 45 <= v <= 49:
        return 45
    if 50 <= v <= 55:
        return 50
    return 56


def _make_personality_vector_from_profile(
    enneagram_type: int,
    instinctual_variant: str,
    personality_cols: list[str],
) -> np.ndarray:
    """
    Örn: enneagram_type=6, instinctual_variant='sp' -> 'sp6' sütunu 1, diğerleri 0
    personality_cols training sırasında hangi sıradaysa aynı sırada vektör üretir.
    """
    instinctual_variant = str(instinctual_variant).strip().lower()
    if instinctual_variant not in {"sp", "so", "sx"}:
        raise ValueError("instinctual_variant sadece 'sp', 'so', 'sx' olabilir.")

    t = int(enneagram_type)
    if t < 1 or t > 9:
        raise ValueError("enneagram_type 1-9 arası olmalı.")

    key = f"{instinctual_variant}{t}"

    v = np.zeros(len(personality_cols), dtype=np.float32)
    if key in personality_cols:
        v[personality_cols.index(key)] = 1.0
    else:
        alt = key.upper()
        if alt in personality_cols:
            v[personality_cols.index(alt)] = 1.0
        # yoksa 0 kalsın

    return v


def _to_int_if_possible(x) -> int | None:
    try:
        return int(x)
    except Exception:
        return None


# =============================================================================
# LOAD
# =============================================================================

def load_ai_model():
    """Load model artifacts, preprocess data, and prepare the recommendation bundle."""
    global model, bundle

    required_paths = [MODEL_PATH, PREP_PATH, MOVIES_CSV, RATINGS_CSV, USERS_CSV]
    for path in required_paths:
        if not path.exists():
            raise FileNotFoundError(f"Missing file: {path}")

    with open(PREP_PATH, "rb") as f:
        artifacts = pickle.load(f)

    user_encoder = artifacts["user_encoder"]
    movie_encoder = artifacts["movie_encoder"]
    age_encoder = artifacts["age_encoder"]
    content_encoder = artifacts["content_encoder"]
    personality_scaler = artifacts["personality_scaler"]
    personality_cols = artifacts["personality_cols"]
    genre_cols = artifacts["genre_cols"]

    # 3) CSV oku
    movies_df = pd.read_csv(MOVIES_CSV, delimiter=";", encoding="utf-8")
    ratings_df = pd.read_csv(RATINGS_CSV, delimiter=";", encoding="utf-8")
    users_df = pd.read_csv(USERS_CSV, delimiter=";", encoding="utf-8")

    # 4) Kolon isimlerini standardize et
    for df in (movies_df, ratings_df, users_df):
        df.columns = df.columns.str.strip()

    # users
    if "UserID" in users_df.columns:
        users_df = users_df.rename(columns={"UserID": "UserId"})
    if "UserId" not in users_df.columns:
        raise ValueError("users_final_encoded.csv içinde 'UserId' yok.")
    if "Age" not in users_df.columns:
        raise ValueError("users_final_encoded.csv içinde 'Age' yok (MovieLens age_code olmalı).")

    # ratings
    if "userId" in ratings_df.columns:
        ratings_df = ratings_df.rename(columns={"userId": "UserId"})
    if "movieId" in ratings_df.columns:
        ratings_df = ratings_df.rename(columns={"movieId": "MovieId"})
    if "rating" in ratings_df.columns:
        ratings_df = ratings_df.rename(columns={"rating": "Rating"})

    need = {"UserId", "MovieId", "Rating"}
    if not need.issubset(set(ratings_df.columns)):
        raise ValueError(f"alt_rating_hazir.csv gerekli sütunları sağlamıyor: {need}")

    # movies
    if "movieId" in movies_df.columns:
        movies_df = movies_df.rename(columns={"movieId": "MovieId"})
    if "title" in movies_df.columns:
        movies_df = movies_df.rename(columns={"title": "Title"})
    if "content_rating" in movies_df.columns:
        movies_df = movies_df.rename(columns={"content_rating": "Content_Rating"})
    if "MovieId" not in movies_df.columns:
        raise ValueError("movies_enriched.csv içinde 'MovieId' yok.")
    if "Title" not in movies_df.columns:
        movies_df["Title"] = "UnknownTitle"
    if "Content_Rating" not in movies_df.columns:
        movies_df["Content_Rating"] = "NR"

    # 5) Tip dönüşümleri (encoder tiplerine göre ID cast)
    users_df["UserId"] = _cast_id_series_to_encoder_dtype(users_df["UserId"], user_encoder)
    ratings_df["UserId"] = _cast_id_series_to_encoder_dtype(ratings_df["UserId"], user_encoder)

    movies_df["MovieId"] = _cast_id_series_to_encoder_dtype(movies_df["MovieId"], movie_encoder)
    ratings_df["MovieId"] = _cast_id_series_to_encoder_dtype(ratings_df["MovieId"], movie_encoder)

    # invalid (-1) satırları at (numeric mode için)
    if not _encoder_expects_str(user_encoder):
        ratings_df = ratings_df[ratings_df["UserId"] != -1]
        users_df = users_df[users_df["UserId"] != -1]
    if not _encoder_expects_str(movie_encoder):
        ratings_df = ratings_df[ratings_df["MovieId"] != -1]
        movies_df = movies_df[movies_df["MovieId"] != -1]

    # duplicates
    movies_df = movies_df.drop_duplicates(subset=["MovieId"]).copy()

    # rating numeric
    ratings_df["Rating"] = pd.to_numeric(ratings_df["Rating"], errors="coerce")
    ratings_df = ratings_df.dropna(subset=["Rating"])
    ratings_df["Rating"] = ratings_df["Rating"].astype(np.float32)

    # Age -> numeric (age_code)
    users_df["Age"] = pd.to_numeric(users_df["Age"], errors="coerce").fillna(25).astype(int)
    users_df["Age"] = users_df["Age"].apply(_normalize_age_code).astype(int)

    # content_rating normalize
    movies_df["Content_Rating"] = _normalize_content_rating(movies_df["Content_Rating"])

    # 6) Personality vector (training scaler ile)
    missing_pcols = [c for c in personality_cols if c not in users_df.columns]
    if missing_pcols:
        raise ValueError(f"Users dosyasında personality sütunu eksik: {missing_pcols[:10]} ...")

    users_df[personality_cols] = (
        users_df[personality_cols]
        .apply(pd.to_numeric, errors="coerce")
        .fillna(0)
        .astype(np.float32)
    )

    pers_scaled = personality_scaler.transform(users_df[personality_cols]).astype(np.float32)
    users_df["Personality_Vector_Scaled"] = list(pers_scaled)

    # 7) Age_Encoded (training encoder ile)
    if _encoder_expects_str(age_encoder):
        # age_encoder string ise, age_code'ları str'ye çevir
        fallback_age = "25" if "25" in set(age_encoder.classes_) else str(age_encoder.classes_[0])
        users_df["Age_Encoded"] = _safe_transform_labelencoder(
            age_encoder,
            [str(x) for x in users_df["Age"].tolist()],
            fallback_age,
        ).astype(np.int32)
    else:
        fallback_age = 25 if 25 in set(age_encoder.classes_) else int(age_encoder.classes_[0])
        users_df["Age_Encoded"] = _safe_transform_labelencoder(
            age_encoder,
            [int(x) for x in users_df["Age"].tolist()],
            fallback_age,
        ).astype(np.int32)

    # 8) Content_Encoded (training encoder ile)
    fallback_cr = "NR" if "NR" in set(content_encoder.classes_) else str(content_encoder.classes_[0])
    movies_df["Content_Encoded"] = _safe_transform_labelencoder(
        content_encoder,
        movies_df["Content_Rating"].tolist(),
        fallback_cr,
    ).astype(np.int32)

    # 9) Genre kolonları (training listesine göre)
    for c in genre_cols:
        if c not in movies_df.columns:
            movies_df[c] = 0.0
    movies_df[genre_cols] = (
        movies_df[genre_cols]
        .apply(pd.to_numeric, errors="coerce")
        .fillna(0)
        .astype(np.float32)
    )

    # 10) Model yükle
    model = tf.keras.models.load_model(MODEL_PATH, compile=False)

    # 11) Hız için precompute (sadece encoder’ın bildiği MovieId’ler)
    known_movie_ids = np.array(movie_encoder.classes_)

    movie_feat = movies_df.set_index("MovieId").reindex(known_movie_ids)
    movie_feat["Title"] = movie_feat["Title"].fillna("UnknownTitle")
    movie_feat["Content_Rating"] = movie_feat["Content_Rating"].fillna(fallback_cr)

    # Content_Encoded boş kalırsa doldur
    movie_feat["Content_Encoded"] = movie_feat["Content_Encoded"].fillna(
        int(_safe_transform_labelencoder(content_encoder, [fallback_cr], fallback_cr)[0])
    ).astype(np.int32)

    movie_feat[genre_cols] = movie_feat[genre_cols].fillna(0).astype(np.float32)

    movie_titles = movie_feat["Title"].to_numpy()
    movie_content_ratings = movie_feat["Content_Rating"].to_numpy()
    movie_content_encoded = movie_feat["Content_Encoded"].to_numpy(dtype=np.int32)
    movie_genres = movie_feat[genre_cols].to_numpy(dtype=np.float32)

    # watched map
    watched_map = (
        ratings_df.groupby("UserId")["MovieId"]
        .apply(lambda s: set(s.values.tolist()))
        .to_dict()
    )

    # user personality matrix (cold-start için en benzer user)
    user_ids_arr = users_df["UserId"].to_numpy()
    user_pers_mat = np.stack(users_df["Personality_Vector_Scaled"].to_numpy()).astype(np.float32)

    bundle = {
        "artifacts": artifacts,
        "movies_df": movies_df,
        "ratings_df": ratings_df,
        "users_df": users_df,

        "user_encoder": user_encoder,
        "movie_encoder": movie_encoder,
        "age_encoder": age_encoder,
        "content_encoder": content_encoder,
        "personality_scaler": personality_scaler,

        "personality_cols": personality_cols,
        "genre_cols": genre_cols,

        "known_movie_ids": known_movie_ids,
        "movie_titles": movie_titles,
        "movie_content_ratings": movie_content_ratings,
        "movie_content_encoded": movie_content_encoded,
        "movie_genres": movie_genres,

        "watched_map": watched_map,
        "user_ids_arr": user_ids_arr,
        "user_pers_mat": user_pers_mat,
    }


# =============================================================================
# RECOMMEND CORE
# =============================================================================

def _predict_for_user_encoded(
    user_encoded: int,
    age_encoded: int,
    age_code: int,
    personality_vec_scaled: np.ndarray,
    top_n: int = 10,
    exclude_watched: set | None = None,
):
    global model, bundle
    if model is None or not bundle:
        return []

    known_movie_ids = bundle["known_movie_ids"]
    movie_titles = bundle["movie_titles"]
    movie_content_ratings = bundle["movie_content_ratings"]
    movie_content_encoded = bundle["movie_content_encoded"]
    movie_genres = bundle["movie_genres"]
    movie_encoder = bundle["movie_encoder"]

    age_code = _normalize_age_code(age_code)

    # yaş filtresi
    allowed = _allowed_ratings(age_code)
    allowed_mask = np.array([cr in allowed for cr in movie_content_ratings], dtype=bool)

    # izlenenleri dışla (varsa)
    if exclude_watched:
        watched_mask = np.array([mid in exclude_watched for mid in known_movie_ids], dtype=bool)
    else:
        watched_mask = np.zeros(len(known_movie_ids), dtype=bool)

    candidate_mask = allowed_mask & (~watched_mask)
    cand_idx = np.where(candidate_mask)[0]
    if len(cand_idx) == 0:
        return []

    batch_size = 1024
    results = []

    for start in range(0, len(cand_idx), batch_size):
        idx = cand_idx[start:start + batch_size]

        mids = known_movie_ids[idx]

        movie_encoded = movie_encoder.transform(mids).astype(np.int32).reshape(-1, 1)
        user_batch = np.full((len(idx), 1), int(user_encoded), dtype=np.int32)
        age_batch = np.full((len(idx), 1), int(age_encoded), dtype=np.int32)

        pers_batch = np.repeat(
            personality_vec_scaled.reshape(1, -1).astype(np.float32),
            len(idx),
            axis=0
        )

        genre_batch = movie_genres[idx].astype(np.float32)
        content_batch = movie_content_encoded[idx].astype(np.int32).reshape(-1, 1)

        preds = model.predict(
            [user_batch, movie_encoded, age_batch, pers_batch, genre_batch, content_batch],
            verbose=0
        ).flatten()

        for i, p in enumerate(preds):
            results.append((mids[i], float(p), movie_titles[idx[i]], movie_content_ratings[idx[i]]))

    # clamp 1-5
    cleaned = []
    for mid, score, title, cr in results:
        cleaned.append((mid, float(np.clip(score, 1, 5)), str(title), str(cr)))

    cleaned.sort(key=lambda x: x[1], reverse=True)

    # SON EMNİYET: minor ise tekrar filtrele
    if _is_minor(age_code):
        cleaned = [r for r in cleaned if r[3] in allowed]

    top = cleaned[:top_n]

    out = []
    for mid, score, title, cr in top:
        # DB Movie.id int olduğu için mümkünse int'e çevir
        mid_int = _to_int_if_possible(mid)
        out.append({
            "MovieId": mid_int if mid_int is not None else mid,  # int ise int, değilse raw
            "Predicted_Rating": score,
            "Title": title,
            "Content_Rating": cr
        })

    return out


# =============================================================================
# PUBLIC API
# =============================================================================

def recommend_for_user_id(user_id, top_n: int = 10):
    """
    Dataset'te var olan bir UserId için öneri (watch history dışlanır).
    Not: Bu UserId MovieLens UserId’dir (DB users.id değil).
    """
    global model, bundle
    if model is None or not bundle:
        return []

    user_encoder = bundle["user_encoder"]
    users_df = bundle["users_df"]
    watched_map = bundle["watched_map"]

    # encoder string mi?
    if _encoder_expects_str(user_encoder):
        uid = str(user_id)
    else:
        uid = int(user_id)

    if uid not in set(user_encoder.classes_):
        return []

    user_encoded = int(user_encoder.transform([uid])[0])

    row = users_df.loc[users_df["UserId"] == uid]
    if row.empty:
        return []

    age_code = int(row.iloc[0]["Age"])          # age_code
    age_encoded = int(row.iloc[0]["Age_Encoded"])
    pers_vec = np.array(row.iloc[0]["Personality_Vector_Scaled"], dtype=np.float32)

    watched = watched_map.get(uid, set())
    return _predict_for_user_encoded(
        user_encoded=user_encoded,
        age_encoded=age_encoded,
        age_code=age_code,
        personality_vec_scaled=pers_vec,
        top_n=top_n,
        exclude_watched=watched
    )


def predict_movies(
    enneagram_type: int,
    instinctual_variant: str,
    age_code: int = 25,
    top_n: int = 10
):
    """
    UI tarafı kullanıcıdan (enneagram_type + variant + age_code) alıyorsa:
    - O profile en benzer mevcut kullanıcıyı seçer (user embedding için)
    - Yaş filtresini uygular
    - Önerileri döndürür
    """
    global model, bundle
    if model is None or not bundle:
        return []

    age_code = _normalize_age_code(age_code)

    personality_cols = bundle["personality_cols"]
    scaler = bundle["personality_scaler"]

    # 1) profile -> raw one-hot personality
    raw = _make_personality_vector_from_profile(enneagram_type, instinctual_variant, personality_cols)

    # 2) scale (training scaler ile)
    scaled = scaler.transform(raw.reshape(1, -1)).astype(np.float32).reshape(-1)

    # 3) en benzer kullanıcıyı seç (user embedding için)
    user_ids_arr = bundle["user_ids_arr"]
    user_pers_mat = bundle["user_pers_mat"]

    sims = cosine_similarity(scaled.reshape(1, -1), user_pers_mat)[0]
    best_idx = int(np.argmax(sims))
    proxy_user_id = user_ids_arr[best_idx]

    user_encoder = bundle["user_encoder"]
    user_encoded = int(user_encoder.transform([proxy_user_id])[0])

    # 4) Age encode
    age_encoder = bundle["age_encoder"]
    if _encoder_expects_str(age_encoder):
        fallback_age = "25" if "25" in set(age_encoder.classes_) else str(age_encoder.classes_[0])
        age_encoded = int(_safe_transform_labelencoder(age_encoder, [str(age_code)], fallback_age)[0])
    else:
        fallback_age = 25 if 25 in set(age_encoder.classes_) else int(age_encoder.classes_[0])
        age_encoded = int(_safe_transform_labelencoder(age_encoder, [int(age_code)], fallback_age)[0])

    # 5) cold-start: watched dışlamayı kapalı tutuyoruz
    return _predict_for_user_encoded(
        user_encoded=user_encoded,
        age_encoded=age_encoded,
        age_code=age_code,
        personality_vec_scaled=scaled,
        top_n=top_n,
        exclude_watched=None
    )
