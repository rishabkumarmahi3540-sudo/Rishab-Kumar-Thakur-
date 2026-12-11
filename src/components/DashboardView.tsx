import React, { useState } from 'react';
import {
  ArrowRight,
  LogIn,
  LogOut,
  CheckCircle2,
  Calendar,
  Award,
  Zap,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  HERO_WORKSHOP_IMAGE,
  TRACKS,
  LESSONS,
  BADGES,
  checkCertificateEligibility,
  type TrackId,
} from '../data/curriculum';
import type { QuizAttemptDoc } from '../lib/firebase';

interface DashboardViewProps {
  user: User | null;
  studentName: string;
  xp: number;
  streakDays: number;
  completedLessonIds: string[];
  earnedBadgeIds: string[];
  bestWeekendScore: number;
  recentAttempts: QuizAttemptDoc[];
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onOpenLesson: (lessonId: string) => void;
  onOpenTrack: (trackId: TrackId) => void;
  onGoToWeekendTest: () => void;
  onGoToCertificates: () => void;
  onAskTeacher: (question: string) => void;
}

const ResilientImage: React.FC<{
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}> = ({ src, alt, fallbackTitle, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`bg-slate-100 flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <Zap className="w-8 h-8 text-sky-600 mb-2" />
        <span className="text-sm font-semibold text-slate-700">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

const ElectronicsSchematicCover: React.FC = () => (
  <div className="w-full h-full bg-slate-900 flex items-center justify-center p-4">
    <svg
      viewBox="0 0 320 200"
      className="w-full h-full max-h-44"
      role="img"
      aria-label="Basic electronics circuit schematic illustration"
    >
      <rect
        x="36"
        y="36"
        width="248"
        height="128"
        rx="14"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="3"
      />
      <rect x="16" y="72" width="42" height="56" rx="6" fill="#0284C7" />
      <text
        x="37"
        y="105"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="12"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        9V
      </text>
      <rect
        x="116"
        y="22"
        width="88"
        height="28"
        rx="6"
        fill="#FEF3C7"
        stroke="#F59E0B"
        strokeWidth="2"
      />
      <text
        x="160"
        y="40"
        textAnchor="middle"
        fill="#92400E"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        330 Ω
      </text>
      <circle cx="284" cy="100" r="24" fill="#F59E0B" opacity="0.28" />
      <circle
        cx="284"
        cy="100"
        r="14"
        fill="#F59E0B"
        stroke="#FEF3C7"
        strokeWidth="2"
      />
      <text
        x="160"
        y="170"
        textAnchor="middle"
        fill="#94A3B8"
        fontSize="11"
        fontFamily="IBM Plex Mono, monospace"
      >
        V = I × R · LED CIRCUIT LAB
      </text>
    </svg>
  </div>
);

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  studentName,
  xp,
  streakDays,
  completedLessonIds,
  earnedBadgeIds,
  bestWeekendScore,
  recentAttempts,
  onSignIn,
  onSignOut,
  onOpenLesson,
  onOpenTrack,
  onGoToWeekendTest,
  onGoToCertificates,
  onAskTeacher,
}) => {
  const completedSet = new Set(completedLessonIds);
  const nextLesson =
    LESSONS.find((l) => !completedSet.has(l.id)) || LESSONS[0];
  const level = Math.floor(xp / 200) + 1;
  const xpIntoLevel = xp % 200;
  const eligibility = checkCertificateEligibility(
    completedLessonIds,
    bestWeekendScore
  );

  return (
    <div className="space-y-10">
      {/* 2-Column Balanced Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 md:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
              <span>High School Computer Science Academy</span>
              {user ? (
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out ({studentName})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="inline-flex items-center gap-1.5 text-sky-700 hover:text-sky-900 font-semibold whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Sign in with Google
                </button>
              )}
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight text-balance">
              Master coding, Python, hardware, and circuits—one clear step at a time.
            </h1>

            <p className="text-base text-slate-600 leading-relaxed max-w-[54ch]">
              Written in simple everyday English for absolute beginners. Build real Python programs, wire live circuits, pass the Weekend Test, and earn your downloadable badges and certificate.
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-200">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenLesson(nextLesson.id)}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
              >
                {completedLessonIds.length === 0
                  ? 'Start First Tutorial'
                  : `Continue: ${nextLesson.title.slice(0, 26)}`}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  onAskTeacher(
                    'Hi! I am a beginner high school student starting at The AI Genius. Where should I begin today?'
                  )
                }
                className="px-4 py-3 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                Ask AI Teacher
              </button>
            </div>

            <p className="text-xs text-slate-500">
              {user
                ? 'Cloud sync active · Your XP, badges, and leaderboard rank save automatically.'
                : 'Learning as Guest · Sign in with Google anytime to save to the cloud and join the live leaderboard.'}
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl overflow-hidden min-h-[280px]">
          <ResilientImage
            src={HERO_WORKSHOP_IMAGE}
            alt="Computer science study desk with motherboard blueprint, LED breadboard circuit, and laptop code"
            fallbackTitle="The AI Genius STEM Workshop"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Full-Width 4-Column Gamified Progress Strip */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-2 lg:grid-cols-4 gap-6 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="pt-2 lg:pt-0">
          <p className="text-xs text-slate-500">Level &amp; Experience</p>
          <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums mt-1">
            Lv.{level} · {xp.toLocaleString()} XP
          </p>
          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2.5 overflow-hidden">
            <div
              className="h-full bg-sky-600 rounded-full transition-all"
              style={{ width: `${Math.round((xpIntoLevel / 200) * 100)}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-1.5 font-mono tabular-nums">
            {200 - xpIntoLevel} XP to Level {level + 1}
          </p>
        </div>

        <div className="pt-4 lg:pt-0 lg:pl-6">
          <p className="text-xs text-slate-500">Tutorials Completed</p>
          <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums mt-1">
            {completedLessonIds.length} / {LESSONS.length}
          </p>
          <p className="text-xs text-slate-600 mt-2">
            {Math.round((completedLessonIds.length / LESSONS.length) * 100)}% of curriculum finished
          </p>
        </div>

        <div className="pt-4 lg:pt-0 lg:pl-6">
          <p className="text-xs text-slate-500">Badges &amp; Streak</p>
          <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums mt-1">
            {earnedBadgeIds.length} / {BADGES.length} Badges
          </p>
          <p className="text-xs text-slate-600 mt-2 font-mono tabular-nums">
            {streakDays} {streakDays === 1 ? 'day' : 'days'} active streak
          </p>
        </div>

        <div className="pt-4 lg:pt-0 lg:pl-6">
          <p className="text-xs text-slate-500">Weekend Test Best</p>
          <p className="text-2xl font-mono font-bold text-emerald-700 tabular-nums mt-1">
            {bestWeekendScore}%
          </p>
          <p className="text-xs text-slate-600 mt-2">
            {eligibility.eligible
              ? 'Certificate unlocked & ready'
              : 'Pass with 70%+ for certificate'}
          </p>
        </div>
      </section>

      {/* 4 Core Learning Tracks */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              01. Choose Your Learning Track
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Every track pairs plain-English step-by-step tutorials with a hands-on interactive lab and quiz.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {TRACKS.map((track) => {
            const trackLessons = LESSONS.filter((l) => l.trackId === track.id);
            const doneCount = trackLessons.filter((l) =>
              completedSet.has(l.id)
            ).length;
            const pct = Math.round((doneCount / trackLessons.length) * 100);

            return (
              <div
                key={track.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden border-b border-slate-200">
                    {track.image ? (
                      <ResilientImage
                        src={track.image}
                        alt={track.title}
                        fallbackTitle={track.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ElectronicsSchematicCover />
                    )}
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="text-xs text-slate-500 flex items-center gap-1.5">
                      <span>{track.level}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {doneCount}/{trackLessons.length} done
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {track.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {track.tagline}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 space-y-3">
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: track.accentHex,
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenTrack(track.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {doneCount === trackLessons.length
                      ? 'Review Track'
                      : doneCount > 0
                        ? 'Continue Track'
                        : 'Start Track'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Split: Weekend Test + Certificate & Recent Quiz Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sky-700 text-xs font-semibold">
              <Calendar className="w-4 h-4" />
              <span>Weekly Assessment</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              Weekend Challenge Test
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Test everything you learned across Coding, Python, Hardware, and Electronics in a 12-question timed challenge. Pass with 70% or higher to earn +200 XP and the Weekend Champion badge.
            </p>
          </div>
          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <span className="text-xs font-mono text-slate-600 tabular-nums">
              Best score: {bestWeekendScore}%
            </span>
            <button
              type="button"
              onClick={onGoToWeekendTest}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
            >
              Open Weekend Test
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold">
                <Award className="w-4 h-4" />
                <span>Recent Quiz Scores &amp; Awards</span>
              </div>
              <button
                type="button"
                onClick={onGoToCertificates}
                className="text-xs font-semibold text-sky-700 hover:text-sky-900 underline whitespace-nowrap"
              >
                Certificates &amp; Badges
              </button>
            </div>

            {recentAttempts.length === 0 ? (
              <p className="text-sm text-slate-600 leading-relaxed">
                Finish your first tutorial quiz or Weekend Test to see your score history here and unlock downloadable PNG badges.
              </p>
            ) : (
              <div className="divide-y divide-slate-200">
                {recentAttempts.slice(0, 3).map((att, idx) => (
                  <div
                    key={att.id || idx}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 truncate">
                        {att.moduleTitle}
                      </p>
                      <p className="text-xs text-slate-500">
                        {att.quizType === 'weekend' ? 'Weekend Test' : 'Lesson Quiz'} · +{att.xpAwarded} XP
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-xs font-semibold tabular-nums shrink-0 ${
                        att.passed ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {att.passed && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {att.score}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
