import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiZap,
  FiMessageCircle,
  FiBarChart2,
  FiBell,
  FiRefreshCw,
  FiActivity,
  FiClock,
  FiTrendingUp,
  FiGithub,
  FiLinkedin,
  FiMail,
  FiArrowRight,
} from 'react-icons/fi';
import Button from '../components/ui/Button';

const features = [
  { icon: FiZap, title: 'AI Schedule Generator', desc: 'Describe your day naturally. Get a balanced plan in seconds.' },
  { icon: FiRefreshCw, title: 'Smart Rearrangement', desc: 'Life changes — your schedule adapts without losing progress.' },
  { icon: FiMessageCircle, title: 'Mentor Chat', desc: 'A coach that encourages, warns, and celebrates with you.' },
  { icon: FiBarChart2, title: 'Daily Analytics', desc: 'See focus, completion, and patterns that actually matter.' },
  { icon: FiBell, title: 'Reminder System', desc: 'Browser, email, and live alerts before every commitment.' },
  { icon: FiTrendingUp, title: 'Productivity Reports', desc: 'Weekly and monthly insights to improve tomorrow.' },
  { icon: FiActivity, title: 'Habit Tracking', desc: 'Build streaks that make consistency feel inevitable.' },
  { icon: FiClock, title: 'Dynamic Time Planning', desc: 'Protect deep work while leaving room for rest and life.' },
];

const steps = [
  'Tell AI about your day',
  'AI understands your routine',
  'Creates optimized schedule',
  'Sends reminders',
  'Tracks completion',
  'Improves tomorrow',
];

const stack = ['React', 'Node', 'Express', 'MongoDB', 'OpenAI', 'TailwindCSS', 'JWT'];

export default function Landing() {
  return (
    <div className="relative overflow-hidden">
      <div className="animated-bg" />

      {/* Floating nav */}
      <nav className="glass-strong fixed left-1/2 top-4 z-40 flex w-[min(1100px,92vw)] -translate-x-1/2 items-center justify-between rounded-full px-5 py-3 shadow-2xl">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-300">
            <FiZap size={16} />
          </span>
          Mentor AI
        </Link>
        <div className="hidden items-center gap-6 text-sm text-slate-400 md:flex">
          <a href="#features" className="hover:text-white">Features</a>
          <a href="#how" className="hover:text-white">How it works</a>
          <a href="#stack" className="hover:text-white">Stack</a>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/login">
            <Button variant="ghost" className="!rounded-full !px-4">Login</Button>
          </Link>
          <Link to="/signup">
            <Button className="!rounded-full !px-4">Get Started</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-4 pb-20 pt-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="space-y-6"
        >
          <p className="text-sm uppercase tracking-[0.25em] text-indigo-300/80">Mentor AI</p>
          <h1 className="font-display text-5xl leading-[1.05] text-white md:text-7xl">
            Your AI Mentor For Every Day
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-slate-400 md:text-xl">
            Tell your plans naturally. AI builds your day, reminds you, motivates you, and adapts when life changes.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/signup">
              <Button className="!px-7 !py-3">
                Get Started <FiArrowRight />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary" className="!px-7 !py-3">
                Login
              </Button>
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.8 }}
          className="glass mt-16 w-full max-w-3xl rounded-[32px] p-6 text-left shadow-2xl"
        >
          <p className="mb-3 text-xs uppercase tracking-widest text-slate-500">Talk like this</p>
          <p className="text-slate-300">
            “I have college from 10 to 3. Gym at 7. Need to study DSA. Need 2 hours for React. Need one hour for family.
            I usually wake up at 6. Sleep at 11.”
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm text-indigo-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-400" />
            AI is crafting your perfect day…
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-24">
        <div className="mb-12 text-center">
          <h2 className="font-display text-4xl md:text-5xl">Built to coach, not just list</h2>
          <p className="mt-3 text-slate-400">Everything a premium productivity mentor needs — in one place.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="glass rounded-3xl p-5 hover:bg-white/[0.06]"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300">
                <f.icon size={20} />
              </div>
              <h3 className="font-medium">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-400">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-4xl px-4 py-24">
        <div className="mb-12 text-center">
          <h2 className="font-display text-4xl md:text-5xl">How it works</h2>
          <p className="mt-3 text-slate-400">From a messy day to a clear plan — in six calm steps.</p>
        </div>
        <div className="space-y-3">
          {steps.map((step, i) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="glass flex items-center gap-4 rounded-2xl px-5 py-4"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-semibold text-indigo-200">
                {i + 1}
              </span>
              <p className="font-medium">{step}</p>
              {i < steps.length - 1 ? (
                <span className="ml-auto hidden text-slate-600 md:block">↓</span>
              ) : null}
            </motion.div>
          ))}
        </div>
      </section>

      {/* Tech stack */}
      <section id="stack" className="mx-auto max-w-5xl px-4 py-24">
        <div className="mb-12 text-center">
          <h2 className="font-display text-4xl md:text-5xl">Tech stack</h2>
          <p className="mt-3 text-slate-400">Modern, scalable, production-ready foundations.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-7">
          {stack.map((item) => (
            <div key={item} className="glass rounded-2xl px-3 py-6 text-center text-sm font-medium">
              {item}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-4 py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
          <div>
            <p className="font-semibold">Mentor AI</p>
            <p className="text-sm text-slate-500">Your personal productivity coach.</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5 text-sm text-slate-400">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-white">
              <FiGithub /> GitHub
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-white">
              <FiLinkedin /> LinkedIn
            </a>
            <a href="mailto:hello@mentorai.app" className="flex items-center gap-1.5 hover:text-white">
              <FiMail /> Contact
            </a>
            <Link to="/privacy" className="hover:text-white">Privacy</Link>
            <Link to="/terms" className="hover:text-white">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
