# Valtionavustusjärjestelmän simulaatio – Toteutussuunnitelma

Tämä suunnitelma kuvaa Next.js-pohjaisen valtionavustusjärjestelmän simulaation (mock-sovelluksen) hakemistorakenteen, tietomallit, käyttöliittymän sivut ja globaalin tilanhallinnan. Toteutus perustuu `togaf`-kansion määrittelyihin.

## Käyttäjäkatselmointia vaativat asiat

> [!IMPORTANT]
> **Liitetiedostot:** Koska aiemmin kysyit liitetiedostojen lisäämisestä, olemme sisällyttäneet hakemusmalliin ja asiointilomakkeeseen (Wizard) interaktiivisen liitetiedostojen simuloinnin. Hakija voi lisätä tiedostoja luonnokseen, ja virkailija voi tarkastella niitä käsittelyn aikana.
> 
> **Saavutettavuus:** Käytämme Suomi.fi-designjärjestelmän kaltaista visuaalista ilmettä (korkealaatuiset sinisen ja harmaan sävyt, WCAG 2.1/2.2 mukaiset kontrastit).

## Ehdotetut muutokset

### 1. Tietotyypit ja tilanhallinta

#### [NEW] [types/grant.ts](file:///home/jari/dev3/valtionavustus-mock/types/grant.ts)
Määrittelee TOGAF Vaihe C:n mukaiset tietomallit TypeScriptillä:
* `GrantCall` (Avustushaku)
* `Application` (Hakemus) tiloineen: `LUONNOS` | `LÄHETETTY` | `KÄSITTELYSSÄ` | `HYVÄKSYTTY` | `HYLÄTTY`
* `Decision` (Päätös) tiloineen: `HYVÄKSYTTY` | `HYLÄTTY`

#### [NEW] [context/AppStateContext.tsx](file:///home/jari/dev3/valtionavustus-mock/context/AppStateContext.tsx)
React Context, joka simuloi tietokantaa muistissa (In-Memory State). Tarjoaa valmiit mock-haut, -hakemukset ja -päätökset sekä funktiot tilamuutoksille (esim. hakemuksen tallennus, lähetys, päätöksen teko ja Kieku-maksatuksen simulointi).

---

### 2. Käyttöliittymäsivut (App Router)

#### [NEW] [components/Header.tsx](file:///home/jari/dev3/valtionavustus-mock/components/Header.tsx)
Yhteinen yläpalkki, joka emuloi Suomi.fi-palvelun tyyliä. Sisältää roolinvalinnan pikavaihdon (Hakija / Virkailija / Kirjaudu ulos) testaamisen helpottamiseksi.

#### [MODIFY] [app/layout.tsx](file:///home/jari/dev3/valtionavustus-mock/app/layout.tsx)
Kääritään koko sovellus `AppStateProvider`-komponenttiin, jotta tila jaetaan kaikkien sivujen kesken.

#### [MODIFY] [app/page.tsx](file:///home/jari/dev3/valtionavustus-mock/app/page.tsx)
Aloitussivu, joka toimii simuloidun tunnistautumisen (Suomi.fi) porttina. Käyttäjä valitsee roolinsa:
1. **Hakija (Asiointipalvelu)**
2. **Virkailija (Käsittelyjärjestelmä)**

---

### 3. Hakijan näkymät (`/hakija`)

#### [NEW] [app/hakija/page.tsx](file:///home/jari/dev3/valtionavustus-mock/app/hakija/page.tsx)
Hakijan työpöytä (Dashboard):
* Omien hakemusten haku ja listaus tiloittain (Luonnokset, Lähetetyt, Päätetyt).
* Avoimien valtionavustushakujen lista ja "Tee hakemus" -painike.

#### [NEW] [app/hakija/uusi-hakemus/page.tsx](file:///home/jari/dev3/valtionavustus-mock/app/hakija/uusi-hakemus/page.tsx)
Monivaiheinen hakulomake (Wizard-malli):
* **Vaihe 1: Hakijan tiedot** (Yhteyshenkilö, Y-tunnus/henkilötunnus).
* **Vaihe 2: Hankkeen tiedot** (Haettava summa, käyttötarkoitus).
* **Vaihe 3: Liitetiedostot** (Mahdollisuus lisätä mock-tiedostoja nimen ja koon mukaan).
* **Vaihe 4: Esikatselu & Lähetys** (Yhteenveto tiedoista ennen virallista lähetystä).

---

### 4. Virkailijan näkymät (`/virkailija`)

#### [NEW] [app/virkailija/page.tsx](file:///home/jari/dev3/valtionavustus-mock/app/virkailija/page.tsx)
Virkailijan työpöytä:
* Yhteenveto avustusten kokonaisbudjetista, myönnetystä summasta ja käsittelyjonoista.
* Käsittelyjono (taulukko), jossa näkyvät kaikki `LÄHETETTY` ja `KÄSITTELYSSÄ` tilassa olevat hakemukset suodatusominaisuuksilla.

#### [NEW] [app/virkailija/kasittely/[id]/page.tsx](file:///home/jari/dev3/valtionavustus-mock/app/virkailija/kasittely/[id]/page.tsx)
Yksityiskohtainen arviointi- ja päätöksentekosivu (Vaihe 2 - Prosessi):
* **Hakemuksen tiedot ja liitteet:** Virkailija voi tarkastella ja ladata hakijan lisäämiä liitetiedostoja.
* **Automaattitarkistukset:** Simuloitu rajapintakysely (esim. Verohallinto, Patentti- ja rekisterihallitus), joka näyttää hakijan kelpoisuuden (esim. "Ei verovelkaa", "Aktiivinen yritys").
* **Arviointilomake:** Mahdollisuus pisteyttää hakemus ja kirjoittaa valmistelijan huomiot.
* **Päätöksenteko:** Päätöslomake (Hyväksytty/Hylätty, myönnettävä summa, perustelut). Päätöksen tallentaminen käynnistää simulaation maksatuksen siirtymisestä Kieku-järjestelmään.

## Verifiointisuunnitelma

### Manuaalinen testaus selaimella
1. Käynnistetään kehityspalvelin: `npm run dev`
2. Avataan sovellus selaimessa osoitteessa [http://localhost:3000](http://localhost:3000).
3. Testataan koko elinkaari alusta loppuun:
   - Valitaan rooliksi **Hakija**.
   - Luodaan uusi hakemus tiettyyn hakuun, lisätään liitetiedostoja ja tallennetaan se luonnoksena.
   - Lähetetään hakemus.
   - Vaihdetaan rooli **Virkailijaksi**.
   - Avataan äsken lähetetty hakemus käsittelyjonosta.
   - Tarkistetaan kelpoisuus ja pisteytetään hakemus.
   - Tehdään päätös (Hyväksytty + myönnetty summa).
   - Vaihdetaan takaisin **Hakijaksi** ja varmistetaan, että hakemuksen tila on päivittynyt ja tehty päätös näkyy perusteluineen hakijan työpöydällä.
4. Tarkistetaan sivun saavutettavuus ja visuaalinen laatu (värit, kontrastit, WCAG-mukaiset painikkeiden focukset).
