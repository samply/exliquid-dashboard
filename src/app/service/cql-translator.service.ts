import { Inject, Injectable } from '@angular/core';
import {
  CatalogueService,
  LensConfig,
  QueryTranslator,
  Criteria,
  Condition,
  Operation,
  LENS_CONFIG_TOKEN,
} from '@samply/lens-core';

import { formatDate } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class CqlTranslatorService implements QueryTranslator {
  constructor(
    private catalogueService: CatalogueService,
    @Inject(LENS_CONFIG_TOKEN) private configuration: LensConfig
  ) {}

  alias = new Map<string, string>([
    ['icd10', 'http://fhir.de/CodeSystem/bfarm/icd-10-gm'],
    ['loinc', 'http://loinc.org'],
    ['sampletype', 'http://fhir.de/CodeSystem/bfarm/icd-10-gm'],
    ['exliquidSpecimen', 'http://dktk.dkfz.de/fhir/sid/exliquid-specimen'],
  ]);

  cqltemplate = new Map<string, string>([
    [
      'samplingDate',
      'exists from [Specimen] S\nwhere FHIRHelpers.ToDateTime(S.collection.collected) between {{D1}} and {{D2}}',
    ],
    ['sampleStatus', "exists from [Specimen] S\nwhere S.status = 'available'"],
  ]);

  criterionMap = new Map<string, { type: string; alias?: string[] }>([
    ['samplingDate', { type: 'samplingDate' }],
    ['sampleStatus', { type: 'sampleStatus' }],
  ]);

  criteria!: Criteria;

  codesystems: string[] = [];

  transform(query: Operation): string {
    this.criteria = this.catalogueService.getCriteria('diagnosis');
    this.codesystems = [
      // NOTE: We always need loinc, as the Deceased Stratifier is computed with it!!!
      "codesystem loinc: 'http://loinc.org'",
    ];
    const cqlHeader =
      'library Retrieve\n' +
      "using FHIR version '4.0.0'\n" +
      "include FHIRHelpers version '4.0.0'\n" +
      "codesystem SampleMaterialType: 'https://fhir.bbmri.de/CodeSystem/SampleMaterialType'\n" +
      '\n';

    let singletons: string = this.configuration.backendMeasureReplacement
      ? 'EXLIQUID_STRAT_DEF_IN_INITIAL_POPULATION\n'
      : // ? 'EXLIQUID_STRAT_W_ALIQUOTS\n'
        'define InInitialPopulation:\nexists ExliquidSpecimenWithAliquot \n and:\n';

    query.children.forEach((criterion: Operation | Condition) => {
      singletons += this.getSingleton(criterion);
    });

    if (query.children.length == 0) {
      singletons += 'true';
    } else {
      singletons = singletons.slice(0, -5);
    }

    // if (singletons.includes("S.status = 'available'")) {
    //   this.configuration.resultRequests[1].cql =
    //     this.configuration.resultRequests[1].cql +
    //     ' from [Specimen] S\n' +
    //     " where (S.identifier.system contains 'http://dktk.dkfz.de/fhir/sid/exliquid-specimen'\n) and (S.status = 'available')"
    // } else {
    //   this.configuration.resultRequests[1].cql =
    //     this.configuration.resultRequests[1].cql +
    //     ' from [Specimen] S\n' +
    //     " where (S.identifier.system contains 'http://dktk.dkfz.de/fhir/sid/exliquid-specimen')\n" 
    // }

    // console.log(
    //   cqlHeader +
    //     this.getCodesystems() +
    //     'context Patient\n' +
    //     this.configuration.resultRequests
    //       .map((request) => request.cql)
    //       .join('') +
    //     singletons
    // );

    return (
      cqlHeader +
      this.getCodesystems() +
      'context Patient\n' +
      this.configuration.resultRequests.map((request) => request.cql).join('') +
      singletons
    );
  }

  getSingleton(criterion: Operation | Condition): string {
    let expression = '';
    if (criterion instanceof Condition) {
      const myCriterion = this.criterionMap.get(criterion.key);
      if (myCriterion) {
        const myCQL = this.cqltemplate.get(myCriterion.type);
        if (myCQL) {
          expression += '(';
          switch (myCriterion.type) {
            case 'sampleStatus': {
              if (typeof criterion.value === 'string') {
                if (criterion.value.slice(-1) === '%') {
                  const mykey = criterion.value.slice(0, -2);
                  if (this.criteria.values != undefined) {
                    let expandedValues = this.criteria.values
                      .filter((value) => value.key.indexOf(mykey) != -1)
                      .map((value) => value.key);
                    expression += this.getSingleton(
                      new Condition(
                        criterion.key,
                        criterion.type,
                        criterion.system,
                        expandedValues
                      )
                    ).substring(1);
                  }
                } else {
                  expression +=
                    this.substituteCQLExpression(
                      criterion.key,
                      myCriterion.alias,
                      myCQL,
                      criterion.value as string
                    ) + ') and\n';
                }
              }
              if (typeof criterion.value === 'boolean') {
                expression +=
                  this.substituteCQLExpression(
                    criterion.key,
                    myCriterion.alias,
                    myCQL
                  ) + ') and\n';
              }
              if (criterion.value instanceof Array<string>) {
                if (criterion.value.length === 1) {
                  expression +=
                    this.substituteCQLExpression(
                      criterion.key,
                      myCriterion.alias,
                      myCQL,
                      criterion.value[0]
                    ) + ') and\n';
                } else {
                  criterion.value.forEach((value: string) => {
                    expression +=
                      '(' +
                      this.substituteCQLExpression(
                        criterion.key,
                        myCriterion.alias,
                        myCQL,
                        value
                      ) +
                      ') or\n';
                  });
                  expression = expression.slice(0, -4) + ') and\n';
                }
              }
              break;
            }
            case 'samplingDate': {
              if (
                typeof criterion.value == 'object' &&
                !(criterion.value instanceof Array) &&
                criterion.value.min instanceof Date &&
                criterion.value.max instanceof Date
              ) {
                expression +=
                  this.substituteCQLExpressionDate(
                    criterion.key,
                    myCriterion.alias,
                    myCQL,
                    '',
                    criterion.value.min as Date,
                    criterion.value.max as Date
                  ) + ') and\n';
              }
              break;
            }
          }
        }
      }
    }
    if (criterion instanceof Operation) {
      if (criterion.children.length > 1) {
        expression += '(';
      }
      criterion.children.forEach((criterionEntity: Operation | Condition) => {
        if (criterionEntity.isEmpty()) {
          // This needs to be catched, because we currently don't block invalid queries
          console.warn(
            `Detected empty criterion entity ${criterionEntity.key}`
          );
        } else if (criterionEntity instanceof Operation) {
          expression += '(';
          if (criterionEntity.children[0] instanceof Condition) {
            expression += this.getSingleton(criterionEntity.children[0]);
          }
          if (criterionEntity.children[0] instanceof Operation) {
            expression += '(';
            criterionEntity.children[0].children.forEach(
              (criterionEntityInner: Operation | Condition) => {
                expression += this.getSingleton(criterionEntityInner);
                expression = expression.slice(0, -4) + 'or\n';
              }
            );
            expression = expression.slice(0, -4) + ') and\n';
          }
          if (criterionEntity.children[1] instanceof Condition) {
            expression += this.getSingleton(criterionEntity.children[1]);
          }
          if (criterionEntity.children[1] instanceof Operation) {
            expression += '(';
            criterionEntity.children[1].children.forEach(
              (criterionEntityInner: Operation | Condition) => {
                expression += this.getSingleton(criterionEntityInner);
                expression = expression.slice(0, -4) + 'or\n';
              }
            );
            expression = expression.slice(0, -4) + ') and\n';
          }
          expression = expression.slice(0, -5) + ') or\n';
        } else {
          expression +=
            this.getSingleton(criterionEntity).slice(0, -5) +
            ` ${criterion.operand.toLowerCase()} `;
        }
      });
      if (criterion.children.length > 1) {
        expression = expression.slice(0, -4) + ') and\n';
      } else {
        expression = expression.slice(0, -4) + ' and\n';
      }
    }
    return expression;
  }

  substituteCQLExpression(
    key: string,
    alias: string[] | undefined,
    cql: string,
    value?: string,
    min?: number,
    max?: number
  ): string {
    let cqlString: string;
    if (value) {
      cqlString = cql.replace(new RegExp('{{C}}'), value);
    } else {
      cqlString = cql;
    }
    cqlString = cqlString.replace(new RegExp('{{K}}'), key);
    if (alias && alias[0]) {
      cqlString = cqlString.replace(new RegExp('{{A1}}', 'g'), alias[0]);
      const systemExpression =
        'codesystem ' + alias[0] + ": '" + this.alias.get(alias[0]) + "'";
      if (!this.codesystems.includes(systemExpression)) {
        this.codesystems.push(systemExpression);
      }
    }
    if (alias && alias[1]) {
      cqlString = cqlString.replace(new RegExp('{{A2}}', 'g'), alias[1]);
      const systemExpression =
        'codesystem ' + alias[1] + ": '" + this.alias.get(alias[1]) + "'";
      if (!this.codesystems.includes(systemExpression)) {
        this.codesystems.push(systemExpression);
      }
    }
    if (min != undefined) {
      cqlString = cqlString.replace(new RegExp('{{D1}}'), min.toString());
    }
    if (max != undefined) {
      cqlString = cqlString.replace(new RegExp('{{D2}}'), max.toString());
    }
    return cqlString;
  }

  getCodesystems(): string {
    let codesystems = '';
    this.codesystems.forEach((systems) => {
      codesystems += systems + '\n';
    });
    if (codesystems.length > 0) {
      codesystems += '\n';
    }
    return codesystems;
  }

  substituteCQLExpressionDate(
    key: string,
    alias: string[] | undefined,
    cql: string,
    value?: string,
    min?: Date,
    max?: Date
  ): string {
    let cqlString: string;
    if (value) {
      cqlString = cql.replace(new RegExp('{{C}}'), value);
      while (cqlString.search('{{C}}') != -1) {
        cqlString = cqlString.replace(new RegExp('{{C}}'), value);
      }
    } else {
      cqlString = cql;
    }
    cqlString = cqlString.replace(new RegExp('{{K}}'), key);
    if (alias && alias[0]) {
      cqlString = cqlString.replace(new RegExp('{{A1}}', 'g'), alias[0]);
      if (alias[0] != 'icd10' && alias[0] != 'SampleMaterialType') {
        const systemExpression =
          'codesystem ' + alias[0] + ": '" + this.alias.get(alias[0]) + "'";
        if (!this.codesystems.includes(systemExpression)) {
          //this doesn't work
          this.codesystems.push(systemExpression);
        }
      }
    }
    if (alias && alias[1]) {
      cqlString = cqlString.replace(new RegExp('{{A2}}', 'g'), alias[1]);
      const systemExpression =
        'codesystem ' + alias[1] + ": '" + this.alias.get(alias[1]) + "'";
      if (!this.codesystems.includes(systemExpression)) {
        this.codesystems.push(systemExpression);
      }
    }
    if (min) {
      cqlString = cqlString.replace(
        new RegExp('{{D1}}'),
        '@' + formatDate(min, 'yyyy-MM-dd', 'en_US')
      );
    }
    if (max) {
      cqlString = cqlString.replace(
        new RegExp('{{D2}}'),
        '@' + formatDate(max, 'yyyy-MM-dd', 'en_US')
      );
    }
    return cqlString;
  }
}
