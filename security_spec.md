# Security Specification — Yayasan Pendidikan Cahaya Qolbu SPMB

## 1. Data Invariants
1. Every SPMB submission must write both `/registrations/{registrationNumber}` (full PII record) and `/registrationStatus/{registrationNumber}` (non-PII status lookup) atomically in a single batch (`existsAfter` cross-check).
2. Unauthenticated parents can submit a new registration only with initial status `'Menunggu Verifikasi Berkas'` and `syncedToSheet == false`, and can never read, list, update, or delete `/registrations`.
3. Public status check uses `get()` on `/registrationStatus/{registrationNumber}` only (`allow list: if false` for non-admins), preventing collection scraping.
4. Only verified admins (`Maulanateguh2324@gmail.com` with `email_verified == true` or `/admins/{uid}`) may read/list `/registrations`, update status/schedules, read `/inquiries`, or manage `/schoolSettings`.
5. All `createdAt` and `updatedAt` timestamps must match `request.time` on creation/update, and `createdAt` is immutable thereafter.
6. In `/newsArticles/{articleId}`, public visitors can `get` or `list` ONLY articles where `published == true` (`allow list: if existing().published == true || isAdmin()`), while creating, editing, publishing/unpublishing, or deleting articles is strictly restricted to verified admins (`isAdmin()`).

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `list` on `/registrations` (PII scraping).
2. Unauthenticated `get` on `/registrations/SPMB-2027-0104` (PII exposure).
3. Unauthenticated `list` on `/registrationStatus` (status enumeration).
4. Unauthenticated `create` on `/registrations` with `status: "Diterima — Daftar Ulang"` (status shortcutting).
5. Unauthenticated `create` on `/registrations` with `syncedToSheet: true` or extra ghost field `isVerified: true` (shadow field injection).
6. Unauthenticated `create` on `/registrations/SPMB-2027-9999` without matching atomic `/registrationStatus/SPMB-2027-9999` (sync bypass).
7. Unauthenticated `create` on `/registrations/invalid_id` (ID poisoning).
8. Unauthenticated `create` on `/registrations` with oversized `notes` > 500 chars (Denial of Wallet).
9. Unauthenticated `update` on `/registrationStatus/SPMB-2027-0104` to change status to accepted.
10. Authenticated non-admin `read` or `write` on `/schoolSettings/spmbSheet`.
11. Authenticated non-admin `create` on `/admins/{uid}` (self-assigned admin privilege escalation).
12. Spoofed admin email with `email_verified: false` attempting `list` on `/registrations`.
13. Unauthenticated or non-admin `create`/`update`/`delete` on `/newsArticles/{articleId}`, or unauthenticated `list` without `where('published', '==', true)` attempting to read unpublished drafts.
