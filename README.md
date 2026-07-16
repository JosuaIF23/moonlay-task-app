# Task Management App

Aplikasi manajemen task sederhana: user bisa menambah, mengedit, menghapus,
dan melihat daftar task. Setiap task punya judul, deskripsi, status
(Todo/In Progress/Done), deadline, dan assignee (user penanggung jawab).
Dilengkapi fitur bonus AI Chatbot untuk bertanya seputar data task.

## Tech Stack

**Backend**
- Python + FastAPI
- SQLAlchemy 2.0 (ORM) + psycopg (driver PostgreSQL)
- Autentikasi JWT (python-jose) + bcrypt untuk hash password
- PostgreSQL
- Google Gemini (untuk fitur chatbot)

**Frontend**
- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS

## Struktur Folder

```
moonlay-task-app/
├── backend/        # FastAPI + PostgreSQL
├── frontend/       # Next.js
└── docs/           # Postman collection + ERD
```

## Prasyarat

- Python 3.12+
- Node.js 18+
- PostgreSQL (sudah terpasang & service berjalan)

## Cara Menjalankan Backend

1. Masuk ke folder backend:

   ```bash
   cd backend
   ```

2. Buat & aktifkan virtual environment:

   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```

3. Install dependency:

   ```bash
   pip install -r requirements.txt
   ```

4. Buat file `.env` (copy dari `.env.example`), lalu sesuaikan isinya:

   ```
   DATABASE_URL=postgresql+psycopg://postgres@localhost:5432/taskdb
   SECRET_KEY=isi_dengan_string_acak
   ACCESS_TOKEN_EXPIRE_MINUTES=60
   GEMINI_API_KEY=isi_jika_ingin_mengaktifkan_chatbot
   ```

   Buat dulu database `taskdb` di PostgreSQL sebelum lanjut. Lewat terminal
   (psql):

   ```bash
   psql -U postgres -c "CREATE DATABASE taskdb;"
   ```

   Atau buat secara manual lewat pgAdmin.

   Untuk mengisi `SECRET_KEY`, generate string acak dengan perintah:

   ```bash
   python -c "import secrets; print(secrets.token_hex(32))"
   ```

   Salin hasilnya ke `SECRET_KEY`.

5. Seed 3 user awal (sekaligus otomatis membuat tabel):

   ```bash
   python -m app.seed
   ```

6. Jalankan server:

   ```bash
   uvicorn app.main:app --reload
   ```

Backend jalan di http://localhost:8000
Dokumentasi API otomatis (Swagger): http://localhost:8000/docs

## Cara Menjalankan Frontend

1. Masuk ke folder frontend:

   ```bash
   cd frontend
   ```

2. Install dependency:

   ```bash
   npm install
   ```

3. Buat file `.env.local`:

   ```
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

4. Jalankan:

   ```bash
   npm run dev
   ```

Frontend jalan di http://localhost:3000

## Catatan Port

Secara default backend berjalan di port **8000** dan frontend di port **3000**.

- **Backend (8000):** jika port 8000 sudah dipakai, uvicorn akan gagal start.
  Jalankan dengan port lain, contoh:

  ```bash
  uvicorn app.main:app --reload --port 8001
  ```

- **Frontend (3000):** jika port 3000 sudah dipakai, Next.js otomatis pindah ke
  3001 (lihat port sebenarnya di terminal). Jika frontend tidak berjalan di
  3000, tambahkan port tersebut ke pengaturan CORS di `backend/app/main.py`
  (`allow_origins`), agar request dari frontend tidak diblokir browser.

Jika port backend berubah (misal jadi 8001), sesuaikan juga:

- `NEXT_PUBLIC_API_URL` di `frontend/.env.local`
- Variabel `base_url` di Postman (lihat langkah di bawah)

### Mengubah base_url di Postman

1. Buka collection "Moonlay Task Management API" di Postman.
2. Klik nama collection, lalu buka tab **Variables**.
3. Ubah nilai variabel `base_url`, misal dari `http://localhost:8000` menjadi
   `http://localhost:8001`.
4. Simpan (Ctrl+S). Semua request otomatis mengikuti karena memakai
   `{{base_url}}`, jadi tidak perlu mengubah URL tiap request satu per satu.

## Akun Login (hasil seed)

| Username | Password       |
|----------|----------------|
| refly    | password123    |
| josua    | password456    |
| joy      | 123password456 |

## Daftar Endpoint API

