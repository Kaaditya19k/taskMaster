import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  FiBell,
  FiCheckCircle,
  FiAlertCircle,
  FiStar,
  FiZap,
  FiAward,
} from 'react-icons/fi';
import GlassCard from '../../components/ui/GlassCard';
import Button from '../../components/ui/Button';
import Loader from '../../components/ui/Loader';
import { notificationService } from '../../services';

const ICONS = {
  upcoming: FiBell,
  missed: FiAlertCircle,
  completed: FiCheckCircle,
  motivation: FiZap,
  achievement: FiAward,
  system: FiStar,
};

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const load = async () => {
    try {
      const { data } = await notificationService.get();
      setItems(data.notifications || []);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markAll = async () => {
    await notificationService.markAllRead();
    load();
  };

  const markOne = async (id) => {
    await notificationService.markRead(id);
    load();
  };

  if (loading) return <Loader />;

  const filtered =
    filter === 'all' ? items : items.filter((n) => n.type === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl">Notifications</h1>
          <p className="mt-2 text-slate-400">Upcoming, missed, wins, and motivation.</p>
        </div>
        <Button variant="secondary" onClick={markAll}>
          Mark all read
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', 'upcoming', 'missed', 'completed', 'motivation', 'achievement'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1.5 text-xs capitalize ${
              filter === f ? 'bg-indigo-500/30 text-indigo-100' : 'bg-white/5 text-slate-400'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((n) => {
          const Icon = ICONS[n.type] || FiBell;
          return (
            <GlassCard
              key={n._id}
              className={`!p-4 ${n.read ? 'opacity-60' : ''}`}
              onClick={() => !n.read && markOne(n._id)}
            >
              <div className="flex gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300">
                  <Icon />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">{n.title}</p>
                    <span className="text-[10px] uppercase text-slate-500">{n.type}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-400">{n.message}</p>
                  <p className="mt-2 text-xs text-slate-600">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </GlassCard>
          );
        })}
        {!filtered.length ? (
          <div className="rounded-3xl border border-dashed border-white/10 p-10 text-center text-slate-400">
            No notifications yet.
          </div>
        ) : null}
      </div>
    </div>
  );
}
