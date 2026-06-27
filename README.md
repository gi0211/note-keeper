# Note Keeper (Mini Diary)

Aplikasi **Mini Diary** berbasis Expo yang membantu pengguna mencatat entri harian dengan tema ringan/gelap, pencarian, pengurutan, serta ringkasan statistik.

## Fitur

- ✅ **Tambah Entri Diary** (judul + isi)
- ✅ **Edit Entri**
- ✅ **Hapus Entri**
- ✅ **Hapus Semua**
- ✅ **Pencarian** berdasarkan judul/isi/kategori
- ✅ **Pengurutan**: Terbaru, Terlama, A-Z
- ✅ **Mood Picker** (😊 😔 😡 😴 🤩)
- ✅ **Kategori** (Harian, Pekerjaan, Keluarga, Kesehatan, Perjalanan, Lainnya)
- ✅ **Statistik** (total entri, total dibuat/dihapus, per kategori, mood terbanyak)
- ✅ **Tampilan Mode Terang/Gelap**

### Level 2 (dipilih)
- ✅ **Persistensi Data (AsyncStorage)**
  - Entri diary, statistik, dan preferensi mode gelap disimpan menggunakan **@react-native-async-storage/async-storage**.

## Screenshot

> Simpan minimal 3 screenshot sesuai poin berikut (daftar item, fitur Level 2, dan bukti persistensi).

1. **Daftar item (list entri)**
   - Screenshot tampilan halaman utama yang berisi kartu-kartu entri diary.

2. **Fitur Level 2 (Persistensi AsyncStorage)**
   - Screenshot yang menunjukkan fitur persistensi: misalnya mode gelap atau daftar entri setelah dimasukkan.

3. **Bukti persistensi: sebelum & sesudah tutup-buka app**
   - **Sebelum tutup app**: pastikan entri sudah tersimpan (terlihat pada list) dan/atau mode gelap aktif.
   - **Sesudah tutup & buka lagi**: entri dan pengaturan tetap tampil (tidak hilang).

> **Tempat screenshot:**
> - Simpan gambar di dalam folder ini: `note-keeper/assets/`
> - Nama file contoh: `assets/screenshot-1.png`, `assets/screenshot-2.png`, `assets/screenshot-3.png`
>
> **Contoh penempatan & link (sesuaikan dengan file di folder `assets/` Anda):**
> - Screenshot daftar item (list entri):
>   ![Daftar item](./assets/statistik.png)
> - Screenshot fitur Level 2 (Create/persistensi):
>   ![Create](./assets/create.png)
> - Screenshot Update (edit entri):
>   ![Update](./assets/update.png)
> - Screenshot Delete (hapus entri):
>   ![Delete](./assets/delate.png)
>
> **Catatan persistensi:** pastikan pada screenshot Level 2 terlihat data tetap ada **sebelum & sesudah** aplikasi ditutup lalu dibuka kembali.





## Cara menjalankan

### Prasyarat
- Node.js
- Expo CLI / gunakan Expo Go

### Langkah
1. Masuk ke folder app:
   ```bash
   cd note-keeper
   ```
2. Install dependency:
   ```bash
   npm install
   ```
3. Jalankan app:
   ```bash
   npm start
   ```
4. Buka dengan:
   - **Expo Go** (scan QR), atau
   - emulator (Android/iOS) sesuai opsi terminal.

## Tech Stack
- **React Native**
- **Expo (SDK 54)**
- **AsyncStorage**: `@react-native-async-storage/async-storage`

## Link Expo Snack
- (https://snack.expo.dev/@gio122/note_keeper)

