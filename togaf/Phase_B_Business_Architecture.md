# TOGAF ADM - Vaihe B: Toiminta-arkkitehtuuri (Business Architecture)
## Valtionavustustoiminnan tietojärjestelmä (MOCK)

### 1. Liiketoimintaprosessit (Core Business Processes)
Valtionavustustoiminnan elinkaari pohjautuu valtionavustuslakiin (688/2001) ja jakautuu neljään pääprosessiin:

#### 1.1. Suunnittelu ja hakumenettelyn käynnistäminen
* **Kuvaus:** Myöntäjävirasto määrittelee avustuksen kriteerit ja julkaisee hakuilmoituksen.
* **Toimijat:** Myöntäjä (Virkailija / Valmistelija).
* **Input:** Budjettipäätös, säädökset.
* **Output:** Julkaistu hakuilmoitus asiointipalvelussa.

#### 1.2. Hakemusten käsittely ja päätöksenteko
* **Kuvaus:** Saapuneet hakemukset arvioidaan, pisteytetään ja niistä tehdään virallinen hallintopäätös.
* **Toimijat:** Virkailija, Esimies (Hyväksyjä).
* **Input:** Hakijan jättämä hakemus liitteineen.
* **Output:** Allekirjoitettu valtionavustuspäätös (Hyväksytty/Hylätty).

#### 1.3. Maksatus ja hankkeen seuranta
* **Kuvaus:** Avustussummia maksetaan erissä hankkeen etenemisen ja väliraporttien perusteella.
* **Toimijat:** Saaja (Hakija), Virkailija.
* **Input:** Maksatushakemus, edistymisraportti.
* **Output:** Maksatustoimeksianto talousjärjestelmään.

#### 1.4. Käytön valvonta ja loppuselvitys
* **Kuvaus:** Hankkeen päätyttyä tarkastetaan loppuselvitys ja tilintarkastajan raportti.
* **Toimijat:** Saaja, Virkailija, Tarkastaja.
* **Input:** Loppuselvitys, kuluraportit.
* **Output:** Hyväksytty loppuselvitys tai takaisinperintäprosessin käynnistys.

### 2. Organisaatioroolit ja käyttöoikeudet (Roles & Actor Matrix)
* **Hakija / Saaja:** Organisaation nimenkirjoitusoikeudellinen henkilö tai valtuutettu asioija. Oikeus luoda, muokata ja lähettää hakemuksia sekä raportteja.
* **Valmistelija / Virkailija:** Myöntäjäorganisaation asiantuntija. Oikeus lukea hakemuksia, pisteyttää niitä, pyytää täydennyksiä ja valmistella päätösesityksiä.
* **Hyväksyjä (Esimies):** Oikeus hyväksyä tai hylätä valmistellut päätösesitykset ja allekirjoittaa ne virallisesti.