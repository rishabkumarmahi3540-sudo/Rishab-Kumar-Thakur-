# The AI Genius — Firestore Security Specification

## 1. Data Invariants
1. **Identity Binding**: Every `studentProfiles/{userId}` document must have `uid == request.auth.uid == userId`, and writes require `request.auth.token.email_verified == true`.
2. **PII Isolation**: Public leaderboard profiles (`studentProfiles/{userId}`) strictly exclude emails, phone numbers, or addresses. Email PII is isolated in `studentProfiles/{userId}/private/account`, readable and writable ONLY by the owning user.
3. **Master Gate & Immutability**: Every `studentProfiles/{userId}/quizAttempts/{attemptId}` requires the parent profile `studentProfiles/{userId}` to exist, is bound to `request.auth.uid`, has terminal `status == "completed"`, and forbids all updates or deletes after creation.
4. **Temporal & Schema Integrity**: Every string enforces explicit `.size()` bounds matching `firebase-blueprint.json`; `createdAt` must equal `request.time` on creation and remain immutable on update; `updatedAt` must equal `request.time` on every write.
5. **Secure List Queries**: `allow list` on `studentProfiles` strictly evaluates `resource.data.isPublicLeaderboard == true`; `allow list` on `quizAttempts` strictly evaluates `resource.data.uid == request.auth.uid`.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Create**: User A attempts to create `/studentProfiles/userB` with `uid: "userB"`.
2. **Shadow Field Injection on Create**: Authenticated user creates own profile with an extra ghost key `isAdmin: true`.
3. **Unverified Email Write**: Authenticated user with `email_verified: false` attempts to create their profile.
4. **Resource Poisoning (Oversized ID)**: User attempts to create a quiz attempt with a 200-character document ID.
5. **Value Poisoning (Oversized Display Name)**: User updates `displayName` to a 500-character string.
6. **Out-of-Range XP Manipulation**: User attempts to set `xp: 999999` (exceeds schema cap of 100000) or `xp: -50`.
7. **Timestamp Forgery**: User submits a client-forged `createdAt` timestamp instead of `request.time`.
8. **Immutable Field Tampering**: User attempts to modify `createdAt` or `uid` during a profile update.
9. **Array Overflow Attack**: User attempts to write 45 items into `completedLessonIds` (exceeds max 30).
10. **PII Cross-User Read**: User A attempts to `get` `/studentProfiles/userB/private/account`.
11. **Terminal State Mutation**: User attempts to `update` a completed `quizAttempt` score from 50 to 100.
12. **Blanket Unfiltered Leaderboard Scrape**: User attempts to `list` `studentProfiles` including hidden profiles where `isPublicLeaderboard == false`.
