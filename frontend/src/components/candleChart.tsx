import { useEffect, useRef } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  createChart,
  CandlestickSeries,
  ColorType,
} from "lightweight-charts"
import type { UTCTimestamp } from "lightweight-charts"
import type { candle } from "../../types"

async function fetchCandles(id: string, signal: AbortSignal): Promise<candle[]> {
  const res = await fetch(`http://localhost:4000/coins/${id}/ohlc`, { signal })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res.json()
}

export function CandleChart({ id }: { id: string }) {
  const containerRef = useRef<HTMLDivElement>(null)

  const { data: candles, isPending, error } = useQuery({
    queryKey: ["ohlc", id],
    queryFn: ({ signal }) => fetchCandles(id, signal),
    staleTime: 60_000,
    retry: 1,
  })

  useEffect(() => {
    const el = containerRef.current
    if (!el || !candles || candles.length === 0) return

    const chart = createChart(el, {
      width: el.clientWidth,
      height: 400,

      layout: {
        background: { type: ColorType.Solid, color: "#111827" },
        textColor: "#d1d5db",
      },

      grid: {
        vertLines: { color: "#1f2937" },
        horzLines: { color: "#1f2937" },
      },

      timeScale: {
        timeVisible: true,
      },

      handleScroll: {
        mouseWheel: false,
        pressedMouseMove: true,
      },

      handleScale: {
        mouseWheel: false,
        pinch: true,
      },
    })

    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#22c55e",
      downColor: "#ef4444",
      wickUpColor: "#22c55e",
      wickDownColor: "#ef4444",
      borderVisible: false,
    })

    series.setData(
      candles.map((c) => ({
        time: (c.time / 1000) as UTCTimestamp,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
      }))
    )

    chart.timeScale().fitContent()

    // Ctrl + Scroll to zoom
    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return

      e.preventDefault()

      const range = chart.timeScale().getVisibleLogicalRange()
      if (!range) return

      const center = (range.from + range.to) / 2
      const factor = e.deltaY > 0 ? 1.1 : 0.9
      const halfRange = ((range.to - range.from) * factor) / 2

      chart.timeScale().setVisibleLogicalRange({
        from: center - halfRange,
        to: center + halfRange,
      })
    }

    el.addEventListener("wheel", handleWheel, { passive: false })

    const resizeObserver = new ResizeObserver(() => {
      chart.applyOptions({ width: el.clientWidth })
    })

    resizeObserver.observe(el)

    return () => {
      el.removeEventListener("wheel", handleWheel)
      resizeObserver.disconnect()
      chart.remove()
    }
  }, [candles])

  return (
    <div>
      {isPending && <p>Loading...</p>}
      {error && <p>{error.message}</p>}
      <div ref={containerRef} className="w-full" />
    </div>
  )
}
