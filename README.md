# Mini Task Manager


## Ringkasan Techstack

- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express + TypeScript
- Persistence: JSON file storage

## Cara Menjalankan Aplikasi

Semua perintah dijalankan dari root project.

1. Install semua dependency:

```bash
npm run install:all
```

2. Jalankan backend:

```bash
npm run dev:backend
```

Backend akan berjalan di:

```text
http://localhost:3001
```

3. Jalankan frontend di terminal terpisah:

```bash
npm run dev:frontend
```

Frontend akan berjalan di:

```text
http://localhost:5173
```

4. Buka browser ke `http://localhost:5173`

## Build untuk Production Check

Untuk memastikan frontend dan backend berhasil dikompilasi:

```bash
npm run build
```

## Arsitektur

### Backend

Backend dibagi ke beberapa layer agar business rule tetap mudah dibaca dan tidak tercampur:

- `domain/types`
  Menyimpan definisi tipe utama seperti `Task`, `AuditLog`, `Actor`, dan `TaskStatus`.

- `repositories`
  Bertanggung jawab untuk baca/tulis file JSON. Layer ini sengaja dibuat tipis agar detail persistence tidak bocor ke business logic.

- `services`
  Tempat business rule utama berada, termasuk:
  - validasi input dasar
  - validasi transisi status
  - idempotency saat status sama dikirim ulang
  - pembuatan audit log hanya untuk perubahan status yang valid

- `controllers`
  Menerima request HTTP, memanggil service, lalu mengembalikan response.

- `routes`
  Mendefinisikan endpoint API yang diminta pada soal.

- `middleware`
  Menangani error response dan route not found secara terpusat.

### Frontend

Frontend juga dibuat sederhana dan terpisah jelas:

- `api`
  Wrapper `fetch` untuk komunikasi ke backend.

- `components`
  Komponen UI yang fokus pada tampilan dan interaksi:
  - form membuat task
  - daftar task aktif
  - panel audit log

- `types`
  Menyimpan tipe data frontend agar konsisten dengan kontrak API.

## API yang Diimplementasikan

- `GET /tasks`
- `POST /tasks`
- `PATCH /tasks/:id/status`
- `DELETE /tasks/:id`
- `GET /tasks/:id/audit-logs`
- `GET /actors`

## Aturan Bisnis Utama

### Status task

Alur status dibuat strict dan linear:

```text
to_do -> pending -> in_progress -> done
```

Konsekuensinya:

- tidak bisa lompat status
- tidak bisa mundur ke status sebelumnya
- update ke status yang sama dianggap idempotent

### Audit log

Setiap perubahan status yang valid akan membuat 1 audit log baru.

Jika request mengirim status yang sama dengan status saat ini:

- request tetap dianggap valid
- task tidak berubah
- audit log baru tidak dibuat

Saat task dihapus:

- data task hilang dari daftar task aktif
- audit log tetap tersimpan

## Asumsi yang Digunakan

- Sistem hanya dipakai untuk take-home task dan local development.
- Tidak ada authentication, sehingga actor dipilih dari daftar actor predefined.
- Daftar actor dianggap cukup stabil dan disimpan di file JSON.
- Field task dibuat minimal: `title`, `description`, `status`, dan `createdAt`.
- Endpoint `GET /tasks` menampilkan task yang masih aktif tersimpan saat ini. Task yang sudah dihapus memang tidak lagi muncul di endpoint ini.
- Audit log diurutkan secara kronologis berdasarkan `createdAt`.

## Trade-offs yang Diambil

- JSON file storage dipilih karena paling sederhana dan mudah dijelaskan, tetapi bukan pilihan ideal untuk concurrency tinggi.
- Tidak ada database migration, indexing, atau transaction layer karena scope project masih kecil.
- Tidak ada global state library di frontend karena kebutuhan state masih sederhana.
- Validasi input dibuat cukup untuk menjaga correctness inti, tanpa menambahkan schema library tambahan agar dependency tetap ringan.
- Audit log disimpan terpisah dari task agar aturan “hapus task tidak menghapus log” lebih jelas dan mudah dipertahankan.

