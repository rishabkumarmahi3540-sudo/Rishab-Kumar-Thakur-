import React, { useState, useEffect, useMemo } from 'react';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  Award,
  RotateCcw,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import {
  WEEKEND_TEST_QUESTIONS,
  TRACKS,
  type TrackId,
} from '../data/curriculum';

interface WeekendTestViewProps {
  bestWeekendScore: number;
  weekendTestsTaken: number;
  onCompleteWeekendTest: (params: {
    score: number;
    correctAnswers: number;
    totalQuestions: number;
    passed: boolean;
  }) => void;
  onGoToCertificates: () => void;
  onAskTeacher: (question: string) => void;
}

const TEST_DURATION_SECONDS = 15 * 60; // 15 minutes

function getWeekendWindowInfo() {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun, 6 = Sat
  const isWeekend = day === 0 || day === 6;

  if (isWeekend) {
    return {
      isWeekend: true,
      headline: 'Official Weekend Test Window is Open Now',
      subtext:
        'Complete all 12 questions in 15 minutes. Score 70% or higher to earn +200 XP, unlock the Weekend Champion badge, and qualify for your completion certificate.',
    };
  }

  const daysUntilSat = (6 - day + 7) % 7 || 7;
  return {
    isWeekend: false,
    headline: `Next Official Weekend Test in ${daysUntilSat} ${
      daysUntilSat === 1 ? 'Day' : 'Days'
    } (Saturday 9:00 AM)`,
    subtext:
      'Want to test your skills early? You can take the full 12-question Weekend Test right now for full XP, badge progress, and certificate eligibility.',
  };
}

