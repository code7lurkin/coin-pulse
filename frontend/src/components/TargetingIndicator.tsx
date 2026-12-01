import { useQuery } from "@tanstack/react-query";
import { apiFetcher } from "@/api";

type PriceAlert = {
    id: string;
    coin_id: string;
    target_price: string | number;
    condition: "above" | "below";
};

type Props = {
    coinId: string;
};

const formatTarget = (value: string | number) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: Number(value) < 1 ? 6 : 2,
    }).format(Number(value));

export function TargetingIndicator({ coinId }: Props) {
    const authenticated = Boolean(localStorage.getItem("token"));

    const { data: alerts = [] } = useQuery<PriceAlert[]>({
        queryKey: ["price-alerts"],
        queryFn: async () => {
            const response = await apiFetcher("/api/v1/price-alerts");

            if (!response.ok) throw new Error("Failed to load alerts");

            return response.json();
        },
        enabled: authenticated,
        staleTime: 30_000,
    });

    const coinAlerts = alerts.filter((alert) => alert.coin_id === coinId);

    if (coinAlerts.length === 0) return null;

    return (
        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
            {coinAlerts.map((alert) => (
                <span
                    key={alert.id}
                    className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400"
                    title={`Alert when price goes ${alert.condition} ${formatTarget(alert.target_price)}`}
                >
                    <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                    Targeting: {formatTarget(alert.target_price)}
                </span>
            ))}
        </div>
    );
}