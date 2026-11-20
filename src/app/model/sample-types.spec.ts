import { sampleTypeLabel } from './sample-types';

describe('sampleTypeLabel', () => {
  it('uses the known display names', () => {
    expect(sampleTypeLabel('csf-liquor')).toBe('CSF-Liquor');
    expect(sampleTypeLabel('whole-blood')).toBe('Whole blood');
    expect(sampleTypeLabel('dna')).toBe('DNA');
  });

  it('falls back to a readable name for new codes', () => {
    expect(sampleTypeLabel('new-sample_type')).toBe('New sample type');
  });
});
