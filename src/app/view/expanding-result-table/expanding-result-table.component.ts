import { Component, OnInit } from '@angular/core';
import { ResultRendererComponent } from '@samply/lens-core';
import { UnrestrictedMeasure } from '@samply/lens-core';

import { siteReport, combinedSiteReport, diagnosisDetail } from './../../model/report';

@Component({
  selector: 'app-expanding-result-table',
  templateUrl: './expanding-result-table.component.html',
  styleUrls: ['./expanding-result-table.component.css']
})
export class ExpandingResultTableComponent extends ResultRendererComponent {

  protected override handleUpdatedData(measures: UnrestrictedMeasure[]) {
    console.log("Measure")
    console.log(measures);

    const tmpArray: siteReport[] = [];

    measures.forEach(function (measure) {
      let patient = 0;
      let diagnosis = 0;
      let diagnosisDetail: diagnosisDetail[] = []
      let specimen = 0;
      let plasma = 0;
      let pbmc = 0;
      measure.stratifier[0].group.forEach(function (group: {
        stratifier: {stratum: { value: {text: string; }; population: { count: number; }[]; }[]}[];
        code: { coding: { code: string }[] };
        population: { count: number }[];
      }) {
        
        if (group.code.coding[0].code == 'patient') {
          patient = group.population[0].count;
          if(group.stratifier[0].stratum != undefined) {
            group.stratifier[0].stratum.forEach(function (stratum) {
              diagnosis =+ diagnosis + 1;
              diagnosisDetail.push({diagnosis: stratum.value.text, patient: stratum.population[0].count, samples: 0, plasma: 0, pbmc: 0})
            })
          }
        }
        if (group.code.coding[0].code == 'specimen') {
          specimen = group.population[0].count;

          if(group.stratifier[0].stratum != undefined) {
            group.stratifier[0].stratum.forEach(function (stratum) {
              console.log(stratum)
//              diagnosisDetail.push({diagnosis: stratum.value.text, patient: stratum.population[0].count, samples: 0, plasma: 0, pbmc: 0})
            })
          }

        }
      });
      tmpArray.push({
        site: measure.key,
        diagnosis: diagnosis,
        samples: specimen,
        patient: patient,
        plasma: 0,
        pbmc: 0,
        detail: diagnosisDetail,
      });
    });

    this.firstReport = tmpArray;
    this.secondReport = tmpArray;

    this.reports = this.combineReports(this.firstReport, this.secondReport);
    this.calcHeader();
  }

  ngAfterViewInit() {
    this.queryService.send();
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
      detailSecond: secondReport[i].detail,
      diagnosisSecond: secondReport[i].diagnosis,
      patientSecond: secondReport[i].patient,
      samplesSecond: secondReport[i].samples,
      plasmaSecond: secondReport[i].plasma,
      pbmcSecond: secondReport[i].pbmc,
    }));

    return reports;
  }

  filterReports(diagnosis: string[]) {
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

      report.detail.forEach((detail) => {
        if (!diagnosis.includes(detail.diagnosis)) {
          report.detail = report.detail.filter((obj) => {
            return obj !== detail;
          });
        } else {
          report.diagnosis += 1;
          report.patient += detail.patient;
          report.samples += detail.samples;
          report.plasma += detail.plasma;
          report.pbmc += detail.pbmc;
        }
      });

      report.detailSecond.forEach((detail) => {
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

      if (report.detail.length == 0) {
        this.reports.filter((obj) => {
          return obj !== report;
        });
      }
    });
  }

  filter(diagnosis: string[]) {
    // this.firstReport = this.data.fetchData(new Date("2023-02-20"));
    // this.secondReport = this.data.fetchData(new Date("2022-12-20"));
    if (diagnosis.length == 0) {
      return;
    }
    this.filterReports(diagnosis);
    this.calcHeader();
  }

  override ngOnInit(): void {
    // this.reports = this.combineReports(this.firstReport, this.secondReport)
    super.ngOnInit();
    this.calcHeader();
  }

  calcHeader() {
    this.patients = 0;
    this.samples = 0;
    this.plasma = 0;
    this.pbmc = 0;
    this.diagnosisSet.clear();

    this.reports.forEach((element) => {
      this.patients = this.patients + element.patient;
      this.samples = this.samples + element.samples;
      this.plasma = this.plasma + element.plasma;
      this.pbmc = this.pbmc + element.pbmc;

      element.detail.forEach((detail) => {
        this.diagnosisSet.add(detail.diagnosis);
      });
    });

    this.diagnosis = this.diagnosisSet.size;
  }

  toggleCompareData(compareDates: boolean): void {
    console.log(compareDates);
    this.compareDates = compareDates;
  }


}
