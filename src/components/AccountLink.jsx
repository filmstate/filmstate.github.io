import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

export default function AccountLink() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const to = user ? '/vault' : '/login';
  const active = pathname === '/vault';

  return (
    <Link
      to={to}
      aria-label={user ? 'Account' : 'Login'}
      className={`flex h-6 translate-y-[1px] items-center px-1 pb-1 transition-colors ${active ? 'text-white' : 'text-zinc-500 hover:text-white'}`}
    >
      <User className="w-4 h-4" strokeWidth={1.5} />
    </Link>
  );
}