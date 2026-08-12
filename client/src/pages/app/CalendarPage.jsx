import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import GlassCard from '../../components/ui/GlassCard';
import Timeline from '../../components/tasks/Timeline';
import Loader from '../../components/ui/Loader';
import { analyticsService, aiService } from '../../services';

export default function CalendarPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [days, setDays] = useState([]);
  const [selected, setSelected] = useState(now.toISOString().slice(0, 10));
  const [detail, setDetail] = useState({ tasks: [], schedule: null, report: null });
  const [loading, setLoading] = useState(true);

  const loadMonth = async () => {
    try {
      const { data } = await analyticsService.calendar(year, month);
      setDays(data.days || []);
    } catch {
      toast.error('Failed to load calendar');
    } finally {
      setLoading(false);
    }
  };

  const loadDay = async (dateStr) => {
    try {
      const [sched, review] = await Promise.all([
        aiService.getSchedule(dateStr),
        aiService.getDailyReview(dateStr),
      ]);
      setDetail({
        tasks: sched.data.tasks || [],
        schedule: sched.data.schedule,
        report: review.data.report,
      });
    } catch {
      toast.error('Failed to load day');
    }
  };

  useEffect(() => {
    loadMonth();
  }, [year, month]);

  useEffect(() => {
    loadDay(selected);
  }, [selected]);

  const dayMap = useMemo(() => {
    const map = {};
    days.forEach((d) => {
      map[d.date] = d;
    });
    return map;
  }, [days]);

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const shiftMonth = (delta) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl">Calendar</h1>
        <p className="mt-2 text-slate-400">Click any date to see schedule, tasks, and AI review.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard>
          <div className="mb-4 flex items-center justify-between">
            <button onClick={() => shiftMonth(-1)} className="rounded-xl px-3 py-1 hover:bg-white/5">
              ←
            </button>
            <h2 className="font-semibold">
              {new Date(year, month).toLocaleString(undefined, { month: 'long', year: 'numeric' })}
            </h2>
            <button onClick={() => shiftMonth(1)} className="rounded-xl px-3 py-1 hover:bg-white/5">
              →
            </button>
          </div>
          <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs text-slate-500">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, idx) => {
              if (!day) return <div key={`e-${idx}`} />;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const info = dayMap[dateStr];
              const active = selected === dateStr;
              return (
                <button
                  key={dateStr}
                  onClick={() => setSelected(dateStr)}
                  className={`aspect-square rounded-2xl text-sm transition ${
                    active ? 'bg-indigo-500 text-white' : 'hover:bg-white/5'
                  }`}
                >
                  <div>{day}</div>
                  {info ? (
                    <div className="mx-auto mt-0.5 h-1 w-1 rounded-full bg-emerald-400" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard className="space-y-4">
          <h2 className="font-semibold">{selected}</h2>
          {detail.schedule?.summary ? (
            <p className="text-sm text-slate-400">{detail.schedule.summary}</p>
          ) : null}
          <div className="grid grid-cols-3 gap-2 text-center text-sm">
            <div className="rounded-2xl bg-white/5 p-3">
              <p className="text-xs text-slate-500">Total</p>
              <p className="text-lg font-semibold">{detail.tasks.length}</p>
            </div>
            <div className="rounded-2xl bg-emerald-500/10 p-3">
              <p className="text-xs text-emerald-400">Done</p>
              <p className="text-lg font-semibold">
                {detail.tasks.filter((t) => t.status === 'completed').length}
              </p>
            </div>
            <div className="rounded-2xl bg-rose-500/10 p-3">
              <p className="text-xs text-rose-400">Missed</p>
              <p className="text-lg font-semibold">
                {detail.tasks.filter((t) => t.status === 'missed').length}
              </p>
            </div>
          </div>
          {detail.report ? (
            <div className="rounded-2xl bg-white/5 p-4 text-sm text-slate-300">
              <p className="mb-1 text-xs uppercase tracking-wider text-slate-500">AI Review</p>
              {detail.report.aiAnalysis}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No night review for this day.</p>
          )}
          <Timeline tasks={detail.tasks} />
        </GlassCard>
      </div>
    </div>
  );
}
