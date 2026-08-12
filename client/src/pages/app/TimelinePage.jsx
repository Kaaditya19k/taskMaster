import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import GlassCard from '../../components/ui/GlassCard';
import Timeline from '../../components/tasks/Timeline';
import TaskCard from '../../components/tasks/TaskCard';
import RescheduleModal from '../../components/tasks/RescheduleModal';
import Loader from '../../components/ui/Loader';
import Button from '../../components/ui/Button';
import { aiService, taskService } from '../../services';

export default function TimelinePage() {
  const [tasks, setTasks] = useState([]);
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('timeline');
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);

  const load = async () => {
    try {
      const { data } = await aiService.getSchedule();
      setSchedule(data.schedule);
      setTasks(data.tasks || []);
    } catch {
      toast.error('Failed to load timeline');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const mutateTask = async (action, task) => {
    try {
      if (action === 'complete') await taskService.complete(task._id);
      if (action === 'skip') await taskService.skip(task._id);
      if (action === 'missed') await taskService.missed(task._id);
      load();
    } catch {
      toast.error('Update failed');
    }
  };

  const handleReschedule = async (form) => {
    setRescheduling(true);
    try {
      const { data } = await aiService.reschedule(form);
      setTasks(data.tasks || []);
      toast.success('Rescheduled');
      setRescheduleOpen(false);
    } catch {
      toast.error('Reschedule failed');
    } finally {
      setRescheduling(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl">Daily Timeline</h1>
          <p className="mt-2 text-slate-400">{schedule?.summary || 'Your day at a glance.'}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={view === 'timeline' ? 'primary' : 'secondary'}
            onClick={() => setView('timeline')}
          >
            Timeline
          </Button>
          <Button
            variant={view === 'cards' ? 'primary' : 'secondary'}
            onClick={() => setView('cards')}
          >
            Cards
          </Button>
          <Button variant="ghost" onClick={() => setRescheduleOpen(true)}>
            I have another plan
          </Button>
        </div>
      </div>

      {schedule?.motivation ? (
        <GlassCard className="!py-4 text-indigo-100">{schedule.motivation}</GlassCard>
      ) : null}

      {view === 'timeline' ? (
        <Timeline tasks={tasks} />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onComplete={(t) => mutateTask('complete', t)}
              onSkip={(t) => mutateTask('skip', t)}
              onMissed={(t) => mutateTask('missed', t)}
              onReschedule={() => setRescheduleOpen(true)}
            />
          ))}
        </div>
      )}

      <RescheduleModal
        open={rescheduleOpen}
        onClose={() => setRescheduleOpen(false)}
        onSubmit={handleReschedule}
        loading={rescheduling}
      />
    </div>
  );
}
