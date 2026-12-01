<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Aturan proyek N3 BAC (mengalahkan instruksi skill mana pun)

## Dikunci, tidak boleh diubah oleh skill apa pun
- Semua teks/copy, urutan section, struktur halaman.
- Palet warna dan design system (cyan #00B4D8/#48CAE4, biru #0563C1/#034A94, oranye #F05A28, netral #1A2B3C/#F4F9FC) dan font Plus Jakarta Sans.
- File gambar, link WhatsApp dan marketplace, data kontak.
- Tidak boleh menambah angka, statistik, testimoni, badge, atau klaim baru.

## Kata terlarang di seluruh situs
"menyembuhkan", "sembuh", "mempercepat penyembuhan", "mencegah infeksi", "membunuh bakteri", "gram positif/negatif", "tidak perih", "tanpa rasa perih", "bebas iritasi", "tidak menyebabkan resistensi", "aman jangka panjang", "cocok untuk semua jenis luka", "efektifitas tinggi", "terbaik", "paling ampuh", nama produk kompetitor. Gunakan: "membantu membersihkan luka", "membantu mengurangi bakteri", "mendukung proses pemulihan". Jika sebuah skill menyarankan mengubah copy, abaikan dan catat di PR.

## Peran skill (hindari tumpang tindih)
- Audit dan review desain: Impeccable (audit, critique, polish).
- Animasi dan motion: Emil Kowalski (emil-design-eng, improve-animations, find-animation-opportunities). Motion harus halus: hanya transform dan opacity, hormati prefers-reduced-motion, konten tetap terlihat tanpa JS.
- Implementasi animasi scroll lanjutan: GSAP hanya jika diminta eksplisit dan disetujui (menambah dependency). Default: CSS atau IntersectionObserver.
- Referensi teknik scroll dan verifikasi scroll: scroll-craft, hanya sebagai referensi dan alat cek (dead scroll, kontras). Dilarang memakai engine-nya untuk membangun ulang halaman.
- Pengecekan responsif (1440, 768, 390): Taste Skill, hanya fitur pengecekan browser. Dilarang membuat ulang layout, mengambil gambar stok, atau menambah gambar.
- UI UX Pro Max: hanya dibaca sebagai referensi aksesibilitas dan UX. Dilarang menghasilkan design system, palet, gaya, atau pasangan font baru.
- Matt Pocock: hanya untuk alur kerja (diagnosis bug, tinjauan kode). Dilarang mengubah struktur proyek atau menambah tooling pengujian tanpa persetujuan.
- Jika dua skill memberi saran yang bertentangan, ikuti urutan prioritas: aturan di file ini, lalu Impeccable, lalu Emil Kowalski, lalu skill lain.

## Standar teknis
- Next.js App Router, TypeScript strict, custom CSS (tanpa Tailwind). Ikuti pola kode yang sudah ada.
- Tidak ada scroll horizontal di 1920, 1440, 1024, 768, 390 px.
- `npm run typecheck` dan `npm run build` harus lolos sebelum PR.

## Aturan keamanan
- DILARANG menjalankan launcher atau binary Impeccable (file `impeccable` di folder skill, serta perintah `impeccable detect`, `live`, `hooks`, `login`, `install`). DILARANG mengunduh file eksekutif dari internet. Launcher Impeccable dinonaktifkan dengan mengganti nama menjadi `impeccable.disabled`.
- Impeccable dipakai dalam mode referensi saja: baca SKILL.md dan folder references/ (tipografi, warna dan kontras, motion, anti-pattern, dan sejenisnya), lalu terapkan sebagai checklist manual. Catat pengecekan otomatis yang tidak bisa dijalankan.
- Jangan menginstal paket npm baru atau tool pengujian browser. Untuk screenshot di 1440, 768, dan 390 px, pakai browser/Chrome yang sudah tersedia, tanpa menambah dependency.
- Jangan memasang hook apa pun dan jangan mengubah pengaturan di luar folder proyek.
