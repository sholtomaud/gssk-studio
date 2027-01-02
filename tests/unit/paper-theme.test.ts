import { describe, expect, it } from 'vitest';
import { paperTheme } from '../../src/app/paper-theme.ts';

const token = (name: string) => ` value of ${name}`;

describe('the studio’s look for the paper (issue #179)', () => {
  it('is the chosen theme, or else the system’s', () => {
    expect(paperTheme(token, 'light', true).scheme).toBe('light');
    expect(paperTheme(token, 'dark', false).scheme).toBe('dark');
    expect(paperTheme(token, undefined, true).scheme).toBe('dark');
    expect(paperTheme(token, undefined, false).scheme).toBe('light');
  });

  it('is made of the studio’s own tokens', () => {
    const { colors, fontFamily } = paperTheme(token, 'dark', true);
    expect(colors).toEqual({
      background: 'value of --surface-1',
      surface: 'value of --surface-2',
      border: 'value of --border',
      text: 'value of --text-primary',
      mutedText: 'value of --text-muted',
      accent: 'value of --accent',
    });
    expect(fontFamily).toBe('value of --font-sans');
  });
});
