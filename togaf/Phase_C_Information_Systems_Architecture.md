# TOGAF ADM - Vaihe C: Tietojärjestelmäarkkitehtuuri
## Valtionavustustoiminnan tietojärjestelmä (MOCK)

Tämä vaihe jakautuu kahteen osioon: **Tietoarkkitehtuuriin (Data)** ja **Sovellusarkkitehtuuriin (Application)**.

### 1. Tietoarkkitehtuuri (Data Architecture)

#### 1.1. Keskeiset tietomallit ja entiteetit (Conceptual Data Model)
Mock-sovelluksen tilanhallinnan ja tyypitysten pohjaksi määritellään seuraavat entiteetit:

* **Avustushaku (GrantCall):**
  - `id: string`
  - `nimi: string`
  - `kuvaus: string`
  - `budjetti: number`
  - `hakuPaattyy: string (date)`

* **Hakemus (Application):**
  - `id: string`
  - `hakuId: string`
  - `hakijaId: string`
  - `tila: ApplicationState ('LUONNOS' | 'LÄHETETTY' | 'KÄSITTELYSSÄ' | 'PÄÄTETTY')`
  - `haettuSumma: number`
  - `kayttotarkoitus: string`
  - `luotuPvm: string`

* **Paatos (Decision):**
  - `id: string`
  - `hakemusId: string`
  - `tila: DecisionType ('HYVÄKSYTTY' | 'HYLÄTTY')`
  - `myonnettySumma: number`
  - `perustelut: string`
  - `paatoksentekija: string`

### 2. Sovellusarkkitehtuuri (Application Architecture)

#### 2.1. Loogiset sovelluskomponentit (Next.js-konteksti)
Mock-sovellus jaetaan kahteen pääasialliseen käyttöliittymäkokonaisuuteen (Module), jotka jakavat yhteisen tilanhallinnan (Context):

1. **Julkinen Asiointipalvelu (`/app/hakija`)**
   - Hakuilmoitusten selaus ja haku.
   - Monivaiheinen hakemuslomake (Wizard).
   - Omien hakemusten seuranta ja raportointi.
2. **Virkailijan Käsittelyjärjestelmä (`/app/virkailija`)**
   - Saapuneiden hakemusten hallintajono (Dashboard).
   - Hakemuksen yksityiskohtainen tarkastelu ja pisteytyslomake.
   - Päätöksentekomoduuli.

#### 2.2. Integraatiorajapinnat (Simuloitavat)
* **Suomi.fi Tunnistus & Valtuudet:** Simuloitu istunnonhallinta roolinvalinnalla.
* **Kieku (Maksatus):** Mock-rajapinta, joka kuittaa maksun suoritetuksi, kun päätös on tehty.