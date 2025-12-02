# Honda Jazz 2015 (Chilton Library snapshot)

Repositori ini berisi versi offline dari Chilton Library untuk Honda Fit / Honda Jazz (2015). Struktur berisi file HTML, CSS, JS dan aset statis.

Di bawah ini ada panduan singkat untuk menjalankan lokal dan cara deploy ke GitHub Pages.

## Menjalankan secara lokal ✅

Situs adalah situs statis — cukup jalankan simple HTTP server dari folder repo root atau folder `https@www.chiltonlibrary.com`.

1) Menggunakan Python (direkomendasikan):

```bash
# dari folder repo root
cd /workspaces/honda_jazz_2015
python3 -m http.server 8000

# buka browser:
http://localhost:8000/index.html
# atau jika ingin langsung ke halaman utama:
http://localhost:8000/https@www.chiltonlibrary.com/lh/
```

2) Menggunakan npm (http-server)

```bash
npm install -g http-server
http-server -p 8000
# kemudian buka http://localhost:8000/index.html
```

Catatan:
- File `index.html` di root sekarang mengarahkan ke `https@www.chiltonlibrary.com/lh/`.
- Beberapa skrip mencoba memanggil resource eksternal (diganti menjadi path `https@...` oleh tool offline); ini mungkin tidak dapat diambil jika tidak ada filenya.
- Jika Anda ingin membuka berkas tertentu, cukup buka jalur relatif dari root. Contoh: `https@www.chiltonlibrary.com/lh/default.htm`.

Catatan penting tentang masalah download file
-------------------------------------------------
- Jika saat Anda klik tautan browser malah men-trigger "Save As" (mengunduh file), kemungkinan penyebab utama adalah: **beberapa file HTML di repo ini tidak memiliki ekstensi** (mis. `130058` tanpa `.htm`). Web server (termasuk `python -m http.server`) menebak jenis konten berdasarkan ekstensi — jika ekstensi tidak ada, server mengembalikan `Content-Type: application/octet-stream` dan browser mengunduh file.
- Contoh: `https@www.chiltonlibrary.com/lh/Maintenance/Index/130058` — file ini sebenarnya HTML, tetapi karena tidak ada `.htm`, server mengembalikan `application/octet-stream` → download dialog.

Solusi yang saya tambahkan di repo (pilih salah satu):
1) Solusi cepat (tanpa mengubah file): jalankan server lokal baru yang saya sertakan `local-serve.py` — server ini mendeteksi isi HTML pada file tanpa ekstensi dan mengirim header `Content-Type: text/html` sehingga browser menampilkan halaman.
	- Jalankan: `python3 local-serve.py 8000`
	- Buka: `http://localhost:8000/https@www.chiltonlibrary.com/lh/simple.htm`

2) Solusi permanen (direkomendasikan): rename file-file extensionless menjadi `*.htm` dan perbarui semua link (script `tools/rename-html-files.py` tersedia untuk dry-run dan apply)
	- Dry-run: `python3 tools/rename-html-files.py --root .`
	- Terapkan perubahan: `python3 tools/rename-html-files.py --apply --root .` (pastikan commit/push backup sebelum mengaplikasikan perubahan)

3) Alternatif: bila Anda memilih GitHub Pages, Anda bisa men-deploy apa adanya, tetapi semakin banyak file tanpa extension akan tetap berpotensi di-download pada beberapa setup server; oleh karena itu saya rekomendasikan memperbaiki file supaya ber-ekstensi `.htm/ .html`.

## Menjalankan di GitHub Pages ✅

Saya menambahkan beberapa file untuk memudahkan deploy:
- `.nojekyll` — menonaktifkan processing Jekyll (agar file/folder dengan nama khusus dan karakter seperti `@` tidak diabaikan)
- `index.html` — redirect ke folder utama `https@www.chiltonlibrary.com/lh/`
- `.github/workflows/deploy.yml` — (opsional) workflow GitHub Actions otomatis untuk menerbitkan situs ke branch `gh-pages`.

Ada 2 pilihan untuk meng-host:

1) Menggunakan branch `gh-pages` (direkomendasikan, otomatis melalui action):

	- Aktifkan GitHub Pages di Settings > Pages.
	- Pilih `gh-pages` sebagai branch dan root `/` sebagai folder.
	- Setelah push ke `main`, workflow akan mem-build/push ke `gh-pages` dan halaman akan tersedia di:
	  `https://<username>.github.io/honda_jazz_2015/`

2) Menggunakan `main` branch sebagai Pages root:

	- Di Settings > Pages, pilih `main` sebagai branch dan `/` sebagai folder. Ini akan menayangkan file langsung dari branch `main`.
	- Pastikan `.nojekyll` ada. Jika Anda memilih mode ini, Anda dapat membuang workflow deploy.

