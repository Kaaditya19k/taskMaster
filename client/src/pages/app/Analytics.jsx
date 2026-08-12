import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import toast from 'react-hot-toast';
import GlassCard from '../../components/ui/GlassCard';
import Loader from '../../components/ui/Loader';
import { analyticsService } from '../../services';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState([]);
  const [totals, setTotals] = useState({});

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await analyticsService.get(30);
        setAnalytics(data.analytics || []);
        setTotals(data.totals || {});
      } catch {
        toast.error('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Loader />;

  const labels = analytics.map((a) =>
    new Date(a.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  );

  const completionData = {
    labels,
    datasets: [
      {
        label: 'Completion %',
        data: analytics.map((a) => a.completionRate || 0),
        backgroundColor: 'rgba(129,140,248,0.6)',
        borderRadius: 8,
      },
    ],
  };

  const hoursData = {
    labels,
    datasets: [
      {
        label: 'Study hrs',
        data: analytics.map((a) => a.studyHours || 0),
        borderColor: '#3b82f6',
        tension: 0.4,
      },
      {
        label: 'Work hrs',
        data: analytics.map((a) => a.workHours || 0),
        borderColor: '#a78bfa',
        tension: 0.4,
      },
    ],
  };

  const mixData = {
    labels: ['Completed', 'Missed'],
    datasets: [
      {
        data: [totals.tasksCompleted || 0, totals.tasksMissed || 0],
        backgroundColor: ['#34d399', '#fb7185'],
        borderWidth: 0,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl">Analytics</h1>
        <p className="mt-2 text-slate-400">Weekly productivity, focus, and monthly trends.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Study Hours', value: totals.studyHours ?? 0 },
          { label: 'Work Hours', value: totals.workHours ?? 0 },
          { label: 'Exercise (min)', value: totals.exerciseMinutes ?? 0 },
          { label: 'Focus Score', value: totals.avgFocus ?? 0 },
          { label: 'Streak', value: totals.streak ?? 0 },
          { label: 'Productivity', value: totals.productivityScore ?? 0 },
        ].map((s) => (
          <GlassCard key={s.label} className="!p-4">
            <p className="text-xs uppercase tracking-wider text-slate-500">{s.label}</p>
            <p className="mt-2 text-3xl font-semibold">{s.value}</p>
          </GlassCard>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
          <h2 className="mb-4 font-semibold">Task Completion</h2>
          <Bar
            data={completionData}
            options={{
              responsive: true,
              plugins: { legend: { display: false } },
              scales: {
                x: { ticks: { color: '#94a3b8', maxTicksLimit: 8 }, grid: { display: false } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.04)' } },
              },
            }}
          />
        </GlassCard>
        <GlassCard>
          <h2 className="mb-4 font-semibold">Completed vs Missed</h2>
          <Doughnut
            data={mixData}
            options={{ plugins: { legend: { labels: { color: '#94a3b8' } } } }}
          />
        </GlassCard>
      </div>

      <GlassCard>
        <h2 className="mb-4 font-semibold">Study & Work Hours</h2>
        <Line
          data={hoursData}
          options={{
            responsive: true,
            plugins: { legend: { labels: { color: '#94a3b8' } } },
            scales: {
              x: { ticks: { color: '#94a3b8', maxTicksLimit: 10 }, grid: { display: false } },
              y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.04)' } },
            },
          }}
        />
      </GlassCard>
    </div>
  );
}
