import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';

const SUBJECTS = ['General', 'Content correction', 'DMCA / takedown', 'Bug report', 'Account & privacy'];

const FIELD =
  'w-full rounded-none border-0 border-b border-white/15 bg-transparent px-0 py-2 text-[14px] not-italic tracking-[-0.02em] text-zinc-100 outline-none transition-colors placeholder:text-zinc-600 focus:border-white/60';
const LABEL = 'text-caption-label text-zinc-500';

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', subject: 'General', message: '' });
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (state === 'sending') return;
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Name, email and message are required.');
      return;
    }
    setError('');
    setState('sending');
    try {
      await base44.entities.ContactMessage.create({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject,
        message: form.message.trim(),
      });
      setForm({ name: '', email: '', subject: 'General', message: '' });
      setState('sent');
    } catch (err) {
      setState('idle');
      setError('That did not send. Please try again in a moment.');
    }
  };

  if (state === 'sent') {
    return (
      <div className="border border-white/10 p-6">
        <p className="text-caption-plain not-italic text-zinc-200">Thank you &mdash; your message is with us.</p>
        <p className="mt-2">
          We read everything that arrives and reply to the address you gave, usually within two working days.
        </p>
        <button
          type="button"
          onClick={() => setState('idle')}
          className="mt-5 rounded-full border border-zinc-600 px-5 py-2 text-caption-plain not-italic text-zinc-300 transition-colors hover:border-white hover:text-white"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-7">
      <div className="grid gap-7 sm:grid-cols-2">
        <label className="block">
          <span className={LABEL}>Your name</span>
          <input type="text" value={form.name} onChange={set('name')} placeholder="Ada Lovelace" className={`${FIELD} mt-2`} />
        </label>
        <label className="block">
          <span className={LABEL}>Email</span>
          <input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" className={`${FIELD} mt-2`} />
        </label>
      </div>

      <label className="block">
        <span className={LABEL}>Subject</span>
        <select value={form.subject} onChange={set('subject')} className={`${FIELD} mt-2 cursor-pointer`}>
          {SUBJECTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className={LABEL}>Message</span>
        <textarea
          value={form.message}
          onChange={set('message')}
          rows={6}
          placeholder="Tell us what you need."
          className={`${FIELD} mt-2 resize-y`}
        />
      </label>

      {error && <p className="text-caption-italic text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={state === 'sending'}
        className="rounded-full bg-white px-7 py-2.5 text-caption-plain not-italic text-black transition-opacity hover:opacity-85 disabled:opacity-50"
      >
        {state === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}