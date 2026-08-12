import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import GlassCard from '../../components/ui/GlassCard';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import Timeline from '../../components/tasks/Timeline';
import { aiService } from '../../services';
import { useAuth } from '../../context/AuthContext';

const fields = [
  ['wakeTime', 'Wake up time', 'time'],
  ['sleepTime', 'Sleep time', 'time'],
  ['busyHours', 'Busy hours', 'text'],
  ['freeHours', 'Free hours', 'text'],
  ['meetings', 'Meetings', 'text'],
  ['classes', 'Classes', 'text'],
  ['work', 'Work', 'text'],
  ['exercise', 'Exercise', 'text'],
  ['study', 'Study', 'text'],
  ['entertainment', 'Entertainment', 'text'],
];

export default function GenerateSchedule() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [form, setForm] = useState({
    wakeTime: user?.wakeTime || '06:00',
    sleepTime: user?.sleepTime || '23:00',
    busyHours: '',
    freeHours: '',
    meetings: '',
    classes: '',
    work: '',
    exercise: '',
    study: '',
    entertainment: '',
    extraNotes: '',
    notes: '',
  });

  const onChange = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await aiService.generateSchedule(form);
      setResult(data);
      toast.success('Schedule generated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl">AI Schedule Generator</h1>
        <p className="mt-2 text-slate-400">
          Fill details or just talk naturally — Mentor AI will craft your day.
        </p>
      </div>

      <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="space-y-4">
          <h2 className="font-semibold">Preferences</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map(([key, label, type]) => (
              <Input
                key={key}
                label={label}
                type={type}
                placeholder={type === 'text' ? `e.g. ${label.toLowerCase()}` : undefined}
                value={form[key]}
                onChange={(e) => onChange(key, e.target.value)}
              />
            ))}
          </div>
          <Textarea
            label="Extra notes"
            rows={3}
            value={form.extraNotes}
            onChange={(e) => onChange('extraNotes', e.target.value)}
          />
        </GlassCard>

        <GlassCard className="flex flex-col space-y-4">
          <h2 className="font-semibold">Talk to AI</h2>
          <Textarea
            label="Describe your day naturally"
            rows={14}
            className="flex-1"
            placeholder={`I have exams in two weeks.\nNeed to prepare DBMS.\nNeed gym.\nNeed one hour gaming.\nNeed time with family.`}
            value={form.notes}
            onChange={(e) => onChange('notes', e.target.value)}
          />
          <Button type="submit" loading={loading} className="w-full !py-3">
            Generate Schedule
          </Button>
        </GlassCard>
      </form>

      {result ? (
        <GlassCard>
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Your schedule</h2>
              <p className="mt-1 text-sm text-slate-400">{result.summary}</p>
              <p className="mt-2 text-sm text-indigo-200">{result.motivation}</p>
            </div>
            <Button variant="secondary" onClick={() => navigate('/app/timeline')}>
              Open Timeline
            </Button>
          </div>
          <Timeline tasks={result.schedule?.tasks || []} />
        </GlassCard>
      ) : null}
    </div>
  );
}
