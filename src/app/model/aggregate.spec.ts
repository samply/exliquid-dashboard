import {
  aggregateSiteReports,
  otherCount,
  totalSampleCounts,
} from './aggregate';

const coding = (code: string) => ({ coding: [{ code }] });

// Trimmed-down MeasureReport in the shape Focus returns for exliquid.
const report = {
  group: [
    {
      code: coding('patient'),
      stratifier: [
        {
          stratum: [
            { value: { text: 'C34.1' }, population: [{ count: 3 }] },
            { value: { text: 'C50' }, population: [{ count: 2 }] },
            { value: { text: 'null' }, population: [{ count: 1 }] },
          ],
        },
      ],
    },
    {
      code: coding('specimen'),
      stratifier: [
        {
          stratum: [
            {
              component: [
                { code: coding('sample-diagnosis'), value: { text: 'C34.1' } },
                {
                  code: coding('sample-type'),
                  value: { text: 'blood-plasma' },
                },
              ],
              population: [{ count: 10 }],
            },
            {
              component: [
                { code: coding('sample-diagnosis'), value: { text: 'C34' } },
                { code: coding('sample-type'), value: { text: 'csf-liquor' } },
              ],
              population: [{ count: 4 }],
            },
            {
              component: [
                { code: coding('sample-diagnosis'), value: { text: 'C50' } },
                { code: coding('sample-type'), value: { text: 'buffy-coat' } },
              ],
              population: [{ count: 5 }],
            },
          ],
        },
      ],
    },
  ],
};

const names = new Map([['freiburg', 'Freiburg']]);

describe('aggregateSiteReports', () => {
  it('sums patients and samples per site and diagnosis', () => {
    const [site] = aggregateSiteReports(
      new Map([['freiburg', report]]),
      names,
      []
    );

    expect(site.site).toBe('Freiburg');
    expect(site.patient).toBe(6);
    expect(site.samples).toBe(19);
    expect(site.diagnosis).toBe(3); // C34, C50, unknown
    expect(site.detail.map((d) => d.diagnosis)).toEqual([
      'C34',
      'C50',
      'unknown',
    ]);

    const c34 = site.detail[0];
    expect(c34.patient).toBe(3);
    expect(c34.samples).toBe(14);
    expect(otherCount(c34.sampleCounts)).toBe(4);
  });

  it('only counts the filtered diagnoses', () => {
    const [site] = aggregateSiteReports(
      new Map([['freiburg', report]]),
      names,
      ['C50']
    );

    expect(site.detail.map((d) => d.diagnosis)).toEqual(['C50']);
    expect(site.patient).toBe(2);
    expect(site.samples).toBe(5);
  });

  it('totals the sample type columns', () => {
    const rows = aggregateSiteReports(
      new Map([['freiburg', report]]),
      names,
      []
    );
    expect(totalSampleCounts(rows)).toEqual({
      plasma: 10,
      pbmc: 0,
      buffyCoat: 5,
      other: 4,
    });
  });
});
