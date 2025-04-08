import { Component, inject } from '@angular/core';
import {
  Condition,
  Measure,
  Operation,
  ResultRendererComponent,
} from '@samply/lens-core';
import { UnrestrictedMeasure } from '@samply/lens-core';
import { MessageService } from 'primeng/api';

import {
  siteReport,
  combinedSiteReport,
  diagnosisDetail,
} from './../../model/report';

@Component({
  selector: 'app-expanding-result-table',
  templateUrl: './expanding-result-table.component.html',
  styleUrls: ['./expanding-result-table.component.css'],
})
export class ExpandingResultTableComponent extends ResultRendererComponent {
  private messageService = inject(MessageService);

  private unfilteredMeasures: UnrestrictedMeasure[] = [];
  private whitelistDiagnosis: string[] = [];
  public siteCount = 0;

  public checkedAvailable = false;

  protected override handleUpdatedData(measures: UnrestrictedMeasure[]) {
    this.unfilteredMeasures = measures;

    const tmpArray: siteReport[] = [];
    measures.forEach(function (measure) {
      let patient = 0;
      let diagnosis = 0;
      const diagnosisDetail: diagnosisDetail[] = [];
      let specimen = 0;
      let plasma = 0;
      let pbmc = 0;
      let other = 0;

      let blood_serum = 0;
      let whole_blood = 0;
      let derivative_other = 0;
      let buffyCoat = 0;
      let blood_null = 0;
      let tissue_other = 0;
      let liquid_other = 0;

      measure.stratifier[0].group.forEach(function (group: {
        stratifier: {
          stratum: {
            component: any;
            value: { text: string };
            population: { count: number }[];
          }[];
        }[];
        code: { coding: { code: string }[] };
        population: { count: number }[];
      }) {
        if (group.code.coding[0].code == 'patient') {
          patient = group.population[0].count;
          if (group.stratifier[0].stratum != undefined) {
            group.stratifier[0].stratum.forEach(function (stratum) {
              diagnosis = +diagnosis + 1;
              if (
                diagnosisDetail.find(
                  (element) => element.diagnosis == stratum.value.text
                )
              ) {
                let index = 0;
                for (const element of diagnosisDetail) {
                  if (element.diagnosis == stratum.value.text) {
                    break;
                  } else {
                    index++;
                  }
                }
                diagnosisDetail[index].patient = stratum.population[0].count;
              } else {
                diagnosisDetail.push({
                  diagnosis: stratum.value.text,
                  patient: stratum.population[0].count,
                  samples: 0,
                  plasma: 0,
                  pbmc: 0,
                  other: 0,
                  blood_serum: 0,
                  whole_blood: 0,
                  derivative_other: 0,
                  buffyCoat: 0,
                  blood_null: 0,
                  tissue_other: 0,
                  liquid_other: 0,
                });
              }
            });
          }
        }
        if (group.code.coding[0].code == 'specimen') {
          if (group.stratifier[0].stratum != undefined) {
            group.stratifier[0].stratum.forEach(function (stratum) {
              const tmpOb = diagnosisDetail.find(
                (element) =>
                  element.diagnosis == stratum.component[0].value.text
              );
              if (tmpOb != undefined) {
                if (stratum.component[1].value.text == 'blood-plasma') {
                  tmpOb;
                  plasma = plasma + stratum.population[0].count;
                  tmpOb.plasma = stratum.population[0].count;
                } else if (
                  stratum.component[1].value.text ==
                  'peripheral-blood-cells-vital'
                ) {
                  pbmc = pbmc + stratum.population[0].count;
                  tmpOb.pbmc = stratum.population[0].count;
                } else if (stratum.component[1].value.text == 'whole-blood') {
                  other = other + stratum.population[0].count;
                  tmpOb.other = tmpOb.other + stratum.population[0].count;
                  whole_blood = whole_blood + stratum.population[0].count;
                  tmpOb.whole_blood =
                    tmpOb.whole_blood + stratum.population[0].count;
                } else if (stratum.component[1].value.text == 'null') {
                  other = other + stratum.population[0].count;
                  tmpOb.other = tmpOb.other + stratum.population[0].count;
                  blood_null = blood_null + stratum.population[0].count;
                  tmpOb.blood_null =
                    tmpOb.blood_null + stratum.population[0].count;
                } else if (
                  stratum.component[1].value.text == 'derivative-other'
                ) {
                  other = other + stratum.population[0].count;
                  tmpOb.other = tmpOb.other + stratum.population[0].count;
                  derivative_other =
                    derivative_other + stratum.population[0].count;
                  tmpOb.derivative_other =
                    tmpOb.derivative_other + stratum.population[0].count;
                } else if (stratum.component[1].value.text == 'buffy-coat') {
                  buffyCoat = buffyCoat + stratum.population[0].count;
                  tmpOb.buffyCoat = stratum.population[0].count;
                  /*
                  other = other + stratum.population[0].count;
                  tmpOb.other = tmpOb.other + stratum.population[0].count;
                  buffyCoat = buffyCoat + stratum.population[0].count;
                  tmpOb.buffyCoat =
                    tmpOb.buffyCoat + stratum.population[0].count;
                  */
                } else if (stratum.component[1].value.text == 'tissue-other') {
                  other = other + stratum.population[0].count;
                  tmpOb.other = tmpOb.other + stratum.population[0].count;
                  tissue_other = tissue_other + stratum.population[0].count;
                  tmpOb.tissue_other =
                    tmpOb.tissue_other + stratum.population[0].count;
                } else if (stratum.component[1].value.text == 'liquid-other') {
                  other = other + stratum.population[0].count;
                  tmpOb.other = tmpOb.other + stratum.population[0].count;
                  liquid_other = liquid_other + stratum.population[0].count;
                  tmpOb.liquid_other =
                    tmpOb.liquid_other + stratum.population[0].count;
                } else if (stratum.component[1].value.text == 'blood-serum') {
                  other = other + stratum.population[0].count;
                  tmpOb.other = tmpOb.other + stratum.population[0].count;
                  blood_serum = blood_serum + stratum.population[0].count;
                  tmpOb.blood_serum =
                    tmpOb.blood_serum + stratum.population[0].count;
                } else {
                  console.log('Other Sample Type');
                  console.log(stratum.component[1].value.text);
                  console.log('Count: ' + stratum.population[0].count);
                  other = other + stratum.population[0].count;
                  tmpOb.other = tmpOb.other + stratum.population[0].count;
                }
                specimen = specimen + stratum.population[0].count;
                tmpOb.samples = tmpOb.samples + stratum.population[0].count;
              } else {
                if (stratum.component[1].value.text == 'blood-plasma') {
                  plasma = plasma + stratum.population[0].count;
                  diagnosisDetail.push({
                    diagnosis: stratum.component[0].value.text,
                    patient: 0,
                    samples: stratum.population[0].count,
                    plasma: stratum.population[0].count,
                    pbmc: 0,
                    other: 0,
                    blood_serum: 0,
                    whole_blood: 0,
                    derivative_other: 0,
                    buffyCoat: 0,
                    blood_null: 0,
                    tissue_other: 0,
                    liquid_other: 0,
                  });
                }
                if (
                  stratum.component[1].value.text ==
                  'peripheral-blood-cells-vital'
                ) {
                  plasma = plasma + stratum.population[0].count;
                  diagnosisDetail.push({
                    diagnosis: stratum.component[0].value.text,
                    patient: 0,
                    samples: stratum.population[0].count,
                    plasma: 0,
                    pbmc: stratum.population[0].count,
                    other: 0,
                    blood_serum: 0,
                    whole_blood: 0,
                    derivative_other: 0,
                    buffyCoat: 0,
                    blood_null: 0,
                    tissue_other: 0,
                    liquid_other: 0,
                  });
                }
                if (
                  stratum.component[1].value.text !=
                    'peripheral-blood-cells-vital' ||
                  stratum.component[1].value.text == 'blood-plasma'
                ) {
                  diagnosisDetail.push({
                    diagnosis: stratum.component[0].value.text,
                    patient: 0,
                    samples: stratum.population[0].count,
                    plasma: 0,
                    pbmc: 0,
                    other: stratum.population[0].count,

                    blood_serum: 0,
                    whole_blood: 0,
                    derivative_other: 0,
                    buffyCoat: 0,
                    blood_null: 0,
                    tissue_other: 0,
                    liquid_other: 0,
                  });
                }
                specimen = specimen + stratum.population[0].count;
              }
            });
          }
        }
      });
      tmpArray.push({
        site: measure.key,
        diagnosis: diagnosis,
        samples: specimen,
        patient: patient,
        plasma: plasma,
        pbmc: pbmc,
        buffyCoat: buffyCoat,
        other: other,
        detail: diagnosisDetail,
      });
    });

    this.firstReport = this.sortReportByDiagnosis(tmpArray);
    this.secondReport = tmpArray;

    this.reports = this.combineReports(this.firstReport, this.secondReport);
    this.filter();
    this.siteCount = Math.round((100 / 7) * this.reports.length);
    this.calcHeader();
  }

