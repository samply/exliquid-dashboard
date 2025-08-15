import { Component, inject } from '@angular/core';
import {
  Condition,
  Operation,
  ResultRendererComponent,
} from '@samply/lens-core';
import { UnrestrictedMeasure } from '@samply/lens-core';
import { MessageService } from 'primeng/api';

import {
  SiteReport,
  DiagnosisDetail,
  SampleCounts,
  AggregatedSampleCounts,
} from './../../model/report';

@Component({
  selector: 'app-expanding-result-table',
  templateUrl: './expanding-result-table.component.html',
  styleUrls: ['./expanding-result-table.component.css'],
})
export class ExpandingResultTableComponent extends ResultRendererComponent {
  private messageService = inject(MessageService);

 sitesNames = new Map<string, string>([
  ['frankfurt', 'Frankfurt'],
  ['muenchen-tum', 'München TUM'],
  ['freiburg', 'Freiburg'],
  ['berlin-test', 'Berlin'],
  ['dresden', 'Dresden'],
  ['mainz', 'Mainz'],
  ['essen', 'Essen'],
  ['luebeck', 'UKSH(Lübeck)']
]);

  private unfilteredMeasures: UnrestrictedMeasure[] = [];
  private whitelistDiagnosis: string[] = [];
  public siteCount = 0;

  public checkedAvailable = false;

  protected override handleUpdatedData(measures: UnrestrictedMeasure[]) {
    const sitereports: SiteReport[] = [];
    this.siteCount = 0;
  
    measures.forEach((siteEntry) => {
      const measureReports = siteEntry.stratifier;
  
      const diagnosisMap = new Map<string, DiagnosisDetail>();
      const siteSampleCounts: SampleCounts = {};
      let diagnosisCount = 0;
      let patientCount = 0;
      let sampleCount = 0;
  
      measureReports.forEach((report: any) => {
        report.group.forEach((group: any) => {
          const groupCode = group.code?.coding?.[0]?.code;
  
          if (groupCode === 'patient') {
            const stratifier = group.stratifier?.[0];
            stratifier?.stratum?.forEach((stratum: any) => {
            const diagnosis = stratum.value?.text?.match(/^[A-Z]\d{1,2}/)?.[0] || 'unknown';

              const count = stratum.population?.[0]?.count ?? 0;
  
              let detail = diagnosisMap.get(diagnosis);
              if (!detail) {
                detail = {
                  diagnosis,
                  patient: 0,
                  samples: 0,
                  sampleCounts: {}
                };
                diagnosisMap.set(diagnosis, detail);
                diagnosisCount++;
              }
  
              detail.patient += count;
              patientCount += count;
            });
          }
  
          if (groupCode === 'specimen') {
            const stratifier = group.stratifier?.[0];
            stratifier?.stratum?.forEach((stratum: any) => {
              const components = stratum.component || [];
              const diagnosis = components.find((c: any) => c.code?.coding?.[0]?.code === 'sample-diagnosis')?.value?.text.match(/^[A-Z]\d{1,2}/)?.[0] || 'unknown';
              const sampleType = components.find((c: any) => c.code?.coding?.[0]?.code === 'sample-type')?.value?.text || 'unknown';
              const count = stratum.population?.[0]?.count ?? 0;
  
              let detail = diagnosisMap.get(diagnosis);
              if (!detail) {
                detail = {
                  diagnosis,
                  patient: 0,
                  samples: 0,
                  sampleCounts: {}
                };
                diagnosisMap.set(diagnosis, detail);
                diagnosisCount++;
              }
  
              // Update diagnosis-level
              detail.samples += count;
              detail.sampleCounts[sampleType] = (detail.sampleCounts[sampleType] || 0) + count;
  
              // Update site-level
              sampleCount += count;
              siteSampleCounts[sampleType] = (siteSampleCounts[sampleType] || 0) + count;
            });
          }
        });
      });
  
      sitereports.push({
        site: this.sitesNames.get(siteEntry.key) || 'Unknown',
        detail: Array.from(diagnosisMap.values()),
        diagnosis: diagnosisCount,
        patient: patientCount,
        samples: sampleCount,
        sampleCounts: siteSampleCounts
      });
      this.siteCount++;
    });
  
    this.reports = sitereports;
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

  reports: SiteReport[] = [];

  diagnosisSet: Set<string> = new Set();
  diagnosis = 0;
  patients = 0;
  samples = 0;
  plasma = 0;
  pbmc = 0;
  buffyCoat = 0;
  other = 0;

  addFilter(diagnossi: string[]) {
    this.whitelistDiagnosis = diagnossi;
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


      element.detail.forEach((detail) => {
        this.diagnosisSet.add(detail.diagnosis);
      });
    });

    const counts = this.aggregateSampleCounts(this.reports)
    this.plasma = counts.plasma
    this.pbmc = counts.pbmc
    this.buffyCoat = counts.buffyCoat
    this.other = counts.other

    this.diagnosis = this.diagnosisSet.size;
  }

  toggleCompareData(compareDates: Date): void {
    this.comparingDate = compareDates;
    this.sendQuery();
  }

  comparingDate: Date = new Date();

  visible = false;

  showDialog() {
    this.visible = true;
  }

  sortReportByDiagnosis(report: SiteReport[]): SiteReport[] {
    report.forEach((element) => {
      element.detail.sort((left, right) => (left > right ? 1 : -1));
    });
    return report;
  }


getOtherCount(report: SiteReport): number {
  const excludedTypes = ['blood-plasma', 'peripheral-blood-cells-vital', 'buffy-coat'];
  
  return Object.entries(report.sampleCounts)
    .filter(([sampleType]) => !excludedTypes.includes(sampleType))
    .reduce((total, [, count]) => total + count, 0);
}

aggregateSampleCounts(siteReports: SiteReport[]): AggregatedSampleCounts {
  return siteReports.reduce((totals, siteReport) => {
    // Iterate through each sample type in the site's sampleCounts
    Object.entries(siteReport.sampleCounts).forEach(([sampleType, count]) => {
      console.log("test")
      switch (sampleType) {
        case 'blood-plasma':
          totals.plasma += count;
          break;
        case 'peripheral-blood-cells-vital':
          totals.pbmc += count;
          break;
        case 'buffy-coat':
          totals.buffyCoat += count;
          break;
        default:
          totals.other += count;
          break;
      }
    });
    return totals;
  }, {
    plasma: 0,
    pbmc: 0,
    buffyCoat: 0,
    other: 0
  });
}

getOtherCountForDiagnosis(diagnosisDetail: DiagnosisDetail): number {
  const excludedTypes = new Set(['blood-plasma', 'peripheral-blood-cells-vital', 'buffy-coat']);
  
  return Object.entries(diagnosisDetail.sampleCounts)
    .reduce((total, [sampleType, count]) => {
      return excludedTypes.has(sampleType) ? total : total + count;
    }, 0);
}

// In your component
getOtherSampleTypes(sampleCounts: SampleCounts): Array<{key: string, value: number}> {
  const excludedTypes = new Set(['blood-plasma', 'peripheral-blood-cells-vital', 'buffy-coat']);
  
  return Object.entries(sampleCounts)
    .filter(([key]) => !excludedTypes.has(key))
    .map(([key, value]) => ({ key, value }));
}
}
