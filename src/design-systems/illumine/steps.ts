export const pages = [
  { id: 'plan', label: 'Plan', open: true },
  { id: 'type', label: 'Type', open: true },
  { id: 'components', label: 'Components', open: false },
  { id: 'define', label: 'Define', open: false },
] as const;

export type PageId = (typeof pages)[number]['id'];

export function isPageId(value: string | undefined): value is PageId {
  return pages.some((page) => page.id === value);
}

export const steps = [
  {
    id: 'plan',
    label: 'Plan',
    order: 1,
    status: 'open',
    note: 'Type first. The hue sets are withdrawn until a title and body combo is chosen.',
  },
  {
    id: 'type',
    label: 'Type',
    order: 2,
    status: 'open',
    note: 'Three title and body combos, each on one modular scale.',
  },
  {
    id: 'components',
    label: 'Components',
    order: 3,
    status: 'waiting',
    note: 'A named list, after type is confirmed.',
  },
  {
    id: 'define',
    label: 'Define',
    order: 4,
    status: 'waiting',
    note: 'Size, states, and motion for each named piece.',
  },
] as const;

export type StepId = (typeof steps)[number]['id'];
export type StepStatus = (typeof steps)[number]['status'];

export function isStepId(value: string): value is StepId {
  return steps.some((step) => step.id === value);
}