Catatan penting:
- GitHub Pages melayani file dari path repository; jika file di-link relatif seperti `../SiteContent/...`, mereka tetap akan bekerja asalkan struktur file sama.
- Namun beberapa referensi eksternal dipaket dengan nama `https@...`. Jika file tersebut tidak ada di repo, resource eksternal tidak akan dimuat; Anda bisa mengedit rujukan yang masih `https@` menjadi `https://...` asli jika menginginkan resource eksternal.

## Troubleshooting ⚠️

- Jika halaman tidak muncul: periksa `index.html` di root atau buka `https@www.chiltonlibrary.com/lh/` pada URL GitHub Pages Anda.
- Jika asset (CSS/JS) tidak muncul: cek browser devtools untuk path 404 — banyak asset berada di `https@www.chiltonlibrary.com/SiteContent` dan `https@www.chiltonlibrary.com/Scripts`.
- Jika file dengan simbol `@` di URL tidak ditampilkan oleh Pages ketika menggunakan Jekyll, pastikan `.nojekyll` ada di root.

## Rekomendasi lebih lanjut 💡

- Jika ingin menyederhanakan jalur, pertimbangkan untuk memindahkan isi `https@www.chiltonlibrary.com/lh/` ke root atau folder `docs/` lalu mengubah rujukan relatif.
- Jika ingin menghapus referensi `https@...` dan mempanaskan link eksternal, lakukan replace pada HTML untuk memanggil `https://` link sebenarnya.

Jika Anda mau, saya bisa:
1) Memindahkan konten `https@www.chiltonlibrary.com/lh/` ke root guna memudahkan akses, atau
2) Memperbaiki referensi `https@...` menjadi URL asli jika Anda ingin resources eksternal di-load langsung.

Silakan beri tahu apakah Anda ingin saya menerapkan perubahan tersebut.

## Perubahan otomatis yang sudah saya lakukan (iterasi hasil)
- Mengganti referensi eksternal `../../https@...` (yang dibuat oleh packager offline) menjadi `https://...` pada banyak file HTML di `https@www.chiltonlibrary.com/lh/`.
	- Google Analytics / Tag Manager, assets.cengage, code.jquery.com, ReadSpeaker dan link cengage sudah diperbaiki agar menunjuk ke URL `https://` yang benar.
	- Mengganti `@id=` dan `@pids=` pada URL eksternal menjadi `?id=` / `?pids=` ketika diperlukan.
- Perubahan ini membuat halaman dapat memuat resource eksternal ketika terhubung ke internet (lebih cocok untuk GitHub Pages)

## Halaman sederhana (yang saya tambahkan)

- Saya membuat halaman sederhana `https@www.chiltonlibrary.com/lh/simple.htm` yang menampilkan layout seperti contoh: sidebar dengan daftar topik di kiri, dan logo + teks penggunaan di kanan.
- Root `index.html` sekarang mengarahkan ke halaman `https@www.chiltonlibrary.com/lh/simple.htm` agar pengunjung melihat tampilan sederhana terlebih dahulu.
- Jika Anda ingin mengedit atau menyesuaikan: buka file `https@www.chiltonlibrary.com/lh/simple.htm` dan lakukan perubahan lalu reload di browser Anda.

Perubahan tambahan yang saya lakukan sekarang:
- Membuat alias `.htm` untuk beberapa berkas utama yang sebelumnya tidak memiliki ekstensi (contoh: `Repair/Index/130058` → `Repair/Index/130058.htm`) agar server dan browser menampilkan halaman HTML, bukan mengunduhnya.
- Menghapus tombol 'Full Site' dan 'Root' dari `simple.htm` sehingga tampilan konsisten (tidak ada navigasi ke versi penuh site dari halaman sederhana).

Jika Anda ingin perombakan yang lebih lengkap (rename banyak file ber-ekstensi panjang atau yang ber-parameter), jalankan `python3 tools/rename-html-files.py --root .` dry-run, periksa output, dan bila setuju, jalankan dengan `--apply`.

Silakan buka lokal:

`http://localhost:8000/https@www.chiltonlibrary.com/lh/simple.htm`

atau jika Anda menjalankan server pada port default:

`http://localhost:8000/`


Catatan: Saya sengaja tidak mengubah nama folder `https@www.chiltonlibrary.com` — ini adalah struktur yang dibawa oleh paket offline. Jika Anda ingin, saya bisa:
1) Memindahkan isi `https@www.chiltonlibrary.com/lh/` ke `docs/` atau ke root untuk membersihkan struktur path, atau
2) Menghapus `https@` dari nama folder dan memperbarui semua rujukan relatif agar sesuai.

Beritahu saya jika Anda ingin saya lanjutkan dengan salah satu opsi tersebut.
