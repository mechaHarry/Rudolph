import { useEffect, useState } from 'react';
import { browser } from 'wxt/browser';
import { economicIndicators, fetchEconomicIndicator, type EconomicIndicator, type EconomicReading } from '../data/economicIndicators';
import { fredHostPermission } from '../data/fredHost';

const refreshMs = 60 * 60 * 1000;
const fredAccess = { origins: [fredHostPermission] };

function EconomicBadge({ indicator, enabled }: { indicator: EconomicIndicator; enabled: boolean }) {
  const [reading, setReading] = useState<EconomicReading>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    let timer: number | undefined;
    let inFlight = false;
    let failures = 0;
    let nextRefresh = 0;

    function schedule() {
      window.clearTimeout(timer);
      if (document.hidden || controller.signal.aborted || inFlight) return;
      timer = window.setTimeout(refresh, Math.max(0, nextRefresh - Date.now()));
    }

    async function refresh() {
      if (document.hidden || controller.signal.aborted || inFlight) return;
      inFlight = true;
      const result = await fetchEconomicIndicator(indicator, controller.signal).catch(() => null);
      inFlight = false;
      if (controller.signal.aborted) return;

      if (result?.reading) {
        setReading(result.reading);
        setFailed(false);
        failures = 0;
        nextRefresh = Date.now() + refreshMs;
      } else {
        setFailed(true);
        const backoff = Math.min(refreshMs, 30_000 * 2 ** failures);
        failures = Math.min(failures + 1, 8);
        nextRefresh = Date.now() + Math.max(result?.retryAfter ?? 0, backoff);
      }
      schedule();
    }

    document.addEventListener('visibilitychange', schedule);
    schedule();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [enabled, indicator]);

  const date = reading && new Intl.DateTimeFormat('en-US', { ...indicator.dateOptions, timeZone: 'UTC' })
    .format(new Date(`${reading.date}T00:00:00Z`));
  const detail = reading ? `${reading.value} as of ${reading.date}${failed ? ', last retrieved' : ''}`
    : failed ? 'Data unavailable' : 'Loading';
  return (
    <a className="economic-badge" href={indicator.source} target="_blank" rel="noopener noreferrer"
      title={`${indicator.description}. ${detail}`} aria-label={`${indicator.label}. ${indicator.description}. ${detail}`}>
      <span className="economic-badge-main">
        <span>{indicator.label}</span>
        <strong>{reading?.value ?? (failed ? '—' : <span className="skel economic-badge-skeleton" aria-hidden="true" />)}</strong>
      </span>
      <small>{reading ? <><time dateTime={reading.date}>{date}</time>{failed && ' · Prior'}</> : failed ? 'Unavailable' : '\u00a0'}</small>
    </a>
  );
}

export function EconomicBadges() {
  const permissions = browser?.permissions;
  const [access, setAccess] = useState<'checking' | 'granted' | 'needed'>('checking');
  const [requesting, setRequesting] = useState(false);
  const [requestFailed, setRequestFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let revision = 0;
    async function checkAccess() {
      const check = ++revision;
      const granted = await permissions?.contains(fredAccess).catch(() => false);
      if (active && check === revision) setAccess(granted ? 'granted' : 'needed');
    }

    permissions?.onAdded.addListener(checkAccess);
    permissions?.onRemoved.addListener(checkAccess);
    window.addEventListener('focus', checkAccess);
    void checkAccess();
    return () => {
      active = false;
      permissions?.onAdded.removeListener(checkAccess);
      permissions?.onRemoved.removeListener(checkAccess);
      window.removeEventListener('focus', checkAccess);
    };
  }, [permissions]);

  async function enableData() {
    if (!permissions || requesting) return;
    setRequesting(true);
    // Chrome requires the request itself to run inside the click gesture.
    const granted = await permissions.request(fredAccess).catch(() => false);
    if (granted) setAccess('granted');
    setRequestFailed(!granted);
    setRequesting(false);
  }

  const enabled = access === 'granted';
  return (
    <div className="hdr-economy" role="group" aria-label="U.S. economic indicators">
      {access === 'needed' ? (permissions ? (
        <div className="economic-access">
          <button type="button" disabled={requesting} onClick={enableData}
            title="Allow Rudolph to retrieve public economic data from FRED">
            {requesting ? 'Waiting for Chrome…' : 'Enable economic data'}
          </button>
          {requestFailed && <small role="status">FRED access wasn’t granted</small>}
        </div>
      ) : <small className="economic-access">Live data requires the Chrome extension.</small>) : (
        <>
          <EconomicBadge indicator={economicIndicators.fed} enabled={enabled} />
          <EconomicBadge indicator={economicIndicators.inflation} enabled={enabled} />
        </>
      )}
    </div>
  );
}
