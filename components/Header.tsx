"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAppState } from '@/context/AppStateContext';

export default function Header() {
  const { currentRole, activeUser, setRole, resetAll } = useAppState();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    setRole(null);
    router.push('/');
  };

  const handleReset = () => {
    if (confirm("Haluatko varmasti nollata simulaation tilan? Tämä poistaa luomasi hakemukset ja päätökset.")) {
      resetAll();
      router.push('/');
    }
  };

  return (
    <header className="w-full flex flex-col border-b border-zinc-200 dark:border-zinc-800">
      {/* Top utility bar */}
      <div className="w-full bg-[#002f6c] text-white px-4 py-2 sm:px-8 flex justify-between items-center text-xs font-semibold tracking-wide">
        <div className="flex items-center gap-4">
          <span className="bg-white text-[#002f6c] px-2 py-0.5 rounded text-[10px] uppercase font-bold">
            Simulaatio
          </span>
          <span className="hidden sm:inline opacity-90">Valtionavustustoiminnan tietojärjestelmä (TOGAF ADM MOCK)</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={handleReset}
            className="hover:underline opacity-80 hover:opacity-100 transition-opacity cursor-pointer flex items-center gap-1"
          >
            🔄 Nollaa simulaatio
          </button>
        </div>
      </div>

      {/* Main navigation header */}
      <div className="w-full bg-white dark:bg-zinc-900 px-4 py-4 sm:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#002f6c] flex items-center justify-center text-white font-bold text-lg select-none shadow-sm">
            🇫🇮
          </div>
          <div>
            <Link href="/" className="font-bold text-xl tracking-tight text-zinc-900 dark:text-white hover:text-blue-700 dark:hover:text-blue-400">
              Valtionavustus.fi
            </Link>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Yhteinen valtionavustuspalvelu</p>
          </div>
        </div>

        {currentRole && (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700">
              <span className={`w-2.5 h-2.5 rounded-full ${currentRole === 'hakija' ? 'bg-emerald-500' : 'bg-blue-500'}`} />
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                {currentRole === 'hakija' ? 'Hakijan palvelu' : 'Virkailijan jono'}
              </span>
              <span className="text-zinc-400 dark:text-zinc-500">|</span>
              <span className="text-zinc-600 dark:text-zinc-400 max-w-[180px] truncate font-semibold">
                {activeUser}
              </span>
            </div>

            <div className="flex gap-2">
              {currentRole === 'hakija' && !pathname.startsWith('/virkailija') && (
                <button
                  onClick={() => {
                    setRole('virkailija');
                    router.push('/virkailija');
                  }}
                  className="px-3 py-1.5 text-xs bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer font-medium"
                >
                  Vaihda Virkailijaksi ➡️
                </button>
              )}

              {currentRole === 'virkailija' && !pathname.startsWith('/hakija') && (
                <button
                  onClick={() => {
                    setRole('hakija');
                    router.push('/hakija');
                  }}
                  className="px-3 py-1.5 text-xs bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer font-medium"
                >
                  ⬅️ Vaihda Hakijaksi
                </button>
              )}

              <button
                onClick={handleLogout}
                className="px-3 py-1.5 text-xs bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 rounded-md hover:bg-red-100 dark:hover:bg-red-900/30 cursor-pointer font-medium"
              >
                Kirjaudu ulos
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
