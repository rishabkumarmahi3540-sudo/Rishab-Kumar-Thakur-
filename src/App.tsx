import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { MessageSquare, Menu, X } from 'lucide-react';
import {
  LESSONS,
  TRACKS,
  computeEarnedBadges,
  checkCertificateEligibility,
  type Lesson,
  type TrackId,
} from './data/curriculum';
import {
  auth,
  signInWithGoogle,
  signOutUser,
  createOrSyncStudentProfile,
  updateStudentProgressInCloud,
  updateStudentSettingsInCloud,
  recordQuizAttemptInCloud,
  loadQuizAttempts,
  sanitizeDisplayName,
  type GradeLevel,
  type QuizAttemptDoc,
} from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DashboardView } from './components/DashboardView';
import { TutorialWorkspace } from './components/TutorialWorkspace';
import { WeekendTestView } from './components/WeekendTestView';
import { LeaderboardView } from './components/LeaderboardView';
import { CertificatesBadgesView } from './components/CertificatesBadgesView';
import { AiTeacherDrawer } from './components/AiTeacherDrawer';

type NavTab = 'dashboard' | 'tutorials' | 'weekend-test' | 'leaderboard' | 'certificates';

interface LocalProgressState {
  displayName: string;
  gradeLevel: GradeLevel;
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  completedLessonIds: string[];
  earnedBadgeIds: string[];
  bestWeekendScore: number;
  weekendTestsTaken: number;
  certificateIssued: boolean;
  certificateId: string;
  isPublicLeaderboard: boolean;
  recentAttempts: QuizAttemptDoc[];
}

const STORAGE_KEY = 'the_ai_genius_progress_v1';

function getTodayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function generateCertId(): string {
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `AIG-2026-${rand}`;
}

function loadLocalProgress(): LocalProgressState {
  const today = getTodayStr();
  const defaults: LocalProgressState = {
    displayName: 'Student Explorer',
    gradeLevel: '10th Grade',
    xp: 0,
    streakDays: 1,
    lastActiveDate: today,
    completedLessonIds: [],
    earnedBadgeIds: [],
    bestWeekendScore: 0,
    weekendTestsTaken: 0,
    certificateIssued: false,
    certificateId: '',
    isPublicLeaderboard: true,
    recentAttempts: [],
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<LocalProgressState>;
    return {
      ...defaults,
      ...parsed,
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : [],
      earnedBadgeIds: Array.isArray(parsed.earnedBadgeIds)
        ? parsed.earnedBadgeIds
        : [],
      recentAttempts: Array.isArray(parsed.recentAttempts)
        ? parsed.recentAttempts
        : [],
    };
  } catch {
    return defaults;
  }
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'tutorials', label: 'Tutorials' },
  { id: 'weekend-test', label: 'Weekend Test' },
  { id: 'leaderboard', label: 'Leaderboard' },
  { id: 'certificates', label: 'Certificates' },
];

