import { useState } from 'react';
import toast from 'react-hot-toast';
import GlassCard from '../../components/ui/GlassCard';
import Textarea from '../../components/ui/Textarea';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { aiService } from '../../services';

export default function DailyReview() {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [form, setForm] = useState({
    completedGoals: true,
    dayRating: '',
    productivityRating: 7,
    distractions: '',
    notes: '',
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await aiService.dailyReview(form);
      setReport(data.report);
      toast.success('Review complete');
    } catch {
      toast.error('Review failed');
    } finally {
      setLoading(false);
    }
  };

  const planTomorrow = async () => {
    setLoading(true);
    try {
      await aiService.tomorrowPlan({});
      toast.success("Tomorrow's plan ready");
    } catch {
      toast.error('Could not create tomorrow plan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-4xl">Mentor Review</h1>
        <p className="mt-2 text-slate-400">Every night — reflect, learn, and improve tomorrow.</p>
      </div>

      <GlassCard>
        <form onSubmit={onSubmit} className="space-y-4">
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={form.completedGoals}
              onChange={(e) => setForm({ ...form, completedGoals: e.target.checked })}
            />
            Did you complete your goals?
          </label>
          <Textarea
            label="How was your day?"
            rows={3}
            value={form.dayRating}
            onChange={(e) => setForm({ ...form, dayRating: e.target.value })}
          />
          <Input
            label="How productive were you? (1–10)"
            type="number"
            min={1}
            max={10}
            value={form.productivityRating}
            onChange={(e) => setForm({ ...form, productivityRating: Number(e.target.value) })}
          />
          <Textarea
            label="What distracted you?"
            rows={2}
            value={form.distractions}
            onChange={(e) => setForm({ ...form, distractions: e.target.value })}
          />
          <Textarea
            label="Anything else?"
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <Button type="submit" loading={loading} className="w-full">
            Get AI Review
          </Button>
        </form>
      </GlassCard>

      {report ? (
        <GlassCard className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500">Analysis</p>
            <p className="mt-2 text-slate-200">{report.aiAnalysis}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500">Tomorrow&apos;s Plan</p>
            <p className="mt-2 text-slate-200">{report.tomorrowPlan}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500">Improvements</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-300">
              {(report.improvements || []).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <p className="rounded-2xl bg-indigo-500/10 p-4 text-indigo-100">{report.motivation}</p>
          <Button onClick={planTomorrow} loading={loading} variant="secondary" className="w-full">
            Generate Tomorrow&apos;s Schedule
          </Button>
        </GlassCard>
      ) : null}
    </div>
  );
}
