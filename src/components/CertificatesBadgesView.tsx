import React, { useState } from 'react';
import {
  Download,
  Printer,
  CheckCircle2,
  Lock,
  Award,
  Star,
  Cpu,
  Zap,
  Code2,
  Binary,
  Trophy,
  Medal,
} from 'lucide-react';
import {
  BADGES,
  LESSONS,
  TRACKS,
  checkCertificateEligibility,
  type BadgeDefinition,
} from '../data/curriculum';
import {
  downloadBadgePng,
  downloadCertificatePng,
} from '../lib/canvasDownloads';

interface CertificatesBadgesViewProps {
  studentName: string;
  completedLessonIds: string[];
  earnedBadgeIds: string[];
  bestWeekendScore: number;
  certificateId: string;
  onUpdateStudentName: (name: string) => void;
  onGoToWeekendTest: () => void;
  onGoToTutorials: () => void;
}

const BadgeSymbolIcon: React.FC<{
  symbol: BadgeDefinition['symbol'];
  className?: string;
}> = ({ symbol, className = 'w-6 h-6' }) => {
  switch (symbol) {
    case 'star':
      return <Star className={className} />;
    case 'binary':
      return <Binary className={className} />;
    case 'code':
      return <Code2 className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'bolt':
      return <Zap className={className} />;
    case 'check':
      return <CheckCircle2 className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'medal':
      return <Medal className={className} />;
  }
};

