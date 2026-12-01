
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

const formatPrice = (price: string | number) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: Number(price) < 1 ? 6 : 2,
    }).format(Number(price));

export const PriceAlerts = () => {
    const queryClient = useQueryClient();

    const {
        data: alerts = [],
        isPending,
        isError,
    } = useQuery<PriceAlert[]>({
        queryKey: ["price-alerts"],
        queryFn: async () => {
            const response = await apiFetcher("/api/v1/price-alerts");

            if (!response.ok) {
                throw new Error("Failed to fetch price alerts");
            }

            return response.json();
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            const response = await apiFetcher(`/api/v1/price-alerts/${id}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                throw new Error("Failed to delete alert");
            }

            return response;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["price-alerts"] });
        },
    });

    return (
        <main className="min-h-screen bg-[#080b14] px-4 py-8 text-white sm:px-6 sm:py-12">
            <div className="mx-auto max-w-6xl">
                <div className="mb-8 sm:mb-10">
                    <div className="mb-3 flex items-center gap-3">
                        <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                            <Bell size={22} />
                        </div>
                        <h1 className="text-2xl font-semibold sm:text-3xl">
                            Price Alerts
                        </h1>
                    </div>

                    <p className="text-sm text-gray-400 sm:text-base">
                        Manage all your cryptocurrency price alerts in one place.
                    </p>
                </div>

                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-lg font-medium">Your alerts</h2>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-gray-400 sm:text-sm">
                        {alerts.length} alerts
                    </span>
                </div>

                {isPending ? (
                    <div className="py-16 text-center text-gray-400">
                        Loading your alerts...
                    </div>
                ) : isError ? (
                    <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-center text-sm text-red-400 sm:p-8">
                        Failed to load your price alerts.
                    </div>
                ) : alerts.length === 0 ? (
                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] px-5 py-14 text-center sm:px-6 sm:py-16">
                        <Bell size={35} className="mx-auto mb-4 text-gray-500" />
                        <h3 className="mb-2 text-lg font-medium">
                            No price alerts yet
                        </h3>
                        <p className="text-sm text-gray-500">
                            Visit a coin's details page to create your first alert.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c1220]/70">
                        {/* Desktop headings */}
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
                                    className="flex flex-col gap-4 p-4 transition hover:bg-white/[0.02] sm:p-5 md:grid md:grid-cols-5 md:items-center md:gap-4 md:px-6"
                                >
                                    <div className="min-w-0">
                                        <p className="font-medium capitalize text-white">
                                            {alert.coin_id.replaceAll("-", " ")}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {alert.coin_id}
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between md:block">
                                        <span className="text-xs text-gray-500 md:hidden">
                                            Target price
                                        </span>
                                        <p className="text-sm font-medium text-white">
                                            {formatPrice(alert.target_price)}
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between md:block">
                                        <span className="text-xs text-gray-500 md:hidden">
                                            Condition
                                        </span>
                                        <span className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs ${
                                            alert.condition === "above"
                                                ? "bg-emerald-500/10 text-emerald-400"
                                                : "bg-rose-500/10 text-rose-400"
                                        }`}>
                                            {alert.condition === "above"
                                                ? <TrendingUp size={14} />
                                                : <TrendingDown size={14} />
                                            }
                                            {alert.condition}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between md:block">
                                        <span className="text-xs text-gray-500 md:hidden">
                                            Created
                                        </span>
                                        <p className="text-sm text-gray-400">
                                            {new Date(alert.created_at).toLocaleDateString()}
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-white/[0.06] pt-3 md:justify-end md:border-0 md:pt-0">
                                        <span className="text-xs text-gray-500 md:hidden">
                                            Actions
                                        </span>
                                        <button
                                            onClick={() => deleteMutation.mutate(alert.id)}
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

                {deleteMutation.isError && (
                    <p className="mt-4 text-sm text-red-400">
                        Failed to delete alert. Please try again.
                    </p>
                )}
            </div>
        </main>
    );
};
