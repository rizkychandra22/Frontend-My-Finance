# Spesifikasi Sistem & Arsitektur Aplikasi My-Finance

Aplikasi **My-Finance** adalah platform pengelolaan keuangan pribadi (*Personal Finance Management*) berbasis web *fullstack* yang dirancang menggunakan pendekatan **Enterprise Architecture** (**Angular + PrimeNG**, **Java EE 6 JAX-RS**, dan **MongoDB**). 

Aplikasi ini berfokus pada **pemisahan peran rekening fisik (*3-Bucket Account Strategy*)**, **pencatatan transaksi presisi tanpa distorsi *cashflow***, dan **analisis visual bertingkat (*Drill-Down Analytics*)**.

---

## 1. Arsitektur & Spesifikasi Teknologi (*Tech Stack*)

Aplikasi menggunakan arsitektur terpisah (*decoupled architecture*) dengan integrasi RESTful API yang aman dan *stateless*.

### Spesifikasi Layer Utama
* **Frontend:** Angular 18, PrimeNG v18+ UI Component Suite, Tailwind CSS, Chart.js, RxJS.
* **Backend:** Java EE 6 (JAX-RS RESTful API Web Services, EJB Stateless Session Beans untuk pemrosesan transaksi atomik, CDI Inject).
* **Database:** MongoDB NoSQL (`my_finance_db`), memanfaatkan **MongoDB Aggregation Framework** dan operasi update atomik (`$inc`).
* **Security & Auth:** Autentikasi berbasis **JSON Web Token (JWT)** *stateless* dengan durasi *session* panjang, serta enkripsi sandi **BCrypt**.

---

## 2. Struktur Data & Model Kategori Sistem

### A. Tipe Rekening (`TipeRekening`)
Digunakan untuk mengelompokkan jenis entitas penyimpan saldo:
* **`BANK`**: Rekening perbankan konvensional dan digital (BCA, Mandiri, Bank Jago, Seabank, Superbank).
* **`E_WALLET`**: Dompet digital operasional (Gopay, DANA, OVO, ShopeePay).

### B. Tipe Transaksi (`TipeTransaksi`)
Determinan arah arus kas pada sistem backend:
* **`INCOME`**: Transaksi masuk yang menambah total saldo rekening tujuan dan menambah agregat pendapatan.
* **`EXPENSE`**: Transaksi keluar yang memotong saldo rekening asal dan menambah agregat pengeluaran.
* **`MUTASI`**: Pemindahan saldo antar-rekening internal (misal: BCA ke Seabank atau BCA ke Gopay). **Dinetralkan dari statistik untung-rugi (*Net Cashflow*)** agar tidak merusak laporan keuangan.

---

## 3. Skema Kategori Transaksi (Pemasukan vs Pengeluaran)

### A. Transaksi Pemasukan (`INCOME`)
Mencatat seluruh arus uang masuk yang **menambah langsung saldo pada Rekening Tujuan** (Bank atau E-Wallet) yang dipilih, diklasifikasikan menggunakan **1 kategori tunggal** agar pencatatan tetap cepat dan konsisten dengan `EXPENSE`:

1. **Rekening Tujuan (`destAccount`) [WAJIB]**:
   * Rekening bank atau dompet digital penerima dana yang saldonya langsung bertambah secara atomik (misal: *BCA, Mandiri, Seabank, Gopay*).

2. **Kategori Pemasukan (`KategoriIncome`)**:
   * **`PERSONAL`**: Pemasukan rutin pribadi dari pekerjaan utama (gaji pokok, tunjangan kerja rutin seperti makan/transport, dan penghasilan pribadi tetap).
   * **`FREELANCE`**: Pemasukan dari pekerjaan sampingan atau proyek lepas (proyek web dev, jasa instalasi jaringan/wifi).
   * **`BUSINESS`**: Pemasukan dari unit bisnis atau usaha mandiri (langganan cloud deployment klien, sewa server pribadi, penjualan produk/jasa usaha).
   * **`RESALE`**: Hasil penjualan kembali (*resale*) atau penjualan barang pribadi/bekas.
   * **`REWARD`**: Pemasukan bonus/insidentil di luar gaji rutin (THR, insentif kinerja, hadiah, serta *cashback* atau promo e-wallet).

