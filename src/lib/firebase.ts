import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  limit,
  getDocs,
  onSnapshot,
  serverTimestamp,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export type GradeLevel =
  | '9th Grade'
  | '10th Grade'
  | '11th Grade'
  | '12th Grade'
  | 'Beginner';

export const ALLOWED_GRADES: GradeLevel[] = [
  '9th Grade',
  '10th Grade',
  '11th Grade',
  '12th Grade',
  'Beginner',
];

export interface StudentProfileDoc {
  uid: string;
  displayName: string;
  gradeLevel: GradeLevel;
  xp: number;
  streakDays: number;
  completedLessonIds: string[];
  earnedBadgeIds: string[];
  bestWeekendScore: number;
  weekendTestsTaken: number;
  certificateIssued: boolean;
  certificateId: string;
  isPublicLeaderboard: boolean;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface QuizAttemptDoc {
  id?: string;
  uid: string;
  quizType: 'lesson' | 'weekend';
  moduleId: string;
  moduleTitle: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  xpAwarded: number;
  passed: boolean;
  status: 'completed';
  createdAt?: Timestamp | unknown;
}

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export function sanitizeDisplayName(name: string): string {
  const cleaned = name.trim().replace(/\s+/g, ' ').slice(0, 50);
  return cleaned.length > 0 ? cleaned : 'Student';
}

export function sanitizeIdList(ids: string[], maxCount: number): string[] {
  const unique = Array.from(new Set(ids)).filter(
    (id) => typeof id === 'string' && id.length > 0 && id.length <= 64 && VALID_ID_REGEX.test(id)
  );
  return unique.slice(0, maxCount);
}

export function sanitizeCertificateId(id: string): string {
  const cleaned = id.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned;
}

export async function signInWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function loadStudentProfile(uid: string): Promise<StudentProfileDoc | null> {
  const path = `studentProfiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'studentProfiles', uid));
    if (!snap.exists()) return null;
    return snap.data() as StudentProfileDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createOrSyncStudentProfile(
  user: User,
  localState: Omit<StudentProfileDoc, 'uid' | 'createdAt' | 'updatedAt'>
): Promise<StudentProfileDoc> {
  const uid = user.uid;
  const profilePath = `studentProfiles/${uid}`;
  const privatePath = `studentProfiles/${uid}/private/account`;

  try {
    const profileRef = doc(db, 'studentProfiles', uid);
    const existingSnap = await getDoc(profileRef);

    const safeDisplayName = sanitizeDisplayName(
      localState.displayName || user.displayName || 'Student'
    );
    const safeGrade: GradeLevel = ALLOWED_GRADES.includes(localState.gradeLevel)
      ? localState.gradeLevel
      : 'Beginner';

    if (!existingSnap.exists()) {
      const payload = {
        uid,
        displayName: safeDisplayName,
        gradeLevel: safeGrade,
        xp: Math.max(0, Math.min(100000, Math.round(localState.xp))),
        streakDays: Math.max(1, Math.min(3650, Math.round(localState.streakDays || 1))),
        completedLessonIds: sanitizeIdList(localState.completedLessonIds, 30),
        earnedBadgeIds: sanitizeIdList(localState.earnedBadgeIds, 20),
        bestWeekendScore: Math.max(0, Math.min(100, Math.round(localState.bestWeekendScore))),
        weekendTestsTaken: Math.max(0, Math.min(500, Math.round(localState.weekendTestsTaken))),
        certificateIssued: Boolean(localState.certificateIssued),
        certificateId: sanitizeCertificateId(localState.certificateId),
        isPublicLeaderboard: Boolean(localState.isPublicLeaderboard),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(profileRef, payload);

      // Save isolated private PII document
      if (user.email) {
        const privateRef = doc(db, 'studentProfiles', uid, 'private', 'account');
        await setDoc(privateRef, {
          uid,
          email: user.email.slice(0, 120),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      return payload;
    }

    const remote = existingSnap.data() as StudentProfileDoc;
    // Merge local guest progress with remote cloud progress cleanly (taking the higher achievement)
    const mergedLessons = sanitizeIdList(
      [...(remote.completedLessonIds || []), ...(localState.completedLessonIds || [])],
      30
    );
    const mergedBadges = sanitizeIdList(
      [...(remote.earnedBadgeIds || []), ...(localState.earnedBadgeIds || [])],
      20
    );
    const mergedXp = Math.max(
      0,
      Math.min(100000, Math.max(remote.xp || 0, Math.round(localState.xp || 0)))
    );
    const mergedBestScore = Math.max(
      0,
      Math.min(100, Math.max(remote.bestWeekendScore || 0, localState.bestWeekendScore || 0))
    );
    const mergedTestsTaken = Math.max(
      0,
      Math.min(500, Math.max(remote.weekendTestsTaken || 0, localState.weekendTestsTaken || 0))
    );
    const mergedCertIssued = Boolean(remote.certificateIssued || localState.certificateIssued);
    const mergedCertId = sanitizeCertificateId(
      remote.certificateId || localState.certificateId || ''
    );

    const needsUpdate =
      mergedLessons.length !== (remote.completedLessonIds || []).length ||
      mergedBadges.length !== (remote.earnedBadgeIds || []).length ||
      mergedXp !== (remote.xp || 0) ||
      mergedBestScore !== (remote.bestWeekendScore || 0) ||
      mergedTestsTaken !== (remote.weekendTestsTaken || 0) ||
      mergedCertIssued !== Boolean(remote.certificateIssued);

    if (needsUpdate) {
      await updateDoc(profileRef, {
        xp: mergedXp,
        completedLessonIds: mergedLessons,
        earnedBadgeIds: mergedBadges,
        bestWeekendScore: mergedBestScore,
        weekendTestsTaken: mergedTestsTaken,
        certificateIssued: mergedCertIssued,
        certificateId: mergedCertId,
        updatedAt: serverTimestamp(),
      });
    }

    return {
      ...remote,
      xp: mergedXp,
      completedLessonIds: mergedLessons,
      earnedBadgeIds: mergedBadges,
      bestWeekendScore: mergedBestScore,
      weekendTestsTaken: mergedTestsTaken,
      certificateIssued: mergedCertIssued,
      certificateId: mergedCertId,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath || privatePath);
  }
}

export async function updateStudentProgressInCloud(
  uid: string,
  updates: {
    xp: number;
    streakDays: number;
    completedLessonIds: string[];
    earnedBadgeIds: string[];
    bestWeekendScore: number;
    weekendTestsTaken: number;
    certificateIssued: boolean;
    certificateId: string;
  }
): Promise<void> {
  const path = `studentProfiles/${uid}`;
  try {
    await updateDoc(doc(db, 'studentProfiles', uid), {
      xp: Math.max(0, Math.min(100000, Math.round(updates.xp))),
      streakDays: Math.max(1, Math.min(3650, Math.round(updates.streakDays))),
      completedLessonIds: sanitizeIdList(updates.completedLessonIds, 30),
      earnedBadgeIds: sanitizeIdList(updates.earnedBadgeIds, 20),
      bestWeekendScore: Math.max(0, Math.min(100, Math.round(updates.bestWeekendScore))),
      weekendTestsTaken: Math.max(0, Math.min(500, Math.round(updates.weekendTestsTaken))),
      certificateIssued: Boolean(updates.certificateIssued),
      certificateId: sanitizeCertificateId(updates.certificateId),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateStudentSettingsInCloud(
  uid: string,
  settings: {
    displayName: string;
    gradeLevel: GradeLevel;
    isPublicLeaderboard: boolean;
  }
): Promise<void> {
  const path = `studentProfiles/${uid}`;
  try {
    await updateDoc(doc(db, 'studentProfiles', uid), {
      displayName: sanitizeDisplayName(settings.displayName),
      gradeLevel: ALLOWED_GRADES.includes(settings.gradeLevel) ? settings.gradeLevel : 'Beginner',
      isPublicLeaderboard: Boolean(settings.isPublicLeaderboard),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordQuizAttemptInCloud(
  uid: string,
  attempt: Omit<QuizAttemptDoc, 'uid' | 'status' | 'createdAt' | 'id'>
): Promise<void> {
  const attemptId = `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `studentProfiles/${uid}/quizAttempts/${attemptId}`;
  try {
    const safeModuleId = attempt.moduleId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'module';
    const safeTitle = attempt.moduleTitle.trim().slice(0, 120) || 'Quiz';
    await setDoc(doc(db, 'studentProfiles', uid, 'quizAttempts', attemptId), {
      uid,
      quizType: attempt.quizType === 'weekend' ? 'weekend' : 'lesson',
      moduleId: safeModuleId,
      moduleTitle: safeTitle,
      score: Math.max(0, Math.min(100, Math.round(attempt.score))),
      totalQuestions: Math.max(1, Math.min(50, Math.round(attempt.totalQuestions))),
      correctAnswers: Math.max(0, Math.min(50, Math.round(attempt.correctAnswers))),
      xpAwarded: Math.max(0, Math.min(500, Math.round(attempt.xpAwarded))),
      passed: Boolean(attempt.passed),
      status: 'completed',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadQuizAttempts(uid: string): Promise<QuizAttemptDoc[]> {
  const path = `studentProfiles/${uid}/quizAttempts`;
  try {
    const q = query(
      collection(db, 'studentProfiles', uid, 'quizAttempts'),
      where('uid', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as QuizAttemptDoc),
    }));
    items.sort((a, b) => {
      const aSec = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
      const bSec = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
      return bSec - aSec;
    });
    return items.slice(0, 20);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeLeaderboard(
  onData: (profiles: StudentProfileDoc[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'studentProfiles';
  const q = query(
    collection(db, 'studentProfiles'),
    where('isPublicLeaderboard', '==', true),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as StudentProfileDoc);
      items.sort((a, b) => (b.xp || 0) - (a.xp || 0));
      onData(items.slice(0, 30));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}
