import React, { useState, useEffect } from 'react';
import { Trophy, LogIn, Check, Users, AlertCircle } from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  ALLOWED_GRADES,
  subscribeLeaderboard,
  type GradeLevel,
  type StudentProfileDoc,
} from '../lib/firebase';
import { LESSONS } from '../data/curriculum';

interface LeaderboardViewProps {
  user: User | null;
  authReady: boolean;
  displayName: string;
  gradeLevel: GradeLevel;
  xp: number;
  streakDays: number;
  completedCount: number;
  badgeCount: number;
  bestWeekendScore: number;
  isPublicLeaderboard: boolean;
  onSignIn: () => Promise<void>;
  onSaveSettings: (settings: {
    displayName: string;
    gradeLevel: GradeLevel;
    isPublicLeaderboard: boolean;
  }) => Promise<void>;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  user,
  authReady,
  displayName,
  gradeLevel,
  xp,
  streakDays,
  completedCount,
  badgeCount,
  bestWeekendScore,
  isPublicLeaderboard,
  onSignIn,
  onSaveSettings,
}) => {
  const [entries, setEntries] = useState<StudentProfileDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gradeFilter, setGradeFilter] = useState<'All' | GradeLevel>('All');

  const [editName, setEditName] = useState(displayName);
  const [editGrade, setEditGrade] = useState<GradeLevel>(gradeLevel);
  const [editPublic, setEditPublic] = useState(isPublicLeaderboard);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setEditName(displayName);
    setEditGrade(gradeLevel);
    setEditPublic(isPublicLeaderboard);
  }, [displayName, gradeLevel, isPublicLeaderboard]);

  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) {
      setEntries([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const unsubscribe = subscribeLeaderboard(
      (profiles) => {
        setEntries(profiles);
        setLoading(false);
      },
      (err) => {
        setError(
          err.message.includes('Quota exceeded')
            ? 'Daily cloud database quota reached. Leaderboard will refresh tomorrow.'
            : 'Unable to load the live class leaderboard right now.'
        );
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [authReady, uid]);

  const filteredEntries =
    gradeFilter === 'All'
      ? entries
      : entries.filter((e) => e.gradeLevel === gradeFilter);

  const myRank = uid
    ? entries.findIndex((e) => e.uid === uid) + 1
    : 0;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await onSaveSettings({
        displayName: editName,
        gradeLevel: editGrade,
        isPublicLeaderboard: editPublic,
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 text-balance">
            Class Leaderboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Earn XP from tutorials, quizzes, and Weekend Tests to climb the live student rankings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(['All', ...ALLOWED_GRADES] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGradeFilter(g)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                gradeFilter === g
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Rankings Table */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {!user ? (
            <div className="p-8 md:p-10 text-center space-y-4">
              <Users className="w-10 h-10 text-sky-600 mx-auto" />
              <h2 className="text-xl font-bold text-slate-900">
                Sign in with Google to Join the Live Leaderboard
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                Your current guest progress ({xp} XP · {completedCount} tutorials completed) will automatically carry over when you sign in.
              </p>
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" />
                Sign in with Google
              </button>
            </div>
          ) : error ? (
            <div className="p-8 flex items-center gap-3 text-sm text-red-700">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          ) : loading ? (
            <div className="p-8 text-sm text-slate-500">
              Loading live student standings...
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <p className="text-base font-semibold text-slate-900">
                No students in this filter yet
              </p>
              <p className="text-sm text-slate-600">
                Make sure &quot;Show me on the class leaderboard&quot; is turned on in your student card, or try switching the grade filter to All.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                    <th className="py-3.5 px-5">Rank</th>
                    <th className="py-3.5 px-5">Student</th>
                    <th className="py-3.5 px-5 text-right">Lessons</th>
                    <th className="py-3.5 px-5 text-right">Weekend Best</th>
                    <th className="py-3.5 px-5 text-right">XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredEntries.map((student, index) => {
                    const isMe = student.uid === uid;
                    const rankNum = index + 1;
                    return (
                      <tr
                        key={student.uid}
                        className={isMe ? 'bg-sky-50/60' : 'hover:bg-slate-50/60'}
                      >
                        <td className="py-4 px-5 font-mono font-bold text-slate-900 tabular-nums">
                          #{rankNum}
                        </td>
                        <td className="py-4 px-5">
                          <div className="font-semibold text-slate-900">
                            {student.displayName}
                            {isMe && (
                              <span className="ml-2 text-xs font-medium text-sky-700">
                                (You)
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {student.gradeLevel} · {student.earnedBadgeIds?.length || 0} badges · {student.streakDays || 1}d streak
                          </div>
                        </td>
                        <td className="py-4 px-5 text-right font-mono text-slate-700 tabular-nums">
                          {student.completedLessonIds?.length || 0}/{LESSONS.length}
                        </td>
                        <td className="py-4 px-5 text-right font-mono text-slate-700 tabular-nums">
                          {student.bestWeekendScore || 0}%
                        </td>
                        <td className="py-4 px-5 text-right font-mono font-bold text-sky-700 tabular-nums">
                          {student.xp.toLocaleString()} XP
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Your Rank & Student Profile Card */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-amber-600">
              <Trophy className="w-5 h-5" />
              <h2 className="text-base font-bold text-slate-900">
                Your Standing
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Live Rank</p>
                <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                  {myRank > 0 ? `#${myRank}` : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Total XP</p>
                <p className="text-2xl font-mono font-bold text-sky-700 tabular-nums mt-0.5">
                  {xp.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Streak</p>
                <p className="text-base font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {streakDays} {streakDays === 1 ? 'day' : 'days'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Badges · Test</p>
                <p className="text-base font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {badgeCount} · {bestWeekendScore}%
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={(e) => void handleSave(e)}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">
              Student Display Profile
            </h3>

            <div className="space-y-1.5">
              <label
                htmlFor="student-display-name"
                className="text-xs font-medium text-slate-700"
              >
                Display Name (shown on Leaderboard &amp; Certificate)
              </label>
              <input
                id="student-display-name"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                maxLength={50}
                required
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-500 focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="student-grade-level"
                className="text-xs font-medium text-slate-700"
              >
                Grade Level
              </label>
              <select
                id="student-grade-level"
                value={editGrade}
                onChange={(e) => setEditGrade(e.target.value as GradeLevel)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-500 focus:bg-white"
              >
                {ALLOWED_GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={editPublic}
                onChange={(e) => setEditPublic(e.target.checked)}
                className="rounded border-slate-300 accent-sky-600 w-4 h-4"
              />
              <span>Show me on the live class leaderboard</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
            >
              {savedNotice ? (
                <>
                  <Check className="w-4 h-4" /> Saved
                </>
              ) : saving ? (
                'Saving...'
              ) : (
                'Save Profile'
              )}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
};
