import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { FiSend } from 'react-icons/fi';
import GlassCard from '../../components/ui/GlassCard';
import Button from '../../components/ui/Button';
import Loader from '../../components/ui/Loader';
import { aiService } from '../../services';
import { useAuth } from '../../context/AuthContext';

export default function MentorChat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await aiService.chatHistory();
        setMessages(data.messages || []);
      } catch {
        toast.error('Could not load chat');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const send = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const content = input.trim();
    setInput('');
    setMessages((m) => [...m, { role: 'user', content, _id: Date.now() }]);
    setSending(true);
    try {
      const { data } = await aiService.chat(content);
      setMessages((m) => [...m, data.message]);
    } catch {
      toast.error('Mentor is unavailable right now');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Loader label="Opening mentor room…" />;

  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-3xl flex-col">
      <div className="mb-4">
        <h1 className="font-display text-4xl">AI Mentor</h1>
        <p className="mt-1 text-slate-400">
          Coach · Planner · Friend — here for {user?.name?.split(' ')[0] || 'you'}.
        </p>
      </div>

      <GlassCard className="flex min-h-0 flex-1 flex-col !p-0 overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {!messages.length ? (
            <div className="rounded-2xl bg-indigo-500/10 p-5 text-sm text-indigo-100">
              Hey. Tell me how your day looks, what feels heavy, or what you want to improve.
              I&apos;ll help you plan, protect your energy, and celebrate the wins.
            </div>
          ) : null}
          {messages.map((m) => (
            <div
              key={m._id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'rounded-br-md bg-indigo-500 text-white'
                    : 'rounded-bl-md bg-white/5 text-slate-200'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {sending ? (
            <div className="flex justify-start">
              <div className="rounded-3xl rounded-bl-md bg-white/5 px-4 py-3 text-sm text-slate-400">
                Mentor is thinking…
              </div>
            </div>
          ) : null}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={send} className="flex gap-2 border-t border-white/5 p-4">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Share what’s on your mind…"
            className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-indigo-400/40"
          />
          <Button type="submit" loading={sending} className="!px-4">
            <FiSend />
          </Button>
        </form>
      </GlassCard>
    </div>
  );
}
