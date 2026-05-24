"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAppState } from '@/context/AppStateContext';
import Header from '@/components/Header';
import { Application, GrantCall } from '@/types/grant';

export default function HakijaDashboard() {
  const { currentRole, activeUser, applications, grantCalls, decisions, setRole } = useAppState();
  const router = useRouter();
  const [selectedAppForDecision, setSelectedAppForDecision] = useState<Application | null>(null);

  // Redirect if role is not set
  React.useEffect(() => {
    if (currentRole !== 'hakija') {
      setRole('hakija');
    }
  }, [currentRole, setRole]);

  // Filter applications belonging to the applicant
  // (In a real system we'd filter by applicant ID, here we show all for simplicity or filter by activeUser)
  const myApplications = applications.filter(app => app.hakijaId === activeUser || !activeUser);

  const getStatusBadge = (tila: Application['tila']) => {
    switch (tila) {
      case 'LUONNOS':
        return <span className="bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700 text-xs px-2.5 py-1 rounded-full font-semibold">Luonnos</span>;
      case 'LÄHETETTY':
        return <span className="bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50 text-xs px-2.5 py-1 rounded-full font-semibold">Lähetetty</span>;
      case 'KÄSITTELYSSÄ':
        return <span className="bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50 text-xs px-2.5 py-1 rounded-full font-semibold">Käsittelyssä</span>;
      case 'HYVÄKSYTTY':
        return <span className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 text-xs px-2.5 py-1 rounded-full font-semibold">Hyväksytty</span>;
      case 'HYLÄTTY':
        return <span className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400 border border-red-200 dark:border-red-900/50 text-xs px-2.5 py-1 rounded-full font-semibold">Hylätty</span>;
      default:
        return null;
    }
  };

  const getGrantName = (hakuId: string) => {
    return grantCalls.find(g => g.id === hakuId)?.nimi || 'Tuntematon avustushaku';
  };

  const getDecisionForApp = (appId: string) => {
    return decisions.find(d => d.hakemusId === appId);
  };

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Header />
      
      <main className="flex-grow max-w-7xl w-full mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Banner */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Asioinnin työpöytä</h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Tervetuloa valtionavustusten asiointipalveluun. Täällä voit täyttää uusia hakemuksia ja seurata vireillä olevia hankkeitasi.
            </p>
          </div>
          <div className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">
            Tunnistautunut käyttäjä: <strong className="text-zinc-700 dark:text-zinc-300">{activeUser}</strong>
          </div>
        </div>

        {/* Decision Modal */}
        {selectedAppForDecision && (() => {
          const decision = getDecisionForApp(selectedAppForDecision.id);
          return (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <div className="bg-white dark:bg-zinc-900 rounded-2xl max-w-lg w-full p-6 shadow-xl border border-zinc-200 dark:border-zinc-800 space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Avustuspäätös</h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                      Hakemus: {selectedAppForDecision.hankkeenNimi}
                    </p>
                  </div>
                  <button 
                    onClick={() => setSelectedAppForDecision(null)}
                    className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer font-bold text-lg"
                  >
                    ✕
                  </button>
                </div>

                {decision ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-zinc-50 dark:bg-zinc-800 p-4 rounded-xl border border-zinc-200 dark:border-zinc-700">
                      <div>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400 block font-medium">Päätöksen tila</span>
                        <span className={`text-base font-bold ${decision.tila === 'HYVÄKSYTTY' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                          {decision.tila === 'HYVÄKSYTTY' ? 'HYVÄKSYTTY' : 'HYLÄTTY'}
                        </span>
                      </div>
                      {decision.tila === 'HYVÄKSYTTY' && (
                        <div className="text-right">
                          <span className="text-xs text-zinc-500 dark:text-zinc-400 block font-medium">Myönnetty summa</span>
                          <span className="text-xl font-extrabold text-zinc-900 dark:text-white">{decision.myonnettySumma.toLocaleString('fi-FI')} €</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Perustelut</h4>
                      <p className="text-sm bg-zinc-50 dark:bg-zinc-800 p-4 rounded-xl text-zinc-700 dark:text-zinc-300 leading-relaxed italic border border-zinc-200 dark:border-zinc-700">
                        "{decision.perustelut}"
                      </p>
                    </div>

                    <div className="text-xs text-zinc-500 dark:text-zinc-400 flex justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800">
                      <span>Päätöksen tekijä: <strong>{decision.paatoksentekija}</strong></span>
                      <span>Päivämäärä: {decision.luotuPvm}</span>
                    </div>

                    {decision.tila === 'HYVÄKSYTTY' && (
                      <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 rounded-xl p-3 text-xs text-blue-800 dark:text-blue-300 flex gap-2">
                        <span>ℹ</span>
                        <p>
                          <strong>Maksatustieto:</strong> Avustuksen ensimmäinen erä on siirretty maksatusjärjestelmään (Kieku) ja maksetaan ilmoitetulle tilille 14 arkipäivän kuluessa.
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-zinc-500">Päätöstä ei ole vielä arkistoitu järjestelmään. Ota yhteys virkailijaan.</p>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setSelectedAppForDecision(null)}
                    className="px-4 py-2 bg-[#002f6c] hover:bg-[#002350] text-white rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    Sulje päätös
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Grid: Left: Applications list, Right: Open Grant calls */}
        <div className="grid gap-8 lg:grid-cols-3">
          
          {/* Applications list (2/3 width on desktop) */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              📂 Omat hakemuksesi <span className="text-xs bg-zinc-200 dark:bg-zinc-800 px-2.5 py-0.5 rounded-full text-zinc-600 dark:text-zinc-400">{myApplications.length}</span>
            </h2>

            {myApplications.length === 0 ? (
              <div className="bg-white dark:bg-zinc-900 rounded-2xl p-12 text-center border border-zinc-200 dark:border-zinc-800 space-y-4">
                <p className="text-zinc-500 dark:text-zinc-400 text-sm">Sinulla ei ole vielä yhtään hakemusta.</p>
                <p className="text-xs text-zinc-400">Valitse oikealta avoin valtionavustushaku ja aloita uusi hakemus.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {myApplications.map((app) => (
                  <div 
                    key={app.id}
                    className="bg-white dark:bg-zinc-900 rounded-xl p-5 shadow-xs border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
                  >
                    <div className="space-y-2 flex-grow">
                      <div className="flex flex-wrap items-center gap-2">
                        {getStatusBadge(app.tila)}
                        <span className="text-xs text-zinc-400 font-medium">Luoja: {app.hakijaId} • {app.luotuPvm}</span>
                      </div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                        {app.hankkeenNimi || <span className="italic text-zinc-400">Nimetön hanke</span>}
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">
                        Haku: {getGrantName(app.hakuId)}
                      </p>
                      <div className="flex gap-4 text-xs font-semibold text-zinc-600 dark:text-zinc-400 pt-1">
                        <span>Haettu: <strong className="text-zinc-900 dark:text-white">{app.haettuSumma.toLocaleString('fi-FI')} €</strong></span>
                        {app.liitteet.length > 0 && (
                          <span className="text-zinc-500 flex items-center gap-1">
                            📎 {app.liitteet.length} {app.liitteet.length === 1 ? 'liite' : 'liitettä'}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-zinc-100 dark:border-zinc-800">
                      {app.tila === 'LUONNOS' ? (
                        <Link
                          href={`/hakija/uusi-hakemus?hakuId=${app.hakuId}&editId=${app.id}`}
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-sm font-semibold transition-colors w-full md:w-auto text-center"
                        >
                          Muokkaa ➡️
                        </Link>
                      ) : (app.tila === 'HYVÄKSYTTY' || app.tila === 'HYLÄTTY') ? (
                        <button
                          onClick={() => setSelectedAppForDecision(app)}
                          className="px-4 py-2 bg-[#002f6c] hover:bg-[#002350] text-white rounded-lg text-sm font-semibold transition-colors w-full md:w-auto text-center cursor-pointer"
                        >
                          Katso päätös 📄
                        </button>
                      ) : (
                        <span className="text-xs text-zinc-400 dark:text-zinc-500 italic px-3 py-2">
                          Odottaa käsittelyä
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Open Grant Calls (1/3 width on desktop) */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              📢 Avoimet haut <span className="text-xs bg-zinc-200 dark:bg-zinc-800 px-2.5 py-0.5 rounded-full text-zinc-600 dark:text-zinc-400">{grantCalls.length}</span>
            </h2>
            <div className="space-y-4">
              {grantCalls.map((haku) => (
                <div 
                  key={haku.id}
                  className="bg-white dark:bg-zinc-900 rounded-xl p-5 shadow-xs border border-zinc-200 dark:border-zinc-800 space-y-3 flex flex-col justify-between hover:border-blue-200 dark:hover:border-blue-900 transition-colors"
                >
                  <div className="space-y-2">
                    <h3 className="text-base font-bold text-zinc-900 dark:text-white leading-snug">
                      {haku.nimi}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                      {haku.kuvaus}
                    </p>
                    <div className="text-xs text-zinc-400 flex justify-between pt-2">
                      <span>Budjetti: <strong className="text-zinc-700 dark:text-zinc-300">{haku.budjetti.toLocaleString('fi-FI')} €</strong></span>
                      <span>Haku päättyy: <strong className="text-zinc-700 dark:text-zinc-300">{haku.hakuPaattyy}</strong></span>
                    </div>
                  </div>
                  <Link
                    href={`/hakija/uusi-hakemus?hakuId=${haku.id}`}
                    className="w-full mt-2 inline-flex justify-center items-center py-2.5 px-4 border border-zinc-200 dark:border-zinc-700 rounded-lg text-xs font-bold text-[#002f6c] dark:text-blue-400 bg-zinc-50 dark:bg-zinc-800 hover:bg-[#002f6c] hover:text-white dark:hover:bg-[#002f6c] dark:hover:text-white transition-all text-center"
                  >
                    Tee hakemus 📝
                  </Link>
                </div>
              ))}
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
