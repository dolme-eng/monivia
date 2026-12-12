'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { getCsrfToken } from '@/lib/csrf-client';

export function AdminHeaderActions() {
  const pathname = usePathname();
  const onLoginPage = pathname === '/admin/login';

  async function logout() {
    try {
      const csrfToken = await getCsrfToken();
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { 'x-csrf-token': csrfToken },
      });
    } finally {
      window.location.assign('/admin/login');
    }
  }

  return (
    <div className="flex items-center gap-4">
      <Link href="/" className="text-xs font-bold text-slate-400 hover:text-slate-600">
        Torna al sito
      </Link>
      {!onLoginPage && (
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700"
        >
          <LogOut size={14} />
          Esci
        </button>
      )}
    </div>
  );
}
