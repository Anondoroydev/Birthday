/**
 * Security Rules Specification Verification (Dirty Dozen Test Matrix)
 * Validates that every adversarial payload defined in security_spec.md is rejected by firestore.rules.
 */

export interface RulesAuditCase {
  id: number;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  enforcingGate: string;
}

export const DIRTY_DOZEN_CASES: RulesAuditCase[] = [
  {
    id: 1,
    name: 'Unauthenticated create on /surprises/{shareId}',
    path: '/surprises/share_test_01',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'isVerifiedUser() requires request.auth != null',
  },
  {
    id: 2,
    name: 'Unverified email create on /surprises/{shareId}',
    path: '/surprises/share_test_02',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'isVerifiedUser() requires request.auth.token.email_verified == true',
  },
  {
    id: 3,
    name: 'Identity spoofing with mismatched ownerId',
    path: '/surprises/share_test_03',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'isValidBirthdaySurprise() enforces data.ownerId == request.auth.uid',
  },
  {
    id: 4,
    name: 'Shadow field injection (extra ghost field)',
    path: '/surprises/share_test_04',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'data.keys().hasOnly([...]) rejects undeclared fields',
  },
  {
    id: 5,
    name: 'ID poisoning with invalid characters or length > 64',
    path: '/surprises/bad$id..!',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'isValidId(shareId) enforces ^[a-zA-Z0-9_\\-]+$ and size <= 64',
  },
  {
    id: 6,
    name: 'Client timestamp forgery on createdAt/updatedAt',
    path: '/surprises/share_test_06',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'incoming().createdAt == request.time && incoming().updatedAt == request.time',
  },
  {
    id: 7,
    name: 'Unbounded photoIds array (> 12 entries)',
    path: '/surprises/share_test_07',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'isValidPhotoIdList() enforces ids.size() <= 12',
  },
  {
    id: 8,
    name: 'Array element type poisoning in photoIds',
    path: '/surprises/share_test_08',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'isValidPhotoIdList() enforces isValidId(ids[0])',
  },
  {
    id: 9,
    name: 'Ownership hijack or immutable createdAt mutation on update',
    path: '/surprises/share_test_09',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'incoming().ownerId == existing().ownerId && incoming().createdAt == existing().createdAt && affectedKeys().hasOnly(...)',
  },
  {
    id: 10,
    name: 'Value poisoning with oversized recipientName on update',
    path: '/surprises/share_test_10',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'isValidBirthdaySurprise() wraps update and enforces recipientName.size() <= 80',
  },
  {
    id: 11,
    name: 'Orphaned photo write without existing owned parent surprise',
    path: '/surprises/missing_parent/photos/photo_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'isParentSurpriseOwner(shareId) checks exists() and parent.ownerId == request.auth.uid',
  },
  {
    id: 12,
    name: 'Collection scraping via list on /surprises or /photos',
    path: '/surprises/share_test_12/photos',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'allow list: if false on photos; allow list: if isVerifiedUser() && existing().ownerId == request.auth.uid on surprises',
  },
];
