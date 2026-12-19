# DATABASE MAP iTAP v2.1 — audit + status setelah implementasi

- Tanggal: 19 Desember 2026, branch `redesign/itap-v2` @ `41714b5`.
- Sumber nyata: `web/src/lib/db/schema.ts` (447 baris, 33 tabel),
  `web/src/lib/db/index.ts`, migrasi `web/drizzle/0001–0012`, SQL lama
  `supabase/*.sql`, Edge Functions `web/supabase/functions/*` (2) dan
  `supabase/functions/*` (5), `web/vercel.json`, `.github/workflows/*.yml` (5).
- **Tanpa secret/nilai env** — hanya nama variabel. RLS live production
  **NOT TESTED** (catatan lama 22 Nov 2026 "SAFE 33/33" dari brief pemilik,
  tidak diuji ulang di audit ini). Tidak ada perubahan DB/kode.

## 1. Dua database, jangan dicampur

| | DB Web (live) | DB Statis lama |
|---|---|---|
| Mesin | Supabase Postgres via Drizzle (`postgres` driver) | Supabase Postgres proyek lama (URL hardcoded `config.js`) |
| Skema | `web/src/lib/db/schema.ts` + `web/drizzle/0001–0012` | `supabase/schema.sql` + `itap-akun.sql`, `undangan*.sql`, `push.sql`, dll |
| Akses app | `DATABASE_URL` pooler transaction :6543, `max:1, prepare:false, idle_timeout:10, max_lifetime:300` (`lib/db/index.ts`) — **aturan pemilik: jangan ubah tanpa uji build**; anon key+cookie sesi untuk Auth/Storage/Realtime; service role hanya server | Supabase JS dari browser (anon/publishable key publik) + Edge Functions lama |
| Fallback | Tanpa `DATABASE_URL`: seed in-memory `seed-data.ts` kecuali `ITAP_ALLOW_SEED_FALLBACK=false` | `data/*.json` dari GitHub Actions |
| Tabel | **33** (di bawah) | **18** terhitung dari `create table`: profiles, listings, listing_photos, listing_reports, stories, ai_usage, shop_orders, entitlements, reviews, favorites, push_subscriptions, push_state, invitations, invitation_rsvps, invitation_wishes, invitation_orders, invitation_private, undangan_settings |

Akun kedua DB tidak saling kenal. Menghapus root/proyek lama tanpa migrasi
menghilangkan undangan, entitlement pembeli lama, dan subscription push lama.

## 2. Tabel DB Web (33) — PK, relasi, ownership

PK semua `id uuid default gen_random_uuid()` kecuali disebut lain.
FK nyata dari migrasi SQL (Drizzle schema hanya memodelkan 1 `references()`
eksplisit — `whatsapp_otps.user_id`; sisanya FK hidup di SQL, ini celah
dokumentasi skema yang perlu diingat saat generate migrasi dari Drizzle).

