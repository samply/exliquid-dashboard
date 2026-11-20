/** Display names for Samply sample type codes (as returned by Focus). */
const SAMPLE_TYPE_LABELS: Record<string, string> = {
  'whole-blood': 'Whole blood',
  'blood-plasma': 'Plasma',
  'blood-serum': 'Serum',
  'buffy-coat': 'Buffy coat',
  'peripheral-blood-cells-vital': 'PBMC',
  'dried-whole-blood': 'Dried whole blood',
  'bone-marrow': 'Bone marrow',
  'csf-liquor': 'CSF-Liquor',
  urine: 'Urine',
  saliva: 'Saliva',
  ascites: 'Ascites',
  'stool-faeces': 'Stool/Faeces',
  'tissue-ffpe': 'Tissue (FFPE)',
  'tissue-frozen': 'Tissue (frozen)',
  'tissue-other': 'Tissue (other)',
  'liquid-other': 'Liquid (other)',
  'derivative-other': 'Derivative (other)',
  dna: 'DNA',
  rna: 'RNA',
  unknown: 'Unknown',
};

/** "csf-liquor" -> "CSF-Liquor"; unknown codes: "some-type" -> "Some type". */
export function sampleTypeLabel(code: string): string {
  return (
    SAMPLE_TYPE_LABELS[code] ??
    code.charAt(0).toUpperCase() + code.slice(1).replace(/[-_]/g, ' ')
  );
}
