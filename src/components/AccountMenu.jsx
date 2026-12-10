import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, User } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { STATIC_MODE } from '@/lib/staticMode';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const AVATAR = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-caption-label text-zinc-200';
const RAINBOW = 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fb923c, #facc15, #4ade80, #22d3ee)';

function initial(user) {
  return (user?.full_name || user?.email || '?').trim().charAt(0).toUpperCase();
}

/**
 * Header identity control: an initials avatar that opens a frosted menu with the
 * signed-in identity, a link to the calibration page and log out. Falls back to a
 * plain login link when nobody is signed in.
 */
export default function AccountMenu({ variant = 'avatar' }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const active = pathname === '/watchlist';

  // A static host cannot sign anyone in, so the control is simply absent there.
  if (STATIC_MODE) return null;

  if (!user) {
    return (
      <Link
        to="/login"
        aria-label="Login"
        className="flex h-6 translate-y-[1px] items-center px-1 pb-1 text-zinc-500 transition-colors hover:text-white"
      >
        <User className="h-4 w-4" strokeWidth={1.5} />
      </Link>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Account menu"
          className={
            variant === 'text'
              ? 'text-title-notch text-zinc-500 transition-colors hover:text-white active:text-white'
              : `${AVATAR} relative !bg-transparent border border-white/25 text-zinc-300 transition-colors hover:border-white/60 hover:text-white`
          }
        >
          {variant === 'text' ? 'Account' : initial(user)}
          {active && variant !== 'text' && (
            <span
              aria-hidden
              className="pointer-events-none absolute -inset-[1.5px] rounded-full p-[1.5px] opacity-90"
              style={{
                backgroundImage: RAINBOW,
                animation: 'dividerHue 3s linear infinite',
                WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
                WebkitMaskComposite: 'xor',
                mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
                maskComposite: 'exclude',
              }}
            />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-60 rounded-none border border-white/10 bg-zinc-900/95 p-2 text-zinc-200 shadow-2xl backdrop-blur-xl"
      >
        <div className="flex items-center gap-3 px-2 py-2">
          <div className={AVATAR}>{initial(user)}</div>
          <div className="min-w-0">
            <p className="truncate text-caption-plain text-zinc-200">{user.full_name || user.email}</p>
            <p className="truncate text-caption-italic text-zinc-500">{user.email}</p>
          </div>
        </div>
        <DropdownMenuSeparator className="bg-white/10" />
        <DropdownMenuItem asChild className="cursor-pointer rounded-none text-caption-plain text-zinc-400 focus:bg-white/5 focus:text-zinc-200 active:text-white active:bg-white/10">
          <Link to="/watchlist">
            <span>My watchlist</span>
            <ChevronRight className="ml-auto h-3 w-3 text-zinc-600" />
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => base44.auth.logout('/login')}
          className="cursor-pointer rounded-none text-caption-plain text-zinc-400 focus:bg-white/5 focus:text-zinc-200 active:text-white active:bg-white/10"
        >
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}