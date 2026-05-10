# Film Recommendation App

## Proje Yapısı
- `backend/`: FastAPI tabanlı API ve makine öğrenimi modeli ile backend.
- `frontend/`: React + Vite kullanıcı arayüzü.

## Ortam Değişkenleri
Backend, `backend/.env` dosyasından yapılandırma yükler. Mevcut `.gitignore`, `.env` dosyalarının versiyon kontrolüne eklenmesini engeller.

`backend/.env` örneği:
```env
DATABASE_URL=postgresql+psycopg2://YOUR_DB_USER:YOUR_DB_PASSWORD@localhost:5432/filmdb
DB_USER=YOUR_DB_USER
DB_PASSWORD=YOUR_DB_PASSWORD
DB_HOST=localhost
DB_PORT=5432
DB_NAME=filmdb
SECRET_KEY=YOUR_SECRET_KEY
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

## Bağımlılıklar
Backend için gerekli Python paketleri `backend/requirements.txt` içinde listelenmiştir. Bu dosya, başka bir geliştirici veya ileride sen bu projeyi indirdiğinde hangi kütüphanelerin kurulması gerektiğini belirtir.

`backend/requirements.txt` içeriği:
- fastapi
- uvicorn
- sqlalchemy
- psycopg2-binary
- pydantic[email]
- python-jose[cryptography]
- passlib[bcrypt]
- tensorflow
- requests
- python-dotenv

> Gerektiğinde bu listeyi otomatik güncellemek için backend sanal ortamı etkinken şu komutu kullanabilirsiniz:
> ```bash
> pip freeze > requirements.txt
> ```

## Backend Nasıl Çalıştırılır
1. `cd backend`
2. Sanal ortam oluşturun ve etkinleştirin:
   - Windows CMD: `python -m venv venv` ve `venv\Scripts\activate`
   - Windows PowerShell: `python -m venv venv` ve `venv\Scripts\Activate.ps1`
3. Bağımlılıkları yükleyin:
   - `pip install -r requirements.txt`
4. Uvicorn ile sunucuyu başlatın:
   - `uvicorn app.main:app --reload --host 0.0.0.0 --port 8000`

## Frontend Nasıl Çalıştırılır
1. `cd frontend`
2. Bağımlılıkları yükleyin:
   - `npm install`
3. Geliştirme sunucusunu başlatın:
   - `npm run dev`

## Özet
- `backend/.env` dosyasını güncel ve gizli tutun.
- Backend için `pip install -r requirements.txt` komutu gerekli Python paketlerini kurar.
- Frontend için `npm install` ve `npm run dev` komutlarını çalıştırın.
