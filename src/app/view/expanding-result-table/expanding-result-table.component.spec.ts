import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNativeDateAdapter } from '@angular/material/core';
import { Subject } from 'rxjs';

import { SiteReports, SpotService } from '../../service/spot.service';
import { ExpandingResultTableComponent } from './expanding-result-table.component';

const coding = (code: string) => ({ coding: [{ code }] });
const report = {
  group: [
    {
      code: coding('patient'),
      stratifier: [
        {
          stratum: [
            { value: { text: 'C34' }, population: [{ count: 3 }] },
            { value: { text: 'C50' }, population: [{ count: 2 }] },
          ],
        },
      ],
    },
  ],
};

describe('ExpandingResultTableComponent', () => {
  let fixture: ComponentFixture<ExpandingResultTableComponent>;
  let results: Subject<SiteReports>;
  let query: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    results = new Subject<SiteReports>();
    query = vi.fn(() => results);
    await TestBed.configureTestingModule({
      imports: [ExpandingResultTableComponent],
      providers: [
        provideNativeDateAdapter(),
        { provide: SpotService, useValue: { sites: ['a', 'b'], query } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ExpandingResultTableComponent);
    await fixture.whenStable();
  });

  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';
  const button = (label: string) =>
    [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')].find(
      (b) => b.textContent?.includes(label)
    )!;

  it('shows the empty state before a query', () => {
    expect(text()).toContain('press “Run query”');
    expect(text()).toContain('2 sites');
  });

  it('renders site rows as results arrive and expands diagnoses', async () => {
    button('Run query').click();
    expect(query).toHaveBeenCalledTimes(1);

    results.next(new Map([['freiburg', report]]));
    await fixture.whenStable();

    expect(text()).toContain('Freiburg');
    expect(text()).toContain('Waiting for sites · 1/2');
    expect(text()).not.toContain('C34');

    (
      fixture.nativeElement.querySelector(
        'button[aria-label="Show diagnoses for Freiburg"]'
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    expect(text()).toContain('C34');
    expect(text()).toContain('C50');
  });
});
