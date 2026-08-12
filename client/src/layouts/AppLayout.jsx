import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import {
  FiHome,
  FiMessageCircle,
  FiCalendar,
  FiBarChart2,
  FiUser,
  FiSettings,
  FiZap,
  FiBell,
  FiLogOut,
  FiMenu,
  FiX,
  FiClock,
  FiMoon,
} from 'react-icons/fi';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { notificationService } from '../services';
import { useSocket } from '../hooks/useSocket';

const links = [
  { to: '/app', label: 'Dashboard', icon: FiHome, end: true },
  { to: '/app/generate', label: 'AI Schedule', icon: FiZap },
  { to: '/app/mentor', label: 'AI Mentor', icon: FiMessageCircle },
  { to: '/app/timeline', label: 'Timeline', icon: FiClock },
  { to: '/app/analytics', label: 'Analytics', icon: FiBarChart2 },
  { to: '/app/calendar', label: 'Calendar', icon: FiCalendar },
  { to: '/app/review', label: 'Night Review', icon: FiMoon },
  { to: '/app/notifications', label: 'Alerts', icon: FiBell },
  { to: '/app/profile', label: 'Profile', icon: FiUser },
  { to: '/app/settings', label: 'Settings', icon: FiSettings },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  const refreshUnread = async () => {
    try {
      const { data } = await notificationService.get();
      setUnread(data.unread || 0);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    refreshUnread();
  }, []);

  useSocket(() => refreshUnread());

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const NavItems = () => (
    <>
      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition ${
              isActive
                ? 'bg-indigo-500/20 text-indigo-200'
                : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
            }`
          }
        >
          <Icon size={18} />
          <span className="flex-1">{label}</span>
          {label === 'Alerts' && unread > 0 ? (
            <span className="rounded-full bg-rose-500 px-1.5 text-[10px] text-white">{unread}</span>
          ) : null}
        </NavLink>
      ))}
    </>
  );

  return (
    <div className="relative min-h-screen">
      <div className="animated-bg" />
      <div className="mx-auto flex min-h-screen max-w-7xl gap-6 px-4 py-4 lg:px-6">
        {/* Desktop sidebar */}
        <aside className="glass-strong sticky top-4 hidden h-[calc(100vh-2rem)] w-64 shrink-0 flex-col rounded-[28px] p-4 lg:flex">
          <Link to="/app" className="mb-6 flex items-center gap-2 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
              <FiZap />
            </div>
            <div>
              <p className="font-semibold leading-tight">Mentor AI</p>
              <p className="text-[10px] text-slate-500">Productivity Coach</p>
            </div>
          </Link>
          <nav className="flex-1 space-y-1 overflow-y-auto">
            <NavItems />
          </nav>
          <div className="mt-4 space-y-2 border-t border-white/5 pt-4">
            <button
              onClick={toggleTheme}
              className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-slate-400 hover:bg-white/5"
            >
              {darkMode ? 'Light mode' : 'Dark mode'}
            </button>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-rose-300 hover:bg-rose-500/10"
            >
              <FiLogOut /> Logout
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Floating top bar */}
          <header className="glass-strong sticky top-4 z-30 mb-6 flex items-center justify-between rounded-[24px] px-4 py-3">
            <div className="flex items-center gap-3">
              <button
                className="rounded-xl p-2 text-slate-300 hover:bg-white/5 lg:hidden"
                onClick={() => setOpen(true)}
              >
                <FiMenu size={20} />
              </button>
              <div>
                <p className="text-sm text-slate-400">Welcome back</p>
                <p className="font-medium">{user?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/app/notifications')}
                className="relative rounded-xl p-2 text-slate-300 hover:bg-white/5"
              >
                <FiBell size={18} />
                {unread > 0 ? (
                  <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-rose-400" />
                ) : null}
              </button>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold">
                {user?.name?.[0]?.toUpperCase() || 'M'}
              </div>
            </div>
          </header>

          <main className="pb-10">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Mobile drawer */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="glass-strong absolute left-0 top-0 flex h-full w-72 flex-col p-4">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-semibold">Mentor AI</p>
              <button onClick={() => setOpen(false)} className="rounded-xl p-2 hover:bg-white/5">
                <FiX />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto">
              <NavItems />
            </nav>
            <button
              onClick={handleLogout}
              className="mt-4 flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-rose-300"
            >
              <FiLogOut /> Logout
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
