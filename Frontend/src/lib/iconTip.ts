/** Floating tooltip — white card, caret toward anchor (see TooltipLayer) */
export function iconTip(label: string) {
  return { 'data-tip': label, 'aria-label': label } as const
}