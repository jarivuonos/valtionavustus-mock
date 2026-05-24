export type ApplicationState = 'LUONNOS' | 'LÄHETETTY' | 'KÄSITTELYSSÄ' | 'HYVÄKSYTTY' | 'HYLÄTTY';

export type DecisionType = 'HYVÄKSYTTY' | 'HYLÄTTY';

export interface GrantCall {
  id: string;
  nimi: string;
  kuvaus: string;
  budjetti: number;
  hakuPaattyy: string; // ISO date string YYYY-MM-DD
}

export interface Attachment {
  id: string;
  nimi: string;
  koko: string; // e.g. "1.2 MB"
  lisattyPvm: string;
}

export interface Application {
  id: string;
  hakuId: string;
  hakijaId: string; // organisaation nimi tai henkilön nimi
  hakijaYtunnus?: string;
  hakijaSahkoposti?: string;
  hankkeenNimi: string;
  tila: ApplicationState;
  haettuSumma: number;
  kayttotarkoitus: string;
  luotuPvm: string; // ISO date string
  liitteet: Attachment[];
  pisteet?: number;
  virkailijanHuomiot?: string;
}

export interface Decision {
  id: string;
  hakemusId: string;
  tila: DecisionType;
  myonnettySumma: number;
  perustelut: string;
  paatoksentekija: string;
  luotuPvm: string; // ISO date string
}
