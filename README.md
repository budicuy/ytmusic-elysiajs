# 🎵 YouTube Music REST API (Elysia.js & Bun)

> **Dokumentasi Formal Sistem dan Panduan Integrasi**  
> Proyek migrasi dari Python (`ytmusicapi`) menuju implementasi REST API modern, *type-safe*, dan berkinerja tinggi berbasis **Elysia.js** dan runtime **Bun**.

---

## 📑 Daftar Isi

1. [Ringkasan Proyek](#-ringkasan-proyek)
2. [Arsitektur & Tumpukan Teknologi](#-arsitektur--tumpukan-teknologi)
3. [Struktur Direktori](#-struktur-direktori)
4. [Prasyarat & Instalasi](#-prasyarat--instalasi)
5. [Skrip & Perintah Operasional](#-skrip--perintah-operasional)
6. [Spesifikasi Endpoint API](#-spesifikasi-endpoint-api)
   - [Pencarian (Search)](#1-pencarian-search)
   - [Lagu (Songs)](#2-lagu-songs)
   - [Album](#3-album)
   - [Artis (Artists)](#4-artis-artists)
   - [Daftar Putar (Playlists)](#5-daftar-putar-playlists)
   - [Eksplorasi & Beranda (Explore & Home)](#6-eksplorasi--beranda-explore--home)
7. [Penanganan Kesalahan (Error Handling)](#-penanganan-kesalahan-error-handling)
8. [Jaminan Kualitas (Quality Assurance & Testing)](#-jaminan-kualitas-quality-assurance--testing)
9. [Dokumentasi Interaktif (Swagger OpenAPI)](#-dokumentasi-interaktif-swagger-openapi)
10. [Lisensi & Penafian (Disclaimer)](#-lisensi--penafian-disclaimer)

---

## 📌 Ringkasan Proyek

Proyek ini menyediakan layanan RESTful API untuk mengakses ekosistem **YouTube Music** tanpa ketergantungan pada dependensi Python lawas. Dengan memanfaatkan runtime **Bun** dan kerangka kerja mikro **Elysia.js**, arsitektur baru ini menawarkan:

- **Throughput & Performa Tinggi**: Latensi rendah berkat mesin JavaScript V8/JavaScriptCore berbasis Bun.
- **Keamanan Tipe Komprehensif**: Validasi skema runtime dan kompilasi menggunakan TypeBox dan TypeScript tipe ketat (*strict mode*).
- **Format Data Konsisten**: Struktur payload respons yang bersih dan terstandarisasi untuk integrasi web/mobile.
- **Dokumentasi Otomatis**: Integrasi bawaan Swagger UI / OpenAPI 3.0.

---

## 🏛️ Arsitektur & Tumpukan Teknologi

```
+------------------------------------------------------------------+
|                     Client (Web / Mobile / CLI)                  |
+---------------------------------+--------------------------------+
                                  |
                                  v
+---------------------------------+--------------------------------+
|                         Elysia.js API                            |
|  - CORS & Global Error Handler                                   |
|  - TypeBox Schema Validation                                     |
|  - Swagger OpenAPI Documentation (/swagger)                      |
+---------------------------------+--------------------------------+
|                   Modular Route Controllers                      |
|  /search  |  /songs  |  /albums  |  /artists  |  /playlists      |
+---------------------------------+--------------------------------+
                                  |
                                  v
+---------------------------------+--------------------------------+
|              YTMusicService (youtubei.js / InnerTube)            |
|  - Singleton Client Manager                                      |
|  - Data Normalizer & Parser                                      |
+---------------------------------+--------------------------------+
                                  |
                                  v
+---------------------------------+--------------------------------+
|               YouTube Music InnerTube Backend API                |
+------------------------------------------------------------------+
```

### Komponen Utama:
| Komponen | Teknologi | Versi | Peran |
|---|---|---|---|
| **Runtime** | Bun | `>= 1.4.0` | Server runtime cepat dan package manager |
| **Framework** | Elysia.js | `^1.4.x` | Web framework berbasis standar Web API |
| **Client Engine** | YouTube.js (`youtubei.js`) | `^18.0.0` | Client reverse-engineered untuk YouTube Music InnerTube API |
| **Linter / Formatter** | Biome | `^2.5.9` | Analisis statis kode dan standarisasi gaya penulisan |
| **Type Checker** | TypeScript Compiler (`tsc`) | `^7.0.2` | Verifikasi tipe statis (*strict type-checking*) |
| **Testing** | `bun:test` | Bawaan | Unit testing dan integrasi endpoint |

---

## 📂 Struktur Direktori

```text
ytmusic-elysiajs-version/
├── biome.json                   # Konfigurasi linter dan formatter Biome
├── bun.lock                     # Lockfile dependensi Bun
├── package.json                 # Metadata proyek dan skrip eksekusi
├── tsconfig.json                # Konfigurasi kompilasi TypeScript
├── README.md                    # Dokumentasi formal proyek
├── test/
│   └── api.test.ts              # Berkas pengujian unit (14 test cases)
└── src/
    ├── index.ts                 # Titik masuk utama aplikasi (Server bootstrap)
    ├── lib/
    │   └── ytmusic.ts           # Layanan YouTube Music dan parser data
    ├── routes/                  # Modul pengontrol rute API
    │   ├── albums.ts            # Rute pengelolaan album
    │   ├── artists.ts           # Rute informasi artis
    │   ├── explore.ts           # Rute trending charts, moods & genres
    │   ├── home.ts              # Rute rekomendasi feed beranda
    │   ├── playlists.ts         # Rute daftar putar
    │   ├── search.ts            # Rute pencarian dan autocomplete
    │   └── songs.ts             # Rute lagu, lirik, rekomendasi, dan stream
    └── types/
        └── index.ts             # Definisi skema TypeBox dan tipe data TypeScript
```

---

## ⚙️ Prasyarat & Instalasi

### 1. Prasyarat Sistem
- **Sistem Operasi**: Linux / macOS / Windows (WSL2)
- **Runtime**: [Bun](https://bun.sh) versi `1.4.0` atau yang lebih baru

Pastikan `bun` telah terpasang dan dapat diakses melalui terminal:
```bash
bun --version
```

### 2. Instalasi Dependensi
Jalankan perintah berikut pada direktori utama proyek:
```bash
bun install
```

---

## 🚀 Skrip & Perintah Operasional

| Perintah | Deskripsi |
|---|---|
| `bun run dev` | Menjalankan server dalam mode pengembangan dengan *hot-reload* aktif |
| `bun run start` | Menjalankan server dalam mode produksi |
| `bun run typecheck` | Menjalankan pemeriksaan tipe TypeScript (`tsc --noEmit`) tanpa menghasilkan berkas keluaran |
| `bun run lint` | Menjalankan pemeriksaan analisis kode statis menggunakan Biome |
| `bun run lint:fix` | Menjalankan perbaikan otomatis untuk aturan *linting* dan *formatting* |
| `bun run format` | Melakukan pemformatan berkas sumber kode |
| `bun test` | Menjalankan seluruh pengujian unit menggunakan runner `bun:test` |

---

## 📡 Spesifikasi Endpoint API

Semua respons sukses mengikuti format standar JSON:
```json
{
  "success": true,
  "data": { ... }
}
```

### 1. Pencarian (Search)

#### `GET /api/search`
Melakukan pencarian konten katalog YouTube Music.

- **Query Parameters**:
  - `q` (*string, wajib*): Kata kunci pencarian (panjang minimal: 1 karakter).
  - `type` (*string, opsional*): Filter tipe konten. Nilai yang diperbolehkan: `all`, `song`, `video`, `album`, `artist`, `playlist`. Default: `all`.
  - `limit` (*number, opsional*): Batas maksimum hasil. Default: `20`.

- **Contoh Request**:
  ```bash
  curl -X GET "http://localhost:3000/api/search?q=Coldplay+Yellow&type=song&limit=10"
  ```

#### `GET /api/search/suggestions`
Mendapatkan saran kueri otomatis (*search autocomplete*).

- **Query Parameters**:
  - `q` (*string, wajib*): Awalan teks kueri.

- **Contoh Request**:
  ```bash
  curl -X GET "http://localhost:3000/api/search/suggestions?q=Coldplay"
  ```

---

### 2. Lagu (Songs)

#### `GET /api/songs/:id`
Mendapatkan detail metadata, daftar artis, durasi, dan thumbnail dari suatu lagu.

- **Path Parameters**:
  - `id` (*string, wajib*): YouTube Video ID (misal: `pIWaVJPl0-c`).

- **Contoh Request**:
  ```bash
  curl -X GET "http://localhost:3000/api/songs/pIWaVJPl0-c"
  ```

#### `GET /api/songs/:id/lyrics`
Mendapatkan teks lirik lagu beserta informasi sumber.

- **Path Parameters**:
  - `id` (*string, wajib*): YouTube Video ID.

- **Contoh Request**:
  ```bash
  curl -X GET "http://localhost:3000/api/songs/pIWaVJPl0-c/lyrics"
  ```

#### `GET /api/songs/:id/related`
Mendapatkan daftar rekomendasi lagu terkait (*Up Next / Radio*).

- **Path Parameters**:
  - `id` (*string, wajib*): YouTube Video ID.

- **Contoh Request**:
  ```bash
  curl -X GET "http://localhost:3000/api/songs/pIWaVJPl0-c/related"
  ```

#### `GET /api/songs/:id/stream`
Mendapatkan aliran data audio langsung (*audio stream pipe*) atau informasi format pemutaran.

- **Path Parameters**:
  - `id` (*string, wajib*): YouTube Video ID.

---

### 3. Album

#### `GET /api/albums/:id`
Mendapatkan informasi detail album beserta daftar lagu lengkap.

- **Path Parameters**:
  - `id` (*string, wajib*): YouTube Album Browse ID (misal: `MPREb_cyexNCF0bf7`).

- **Contoh Request**:
  ```bash
  curl -X GET "http://localhost:3000/api/albums/MPREb_cyexNCF0bf7"
  ```

---

### 4. Artis (Artists)

#### `GET /api/artists/:id`
Mendapatkan profil artis, daftar lagu terpopuler (*top songs*), album, dan single.

- **Path Parameters**:
  - `id` (*string, wajib*): YouTube Artist/Channel ID (misal: `UCaXJEi-wOOVe2eZZHzyz4mQ`).

- **Contoh Request**:
  ```bash
  curl -X GET "http://localhost:3000/api/artists/UCaXJEi-wOOVe2eZZHzyz4mQ"
  ```

---

### 5. Daftar Putar (Playlists)

#### `GET /api/playlists/:id`
Mendapatkan metadata daftar putar (*playlist*) dan seluruh daftar lagu yang termuat di dalamnya.

- **Path Parameters**:
  - `id` (*string, wajib*): YouTube Playlist ID.

- **Contoh Request**:
  ```bash
  curl -X GET "http://localhost:3000/api/playlists/RDCLAK5uy_n9Fbdw7e6ap-98_A-8JYmwWVOqSR24m7A"
  ```

---

### 6. Eksplorasi & Beranda (Explore & Home)

#### `GET /api/explore`
Mengambil konten ringkasan halaman eksplorasi dan rilisan baru.

#### `GET /api/explore/charts`
Mengambil peringkat tangga lagu terpopuler (*trending charts*).
- **Query Parameters**:
  - `country` (*string, opsional*): Kode negara (misal: `ID`, `US`, `GB`). Default: `US`.

#### `GET /api/explore/moods`
Mengambil kategori suasana hati dan genre (*Moods & Genres*).

#### `GET /api/home`
Mengambil kurasi rekomendasi beranda pengguna.

---

## 🛡️ Penanganan Kesalahan (Error Handling)

API mengembalikan respons terstruktur apabila terjadi galat:

### 1. Kesalahan Validasi Input (`400 Bad Request`)
```json
{
  "success": false,
  "error": "Validation error",
  "details": [
    {
      "type": "query",
      "property": "/q",
      "message": "Expected property 'q' to be string but found: undefined"
    }
  ]
}
```

### 2. Sumber Daya Tidak Ditemukan (`404 Not Found`)
```json
{
  "success": false,
  "error": "Song with ID invalid_id not found"
}
```

### 3. Kesalahan Internal Server (`500 Internal Server Error`)
```json
{
  "success": false,
  "error": "Deskripsi pesan galat internal"
}
```

---

## 🧪 Jaminan Kualitas (Quality Assurance & Testing)

Proyek ini dilengkapi dengan pipeline validasi kualitas berbasis pengujian otomatis:

```bash
# 1. Menjalankan pemeriksaan tipe kompilasi
bun run typecheck

# 2. Menjalankan analisis lint dan format
bun run lint

# 3. Menjalankan pengujian unit
bun test
```

### Hasil Pengujian Unit (`test/api.test.ts`):
```text
bun test v1.4.0

✓ Root & Documentation > should return server status on GET /
✓ Root & Documentation > should serve Swagger UI on GET /swagger
✓ Root & Documentation > should return 404 for unknown route
✓ Search Endpoints > should return 400 validation error when query parameter 'q' is missing
✓ Search Endpoints > should search for songs with query and type filter
✓ Search Endpoints > should return search suggestions autocomplete
✓ Song Endpoints > should get song details by video ID
✓ Song Endpoints > should get song lyrics
✓ Song Endpoints > should get related / up next tracks
✓ Album Endpoints > should get album details and tracklist
✓ Artist Endpoints > should get artist details and top songs
✓ Explore & Home Endpoints > should get explore highlights
✓ Explore & Home Endpoints > should get trending charts
✓ Explore & Home Endpoints > should get home recommendations

14 pass, 0 fail (100% Success Rate)
```

---

## 📖 Dokumentasi Interaktif (Swagger OpenAPI)

Dokumentasi interaktif OpenAPI 3.0 tersedia secara otomatis saat server berjalan. Pengguna dapat menguji langsung seluruh endpoint melalui antarmuka visual peramban:

- **Alamat URL**: `http://localhost:3000/swagger`
- **Spesifikasi JSON**: `http://localhost:3000/swagger/json`

---

## ⚖️ Lisensi & Penafian (Disclaimer)

1. **Penafian**: Proyek ini merupakan implementasi independen dan tidak berafiliasi dengan Google LLC atau YouTube Music. Seluruh materi konten, metadata musik, dan merek dagang adalah hak milik masing-masing pemegang hak cipta.
2. **Tujuan**: Perangkat lunak ini dikembangkan untuk keperluan riset, integrasi perangkat pribadi, dan tujuan edukasi.
3. **Lisensi**: Proyek ini dilisensikan di bawah [MIT License](LICENSE).