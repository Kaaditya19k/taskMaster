import { Link } from 'react-router-dom';
import GlassCard from '../components/ui/GlassCard';

export function Privacy() {
  return (
    <div className="relative min-h-screen px-4 py-16">
      <div className="animated-bg" />
      <GlassCard className="mx-auto max-w-2xl space-y-4">
        <Link to="/" className="text-sm text-indigo-300">
          ← Back
        </Link>
        <h1 className="font-display text-4xl">Privacy</h1>
        <p className="text-slate-400">
          Mentor AI stores your account, schedules, and chat messages to provide personalized
          coaching. We never sell your data. OpenAI requests are sent only when generating schedules
          or mentor replies. You can delete your account anytime from Settings.
        </p>
      </GlassCard>
    </div>
  );
}

export function Terms() {
  return (
    <div className="relative min-h-screen px-4 py-16">
      <div className="animated-bg" />
      <GlassCard className="mx-auto max-w-2xl space-y-4">
        <Link to="/" className="text-sm text-indigo-300">
          ← Back
        </Link>
        <h1 className="font-display text-4xl">Terms</h1>
        <p className="text-slate-400">
          Mentor AI is a productivity coaching tool. Schedules and advice are suggestions, not
          medical or professional guarantees. Use responsibly and take breaks when you need them.
        </p>
      </GlassCard>
    </div>
  );
}