### B. Transaksi Pengeluaran (`EXPENSE`)
Mencatat seluruh arus uang keluar yang **memotong langsung saldo total pada Rekening Asal** (Bank atau E-Wallet) yang dipilih, diklasifikasikan ke dalam pos alokasi pengeluaran spesifik:

1. **Rekening Asal (`sourceAccount`) [WAJIB]**:
   * Rekening bank atau dompet digital yang saldonya langsung terpotong secara atomik (misal: *BCA, Bank Jago, Gopay, OVO*).

2. **Kategori Pengeluaran (`KategoriExpense`)**:
   * **`DAILY_EXPENSE`**: Kebutuhan harian pokok (makan siang, belanja dapur, bensin, parkir).
   * **`SUBSCRIPTION`**: Langganan rutin personal (Gemini AI Pro, internet rumah, layanan streaming/software).
   * **`OPERATIONAL`**: Biaya operasional teknis & bisnis (tagihan sewa cloud server utama, domain klien, perlengkapan server/jaringan).
   * **`SHOPPING`**: Belanja barang personal (pakaian, gadget, kebutuhan sekunder di marketplace online/offline).
   * **`ENTERTAINMENT`**: Hiburan santai (nongkrong, jajan kopi, rokok, rekreasi, hobi/alat musik).
   * **`HEALTH_CARE`**: Biaya kesehatan (obat-obatan, vitamin, periksa dokter).
   * **`SOCIAL_GIVING`**: Pengeluaran sosial (sedekah, infaq, zakat, amplop kondangan, hadiah).
   * **`MAINTENANCE`**: Servis & perawatan aset fisik (servis motor, ganti oli, servis laptop/HP).

### C. Transaksi Mutasi Antar Rekening (`MUTASI`)
Mencatat pemindahan dana internal antar-rekening pengguna tanpa mengubah total kekayaan (*Net Wealth*):

1. **Rekening Asal (`sourceAccount`) [WAJIB]**: Rekening/dompet yang saldonya berkurang (`-$inc`).
2. **Rekening Tujuan (`destAccount`) [WAJIB]**: Rekening/dompet yang saldonya bertambah (`+$inc`).
3. **Peran Strategis**: Mendukung ekosistem alokasi dana *3-Bucket* (misal: pemindahan dana dingin dari BCA ke Seabank Vault, atau top-up saldo e-wallet Gopay dari Mandiri).

---

## 4. Fitur Utama & Modul Aplikasi

### 1. Modul Strategi Rekening (*3-Bucket Account Strategy*)
Sistem mengelompokkan rekening ke dalam fungsi spesifik untuk mengontrol alur dana:
* **Vault Account (Seabank / Superbank):** Dedicated Rekening Khusus Tabungan & Uang Dingin yang terkunci dari aktivitas harian.
* **Daily Pocket (BCA / Mandiri):** Rekening operasional harian, tarik tunai, transaksi QRIS, dan kebutuhan konsumtif.
* **Subscription Pocket (Bank Jago):** Rekening khusus pembayaran otomatis tagihan rutin (*Auto-Debit* Gemini AI Pro, internet, lisensi software).

