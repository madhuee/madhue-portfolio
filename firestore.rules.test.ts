// Security rules verification cases corresponding to security_spec.md ("Dirty Dozen").
// Intended to run against the Firebase Firestore Emulator Suite with @firebase/rules-unit-testing.

export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Unauthenticated setDoc on /siteContent/homepage', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Verified non-owner visitor updating introRole', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Spoofed owner email with email_verified: false', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Shadow update adding ghost field isAdmin: true', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Identity spoofing setting updatedBy to another UID', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Forged client timestamp instead of request.time', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Resource poisoning 5000-char introDescription', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Invalid contactEmail format', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Write to disallowed docId outside homepage', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Type mismatch on introEyebrow (number instead of string)', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Missing required field contactEmail on create', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Client self-write to /admins/{uid}', expected: 'PERMISSION_DENIED' },
  { id: 13, name: 'Unauthenticated or non-admin get/list on /contactMessages', expected: 'PERMISSION_DENIED' },
  { id: 14, name: 'Contact create missing required email or remarks', expected: 'PERMISSION_DENIED' },
  { id: 15, name: 'Contact create adding shadow field isAdmin: true', expected: 'PERMISSION_DENIED' },
  { id: 16, name: 'Contact create forging status: read instead of new', expected: 'PERMISSION_DENIED' },
  { id: 17, name: 'Contact create with client-forged createdAt timestamp', expected: 'PERMISSION_DENIED' },
  { id: 18, name: 'Contact create with oversized remarks (>2000) or bad email', expected: 'PERMISSION_DENIED' },
  { id: 19, name: 'Contact update mutating immutable email/remarks/createdAt or non-admin', expected: 'PERMISSION_DENIED' },
  { id: 20, name: 'Contact delete by unauthenticated or non-admin user', expected: 'PERMISSION_DENIED' },
] as const;
