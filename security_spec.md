# Security Specification: Login-Free Immutable Shared Birthday Surprises

## 1. Data Invariants
1. **Default-Deny Catch-All**: Any path outside `/surprises/{shareId}` and `/surprises/{shareId}/photos/{photoId}` is denied for all reads and writes.
2. **Write-Once Immutability (No Tampering Without Login)**: Existing surprises and photos can never be updated or deleted (`allow update: if false; allow delete: if false;`). Publishing changes creates a brand-new unguessable `shareId` (`>= 12` chars).
3. **Zero Collection Scraping**: `allow list: if false;` on both `/surprises` and `/surprises/{shareId}/photos`. Only direct `get` with an exact unguessable `shareId` is permitted.
4. **Master Gate on Photos Subcollection**: A photo can only be created if its parent `/surprises/{shareId}` already exists, explicitly declares `photoId` inside `photoIds` (max 12), AND was created within the last 5 minutes.
5. **Strict Schema, URL Safety & Size Caps**: Every document enforces exact `hasAll` + `hasOnly` keys, server `request.time` timestamps, safe URL prefixes (`data:image/`, `default:`, `https://`), and strict length bounds.
6. **Zero PII Stored**: No email addresses, phone numbers, or user credentials are stored in Firestore.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Short / Guessable shareId**: Creating `/surprises/abc` (`< 12` chars) -> `PERMISSION_DENIED`.
2. **Invalid ID Characters**: Creating `/surprises/bad$id..!_1234` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection**: Creating a surprise with undeclared `isAdmin: true` -> `PERMISSION_DENIED`.
4. **Client Timestamp Forgery**: Creating a surprise with a backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
5. **Unbounded photoIds Array**: Creating a surprise with 13 photo IDs -> `PERMISSION_DENIED`.
6. **Array Element Type Poisoning**: Creating a surprise with `photoIds: [12345]` -> `PERMISSION_DENIED`.
7. **Tampering / Overwriting Existing Surprise**: Calling `update` on `/surprises/{shareId}` -> `PERMISSION_DENIED`.
8. **Deleting Existing Surprise**: Calling `delete` on `/surprises/{shareId}` -> `PERMISSION_DENIED`.
9. **Orphaned Photo Write**: Creating `/surprises/missing_parent_123/photos/p1` -> `PERMISSION_DENIED`.
10. **Undeclared Photo Injection**: Creating a photo whose `photoId` is not in parent's `photoIds` -> `PERMISSION_DENIED`.
11. **Unsafe Photo URL (`javascript:`)**: Creating a photo with `url: "javascript:alert(1)"` -> `PERMISSION_DENIED`.
12. **Collection Scraping List**: Listing `/surprises` or `/surprises/{shareId}/photos` -> `PERMISSION_DENIED`.
