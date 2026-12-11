import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  HelpCircle,
  Award,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';
import {
  TRACKS,
  LESSONS,
  type Lesson,
  type TrackId,
} from '../data/curriculum';
import { InteractiveLab } from './InteractiveLabs';

interface TutorialWorkspaceProps {
  selectedLessonId: string;
  onSelectLesson: (lessonId: string) => void;
  completedLessonIds: string[];
  onCompleteLessonQuiz: (params: {
    lesson: Lesson;
    score: number;
    correctAnswers: number;
    totalQuestions: number;
    passed: boolean;
  }) => void;
  onAskTeacher: (question: string) => void;
}

export const TutorialWorkspace: React.FC<TutorialWorkspaceProps> = ({
  selectedLessonId,
  onSelectLesson,
  completedLessonIds,
  onCompleteLessonQuiz,
  onAskTeacher,
}) => {
  const currentLesson =
    LESSONS.find((l) => l.id === selectedLessonId) || LESSONS[0];
  const [activeTrack, setActiveTrack] = useState<TrackId>(currentLesson.trackId);
  const [stepIdx, setStepIdx] = useState(0);
  const [mode, setMode] = useState<'learn' | 'quiz'>('learn');

  // Quiz state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setActiveTrack(currentLesson.trackId);
    setStepIdx(0);
    setMode('learn');
    setAnswers({});
    setSubmitted(false);
  }, [currentLesson.id, currentLesson.trackId]);

  const trackLessons = LESSONS.filter((l) => l.trackId === activeTrack);
  const completedSet = new Set(completedLessonIds);
  const currentStep = currentLesson.steps[stepIdx] || currentLesson.steps[0];

  const handleTrackSwitch = (trackId: TrackId) => {
    setActiveTrack(trackId);
    const firstInTrack = LESSONS.find((l) => l.trackId === trackId);
    if (firstInTrack) onSelectLesson(firstInTrack.id);
  };

  const allAnswered = currentLesson.quiz.every(
    (q) => typeof answers[q.id] === 'number'
  );

  const handleSubmitQuiz = () => {
    if (!allAnswered || submitted) return;
    let correct = 0;
    currentLesson.quiz.forEach((q) => {
      if (answers[q.id] === q.correctIndex) correct++;
    });
    const score = Math.round((correct / currentLesson.quiz.length) * 100);
    const passed = score >= 75;
    setSubmitted(true);
    onCompleteLessonQuiz({
      lesson: currentLesson,
      score,
      correctAnswers: correct,
      totalQuestions: currentLesson.quiz.length,
      passed,
    });
  };

  const correctCount = currentLesson.quiz.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;
  const quizScore = Math.round((correctCount / currentLesson.quiz.length) * 100);
  const quizPassed = quizScore >= 75;

  const currentIdxGlobal = LESSONS.findIndex((l) => l.id === currentLesson.id);
  const nextLesson = LESSONS[currentIdxGlobal + 1] || null;

  return (
    <div className="space-y-8">
      {/* Track Segmented Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 text-balance">
            Step-by-Step Tutorials &amp; Labs
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Simple English explanations paired with live interactive practice and a quick quiz.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {TRACKS.map((track) => (
            <button
              key={track.id}
              type="button"
              onClick={() => handleTrackSwitch(track.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTrack === track.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {track.shortTitle}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Left Lesson List + Right Active Tutorial Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar: Lessons in Track */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            <div className="p-5">
              <p className="text-xs font-medium text-sky-700">
                {TRACKS.find((t) => t.id === activeTrack)?.level}
              </p>
              <h2 className="text-lg font-semibold text-slate-900 mt-0.5">
                {TRACKS.find((t) => t.id === activeTrack)?.title}
              </h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                {TRACKS.find((t) => t.id === activeTrack)?.tagline}
              </p>
            </div>

            {trackLessons.map((lesson, idx) => {
              const isSelected = lesson.id === currentLesson.id;
              const isDone = completedSet.has(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => onSelectLesson(lesson.id)}
                  className={`w-full text-left p-4 flex items-start gap-3 transition-colors ${
                    isSelected ? 'bg-sky-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`mt-0.5 font-mono text-xs font-semibold tabular-nums shrink-0 ${
                      isDone
                        ? 'text-emerald-600'
                        : isSelected
                          ? 'text-sky-700'
                          : 'text-slate-400'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      `0${idx + 1}.`
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-semibold ${
                        isSelected ? 'text-sky-900' : 'text-slate-900'
                      }`}
                    >
                      {lesson.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 tabular-nums">
                      {lesson.durationMin} min · +{lesson.xpReward} XP
                      {isDone ? ' · Completed' : ''}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Stuck on a word or idea?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Your AI Teacher knows which lesson you are reading and explains any concept in plain, simple English.
            </p>
            <button
              type="button"
              onClick={() =>
                onAskTeacher(
                  `I am studying "${currentLesson.title}". Can you explain the main idea in 3 simple sentences with an everyday example?`
                )
              }
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-4 h-4" />
              Explain This Lesson Simply
            </button>
          </div>
        </aside>

        {/* Right Content: Step-by-Step Tutorial + Interactive Lab + Quiz */}
        <div className="lg:col-span-8 space-y-6">
          {/* Lesson Header & Learn / Quiz Toggle */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>Lesson {currentLesson.order} of {LESSONS.length}</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentLesson.durationMin} min</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">+{currentLesson.xpReward} XP</span>
                  {completedSet.has(currentLesson.id) && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-700 font-medium">Completed</span>
                    </>
                  )}
                </div>
                <h2 className="text-2xl font-bold text-slate-900 text-balance">
                  {currentLesson.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                  {currentLesson.summary}
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
                <button
                  type="button"
                  onClick={() => setMode('learn')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    mode === 'learn'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Tutorial ({currentLesson.steps.length} Steps)
                </button>
                <button
                  type="button"
                  onClick={() => setMode('quiz')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    mode === 'quiz'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Lesson Quiz ({currentLesson.quiz.length} Qs)
                </button>
              </div>
            </div>

            {mode === 'learn' ? (
              <div className="pt-5 border-t border-slate-200 space-y-6">
                {/* Step Indicator Bar */}
                <div className="flex items-center gap-2">
                  {currentLesson.steps.map((s, idx) => (
                    <button
                      key={s.title}
                      type="button"
                      onClick={() => setStepIdx(idx)}
                      className={`flex-1 h-2 rounded-full transition-colors ${
                        idx <= stepIdx ? 'bg-sky-600' : 'bg-slate-200'
                      }`}
                      aria-label={`Go to step ${idx + 1}: ${s.title}`}
                    />
                  ))}
                </div>

                {/* Current Step Prose */}
                <div className="space-y-4">
                  <p className="text-xs font-mono font-medium text-sky-700 tabular-nums">
                    Step {stepIdx + 1} of {currentLesson.steps.length}
                  </p>
                  <h3 className="text-xl font-semibold text-slate-900">
                    {currentStep.title}
                  </h3>
                  <p className="text-base text-slate-700 leading-relaxed max-w-[68ch]">
                    {currentStep.explanation}
                  </p>

                  {currentStep.codeSnippet && (
                    <pre className="p-4 rounded-lg bg-[#0F172A] text-slate-100 font-mono text-sm overflow-x-auto leading-relaxed">
                      <code>{currentStep.codeSnippet}</code>
                    </pre>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                      <p className="text-xs font-semibold text-slate-900">
                        Real-World Example
                      </p>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                        {currentStep.analogy}
                      </p>
                    </div>
                    <div className="p-4 bg-sky-50/60 border border-sky-200 rounded-lg">
                      <p className="text-xs font-semibold text-sky-900">
                        Key Takeaway
                      </p>
                      <p className="text-sm text-sky-950/80 mt-1 leading-relaxed">
                        {currentStep.keyTakeaway}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Step Navigation */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                  <button
                    type="button"
                    disabled={stepIdx === 0}
                    onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous Step
                  </button>

                  {stepIdx < currentLesson.steps.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setStepIdx((i) => i + 1)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Next Step
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setMode('quiz')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Take Lesson Quiz
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* Interactive Quiz Mode */
              <div className="pt-5 border-t border-slate-200 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-slate-600">
                    Answer all {currentLesson.quiz.length} questions. Score 75% or higher to complete this tutorial and earn XP!
                  </p>
                  {submitted && (
                    <span
                      className={`text-sm font-semibold font-mono tabular-nums ${
                        quizPassed ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      Score: {quizScore}% ({correctCount}/{currentLesson.quiz.length})
                    </span>
                  )}
                </div>

                <div className="space-y-6">
                  {currentLesson.quiz.map((q, qIdx) => {
                    const chosen = answers[q.id];
                    return (
                      <div
                        key={q.id}
                        className="pb-6 border-b border-slate-200 last:border-b-0 last:pb-0 space-y-3"
                      >
                        <p className="text-sm font-semibold text-slate-900">
                          {qIdx + 1}. {q.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {q.options.map((opt, optIdx) => {
                            const isPicked = chosen === optIdx;
                            const isRight = optIdx === q.correctIndex;
                            let btnStyle =
                              'bg-white border-slate-200 text-slate-800 hover:bg-slate-50';
                            if (!submitted && isPicked) {
                              btnStyle = 'bg-sky-50 border-sky-600 text-sky-900';
                            } else if (submitted && isRight) {
                              btnStyle =
                                'bg-emerald-50 border-emerald-500 text-emerald-900';
                            } else if (submitted && isPicked && !isRight) {
                              btnStyle = 'bg-red-50 border-red-400 text-red-900';
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={submitted}
                                onClick={() =>
                                  setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                }
                                className={`text-left px-4 py-3 text-sm rounded-lg border transition-colors ${btnStyle}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {submitted && (
                          <div
                            className={`flex items-start gap-2 text-xs p-3 rounded-lg ${
                              chosen === q.correctIndex
                                ? 'bg-emerald-50 text-emerald-900'
                                : 'bg-amber-50 text-amber-900'
                            }`}
                          >
                            {chosen === q.correctIndex ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            )}
                            <span>
                              <strong>
                                {chosen === q.correctIndex ? 'Correct: ' : 'Explanation: '}
                              </strong>
                              {q.simpleExplanation}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {!submitted ? (
                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setMode('learn')}
                      className="text-sm font-medium text-slate-600 hover:text-slate-900"
                    >
                      Back to Tutorial
                    </button>
                    <button
                      type="button"
                      disabled={!allAnswered}
                      onClick={handleSubmitQuiz}
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
                    >
                      Check Answers
                    </button>
                  </div>
                ) : (
                  <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Award
                        className={`w-6 h-6 shrink-0 ${
                          quizPassed ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {quizPassed
                            ? `Great job! Tutorial completed (+${currentLesson.xpReward} XP)`
                            : 'Almost there! Review the explanations and try again.'}
                        </p>
                        <p className="text-xs text-slate-600">
                          You answered {correctCount} out of {currentLesson.quiz.length}{' '}
                          correctly ({quizScore}%).
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAnswers({});
                          setSubmitted(false);
                        }}
                        className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg whitespace-nowrap"
                      >
                        Retry Quiz
                      </button>
                      {quizPassed && nextLesson && (
                        <button
                          type="button"
                          onClick={() => onSelectLesson(nextLesson.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg whitespace-nowrap"
                        >
                          Next: {nextLesson.title.slice(0, 24)}
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Interactive Hands-On Lab Right Below the Tutorial */}
          {mode === 'learn' && (
            <InteractiveLab
              labType={currentLesson.labType}
              prompt={currentLesson.labPrompt}
              pythonStarter={currentLesson.pythonStarter}
              pythonExpectedHint={currentLesson.pythonExpectedHint}
              onAskTeacher={onAskTeacher}
            />
          )}
        </div>
      </div>
    </div>
  );
};
