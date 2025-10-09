import React, { useEffect, useState, useRef } from 'react';
import { Bitcoin } from 'lucide-react';

const PriceTicker = React.memo(function PriceTicker() {
  const [price, setPrice] = useState(null);
  const [change, setChange] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    let intervalId;
    let retryDelay = 5000; // start at 5s on errors
    let lastFetchTs = 0;
    const OVERRIDE_ENDPOINT = import.meta.env.VITE_PRICE_ENDPOINT; // optional backend aggregator
    const WS_ENDPOINT = import.meta.env.VITE_PRICE_WS; // optional future use

    // Simple throttle (avoid hammering public APIs and hitting 429)
    const THROTTLE_MS = 12000;

    const geckoUrl = 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true';
    const coincapUrl = 'https://api.coincap.io/v2/assets/bitcoin';

    const fetchFromOverride = async () => {
      if (!OVERRIDE_ENDPOINT) throw new Error('NO_OVERRIDE');
      const res = await fetch(OVERRIDE_ENDPOINT, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`Override HTTP ${res.status}`);
      const json = await res.json();
      return { price: json.price, change: json.change24h ?? json.change };
    };
    const fetchFromGecko = async () => {
      const res = await fetch(geckoUrl, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`Gecko HTTP ${res.status}`);
      const json = await res.json();
      const b = json?.bitcoin;
      return { price: b?.usd, change: b?.usd_24h_change };
    };
    const fetchFromCoinCap = async () => {
      const res = await fetch(coincapUrl, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`CoinCap HTTP ${res.status}`);
      const json = await res.json();
      const d = json?.data || {};
      return { price: d.priceUsd ? parseFloat(d.priceUsd) : null, change: d.changePercent24Hr ? parseFloat(d.changePercent24Hr) : null };
    };

    const fetchNow = async () => {
      const now = Date.now();
      if (now - lastFetchTs < THROTTLE_MS) return; // skip if within throttle window
      lastFetchTs = now;
      try {
        if (mountedRef.current) setLoading(true);
        let result = null;
        // Try optional override first
        if (OVERRIDE_ENDPOINT) {
          try { result = await fetchFromOverride(); } catch (_) { /* fall through */ }
        }
        if (!result) {
          try {
            result = await fetchFromGecko();
          } catch (ge) {
            result = await fetchFromCoinCap();
          }
        }
        const priceNum = typeof result.price === 'number' && isFinite(result.price) ? result.price : null;
        const changeNum = typeof result.change === 'number' && isFinite(result.change) ? result.change : null;
        if (!mountedRef.current) return;
        setPrice(priceNum);
        setChange(changeNum);
        setError(null);
        setLastUpdated(new Date());
        retryDelay = 5000; // reset on success
      } catch (err) {
        if (!mountedRef.current) return;
        setError(String(err));
        // exponential backoff (cap at 2 min)
        retryDelay = Math.min(retryDelay * 1.8, 120000);
      } finally {
        if (mountedRef.current) setLoading(false);
      }
    };

    // Kickoff immediate fetch
    fetchNow();
    // Adaptive interval loop using setTimeout so we can change delay on errors
    const schedule = () => {
      intervalId = setTimeout(async () => {
        await fetchNow();
        schedule();
      }, retryDelay);
    };
    schedule();

    return () => {
      mountedRef.current = false;
      if (intervalId) clearTimeout(intervalId);
    };
  }, []);

  const isUp = (change ?? 0) >= 0;
  const pillClass = isUp
    ? 'bg-gradient-to-r from-green-500 to-emerald-500 shadow-green'
    : 'bg-gradient-to-r from-red-500 to-red-600 shadow-sm';
  const priceText = loading
    ? 'Loading…'
    : typeof price === 'number'
      ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(price)
      : '—';
  const changeText = loading
    ? '…'
    : typeof change === 'number'
      ? `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`
      : '—';
  const titleText = error
    ? `Price unavailable: ${error}`
    : lastUpdated
      ? `Updated: ${lastUpdated.toLocaleTimeString()}`
      : undefined;

  return (
    <div className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-white ${pillClass}`} title={titleText}>
      <Bitcoin size={18} className="bitcoin-pulse" />
      <span className="text-sm font-bold tabular-nums">{priceText}</span>
      <span className="text-xs bg-white-20 px-2 py-1 rounded-full tabular-nums">{changeText}</span>
    </div>
  );
});

export default PriceTicker;
