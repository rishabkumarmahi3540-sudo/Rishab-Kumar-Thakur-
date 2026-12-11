/**
 * Payload-First Security TDD specification for The AI Genius Firestore rules.
 * Verifies all 12 "Dirty Dozen" adversarial payloads are rejected by firestore.rules.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Create',
    operation: 'create',
    path: 'studentProfiles/userB',
    auth: { uid: 'userA', email_verified: true },
    payload: { uid: 'userB', displayName: 'Spoofer' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Shadow Field Injection on Create',
    operation: 'create',
    path: 'studentProfiles/userA',
    auth: { uid: 'userA', email_verified: true },
    payload: { uid: 'userA', displayName: 'Alex', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified Email Write',
    operation: 'create',
    path: 'studentProfiles/userA',
    auth: { uid: 'userA', email_verified: false },
    payload: { uid: 'userA', displayName: 'Alex' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Resource Poisoning (Oversized Document ID)',
    operation: 'create',
    path: `studentProfiles/userA/quizAttempts/${'x'.repeat(200)}`,
    auth: { uid: 'userA', email_verified: true },
    payload: { uid: 'userA', score: 100 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Value Poisoning (Oversized Display Name)',
    operation: 'update',
    path: 'studentProfiles/userA',
    auth: { uid: 'userA', email_verified: true },
    payload: { displayName: 'A'.repeat(500) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Out-of-Range XP Manipulation',
    operation: 'update',
    path: 'studentProfiles/userA',
    auth: { uid: 'userA', email_verified: true },
    payload: { xp: 999999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Timestamp Forgery on Create',
    operation: 'create',
    path: 'studentProfiles/userA',
    auth: { uid: 'userA', email_verified: true },
    payload: { uid: 'userA', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable Field Tampering (createdAt / uid)',
    operation: 'update',
    path: 'studentProfiles/userA',
    auth: { uid: 'userA', email_verified: true },
    payload: { uid: 'userB' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Array Overflow Attack (completedLessonIds > 30)',
    operation: 'update',
    path: 'studentProfiles/userA',
    auth: { uid: 'userA', email_verified: true },
    payload: {
      completedLessonIds: Array.from({ length: 45 }, (_, i) => `lesson-${i}`),
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'PII Cross-User Read on Private Account',
    operation: 'get',
    path: 'studentProfiles/userB/private/account',
    auth: { uid: 'userA', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Terminal State Mutation on Completed Quiz Attempt',
    operation: 'update',
    path: 'studentProfiles/userA/quizAttempts/att_1',
    auth: { uid: 'userA', email_verified: true },
    payload: { score: 100 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Blanket Unfiltered Leaderboard Scrape (Hidden Profiles)',
    operation: 'list',
    path: 'studentProfiles',
    auth: { uid: 'userA', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];
