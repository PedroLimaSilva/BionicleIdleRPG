export function isPortraitViewport(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }

  const landscape =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(orientation: landscape)').matches
      : window.innerWidth > window.innerHeight;

  return !landscape;
}