## Bagaimana Audit Log tidak dapat dimodifikasi

Audit log dilindungi lewat desain aplikasi, bukan lewat security system eksternal.

Proteksi yang diterapkan:

- Backend hanya menyediakan endpoint read untuk audit log: `GET /tasks/:id/audit-logs`
- Tidak ada endpoint untuk update audit log
- Tidak ada endpoint untuk delete audit log
- Repository audit log hanya memiliki operasi append dan read
- Service hanya menambahkan audit log saat perubahan status valid terjadi
- Menghapus task hanya menghapus task dari file task, bukan dari file audit log

Artinya, selama perubahan data hanya melalui aplikasi ini, audit log bersifat append-only dan immutable secara fungsional.

Catatan penting:
Karena persistence masih berupa file JSON lokal, file tetap bisa diubah manual di luar aplikasi oleh orang yang punya akses filesystem. Jadi proteksi ini kuat di level application rule, tetapi belum setara dengan proteksi sistem production yang memakai database, permission model, dan audit infrastructure khusus.

## Risiko Terbesar Jika Digunakan Banyak User

Risiko terbesar adalah concurrency dan race condition pada file JSON.

Contohnya:

- dua user mengubah task yang sama hampir bersamaan
- dua request menulis file pada waktu berdekatan
- kemungkinan lost update karena file dibaca, diubah di memory, lalu ditulis ulang

Dengan storage berbasis file, sistem ini tidak punya locking, transaction, atau optimistic concurrency control yang kuat. Saat user dan traffic bertambah, maka hal ini menjadi bottleneck dan sumber inkonsistensi data paling besar.

## Hal Pertama yang Perlu Direfactor Jika Sistem Berkembang

Prioritas refactor pertama adalah layer persistence.

Urutan refactor yang paling masuk akal:

1. Ganti JSON file storage ke database relasional seperti PostgreSQL.
2. Pisahkan model task dan audit log ke tabel terstruktur.
3. Tambahkan validation layer yang lebih formal, misalnya schema validation.
4. Tambahkan automated tests untuk service dan API behavior.

Alasan refactor persistence menjadi prioritas pertama:

- paling besar pengaruhnya ke correctness saat traffic naik
- paling besar dampaknya ke maintainability
- membuka jalan untuk indexing, query yang lebih baik, dan concurrency control

## Penggunaan AI dalam Pengerjaan

AI digunakan sebagai coding assistant untuk membantu mempercepat eksekusi, terutama pada:

- menyusun scaffold project frontend dan backend
- membantu merapikan struktur folder dan layer
- membantu drafting implementasi awal komponen dan endpoint
- membantu review konsistensi requirement
- membantu penyusunan dokumentasi README

Namun keputusan desain, penyesuaian business rule, dan final validation tetap diarahkan secara eksplisit agar sesuai dengan requirement soal, terutama pada bagian:

- strict status transition
- idempotent update
- append-only audit log
- audit log tetap ada setelah task dihapus

## Cara Solusi Divalidasi

Solusi divalidasi dengan dua pendekatan:

### 1. Build validation

Menjalankan:

```bash
npm run build
```

Tujuannya untuk memastikan:

- TypeScript backend valid
- TypeScript frontend valid
- Vite build frontend berhasil

### 2. Smoke test API

Dilakukan pengecekan manual terhadap perilaku penting backend:

- `GET /actors` mengembalikan actor predefined
- `POST /tasks` berhasil membuat task baru
- `PATCH /tasks/:id/status` berhasil untuk transisi valid
- update ke status yang sama tidak membuat audit log baru
- transisi invalid ditolak dengan response error
- `DELETE /tasks/:id` menghapus task
- `GET /tasks/:id/audit-logs` tetap menampilkan log setelah task dihapus

## Keterbatasan yang Disadari

- Belum ada authentication atau authorization
- Belum ada automated test suite
- Belum ada pagination atau filtering
- Belum ada concurrency protection untuk multi-user load
- Belum ada environment config yang lebih fleksibel untuk deployment production