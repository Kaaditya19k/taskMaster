import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import GlassCard from '../../components/ui/GlassCard';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import Loader from '../../components/ui/Loader';
import { userService } from '../../services';
import { useAuth } from '../../context/AuthContext';

export default function Profile() {
  const { updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await userService.getProfile();
        setForm(data.user);
      } catch {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const onChange = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await userService.updateProfile(form);
      updateUser(data.user);
      toast.success('Profile saved');
    } catch {
      toast.error('Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-4xl">Profile</h1>
        <p className="mt-2 text-slate-400">Help Mentor AI understand how you work.</p>
      </div>

      <GlassCard>
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-2xl font-semibold">
            {form.name?.[0]?.toUpperCase() || 'M'}
          </div>
          <div>
            <p className="text-lg font-medium">{form.name}</p>
            <p className="text-sm text-slate-400">{form.email}</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          <Input label="Name" value={form.name || ''} onChange={(e) => onChange('name', e.target.value)} />
          <Input label="Age" type="number" value={form.age || ''} onChange={(e) => onChange('age', Number(e.target.value))} />
          <Input label="Occupation" value={form.occupation || ''} onChange={(e) => onChange('occupation', e.target.value)} />
          <Input label="Avatar URL" value={form.avatar || ''} onChange={(e) => onChange('avatar', e.target.value)} />
          <Input label="Working Hours" value={form.workingHours || ''} onChange={(e) => onChange('workingHours', e.target.value)} />
          <Input label="Study Hours" value={form.studyHours || ''} onChange={(e) => onChange('studyHours', e.target.value)} />
          <Input label="Wake Time" type="time" value={form.wakeTime || '06:00'} onChange={(e) => onChange('wakeTime', e.target.value)} />
          <Input label="Sleep Time" type="time" value={form.sleepTime || '23:00'} onChange={(e) => onChange('sleepTime', e.target.value)} />
          <Textarea className="sm:col-span-2" label="Goals" rows={2} value={form.goals || ''} onChange={(e) => onChange('goals', e.target.value)} />
          <Input label="Weekly Goal" value={form.weeklyGoal || ''} onChange={(e) => onChange('weeklyGoal', e.target.value)} />
          <Input label="Monthly Goal" value={form.monthlyGoal || ''} onChange={(e) => onChange('monthlyGoal', e.target.value)} />
          <Button type="submit" loading={saving} className="sm:col-span-2">
            Save Profile
          </Button>
        </form>
      </GlassCard>
    </div>
  );
}
