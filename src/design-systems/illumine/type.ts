/**
 * Three title/body pairings. Sizes come from one ratio each, starting at an 18px body.
 * 18 ÷ 1.125 = 16, so the small sizes stay on the browser default and do not go under it.
 */
export const typeCombos = [
  {
    id: 'close',
    label: 'Close',
    titleFace: 'Atkinson Hyperlegible',
    titleCss: '"Atkinson Hyperlegible", "Segoe UI", system-ui, sans-serif',
    bodyFace: 'Atkinson Hyperlegible',
    bodyCss: '"Atkinson Hyperlegible", "Segoe UI", system-ui, sans-serif',
    ratio: '1.125',
    ratioName: 'Major second',
    titleSize: 23,
    titleWeight: 700,
    body: 18,
    bodyWeight: 400,
    labelSize: 16,
    labelWeight: 700,
    caption: 16,
    captionWeight: 400,
    reason:
      'One family. The title is two steps up from the body (18 × 1.125 × 1.125 = 23). Atkinson was drawn so similar letters stay apart, and it has no medium weight, so titles are bold and sentences are regular. It is kept under 28px because at display sizes the letters get wide and dull.',
  },
  {
    id: 'name',
    label: 'Name',
    titleFace: 'Newsreader',
    titleCss: 'Newsreader, Georgia, serif',
    bodyFace: 'Atkinson Hyperlegible',
    bodyCss: '"Atkinson Hyperlegible", "Segoe UI", system-ui, sans-serif',
    ratio: '1.333',
    ratioName: 'Perfect fourth',
    titleSize: 32,
    titleWeight: 600,
    body: 18,
    bodyWeight: 400,
    labelSize: 16,
    labelWeight: 700,
    caption: 16,
    captionWeight: 400,
    reason:
      'Newsreader only for the short title, two steps of a fourth (18 × 1.333 × 1.333 = 32). The body stays Atkinson. Serifs do not make a sentence faster to read. Arditi and Cho found no reading-speed difference from serifs. The serif is here so a child’s name is recognized before the sentence, not because a serif is “more readable.”',
  },
  {
    id: 'room',
    label: 'Room',
    titleFace: 'Bricolage Grotesque',
    titleCss: '"Bricolage Grotesque", "Segoe UI", system-ui, sans-serif',
    bodyFace: 'Atkinson Hyperlegible',
    bodyCss: '"Atkinson Hyperlegible", "Segoe UI", system-ui, sans-serif',
    ratio: '1.25',
    ratioName: 'Major third',
    titleSize: 28,
    titleWeight: 600,
    body: 18,
    bodyWeight: 400,
    labelSize: 16,
    labelWeight: 700,
    caption: 16,
    captionWeight: 400,
    reason:
      'Bricolage Grotesque for the title, two steps of a major third (18 × 1.25 × 1.25 = 28). Atkinson stays on the sentence. A review of the Braille Institute face recommends a second face once titles get large, because Atkinson turns wide and plain past about 28px. The reading text does not change.',
  },
] as const;

export type TypeId = (typeof typeCombos)[number]['id'];

export function isTypeId(value: string | null): value is TypeId {
  return typeCombos.some((combo) => combo.id === value);
}

export const sources = [
  { href: 'https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html', label: 'WCAG 2.2, text spacing' },
  { href: 'https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html', label: 'WCAG 2.2, visual presentation' },
  { href: 'https://alistapart.com/article/more-meaningful-typography/', label: 'Tim Brown, modular scale' },
  { href: 'https://www.brailleinstitute.org/freefont/', label: 'Braille Institute, Atkinson Hyperlegible' },
  { href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4612630/', label: 'Arditi and Cho, serifs and reading speed' },
  { href: 'https://pimpmytype.com/font/atkinson-hyperlegible/', label: 'Pimp my Type, Atkinson at large sizes' },
] as const;