* **Standar Desain & Konsistensi Warna Kartu Rekening (Trio Palette):**
  * **Pembatasan 3 Warna Aksen Harmonis:** Tampilan kartu rekening dibatasi secara ketat hanya menggunakan 3 varian warna aksen bertaraf premium untuk mencegah efek visual "pelangi" (*visual clutter*) dan menjaga kesan *fintech* yang bersih serta profesional:
    1. **Warna 1 (Cyan / Teal Accent):** Nuansa segar dan modern.
    2. **Warna 2 (Royal Blue / Indigo Accent):** Nuansa stabilitas perbankan utama.
    3. **Warna 3 (Purple / Violet Accent):** Nuansa digital dinamis dan eksklusif.
  * **Sistem Rotasi Siklis (1-2-3-1-2-3):** Warna diaplikasikan secara bergantian dan berulang (*rhythmic looping*) pada daftar rekening:
    * *Rekening 1 (misal BCA):* Warna 1 (Cyan)
    * *Rekening 2 (misal Mandiri):* Warna 2 (Blue)
    * *Rekening 3 (misal Seabank):* Warna 3 (Purple)
    * *Rekening 4 (misal Superbank):* Kembali ke Warna 1 (Cyan)
    * *Rekening 5 (misal Bank Jago):* Kembali ke Warna 2 (Blue)
    * *Rekening 6 (misal Gopay):* Kembali ke Warna 3 (Purple)
  * **Roadmap Identitas Bank (Avatar Inisial $\rightarrow$ Logo Resmi):**
    * *Fase Sekarang:* Kotak avatar menampilkan 2 huruf inisial bank (`BC`, `SE`, `BA`) dengan latar belakang gradien halus.
    * *Fase Lanjutan:* Kotak avatar akan disematkan logo resmi perbankan/e-wallet, sementara aksen *ambient glow* dan border kartu tetap konsisten menggunakan rotasi 3 warna di atas.

* **Status Operasional Rekening (`status`):**
  * **`ACTIVE` (Aktif):**
    * *Indikator Visual:* Titik hijau berdenyut (`bg-emerald-500 animate-pulse`) + label teks hijau (`text-emerald-500`).
    * *Definisi:* Rekening reguler aktif yang siap digunakan untuk operasional harian, tabungan, maupun langganan rutin.
  * **`INACTIVE` (Non-Aktif / Rekening Pasif / *Dormant Account*):**
    * *Indikator Visual:* Titik merah statis (`bg-rose-500`) + label teks merah (`text-rose-500`).
    * *Definisi Istilah Perbankan:*
      1. **Rekening Dormant (*Dormant Account*):** Istilah resmi perbankan universal untuk rekening yang tidak memiliki aktivitas transaksi nasabah dalam periode tertentu (umumnya 3–6 bulan atau 1 tahun).
      2. **Rekening Pasif:** Istilah baku Bahasa Indonesia dari otoritas perbankan (BI/OJK) untuk rekening tanpa mutasi.
      3. **Non-Aktif / Ditutup (*Closed Account*):** Rekening atau akun e-wallet (seperti Gopay) yang dinonaktifkan pengguna atau sistem.
    * *Pemisahan Warna Status vs Tema Kartu:* Indikator merah/hijau murni menandakan status fungsional rekening, sehingga kartu rekening itu sendiri tetap konsisten mengikuti sistem rotasi 3 warna aksen (*Trio Palette*) tanpa merusak harmoni visual.

### 2. Modul Menu Transaksi Dual-Mode (*Clean Separation of Concerns*)
Halaman Transaksi dirancang menggunakan arsitektur **Dual-Mode** dengan *Toggle Switcher* di pojok kanan atas untuk memisahkan urusan arus kas harian dari urusan tabungan jangka panjang secara total:

* **Header Adaptif Dinamis:**
  * **Mode 1 (Default):**
    * *Badge Status:* `● ARUS KAS HARIAN`
    * *Judul Utama:* **`Riwayat Transaksi Rekening`**
    * *Deskripsi:* *Catat seluruh pergerakan dana operasional masuk, keluar, dan mutasi antar rekening harian.*
  * **Mode 2:**
    * *Badge Status:* `● TARGET MENABUNG VAULT`
    * *Judul Utama:* **`Riwayat Transaksi Tabungan`**
    * *Deskripsi:* *Kelola pemenuhan target menabung dan pantau seluruh riwayat setoran uang dingin ke rekening vault.*

