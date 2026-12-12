import type { Metadata } from 'next';
import { LoginForm } from './login-form';

export const metadata: Metadata = {
  title: 'Admin — Monivia',
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-xl font-bold text-primary">Monivia Admin</h1>
        <p className="mt-1 text-sm text-slate-500">Accedi per gestire le pratiche e i contatti.</p>
        <LoginForm />
      </div>
    </div>
  );
}
