export const exliquid = {
  key: 'exliquid',
  measure: {
    extension: [
      {
        url: 'http://hl7.org/fhir/us/cqfmeasures/StructureDefinition/cqfm-populationBasis',
        valueCode: 'boolean',
      },
    ],
    code: {
      coding: [
        {
          system: 'https://dktk.dkfz.de/fhir/CodeSystem/exliquid-measure-group',
          code: 'patient',
        },
      ],
    },
    population: [
      {
        code: {
          coding: [
            {
              system:
                'http://terminology.hl7.org/CodeSystem/measure-population',
              code: 'initial-population',
            },
          ],
        },
        criteria: {
          language: 'text/cql-identifier',
          expression: 'InInitialPopulation',
        },
      },
    ],
    stratifier: [
      {
        code: {
          coding: [
            {
              system:
                'https://dktk.dkfz.de/fhir/CodeSystem/exliquid-stratifier',
              code: 'diagnosis',
            },
          ],
        },
        criteria: {
          language: 'text/cql-identifier',
          expression: 'Diagnosis',
        },
      },
    ],
  },
  cql: `EXLIQUID_CQL_DIAGNOSIS `,
  // cql: 'EXLIQUID_ALIQUOTS_CQL_DIAGNOSIS',
};

export const exliquid2 = {
  key: 'exliquid',
  measure: {
    extension: [
      {
        url: 'http://hl7.org/fhir/us/cqfmeasures/StructureDefinition/cqfm-populationBasis',
        valueCode: 'Specimen',
      },
    ],
    code: {
      coding: [
        {
          system: 'https://dktk.dkfz.de/fhir/CodeSystem/exliquid-measure-group',
          code: 'specimen',
        },
      ],
    },
    population: [
      {
        code: {
          coding: [
            {
              system:
                'http://terminology.hl7.org/CodeSystem/measure-population',
              code: 'initial-population',
            },
          ],
        },
        criteria: {
          language: 'text/cql-identifier',
          expression: 'ExliquidSpecimen',
          // expression: 'ExliquidSpecimenWithAliquot',
        },
      },
    ],
    stratifier: [
      {
        component: [
          {
            code: {
              coding: [
                {
                  system:
                    'https://dktk.dkfz.de/fhir/CodeSystem/exliquid-stratifier',
                  code: 'sample-diagnosis',
                },
              ],
            },
            criteria: {
              language: 'text/cql-identifier',
              expression: 'Diagnosis',
            },
          },
          {
            code: {
              coding: [
                {
                  system:
                    'https://dktk.dkfz.de/fhir/CodeSystem/exliquid-stratifier',
                  code: 'sample-type',
                },
              ],
            },
            criteria: {
              language: 'text/cql-identifier',
              expression: 'SampleType',
            },
          },
        ],
      },
    ],
  },
  cql: 'EXLIQUID_CQL_SPECIMEN DKTK_REPLACE_SPECIMEN_STRATIFIER ',
  // cql: 'EXLIQUID_ALIQUOTS_CQL_SPECIMEN',
};
