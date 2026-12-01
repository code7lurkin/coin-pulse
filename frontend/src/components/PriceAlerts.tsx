
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, Trash2, TrendingUp, TrendingDown } from "lucide-react";
import { apiFetcher } from "../api";

type PriceAlert = {
    id: string;
    coin_id: string;
    target_price: string | number;
    condition: "above" | "below";
    created_at: string;
};

type PriceAlertsProps = {
    coinId: string;
    coinName: string;
};

export const PriceAlerts = ({ coinId, coinName }: PriceAlertsProps) => {
    const queryClient = useQueryClient();

    const {
        data: alerts = [],
        isPending,
        isError,
        error
    } = useQuery<PriceAlert[]>({
        queryKey: ["price-alerts"],
        queryFn: async () => {
            const response = await apiFetcher("/price-alerts");
            return response.json() as Promise<PriceAlert[]>;
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) =>
            apiFetcher(`/api/v1/price-alerts/${id}`, {
                method: "DELETE",
            }),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["price-alerts"],
            });
        },
    });

    return (
        <main className="min-h-screen bg-[#080b14] px-6 py-12 text-white">
            <div className="mx-auto max-w-6xl">

                {/* Header */}
                <div className="mb-10">
                    <div className="mb-3 flex items-center gap-3">
                        <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                            <Bell size={23} />
                        </div>

                        <h1 className="text-3xl font-semibold">
                            Price Alerts
                        </h1>
                    </div>

                    <p className="text-gray-400">
                        Manage all your cryptocurrency price alerts in one place.
                    </p>
                </div>

                {/* Alerts heading */}
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-lg font-medium">
                        Your alerts
                    </h2>

                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-sm text-gray-400">
                        {alerts.length} alerts
                    </span>
                </div>

                {/* Loading */}
                {isPending ? (
                    <div className="py-16 text-center text-gray-400">
                        Loading your alerts...
                    </div>

                ) : isError ? (
                    <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center text-red-400">
                        Failed to load your price alerts.

                        <p className="mt-2 text-sm">
                            {error instanceof Error ? error.message : String(error)}
                        </p>
                    </div>

                ) : alerts.length === 0 ? (
                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] px-6 py-16 text-center">
                        <Bell
                            size={35}
                            className="mx-auto mb-4 text-gray-500"
                        />

                        <p className="text-gray-400">
                            You don't have any alerts yet.
                        </p>
                    </div>

                ) : (

                    /* Alerts list */
                    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c1220]/70">

                        {/* Table header */}
                        <div className="hidden grid-cols-5 gap-4 border-b border-white/[0.06] px-6 py-4 text-xs font-medium uppercase tracking-wider text-gray-500 md:grid">
                            <span>Cryptocurrency</span>
                            <span>Target price</span>
                            <span>Condition</span>
                            <span>Created</span>
                            <span className="text-right">Action</span>
                        </div>

                        <div className="divide-y divide-white/[0.06]">
                            {alerts.map((alert) => (
                                <div
                                    key={alert.id}
                                    className="grid gap-4 px-6 py-5 transition hover:bg-white/[0.02] md:grid-cols-5 md:items-center"
                                >
                                    {/* Coin */}
                                    <div>
                                        <p className="font-medium capitalize text-white">
                                            {alert.coin_id.replaceAll("-", " ")}
                                        </p>

                                        <p className="text-xs text-gray-500">
                                            {alert.coin_id}
                                        </p>
                                    </div>

                                    {/* Target price */}
                                    <div>
                                        <p className="text-sm font-medium text-white">
                                            ${Number(alert.target_price).toLocaleString("en-US")}
                                        </p>
                                    </div>

                                    {/* Condition */}
                                    <div>
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs ${
                                                alert.condition === "above"
                                                    ? "bg-emerald-500/10 text-emerald-400"
                                                    : "bg-rose-500/10 text-rose-400"
                                            }`}
                                        >
                                            {alert.condition === "above" ? (
                                                <TrendingUp size={14} />
                                            ) : (
                                                <TrendingDown size={14} />
                                            )}

                                            {alert.condition}
                                        </span>
                                    </div>

                                    {/* Created date */}
                                    <div className="text-sm text-gray-400">
                                        {new Date(
                                            alert.created_at
                                        ).toLocaleDateString()}
                                    </div>

                                    {/* Delete */}
                                    <div className="flex justify-start md:justify-end">
                                        <button
                                            onClick={() =>
                                                deleteMutation.mutate(alert.id)
                                            }
                                            disabled={deleteMutation.isPending}
                                            title="Delete alert"
                                            className="rounded-lg border border-white/[0.08] p-2.5 text-gray-400 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Delete error */}
                {deleteMutation.isError && (
                    <p className="mt-4 text-sm text-red-400">
                        Failed to delete alert. Please try again.
                    </p>
                )}

            </div>
        </main>
    );
};
