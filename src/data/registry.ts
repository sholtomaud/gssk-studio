/**
 * The data-source registry (issue #50, ADR 0040): every source the app knows.
 * Adding one is a reviewed code change, because its origins go into the build's
 * CSP `connect-src` (a meta CSP cannot be widened at runtime). All are off
 * until the person turns them on in Settings → Data sources.
 */
import { COINGECKO } from './sources/coingecko.ts';
import { LOCAL_SERVER } from './sources/local-server.ts';
import { UK_EA } from './sources/uk-ea.ts';
import { USGS } from './sources/usgs.ts';
import type { SourceDescriptor } from './types.ts';

export const SOURCES: readonly SourceDescriptor[] = [LOCAL_SERVER, UK_EA, USGS, COINGECKO];

/** Every origin any source may call, for the CSP. */
export const DATA_ORIGINS: readonly string[] = [...new Set(SOURCES.flatMap((s) => s.origins))];

export function sourceById(id: string): SourceDescriptor | undefined {
  return SOURCES.find((s) => s.id === id);
}
