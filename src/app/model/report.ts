
export type SampleType =
  | 'plasma'
  | 'pbmc'
  | 'buffyCoat'
  | 'blood_serum'
  | 'whole_blood'
  | 'derivative_other'
  | 'tissue_other'
  | 'liquid_other'
  | 'blood_null'
  | 'csf_liquor'
  | 'unknown'
  | string; // allow new types without strict typing

export interface SampleCounts {
  [sampleType: string]: number;
}

export interface DiagnosisDetail {
  diagnosis: string;
  patient: number;
  samples: number;
  sampleCounts: SampleCounts;
}

export interface SiteReport {
  site: string;
  detail: DiagnosisDetail[];
  diagnosis: number;
  patient: number;
  samples: number;
  sampleCounts: SampleCounts;
}
  // Define the aggregated result interface
export interface AggregatedSampleCounts {
  plasma: number;
  pbmc: number;
  buffyCoat: number;
  other: number;
}
