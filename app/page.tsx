"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAppState } from '@/context/AppStateContext';
import Header from '@/components/Header';

export default function Home() {
  const { setRole } = useAppState();
  const router = useRouter();

  const selectRole = (role: 'hakija' | 'virkailija') => {
    setRole(role);
    if (role === 'hakija') {
      router.push('/hakija');
    } else {
      router.push('/virkailija');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Header />
      
      <main className="flex-grow flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl w-full space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-5xl">
              Valtionavustusjärjestelmä
            </h1>
            <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
              Tämä on Valtionavustustoiminnan tietojärjestelmän simuloitu mock-käyttöliittymä.
              Voit kokeilla ja testata palvelua kahdessa eri roolissa.
            </p>
          </div>

          {/* Role selector cards */}
          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            
            {/* Applicant Role Card */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-md border border-zinc-200 dark:border-zinc-800 p-8 flex flex-col justify-between hover:shadow-lg transition-shadow">
              <div className="space-y-4">
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/50 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 text-2xl font-bold">
                  👤
                </div>
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">
                  Julkinen Asiointipalvelu
                </h2>
                <span className="inline-block bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-xs px-2.5 py-1 rounded-full font-semibold">
                  Rooli: Hakija / Saaja
                </span>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Tee ja hallinnoi organisaatiosi valtionavustushakemuksia. 
                  Voit täyttää monivaiheisen hakemuslomakkeen, lisätä simuloituja liitetiedostoja, tallentaa luonnoksia ja seurata päätöksiä.
                </p>
                <ul className="text-xs text-zinc-500 dark:text-zinc-400 space-y-2 pt-2">
                  <li className="flex items-center gap-2">
                    <span className="text-emerald-500">✔</span> Hae avustusta avoimiin hakuihin
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-emerald-500">✔</span> Lisää liitetiedostoja hakemukseen
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-emerald-500">✔</span> Seuraa päätöksen ja maksatuksen tilaa
                  </li>
                </ul>
              </div>

              <div className="mt-8">
                <button
                  onClick={() => selectRole('hakija')}
                  className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 shadow-sm transition-colors cursor-pointer"
                >
                  Kirjaudu asiointipalveluun (Suomi.fi)
                </button>
              </div>
            </div>

            {/* Official Role Card */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-md border border-zinc-200 dark:border-zinc-800 p-8 flex flex-col justify-between hover:shadow-lg transition-shadow">
              <div className="space-y-4">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-950/50 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 text-2xl font-bold">
                  💼
                </div>
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">
                  Käsittelyjärjestelmä
                </h2>
                <span className="inline-block bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 text-xs px-2.5 py-1 rounded-full font-semibold">
                  Rooli: Valmistelija / Virkailija
                </span>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Käsittele saapuneita avustushakemuksia. 
                  Voit arvioida ja pisteyttää hakemuksia, tarkastaa automaattisen kelpoisuusdatan (esim. verovelat), pyytää täydennyksiä ja tehdä päätösesityksiä.
                </p>
                <ul className="text-xs text-zinc-500 dark:text-zinc-400 space-y-2 pt-2">
                  <li className="flex items-center gap-2">
                    <span className="text-blue-500">✔</span> Hallinnoi saapuneiden hakemusten jonoa
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-blue-500">✔</span> Tarkastele hakijan täyttämiä tietoja ja liitteitä
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-blue-500">✔</span> Luo hyväksymis- ja hylkäämispäätökset perusteluineen
                  </li>
                </ul>
              </div>

              <div className="mt-8">
                <button
                  onClick={() => selectRole('virkailija')}
                  className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 shadow-sm transition-colors cursor-pointer"
                >
                  Kirjaudu käsittelyjärjestelmään (Virkakortti)
                </button>
              </div>
            </div>

          </div>

          {/* TOGAF Context Warning */}
          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-xl p-4 mt-8">
            <div className="flex gap-3">
              <span className="text-xl">💡</span>
              <div className="text-xs text-amber-800 dark:text-amber-300 space-y-1">
                <h3 className="font-bold">Prototyyppi / TOGAF ADM Simulaatio</h3>
                <p>
                  Tämä käyttöliittymä kuvaa TOGAF ADM:n (Phase A-D) mukaista tavoitetilaa valtionavustustoiminnan digitalisoinnista.
                  Sovellus toimii täysin selaimessa (In-Memory State) ja tiedot tallennetaan selaimesi välimuistiin (localStorage). Voit nollata tilanteen milloin vain yläpalkin painikkeesta.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-zinc-100 dark:bg-zinc-900 py-6 border-t border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-500 dark:text-zinc-400">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 Valtiovarainministeriö – Valtionavustustoiminnan kehittämishanke (Simulaattori)</p>
          <p className="mt-1 text-[10px] opacity-75">Valtionavustuslaki (688/2001) | WCAG 2.2 AA Saavutettava prototyyppi</p>
        </div>
      </footer>
    </div>
  );
}