* **Rincian Mode 1: `Transaksi Rekening` (Keseharian):**
  * **Fokus:** 100% mencatat pergerakan kas harian tanpa terganggu modul tabungan.
  * **Toolbar Kontrol:**
    * *Pencarian:* Input cari transaksi berdasarkan deskripsi, kategori, atau nama rekening.
    * *View Switcher:* Tombol alih tampilan `Kartu` / `Tabel`.
    * *Filter Select:* Dropdown ringkas (`Semua Tipe Transaksi`, `Transaksi Pemasukan`, `Transaksi Pengeluaran`, `Mutasi Dana`) sehingga tidak membebani UI dengan tab tabel yang berlebihan.
    * *Tombol Aksi:* `+ Catat Transaksi` (Membuka dialog input pemasukan, pengeluaran, atau mutasi harian).
  * **Daftar Transaksi:** Menampilkan kartu/tabel transaksi operasional harian.

* **Rincian Mode 2: `Transaksi Tabungan` (*Goal-Oriented Savings*):**
  * **Fokus:** Mengelola target menabung dan mencatat setoran uang dingin ke rekening tabungan vault (*Seabank*).
  * **Aturan Bisnis Target Menabung:**
    1. **Prinsip Target Terlebih Dahulu:** Sebelum menyetor tabungan, pengguna membuat target menabung (misal: "Dana Darurat 6 Bulan", "Beli MacBook M4", "Liburan").
    2. **Multi-Target dengan 1 Target Aktif:**
       * Pengguna dapat membuat lebih dari 1 target menabung.
       * **Hanya 1 target yang berstatus `AKTIF` (Fokus Utama)** pada satu waktu.
       * Target aktif inilah yang ditampilkan pada widget Target Tabungan di **Dashboard** utama dan menjadi sasaran setoran saat ini.
       * Pengguna dapat berganti target aktif kapan saja (*Switch Active Target*).
    3. **Alur Interaksi & Tampilan Tabel Setoran:**
       * Di Mode 2, tampil daftar card target menabung (dengan penanda visual jelas pada card target yang sedang `AKTIF`).
       * Terdapat tombol `+ Buat Target Baru` di bagian atas.
       * **Klik Card Target Aktif:** Membuka tampilan detail khusus target tersebut yang menyajikan:
         * *Visual Progres:* Persentase tercapai, nominal terkumpul, nominal target, dan sisa nominal.
         * *Tombol Aksi:* `+ Setor Tabungan`.
         * *Tabel Riwayat Setoran:* Menampilkan daftar histori setoran tabungan (Tanggal, Rekening Asal Pemotong, Nominal Setoran, Catatan).
    4. **Form Input Setor Tabungan:**
       * *Dipotong Dari:* Rekening asal operasional (BCA / Mandiri / Gopay).
       * *Masuk Ke:* Rekening Tabungan Vault (Seabank).
       * *Nominal Setoran:* Rp ...
       * *Catatan:* Keterangan alokasi setoran.
       * *Efek Eksekusi:* Saldo rekening asal berkurang, saldo rekening Seabank bertambah, progress bar target bertambah, dan dashboard langsung ter-update secara *real-time*.

### 4. Modul Analitik & Dashboard (*Drill-Down Analytics*)
Visualisasi berbasis **Chart.js** dan Card Metrik dengan 3 tingkatan analisis:
* **Level 1 (Global Macro View):**
  * **Akumulasi Total Saldo:** Menampilkan total seluruh kekayaan likuid pengguna beserta status jumlah rekening aktif.
  * **Target Tabungan Vault:** Widget progres capaian target tabungan utama aktif.
  * **Breakdown Entitas Mandiri (Bank vs E-Wallet):** Dua kartu berdampingan (*side-by-side*) yang menyajikan total saldo dan jumlah akun terdaftar secara independen:
    1. *Kartu Saldo Rekening Bank:* Menampilkan total saldo bank, jumlah rekening bank terdaftar (misal: 3 Rekening), serta daftar nama bank (`Seabank, BCA, Bank Jago`).
    2. *Kartu Saldo Dompet Digital (E-Wallet):* Menampilkan total saldo e-wallet, jumlah dompet digital terdaftar (misal: 1 Dompet Digital), serta daftar nama e-wallet (`Gopay`).
* **Level 2 (Group Cashflow View):** Perbandingan proporsi dan statistik alur dana kelompok **BANK** vs **E-WALLET**.
* **Level 3 (Individual Account Deep Dive):** Detail breakdown persentase pengeluaran dan histori mutasi khusus pada 1 rekening tertentu.

