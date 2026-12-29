import { DailyActivityPoint } from '../../utils/analytics';

interface WeeklyActivityChartProps {
  points: DailyActivityPoint[];
  goalMinutes: number;
}

export function WeeklyActivityChart({ points, goalMinutes }: WeeklyActivityChartProps) {
  const maxVal = Math.max(goalMinutes, ...points.map((p) => p.minutes), 20);
  const chartHeight = 132;

  return (
    <div className="w-full">
      <div
        className="grid grid-cols-7 gap-2.5 sm:gap-4 items-end pt-6"
        style={{ height: chartHeight + 48 }}
        role="img"
        aria-label={`Weekly activity chart showing minutes studied across the last 7 days`}
      >
        {points.map((point, index) => {
          const isToday = index === points.length - 1;
          const pct = Math.max(point.minutes > 0 ? 12 : 4, Math.round((point.minutes / maxVal) * 100));
          const hitGoal = point.minutes >= goalMinutes && goalMinutes > 0;

          return (
            <div key={point.dateKey} className="flex flex-col items-center gap-2 h-full justify-end group">
              <span
                className={`text-[11px] tabular-nums transition-opacity ${
                  point.minutes > 0
                    ? 'text-slate-600 dark:text-slate-300 opacity-100'
                    : 'text-slate-400 dark:text-slate-600 opacity-0 group-hover:opacity-100'
                }`}
              >
                {point.minutes}m
              </span>
              <div className="w-full max-w-[36px] flex-1 flex items-end rounded-lg bg-slate-100 dark:bg-[#141E35] overflow-hidden p-0.5">
                <div
                  className={`w-full rounded-md transition-all duration-300 ${
                    point.minutes === 0
                      ? 'bg-transparent'
                      : hitGoal || isToday
                        ? 'bg-gradient-to-t from-[#3B82F6] to-[#8B5CF6]'
                        : 'bg-[#3B82F6]/70 dark:bg-[#3B82F6]/65'
                  }`}
                  style={{ height: `${pct}%` }}
                />
              </div>
              <span
                className={`text-[11px] font-medium whitespace-nowrap ${
                  isToday
                    ? 'text-[#3B82F6] dark:text-[#A78BFA]'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {point.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
