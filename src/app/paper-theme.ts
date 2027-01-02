/**
 * The studio's look, as latex-emulator's app takes it (issue #179, ADR 0056):
 * light or dark, and the design tokens (src/styles/global.css) that mean the
 * same there. The paper itself stays white.
 */
import type { LatexTheme } from '../../vendor/latex-emulator/latex-emulator-client.d.ts';

const TOKENS = {
  background: '--surface-1',
  surface: '--surface-2',
  border: '--border',
  text: '--text-primary',
  mutedText: '--text-muted',
  accent: '--accent',
} as const;

/** `token` reads a token's value; `chosen` is the theme picked, if not the system's. */
export function paperTheme(
  token: (name: string) => string,
  chosen: string | undefined,
  systemDark: boolean
): LatexTheme {
  const colors = Object.fromEntries(
    Object.entries(TOKENS).map(([name, t]) => [name, token(t).trim()])
  );
  return {
    scheme: chosen === 'light' || chosen === 'dark' ? chosen : systemDark ? 'dark' : 'light',
    colors,
    fontFamily: token('--font-sans').trim(),
  };
}

/** Call `tell` with the studio's look now and each time it changes, until `signal` aborts. */
export function followTheme(tell: (theme: LatexTheme) => void, signal: AbortSignal): void {
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const now = () => {
    const style = getComputedStyle(root);
    tell(paperTheme((n) => style.getPropertyValue(n), root.dataset.theme, system.matches));
  };
  const chosen = new MutationObserver(now);
  chosen.observe(root, { attributeFilter: ['data-theme'] });
  signal.addEventListener('abort', () => chosen.disconnect());
  system.addEventListener('change', now, { signal });
  now();
}