export const WeekendTestView: React.FC<WeekendTestViewProps> = ({
  bestWeekendScore,
  weekendTestsTaken,
  onCompleteWeekendTest,
  onGoToCertificates,
  onAskTeacher,
}) => {
  const [phase, setPhase] = useState<'intro' | 'active' | 'results'>('intro');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(TEST_DURATION_SECONDS);

  const windowInfo = useMemo(() => getWeekendWindowInfo(), []);

  useEffect(() => {
    if (phase !== 'active') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const finishTest = () => {
    let correct = 0;
    WEEKEND_TEST_QUESTIONS.forEach((q) => {
      if (answers[q.id] === q.correctIndex) correct++;
    });
    const score = Math.round((correct / WEEKEND_TEST_QUESTIONS.length) * 100);
    const passed = score >= 70;
    setPhase('results');
    onCompleteWeekendTest({
      score,
      correctAnswers: correct,
      totalQuestions: WEEKEND_TEST_QUESTIONS.length,
      passed,
    });
  };

  useEffect(() => {
    if (phase === 'active' && secondsLeft === 0) {
      finishTest();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, secondsLeft]);

  const startTest = () => {
    setAnswers({});
    setCurrentIdx(0);
    setSecondsLeft(TEST_DURATION_SECONDS);
    setPhase('active');
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const answeredCount = Object.keys(answers).length;
  const currentQ = WEEKEND_TEST_QUESTIONS[currentIdx];

  const correctCount = WEEKEND_TEST_QUESTIONS.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;
  const finalScore = Math.round(
    (correctCount / WEEKEND_TEST_QUESTIONS.length) * 100
  );
  const passed = finalScore >= 70;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 text-balance">
            Weekend Challenge Test
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            A weekly 12-question exam covering Coding Basics, Python, Hardware, and Electronics.
          </p>
        </div>
        <div className="flex items-center gap-6 text-sm tabular-nums">
          <div>
            <span className="text-xs text-slate-500 block">Best Score</span>
            <span className="font-mono font-bold text-slate-900">
              {bestWeekendScore}%
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Attempts</span>
            <span className="font-mono font-bold text-slate-900">
              {weekendTestsTaken}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Passing Mark</span>
            <span className="font-mono font-bold text-emerald-700">70%</span>
          </div>
        </div>
      </div>

      {phase === 'intro' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
            <div className="flex items-start gap-3">
              <Calendar className="w-6 h-6 text-sky-600 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {windowInfo.headline}
                </h2>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {windowInfo.subtext}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Questions</p>
                <p className="text-lg font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                  12 Total
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Time Limit</p>
                <p className="text-lg font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                  15 min
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Pass Reward</p>
                <p className="text-lg font-mono font-bold text-sky-700 tabular-nums mt-0.5">
                  +200 XP
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Badge Unlock</p>
                <p className="text-sm font-semibold text-amber-700 mt-1">
                  Weekend Champion
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={startTest}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
              >
                {windowInfo.isWeekend
                  ? 'Start Weekend Test Now'
                  : 'Take Weekend Test Now'}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onAskTeacher(
                    'I am about to take the Weekend Test covering Coding Basics, Python, Hardware, and Electronics. Give me a quick 4-point cheat sheet in simple English!'
                  )
                }
                className="px-4 py-3 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                Quick Review with AI Teacher
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              Exam Blueprint
            </h3>
            <div className="divide-y divide-slate-200">
              {TRACKS.map((track) => (
                <div
                  key={track.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between text-sm"
                >
                  <span className="text-slate-700 font-medium">
                    {track.shortTitle}
                  </span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    3 questions
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {phase === 'active' && currentQ && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="text-xs text-slate-500 flex items-center gap-2">
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  Question {currentIdx + 1} of {WEEKEND_TEST_QUESTIONS.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {TRACKS.find((t) => t.id === currentQ.topic)?.shortTitle}
                </span>
              </div>

              <div
                className={`inline-flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums ${
                  secondsLeft < 120 ? 'text-red-600' : 'text-slate-900'
                }`}
              >
                <Clock className="w-4 h-4" />
                {mins}:{secs}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg md:text-xl font-semibold text-slate-900 whitespace-pre-line leading-snug">
                {currentQ.question}
              </h2>

              <div className="space-y-2.5 pt-2">
                {currentQ.options.map((opt, idx) => {
                  const selected = answers[currentQ.id] === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))
                      }
                      className={`w-full text-left px-4 py-3.5 rounded-lg border text-sm transition-colors flex items-center gap-3 ${
                        selected
                          ? 'bg-sky-50 border-sky-600 text-sky-950 font-medium'
                          : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-md font-mono text-xs flex items-center justify-center shrink-0 ${
                          selected
                            ? 'bg-sky-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-5 border-t border-slate-200">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-lg whitespace-nowrap"
              >
                Previous
              </button>

              {currentIdx < WEEKEND_TEST_QUESTIONS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="px-5 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg whitespace-nowrap"
                >
                  Next Question
                </button>
              ) : (
                <button
                  type="button"
                  onClick={finishTest}
                  className="px-5 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg whitespace-nowrap"
                >
                  Submit Weekend Test
                </button>
              )}
            </div>
          </div>

          {/* Question Navigator Sidebar */}
          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900">
                Question Navigator
              </span>
              <span className="font-mono text-slate-500 tabular-nums">
                {answeredCount} / {WEEKEND_TEST_QUESTIONS.length} answered
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {WEEKEND_TEST_QUESTIONS.map((q, idx) => {
                const isAnswered = typeof answers[q.id] === 'number';
                const isCurrent = idx === currentIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-10 rounded-lg font-mono text-xs font-semibold border transition-colors tabular-nums ${
                      isCurrent
                        ? 'bg-sky-600 border-sky-700 text-white'
                        : isAnswered
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={finishTest}
              className="w-full py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              Finish &amp; Grade Now
            </button>
          </aside>
        </div>
      )}

      {phase === 'results' && (
        <div className="space-y-8">
          {/* Result Summary */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <Award
                  className={`w-10 h-10 shrink-0 ${
                    passed ? 'text-emerald-600' : 'text-amber-600'
                  }`}
                />
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    {passed
                      ? 'Weekend Test Passed!'
                      : 'Keep Practicing — You Are Getting Close!'}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    You scored{' '}
                    <strong className="font-mono text-slate-900">
                      {finalScore}%
                    </strong>{' '}
                    ({correctCount} out of {WEEKEND_TEST_QUESTIONS.length} correct).{' '}
                    {passed
                      ? 'You earned +200 XP and unlocked the Weekend Champion badge!'
                      : 'Score 70% or higher to earn the Weekend Champion badge.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={startTest}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retake Test
                </button>
                {passed && (
                  <button
                    type="button"
                    onClick={onGoToCertificates}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg whitespace-nowrap"
                  >
                    View Certificate &amp; Badges
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Topic Breakdown */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-5 border-t border-slate-200">
              {TRACKS.map((track) => {
                const qs = WEEKEND_TEST_QUESTIONS.filter(
                  (q) => q.topic === (track.id as TrackId)
                );
                const right = qs.filter(
                  (q) => answers[q.id] === q.correctIndex
                ).length;
                return (
                  <div key={track.id}>
                    <p className="text-xs text-slate-500">{track.shortTitle}</p>
                    <p className="text-lg font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                      {right} / {qs.length}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Full Answer Review */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h3 className="text-lg font-semibold text-slate-900">
              Answer Key &amp; Simple Explanations
            </h3>
            <div className="divide-y divide-slate-200">
              {WEEKEND_TEST_QUESTIONS.map((q, idx) => {
                const picked = answers[q.id];
                const isRight = picked === q.correctIndex;
                return (
                  <div key={q.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-sm font-semibold text-slate-900 whitespace-pre-line">
                        {idx + 1}. {q.question}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                          isRight ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {isRight ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" /> Correct
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-4 h-4" /> Missed
                          </>
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      Correct Answer:{' '}
                      <strong className="text-slate-900">
                        {q.options[q.correctIndex]}
                      </strong>
                      {!isRight && typeof picked === 'number' && (
                        <>
                          {' '}
                          · Your Answer:{' '}
                          <span className="text-red-700">{q.options[picked]}</span>
                        </>
                      )}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {q.simpleExplanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
