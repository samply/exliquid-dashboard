import { DecimalPipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { Subscription } from 'rxjs';

import {
  SAMPLE_TYPE_COLUMNS,
  aggregateSiteReports,
  otherCount,
  otherSampleTypes,
  totalSampleCounts,
} from '../../model/aggregate';
import { DiagnosisDetail, SiteReport } from '../../model/report';
import { sampleTypeLabel } from '../../model/sample-types';
import { SITES } from '../../model/sites';
import { buildCql, buildFocusQuery } from '../../service/exliquid-query';
import { SiteReports, SpotService } from '../../service/spot.service';
import { DateSelectorComponent } from '../date-selector/date-selector.component';
import { DiagnosisFilterComponent } from '../diagnosis-filter/diagnosis-filter.component';

/** One table line: either a site or one of its diagnoses (when expanded). */
type Row =
  | { kind: 'site'; site: SiteReport }
  | { kind: 'diagnosis'; site: SiteReport; detail: DiagnosisDetail };

type Counts = Pick<DiagnosisDetail, 'patient' | 'samples' | 'sampleCounts'>;

@Component({
  selector: 'app-expanding-result-table',
  imports: [
    DecimalPipe,
    MatButtonModule,
    MatCheckboxModule,
    MatMenuModule,
    MatProgressBarModule,
    MatSortModule,
    MatTableModule,
    DateSelectorComponent,
    DiagnosisFilterComponent,
  ],
  templateUrl: './expanding-result-table.component.html',
  styleUrl: './expanding-result-table.component.css',
})
export class ExpandingResultTableComponent {
  private readonly spot = inject(SpotService);
  private readonly siteNames = new Map(SITES.map((s) => [s.id, s.name]));

  readonly columns = [
    'expand',
    'site',
    'diagnosis',
    'patient',
    'samples',
    'plasma',
    'pbmc',
    'buffyCoat',
    'other',
  ];
  readonly totalSites = this.spot.sites.length;

  // Query inputs
  readonly until = signal(new Date());
  readonly availableOnly = signal(false);

  // Query state
  private readonly siteReports = signal<SiteReports>(new Map());
  readonly running = signal(false);
  readonly error = signal<string | null>(null);
  readonly hasQueried = signal(false);
  private subscription?: Subscription;

  // View state
  readonly diagnosisFilter = signal<string[]>([]);
  readonly expanded = signal(new Set<string>());
  readonly sort = signal<Sort>({ active: '', direction: '' });

  readonly reports = computed(() =>
    aggregateSiteReports(
      this.siteReports(),
      this.siteNames,
      this.diagnosisFilter()
    )
  );
  readonly siteCount = computed(() => this.siteReports().size);

  readonly totals = computed(() => {
    const reports = this.reports();
    const diagnoses = new Set(
      reports.flatMap((r) => r.detail.map((d) => d.diagnosis))
    );
    return {
      diagnosis: diagnoses.size,
      patient: reports.reduce((sum, r) => sum + r.patient, 0),
      samples: reports.reduce((sum, r) => sum + r.samples, 0),
      ...totalSampleCounts(reports),
    };
  });

  readonly stats = computed(() => {
    const t = this.totals();
    return [
      { label: 'Patients', value: t.patient },
      { label: 'Samples', value: t.samples },
      { label: 'Plasma', value: t.plasma },
      { label: 'PBMC', value: t.pbmc },
      { label: 'Buffy coat', value: t.buffyCoat },
      { label: 'Diagnoses', value: t.diagnosis },
    ];
  });

  readonly rows = computed<Row[]>(() => {
    const expanded = this.expanded();
    return this.sorted(this.reports()).flatMap((site): Row[] => [
      { kind: 'site', site },
      ...(expanded.has(site.site)
        ? site.detail.map(
            (detail): Row => ({ kind: 'diagnosis', site, detail })
          )
        : []),
    ]);
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.subscription?.unsubscribe());
  }

  runQuery(): void {
    this.subscription?.unsubscribe();
    this.siteReports.set(new Map());
    this.error.set(null);
    this.running.set(true);
    this.hasQueried.set(true);

    const cql = buildCql({
      until: this.until(),
      availableOnly: this.availableOnly(),
    });

    this.subscription = this.spot.query(buildFocusQuery(cql)).subscribe({
      next: (reports) => this.siteReports.set(reports),
      error: (err) => {
        console.error(err);
        this.running.set(false);
        this.error.set(
          'We’re having trouble connecting to our central services. Please try reloading the page. If the issue persists, check back in a few minutes.'
        );
      },
      complete: () => this.running.set(false),
    });
  }

  onDateChange(date: Date): void {
    this.until.set(date);
    this.runQuery();
  }

  toggle(site: SiteReport): void {
    this.expanded.update((current) => {
      const next = new Set(current);
      if (next.has(site.site)) next.delete(site.site);
      else next.add(site.site);
      return next;
    });
  }

  // Cell helpers shared by site and diagnosis rows.
  counts(row: Row): Counts {
    return row.kind === 'site' ? row.site : row.detail;
  }
  plasma = (c: Counts) => c.sampleCounts[SAMPLE_TYPE_COLUMNS.plasma] ?? 0;
  pbmc = (c: Counts) => c.sampleCounts[SAMPLE_TYPE_COLUMNS.pbmc] ?? 0;
  buffyCoat = (c: Counts) => c.sampleCounts[SAMPLE_TYPE_COLUMNS.buffyCoat] ?? 0;
  other = (c: Counts) => otherCount(c.sampleCounts);
  otherTypes = (c: Counts) =>
    otherSampleTypes(c.sampleCounts)
      .filter((t) => t.value > 0)
      .sort((a, b) => b.value - a.value);
  sampleTypeLabel = sampleTypeLabel;

  private sorted(reports: SiteReport[]): SiteReport[] {
    const { active, direction } = this.sort();
    if (!active || !direction) return reports;

    const value = (r: SiteReport): string | number => {
      switch (active) {
        case 'site':
          return r.site;
        case 'diagnosis':
          return r.diagnosis;
        case 'patient':
          return r.patient;
        case 'samples':
          return r.samples;
        case 'plasma':
          return this.plasma(r);
        case 'pbmc':
          return this.pbmc(r);
        case 'buffyCoat':
          return this.buffyCoat(r);
        default:
          return this.other(r);
      }
    };
    const factor = direction === 'asc' ? 1 : -1;
    return [...reports].sort((a, b) => {
      const va = value(a);
      const vb = value(b);
      return (
        factor *
        (typeof va === 'string'
          ? va.localeCompare(vb as string)
          : va - (vb as number))
      );
    });
  }
}
