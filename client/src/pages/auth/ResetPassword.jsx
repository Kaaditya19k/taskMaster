import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import GlassCard from '../../components/ui/GlassCard';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { authService } from '../../services';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const token = params.get('token') || '';

  const onSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) return toast.error('Min 6 characters');
    if (password !== confirm) return toast.error('Passwords must match');
    setLoading(true);
    try {
      await authService.resetPassword({ token, password });
      toast.success('Password updated');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassCard>
      <h1 className="text-2xl font-semibold">Reset password</h1>
      <p className="mt-1 text-sm text-slate-400">Choose a new password for your account.</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Input
          label="New password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Input
          label="Confirm password"
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <Button type="submit" loading={loading} className="w-full" disabled={!token}>
          Update password
        </Button>
      </form>
      {!token ? <p className="mt-3 text-sm text-rose-400">Missing reset token.</p> : null}
      <p className="mt-4 text-center text-sm">
        <Link to="/login" className="text-indigo-300">
          Back to login
        </Link>
      </p>
    </GlassCard>
  );
}
