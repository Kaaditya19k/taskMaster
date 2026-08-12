import { useState } from 'react';
import Textarea from '../ui/Textarea';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Modal from '../ui/Modal';

export default function RescheduleModal({ open, onClose, onSubmit, loading }) {
  const [form, setForm] = useState({
    whatHappened: '',
    duration: 60,
    title: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmit(form);
    setForm({ whatHappened: '', duration: 60, title: '' });
  };

  return (
    <Modal open={open} onClose={onClose} title="I have another plan">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Textarea
          label="What happened?"
          rows={3}
          required
          placeholder="Friend called, unexpected meeting, feeling tired…"
          value={form.whatHappened}
          onChange={(e) => setForm({ ...form, whatHappened: e.target.value })}
        />
        <Input
          label="New event title"
          placeholder="Coffee with friend"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <Input
          label="How much time will it take? (minutes)"
          type="number"
          min={5}
          value={form.duration}
          onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Rebuild Schedule
          </Button>
        </div>
      </form>
    </Modal>
  );
}
