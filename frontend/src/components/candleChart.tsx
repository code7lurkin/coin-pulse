import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  createChart,
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  PriceScaleMode,
} from "lightweight-charts";
import type { UTCTimestamp } from "lightweight-charts";
import type { candle } from "../../types";
import { apiFetcher } from "@/api";

async function fetchCandles(
  id: string,
  signal: AbortSignal
): Promise<candle[]> {
  const res = await apiFetcher(`/coins/${id}/ohlc`, { signal });

  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }

  return res.json();
}

function getPricePrecision(candles: candle[]) {
  const prices = candles
    .flatMap((c) => [c.open, c.high, c.low, c.close])
    .filter((price) => Number.isFinite(price) && price > 0);

  if (!prices.length) return 2;

  const smallestPrice = Math.min(...prices);
  const magnitude = Math.floor(Math.log10(smallestPrice));

  return Math.max(2, Math.min(10, 2 - magnitude));
}

export function CandleChart({ id }: { id: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    data: candles,
    isPending,
    error,
  } = useQuery({
    queryKey: ["ohlc", id],
    queryFn: ({ signal }) => fetchCandles(id, signal),
    staleTime: 60_000,
    retry: 1,
    enabled: !!id,
  });

  useEffect(() => {
    const el = containerRef.current;

    if (!el || !candles?.length) return;

    // Remove invalid candles and ensure chronological order.
    const uniqueCandles = new Map<number, candle>();

    for (const c of candles) {
      if (
        !Number.isFinite(c.time) ||
        !Number.isFinite(c.open) ||
        !Number.isFinite(c.high) ||
        !Number.isFinite(c.low) ||
        !Number.isFinite(c.close) ||
        c.open <= 0 ||
        c.high <= 0 ||
        c.low <= 0 ||
        c.close <= 0
      ) {
        continue;
      }

      uniqueCandles.set(c.time, c);
    }

    const validCandles = Array.from(uniqueCandles.values()).sort(
      (a, b) => a.time - b.time
    );

    if (!validCandles.length) return;

    const precision = getPricePrecision(validCandles);
    const minMove = Number(`1e-${precision}`);

    const chart = createChart(el, {
      width: el.clientWidth,
      height: el.clientHeight || 380,

      layout: {
        background: {
          type: ColorType.Solid,
          color: "#0b1220",
        },
        textColor: "#8997ad",
        fontFamily: "Inter, sans-serif",
        fontSize: 12,
      },

      grid: {
        vertLines: {
          color: "rgba(148, 163, 184, 0.055)",
        },
        horzLines: {
          color: "rgba(148, 163, 184, 0.08)",
        },
      },

      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: "rgba(148, 163, 184, 0.35)",
          width: 1,
          style: 2,
          labelBackgroundColor: "#263449",
        },
        horzLine: {
          color: "rgba(148, 163, 184, 0.35)",
          width: 1,
          style: 2,
          labelBackgroundColor: "#263449",
        },
      },

      rightPriceScale: {
        visible: true,
        borderColor: "rgba(148, 163, 184, 0.12)",
        autoScale: true,
        mode: PriceScaleMode.Normal,
        scaleMargins: {
          top: 0.12,
          bottom: 0.12,
        },
        entireTextOnly: false,
      },

      timeScale: {
        timeVisible: true,
        secondsVisible: false,
        borderColor: "rgba(148, 163, 184, 0.12)",
        rightOffset: 8,
        barSpacing: 10,
        minBarSpacing: 3,
        fixRightEdge: true,
      },

      handleScroll: {
        mouseWheel: false,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: false,
      },

      handleScale: {
        mouseWheel: false,
        pinch: true,
        axisPressedMouseMove: true,
      },

      localization: {
        priceFormatter: (price: number) =>
          price.toLocaleString("en-US", {
            minimumFractionDigits: 0,
            maximumFractionDigits: precision,
          }),
      },
    });

    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#10b981",
      downColor: "#f43f5e",
      wickUpColor: "#10b981",
      wickDownColor: "#f43f5e",
      borderUpColor: "#10b981",
      borderDownColor: "#f43f5e",
      borderVisible: true,
      priceFormat: {
        type: "price",
        precision,
        minMove,
      },
    });

    series.setData(
      validCandles.map((c) => ({
        time: (c.time / 1000) as UTCTimestamp,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
      }))
    );

    chart.timeScale().fitContent();

    // Ctrl + scroll to zoom horizontally.
    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;

      e.preventDefault();

      const range = chart.timeScale().getVisibleLogicalRange();

      if (!range) return;

      const center = (range.from + range.to) / 2;
      const factor = e.deltaY > 0 ? 1.1 : 0.9;
      const halfRange = ((range.to - range.from) * factor) / 2;

      chart.timeScale().setVisibleLogicalRange({
        from: center - halfRange,
        to: center + halfRange,
      });
    };

    el.addEventListener("wheel", handleWheel, { passive: false });

    const resizeObserver = new ResizeObserver(() => {
      if (!el.clientWidth) return;

      chart.applyOptions({
        width: el.clientWidth,
        height: el.clientHeight || 380,
      });
    });

    resizeObserver.observe(el);

    return () => {
      el.removeEventListener("wheel", handleWheel);
      resizeObserver.disconnect();
      chart.remove();
    };
  }, [candles]);

  if (isPending) {
    return (
      <div className="flex h-[360px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-blue-400/20 border-t-blue-400" />
          <p className="text-sm text-slate-500">Loading price history...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[360px] items-center justify-center">
        <p className="text-sm text-rose-400">
          Failed to load chart: {error.message}
        </p>
      </div>
    );
  }

  if (!candles?.length) {
    return (
      <div className="flex h-[360px] items-center justify-center">
        <p className="text-sm text-slate-500">
          No historical price data available.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.04] bg-[#0b1220]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3">
        <div>
          <p className="text-sm font-medium text-slate-200">
            Candlestick chart
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            OHLC price history · 7 days
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="h-2 w-2 rounded-sm bg-emerald-400" />
            Bullish
          </span>
          <span className="flex items-center gap-1.5 text-rose-400">
            <span className="h-2 w-2 rounded-sm bg-rose-400" />
            Bearish
          </span>
        </div>
      </div>

      <div
        ref={containerRef}
        className="h-[320px] w-full sm:h-[400px] lg:h-[440px]"
      />
    </div>
  );
}