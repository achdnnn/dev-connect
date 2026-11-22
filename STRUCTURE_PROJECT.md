# Project Structure

## DevConnect — Next.js + Supabase

Struktur ini adalah target yang disarankan. Sesuaikan dengan versi Next.js yang dipilih dan jangan memaksakan folder yang belum dibutuhkan.

```text
devconnect/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx                 # landing
│   │   │   ├── projects/                # daftar + detail proyek
│   │   │   └── showcase/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   ├── forgot-password/
│   │   │   └── reset-password/
│   │   ├── (app)/                       # area login
│   │   │   ├── dashboard/
│   │   │   ├── my-projects/
│   │   │   ├── join-requests/
│   │   │   ├── profile/
│   │   │   └── projects/
│   │   │       ├── new/
│   │   │       └── [slug]/
│   │   │           ├── edit/
│   │   │           └── workspace/
│   │   ├── moderation/                  # moderator/admin
│   │   ├── auth/callback/route.ts       # konfirmasi email / reset
│   │   ├── layout.tsx
│   │   ├── error.tsx
│   │   └── not-found.tsx
│   ├── actions/                         # Server Actions per modul
│   │   ├── projects.ts
│   │   ├── join-requests.ts
│   │   ├── members.ts
│   │   ├── tasks.ts
│   │   ├── showcases.ts
│   │   ├── reports.ts
│   │   └── moderation.ts
│   ├── components/
│   │   ├── ui/                          # Button, Input, Badge, Modal, dll.
│   │   ├── projects/
│   │   ├── workspace/
│   │   ├── showcase/
│   │   └── moderation/
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts                # browser
│   │   │   ├── server.ts                # server
│   │   │   └── proxy.ts                 # refresh sesi (dipakai proxy/middleware)
│   │   ├── validation/                  # skema Zod
│   │   ├── domain/                      # tipe status, tabel transisi, helper murni
│   │   └── utils/
│   ├── types/
│   │   └── database.ts                  # hasil `supabase gen types`
│   └── proxy.ts                         # middleware.ts pada Next.js 15 ke bawah
├── supabase/
│   ├── migrations/                      # sumber skema, RLS, fungsi, trigger
│   ├── tests/                           # tes database/RLS (pgTAP)
│   ├── seed.sql                         # skills + data demo berlabel demo
│   └── config.toml
├── tests/
│   ├── unit/
│   └── e2e/
├── docs/
│   ├── README.md
│   ├── PRD.md
│   ├── USER_STORIES.md
│   ├── STORY_POINTS.md
│   ├── SECURITY.md
│   ├── UI_UX_GUIDELINES.md
│   ├── DATABASE_DESIGN.md
│   ├── RLS_POLICIES.md
│   ├── SYSTEM_ARCHITECTURE.md
│   ├── TECHNICAL_GUIDELINES.md
│   ├── DEPLOYMENT.md
│   ├── DEVELOPMENT_ROADMAP.md
│   ├── STRUCTURE_PROJECT.md
│   ├── AI_AGENT_RULES.md
│   └── REVISION_NOTES.md
├── public/
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

## Tanggung jawab direktori

- `src/app/`: halaman dan layout. Server Component secara default; tidak berisi logika bisnis kompleks.
- `src/actions/`: Server Actions. Memvalidasi input (Zod), memanggil Supabase/RPC, memetakan hasil ke pesan aman.
- `src/components/`: komponen UI yang dapat dipakai ulang, dikelompokkan per fitur.
- `src/lib/supabase/`: pembuat klien Supabase. Hanya di sini klien dibuat.
- `src/lib/validation/`: skema Zod.
- `src/lib/domain/`: tipe status dan tabel transisi yang mencerminkan aturan database.
- `src/types/database.ts`: tipe hasil generate; jangan diedit manual.
- `supabase/migrations/`: **sumber kebenaran skema, RLS, trigger, dan fungsi**.
- `supabase/tests/`: tes database/RLS.
- `tests/`: tes unit dan end-to-end.
- `docs/`: semua dokumen spesifikasi project.

## Aturan struktur

1. Ikuti struktur default Next.js bila tidak ada alasan kuat untuk mengubahnya.
2. Jangan membuat folder hanya untuk terlihat rapi jika belum ada isinya.
3. Satu file sebaiknya memiliki satu tanggung jawab yang jelas.
4. Hindari file besar; pindahkan logika berulang ke komponen atau helper.
5. Jangan membuat lapisan repository atau ORM di atas Supabase.
6. UI tidak memutuskan otorisasi; database (RLS/fungsi) tetap sumber keputusan.
7. Semua fitur baru menyertakan migration (bila perlu), tes, dan pembaruan dokumentasi yang terdampak.
8. Kode klien tidak boleh mengimpor modul yang memakai secret.
