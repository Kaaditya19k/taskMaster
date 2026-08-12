export default function Textarea({ label, className = '', ...props }) {
  return (
    <label className={`block space-y-1.5 ${className}`}>
      {label ? <span className="text-sm text-slate-400">{label}</span> : null}
      <textarea
        className="w-full resize-none rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition placeholder:text-slate-500 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-500/20"
        {...props}
      />
    </label>
  );
}
