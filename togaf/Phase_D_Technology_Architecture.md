# TOGAF ADM - Vaihe D: Teknologia-arkkitehtuuri (Technology Architecture)
## Valtionavustustoiminnan tietojärjestelmä (MOCK)

Koska kyseessä on käyttäjätestaukseen tarkoitettu mock-applikaatio, teknologiavalinnat on optimoitu nopeaan prototyypointiin, mutta niiden rakenne heijastelee todellisen kohdejärjestelmän vaatimuksia.

### 1. Teknologiapino (Technology Stack)
* **Kehityskehys:** Next.js 14+ (App Router) – mahdollistaa selkeän kansiopohjaisen erottelun hakijan ja virkailijan näkymille.
* **Kieli:** TypeScript – takaa tiukan tyypityksen vaiheen C tietomallien mukaisesti, ehkäisee virheitä datan käsittelyssä.
* **Tyylit & Saavutettavuus:** Tailwind CSS yhdistettynä saavutettaviin komponentteihin (esim. Shadcn UI / Radix Primitives), jotka emuloivat Suomi.fi-designjärjestelmää.
* **Tilanhallinta (State Management):** React Context API – simuloi tietokantaa muistissa (In-Memory State), jolloin hakijan tekemät muutokset näkyvät välittömästi virkailijan jonossa ilman oikeaa backend-tietokantaa.

### 2. Käyttöönotto- ja ajettaavuusympäristö (Deployment Blueprint)
* **Kohdeympäristö todellisuudessa:** Microsoft Azure (Azure App Services, Azure SQL, Azure API Management).
* **Mock-ympäristö:** Vercel tai paikallinen Node.js-ympäristö, jotta tulevat käyttäjät pääsevät testaamaan sovellusta selaimella ilman raskaita pilviasennuksia.

### 3. Tiedostorakenne Antigravity CLI:lle
Arkkitehtuurin pohjalta projektin hakemistorakenne alustetaan seuraavasti:
```text
src/
├── app/
│   ├── page.tsx               # Aloitussivu (Roolin valinta)
│   ├── hakija/                # Hakijan asiointipalvelu
│   │   ├── page.tsx           # Omat hakemukset -työpöytä
│   │   └── uusi-hakemus/      # Hakulomakkeen vaiheet
│   └── virkailija/            # Virkailijan työpöytä
│       ├── page.tsx           # Hakemusjono
│       └── kasittely/[id]/    # Käsittely- ja päätösnäkymä
├── components/                # Saavutettavat UI-komponentit (taulukot, napit)
├── context/                   # AppStateContext.tsx (Simuloitu tietokanta)
└── types/                     # grant.ts (Vaiheen C mukaiset tietotyypit)