  sendQuery() {
    this.queryService.clear();
    this.siteCount = 0;

    let query!: Operation | Condition;

    if (this.checkedAvailable) {
      query = new Operation('AND', [
        new Condition('samplingDate', 'BETWEEN', '', {
          min: new Date('2021-01-01'),
          max: this.comparingDate,
        }),
        new Condition('sampleStatus', 'EQUALS', '', 'available', 'available'),
      ]);
    } else {
      query = new Condition('samplingDate', 'BETWEEN', '', {
        min: new Date('2021-01-01'),
        max: this.comparingDate,
      });
    }

    this.queryService.create(query);
    this.queryService.send().catch((err) => {
      console.error(err);
      confirm(
        'We’re having trouble connecting to our central services. Please try reloading the page. If the issue persists, check back in a few minutes.'
      );
    });
  }

  runButton() {
    this.sendQuery();
  }

  compareDates = false;

  firstReport: siteReport[] = [];
  secondReport: siteReport[] = [];

  reports: combinedSiteReport[] = [];

  diagnosisSet: Set<string> = new Set();
  diagnosis = 0;
  patients = 0;
  samples = 0;
  plasma = 0;
  pbmc = 0;
  buffyCoat = 0;
  other = 0;

  combineReports(firstReport: siteReport[], secondReport: siteReport[]) {
    if (this.firstReport.length !== this.secondReport.length) {
      return [];
    }

    let reports: combinedSiteReport[] = new Array(this.firstReport.length).fill(
      {}
    );

    reports = reports.map((report, i) => ({
      site: firstReport[i].site,
      detail: firstReport[i].detail,
      diagnosis: firstReport[i].diagnosis,
      patient: firstReport[i].patient,
      samples: firstReport[i].samples,
      plasma: firstReport[i].plasma,
      pbmc: firstReport[i].pbmc,
      buffyCoat: firstReport[i].buffyCoat,
      other: firstReport[i].other,
      detailSecond: secondReport[i].detail,
      diagnosisSecond: secondReport[i].diagnosis,
      patientSecond: secondReport[i].patient,
      samplesSecond: secondReport[i].samples,
      plasmaSecond: secondReport[i].plasma,
      pbmcSecond: secondReport[i].pbmc,
      buffyCoatSecond: secondReport[i].buffyCoat,
    }));

    reports.forEach((element) => {
      switch (element.site) {
        case 'berlin':
        case 'berlin-test':
          element.site = 'Berlin';
          break;
        case 'dresden':
          element.site = 'Dresden';
          break;
        case 'essen':
          element.site = 'Essen';
          break;
        case 'frankfurt':
          element.site = 'Frankfurt';
          break;
        case 'freiburg':
          element.site = 'Freiburg';
          break;
        case 'mainz':
          element.site = 'Mainz';
          break;
        case 'mannheim':
          element.site = 'Mannheim';
          break;
        case 'muenchen-lmu':
          element.site = 'München(LMU)';
          break;
        case 'muenchen-tum':
          element.site = 'München(TUM)';
          break;
        case 'luebeck':
          element.site = 'UKSH (Lübeck)';
          break;
        case 'heidelberg':
          element.site = 'Heidelberg';
          break;
      }
    });

    return reports;
  }

