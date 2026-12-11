# Security Specification: Shared Birthday Surprise Firestore Rules

## 1. Data Invariants
1. **Default-Deny Catch-All**: Any path outside `/surprises/{shareId}` and `/surprises/{shareId}/photos/{photoId}` is denied for all reads and writes.
2. **Verified Owner Writes Only**: Creating, updating, or deleting a surprise or photo requires a signed-in user with `request.auth.token.email_verified == true` and `ownerId == request.auth.uid`.
3. **Immutable Ownership & Timestamps**: `ownerId`, `shareId`, `photoId`, and `createdAt` can never be mutated after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Master Gate on Photos Subcollection**: A photo document under `/surprises/{shareId}/photos/{photoId}` cannot be created, updated, or deleted unless the parent `/surprises/{shareId}` exists and belongs to `request.auth.uid`.
5. **No Collection Scraping**: Listing `/surprises` is restricted strictly to `resource.data.ownerId == request.auth.uid`. Listing `/surprises/{shareId}/photos` is completely denied (`allow list: if false;`); recipients load photos via direct `get` using bounded `photoIds` (max 12) from the parent surprise document.
6. **Strict Schema & Size Caps**: Every string, number, array, and document ID is validated with exact key allowlists (`hasAll` + `hasOnly`), type checks, regex ID guards, and size limits matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Create**: Creating `/surprises/test1234` with `auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Create**: Creating `/surprises/test1234` with `email_verified == false` -> `PERMISSION_DENIED`.
3. **Identity Spoofing**: Creating `/surprises/test1234` where `ownerId != request.auth.uid` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Creating `/surprises/test1234` with an extra ghost field `isAdmin: true` -> `PERMISSION_DENIED`.
5. **ID Poisoning**: Creating `/surprises/bad$id..!` or a 200-char ID -> `PERMISSION_DENIED`.
6. **Client Timestamp Forgery**: Creating `/surprises/test1234` with a backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
7. **Unbounded Array Abuse**: Creating `/surprises/test1234` with 13 items in `photoIds` -> `PERMISSION_DENIED`.
8. **Array Element Type Poisoning**: Creating `/surprises/test1234` with `photoIds: [12345]` -> `PERMISSION_DENIED`.
9. **Unauthorized Update / Ownership Hijack**: Non-owner updating `/surprises/test1234` or owner trying to mutate `ownerId` / `createdAt` -> `PERMISSION_DENIED`.
10. **Value Poisoning on Update**: Owner updating `recipientName` to a 500-char string or non-string -> `PERMISSION_DENIED`.
11. **Orphaned Photo Write**: Creating `/surprises/nonexistent/photos/p1` when parent surprise does not exist -> `PERMISSION_DENIED`.
12. **Collection Scraping List**: Listing `/surprises` without `ownerId == request.auth.uid` or listing `/surprises/{shareId}/photos` -> `PERMISSION_DENIED`.
