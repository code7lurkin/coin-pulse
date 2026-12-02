import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetcher } from "../api";

type PriceAlert = {
  id: string;
  coin_id: string;
  target_price: number;
  condition: "above" | "below";
  triggered_at: string | null;
};

type Notification = {
  coin_id: string;
  target_price: number;
  current_price: number;
  condition: "above" | "below";
};

export function PriceAlertNotifier() {
  const [notification, setNotification] =
    useState<Notification | null>(null);

  const { data } = useQuery({
    queryKey: ["price-alert-notifications"],

    queryFn: async () => {
      if (!localStorage.getItem("token")) return [];

      const alertsResponse = await apiFetcher("/api/v1/price-alerts");

      if (!alertsResponse.ok) return [];

      const alerts: PriceAlert[] = await alertsResponse.json();

      const triggered: Notification[] = [];

      for (const alert of alerts) {
        if (alert.triggered_at) continue;

        try {
          const coinResponse = await apiFetcher(
            `/coins/${alert.coin_id}`,
          );

          if (!coinResponse.ok) continue;

          const coin = await coinResponse.json();
          const currentPrice = Number(
            coin.market_data?.current_price?.usd,
          );

          if (!Number.isFinite(currentPrice)) continue;

          const crossed =
            alert.condition === "above"
              ? currentPrice >= Number(alert.target_price)
              : currentPrice <= Number(alert.target_price);

          if (!crossed) continue;

          const triggerResponse = await apiFetcher(
            `/api/v1/price-alerts/${alert.id}/trigger`,
            {
              method: "POST",
              body: JSON.stringify({
                current_price: currentPrice,
              }),
            },
          );

          if (triggerResponse.ok) {
            triggered.push({
              coin_id: alert.coin_id,
              target_price: Number(alert.target_price),
              current_price: currentPrice,
              condition: alert.condition,
            });
          }
        } catch {
          // Skip this alert and retry on the next check.
        }
      }

      return triggered;
    },

    refetchInterval: 20_000,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (data?.length) {
      setNotification(data[0]!);
    }
  }, [data]);

  if (!notification) return null;

  return (
    <div className="fixed right-5 top-5 z-[9999] w-[min(380px,calc(100vw-40px))]">
      <div className="rounded-2xl border border-emerald-500/30 bg-[#111827]/95 p-5 shadow-2xl shadow-black/40 backdrop-blur-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-lg">
              🔔
            </span>

            <div>
              <p className="font-semibold text-white">
                Price alert triggered!
              </p>
              <p className="text-xs text-gray-400">
                {notification.coin_id}
              </p>
            </div>
          </div>

          <button
            onClick={() => setNotification(null)}
            className="text-gray-400 transition hover:text-white"
          >
            ✕
          </button>
        </div>

        <p className="mt-4 text-sm text-gray-300">
          {notification.coin_id} crossed your target price of{" "}
          <span className="font-semibold text-white">
            ${notification.target_price.toLocaleString()}
          </span>
          .
        </p>

        <p className="mt-2 text-sm text-emerald-400">
          Current price: $
          {notification.current_price.toLocaleString()}
        </p>
      </div>
    </div>
  );
}