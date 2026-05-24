"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAppState } from '@/context/AppStateContext';
import Header from '@/components/Header';
import { Attachment } from '@/types/grant';

function NewApplicationFormContent() {
  const { grantCalls, applications, createApplication, updateApplication, submitApplication, activeUser } = useAppState();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const hakuId = searchParams.get('hakuId') || 'haku-1';
  const editId = searchParams.get('editId');

  // Form State
  const [step, setStep] = useState(1);
  const [hankkeenNimi, setHankkeenNimi] = useState('');
  const [haettuSumma, setHaettuSumma] = useState<number>(0);
  const [kayttotarkoitus, setKayttotarkoitus] = useState('');
  const [hakijaSahkoposti, setHakijaSahkoposti] = useState('');
  const [hakijaYtunnus, setHakijaYtunnus] = useState('');
  const [liitteet, setLiitteet] = useState<Attachment[]>([]);
  
  // Simulated attachment upload states
  const [newFileName, setNewFileName] = useState('');
  const [newFileSize, setNewFileSize] = useState('1.5 MB');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const grantCall = grantCalls.find(g => g.id === hakuId) || grantCalls[0];

  // Load existing application if editing
  useEffect(() => {
    if (editId) {
      const existing = applications.find(app => app.id === editId);
      if (existing) {
        setHankkeenNimi(existing.hankkeenNimi);
        setHaettuSumma(existing.haettuSumma);
        setKayttotarkoitus(existing.kayttotarkoitus);
        setHakijaSahkoposti(existing.hakijaSahkoposti || '');
        setHakijaYtunnus(existing.hakijaYtunnus || '');
        setLiitteet(existing.liitteet || []);
      }
    } else {
      // Pre-fill some defaults
      setHakijaSahkoposti('yhteys@testiorganisaatio.fi');
      setHakijaYtunnus('2345678-9');
    }
  }, [editId, applications]);

  // Handle saving as Draft
  const handleSaveDraft = () => {
    let appId = editId;
    if (!appId) {
      appId = createApplication(
        hakuId,
        hankkeenNimi,
        haettuSumma,
        kayttotarkoitus,
        hakijaSahkoposti,
        hakijaYtunnus
      );
    }
    
    // Save current values
    updateApplication(appId, {
      hankkeenNimi,
      haettuSumma,
      kayttotarkoitus,
      hakijaSahkoposti,
      hakijaYtunnus,
      liitteet,
      tila: 'LUONNOS'
    });

    router.push('/hakija');
  };

  // Handle final submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let appId = editId;
    if (!appId) {
      appId = createApplication(
        hakuId,
        hankkeenNimi,
        haettuSumma,
        kayttotarkoitus,
        hakijaSahkoposti,
        hakijaYtunnus
      );
    } else {
      // Update values first
      updateApplication(appId, {
        hankkeenNimi,
        haettuSumma,
        kayttotarkoitus,
        hakijaSahkoposti,
        hakijaYtunnus,
        liitteet
      });
    }

    submitApplication(appId);
    router.push('/hakija');
  };

  // Simulating attachment upload
  const handleAddAttachment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;

    setIsUploading(true);
    setUploadProgress(10);

    // Simulate upload timer progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            const newFile: Attachment = {
              id: `liite-${Date.now()}`,
              nimi: newFileName.endsWith('.pdf') || newFileName.endsWith('.doc') || newFileName.endsWith('.docx') 
                ? newFileName 
                : `${newFileName}.pdf`,
              koko: newFileSize,
              lisattyPvm: new Date().toISOString().split('T')[0]
            };
            setLiitteet(prevLiitteet => [...prevLiitteet, newFile]);
            setNewFileName('');
            setIsUploading(false);
          }, 300);
          return 100;
        }
        return prev + 30;
      });
    }, 150);
  };

  const handleRemoveAttachment = (id: string) => {
    setLiitteet(prev => prev.filter(file => file.id !== id));
  };

  // Steps indicators
  const steps = [
    { number: 1, label: 'Hakija' },
    { number: 2, label: 'Hankkeen tiedot' },
    { number: 3, label: 'Liitetiedostot' },
    { number: 4, label: 'Esikatselu' }
  ];

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8">
      {/* Haku title banner */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 pb-6 mb-8">
        <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">Uusi hakemus kohteeseen</span>
        <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white mt-1">
          {grantCall.nimi}
        </h1>
        <p className="text-xs text-zinc-500 mt-1">
          Hakuaika päättyy {grantCall.hakuPaattyy} • Budjetti {grantCall.budjetti.toLocaleString('fi-FI')} €
        </p>
      </div>

      {/* Progress Wizard Header */}
      <div className="mb-10">
        <div className="flex items-center justify-between max-w-xl mx-auto">
          {steps.map((s, index) => (
            <React.Fragment key={s.number}>
              {/* Step circle */}
              <div className="flex flex-col items-center space-y-2 relative z-10">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-xs transition-colors ${
                  step === s.number
                    ? 'bg-[#002f6c] text-white ring-4 ring-blue-100 dark:ring-blue-900/30'
                    : step > s.number
                    ? 'bg-emerald-500 text-white'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 border border-zinc-200 dark:border-zinc-700'
                }`}>
                  {step > s.number ? '✓' : s.number}
                </div>
                <span className={`text-[10px] sm:text-xs font-medium ${step === s.number ? 'text-[#002f6c] dark:text-blue-400 font-bold' : 'text-zinc-500'}`}>
                  {s.label}
                </span>
              </div>
              
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="flex-1 h-0.5 mx-2 bg-zinc-100 dark:bg-zinc-800 relative -top-3">
                  <div className={`h-full bg-emerald-500 transition-all duration-300`} style={{
                    width: step > s.number ? '100%' : '0%'
                  }} />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Step Contents */}
      <div className="max-w-2xl mx-auto">
        
        {/* STEP 1: Applicant info */}
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Vaihe 1: Hakijaorganisaation tiedot</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                  Hakijaorganisaatio (Suomi.fi)
                </label>
                <input
                  type="text"
                  disabled
                  value={activeUser || 'Suomi.fi Testiorganisaatio Ry'}
                  className="w-full px-4 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-sm font-semibold"
                />
                <p className="text-[10px] text-zinc-400 mt-1">Nimi noudetaan automaattisesti Suomi.fi-valtuuksista.</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ytunnus" className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                    Y-tunnus / Rekisterinumero
                  </label>
                  <input
                    id="ytunnus"
                    type="text"
                    required
                    placeholder="e.g. 1234567-8"
                    value={hakijaYtunnus}
                    onChange={(e) => setHakijaYtunnus(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                    Yhteyshenkilön sähköposti
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    placeholder="esimerkki@organisaatio.fi"
                    value={hakijaSahkoposti}
                    onChange={(e) => setHakijaSahkoposti(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-between border-t border-zinc-100 dark:border-zinc-800 pt-6 mt-8">
              <button
                type="button"
                onClick={() => router.push('/hakija')}
                className="px-5 py-2.5 border border-zinc-300 dark:border-zinc-700 rounded-lg text-sm font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 cursor-pointer"
              >
                Peruuta
              </button>
              <button
                type="button"
                disabled={!hakijaYtunnus || !hakijaSahkoposti}
                onClick={() => setStep(2)}
                className="px-5 py-2.5 bg-[#002f6c] hover:bg-[#002350] text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                Seuraava vaihe ➡️
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Project description */}
        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Vaihe 2: Hankkeen kuvaus ja talousarvio</h2>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="hankeNimi" className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                  Hankkeen / Toiminnan nimi
                </label>
                <input
                  id="hankeNimi"
                  type="text"
                  required
                  placeholder="Kirjoita lyhyt, kuvaava nimi hankkeelle"
                  value={hankkeenNimi}
                  onChange={(e) => setHankkeenNimi(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label htmlFor="summa" className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                  Haettava summa (€)
                </label>
                <div className="relative">
                  <input
                    id="summa"
                    type="number"
                    required
                    placeholder="0"
                    value={haettuSumma || ''}
                    onChange={(e) => setHaettuSumma(Number(e.target.value))}
                    className="w-full pl-4 pr-12 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-zinc-400 text-sm font-semibold">
                    EUR
                  </div>
                </div>
                <p className="text-[10px] text-zinc-400 mt-1">Avustuksen maksimibudjetti on {grantCall.budjetti.toLocaleString('fi-FI')} €.</p>
              </div>

              <div>
                <label htmlFor="kayttotarkoitus" className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                  Käyttötarkoitus ja hankkeen kuvaus
                </label>
                <textarea
                  id="kayttotarkoitus"
                  rows={6}
                  required
                  placeholder="Kuvaile vapaamuotoisesti, mihin haettu avustus käytetään ja mitkä ovat hankkeen tavoitteet..."
                  value={kayttotarkoitus}
                  onChange={(e) => setKayttotarkoitus(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-y"
                />
              </div>
            </div>

            <div className="flex justify-between border-t border-zinc-100 dark:border-zinc-800 pt-6 mt-8">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-2.5 border border-zinc-300 dark:border-zinc-700 rounded-lg text-sm font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 cursor-pointer"
              >
                ⬅️ Edellinen vaihe
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="px-5 py-2.5 border border-amber-300 dark:border-amber-900/50 hover:bg-amber-50 dark:hover:bg-amber-950/20 text-amber-700 dark:text-amber-400 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Tallenna luonnos
                </button>
                <button
                  type="button"
                  disabled={!hankkeenNimi || haettuSumma <= 0 || !kayttotarkoitus}
                  onClick={() => setStep(3)}
                  className="px-5 py-2.5 bg-[#002f6c] hover:bg-[#002350] text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  Seuraava vaihe ➡️
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Attachments simulation */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Vaihe 3: Liitetiedostot</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Lisää hakemukseen tarvittavat liitteet (kuten toimintasuunnitelma, budjettilaskelma tai tilinpäätös).
              </p>
            </div>

            {/* List of uploaded files */}
            <div className="space-y-3 bg-zinc-50 dark:bg-zinc-800/40 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                Liitetyt tiedostot ({liitteet.length})
              </h3>
              
              {liitteet.length === 0 ? (
                <p className="text-xs text-zinc-500 dark:text-zinc-400 italic py-2">Ei lisättyjä liitteitä. Voit lisätä niitä alta.</p>
              ) : (
                <div className="space-y-2">
                  {liitteet.map((file) => (
                    <div 
                      key={file.id}
                      className="bg-white dark:bg-zinc-900 px-4 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 flex justify-between items-center text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">📄</span>
                        <div>
                          <span className="font-semibold text-zinc-800 dark:text-zinc-200 break-all">{file.nimi}</span>
                          <span className="text-[10px] text-zinc-400 block">{file.koko} • Lisätty {file.lisattyPvm}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveAttachment(file.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 p-1.5 rounded-md cursor-pointer text-xs font-bold"
                      >
                        Poista
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Upload Simulator */}
            <form onSubmit={handleAddAttachment} className="bg-white dark:bg-zinc-900 border border-dashed border-zinc-300 dark:border-zinc-700 p-6 rounded-xl space-y-4">
              <div className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300 font-bold">
                <span>➕</span>
                <h4>Simuloi uuden liitteen lataamista</h4>
              </div>
              
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="fileName" className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                    Tiedoston nimi
                  </label>
                  <input
                    id="fileName"
                    type="text"
                    placeholder="esim. Toimintasuunnitelma_2026.pdf"
                    value={newFileName}
                    onChange={(e) => setNewFileName(e.target.value)}
                    disabled={isUploading}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="fileSize" className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                    Koko (arvio)
                  </label>
                  <select
                    id="fileSize"
                    value={newFileSize}
                    onChange={(e) => setNewFileSize(e.target.value)}
                    disabled={isUploading}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs outline-none"
                  >
                    <option value="420 KB">420 KB</option>
                    <option value="1.2 MB">1.2 MB</option>
                    <option value="2.5 MB">2.5 MB</option>
                    <option value="5.8 MB">5.8 MB</option>
                  </select>
                </div>
              </div>

              {isUploading ? (
                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                    <span>Ladataan tiedostoa...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-blue-600 h-full transition-all duration-150" style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={!newFileName.trim()}
                  className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-750 text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                >
                  Lataa liitetiedosto 📎
                </button>
              )}
            </form>

            <div className="flex justify-between border-t border-zinc-100 dark:border-zinc-800 pt-6 mt-8">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-2.5 border border-zinc-300 dark:border-zinc-700 rounded-lg text-sm font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 cursor-pointer"
              >
                ⬅️ Edellinen vaihe
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="px-5 py-2.5 border border-amber-300 dark:border-amber-900/50 hover:bg-amber-50 dark:hover:bg-amber-950/20 text-amber-700 dark:text-amber-400 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Tallenna luonnos
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-5 py-2.5 bg-[#002f6c] hover:bg-[#002350] text-white rounded-lg text-sm font-semibold transition-colors cursor-pointer"
                >
                  Seuraava vaihe ➡️
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Preview and send */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Vaihe 4: Esikatselu ja lähettäminen</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Tarkista täyttämäsi tiedot huolellisesti ennen virallista lähettämistä. Lähetyksen jälkeen et voi enää muokata hakemusta itse.
              </p>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-6">
              
              {/* Org & Contact info */}
              <div className="grid gap-4 sm:grid-cols-2 text-sm border-b border-zinc-200 dark:border-zinc-850 pb-4">
                <div>
                  <span className="text-xs text-zinc-400 block font-medium">Hakija</span>
                  <span className="font-bold text-zinc-850 dark:text-zinc-100">{activeUser || 'Suomi.fi Testiorganisaatio Ry'}</span>
                </div>
                <div>
                  <span className="text-xs text-zinc-400 block font-medium">Y-tunnus</span>
                  <span className="font-bold text-zinc-850 dark:text-zinc-100">{hakijaYtunnus}</span>
                </div>
                <div>
                  <span className="text-xs text-zinc-400 block font-medium">Yhteyssähköposti</span>
                  <span className="font-semibold text-zinc-850 dark:text-zinc-100">{hakijaSahkoposti}</span>
                </div>
                <div>
                  <span className="text-xs text-zinc-400 block font-medium">Avustushaku</span>
                  <span className="font-semibold text-zinc-850 dark:text-zinc-100">{grantCall.nimi}</span>
                </div>
              </div>

              {/* Title & Sum */}
              <div className="space-y-3 border-b border-zinc-200 dark:border-zinc-850 pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs text-zinc-400 block font-medium">Hankkeen nimi</span>
                    <span className="font-extrabold text-lg text-[#002f6c] dark:text-blue-400">{hankkeenNimi}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-zinc-400 block font-medium">Haettu avustussumma</span>
                    <span className="font-extrabold text-lg text-zinc-900 dark:text-white">{haettuSumma.toLocaleString('fi-FI')} €</span>
                  </div>
                </div>

                <div>
                  <span className="text-xs text-zinc-400 block font-medium">Hankkeen käyttötarkoitus</span>
                  <p className="text-sm text-zinc-700 dark:text-zinc-355 leading-relaxed whitespace-pre-wrap pt-1">{kayttotarkoitus}</p>
                </div>
              </div>

              {/* Attachments preview */}
              <div>
                <span className="text-xs text-zinc-400 block font-medium mb-2">Liitetyt tiedostot ({liitteet.length})</span>
                {liitteet.length === 0 ? (
                  <p className="text-xs text-zinc-400 italic">Ei liitettyjä tiedostoja.</p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {liitteet.map((file) => (
                      <div key={file.id} className="bg-white dark:bg-zinc-900 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs flex items-center gap-2">
                        <span>📄</span>
                        <span className="font-semibold text-zinc-700 dark:text-zinc-300 truncate flex-1">{file.nimi}</span>
                        <span className="text-zinc-400">{file.koko}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            <div className="flex justify-between border-t border-zinc-100 dark:border-zinc-800 pt-6 mt-8">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-5 py-2.5 border border-zinc-300 dark:border-zinc-700 rounded-lg text-sm font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 cursor-pointer"
              >
                ⬅️ Edellinen vaihe
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="px-5 py-2.5 border border-amber-300 dark:border-amber-900/50 hover:bg-amber-50 dark:hover:bg-amber-950/20 text-amber-700 dark:text-amber-400 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Tallenna luonnos
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold shadow-md transition-colors cursor-pointer"
                >
                  Lähetä hakemus 🚀
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default function NewApplicationForm() {
  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Header />
      <main className="flex-grow max-w-4xl w-full mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <Suspense fallback={
          <div className="flex items-center justify-center py-20">
            <div className="text-center space-y-2">
              <div className="animate-spin text-2xl">⏳</div>
              <p className="text-sm text-zinc-500">Ladataan hakulomaketta...</p>
            </div>
          </div>
        }>
          <NewApplicationFormContent />
        </Suspense>
      </main>
    </div>
  );
}
