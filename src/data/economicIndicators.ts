import { fredOrigin } from './fredHost';

export type EconomicReading = { value: string; date: string };

function observations(csv: string, series: string) {
  const [header, ...rows] = csv.trim().split(/\r?\n/);
  if (header !== `observation_date,${series}`) throw new Error('Unexpected FRED series');
  const columnCount = series.split(',').length;

  return rows.reverse().flatMap(row => {
    const [date, ...fields] = row.split(',');
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date))) return [];
    if (fields.length !== columnCount || fields.some(field => !/^-?\d+(\.\d+)?$/.test(field))) return [];
    const values = fields.map(Number);
    return values.every(Number.isFinite) ? [{ date, values }] : [];
  });
}

export function readFedTarget(csv: string): EconomicReading {
  for (const { date, values: [lower, upper] } of observations(csv, 'DFEDTARL,DFEDTARU')) {
    if (lower === undefined || upper === undefined || lower > upper) continue;
    return { date, value: `${lower.toFixed(2)}–${upper.toFixed(2)}%` };
  }
  throw new Error('Missing federal funds target range');
}

export function readInflation(csv: string): EconomicReading {
  const rows = observations(csv, 'CPIAUCNS').filter(row => (row.values[0] ?? 0) > 0);
  const byDate = new Map(rows.map(row => [row.date, row.values[0]!]));
  for (const { date, values: [index] } of rows) {
    // Missing months must not turn into a comparison spanning 11 or 13 months.
    const prior = byDate.get(`${Number(date.slice(0, 4)) - 1}${date.slice(4)}`);
    if (index === undefined || prior === undefined) continue;
    return { date, value: `${((index / prior - 1) * 100).toFixed(1)}%` };
  }
  throw new Error('Missing comparable CPI observations');
}

export const economicIndicators = {
  fed: {
    label: 'Fed rate', description: 'Federal funds target range, Federal Reserve via FRED',
    source: `${fredOrigin}/series/DFEDTARU`,
    series: 'DFEDTARL,DFEDTARU', months: 1, parse: readFedTarget,
    dateOptions: { month: 'short', day: 'numeric' },
  },
  inflation: {
    label: 'Inflation', description: 'U.S. all-items CPI-U, 12-month change, Bureau of Labor Statistics via FRED',
    source: `${fredOrigin}/series/CPIAUCNS`,
    series: 'CPIAUCNS', months: 24, parse: readInflation,
    dateOptions: { month: 'short', year: 'numeric' },
  },
} satisfies Record<string, {
  label: string;
  description: string;
  source: string;
  series: string;
  months: number;
  parse: (csv: string) => EconomicReading;
  dateOptions: Intl.DateTimeFormatOptions;
}>;

export type EconomicIndicator = (typeof economicIndicators)[keyof typeof economicIndicators];

export async function fetchEconomicIndicator(indicator: EconomicIndicator, signal: AbortSignal) {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - indicator.months, 1));
  const url = new URL('/graph/fredgraph.csv', fredOrigin);
  url.searchParams.set('id', indicator.series);
  url.searchParams.set('cosd', start.toISOString().slice(0, 10));
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
    credentials: 'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
  });
  if (!response.ok) {
    const header = response.headers.get('Retry-After');
    const delay = header && /^\d+$/.test(header) ? Number(header) * 1000 : Date.parse(header ?? '') - Date.now();
    // Cap server hints at the browser timer limit.
    const retryAfter = Number.isFinite(delay) ? Math.max(0, Math.min(delay, 2_147_483_647)) : 0;
    void response.body?.cancel().catch(() => {});
    return { retryAfter } as const;
  }
  return { reading: indicator.parse(await response.text()) } as const;
}
