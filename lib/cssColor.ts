// Reads a theme colour from app/globals.css at runtime, for libraries such as
// 3Dmol that need a literal colour instead of a CSS class.
export function cssColor(token: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--${token}`).trim();
}
