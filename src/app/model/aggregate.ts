import {
  AggregatedSampleCounts,
  DiagnosisDetail,
  SampleCounts,
  SiteReport,
} from './report';

/** Sample types that get their own column. Everything else counts as "other". */
export const SAMPLE_TYPE_COLUMNS = {
  plasma: 'blood-plasma',
  pbmc: 'peripheral-blood-cells-vital',
  buffyCoat: 'buffy-coat',
} as const;

const NAMED_SAMPLE_TYPES = new Set<string>(Object.values(SAMPLE_TYPE_COLUMNS));

/* eslint-disable @typescript-eslint/no-explicit-any -- FHIR MeasureReport JSON */

/** "C34.1 ..." -> "C34". Anything that doesn't start with an ICD-10 code is 'unknown'. */
function diagnosisCode(text: string | undefined): string {
  return text?.match(/^[A-Z]\d{1,2}/)?.[0] ?? 'unknown';
}

function countOf(stratum: any): number {
  return stratum.population?.[0]?.count ?? 0;
}

/**
 * Turns the MeasureReports returned by each site into table rows.
 *
 * - group `patient`: stratified by diagnosis, gives patient counts
 * - group `specimen`: stratified by diagnosis x sample type, gives sample counts
 *
 * If `diagnosisFilter` is non-empty, only those diagnoses are counted
 * (and 'unknown' is dropped).
 */
export function aggregateSiteReports(
  measureReports: Map<string, { group: unknown[] }>,
  siteNames: Map<string, string>,
  diagnosisFilter: string[]
): SiteReport[] {
  const included = (diagnosis: string) =>
    diagnosisFilter.length === 0 ||
    (diagnosis !== 'unknown' && diagnosisFilter.includes(diagnosis));

  const rows: SiteReport[] = [];

  measureReports.forEach((report, siteKey) => {
    const diagnoses = new Map<string, DiagnosisDetail>();
    const siteSampleCounts: SampleCounts = {};
    let patientCount = 0;
    let sampleCount = 0;

    const detailFor = (diagnosis: string) => {
      let detail = diagnoses.get(diagnosis);
      if (!detail) {
        detail = { diagnosis, patient: 0, samples: 0, sampleCounts: {} };
        diagnoses.set(diagnosis, detail);
      }
      return detail;
    };

    for (const group of (report.group ?? []) as any[]) {
      const strata: any[] = group.stratifier?.[0]?.stratum ?? [];
      const groupCode = group.code?.coding?.[0]?.code;

      if (groupCode === 'patient') {
        for (const stratum of strata) {
          const diagnosis = diagnosisCode(stratum.value?.text);
          if (!included(diagnosis)) continue;
          const count = countOf(stratum);
          detailFor(diagnosis).patient += count;
          patientCount += count;
        }
      }

      if (groupCode === 'specimen') {
        for (const stratum of strata) {
          const components: any[] = stratum.component ?? [];
          const componentText = (code: string): string | undefined =>
            components.find((c) => c.code?.coding?.[0]?.code === code)?.value
              ?.text;

          const diagnosis = diagnosisCode(componentText('sample-diagnosis'));
          if (!included(diagnosis)) continue;
          const sampleType = componentText('sample-type') ?? 'unknown';
          const count = countOf(stratum);

          const detail = detailFor(diagnosis);
          detail.samples += count;
          detail.sampleCounts[sampleType] =
            (detail.sampleCounts[sampleType] ?? 0) + count;

          sampleCount += count;
          siteSampleCounts[sampleType] =
            (siteSampleCounts[sampleType] ?? 0) + count;
        }
      }
    }

    rows.push({
      site: siteNames.get(siteKey) ?? 'Unknown',
      detail: [...diagnoses.values()].sort((a, b) =>
        a.diagnosis.localeCompare(b.diagnosis)
      ),
      diagnosis: diagnoses.size,
      patient: patientCount,
      samples: sampleCount,
      sampleCounts: siteSampleCounts,
    });
  });

  return rows;
}

/* eslint-enable @typescript-eslint/no-explicit-any */

export function otherCount(counts: SampleCounts): number {
  return otherSampleTypes(counts).reduce((sum, t) => sum + t.value, 0);
}

export function otherSampleTypes(
  counts: SampleCounts
): { key: string; value: number }[] {
  return Object.entries(counts)
    .filter(([key]) => !NAMED_SAMPLE_TYPES.has(key))
    .map(([key, value]) => ({ key, value }));
}

export function totalSampleCounts(rows: SiteReport[]): AggregatedSampleCounts {
  const totals: AggregatedSampleCounts = {
    plasma: 0,
    pbmc: 0,
    buffyCoat: 0,
    other: 0,
  };
  for (const row of rows) {
    totals.plasma += row.sampleCounts[SAMPLE_TYPE_COLUMNS.plasma] ?? 0;
    totals.pbmc += row.sampleCounts[SAMPLE_TYPE_COLUMNS.pbmc] ?? 0;
    totals.buffyCoat += row.sampleCounts[SAMPLE_TYPE_COLUMNS.buffyCoat] ?? 0;
    totals.other += otherCount(row.sampleCounts);
  }
  return totals;
}
