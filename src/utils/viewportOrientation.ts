/**
 * Width at or below this uses the bottom nav even in landscape.
 * The outer Duo screen is about 678px wide; a side rail there covers the sheet.
 */
export const NARROW_LANDSCAPE_MAX_PX = 820;

/** True when chrome should use the portrait bottom nav. */
export function isPortraitViewport(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }

  // matchMedia tracks fold/unfold and rotation more reliably than comparing
  // innerWidth/innerHeight once (those can lag on dual-screen devices).
  const landscape =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(orientation: landscape)').matches
      : window.innerWidth > window.innerHeight;

  if (!landscape) {
    return true;
  }

  // A short, narrow landscape cannot fit the side rail beside the sheet.
  return window.innerWidth <= NARROW_LANDSCAPE_MAX_PX;
}