| Method | Endpoint      | Keterangan                     |
|--------|---------------|--------------------------------|
| POST   | /auth/login   | Login, mengembalikan JWT token |
| GET    | /users        | Daftar semua user (assignee)   |
| GET    | /tasks        | Daftar semua task              |
| POST   | /tasks        | Tambah task baru               |
| GET    | /tasks/{id}   | Detail satu task               |
| PUT    | /tasks/{id}   | Update task                    |
| DELETE | /tasks/{id}   | Hapus task                     |
| POST   | /chat         | Chatbot AI (bonus)             |

Semua endpoint (kecuali `/auth/login`) membutuhkan header
`Authorization: Bearer <token>`.

### Cara mendapatkan token

Token JWT didapat dari endpoint login. Contoh dengan curl:

```bash
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=refly&password=password123"
```

Response berisi `access_token`. Gunakan nilai itu sebagai
`Authorization: Bearer <access_token>` pada request lain.
(Di Postman, token ini terisi otomatis setelah menjalankan request Login.)

## Fitur AI Chatbot (Bonus)

Chatbot dapat menjawab pertanyaan bahasa natural seputar data task, misalnya:

- "Tampilkan semua task yang statusnya belum selesai."
- "Berapa jumlah task yang sudah selesai?"
- "Tugas apa saja yang deadline-nya hari ini?"
- "Siapa assignee dari task [judul task]?"

**Cara kerja:**
Saat user mengirim pertanyaan ke endpoint `POST /chat`, backend mengambil
seluruh data task terkini dari database, merangkumnya menjadi teks konteks
(termasuk tanggal hari ini), lalu mengirim konteks + pertanyaan tersebut ke
LLM Google Gemini. Model menjawab hanya berdasarkan data yang diberikan,
sehingga jawaban sesuai isi database (pendekatan context injection).
Riwayat percakapan tidak disimpan (stateless).

**Library & model:**
- SDK: `google-genai` (Python)
- Model: `gemini-flash-lite-latest`

**Cara menjalankan chatbot:**

1. Dapatkan API key gratis di https://aistudio.google.com/apikey
2. Isi `GEMINI_API_KEY` di file `backend/.env`
3. Jalankan backend & frontend seperti biasa
4. Buka dashboard, klik tombol "Tanya AI" di pojok kanan bawah, lalu ketik
   pertanyaan.

Jika `GEMINI_API_KEY` tidak diisi, aplikasi utama tetap berjalan normal;
hanya fitur chatbot yang menampilkan pesan bahwa fitur belum dikonfigurasi.

## Dokumentasi

- **Postman Collection**: `docs/Moonlay Task Management API.postman_collection.json`
- **ERD**: `docs/erd.png`

### Cara menggunakan Postman Collection

1. Buka Postman, klik **Import**, lalu pilih file
   `docs/Moonlay Task Management API.postman_collection.json`.
2. Collection sudah membawa variabel `base_url` bernilai
   `http://localhost:8000` (tidak perlu diubah jika backend berjalan di port
   default). Untuk memeriksa: klik nama collection → tab **Variables** →
   pastikan `base_url` = `http://localhost:8000`.
3. Jalankan request **Login** terlebih dahulu. Token JWT akan otomatis
   tersimpan ke variabel `token` (lewat script pada tab Scripts), sehingga
   request lain yang memerlukan autentikasi langsung bisa dipakai.
4. Jalankan request lainnya (Get Users, Tasks, Chatbot). Semua request memakai
   `{{base_url}}` dan token otomatis, jadi cukup klik **Send**.

> Jika backend berjalan di port selain 8000, ubah dulu variabel `base_url`
> (lihat bagian "Mengubah base_url di Postman" di atas (ini incase jika baseurl dipake local di pake di tempat lain karena saya sempat mencoba saat running program lain)).

## Asumsi

- User tidak bisa register; 3 user disiapkan lewat proses seeding.
- Status task dibatasi 3 nilai: Todo, In Progress, Done.
- Satu task memiliki satu assignee (relasi one-to-many: satu user bisa
  memegang banyak task).
- Assignee bersifat opsional (task boleh belum punya penanggung jawab).
- Autentikasi memakai JWT stateless tanpa refresh token demi kesederhanaan.
- Semua user yang sudah login dapat melihat & mengubah semua task
  (model papan bersama, tanpa pembagian role).
- PostgreSQL lokal memakai autentikasi trust tanpa password.
