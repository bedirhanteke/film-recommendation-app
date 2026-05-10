import csv
import re
from pathlib import Path
from app.database import Base, engine, SessionLocal
from app.models import Movie

# ✅ Dosya yollarını fonksiyon içinde dinamik çözeceğiz
BASE_DIR = Path(__file__).resolve().parent
GENRE_COLS = [
    "Action", "Adventure", "Animation", "Children's", "Comedy", "Crime",
    "Documentary", "Drama", "Fantasy", "Film-Noir", "Horror", "Musical",
    "Mystery", "Romance", "Sci-Fi", "Thriller", "War", "Western"
]

YEAR_RE = re.compile(r"\((\d{4})\)\s*$")

def parse_year_from_title(title: str):
    m = YEAR_RE.search(title or "")
    return int(m.group(1)) if m else None

def as_float(x):
    try:
        return float(x)
    except Exception:
        return 0.0

def run():
    Base.metadata.create_all(bind=engine)

    # ✅ Dosya yolunu burada kontrol ediyoruz
    csv_path = BASE_DIR / "movies_enriched.csv"
    if not csv_path.exists():
        # Eğer app klasörü altındaysan bir üst klasöre bak
        csv_path = BASE_DIR.parent / "movies_enriched.csv"
        
    if not csv_path.exists():
        raise FileNotFoundError(f"❌ movies_enriched.csv bulunamadı! Yol: {csv_path}")

    db = SessionLocal()
    try:
        print(f"🔄 Veriler okunuyor: {csv_path}")
        print("🧹 Eski film verileri temizleniyor...")
        db.query(Movie).delete()
        db.commit()

        batch = []
        BATCH_SIZE = 1000 

        with csv_path.open("r", encoding="utf-8", newline="") as f:
            reader = csv.DictReader(f, delimiter=";")

            for row in reader:
                title = (row.get("title") or "").strip()
                movie_id_str = row.get("movieId")
                
                if not title or not movie_id_str:
                    continue

                movie_id = int(movie_id_str)
                year = parse_year_from_title(title)
                genres_on = []

                for g in GENRE_COLS:
                    if as_float(row.get(g, "0")) >= 0.5:
                        genres_on.append(g)

                genre_str = ",".join(genres_on) if genres_on else "Unknown"

                batch.append(
                    Movie(
                        id=movie_id,
                        title=title,
                        year=year,
                        genre=genre_str,
                        poster_url=None
                    )
                )

                if len(batch) >= BATCH_SIZE:
                    db.bulk_save_objects(batch)
                    db.commit()
                    batch.clear()
                    print(f"📦 {BATCH_SIZE} film veritabanına eklendi...")

        if batch:
            db.bulk_save_objects(batch)
            db.commit()

        total = db.query(Movie).count()
        print(f"✅ Başarılı! Toplam {total} film veritabanına işlendi.")

    except Exception as e:
        print(f"❌ Hata oluştu: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    run()