---

## 5. Skema Database MongoDB (`my_finance_db`)

### A. Koleksi `rekening`
Menyimpan entitas rekening fisik dan dompet digital beserta saldo *real-time*:

```json
{
  "_id": ObjectId("65f1a2b3c4d5e6f7a8b9c001"),
  "userId": "65f1a2b3c4d5e6f7a8b9c000",
  "namaBank": "BCA",
  "tipeRekening": "BANK",
  "fungsiKhusus": "DAILY_OPERATIONAL",
  "saldoSaatIni": 5000000.0,
  "keterangan": "Rekening Utama Transaksi Harian"
}
```

### B. Koleksi `transaksi`
Menyimpan riwayat mutasi pergerakan uang.

```json
{
  "_id": ObjectId("65f1a2b3c4d5e6f7a8b9c002"),
  "userId": "65f1a2b3c4d5e6f7a8b9c000",
  "tipeTransaksi": "INCOME",
  "kategori": "FREELANCE",
  "tipeRekeningTujuan": "BANK",
  "rekeningTujuanId": ObjectId("65f1a2b3c4d5e6f7a8b9c001"),
  "nominal": 1500000.0,
  "deskripsi": "Pelunasan Project Web Dev Company Profile",
  "tanggal": "2026-08-28T10:00:00Z"
}
```

### C. Koleksi `target_tabungan`
Menyimpan master target menabung (bisa lebih dari 1 target, dengan hanya 1 target berstatus `isAktif` sebagai fokus utama di Dashboard):

```json
{
  "_id": ObjectId("65f1a2b3c4d5e6f7a8b9c003"),
  "userId": "65f1a2b3c4d5e6f7a8b9c000",
  "namaTarget": "Dana Darurat 6 Bulan",
  "targetNominal": 30000000.0,
  "terkumpulSaatIni": 18500000.0,
  "rekeningVaultId": ObjectId("65f1a2b3c4d5e6f7a8b9c004"),
  "isAktif": true,
  "tenggatWaktu": "2026-12-31T23:59:59Z",
  "keterangan": "Uang dingin untuk kestabilan finansial"
}
```

## 6. Alur Kerja Logika Sistem (*Workflow Example*)

1. **User Input di Form Angular:**
   * User memilih Tab `INCOME`, `EXPENSE`, atau `MUTASI`.
   * **Pilih Rekening Transaksi:**
     * Pada `INCOME`: Memilih Rekening Tujuan penerima dana (`tipeRekeningTujuan` & `rekeningTujuanId`).
     * Pada `EXPENSE`: Memilih Rekening Asal yang saldonya dipotong (`tipeRekeningAsal` & `rekeningAsalId`).
     * Pada `MUTASI`: Memilih pasangan Rekening Asal (sumber) dan Rekening Tujuan (penerima).
   * **Klasifikasi & Nominal:**
     * Pada `INCOME`: Menentukan Kategori Pemasukan (`KategoriIncome`: `PERSONAL`, `FREELANCE`, `BUSINESS`, `RESALE`, `REWARD`), Nominal, dan Deskripsi.
     * Pada `EXPENSE`: Menentukan Kategori Pengeluaran (`KategoriExpense`), Nominal, dan Deskripsi.

2. **HTTP POST Request ke Java EE 6 REST API:**
   * Backend memvalidasi Token Auth JWT dan hak akses pemilik rekening.
   * Backend mengubah saldo rekening asal/tujuan yang dipilih secara atomik (`$inc`).
   * Backend mencatat dokumen riwayat transaksi lengkap dengan reference ID akun dan tipe rekening ke koleksi `transaksi` MongoDB.

3. **Dashboard Analytics Update:**
   * Tabel histori mutasi pada rekening spesifik langsung ter-update secara *real-time*.
   * Laporan Grafik Cashflow Global dapat difilter berdasarkan Tipe Rekening (`BANK` vs `E_WALLET`) maupun Kategori Pemasukan (`PERSONAL`, `FREELANCE`, `BUSINESS`, `RESALE`, `REWARD`).
