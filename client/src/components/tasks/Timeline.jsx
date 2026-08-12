import {
  FiSunrise,
  FiZap,
  FiCoffee,
  FiBookOpen,
  FiActivity,
  FiPlay,
  FiBriefcase,
  FiUsers,
  FiHeart,
  FiMoon,
  FiClock,
} from 'react-icons/fi';

const ICONS = {
  FiSunrise,
  FiZap,
  FiCoffee,
  FiBookOpen,
  FiActivity,
  FiPlay,
  FiBriefcase,
  FiUsers,
  FiHeart,
  FiMoon,
  FiClock,
};

export default function Timeline({ tasks = [] }) {
  if (!tasks.length) {
    return (
      <div className="rounded-3xl border border-dashed border-white/10 p-8 text-center text-slate-400">
        No schedule yet. Ask AI to build your day.
      </div>
    );
  }

  return (
    <div className="relative space-y-0 pl-2">
      <div className="absolute bottom-2 left-[27px] top-2 w-px bg-gradient-to-b from-indigo-500/50 via-white/10 to-transparent" />
      {tasks.map((task, i) => {
        const Icon = ICONS[task.icon] || FiClock;
        return (
          <div key={task._id || i} className="relative flex gap-4 pb-6">
            <div
              className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10"
              style={{ background: `${task.color || '#6366f1'}22`, color: task.color || '#818cf8' }}
            >
              <Icon size={18} />
            </div>
            <div className="glass flex-1 rounded-2xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-indigo-300">
                    {task.start}
                    {task.end && task.end !== task.start ? ` – ${task.end}` : ''}
                  </p>
                  <h4 className="mt-0.5 font-medium">{task.title}</h4>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-wide ${
                    task.status === 'completed'
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : task.status === 'missed'
                        ? 'bg-rose-500/15 text-rose-300'
                        : 'bg-white/5 text-slate-400'
                  }`}
                >
                  {task.status}
                </span>
              </div>
              {task.reason ? <p className="mt-2 text-sm text-slate-400">{task.reason}</p> : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