function AppShell() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(LESSONS[0].id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [teacherOpen, setTeacherOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [progress, setProgress] = useState<LocalProgressState>(() =>
    loadLocalProgress()
  );

  // Persist locally on every update
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  // Listen for Firebase Auth state & sync profile
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (firebaseUser) {
        try {
          const currentLocal = loadLocalProgress();
          const synced = await createOrSyncStudentProfile(firebaseUser, {
            displayName:
              currentLocal.displayName === 'Student Explorer' &&
              firebaseUser.displayName
                ? firebaseUser.displayName
                : currentLocal.displayName,
            gradeLevel: currentLocal.gradeLevel,
            xp: currentLocal.xp,
            streakDays: currentLocal.streakDays,
            completedLessonIds: currentLocal.completedLessonIds,
            earnedBadgeIds: currentLocal.earnedBadgeIds,
            bestWeekendScore: currentLocal.bestWeekendScore,
            weekendTestsTaken: currentLocal.weekendTestsTaken,
            certificateIssued: currentLocal.certificateIssued,
            certificateId: currentLocal.certificateId,
            isPublicLeaderboard: currentLocal.isPublicLeaderboard,
          });
          const attempts = await loadQuizAttempts(firebaseUser.uid);

          setProgress((prev) => ({
            ...prev,
            displayName: synced.displayName,
            gradeLevel: synced.gradeLevel,
            xp: synced.xp,
            streakDays: synced.streakDays,
            completedLessonIds: synced.completedLessonIds,
            earnedBadgeIds: synced.earnedBadgeIds,
            bestWeekendScore: synced.bestWeekendScore,
            weekendTestsTaken: synced.weekendTestsTaken,
            certificateIssued: synced.certificateIssued,
            certificateId: synced.certificateId,
            isPublicLeaderboard: synced.isPublicLeaderboard,
            recentAttempts: attempts.length > 0 ? attempts : prev.recentAttempts,
          }));
        } catch (err) {
          console.error('Failed to sync Firebase profile:', err);
          setAuthNotice(
            'Signed in, but cloud sync hit a temporary issue. Your progress is still saved in this browser.'
          );
        }
      }
    });
    return unsubscribe;
  }, []);

  const handleSignIn = useCallback(async () => {
    setAuthNotice(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthNotice('Could not complete Google Sign-In. Please try again.');
      }
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOutUser();
  }, []);

  const askTeacherWithPrompt = useCallback((prompt?: string) => {
    if (prompt) setPendingPrompt(prompt);
    setTeacherOpen(true);
  }, []);

  const syncProgressUpdate = useCallback(
    (next: LocalProgressState, attempt?: Omit<QuizAttemptDoc, 'uid' | 'status' | 'createdAt' | 'id'>) => {
      setProgress(next);
      const uid = auth.currentUser?.uid;
      if (uid) {
        void updateStudentProgressInCloud(uid, {
          xp: next.xp,
          streakDays: next.streakDays,
          completedLessonIds: next.completedLessonIds,
          earnedBadgeIds: next.earnedBadgeIds,
          bestWeekendScore: next.bestWeekendScore,
          weekendTestsTaken: next.weekendTestsTaken,
          certificateIssued: next.certificateIssued,
          certificateId: next.certificateId,
        }).catch((e) => console.error('Cloud progress update failed:', e));

        if (attempt) {
          void recordQuizAttemptInCloud(uid, attempt).catch((e) =>
            console.error('Cloud quiz attempt write failed:', e)
          );
        }
      }
    },
    []
  );

  const handleCompleteLessonQuiz = useCallback(
    (params: {
      lesson: Lesson;
      score: number;
      correctAnswers: number;
      totalQuestions: number;
      passed: boolean;
    }) => {
      const { lesson, score, correctAnswers, totalQuestions, passed } = params;
      const alreadyDone = progress.completedLessonIds.includes(lesson.id);
      const xpAwarded = passed ? (alreadyDone ? 15 : lesson.xpReward) : 10;

      const updatedLessons = passed
        ? Array.from(new Set([...progress.completedLessonIds, lesson.id]))
        : progress.completedLessonIds;

      const certCheck = checkCertificateEligibility(
        updatedLessons,
        progress.bestWeekendScore
      );
      const certIssued = progress.certificateIssued || certCheck.eligible;
      const certId =
        certIssued && !progress.certificateId
          ? generateCertId()
          : progress.certificateId;

      const updatedBadges = computeEarnedBadges({
        completedLessonIds: updatedLessons,
        bestWeekendScore: progress.bestWeekendScore,
        hadPerfectQuiz: score === 100,
        certificateIssued: certIssued,
        existingBadges: progress.earnedBadgeIds,
      });

      const attemptRecord: QuizAttemptDoc = {
        id: `local_${Date.now()}`,
        uid: user?.uid || 'guest',
        quizType: 'lesson',
        moduleId: lesson.id,
        moduleTitle: lesson.title,
        score,
        totalQuestions,
        correctAnswers,
        xpAwarded,
        passed,
        status: 'completed',
      };

      const next: LocalProgressState = {
        ...progress,
        xp: progress.xp + xpAwarded,
        completedLessonIds: updatedLessons,
        earnedBadgeIds: updatedBadges,
        certificateIssued: certIssued,
        certificateId: certId,
        recentAttempts: [attemptRecord, ...progress.recentAttempts].slice(0, 15),
      };

      syncProgressUpdate(next, {
        quizType: 'lesson',
        moduleId: lesson.id,
        moduleTitle: lesson.title,
        score,
        totalQuestions,
        correctAnswers,
        xpAwarded,
        passed,
      });
    },
    [progress, syncProgressUpdate, user?.uid]
  );

  const handleCompleteWeekendTest = useCallback(
    (params: {
      score: number;
      correctAnswers: number;
      totalQuestions: number;
      passed: boolean;
    }) => {
      const { score, correctAnswers, totalQuestions, passed } = params;
      const xpAwarded = passed ? 200 : 40;
      const bestWeekendScore = Math.max(progress.bestWeekendScore, score);
      const weekendTestsTaken = progress.weekendTestsTaken + 1;

      const certCheck = checkCertificateEligibility(
        progress.completedLessonIds,
        bestWeekendScore
      );
      const certIssued = progress.certificateIssued || certCheck.eligible;
      const certId =
        certIssued && !progress.certificateId
          ? generateCertId()
          : progress.certificateId;

      const updatedBadges = computeEarnedBadges({
        completedLessonIds: progress.completedLessonIds,
        bestWeekendScore,
        hadPerfectQuiz: score === 100,
        certificateIssued: certIssued,
        existingBadges: progress.earnedBadgeIds,
      });

      const attemptRecord: QuizAttemptDoc = {
        id: `local_wt_${Date.now()}`,
        uid: user?.uid || 'guest',
        quizType: 'weekend',
        moduleId: 'weekend-challenge',
        moduleTitle: 'Weekend Challenge Test',
        score,
        totalQuestions,
        correctAnswers,
        xpAwarded,
        passed,
        status: 'completed',
      };

      const next: LocalProgressState = {
        ...progress,
        xp: progress.xp + xpAwarded,
        bestWeekendScore,
        weekendTestsTaken,
        earnedBadgeIds: updatedBadges,
        certificateIssued: certIssued,
        certificateId: certId,
        recentAttempts: [attemptRecord, ...progress.recentAttempts].slice(0, 15),
      };

      syncProgressUpdate(next, {
        quizType: 'weekend',
        moduleId: 'weekend-challenge',
        moduleTitle: 'Weekend Challenge Test',
        score,
        totalQuestions,
        correctAnswers,
        xpAwarded,
        passed,
      });
    },
    [progress, syncProgressUpdate, user?.uid]
  );

  const handleSaveSettings = useCallback(
    async (settings: {
      displayName: string;
      gradeLevel: GradeLevel;
      isPublicLeaderboard: boolean;
    }) => {
      const safeName = sanitizeDisplayName(settings.displayName);
      setProgress((prev) => ({
        ...prev,
        displayName: safeName,
        gradeLevel: settings.gradeLevel,
        isPublicLeaderboard: settings.isPublicLeaderboard,
      }));
      if (auth.currentUser?.uid) {
        await updateStudentSettingsInCloud(auth.currentUser.uid, {
          displayName: safeName,
          gradeLevel: settings.gradeLevel,
          isPublicLeaderboard: settings.isPublicLeaderboard,
        });
      }
    },
    []
  );

  const currentLesson =
    LESSONS.find((l) => l.id === selectedLessonId) || LESSONS[0];
  const currentTrack = TRACKS.find((t) => t.id === currentLesson.trackId);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="text-xl font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0 hover:text-sky-700 transition-colors"
          >
            The AI Genius
          </button>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-sky-600 text-slate-900 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTeacherOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              AI Teacher
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`text-left px-3 py-2.5 text-sm font-medium rounded-lg ${
                  activeTab === item.id
                    ? 'bg-sky-50 text-sky-900 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Optional Non-Blocking Auth Notice */}
      {authNotice && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="px-4 py-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-between gap-4 text-xs text-amber-900">
            <span>{authNotice}</span>
            <button
              type="button"
              onClick={() => setAuthNotice(null)}
              className="font-semibold underline whitespace-nowrap"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        {activeTab === 'dashboard' && (
          <DashboardView
            user={user}
            studentName={progress.displayName}
            xp={progress.xp}
            streakDays={progress.streakDays}
            completedLessonIds={progress.completedLessonIds}
            earnedBadgeIds={progress.earnedBadgeIds}
            bestWeekendScore={progress.bestWeekendScore}
            recentAttempts={progress.recentAttempts}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onOpenLesson={(lessonId) => {
              setSelectedLessonId(lessonId);
              setActiveTab('tutorials');
            }}
            onOpenTrack={(trackId: TrackId) => {
              const first = LESSONS.find((l) => l.trackId === trackId);
              if (first) setSelectedLessonId(first.id);
              setActiveTab('tutorials');
            }}
            onGoToWeekendTest={() => setActiveTab('weekend-test')}
            onGoToCertificates={() => setActiveTab('certificates')}
            onAskTeacher={(q) => askTeacherWithPrompt(q)}
          />
        )}

        {activeTab === 'tutorials' && (
          <TutorialWorkspace
            selectedLessonId={selectedLessonId}
            onSelectLesson={(id) => setSelectedLessonId(id)}
            completedLessonIds={progress.completedLessonIds}
            onCompleteLessonQuiz={handleCompleteLessonQuiz}
            onAskTeacher={(q) => askTeacherWithPrompt(q)}
          />
        )}

        {activeTab === 'weekend-test' && (
          <WeekendTestView
            bestWeekendScore={progress.bestWeekendScore}
            weekendTestsTaken={progress.weekendTestsTaken}
            onCompleteWeekendTest={handleCompleteWeekendTest}
            onGoToCertificates={() => setActiveTab('certificates')}
            onAskTeacher={(q) => askTeacherWithPrompt(q)}
          />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardView
            user={user}
            authReady={authReady}
            displayName={progress.displayName}
            gradeLevel={progress.gradeLevel}
            xp={progress.xp}
            streakDays={progress.streakDays}
            completedCount={progress.completedLessonIds.length}
            badgeCount={progress.earnedBadgeIds.length}
            bestWeekendScore={progress.bestWeekendScore}
            isPublicLeaderboard={progress.isPublicLeaderboard}
            onSignIn={handleSignIn}
            onSaveSettings={handleSaveSettings}
          />
        )}

        {activeTab === 'certificates' && (
          <CertificatesBadgesView
            studentName={progress.displayName}
            completedLessonIds={progress.completedLessonIds}
            earnedBadgeIds={progress.earnedBadgeIds}
            bestWeekendScore={progress.bestWeekendScore}
            certificateId={progress.certificateId}
            onUpdateStudentName={(name) =>
              void handleSaveSettings({
                displayName: name,
                gradeLevel: progress.gradeLevel,
                isPublicLeaderboard: progress.isPublicLeaderboard,
              })
            }
            onGoToWeekendTest={() => setActiveTab('weekend-test')}
            onGoToTutorials={() => setActiveTab('tutorials')}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>The AI Genius · High School Computer Science &amp; Electronics Academy</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveTab('tutorials')}
              className="hover:text-slate-900"
            >
              Tutorials
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('weekend-test')}
              className="hover:text-slate-900"
            >
              Weekend Test
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('certificates')}
              className="hover:text-slate-900"
            >
              Certificates
            </button>
          </div>
        </div>
      </footer>

      {/* Real-Time AI Teacher Assistant Drawer */}
      <AiTeacherDrawer
        isOpen={teacherOpen}
        onClose={() => setTeacherOpen(false)}
        currentView={activeTab}
        currentTrackTitle={currentTrack?.title}
        currentLessonTitle={
          activeTab === 'tutorials' ? currentLesson.title : undefined
        }
        pendingPrompt={pendingPrompt}
        onClearPendingPrompt={() => setPendingPrompt(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
