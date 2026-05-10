# app/routers/ai_model.py

from __future__ import annotations

import pickle
from pathlib import Path

import numpy as np
import pandas as pd
import tensorflow as tf
from sklearn.metrics.pairwise import cosine_similarity


# =============================================================================
# PATHS (senin klasör yapına göre)
# backend/app/routers/ai_model.py  => backend kökü: parents[2]
# =============================================================================

HERE = Path(__file__).resolve()
BACKEND_ROOT = HERE.parents[2]          # .../backend
MODELS_DIR = BACKEND_ROOT / "models"    # .../backend/models

MODEL_PATH = MODELS_DIR / "ncf_enneagram_model.keras"
PREP_PATH = MODELS_DIR / "ncf_enneagram_model_preprocessing.pkl"

MOVIES_CSV = BACKEND_ROOT / "movies_enriched.csv"
RATINGS_CSV = BACKEND_ROOT / "alt_rating_hazir.csv"
USERS_CSV = BACKEND_ROOT / "users_final_encoded.csv"


# =============================================================================
# GLOBALS
# =============================================================================

model = None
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
    # MovieLens: age==1 => <18
    return int(age_code) == 1


def _allowed_ratings(age_code: int) -> set[str]:
    # <18 için güvenli liste
    if _is_minor(age_code):
        return {"G", "PG", "PG-13"}
    # yetişkin: hepsi (filtre yok)
    return set(bundle["content_encoder"].classes_)


def _safe_transform_labelencoder(le, values, fallback_value):
    """
    LabelEncoder.transform unknown value hata verir.
    Bu fonksiyon unknown gelirse fallback’e çevirir.
    """
    classes = set(le.classes_)
    fixed = []
    for v in values:
        if v in classes:
            fixed.append(v)
        else:
            fixed.append(fallback_value)
    return le.transform(fixed)


