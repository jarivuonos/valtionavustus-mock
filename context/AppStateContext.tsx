"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { GrantCall, Application, Decision, ApplicationState, DecisionType } from '../types/grant';

interface AppStateContextType {
  grantCalls: GrantCall[];
  applications: Application[];
  decisions: Decision[];
  currentRole: 'hakija' | 'virkailija' | null;
  activeUser: string;
  setRole: (role: 'hakija' | 'virkailija' | null) => void;
  createApplication: (hakuId: string, hankkeenNimi: string, haettuSumma: number, kayttotarkoitus: string, hakijaSahkoposti?: string, hakijaYtunnus?: string) => string;
  updateApplication: (id: string, updates: Partial<Application>) => void;
  submitApplication: (id: string) => void;
  startProcessing: (id: string) => void;
  createDecision: (hakemusId: string, tila: DecisionType, myonnettySumma: number, perustelut: string, paatoksentekija: string) => void;
  resetAll: () => void;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

const INITIAL_GRANT_CALLS: GrantCall[] = [
  {
    id: 'haku-1',
    nimi: 'Nuorisotoiminnan vuotuiset toiminta-avustukset 2026',
    kuvaus: 'Avustusta myönnetään rekisteröityjen nuorisoyhdistysten ja valtakunnallisten nuorisojärjestöjen säännölliseen toimintaan ja tilavuokriin. Tavoitteena on edistää nuorten harrastustoimintaa ja osallisuutta.',
    budjetti: 450000,
    hakuPaattyy: '2026-06-30',
  },
  {
    id: 'haku-2',
    nimi: 'Ympäristökasvatuksen hanketuet ja kehittämisrahat',
    kuvaus: 'Erityisavustus kokeellisiin ja innovatiivisiin ympäristökasvatushankkeisiin, jotka lisäävät luonnon monimuotoisuuden ymmärrystä ja ilmastotietoisuutta koululaisten ja nuorten keskuudessa.',
    budjetti: 200000,
    hakuPaattyy: '2026-07-15',
  },
  {
    id: 'haku-3',
    nimi: 'Digitaalisen kulttuuriperinnön edistämisen erityisavustukset',
    kuvaus: 'Avustuksella tuetaan kulttuuriperintöaineistojen digitointia, avaamista ja hyödyntämistä uudella ja osallistavalla tavalla. Avustusta voivat hakea museot, arkistot ja yleishyödylliset yhteisöt.',
    budjetti: 850000,
    hakuPaattyy: '2026-06-15',
  },
];

const INITIAL_APPLICATIONS: Application[] = [
  {
    id: 'hak-1',
    hakuId: 'haku-2',
    hakijaId: 'Luontokerho Ry',
    hakijaYtunnus: '1234567-8',
    hakijaSahkoposti: 'info@luontokerho.fi',
    hankkeenNimi: 'Lähiluonnon tutkimusasema lapsille',
    tila: 'LUONNOS',
    haettuSumma: 15000,
    kayttotarkoitus: 'Rakennetaan siirrettävä tutkimuskontti, jossa lapset voivat tutkia lähimetsän näytteitä mikroskoopeilla ja oppia biodiversiteetistä ohjaajan opastuksella.',
    luotuPvm: '2026-05-10',
    liitteet: [
      { id: 'liite-1', nimi: 'Hankesuunnitelma_2026.pdf', koko: '1.2 MB', lisattyPvm: '2026-05-10' }
    ]
  },
  {
    id: 'hak-2',
    hakuId: 'haku-1',
    hakijaId: 'Espoon Nuoret Vaeltajat ry',
    hakijaYtunnus: '9876543-2',
    hakijaSahkoposti: 'pj@espoonnuoretvaeltajat.fi',
    hankkeenNimi: 'Nuorten retkitoiminnan tuki ja varustehankinnat',
    tila: 'LÄHETETTY',
    haettuSumma: 45000,
    kayttotarkoitus: 'Käytetään retkivarusteiden hankintaan (teltat, makuupussit, keittimet) vähävaraisten perheiden nuorten osallistumisen mahdollistamiseksi ja nuoriso-ohjaajien palkkakustannuksiin.',
    luotuPvm: '2026-05-15',
    liitteet: [
      { id: 'liite-2', nimi: 'Toimintasuunnitelma_ja_talousarvio_2026.pdf', koko: '850 KB', lisattyPvm: '2026-05-15' },
      { id: 'liite-3', nimi: 'Yhdistyksen_rekisteriote.pdf', koko: '420 KB', lisattyPvm: '2026-05-15' }
    ]
  },
  {
    id: 'hak-3',
    hakuId: 'haku-3',
    hakijaId: 'Museo- ja Arkistopalvelut Oy',
    hakijaYtunnus: '5544332-1',
    hakijaSahkoposti: 'arkisto@museopalvelut.fi',
    hankkeenNimi: 'Historiallisten 3D-kokoelmien virtuaaligalleria',
    tila: 'KÄSITTELYSSÄ',
    haettuSumma: 120000,
    kayttotarkoitus: 'Luodaan saavutettava verkkopalvelu, jossa julkaistaan valtionavustuksella digitoituja 3D-malleja historiallisista esineistä koulujen ja yleisön vapaaseen käyttöön.',
    luotuPvm: '2026-05-08',
    liitteet: [
      { id: 'liite-4', nimi: 'Hankespeksit_ja_tekninen_toteutus.pdf', koko: '3.1 MB', lisattyPvm: '2026-05-08' }
    ],
    pisteet: 4,
    virkailijanHuomiot: 'Teknisesti erittäin vakuuttava suunnitelma. Yhteistyö oppilaitosten kanssa on hyvin kuvattu.'
  },
  {
    id: 'hak-4',
    hakuId: 'haku-1',
    hakijaId: 'Vantaan Palloilijat ry',
    hakijaYtunnus: '8765432-1',
    hakijaSahkoposti: 'toimisto@vantaanpalloilijat.fi',
    hankkeenNimi: 'Iltapäiväkerhojen liikunnanohjaus 2026',
    tila: 'HYVÄKSYTTY',
    haettuSumma: 30000,
    kayttotarkoitus: 'Järjestetään matalan kynnyksen iltapäiväkerhoja ala-asteikäisille lapsille kolmella eri koululla Vantaalla.',
    luotuPvm: '2026-04-20',
    liitteet: [
      { id: 'liite-5', nimi: 'Kerhosuunnitelma.docx', koko: '512 KB', lisattyPvm: '2026-04-20' }
    ]
  }
];

const INITIAL_DECISIONS: Decision[] = [
  {
    id: 'paatos-1',
    hakemusId: 'hak-4',
    tila: 'HYVÄKSYTTY',
    myonnettySumma: 25000,
    perustelut: 'Hanke täyttää avustusehdot erinomaisesti ja edistää nuorten liikunnallista elämäntapaa. Myönnetään haettua hieman pienempänä käytettävissä olevien määrärahojen puitteissa.',
    paatoksentekija: 'Anna Tarkastaja (Valmistelupäällikkö)',
    luotuPvm: '2026-05-02'
  }
];

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [grantCalls] = useState<GrantCall[]>(INITIAL_GRANT_CALLS);
  const [applications, setApplications] = useState<Application[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [currentRole, setCurrentRole] = useState<'hakija' | 'virkailija' | null>(null);
  const [activeUser, setActiveUser] = useState<string>('');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const savedApps = localStorage.getItem('valtionavustus_applications');
    const savedDecisions = localStorage.getItem('valtionavustus_decisions');
    const savedRole = localStorage.getItem('valtionavustus_role');
    const savedUser = localStorage.getItem('valtionavustus_active_user');

    if (savedApps) {
      setApplications(JSON.parse(savedApps));
    } else {
      setApplications(INITIAL_APPLICATIONS);
    }

    if (savedDecisions) {
      setDecisions(JSON.parse(savedDecisions));
    } else {
      setDecisions(INITIAL_DECISIONS);
    }

    if (savedRole) {
      setCurrentRole(savedRole as 'hakija' | 'virkailija' | null);
    }
    
    if (savedUser) {
      setActiveUser(savedUser);
    }

    setIsLoaded(true);
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('valtionavustus_applications', JSON.stringify(applications));
    }
  }, [applications, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('valtionavustus_decisions', JSON.stringify(decisions));
    }
  }, [decisions, isLoaded]);

  const setRole = (role: 'hakija' | 'virkailija' | null) => {
    setCurrentRole(role);
    if (role === 'hakija') {
      const user = 'Suomi.fi Testiorganisaatio Ry';
      setActiveUser(user);
      localStorage.setItem('valtionavustus_role', 'hakija');
      localStorage.setItem('valtionavustus_active_user', user);
    } else if (role === 'virkailija') {
      const user = 'Valdemar Virkailija (Minedu)';
      setActiveUser(user);
      localStorage.setItem('valtionavustus_role', 'virkailija');
      localStorage.setItem('valtionavustus_active_user', user);
    } else {
      setActiveUser('');
      localStorage.removeItem('valtionavustus_role');
      localStorage.removeItem('valtionavustus_active_user');
    }
  };

  const createApplication = (
    hakuId: string,
    hankkeenNimi: string,
    haettuSumma: number,
    kayttotarkoitus: string,
    hakijaSahkoposti?: string,
    hakijaYtunnus?: string
  ): string => {
    const id = `hak-${Date.now()}`;
    const newApp: Application = {
      id,
      hakuId,
      hakijaId: activeUser || 'Suomi.fi Testiorganisaatio Ry',
      hakijaYtunnus: hakijaYtunnus || '1234567-8',
      hakijaSahkoposti: hakijaSahkoposti || 'yhteys@testiorg.fi',
      hankkeenNimi,
      tila: 'LUONNOS',
      haettuSumma,
      kayttotarkoitus,
      luotuPvm: new Date().toISOString().split('T')[0],
      liitteet: [],
    };
    setApplications(prev => [newApp, ...prev]);
    return id;
  };

  const updateApplication = (id: string, updates: Partial<Application>) => {
    setApplications(prev =>
      prev.map(app => (app.id === id ? { ...app, ...updates } : app))
    );
  };

  const submitApplication = (id: string) => {
    setApplications(prev =>
      prev.map(app => (app.id === id ? { ...app, tila: 'LÄHETETTY' } : app))
    );
  };

  const startProcessing = (id: string) => {
    setApplications(prev =>
      prev.map(app =>
        app.id === id && app.tila === 'LÄHETETTY' ? { ...app, tila: 'KÄSITTELYSSÄ' } : app
      )
    );
  };

  const createDecision = (
    hakemusId: string,
    tila: DecisionType,
    myonnettySumma: number,
    perustelut: string,
    paatoksentekija: string
  ) => {
    const decId = `paatos-${Date.now()}`;
    const newDecision: Decision = {
      id: decId,
      hakemusId,
      tila,
      myonnettySumma: tila === 'HYVÄKSYTTY' ? myonnettySumma : 0,
      perustelut,
      paatoksentekija,
      luotuPvm: new Date().toISOString().split('T')[0],
    };

    // Update decisions list
    setDecisions(prev => [newDecision, ...prev]);

    // Update application state to HYVÄKSYTTY or HYLÄTTY
    const appState: ApplicationState = tila === 'HYVÄKSYTTY' ? 'HYVÄKSYTTY' : 'HYLÄTTY';
    setApplications(prev =>
      prev.map(app => (app.id === hakemusId ? { ...app, tila: appState } : app))
    );

    // Simulate Kieku transaction logging
    console.log(`[INTEGRAATIO - KIEKU] Maksatustieto lähetetty Kieku-järjestelmään päätökselle ${decId}. Summa: ${newDecision.myonnettySumma} €`);
  };

  const resetAll = () => {
    setApplications(INITIAL_APPLICATIONS);
    setDecisions(INITIAL_DECISIONS);
    setRole(null);
    localStorage.removeItem('valtionavustus_applications');
    localStorage.removeItem('valtionavustus_decisions');
    localStorage.removeItem('valtionavustus_role');
    localStorage.removeItem('valtionavustus_active_user');
  };

  if (!isLoaded) {
    return null; // Prevent SSR flash / dehydration bugs
  }

  return (
    <AppStateContext.Provider
      value={{
        grantCalls,
        applications,
        decisions,
        currentRole,
        activeUser,
        setRole,
        createApplication,
        updateApplication,
        submitApplication,
        startProcessing,
        createDecision,
        resetAll,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
};
