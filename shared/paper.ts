export const PAPER_STYLES = [
  'sticky-yellow',
  'sticky-pink',
  'index',
  'lined',
  'graph',
  'kraft',
  'scrap',
  'sticky-blue',
] as const;

export type PaperStyle = (typeof PAPER_STYLES)[number];

export const PAPER_STYLE_LABELS: Record<PaperStyle, string> = {
  'sticky-yellow': 'Light green sticky note',
  'sticky-pink': 'Peach paper',
  index: 'Cream paper',
  lined: 'Lined paper',
  graph: 'Graph paper',
  kraft: 'Kraft paper',
  scrap: 'Scrap paper',
  'sticky-blue': 'Blue paper',
};

export const COMPOSER_PAPER_STYLES: PaperStyle[] = [
  'sticky-yellow',
  'index',
  'kraft',
  'sticky-blue',
  'sticky-pink',
  'lined',
];

export function isPaperStyle(value: unknown): value is PaperStyle {
  return typeof value === 'string' && (PAPER_STYLES as readonly string[]).includes(value);
}