export const CertificatesBadgesView: React.FC<CertificatesBadgesViewProps> = ({
  studentName,
  completedLessonIds,
  earnedBadgeIds,
  bestWeekendScore,
  certificateId,
  onUpdateStudentName,
  onGoToWeekendTest,
  onGoToTutorials,
}) => {
  const [nameInput, setNameInput] = useState(studentName);
  const [previewLocked, setPreviewLocked] = useState(false);

  const eligibility = checkCertificateEligibility(
    completedLessonIds,
    bestWeekendScore
  );
  const earnedSet = new Set(earnedBadgeIds);
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const displayCertId = certificateId || 'AIG-2026-PREVIEW';
  const activeName = nameInput.trim() || studentName || 'Student Scholar';

  const handleApplyName = () => {
    const cleaned = nameInput.trim().slice(0, 50);
    if (cleaned) onUpdateStudentName(cleaned);
  };

  return (
    <div className="space-y-10">
      {/* Page Heading */}
      <div className="border-b border-slate-200 pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 text-balance">
            Completion Certificate &amp; Downloadable Badges
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Download crisp PNG badges for every milestone you unlock and claim your official academy certificate.
          </p>
        </div>

        <div className="flex items-center gap-6 text-sm tabular-nums">
          <div>
            <span className="text-xs text-slate-500 block">Badges Earned</span>
            <span className="font-mono font-bold text-slate-900">
              {earnedBadgeIds.length} / {BADGES.length}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Certificate</span>
            <span
              className={`font-semibold ${
                eligibility.eligible ? 'text-emerald-700' : 'text-slate-600'
              }`}
            >
              {eligibility.eligible ? 'Unlocked' : 'In Progress'}
            </span>
          </div>
        </div>
      </div>

      {/* Section 1: Official Course Completion Certificate */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-900">
            01. Course Completion Certificate
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onBlur={handleApplyName}
              maxLength={50}
              placeholder="Name on certificate"
              aria-label="Student name on certificate"
              className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-sky-500 w-52"
            />
            {eligibility.eligible ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    downloadCertificatePng({
                      studentName: activeName,
                      certificateId: displayCertId,
                      dateStr,
                      completedLessons: completedLessonIds.length,
                      totalLessons: LESSONS.length,
                      weekendScore: bestWeekendScore,
                      distinction: eligibility.distinction,
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  Download PNG
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Printer className="w-4 h-4" />
                  Print / PDF
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setPreviewLocked((p) => !p)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
              >
                {previewLocked ? 'Hide Preview' : 'Preview Certificate'}
              </button>
            )}
          </div>
        </div>

        {/* Eligibility Checklist Bar */}
        {!eligibility.eligible && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                {eligibility.tracksStartedCount === TRACKS.length ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Lock className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Step 1: Complete at least 1 tutorial in all 4 tracks
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5 font-mono tabular-nums">
                    Progress: {eligibility.tracksStartedCount} / {TRACKS.length} tracks started
                  </p>
                </div>
              </div>
              {eligibility.tracksStartedCount < TRACKS.length && (
                <button
                  type="button"
                  onClick={onGoToTutorials}
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900 underline whitespace-nowrap shrink-0"
                >
                  Open Tutorials
                </button>
              )}
            </div>

            <div className="flex items-start justify-between gap-4 md:border-l md:border-slate-200 md:pl-6">
              <div className="flex items-start gap-3">
                {eligibility.weekendPassed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Lock className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Step 2: Pass the Weekend Test (70% or higher)
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5 font-mono tabular-nums">
                    Best score: {bestWeekendScore}% (Need 70%+)
                  </p>
                </div>
              </div>
              {!eligibility.weekendPassed && (
                <button
                  type="button"
                  onClick={onGoToWeekendTest}
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900 underline whitespace-nowrap shrink-0"
                >
                  Take Weekend Test
                </button>
              )}
            </div>
          </div>
        )}

        {/* Visual Certificate Frame */}
        {(eligibility.eligible || previewLocked) && (
          <div
            id="printable-certificate"
            className="bg-white border-4 border-slate-900 rounded-xl p-3 md:p-5"
          >
            <div className="border border-sky-600 rounded-lg bg-[#F8FAFC] px-6 py-10 md:px-14 md:py-14 text-center space-y-6">
              <div className="space-y-1">
                <p className="text-xs font-bold tracking-wider text-sky-700">
                  THE AI GENIUS
                </p>
                <p className="text-xs text-slate-500">
                  High School Computer Science, Coding &amp; Electronics Academy
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-3xl md:text-5xl font-bold text-slate-900 font-display">
                  Certificate of Completion
                </h3>
                {eligibility.distinction && (
                  <p className="text-sm font-semibold text-amber-700">
                    Awarded With Academic Distinction
                  </p>
                )}
                {!eligibility.eligible && (
                  <p className="text-xs font-mono text-amber-700">
                    SAMPLE PREVIEW — Complete requirements above to unlock official PNG download
                  </p>
                )}
              </div>

              <div className="space-y-2 py-2">
                <p className="text-sm text-slate-500">This certifies that</p>
                <p className="text-3xl md:text-4xl font-bold text-slate-900 font-display border-b border-slate-300 inline-block pb-2 px-8">
                  {activeName}
                </p>
              </div>

              <p className="text-sm md:text-base text-slate-700 max-w-2xl mx-auto leading-relaxed">
                has successfully completed the foundational curriculum, hands-on interactive labs, and assessments in{' '}
                <strong className="text-slate-900">
                  Coding Basics, Python Programming, Computer Hardware, and Basic Electronics
                </strong>
                .
              </p>

              <div className="grid grid-cols-3 gap-4 max-w-xl mx-auto bg-white border border-slate-200 rounded-lg p-4">
                <div>
                  <p className="text-[11px] text-slate-500">Tutorials</p>
                  <p className="text-base font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                    {completedLessonIds.length} / {LESSONS.length}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Weekend Test</p>
                  <p className="text-base font-mono font-bold text-emerald-700 tabular-nums mt-0.5">
                    {bestWeekendScore}%
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Date Issued</p>
                  <p className="text-sm font-mono font-semibold text-slate-900 mt-0.5">
                    {dateStr}
                  </p>
                </div>
              </div>

              <div className="pt-6 flex flex-wrap items-center justify-between gap-6 max-w-2xl mx-auto text-left border-t border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-sky-600 text-white flex items-center justify-center shrink-0">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      The AI Genius Faculty
                    </p>
                    <p className="text-xs text-slate-500">
                      Verified Academy Seal
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-slate-500">Verification ID</p>
                  <p className="text-xs font-mono font-semibold text-slate-900">
                    {displayCertId}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Section 2: Downloadable Badge Gallery */}
      <section className="space-y-5 pt-4 border-t border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            02. Downloadable Skill Badges
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Unlock badges as you finish tracks and ace quizzes, then download high-resolution PNG badges to keep or share.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {BADGES.map((badge) => {
            const unlocked = earnedSet.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-5 ${
                  unlocked ? 'border-slate-200' : 'border-slate-200/80 opacity-75'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-white"
                      style={{
                        backgroundColor: unlocked ? badge.accentColor : '#94A3B8',
                      }}
                    >
                      <BadgeSymbolIcon symbol={badge.symbol} />
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        unlocked ? 'text-emerald-700' : 'text-slate-400'
                      }`}
                    >
                      {unlocked ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {badge.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {badge.subtitle}
                    </p>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {badge.requirementText}
                    </p>
                  </div>
                </div>

                {unlocked ? (
                  <button
                    type="button"
                    onClick={() => downloadBadgePng(badge, activeName, dateStr)}
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download Badge PNG
                  </button>
                ) : (
                  <div className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-500 bg-slate-100 rounded-lg">
                    <Lock className="w-3.5 h-3.5" />
                    Complete Goal to Unlock
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
