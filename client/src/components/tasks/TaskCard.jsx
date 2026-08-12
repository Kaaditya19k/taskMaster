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
  FiCheck,
  FiX,
  FiSkipForward,
} from 'react-icons/fi';
import { priorityColor, statusColor } from '../../utils/helpers';
import Button from '../ui/Button';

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

export default function TaskCard({ task, onComplete, onSkip, onMissed, onReschedule }) {
  const Icon = ICONS[task.icon] || FiClock;

  return (
    <div className="glass group rounded-3xl p-4 transition hover:bg-white/[0.06]">
      <div className="flex items-start gap-3">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
          style={{ background: `${task.color || '#6366f1'}22`, color: task.color || '#818cf8' }}
        >
          <Icon size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className={`truncate font-medium ${statusColor(task.status)}`}>{task.title}</h4>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${priorityColor(task.priority)}`}>
              {task.priority}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {task.start} – {task.end} · {task.category} · {task.duration}m
          </p>
          {task.description || task.reason ? (
            <p className="mt-2 line-clamp-2 text-sm text-slate-400">{task.description || task.reason}</p>
          ) : null}
          {task.status === 'pending' ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button className="!px-3 !py-1.5 !text-xs" onClick={() => onComplete?.(task)}>
                <FiCheck /> Done
              </Button>
              <Button variant="secondary" className="!px-3 !py-1.5 !text-xs" onClick={() => onMissed?.(task)}>
                <FiX /> Not Done
              </Button>
              <Button variant="ghost" className="!px-3 !py-1.5 !text-xs" onClick={() => onSkip?.(task)}>
                <FiSkipForward /> Skip
              </Button>
              <Button variant="ghost" className="!px-3 !py-1.5 !text-xs" onClick={() => onReschedule?.(task)}>
                Reschedule
              </Button>
            </div>
          ) : (
            <p className="mt-2 text-xs capitalize text-slate-500">{task.status}</p>
          )}
        </div>
      </div>
    </div>
  );
}