  filterReports() {
    this.reports.forEach((report) => {
      report.patient = 0;
      report.diagnosis = 0;
      report.samples = 0;
      report.pbmc = 0;
      report.plasma = 0;
      report.diagnosisSecond = 0;
      report.patientSecond = 0;
      report.samplesSecond = 0;
      report.plasmaSecond = 0;
      report.pbmcSecond = 0;

      report.other = 0;

      /*       const blood_serum = 0;
      const whole_blood = 0;
      const derivative_other = 0;
      const buffyCoat = 0;
      const blood_null = 0;
      const tissue_other = 0;
      const liquid_other = 0; */

      report.detail.forEach((detail) => {
        let match = false;

        this.whitelistDiagnosis.forEach((dia) => {
          if (detail.diagnosis.match(dia + '.*')) {
            match = true;
          }
        });
        if (!match) {
          report.detail = report.detail.filter((obj) => {
            return obj !== detail;
          });
        } else {
          report.diagnosisSecond += 1;
          report.patientSecond += detail.patient;
          report.samplesSecond += detail.samples;
          report.plasmaSecond += detail.plasma;
          report.pbmcSecond += detail.pbmc;
        }
      });

      /*       report.detailSecond.forEach((detail) => {
        if (!diagnosis.includes(detail.diagnosis)) {
          report.detail = report.detail.filter((obj) => {
            return obj !== detail;
          });
        } else {
          report.diagnosisSecond += 1;
          report.patientSecond += detail.patient;
          report.samplesSecond += detail.samples;
          report.plasmaSecond += detail.plasma;
          report.pbmcSecond += detail.pbmc;
        }
      });
 */
      if (report.detail.length == 0) {
        this.reports.filter((obj) => {
          return obj !== report;
        });
      }
    });
  }

