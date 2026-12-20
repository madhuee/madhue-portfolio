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

## 3. Contact Messages (`/contactMessages/{messageId}`) Invariants & Adversarial Payloads
### Invariants
1. **Strict PII isolation**: Because contact messages contain visitor `name`, `email`, and `remarks`, `get`, `list`, `update`, and `delete` are strictly restricted to verified owner/admins (`isAdmin()`). Unauthenticated and non-admin signed-in users may NEVER read any contact message.
2. **Public validated drop-box creation**: Anonymous visitors may `create` a message only with an exact 6-key schema (`firstName`, `lastName`, `email`, `remarks`, `status`, `createdAt`), bounded trimmed strings matching `firebase-blueprint.json`, valid email format, initial `status == 'new'`, and server timestamp `createdAt == request.time`.
3. **Immutable message contents on update**: Only verified owner/admins may update a message, strictly limited to toggling `status` between `'new'` and `'read'`. `firstName`, `lastName`, `email`, `remarks`, and `createdAt` remain immutable.
4. **Path ID hardening**: Every `get`, `create`, `update`, and `delete` validates `isValidId(messageId)`.

### Adversarial Payloads (ALL must fail with `PERMISSION_DENIED`)
13. Unauthenticated or non-admin `get` / `list` on `/contactMessages`.
14. Contact message `create` with missing `email` or `remarks`.
15. Contact message `create` with shadow field (`isAdmin: true` or `rawHtml: "<script>"`).
16. Contact message `create` forging initial `status: "read"` instead of `"new"`.
17. Contact message `create` with forged client `createdAt` instead of `request.time`.
18. Contact message `create` with oversized `remarks` (> 2000 chars) or invalid email format.
19. Contact message `update` by non-admin or modifying immutable `email` / `remarks` / `createdAt`.
20. Contact message `delete` by unauthenticated or non-admin user.
