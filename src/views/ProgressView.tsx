import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Gem,
  Heart,
  Palette,
  ShieldCheck,
  Target,
  Trophy,
} from 'lucide-react';
import { useClaritasStore } from '../store/useClaritasStore';
import {
  buildMonthlyActivitySeries,
  buildWeeklyActivitySeries,
  calculateLearningStreak,
  evaluateAchievements,
  getQuizAccuracyPercent,
  getSkillBreakdown,
} from '../utils/analytics';
import {
  buildPersonalWeeklyLeague,
  COSMETIC_THEMES,
  getLearnerLevelFromXp,
  MAX_HEARTS,
  SHOP_PRICES,
} from '../utils/gamification';
import { WeeklyActivityChart } from '../components/ui/WeeklyActivityChart';

export function ProgressView() {
  const snapshot = useClaritasStore((s) => s.snapshot);
  const buyStreakFreeze = useClaritasStore((s) => s.buyStreakFreeze);
  const refillHeartsWithGems = useClaritasStore((s) => s.refillHeartsWithGems);
  const unlockOrSelectTheme = useClaritasStore((s) => s.unlockOrSelectTheme);

  const [chartRange, setChartRange] = useState<'week' | 'month'>('week');
  const [shopMsg, setShopMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const totalMinutes = snapshot.activities.reduce((sum, a) => sum + a.minutesSpent, 0);
  const streak = calculateLearningStreak(
    snapshot.activities,
    new Date(),
    snapshot.gamification.streakFrozenDates,
  );
  const quizAccuracy = getQuizAccuracyPercent(snapshot);
  const skills = getSkillBreakdown(snapshot);
  const achievements = evaluateAchievements(snapshot);
  const xpLevel = getLearnerLevelFromXp(snapshot.gamification.totalXp);
  const weeklyLeague = buildPersonalWeeklyLeague(snapshot);

  const weeklySeries = buildWeeklyActivitySeries(snapshot.activities);
  const monthlySeries = buildMonthlyActivitySeries(snapshot.activities);
  const monthMax = Math.max(snapshot.settings.dailyGoalMinutes, ...monthlySeries.map((p) => p.minutes), 20);

  const notify = (res: { ok: boolean; error?: string }, successText: string) => {
    setShopMsg({ ok: res.ok, text: res.ok ? successText : (res.error ?? 'Action unavailable.') });
    window.setTimeout(() => setShopMsg(null), 2600);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#0B1220] dark:text-white">
          Progress & Rewards
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          All XP, gems, streaks, and personal rankings are stored offline on this device
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: `Total XP (Lvl ${xpLevel.level})`, value: `${snapshot.gamification.totalXp}`, icon: Target },
          { label: 'Total study time', value: `${totalMinutes} min`, icon: Clock },
          { label: 'Current streak', value: `${streak} ${streak === 1 ? 'day' : 'days'}`, icon: Flame },
          {
            label: 'Quiz accuracy',
            value: quizAccuracy === null ? '—' : `${quizAccuracy}%`,
            icon: Award,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 space-y-3"
            >
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </span>
                <Icon className="w-4 h-4 text-[#3B82F6]" />
              </div>
              <p className="font-display text-2xl font-semibold text-[#0B1220] dark:text-white tabular-nums">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Gems Shop & Rewards */}
      <section className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
              Rewards & Shop
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Spend earned gems on streak protection, heart refills, and accent themes
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm font-semibold tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-sky-500">
              <Gem className="w-4 h-4" />
              {snapshot.gamification.gems} gems
            </span>
            {shopMsg && (
              <span
                role="status"
                className={`text-xs font-medium ${
                  shopMsg.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {shopMsg.text}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Streak Freeze */}
          <div className="rounded-xl bg-slate-50 dark:bg-[#0A1020] border border-slate-200/80 dark:border-slate-800 p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#0B1220] dark:text-white">Streak Freeze</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  Owned: {snapshot.gamification.streakFreezes} · Protects 1 missed day
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={snapshot.gamification.gems < SHOP_PRICES.streakFreeze}
              onClick={() => notify(buyStreakFreeze(), 'Streak Freeze added!')}
              className="h-8 px-3 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-medium whitespace-nowrap tabular-nums"
            >
              {SHOP_PRICES.streakFreeze} gems
            </button>
          </div>

          {/* Heart Refill */}
          <div className="rounded-xl bg-slate-50 dark:bg-[#0A1020] border border-slate-200/80 dark:border-slate-800 p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
                <Heart className="w-5 h-5 fill-current" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#0B1220] dark:text-white">Full Hearts</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  Current: {snapshot.gamification.hearts}/{MAX_HEARTS}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={
                snapshot.gamification.hearts >= MAX_HEARTS ||
                snapshot.gamification.gems < SHOP_PRICES.heartRefill
              }
              onClick={() => notify(refillHeartsWithGems(), 'Hearts refilled!')}
              className="h-8 px-3 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-medium whitespace-nowrap tabular-nums"
            >
              {SHOP_PRICES.heartRefill} gems
            </button>
          </div>
        </div>

        {/* Cosmetic Accent Themes */}
        <div className="pt-2 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Palette className="w-3.5 h-3.5" />
            Cosmetic accent themes
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {COSMETIC_THEMES.map((t) => {
              const unlocked = snapshot.gamification.unlockedThemes.includes(t.id);
              const active = snapshot.settings.accentTheme === t.id;
              const cannotAfford = !unlocked && snapshot.gamification.gems < t.priceGems;
              return (
                <button
                  key={t.id}
                  type="button"
                  disabled={cannotAfford}
                  onClick={() =>
                    notify(
                      unlockOrSelectTheme(t.id, t.priceGems),
                      active ? `${t.name} active` : `Applied ${t.name}!`,
                    )
                  }
                  className={`rounded-xl border p-3.5 text-left flex items-center justify-between gap-2 transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${
                    active
                      ? 'border-[#3B82F6] bg-[#3B82F6]/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A1020]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-6 h-6 rounded-full shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${t.previewFrom}, ${t.previewTo})`,
                      }}
                    />
                    <span className="text-xs font-semibold text-[#0B1220] dark:text-white">
                      {t.name}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {active ? 'Active' : unlocked ? 'Equip' : `${t.priceGems} gems`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Activity Chart & Honest Offline Personal Weekly League */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
              Study activity
            </h2>
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-[#0A1020] p-0.5 border border-slate-200/80 dark:border-slate-800">
              {(['week', 'month'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setChartRange(r)}
                  className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-colors ${
                    chartRange === r
                      ? 'bg-white dark:bg-[#1A2540] text-[#0B1220] dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {r === 'week' ? '7 days' : '30 days'}
                </button>
              ))}
            </div>
          </div>

          {chartRange === 'week' ? (
            <WeeklyActivityChart points={weeklySeries} goalMinutes={snapshot.settings.dailyGoalMinutes} />
          ) : (
            <div className="grid grid-cols-[repeat(15,minmax(0,1fr))] sm:grid-cols-[repeat(30,minmax(0,1fr))] gap-1 items-end h-[140px] pt-4">
              {monthlySeries.map((pt) => {
                const pct = Math.max(pt.minutes > 0 ? 12 : 4, Math.round((pt.minutes / monthMax) * 100));
                return (
                  <div
                    key={pt.dateKey}
                    title={`${pt.dateKey}: ${pt.minutes} min`}
                    className="h-full flex items-end"
                  >
                    <div
                      className={`w-full rounded-sm ${
                        pt.minutes === 0
                          ? 'bg-slate-200/70 dark:bg-slate-800/70'
                          : 'bg-gradient-to-t from-[#3B82F6] to-[#8B5CF6]'
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
                Personal Weekly League
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Offline ranking vs. your own past weeks (multiplayer leagues require a cloud backend).
              </p>
            </div>
            <Trophy className="w-4 h-4 text-amber-500 shrink-0 mt-1" />
          </div>

          <div className="space-y-2">
            {weeklyLeague.map((row) => (
              <div
                key={row.label}
                className={`rounded-xl px-3.5 py-2.5 flex items-center justify-between text-sm ${
                  row.isCurrentWeek
                    ? 'bg-[#3B82F6]/10 border border-[#3B82F6]/30 text-[#1D4ED8] dark:text-white font-semibold'
                    : 'bg-slate-50 dark:bg-[#0A1020] text-slate-600 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-5 text-xs tabular-nums text-slate-400">#{row.rank}</span>
                  <span className="text-xs sm:text-sm">{row.label}</span>
                </div>
                <span className="text-xs font-semibold tabular-nums">{row.xp} XP</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Skill Breakdown + All 10 Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
            Skill breakdown
          </h2>
          <div className="space-y-4">
            {skills.map((skill) => (
              <div key={skill.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-200">{skill.label}</span>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                    {skill.completed}/{skill.total} ({skill.percent}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] transition-all duration-300"
                    style={{ width: `${skill.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
              Achievements
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {achievements.filter((a) => a.earned).length}/{achievements.length} earned
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={`rounded-xl border p-3.5 flex items-start justify-between gap-2 ${
                  ach.earned
                    ? 'border-emerald-500/30 bg-emerald-500/5'
                    : 'border-slate-200/80 dark:border-slate-800/80 bg-slate-50/60 dark:bg-[#0A1020]'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    {ach.earned ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Award className="w-4 h-4 text-slate-400" />
                    )}
                    <p className="text-sm font-semibold text-[#0B1220] dark:text-white">
                      {ach.title}
                    </p>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {ach.conditionLabel}
                  </p>
                </div>
                <span
                  className={`text-xs font-medium tabular-nums shrink-0 ${
                    ach.earned
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {ach.metric}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recent Study Log */}
      <section className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-3">
        <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
          Session log
        </h2>
        {snapshot.activities.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-3">
            No sessions recorded yet. Complete a lesson, story, or review to populate your history.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {snapshot.activities.slice(0, 12).map((act) => (
              <div key={act.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-[#0B1220] dark:text-slate-100 truncate">
                    {act.noteEn}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                    {act.module} · {act.activityDate}
                  </p>
                </div>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                  {act.xpEarned ? `+${act.xpEarned} XP · ` : ''}
                  {act.minutesSpent}m
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