def _make_personality_vector_from_profile(
    enneagram_type: int,
    instinctual_variant: str,
    personality_cols: list[str],
) -> np.ndarray:
    """
    Örn: enneagram_type=6, instinctual_variant='sp' -> 'sp6' sütunu 1, diğerleri 0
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
        # Kolon adı farklıysa (ör: SP6 gibi), alternatif arayalım
        alt = key.upper()
        if alt in personality_cols:
            v[personality_cols.index(alt)] = 1.0
        else:
            # hiç yoksa 0 vektör kalsın; scaler yine çalışır
            pass

    return v


# =============================================================================
# LOAD
# =============================================================================

def load_ai_model():
    """
    Uygulama başlarken çağır:
    - model (.keras)
    - preprocessing (.pkl)  [encoder/scaler/kolon listeleri]
    - csv’ler (movies/ratings/users)
    - hız için precompute (movie features, user personalities, watched map)
    """
    global model, bundle

    # 1) Dosya var mı?
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Model bulunamadı: {MODEL_PATH}")

    if not PREP_PATH.exists():
        raise FileNotFoundError(
            f"Preprocessing pkl bulunamadı: {PREP_PATH}\n"
            f"Training sonrası ürettiğin preprocessing.pkl dosyasını "
            f"backend/models içine 'ncf_enneagram_model_preprocessing.pkl' adıyla koy."
        )

    for p in [MOVIES_CSV, RATINGS_CSV, USERS_CSV]:
        if not p.exists():
            raise FileNotFoundError(f"CSV bulunamadı: {p}")

    # 2) Artifacts yükle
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

    # 4) Kolon standardizasyonu
    movies_df.columns = movies_df.columns.str.strip()
    ratings_df.columns = ratings_df.columns.str.strip()
    users_df.columns = users_df.columns.str.strip()

    # users
    if "UserID" in users_df.columns:
        users_df = users_df.rename(columns={"UserID": "UserId"})
    if "Age" not in users_df.columns:
        raise ValueError("users_final_encoded.csv içinde 'Age' yok.")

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
    if "Content_Rating" not in movies_df.columns:
        movies_df["Content_Rating"] = "NR"
    if "Title" not in movies_df.columns:
        movies_df["Title"] = "UnknownTitle"

    # 5) Tip düzeltmeleri + encode edilecek kolonlar
    users_df["Age"] = pd.to_numeric(users_df["Age"], errors="coerce").fillna(1).astype(int)
    ratings_df["Rating"] = pd.to_numeric(ratings_df["Rating"], errors="coerce")
    ratings_df = ratings_df.dropna(subset=["Rating"])
    ratings_df["Rating"] = ratings_df["Rating"].astype(np.float32)

    movies_df["Content_Rating"] = _normalize_content_rating(movies_df["Content_Rating"])

    # 6) Personality vector (training’deki scaler ile)
    # users_df içinde personality_cols yoksa burada da olmaz; ama senin dosyada var.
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
    # unknown yaş gelirse: 25 fallback
    fallback_age = 25 if 25 in set(age_encoder.classes_) else age_encoder.classes_[0]
    users_df["Age_Encoded"] = _safe_transform_labelencoder(age_encoder, users_df["Age"].tolist(), fallback_age).astype(np.int32)

    # 8) Content_Encoded (training encoder ile)
    # unknown content rating gelirse: NR fallback
    fallback_cr = "NR" if "NR" in set(content_encoder.classes_) else content_encoder.classes_[0]
    movies_df["Content_Encoded"] = _safe_transform_labelencoder(content_encoder, movies_df["Content_Rating"].tolist(), fallback_cr).astype(np.int32)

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

    # 11) Hız için precompute
    # - Movie features yalnızca modelin bildiği movie_encoder.classes_ üzerinden
    known_movie_ids = np.array(movie_encoder.classes_, dtype=np.int64)

    movie_feat = movies_df.set_index("MovieId")
    movie_feat = movie_feat.reindex(known_movie_ids)
    movie_feat["Title"] = movie_feat["Title"].fillna("UnknownTitle")
    movie_feat["Content_Rating"] = movie_feat["Content_Rating"].fillna(fallback_cr)
    # Content_Encoded / genre_cols boş kalırsa doldur
    movie_feat["Content_Encoded"] = movie_feat["Content_Encoded"].fillna(
        int(_safe_transform_labelencoder(content_encoder, [fallback_cr], fallback_cr)[0])
    ).astype(np.int32)
    movie_feat[genre_cols] = movie_feat[genre_cols].fillna(0).astype(np.float32)

    movie_titles = movie_feat["Title"].to_numpy()
    movie_ratings = movie_feat["Content_Rating"].to_numpy()
    movie_content_encoded = movie_feat["Content_Encoded"].to_numpy(dtype=np.int32)
    movie_genres = movie_feat[genre_cols].to_numpy(dtype=np.float32)

    # watched map (hız)
    # sadece MovieId seti (content filtresi vb. sonra uygulanacak)
    watched_map = (
        ratings_df.groupby("UserId")["MovieId"]
        .apply(lambda s: set(s.values.tolist()))
        .to_dict()
    )

    # user personality matrix (cold-start profile için en benzer user seçmek)
    user_ids_arr = users_df["UserId"].to_numpy()
    user_pers_mat = np.stack(users_df["Personality_Vector_Scaled"].to_numpy()).astype(np.float32)
    user_age_code_map = dict(zip(users_df["UserId"].values.tolist(), users_df["Age"].values.tolist()))
    user_age_enc_map = dict(zip(users_df["UserId"].values.tolist(), users_df["Age_Encoded"].values.tolist()))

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
        "movie_content_ratings": movie_ratings,
        "movie_content_encoded": movie_content_encoded,
        "movie_genres": movie_genres,

        "watched_map": watched_map,
        "user_ids_arr": user_ids_arr,
        "user_pers_mat": user_pers_mat,
        "user_age_code_map": user_age_code_map,
        "user_age_enc_map": user_age_enc_map,
    }

    print(f"✅ AI Model yüklendi: {MODEL_PATH.name}")
    print(f"✅ Preprocessing yüklendi: {PREP_PATH.name}")
    print(f"✅ Movies: {len(movies_df)} | Users: {len(users_df)} | Ratings: {len(ratings_df)}")
    print(f"✅ Inputs: [user, movie, age, personality, genre, content]")


# =============================================================================
# RECOMMEND CORE (model predict)
# =============================================================================

def _predict_for_user_encoded(
    user_encoded: int,
    age_encoded: int,
    age_code: int,
    personality_vec_scaled: np.ndarray,
    top_n: int = 10,
    exclude_watched: set[int] | None = None,
):
    """
    Düşük seviye tahmin fonksiyonu: model inputlarını hazırlar ve öneri döndürür.
    """
    global model, bundle
    if model is None or not bundle:
        return []

    known_movie_ids = bundle["known_movie_ids"]
    movie_titles = bundle["movie_titles"]
    movie_content_ratings = bundle["movie_content_ratings"]
    movie_content_encoded = bundle["movie_content_encoded"]
    movie_genres = bundle["movie_genres"]
    movie_encoder = bundle["movie_encoder"]

    # Yaş filtresi (IF bloğu)
    allowed = _allowed_ratings(age_code)
    allowed_mask = np.array([cr in allowed for cr in movie_content_ratings], dtype=bool)

    # watched dışla
    if exclude_watched:
        watched_mask = np.array([mid in exclude_watched for mid in known_movie_ids], dtype=bool)
    else:
        watched_mask = np.zeros(len(known_movie_ids), dtype=bool)

    candidate_mask = allowed_mask & (~watched_mask)
    cand_idx = np.where(candidate_mask)[0]

    if len(cand_idx) == 0:
        return []

    # Batch predict
    batch_size = 1024
    results = []

    # Modelin istediği input: [user, movie, age, personality, genre, content]
    for start in range(0, len(cand_idx), batch_size):
        idx = cand_idx[start:start + batch_size]

        mids = known_movie_ids[idx]
        # movie embedding index = movie_encoder.transform(MovieId)
        movie_encoded = movie_encoder.transform(mids).astype(np.int32).reshape(-1, 1)

        user_batch = np.full((len(idx), 1), int(user_encoded), dtype=np.int32)
        age_batch = np.full((len(idx), 1), int(age_encoded), dtype=np.int32)

        pers_batch = np.repeat(personality_vec_scaled.reshape(1, -1).astype(np.float32), len(idx), axis=0)

        genre_batch = movie_genres[idx].astype(np.float32)

        content_batch = movie_content_encoded[idx].astype(np.int32).reshape(-1, 1)

        preds = model.predict(
            [user_batch, movie_encoded, age_batch, pers_batch, genre_batch, content_batch],
            verbose=0
        ).flatten()

        for i, p in enumerate(preds):
            results.append((int(mids[i]), float(p), movie_titles[idx[i]], movie_content_ratings[idx[i]]))

    # score clamp 1-5
    results = [(mid, float(np.clip(score, 1, 5)), title, cr) for mid, score, title, cr in results]
    results.sort(key=lambda x: x[1], reverse=True)

    # SON EMNİYET: minor ise rating tekrar filtrele (kaçış olmasın)
    if _is_minor(age_code):
        results = [r for r in results if r[3] in allowed]

    top = results[:top_n]
    return [
        {"MovieId": mid, "Predicted_Rating": score, "Title": str(title), "Content_Rating": str(cr)}
        for (mid, score, title, cr) in top
    ]


# =============================================================================
# PUBLIC FUNCTIONS (router'ların çağıracağı)
# =============================================================================

def recommend_for_user_id(user_id: int, top_n: int = 10):
    """
    Sistemde var olan bir UserId için öneri (watch history dışlanır).
    """
    global model, bundle
    if model is None or not bundle:
        return []

    user_encoder = bundle["user_encoder"]
    users_df = bundle["users_df"]
    watched_map = bundle["watched_map"]

    user_id = int(user_id)
    if user_id not in set(user_encoder.classes_):
        return []

    # user encode
    user_encoded = int(user_encoder.transform([user_id])[0])

    # user personality + age
    row = users_df.loc[users_df["UserId"] == user_id]
    if row.empty:
        return []

    age_code = int(row.iloc[0]["Age"])
    age_encoded = int(row.iloc[0]["Age_Encoded"])
    pers_vec = np.array(row.iloc[0]["Personality_Vector_Scaled"], dtype=np.float32)

    watched = watched_map.get(user_id, set())
    return _predict_for_user_encoded(
        user_encoded=user_encoded,
        age_encoded=age_encoded,
        age_code=age_code,
        personality_vec_scaled=pers_vec,
        top_n=top_n,
        exclude_watched=watched
    )


def predict_movies(enneagram_type: int, instinctual_variant: str, age_code: int = 25, top_n: int = 10):
    """
    UI tarafı kullanıcıdan (enneagram_type + variant + age_code) alıyorsa:
    - O profile en benzer mevcut kullanıcıyı seçer (user embedding için)
    - Yaş filtresini uygular
    - Önerileri döndürür
    """
    global model, bundle
    if model is None or not bundle:
        return []

    personality_cols = bundle["personality_cols"]
    scaler = bundle["personality_scaler"]

    # 1) profile -> raw one-hot personality
    raw = _make_personality_vector_from_profile(enneagram_type, instinctual_variant, personality_cols)

    # 2) scale (training scaler ile)
    scaled = scaler.transform(raw.reshape(1, -1)).astype(np.float32).reshape(-1)

    # 3) En benzer kullanıcıyı seç (user embedding için)
    user_ids_arr = bundle["user_ids_arr"]
    user_pers_mat = bundle["user_pers_mat"]

    sims = cosine_similarity(scaled.reshape(1, -1), user_pers_mat)[0]
    best_idx = int(np.argmax(sims))
    proxy_user_id = int(user_ids_arr[best_idx])

    user_encoder = bundle["user_encoder"]
    user_encoded = int(user_encoder.transform([proxy_user_id])[0])

    # 4) Age encode
    age_encoder = bundle["age_encoder"]
    fallback_age = 25 if 25 in set(age_encoder.classes_) else age_encoder.classes_[0]
    age_code = int(age_code)
    age_encoded = int(_safe_transform_labelencoder(age_encoder, [age_code], fallback_age)[0])

    # 5) İzlenen film dışlama: cold-start için genelde kapalı tutmak daha iyi
    return _predict_for_user_encoded(
        user_encoded=user_encoded,
        age_encoded=age_encoded,
        age_code=age_code,
        personality_vec_scaled=scaled,
        top_n=top_n,
        exclude_watched=None
    )