| Kelompok | Tabel | PK / FK & relasi | Ownership / catatan |
|---|---|---|---|
| Identitas | `profiles` | PK `id` = `auth.users.id` FK cascade | Pemilik akun; `role` enum reader/contributor/admin_portal/superadmin; kolom sensitif dijaga trigger |
| Identitas | `whatsapp_otps` | FK `user_id→profiles` cascade | Hanya hash SHA-256 kode; RLS deny-by-default, tanpa policy anon/authenticated (migrasi 0009) |
| Konten | `categories` | — | Admin tulis; unik `(channel, slug)` |
| Konten | `articles` | FK `author_id→profiles` cascade, `category_id→categories` set null | Penulis/admin; unik `(channel,slug)`; `search_vector` tsvector generated + GIN (ada di SQL, **tidak** di Drizzle schema) |
| Konten | `article_revisions` | FK `article_id→articles` cascade, `editor_id→profiles` set null | Riwayat sunting redaksi |
| Konten | `comments` | FK `article_id`, `user_id→profiles` cascade | Komentator; status pending/approved/rejected |
| Konten | `culture_stories` | `slug` unik | Admin tulis, publik baca |
| Marketplace | `listings` | FK `seller_id→profiles` cascade | Penjual; status aktif/terjual/dinonaktifkan/dihapus; `search_vector` GIN; counter views/saves/likes dijaga trigger |
| Marketplace | `listing_photos` | FK `listing_id→listings` cascade | Foto di Storage bucket listing-photos |
| Marketplace | `chat_threads` | FK `listing_id`, `buyer_id`, `seller_id→profiles` cascade; unik `(listing_id,buyer_id)`; check buyer≠seller | Pembeli–penjual per listing |
| Marketplace | `messages` | FK `thread_id→chat_threads`, `sender_id→profiles` cascade | Pengirim harus peserta thread (trigger guard) |
| Marketplace | `bookmarks` | FK `user_id`, `listing_id` cascade; unik `(user_id,listing_id,type)` | **Hanya listing** — tak ada `article_id` |
| Moderasi | `reports` | FK `reporter_id` cascade, `moderator_id` set null; `target_id` polimorfik (listing/account/comment) tanpa FK | Pelapor/admin |
| Moderasi | `blocks` | FK `blocker_id`, `blocked_id→profiles`; unik pasangan; no-self check | Pemblokir |
| Moderasi | `moderation_words` | `word` unik, FK `created_by` set null | Admin |
| Kontributor | `contributor_profiles` | PK `user_id` FK→profiles cascade | Verifikasi + poin total |
| Kontributor | `contribution_points` | FK `user_id`; unik `(source_type,source_id)` | Diberi via fungsi `award_contribution_point` |
| Warga | `info_submissions` | FK `user_id` cascade | Info warga, kurasi AI flag |
| Perangkat | `devices` | FK `user_id`; unik `(user_id,fcm_token)` | Token push mobile/web — **belum ada pengirim push web** |
| AI | `itineraries` | FK `user_id` cascade, `days` jsonb | API simpan masih 501 stub |
| AI | `ai_conversations` | FK `user_id`, `messages` jsonb | Riwayat chat AI |
| AI | `ai_feedback` | FK `user_id`, `conversation_id→ai_conversations` set null; unik `(user_id,conversation_id)`; vote ±1 | API masih 501 stub |
| Data harian | `daily_info_snapshots` | Unik `(source,scope_key,as_of_date)`, `payload` jsonb | Snapshot cuaca/salat/gempa/dll dari cron/refresh-saat-baca |
| Data harian | `daily_prices` | Unik `(commodity,market,price_date)` | Harga pangan ADAT |
| Data harian | `market_rates` | `kind` kurs/ihsg/emas, `details` jsonb | Yahoo Finance via cron |
| Data harian | `job_listings` | — | Lowongan; sumber campuran JSON/cron |
| Katalog | `digital_products` | `slug` unik | Admin; `file_url` — entitlement unduhan belum terhubung pembayaran |
| Katalog | `services` | — | Admin; CTA WA |
| Katalog | `kedai_menu_items` | — | Admin; menu kedai |
| Lisensi | `licenses` | `lookup_hash` unik; FK `issued_by/revoked_by→profiles` set null | **Hash/salt RLS-deny**, hanya Edge Function service-role; produk generator/kasir, plan, max_devices |
| Lisensi | `license_activations` | FK `license_id→licenses`, `user_id→profiles` cascade; unik parsial device aktif (SQL) | Aktivasi per perangkat |
| Lisensi | `license_audit_log` | FK `license_id/user_id` set null | Audit validasi; IP/device di-hash |
| Lisensi | `license_attempts` | `lookup_hash`+`ip_hash` | Anti-brute-force validasi |

Enum (19): user_role, article_channel, article_status, comment_status,
listing_status, bookmark_type, report_target, report_status,
moderation_action, verification_status, contribution_source, info_status,
culture_category, job_status, market_kind, license_product, license_plan,
license_status, license_origin.

## 3. Index

- Drizzle schema mendeklarasikan 19 index/uniqueIndex bernama (mis.
  `articles_channel_status`, `listings_status_created`,
  `chat_threads_one_per_buyer`, `bookmarks_one_per_type`,
  `daily_info_one_per_day`, `whatsapp_otps_*_idx`).
- Migrasi SQL menambah index tak bernama + khusus: GIN `search_vector`
  (articles, listings), GIN trigram `articles.title_id`, index urut waktu
  per relasi (revisions/comments/messages/reports/points/itineraries/
  ai_conversations), `listings_category_created` (0004), 10 index lisensi
  (0007, termasuk unik parsial `license_activations_active_device_idx` dan
  `licenses_legacy_hash_product_idx`).
- Governance: index SQL dan Drizzle tidak identik (search_vector, index tak
  bernama) — jangan generate migrasi otomatis dari Drizzle tanpa diff manual.