  filter() {
    if (this.whitelistDiagnosis.length == 0) {
      return;
    }
    this.filterReports();
    this.calcHeader();
  }

  addFilter(diagnossi: string[]) {
    this.whitelistDiagnosis = diagnossi;
    this.filter();
  }

  override ngOnInit(): void {
    super.ngOnInit();
    this.calcHeader();
  }

  calcHeader() {
    this.patients = 0;
    this.samples = 0;
    this.plasma = 0;
    this.pbmc = 0;
    this.other = 0;
    this.diagnosisSet.clear();

    this.reports.forEach((element) => {
      this.patients = this.patients + element.patient;
      this.samples = this.samples + element.samples;
      this.plasma = this.plasma + element.plasma;
      this.pbmc = this.pbmc + element.pbmc;
      this.other = this.other + element.other;

      element.detail.forEach((detail) => {
        this.diagnosisSet.add(detail.diagnosis);
      });
    });

    this.diagnosis = this.diagnosisSet.size;
  }

  toggleCompareData(compareDates: Date): void {
    console.log('Change Date');
    this.comparingDate = compareDates;
    this.sendQuery();
  }

  comparingDate: Date = new Date();

  visible = false;

  showDialog() {
    this.visible = true;
  }

  sortReportByDiagnosis(report: siteReport[]): siteReport[] {
    report.forEach((element) => {
      element.detail.sort((left, right) => (left > right ? 1 : -1));
    });
    return report;
  }
}
