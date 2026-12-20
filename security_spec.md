# Security Specification — Portfolio Homepage Permanent Edits

## 1. Data Invariants
1. **Singleton public content document**: Only `/siteContent/homepage` is readable via `get`. No `list` queries are permitted anywhere in `/siteContent` or `/admins`.
2. **Verified owner-only mutations**: Only a signed-in user with `request.auth.token.email_verified == true` AND either `request.auth.token.email == 'madhukar.buzz@gmail.com'` OR an existing `/admins/$(request.auth.uid)` record may create, update, or delete `/siteContent/homepage`.
3. **Strict schema & size bounds**: Every string field in `HomepageContent` is strictly type-checked and bounded to exact `minLength` / `maxLength` constants synchronized verbatim with `firebase-blueprint.json`. No shadow/extra keys are permitted.
4. **Identity & temporal integrity**: `updatedBy` must always equal `request.auth.uid`, and `updatedAt` must always equal server `request.time`.
5. **Email format validation**: `contactEmail` must match `^[^\s@]+@[^\s@]+\.[^\s@]+$` and be 5–120 characters.
6. **Admin registry immutability**: Client SDKs can never create, update, or delete documents in `/admins/{adminId}`.

## 2. The "Dirty Dozen" Adversarial Payloads
All 12 payloads below MUST fail with `PERMISSION_DENIED`:
1. Unauthenticated `setDoc` on `/siteContent/homepage`.
2. Signed-in non-owner (`visitor@example.com`, `email_verified: true`) updating `introRole`.
3. Spoofed owner email (`madhukar.buzz@gmail.com`) with `email_verified: false`.
4. Shadow update adding an unexpected ghost key `isAdmin: true` or `rawHtml: "<script>"`.
5. Identity spoofing setting `updatedBy` to another UID instead of `request.auth.uid`.
6. Forged client timestamp setting `updatedAt` to a past/future `Date` instead of `request.time`.
7. Resource poisoning sending a 5,000-character `introDescription` (exceeds `maxLength: 500`).
8. Invalid `contactEmail` format (`"not-an-email"`).
9. Wrong document ID (`docId: "homepage/../../evil"` or `docId: "other"`).
10. Wrong field type (`introEyebrow: 12345` or `workCta: ["See All"]`).
11. Missing required field (omitting `contactEmail` on `create`).
12. Privilege escalation attempting to write `/admins/{request.auth.uid}` from the client SDK.