## 4. RLS & policies (dari migrasi, bukan uji live)

- RLS **enabled di 33/33 tabel** web: 28 di `0001_init`, 4 lisensi di `0007`,
  `whatsapp_otps` di `0009`.
- Policy `create policy` terhitung: 58 (0001) + 6 storage (0002) + 2 lisensi
  (0007) + 9 pengganti hardening (0008) + 4 storage (0010) + 2 storage (0012);
  0011 mengubah grant listings publik (SEC-09), 0005/0006 grants
  anon/authenticated/service_role.
- Pola: publik baca konten terbit/katalog/snapshot (`using(true)` untuk
  categories/culture/daily/market/jobs/products/services/kedai select);
  pemilik baca-tulis miliknya (`auth.uid()`); admin via
  `current_user_role() in ('admin_portal','superadmin')`; lisensi &
  whatsapp_otps deny-by-default (hanya service-role/server).
- Storage: bucket `article-images` & `listing-photos`; policy publik-baca
  diganti owner-read di 0012 (verifikasi urutan migrasi vs keadaan live —
  NOT TESTED; bila 0012 terpasang, foto publik dilayani jalur lain/proxy).
- DB lama: RLS enabled di tabel-tabel SQL root (schema 6, akun 4, push 2,
  undangan 4+1+1) dengan ±64 policy — keadaan live NOT TESTED.
- **Wajib sebelum rilis apa pun yang menyentuh DB**: red-team anon key per
  tabel (PostgREST) sesuai aturan pemilik; audit ini tidak melakukannya.

## 5. Trigger & fungsi DB

- Trigger web (28 `create trigger` di migrasi): 20× `*_updated_at`
  (set_updated_at), guard: `listings_status_guard`,
  `chat_threads_listing_active`, `messages_sender_guard`,
  `profiles_role_guard`, `profiles_insert_role_guard`,
  `profiles_sensitive_columns_guard`, `contributor_profile_guard`,
  `listings_counters_guard`.
- Fungsi web: `set_updated_at`, `current_user_role`, guard-guard di atas,
  `increment_article_views`, `increment_listing_views`,
  `award_contribution_point`.
- DB lama: trigger `on_auth_user_created`, `profiles_keep_role`,
  `listings_guard`, `stories_keep_status`, guard shop_orders/reviews,
  undangan (`invitations_keep_status`, `rsvp_once`, `wish_rate`,
  `invitations_zz_expiry`, `invitations_admin_full`) + fungsi
  `is_admin`, `handle_new_user`, `invitation_*`, `admin_find_user`, dll.

## 6. Edge Functions

| Fungsi | Lokasi | Menyentuh | Env (nama saja) | Status |
|---|---|---|---|---|
| `whatsapp-otp` | `web/supabase/functions/` | `profiles`, `whatsapp_otps` | SUPABASE_URL/ANON_KEY/SERVICE_ROLE_KEY, META_WHATSAPP_TOKEN/PHONE_NUMBER_ID/OTP_TEMPLATE | Fail-closed 503 bila env Meta kosong |
| `delete-account` | `web/supabase/functions/` | `profiles` + auth user | SUPABASE_* | Dipanggil `api/me` DELETE tanpa timeout fetch |
| `admin-licenses`, `validate-license` | `supabase/functions/` (lama) | lisensi lama | (tidak diekstrak) | Mungkin masih ter-deploy di proyek lama — NOT TESTED |
| `chat` | `supabase/functions/` (lama) | AI askbar statis | — | Digantikan `/ai` web |
| `delete-account` (lama) | `supabase/functions/` | akun lama | — | Duplikat nama beda proyek |
| `push-alert` | `supabase/functions/` (lama) | `push_subscriptions`, `push_state` | SUPABASE_URL/SERVICE_ROLE_KEY, VAPID_PUBLIC_KEY/PRIVATE_KEY/SUBJECT, PUSH_CRON_SECRET | Dipicu workflow push-alert 15 mnt |

## 7. Cron & data flow

Cron Vercel (7, UTC, dijaga `CRON_SECRET` Bearer fail-closed
`lib/cron-auth.ts`, perbandingan string biasa bukan constant-time):
`daily-info-fetch` 00:15, `daily-news` 01:15, `availability-reminders` 02:00,
`daily-prices` 03:15, `sold-listing-cleanup` 19:00, `deleted-listing-purge`
20:00, `auth-cleanup` 21:00.

