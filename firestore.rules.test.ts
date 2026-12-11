/**
 * Security Rules Specification Verification (Dirty Dozen Test Matrix - Login-Free Immutable Snapshots)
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
    name: 'Short guessable shareId (< 12 chars)',
    path: '/surprises/short1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'isValidShareId(shareId) requires size >= 12',
  },
  {
    id: 2,
    name: 'ID poisoning with invalid characters',
    path: '/surprises/bad$id..!_12345',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'isValidShareId() enforces ^[a-zA-Z0-9_\\-]+$',
  },
  {
    id: 3,
    name: 'Shadow field injection (extra ghost field)',
    path: '/surprises/bday_validId12345',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'data.keys().hasOnly([...]) rejects undeclared fields',
  },
  {
    id: 4,
    name: 'Client timestamp forgery on createdAt',
    path: '/surprises/bday_validId12346',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'incoming().createdAt == request.time',
  },
  {
    id: 5,
    name: 'Unbounded photoIds array (> 12 entries)',
    path: '/surprises/bday_validId12347',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'isValidPhotoIdList() enforces ids.size() <= 12',
  },
  {
    id: 6,
    name: 'Array element type poisoning in photoIds',
    path: '/surprises/bday_validId12348',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'isValidPhotoIdList() enforces isValidId(ids[0])',
  },
  {
    id: 7,
    name: 'Overwriting an existing surprise via update',
    path: '/surprises/bday_validId12349',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'allow update: if false (write-once immutability)',
  },
  {
    id: 8,
    name: 'Deleting an existing surprise',
    path: '/surprises/bday_validId12349',
    operation: 'delete',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'allow delete: if false',
  },
  {
    id: 9,
    name: 'Orphaned photo write without existing parent surprise',
    path: '/surprises/bday_missingParent1/photos/photo_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'isDeclaredInFreshParent() checks exists(parentPath)',
  },
  {
    id: 10,
    name: 'Undeclared photo injection into existing surprise',
    path: '/surprises/bday_validId12349/photos/rogue_photo',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'isDeclaredInFreshParent() checks photoId in get(parentPath).data.photoIds',
  },
  {
    id: 11,
    name: 'Unsafe javascript: URL injection in photo',
    path: '/surprises/bday_validId12349/photos/photo_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'isSafePhotoUrl() requires data:image/, default:, or https:// prefix',
  },
  {
    id: 12,
    name: 'Collection scraping via list on /surprises or /photos',
    path: '/surprises',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    enforcingGate: 'allow list: if false on both surprises and photos',
  },
];
