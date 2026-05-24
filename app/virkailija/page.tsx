"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAppState } from '@/context/AppStateContext';
import Header from '@/components/Header';
import { Application } from '@/types/grant';

export default function VirkailijaDashboard() {
  const { currentRole, activeUser, applications, grantCalls, decisions, setRole } = useAppState();
  const router = useRouter();
  
  // Tabs: 'kaikki' | 'kasittelyssa' | 'paatetyt'
  const [activeTab, setActiveTab] = useState<'kaikki' | 'kasittelyssa' | 'paatetyt'>('kasittelyssa');

  // Redirect if role is not virkailija
  useEffect(() => {
    if (currentRole !== 'virkailija') {
      setRole('virkailija');
    }
  }, [currentRole, setRole]);

  // Statistics calculations
  const totalAppsCount = applications.length;
  const pendingAppsCount = applications.filter(app => app.tila === 'LÄHETETTY' || app.tila === 'KÄSITTELYSSÄ').length;
  const approvedApps = applications.filter(app => app.tila === 'HYVÄKSYTTY');
  
  // Calculate total budget spent
  const totalAllocated = decisions
    .filter(d => d.tila === 'HYVÄKSYTTY')
    .reduce((sum, d) => sum + d.myonnettySumma, 0);

  const totalBudget = grantCalls.reduce((sum, g) => sum + g.budjetti, 0);
  const remainingBudget = totalBudget - totalAllocated;

  // Filtering applications based on activeTab
  const getFilteredApps = () => {
    switch (activeTab) {
      case 'kasittelyssa':
        return applications.filter(app => app.tila === 'LÄHETETTY' || app.tila === 'KÄSITTELYSSÄ');
      case 'paatetyt':
        return applications.filter(app => app.tila === 'HYVÄKSYTTY' || app.tila === 'HYLÄTTY');
      case 'kaikki':
      default:
        return applications;
    }
  };

  const filteredApps = getFilteredApps();

  const getStatusBadge = (tila: Application['tila']) => {
    switch (tila) {
      case 'LUONNOS':
        return <span className="bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 text-xs px-2.5 py-0.5 rounded-full font-semibold">Luonnos</span>;
      case 'LÄHETETTY':
        return <span className="bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50 text-xs px-2.5 py-0.5 rounded-full font-semibold">Saapunut (Lähetetty)</span>;
      case 'KÄSITTELYSSÄ':
        return <span className="bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50 text-xs px-2.5 py-0.5 rounded-full font-semibold">Käsittelyssä</span>;
      case 'HYVÄKSYTTY':
        return <span className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 text-xs px-2.5 py-0.5 rounded-full font-semibold">Hyväksytty</span>;
      case 'HYLÄTTY':
        return <span className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400 border border-red-200 dark:border-red-900/50 text-xs px-2.5 py-0.5 rounded-full font-semibold">Hylätty</span>;
      default:
        return null;
    }
  };

  const getGrantName = (hakuId: string) => {
    return grantCalls.find(g => g.id === hakuId)?.nimi || 'Tuntematon haku';
  };

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Header />
      
      <main className="flex-grow max-w-7xl w-full mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Banner */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Käsittelijän työpöytä</h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Valtionavustushakemusten hallinnointi, arviointi ja päätöksenteko.
            </p>
          </div>
          <div className="text-xs text-zinc-400 dark:text-zinc-500 font-semibold bg-zinc-50 dark:bg-zinc-800 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700">
            Virkailija: <strong className="text-[#002f6c] dark:text-blue-400">{activeUser}</strong>
          </div>
        </div>

        {/* KPI Widget Cards */}
        <div className="grid gap-6 sm:grid-cols-3">
          
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 shadow-xs border border-zinc-200 dark:border-zinc-800 space-y-2">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Maksamaton jono</span>
            <div className="flex justify-between items-baseline">
              <span className="text-3xl font-extrabold text-[#002f6c] dark:text-blue-400">{pendingAppsCount}</span>
              <span className="text-xs text-zinc-500">hakemusta käsittelemättä</span>
            </div>
            <div className="w-full bg-zinc-150 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-blue-600 h-full" style={{ width: `${totalAppsCount ? (pendingAppsCount / totalAppsCount) * 100 : 0}%` }} />
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 shadow-xs border border-zinc-200 dark:border-zinc-800 space-y-2">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Myönnetyt avustukset</span>
            <div className="flex justify-between items-baseline">
              <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {totalAllocated.toLocaleString('fi-FI')} €
              </span>
              <span className="text-xs text-zinc-500">yhteensä {approvedApps.length} kohteelle</span>
            </div>
            <div className="w-full bg-zinc-150 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full" style={{ width: `${(totalAllocated / totalBudget) * 100}%` }} />
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 shadow-xs border border-zinc-200 dark:border-zinc-800 space-y-2">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Jäljellä oleva budjetti</span>
            <div className="flex justify-between items-baseline">
              <span className="text-2xl font-extrabold text-zinc-700 dark:text-zinc-200">
                {remainingBudget.toLocaleString('fi-FI')} €
              </span>
              <span className="text-xs text-zinc-500">kokonaisbudjetista ({totalBudget.toLocaleString('fi-FI')} €)</span>
            </div>
            <div className="w-full bg-zinc-150 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-zinc-400 h-full" style={{ width: `${(remainingBudget / totalBudget) * 100}%` }} />
            </div>
          </div>

        </div>

        {/* Dashboard table filter and content */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          {/* Tabs */}
          <div className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 px-6 py-4 flex flex-wrap justify-between items-center gap-4">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('kasittelyssa')}
                className={`px-4 py-2 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                  activeTab === 'kasittelyssa'
                    ? 'bg-[#002f6c] text-white shadow-xs'
                    : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700'
                }`}
              >
                📥 Käsittelyjono ({applications.filter(app => app.tila === 'LÄHETETTY' || app.tila === 'KÄSITTELYSSÄ').length})
              </button>
              <button
                onClick={() => setActiveTab('paatetyt')}
                className={`px-4 py-2 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                  activeTab === 'paatetyt'
                    ? 'bg-[#002f6c] text-white shadow-xs'
                    : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700'
                }`}
              >
                📄 Päätetyt ({applications.filter(app => app.tila === 'HYVÄKSYTTY' || app.tila === 'HYLÄTTY').length})
              </button>
              <button
                onClick={() => setActiveTab('kaikki')}
                className={`px-4 py-2 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                  activeTab === 'kaikki'
                    ? 'bg-[#002f6c] text-white shadow-xs'
                    : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700'
                }`}
              >
                Kaikki hakemukset ({applications.length})
              </button>
            </div>
            
            <span className="text-xs text-zinc-400 font-semibold uppercase tracking-wider">
              {filteredApps.length} kohdetta listattu
            </span>
          </div>

          {/* Table */}
          {filteredApps.length === 0 ? (
            <div className="p-12 text-center text-zinc-500 dark:text-zinc-400 text-sm">
              Ei hakemuksia valitussa tilassa.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50/50 dark:bg-zinc-800/20 text-xs font-bold text-zinc-400 uppercase tracking-wider border-b border-zinc-250 dark:border-zinc-800">
                    <th className="px-6 py-4">Hakija ja hanke</th>
                    <th className="px-6 py-4">Avustushaku</th>
                    <th className="px-6 py-4">Haettu summa</th>
                    <th className="px-6 py-4">Päivämäärä</th>
                    <th className="px-6 py-4">Tila</th>
                    <th className="px-6 py-4 text-right">Toiminnot</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-sm">
                  {filteredApps.map((app) => (
                    <tr 
                      key={app.id} 
                      className="hover:bg-zinc-50/50 dark:hover:bg-zinc-850/20 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="font-bold text-zinc-900 dark:text-white">
                          {app.hankkeenNimi || <span className="italic text-zinc-400">Nimetön hanke</span>}
                        </div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">
                          {app.hakijaId} {app.hakijaYtunnus && `(${app.hakijaYtunnus})`}
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-[200px] truncate text-xs text-zinc-600 dark:text-zinc-350">
                        {getGrantName(app.hakuId)}
                      </td>
                      <td className="px-6 py-4 font-bold text-zinc-900 dark:text-white">
                        {app.haettuSumma.toLocaleString('fi-FI')} €
                      </td>
                      <td className="px-6 py-4 text-xs text-zinc-500 dark:text-zinc-400">
                        {app.luotuPvm}
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(app.tila)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {app.tila === 'LUONNOS' ? (
                          <span className="text-xs text-zinc-400 italic">Luonnos</span>
                        ) : (app.tila === 'LÄHETETTY' || app.tila === 'KÄSITTELYSSÄ') ? (
                          <Link
                            href={`/virkailija/kasittely/${app.id}`}
                            className="inline-flex justify-center items-center py-1.5 px-3 bg-[#002f6c] hover:bg-[#002350] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                          >
                            Käsittele ➡️
                          </Link>
                        ) : (
                          <Link
                            href={`/virkailija/kasittely/${app.id}`}
                            className="inline-flex justify-center items-center py-1.5 px-3 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                          >
                            Tarkastele päätöstä
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
