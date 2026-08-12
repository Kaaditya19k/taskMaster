export const greetingForHour = (hour = new Date().getHours()) => {
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  if (hour < 21) return 'Good Evening';
  return 'Good Night';
};

export const MOTIVATION_QUOTES = [
  'Small consistent steps beat rare heroic leaps.',
  'Protect your focus like it’s your most valuable asset — because it is.',
  'You don’t rise to your goals. You fall to your systems.',
  'Done is the fuel for tomorrow’s confidence.',
  'Rest is part of the plan, not a failure of discipline.',
  'One deep-work block can redefine your entire day.',
];

export const randomQuote = () =>
  MOTIVATION_QUOTES[Math.floor(Math.random() * MOTIVATION_QUOTES.length)];

export const formatDateLabel = (date = new Date()) =>
  date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

export const priorityColor = (priority) => {
  switch (priority) {
    case 'Critical':
      return 'text-rose-400 bg-rose-500/10';
    case 'High':
      return 'text-orange-400 bg-orange-500/10';
    case 'Medium':
      return 'text-indigo-400 bg-indigo-500/10';
    default:
      return 'text-slate-400 bg-slate-500/10';
  }
};

export const statusColor = (status) => {
  switch (status) {
    case 'completed':
      return 'text-emerald-400';
    case 'missed':
      return 'text-rose-400';
    case 'skipped':
      return 'text-amber-400';
    default:
      return 'text-slate-300';
  }
};
