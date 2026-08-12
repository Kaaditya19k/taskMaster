import { Link, Outlet } from 'react-router-dom';
import { FiZap } from 'react-icons/fi';

export default function AuthLayout() {
  return (
    <div className="relative min-h-screen">
      <div className="animated-bg" />
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-300">
            <FiZap />
          </div>
          <span className="text-xl font-semibold">Mentor AI</span>
        </Link>
        <Outlet />
      </div>
    </div>
  );
}
