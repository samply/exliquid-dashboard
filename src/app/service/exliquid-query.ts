import { exliquid, exliquid2 } from '../model/measures';

/** Only samples collected on or after this date are counted. */
const SAMPLES_SINCE = new Date(2021, 0, 1);

export interface ExliquidQueryParams {
  /** Count samples collected up to and including this date. */
  until: Date;
  /** Only count specimens with status 'available'. */
  availableOnly: boolean;
}

const CQL_HEADER =
  'library Retrieve\n' +
  "using FHIR version '4.0.0'\n" +
  "include FHIRHelpers version '4.0.0'\n" +
  "codesystem SampleMaterialType: 'https://fhir.bbmri.de/CodeSystem/SampleMaterialType'\n" +
  '\n' +
  // loinc is always needed, the Deceased stratifier is computed with it.
  "codesystem loinc: 'http://loinc.org'\n" +
  '\n' +
  'context Patient\n';

function cqlDate(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `@${yyyy}-${mm}-${dd}`;
}

/**
 * Builds the CQL library sent to the sites. The EXLIQUID_* tokens are replaced
 * by Focus at each site with the actual definitions and stratifiers.
 *
 * The output matches what the old Lens CqlTranslatorService produced.
 */
export function buildCql({
  until,
  availableOnly,
}: ExliquidQueryParams): string {
  const sampledInRange =
    '(exists from [Specimen] S\n' +
    'where FHIRHelpers.ToDateTime(S.collection.collected) between ' +
    `${cqlDate(SAMPLES_SINCE)} and ${cqlDate(until)})`;
  const available = "(exists from [Specimen] S\nwhere S.status = 'available')";

  const specimenDefinitions = availableOnly
    ? 'EXLIQUID_CQL_AVAILABLE_SPECIMEN '
    : 'EXLIQUID_CQL_SPECIMEN ';
  const population = availableOnly
    ? `(${sampledInRange} and ${available} )`
    : sampledInRange;

  return (
    CQL_HEADER +
    'EXLIQUID_CQL_DIAGNOSIS ' +
    specimenDefinitions +
    'EXLIQUID_STRAT_DEF_IN_INITIAL_POPULATION\n' +
    population
  );
}

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}

export function fromBase64(base64: string): string {
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/**
 * Wraps the CQL into the base64 JSON envelope Focus expects:
 * `{ lang: 'cql', lib: <FHIR Library>, measure: <FHIR Measure> }`.
 */
export function buildFocusQuery(cql: string): string {
  const libraryUrl = `urn:uuid:${crypto.randomUUID()}`;
  const measureUrl = `urn:uuid:${crypto.randomUUID()}`;

  const lib = {
    resourceType: 'Library',
    url: libraryUrl,
    status: 'active',
    type: {
      coding: [
        {
          system: 'http://terminology.hl7.org/CodeSystem/library-type',
          code: 'logic-library',
        },
      ],
    },
    content: [{ contentType: 'text/cql', data: toBase64(cql) }],
  };

  const measure = {
    resourceType: 'Measure',
    url: measureUrl,
    status: 'active',
    subjectCodeableConcept: {
      coding: [
        { system: 'http://hl7.org/fhir/resource-types', code: 'Patient' },
      ],
    },
    library: libraryUrl,
    scoring: {
      coding: [
        {
          system: 'http://terminology.hl7.org/CodeSystem/measure-scoring',
          code: 'cohort',
        },
      ],
    },
    group: [exliquid.measure, exliquid2.measure],
  };

  return toBase64(JSON.stringify({ lang: 'cql', lib, measure }));
}
