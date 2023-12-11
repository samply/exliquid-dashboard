export interface diagnosisDetail {
  diagnosis: string;
  patient: number;
  samples: number;
  plasma: number;
  pbmc: number;
  other: number;
  blood_serum: number;
  whole_blood: number;
  derivative_other: number;
  buffyCoat: number;
  blood_null: number;
  tissue_other: number;
  liquid_other: number;
}

export interface report {
  date: Date;
  sitereports: siteReport[];
}

export interface siteReport {
  site: string;
  detail: Array<diagnosisDetail>;
  diagnosis: number;
  patient: number;
  samples: number;
  plasma: number;
  pbmc: number;
  buffyCoat: number;
  other: number;
}

export interface combinedSiteReport {
  site: string;
  detail: Array<diagnosisDetail>;
  diagnosis: number;
  patient: number;
  samples: number;
  plasma: number;
  pbmc: number;
  buffyCoat: number;
  other: number;
  detailSecond: Array<diagnosisDetail>;
  diagnosisSecond: number;
  patientSecond: number;
  samplesSecond: number;
  plasmaSecond: number;
  pbmcSecond: number;
  buffyCoatSecond: number;
}
