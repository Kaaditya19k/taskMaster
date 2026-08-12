import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import GlassCard from '../../components/ui/GlassCard';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { userService } from '../../services';

export default function Settings() {
  const { user, logout, updateUser } = useAuth();
  const { darkMode, setDarkMode } = useTheme();
  const navigate = useNavigate();
  const [settings, setSettings] = useState(
    user?.settings || {
      darkMode: true,
      notifications: true,
      emailReminders: true,
      reminderMinutes: [15, 5, 0],
    }
  );
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const { data } = await userService.updateProfile({
        settings: { ...settings, darkMode },
      });
      updateUser(data.user);
      toast.success('Settings saved');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const deleteAccount = async () => {
    if (!window.confirm('Delete your account permanently?')) return;
    try {
      await userService.deleteAccount();
      await logout();
      navigate('/');
    } catch {
      toast.error('Could not delete account');
    }
  };

  const toggle = (key) => setSettings((s) => ({ ...s, [key]: !s[key] }));

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="font-display text-4xl">Settings</h1>
        <p className="mt-2 text-slate-400">Theme, reminders, and account controls.</p>
      </div>

      <GlassCard className="space-y-4">
        {[
          {
            label: 'Dark Mode',
            desc: 'Premium dark glass interface',
            value: darkMode,
            onChange: () => setDarkMode(!darkMode),
          },
          {
            label: 'Notifications',
            desc: 'Browser & live socket reminders',
            value: settings.notifications,
            onChange: () => toggle('notifications'),
          },
          {
            label: 'Email Reminders',
            desc: 'Get reminders in your inbox',
            value: settings.emailReminders,
            onChange: () => toggle('emailReminders'),
          },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between gap-4">
            <div>
              <p className="font-medium">{item.label}</p>
              <p className="text-sm text-slate-400">{item.desc}</p>
            </div>
            <button
              onClick={item.onChange}
              className={`relative h-7 w-12 rounded-full transition ${
                item.value ? 'bg-indigo-500' : 'bg-white/10'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                  item.value ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>
        ))}

        <div>
          <p className="font-medium">Reminder times</p>
          <p className="text-sm text-slate-400">15 min · 5 min · at task time</p>
        </div>

        <Button onClick={save} loading={saving} className="w-full">
          Save settings
        </Button>
      </GlassCard>

      <GlassCard className="space-y-3">
        <Button
          variant="secondary"
          className="w-full"
          onClick={async () => {
            await logout();
            navigate('/');
          }}
        >
          Logout
        </Button>
        <Button variant="danger" className="w-full" onClick={deleteAccount}>
          Delete Account
        </Button>
      </GlassCard>
    </div>
  );
}
