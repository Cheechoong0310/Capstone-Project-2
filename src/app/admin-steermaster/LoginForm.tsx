"use client";

import { Loader2 } from 'lucide-react';
import { useFormStatus } from 'react-dom';

function LoginField({
  label,
  name,
  type,
}: {
  label: string;
  name: string;
  type: string;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
        {label}
      </span>
      <input
        name={name}
        type={type}
        required
        className="h-11 rounded-xl border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-950 outline-none transition focus:border-steer-red"
      />
    </label>
  );
}

function LoginButton() {
  const { pending } = useFormStatus();

  return (
    <button
      disabled={pending}
      className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-steer-red px-5 py-3 text-sm font-semibold text-white transition hover:bg-steer-red-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
    >
      {pending && <Loader2 size={15} className="animate-spin" />}
      {pending ? 'Logging in' : 'Login'}
    </button>
  );
}

export default function LoginForm({
  action,
}: {
  action: (formData: FormData) => void | Promise<void>;
}) {
  return (
    <form action={action} className="grid gap-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-[0_20px_50px_-35px_rgba(39,39,42,0.45)]">
      <LoginField label="Email" name="email" type="email" />
      <LoginField label="Password" name="password" type="password" />
      <LoginButton />
    </form>
  );
}
