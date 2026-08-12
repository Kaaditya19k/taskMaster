import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import GlassCard from '../../components/ui/GlassCard';
import Button from '../../components/ui/Button';
import TaskCard from '../../components/tasks/TaskCard';
import RescheduleModal from '../../components/tasks/RescheduleModal';
import Loader from '../../components/ui/Loader';
import { useAuth } from '../../context/AuthContext';
import { taskService, aiService, analyticsService } from '../../services';
import { greetingForHour, formatDateLabel, randomQuote } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { FiZap, FiMessageCircle, FiArrowRight } from 'react-icons/fi';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [schedule, setSchedule] = useState(null);
  const [analytics, setAnalytics] = useState([]);
  const [quote] = useState(randomQuote());
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);

  const load = async () => {
    try {
      const [todayRes, schedRes, analyticsRes] = await Promise.all([
        taskService.getToday(),
        aiService.getSchedule(),
        analyticsService.get(7),
      ]);
      setSummary(todayRes.data.summary);
      setSchedule(schedRes.data.schedule);
      setAnalytics(analyticsRes.data.analytics || []);
    } catch (err) {
      toast.error('Could not load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const mutateTask = async (action, task) => {
    try {
      if (action === 'complete') await taskService.complete(task._id);
      if (action === 'skip') await taskService.skip(task._id);
      if (action === 'missed') await taskService.missed(task._id);
      toast.success('Updated');
      load();
    } catch {
      toast.error('Action failed');
    }
  };

  const handleReschedule = async (form) => {
    setRescheduling(true);
    try {
      await aiService.reschedule(form);
      toast.success('Schedule rebuilt');
      setRescheduleOpen(false);
      load();
    } catch {
      toast.error('Reschedule failed');
    } finally {
      setRescheduling(false);
    }
  };

  if (loading) return <Loader />;

  const chartData = {
    labels: analytics.map((a) =>
      new Date(a.date).toLocaleDateString(undefined, { weekday: 'short' })
    ),
    datasets: [
      {
        label: 'Productivity',
        data: analytics.map((a) => a.productivityScore || a.completionRate || 0),
        borderColor: '#818cf8',
        backgroundColor: 'rgba(129,140,248,0.15)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const score = user?.productivityScore || summary?.completionRate || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">{formatDateLabel()}</p>
          <h1 className="font-display text-4xl md:text-5xl">
            {greetingForHour()}, {user?.name?.split(' ')[0]}
          </h1>
        </div>
        <div className="flex gap-2">
          <Link to="/app/generate">
            <Button>
              <FiZap /> Generate Schedule
            </Button>
          </Link>
          <Link to="/app/mentor">
            <Button variant="secondary">
              <FiMessageCircle /> Mentor
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Today's Productivity", value: `${summary?.completionRate || 0}%` },
          { label: 'Upcoming', value: summary?.upcoming?.length || 0 },
          { label: 'Completed', value: summary?.completed?.length || 0 },
          { label: 'Missed', value: summary?.missed?.length || 0 },
        ].map((stat) => (
          <GlassCard key={stat.label} className="!p-4">
            <p className="text-xs uppercase tracking-wider text-slate-500">{stat.label}</p>
            <p className="mt-2 text-3xl font-semibold">{stat.value}</p>
          </GlassCard>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <GlassCard className="xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Today&apos;s Schedule</h2>
            <Button variant="ghost" className="!text-xs" onClick={() => setRescheduleOpen(true)}>
              I have another plan
            </Button>
          </div>
          {schedule?.motivation ? (
            <p className="mb-4 text-sm text-indigo-200/80">{schedule.motivation}</p>
          ) : null}
          <div className="space-y-3">
            {(summary?.upcoming || []).slice(0, 4).map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onComplete={(t) => mutateTask('complete', t)}
                onSkip={(t) => mutateTask('skip', t)}
                onMissed={(t) => mutateTask('missed', t)}
                onReschedule={() => setRescheduleOpen(true)}
              />
            ))}
            {!summary?.upcoming?.length ? (
              <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-slate-400">
                No upcoming tasks.{' '}
                <Link to="/app/generate" className="text-indigo-300">
                  Generate a schedule
                </Link>
              </div>
            ) : null}
          </div>
        </GlassCard>

        <div className="space-y-4">
          <GlassCard>
            <p className="text-xs uppercase tracking-wider text-slate-500">Productivity Score</p>
            <div className="mt-4 flex items-center justify-center">
              <div className="relative flex h-32 w-32 items-center justify-center rounded-full border-4 border-indigo-500/30">
                <div
                  className="absolute inset-0 rounded-full border-4 border-indigo-400"
                  style={{
                    clipPath: `inset(${100 - score}% 0 0 0)`,
                  }}
                />
                <span className="text-3xl font-semibold">{score}</span>
              </div>
            </div>
            <p className="mt-3 text-center text-sm text-slate-400">Streak: {user?.streak || 0} days</p>
          </GlassCard>

          <GlassCard>
            <p className="text-xs uppercase tracking-wider text-slate-500">Motivation</p>
            <p className="mt-3 font-display text-xl leading-snug text-slate-200">&ldquo;{quote}&rdquo;</p>
          </GlassCard>

          <GlassCard>
            <p className="text-xs uppercase tracking-wider text-slate-500">AI Suggestions</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>• Protect a 90-minute deep work block this morning.</li>
              <li>• Move entertainment after your hardest task.</li>
              <li>• Take a real break before your evening session.</li>
            </ul>
            <Link to="/app/mentor" className="mt-4 inline-flex items-center gap-1 text-sm text-indigo-300">
              Talk to mentor <FiArrowRight />
            </Link>
          </GlassCard>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <GlassCard>
          <h2 className="mb-4 text-lg font-semibold">Progress Graph</h2>
          {analytics.length ? (
            <Line
              data={chartData}
              options={{
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                  x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.04)' } },
                  y: {
                    min: 0,
                    max: 100,
                    ticks: { color: '#94a3b8' },
                    grid: { color: 'rgba(255,255,255,0.04)' },
                  },
                },
              }}
            />
          ) : (
            <p className="text-sm text-slate-400">Complete tasks to unlock your weekly graph.</p>
          )}
        </GlassCard>

        <GlassCard>
          <h2 className="mb-4 text-lg font-semibold">Completed & Missed</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs text-emerald-400">Completed</p>
              {(summary?.completed || []).slice(0, 4).map((t) => (
                <p key={t._id} className="truncate py-1 text-sm text-slate-300">
                  {t.title}
                </p>
              ))}
              {!summary?.completed?.length ? (
                <p className="text-sm text-slate-500">None yet</p>
              ) : null}
            </div>
            <div>
              <p className="mb-2 text-xs text-rose-400">Missed</p>
              {(summary?.missed || []).slice(0, 4).map((t) => (
                <p key={t._id} className="truncate py-1 text-sm text-slate-300">
                  {t.title}
                </p>
              ))}
              {!summary?.missed?.length ? (
                <p className="text-sm text-slate-500">Nice — nothing missed</p>
              ) : null}
            </div>
          </div>
        </GlassCard>
      </div>

      <RescheduleModal
        open={rescheduleOpen}
        onClose={() => setRescheduleOpen(false)}
        onSubmit={handleReschedule}
        loading={rescheduling}
      />
    </div>
  );
}
