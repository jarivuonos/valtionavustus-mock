"use client";

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAppState } from '@/context/AppStateContext';
import Header from '@/components/Header';
import { DecisionType } from '@/types/grant';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function VirkailijaKasittely({ params }: PageProps) {
  const { id } = use(params);
  const { currentRole, activeUser, applications, grantCalls, decisions, startProcessing, updateApplication, createDecision, setRole } = useAppState();
  const router = useRouter();

  // Find the application
  const app = applications.find(a => a.id === id);
  const grantCall = app ? grantCalls.find(g => g.id === app.hakuId) : null;
  const existingDecision = app ? decisions.find(d => d.hakemusId === app.id) : null;

  // Form states
  const [pisteet, setPisteet] = useState<number>(3);
  const [virkailijanHuomiot, setVirkailijanHuomiot] = useState('');
  const [paatosTila, setPaatosTila] = useState<DecisionType>('HYVÄKSYTTY');
  const [myonnettySumma, setMyonnettySumma] = useState<number>(0);
  const [perustelut, setPerustelut] = useState('');
  
  // Simulated API checks status
  const [apiChecked, setApiChecked] = useState(false);
  const [apiChecking, setApiChecking] = useState(false);

  // Redirect if role is not virkailija
  useEffect(() => {
    if (currentRole !== 'virkailija') {
      setRole('virkailija');
    }
  }, [currentRole, setRole]);

  // Transition application to "KÄSITTELYSSÄ" upon opening if it was "LÄHETETTY"
  useEffect(() => {
    if (app && app.tila === 'LÄHETETTY') {
      startProcessing(app.id);
    }
  }, [app, startProcessing]);

  // Pre-fill states from application
  useEffect(() => {
    if (app) {
      setPisteet(app.pisteet || 3);
      setVirkailijanHuomiot(app.virkailijanHuomiot || '');
      setMyonnettySumma(app.haettuSumma);
      
      // Default justification text based on decision state
      if (!existingDecision) {
        setPerustelut(`Valtionavustushakemus hyväksytään. Hanke vastaa haun tavoitteita ja hakijalla on riittävä asiantuntemus sen toteuttamiseen.`);
      } else {
        setPaatosTila(existingDecision.tila);
        setMyonnettySumma(existingDecision.myonnettySumma);
        setPerustelut(existingDecision.perustelut);
      }
    }
  }, [app, existingDecision]);

  // Update default justifications when switching decision type
  const handleDecisionTypeChange = (type: DecisionType) => {
    setPaatosTila(type);
    if (type === 'HYVÄKSYTTY' && app) {
      setMyonnettySumma(app.haettuSumma);
      setPerustelut(`Valtionavustushakemus hyväksytään. Hanke vastaa haun tavoitteita ja hakijalla on riittävä asiantuntemus sen toteuttamiseen.`);
    } else {
      setMyonnettySumma(0);
      setPerustelut(`Hakemus hylätään, koska suunniteltu toiminta ei vastaa ensisijaisia rahoituskriteerejä tai käytettävissä olevat määrärahat eivät riitä hankkeen tukemiseen.`);
    }
  };

  // Simulate API Background Checks
  const runBackgroundChecks = () => {
    setApiChecking(true);
    setTimeout(() => {
      setApiChecking(false);
      setApiChecked(true);
    }, 1200);
  };

  // Submit scoring & notes (valuation draft)
  const handleSaveEvaluation = () => {
    if (app) {
      updateApplication(app.id, {
        pisteet,
        virkailijanHuomiot
      });
      alert('Arviointitiedot tallennettu onnistuneesti!');
    }
  };

  // Submit formal decision
  const handleSubmitDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!app) return;

    if (!perustelut.trim()) {
      alert('Anna päätökselle kirjalliset perustelut.');
      return;
    }

    if (paatosTila === 'HYVÄKSYTTY' && (myonnettySumma <= 0 || myonnettySumma > app.haettuSumma)) {
      alert(`Myönnetty summa on oltava yli 0 € ja enintään haetun summan suuruinen (${app.haettuSumma.toLocaleString()} €).`);
      return;
    }

    createDecision(
      app.id,
      paatosTila,
      myonnettySumma,
      perustelut,
      activeUser || 'Valdemar Virkailija (Minedu)'
    );

    router.push('/virkailija');
  };

  if (!app) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <div className="flex-grow flex items-center justify-center p-12">
          <p className="text-zinc-500 font-semibold">Hakemusta ei löytynyt.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Header />
      
      <main className="flex-grow max-w-7xl w-full mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Navigation Breadcrumb */}
        <div className="flex justify-between items-center text-xs">
          <Link href="/virkailija" className="text-[#002f6c] dark:text-blue-400 font-bold hover:underline">
            ⬅️ Takaisin työpöydälle
          </Link>
          <span className="text-zinc-400 font-medium">Hakemus ID: {app.id}</span>
        </div>

        {/* Header details */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-800 flex flex-wrap justify-between items-center gap-4">
          <div>
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Käsittelyssä oleva kohde</span>
            <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white mt-0.5">{app.hankkeenNimi}</h1>
            <p className="text-xs text-zinc-500 mt-1">Haku: {grantCall?.nimi}</p>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">Hakemuksen tila:</span>
            {app.tila === 'HYVÄKSYTTY' ? (
              <span className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 text-xs px-3 py-1 rounded-full font-bold">Hyväksytty</span>
            ) : app.tila === 'HYLÄTTY' ? (
              <span className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400 border border-red-200 dark:border-red-900/50 text-xs px-3 py-1 rounded-full font-bold">Hylätty</span>
            ) : (
              <span className="bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50 text-xs px-3 py-1 rounded-full font-bold">Käsittelyssä</span>
            )}
          </div>
        </div>

        {/* 2 Column Layout */}
        <div className="grid gap-6 lg:grid-cols-2">
          
          {/* Left Column: Application Details */}
          <div className="space-y-6">
            
            {/* Applicant detail sheet */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 shadow-xs border border-zinc-200 dark:border-zinc-800 space-y-4">
              <h2 className="text-base font-bold text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800 pb-2 flex items-center gap-2">
                👤 Hakijan tiedot
              </h2>
              
              <div className="grid gap-4 sm:grid-cols-2 text-xs">
                <div>
                  <span className="text-zinc-400 block">Organisaation nimi</span>
                  <span className="font-semibold text-zinc-850 dark:text-zinc-200">{app.hakijaId}</span>
                </div>
                {app.hakijaYtunnus && (
                  <div>
                    <span className="text-zinc-400 block">Y-tunnus</span>
                    <span className="font-semibold text-zinc-850 dark:text-zinc-200">{app.hakijaYtunnus}</span>
                  </div>
                )}
                {app.hakijaSahkoposti && (
                  <div>
                    <span className="text-zinc-400 block">Yhteyssähköposti</span>
                    <span className="font-semibold text-zinc-850 dark:text-zinc-200">{app.hakijaSahkoposti}</span>
                  </div>
                )}
                <div>
                  <span className="text-zinc-400 block">Haettu summa</span>
                  <span className="font-bold text-zinc-900 dark:text-white text-sm">{app.haettuSumma.toLocaleString('fi-FI')} €</span>
                </div>
              </div>

              <div className="space-y-1.5 pt-2">
                <span className="text-xs text-zinc-400 block">Käyttötarkoitus</span>
                <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed bg-zinc-50 dark:bg-zinc-800 p-3 rounded-lg border border-zinc-200 dark:border-zinc-750">
                  {app.kayttotarkoitus}
                </p>
              </div>
            </div>

            {/* Attachments panel */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 shadow-xs border border-zinc-200 dark:border-zinc-800 space-y-4">
              <h2 className="text-base font-bold text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800 pb-2">
                📎 Liitetiedostot ({app.liitteet.length})
              </h2>
              {app.liitteet.length === 0 ? (
                <p className="text-xs text-zinc-500 italic">Hakija ei ole lisännyt liitteitä.</p>
              ) : (
                <div className="space-y-2">
                  {app.liitteet.map((file) => (
                    <div 
                      key={file.id} 
                      className="flex justify-between items-center text-xs bg-zinc-50 dark:bg-zinc-800/60 p-2.5 rounded-lg border border-zinc-100 dark:border-zinc-800"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base">📄</span>
                        <div>
                          <strong className="text-zinc-700 dark:text-zinc-350 block">{file.nimi}</strong>
                          <span className="text-[10px] text-zinc-400">Koko: {file.koko}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => alert(`Simuloidaan liitteen ${file.nimi} avaamista turvatussa PDF-esikatselussa...`)}
                        className="text-[#002f6c] dark:text-blue-400 hover:underline font-bold text-xs cursor-pointer"
                      >
                        Avaa liite 🔍
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Integrations check panel */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 shadow-xs border border-zinc-200 dark:border-zinc-800 space-y-4">
              <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-2">
                <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  🔗 Taustatarkastukset (PRH & Vero API)
                </h2>
                {!apiChecked && (
                  <button
                    onClick={runBackgroundChecks}
                    disabled={apiChecking}
                    className="px-3 py-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                  >
                    {apiChecking ? 'Tarkistetaan...' : 'Aja tarkistukset ⚡'}
                  </button>
                )}
              </div>

              {apiChecking && (
                <div className="py-4 text-center text-xs space-y-2 text-zinc-400">
                  <div className="animate-spin inline-block">⏳</div>
                  <p>Kysellään taustatietoja rajapinnoilta...</p>
                </div>
              )}

              {(!apiChecking && !apiChecked) && (
                <p className="text-xs text-zinc-500 italic">Automaattisia kelpoisuustarkastuksia ei ole vielä ajettu tälle hakemukselle.</p>
              )}

              {apiChecked && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-500">✔</span>
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">Verohallinto (Vero-API)</span>
                    </div>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">Ei todettuja verovelkoja</span>
                  </div>

                  <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-500">✔</span>
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">YTJ & PRH Rekisteritila</span>
                    </div>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">Aktiivinen yhdistys/yritys</span>
                  </div>

                  <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-500">✔</span>
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">Suomi.fi Nimenkirjoitusoikeus</span>
                    </div>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">Vahvistettu (OK)</span>
                  </div>
                  <p className="text-[10px] text-zinc-400">Taustajärjestelmistä noudetut tiedot on haettu automaattisesti Y-tunnuksen perusteella.</p>
                </div>
              )}
            </div>

          </div>

          {/* Right Column: Evaluation & Decision */}
          <div className="space-y-6">
            
            {/* Preparation / Scoring Panel */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 shadow-xs border border-zinc-200 dark:border-zinc-800 space-y-4">
              <h2 className="text-base font-bold text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800 pb-2">
                ✍️ Hakemuksen pisteytys ja arviointi
              </h2>

              <div className="space-y-4">
                <div>
                  <label htmlFor="pisteet" className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Arviointipisteet (1 - 5)
                  </label>
                  <div className="flex gap-2 items-center">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setPisteet(star)}
                        disabled={!!existingDecision}
                        className={`text-2xl cursor-pointer transition-colors ${
                          pisteet >= star 
                            ? 'text-amber-500 hover:text-amber-600' 
                            : 'text-zinc-200 dark:text-zinc-700 hover:text-amber-400'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                    <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400 ml-2">({pisteet} / 5 pistettä)</span>
                  </div>
                </div>

                <div>
                  <label htmlFor="notes" className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Valmistelijan huomiot ja arviointiloki
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    disabled={!!existingDecision}
                    placeholder="Kirjoita tähän asiantuntija-arvion yksityiskohdat ja mahdolliset lausunnot..."
                    value={virkailijanHuomiot}
                    onChange={(e) => setVirkailijanHuomiot(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                  />
                </div>

                {!existingDecision && (
                  <button
                    type="button"
                    onClick={handleSaveEvaluation}
                    className="px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Tallenna huomiot luonnokseksi 💾
                  </button>
                )}
              </div>
            </div>

            {/* Final formal decision panel */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 shadow-xs border border-zinc-200 dark:border-zinc-800 space-y-4">
              <h2 className="text-base font-bold text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800 pb-2">
                🏛️ Hallintopäätöksen antaminen
              </h2>

              {existingDecision ? (
                <div className="space-y-4">
                  <div className="bg-zinc-50 dark:bg-zinc-800/40 p-4 rounded-xl border border-zinc-200 dark:border-zinc-750 space-y-2 text-xs">
                    <div>
                      <span className="text-zinc-400 block font-medium">Päätöksen tila</span>
                      <strong className={existingDecision.tila === 'HYVÄKSYTTY' ? 'text-emerald-600' : 'text-red-600'}>
                        {existingDecision.tila}
                      </strong>
                    </div>
                    {existingDecision.tila === 'HYVÄKSYTTY' && (
                      <div>
                        <span className="text-zinc-400 block font-medium">Myönnetty summa</span>
                        <strong className="text-zinc-900 dark:text-white text-sm">
                          {existingDecision.myonnettySumma.toLocaleString('fi-FI')} €
                        </strong>
                      </div>
                    )}
                    <div>
                      <span className="text-zinc-400 block font-medium">Kirjalliset perustelut</span>
                      <p className="italic text-zinc-600 dark:text-zinc-300">"{existingDecision.perustelut}"</p>
                    </div>
                    <div className="pt-2 border-t border-zinc-150 dark:border-zinc-700 flex justify-between text-[10px] text-zinc-400">
                      <span>Tekijä: {existingDecision.paatoksentekija}</span>
                      <span>Päiväys: {existingDecision.luotuPvm}</span>
                    </div>
                  </div>
                  
                  <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-xl p-3 text-xs text-emerald-800 dark:text-emerald-300">
                    ✓ <strong>Päätös arkistoitu:</strong> Tämä päätös on toimitettu Suomi.fi-viesteihin ja talousintegraatioon (Kieku).
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitDecision} className="space-y-4">
                  
                  {/* Decision Type */}
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Päätös
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => handleDecisionTypeChange('HYVÄKSYTTY')}
                        className={`py-3 px-4 rounded-xl text-xs font-bold text-center border cursor-pointer transition-all ${
                          paatosTila === 'HYVÄKSYTTY'
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-700 ring-2 ring-emerald-100 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-400 dark:ring-0'
                            : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-350'
                        }`}
                      >
                        🟢 Hyväksy hakemus
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDecisionTypeChange('HYLÄTTY')}
                        className={`py-3 px-4 rounded-xl text-xs font-bold text-center border cursor-pointer transition-all ${
                          paatosTila === 'HYLÄTTY'
                            ? 'bg-red-50 border-red-400 text-red-700 ring-2 ring-red-100 dark:bg-red-950/30 dark:border-red-800 dark:text-red-400 dark:ring-0'
                            : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-350'
                        }`}
                      >
                        🔴 Hylkää hakemus
                      </button>
                    </div>
                  </div>

                  {/* Myönnetty Summa */}
                  {paatosTila === 'HYVÄKSYTTY' && (
                    <div>
                      <label htmlFor="myonnettySumma" className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                        Myönnettävä summa (€)
                      </label>
                      <div className="relative">
                        <input
                          id="myonnettySumma"
                          type="number"
                          required
                          value={myonnettySumma || ''}
                          onChange={(e) => setMyonnettySumma(Number(e.target.value))}
                          placeholder="Myönnettävä rahamäärä"
                          className="w-full pl-4 pr-12 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-[10px] font-bold text-zinc-400">
                          EUR
                        </div>
                      </div>
                      <p className="text-[10px] text-zinc-400 mt-1">Haettu summa: {app.haettuSumma.toLocaleString()} €.</p>
                    </div>
                  )}

                  {/* Perustelut */}
                  <div>
                    <label htmlFor="perustelut" className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                      Päätöksen viralliset perustelut
                    </label>
                    <textarea
                      id="perustelut"
                      rows={5}
                      required
                      placeholder="Kirjoita tähän päätöksen hallinnolliset ja juridiset perustelut..."
                      value={perustelut}
                      onChange={(e) => setPerustelut(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-y"
                    />
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-3 justify-end pt-2">
                    <Link
                      href="/virkailija"
                      className="px-4 py-2.5 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-semibold rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      Keskeytä
                    </Link>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-[#002f6c] hover:bg-[#002350] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      Allekirjoita ja tallenna päätös ✍️
                    </button>
                  </div>

                </form>
              )}
            </div>

          </div>

        </div>

      </main>
    </div>
  );
}
