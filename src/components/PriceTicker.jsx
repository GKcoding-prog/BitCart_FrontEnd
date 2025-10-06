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
    let timer;
    const fetchFromCoinGecko = async () => {
      const url = 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true';
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`Gecko HTTP ${res.status}`);
      const json = await res.json();
      const b = json?.bitcoin;
      const p = typeof b?.usd === 'number' ? b.usd : null;
      const c = typeof b?.usd_24h_change === 'number' ? b.usd_24h_change : null;
      return { price: p, change: c };
    };
    const fetchFromCoinCap = async () => {
      const res = await fetch('https://api.coincap.io/v2/assets/bitcoin', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`CoinCap HTTP ${res.status}`);
      const json = await res.json();
      const data = json?.data ?? {};
      const p = data.priceUsd ? parseFloat(data.priceUsd) : null;
      const c = data.changePercent24Hr ? parseFloat(data.changePercent24Hr) : null;
      return { price: p, change: c };
    };
    const fetchNow = async () => {
      try {
        if (mountedRef.current) setLoading(true);
        let result;
        try {
          result = await fetchFromCoinGecko();
        } catch (ge) {
          result = await fetchFromCoinCap();
        }
        const priceNum = typeof result.price === 'number' && isFinite(result.price) ? result.price : null;
        const changeNum = typeof result.change === 'number' && isFinite(result.change) ? result.change : null;
        if (!mountedRef.current) return;
        setPrice(priceNum);
        setChange(changeNum);
        setError(null);
        setLastUpdated(new Date());
      } catch (err) {
        if (!mountedRef.current) return;
        setError(String(err));
      } finally {
        if (mountedRef.current) setLoading(false);
      }
    };
    fetchNow();
    timer = setInterval(fetchNow, 10000);
    return () => {
      mountedRef.current = false;
      if (timer) clearInterval(timer);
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
