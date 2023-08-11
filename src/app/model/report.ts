export interface diagnosisDetail {
  diagnosis: string;
  patient: number;
  samples: number;
  plasma: number;
  pbmc: number;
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
}

export interface combinedSiteReport {
  site: string;
  detail: Array<diagnosisDetail>;
  diagnosis: number;
  patient: number;
  samples: number;
  plasma: number;
  pbmc: number;
  detailSecond: Array<diagnosisDetail>;
  diagnosisSecond: number;
  patientSecond: number;
  samplesSecond: number;
  plasmaSecond: number;
  pbmcSecond: number;
}