Workflow GitHub Actions (5, data statis lama): `update-data` (multi-slot WIB:
harga pangan, kurs/IHSG/emas, berita, loker), `keuangan` Sen–Jum
08:40/11:40/15:40 WIB, `cctv` tiap 2 jam, `cek-domain` 30 mnt,
`push-alert` 15 mnt.

Data flow ringkas:

```
Sumber luar (BMKG/MyQuran/Yahoo/ADAT/Google News RSS/Open-Meteo/Gemini)
  → cron Vercel / refresh-saat-baca (timeout+validasi bentuk)
  → daily_info_snapshots / daily_prices / market_rates / articles / job_listings
  → lib/data.ts (Drizzle; cache unstable_cache 900 dtk utk fungsi *Cached)
  → halaman web + API routes → pengguna/mobile (API_URL + sesi Supabase)

Pengguna login (Supabase Auth cookie) → profiles.role → can()/requireSession/
requireAdmin di API + RLS sebagai lapis kedua → listings/chat/bookmarks/dll.
Lisensi: client → api/license/* → Edge Function service-role → licenses* (hash).
Statis lama: GitHub Actions → data/*.json → SPA lama (tidak terlayani domain);
push-alert workflow → Edge push-alert → push_subscriptions lama.
```

Risiko governance: dua cron menulis dua salinan data yang bisa beda umur;
seed fallback bisa menyamar sebagai data production bila env salah (banner
demo bergantung `NEXT_PUBLIC_DEMO_BANNER`); rate-limit in-memory per proses;
FK & index SQL tidak tercermin penuh di Drizzle schema.

## Pembaruan v2.1 (19 Desember 2026)

- **Tidak ada perubahan skema/migrasi di v2.1.** 33 tabel DB web dan dua
  database di atas tidak berubah; RLS live production tetap NOT TESTED.
- Tabel yang kini benar-benar dipakai route (sebelumnya stub 501):
  `itineraries` dan `ai_feedback` — `POST /api/ai/feedback`,
  `/api/ai/itineraries` (+`[id]`) terimplementasi dengan auth, ownership
  per pengguna, validasi, rate limit; tanpa `DATABASE_URL` menjawab 503
  jujur (bukan daftar kosong palsu).
- **Celah skema tercatat**: `ai_feedback` tidak punya kolom alasan bebas;
  `reason` dari klien divalidasi (maks 1000 char) tetapi **tidak
  tersimpan**. Menyimpannya butuh migrasi kolom — keputusan pemilik,
  belum dikerjakan.
- **Data lokal baru bukan DB**: riwayat pencarian, bookmark artikel
  (`/artikel/tersimpan`), dan undangan builder hanya `localStorage`
  perangkat, bisa dihapus pengguna; tidak ada tabel baru, tidak ada
  sinkron akun. Bookmark listing server-side (`bookmarks`) tidak berubah.
- **Seed/banner**: mode seed ditentukan `isSeedMode()` (nama baru dari
  `useSeed`); banner demo tampil bila seed aktif/preview/dipaksa.
  Production tanpa `DATABASE_URL` menyajikan seed berlabel — verifikasi
  env Vercel production (`DATABASE_URL` pooler 6543) masih terbuka.
- Rate limit tetap in-memory (sweep + cap bucket, `Retry-After`), bukan
  tabel DB; store bersama berbayar = keputusan pemilik. Dua sistem cron
  dan risiko governance di §7 tidak berubah.

**NOT TESTED v2.1 (eksplisit):** Android asli, offline sungguhan saat
jaringan putus, RLS/DB production live, Lighthouse, E2E existing penuh,
link eksternal.

**Blocked / keputusan pemilik (belum dikerjakan, jangan diklaim selesai):**
merge PR #65 + deploy production; QRIS dinamis, PPOB transaksi, CCTV, push
notification (butuh VAPID/env), WhatsApp OTP aktif (env Meta), port AI
generator berlisensi/BYOK + biaya, kasir/POS penuh, undangan penuh
(RSVP/tautan tamu/amplop), hapus backup sensitif ter-track + XSS statis lama
(situs lama tidak terlayani di domain utama), rate-limit store bersama
berbayar, migrasi kolom `reason` feedback, verifikasi env Vercel production
(termasuk `DATABASE_URL`).
