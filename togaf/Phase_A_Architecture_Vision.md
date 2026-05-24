# TOGAF ADM - Vaihe A: Arkkitehtuurivisio (Architecture Vision)
## Valtionavustustoiminnan tietojärjestelmä (MOCK)

### 1. Johdanto ja tausta
Suomen julkishallinnossa valtionavustustoimintaa uudistetaan ja digitalisoidaan laajassa valtiovarainministeriön (VM) johtamassa hankkeessa. Tavoitteena on yhtenäistää sirpaloituneet käytännöt ja tarjota yksi keskitetty, digitaalinen palvelukokonaisuus valtionavustusten koko elinkaaren hallintaan. Tämän arkkitehtuurivision kohteena on Valtionavustustoiminnan tietojärjestelmä, josta tässä yhteydessä rakennetaan Next.js-pohjainen toiminnallinen simulaatio (mock-applikaatio) käytettävyystestausta varten.

### 2. Sidosryhmät (Stakeholders) ja heidän tavoitteensa
Järjestelmällä on monisäikeinen sidosryhmäkenttä, jonka keskeisimmät toimijat ja intressit ovat:
* **Avustuksen hakijat ja saajat (Järjestöt, kunnat, yritykset):** Toivovat helppokäyttöistä, selkeää ja läpinäkyvää asiointipalvelua. "Vain kerran" -periaatteen toteutumista (samaa tietoa ei kysytä useasti).
* **Avustuksen myöntäjät (Valtiokonttori, ministeriöt, virastot):** Tarvitsevat tehokkaat työkalut hakemusten arviointiin, pisteytykseen, päätöksentekoon ja automatisoituun riskienhallintaan.
* **Valvojat ja tarkastajat (VTV, sisäinen tarkastus):** Edellyttävät kattavaa auditointijälkeä ja historiatietoja varojen käytöstä.
* **Ratkaisuarkkitehti & Kehitystiimi:** Tarvitsevat selkeän tavoitetilan, modulaarisen rakenteen ja saavutettavat komponentit nopeaa iterointia varten.

### 3. Arkkitehtuuriprinsiiit (Architecture Principles)
1. **Saavutettavuus ensin (Accessibility First):** Järjestelmän on täytettävä lainmukaiset WCAG 2.1 / 2.2 AA-tason vaatimukset.
2. **Käyttäjälähtöisyys (User-Centricity):** Käyttöliittymät validoidaan todellisilla käyttäjillä simulaation avulla ennen tuotantokoodausta.
3. **Rajapintakeskeisyys (API-First):** Kaikki ydintoiminnot eristetään loogisiksi palveluiksi, jotka integroituvat valtion yhteisiin alustoihin (Suomi.fi, Kieku).
4. **Tietoturva ja tietosuoja (Security & Privacy):** Käsitellään arkaluonteista organisaatio- ja talousdataa; roolipohjainen pääsynhallinta (RBAC) on ehdoton vaatimus.

### 4. Liiketoiminnan ajurit ja tavoitetila
* **Ajuri:** Manuaalisen työn vähentäminen, prosessien läpinäkyvyys ja EU-tason digitalisaatiovaatimukset.
* **Tavoitetila:** Yhtenäinen, automatisoitu elinkaarihallinta, jossa hakija näkee reaaliajassa hakemuksensa tilan ja myöntäjä voi tehdä päätöksiä tietoon pohjautuen.