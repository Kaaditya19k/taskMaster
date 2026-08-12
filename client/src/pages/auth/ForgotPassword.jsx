import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import GlassCard from '../../components/ui/GlassCard';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { authService } from '../../services';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authService.forgotPassword(email);
      setSent(data);
      toast.success(data.message || 'Reset email sent');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassCard>
      <h1 className="text-2xl font-semibold">Forgot password</h1>
      <p className="mt-1 text-sm text-slate-400">We’ll send a reset link to your email.</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Input
          label="Email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button type="submit" loading={loading} className="w-full">
          Send reset link
        </Button>
      </form>
      {sent?.resetUrl ? (
        <p className="mt-4 break-all rounded-2xl bg-white/5 p-3 text-xs text-slate-400">
          Dev reset link: <Link to={`/reset-password?token=${sent.resetToken}`} className="text-indigo-300">{sent.resetUrl}</Link>
        </p>
      ) : null}
      <p className="mt-4 text-center text-sm">
        <Link to="/login" className="text-indigo-300">
          Back to login
        </Link>
      </p>
    </GlassCard>
  );
}
