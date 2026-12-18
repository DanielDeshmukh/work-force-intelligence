/** Native browser tooltip + accessible name for icon-only controls */
export function iconTip(label: string) {
  return { title: label, 'aria-label': label } as const
}