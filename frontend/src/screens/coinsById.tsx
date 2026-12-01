
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router";
import type { CoinById } from "../../types";
import { CandleChart } from "@/components/candleChart";
import { apiFetcher } from "@/api";
import {
    ArrowLeft,
    Bookmark,
    Bell,
    Check,
    TrendingUp,
    TrendingDown,
    X,
    Loader2,
} from "lucide-react";

type WatchlistItem = {
    id: string;
    coin_id: string;
};

const formatPrice = (value?: number | null) => {
    if (value == null) return "—";

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: value < 1 ? 6 : 2,
    }).format(value);
};

const formatCompact = (value?: number | null) => {
    if (value == null) return "—";

    return new Intl.NumberFormat("en-US", {
        notation: "compact",
        maximumFractionDigits: 2,
    }).format(value);
};

export function CoinsById() {
    const { id } = useParams<{ id: string }>();
    const queryClient = useQueryClient();

    const [showAlertModal, setShowAlertModal] = useState(false);
    const [targetPrice, setTargetPrice] = useState("");
    const [condition, setCondition] = useState<"above" | "below">("above");

    const {
        data: coin,
        isPending,
        isError,
    } = useQuery<CoinById>({
        queryKey: ["coin", id],
        queryFn: async () => {
            const response = await apiFetcher(`/coins/${id}`);

            if (!response.ok) {
                throw new Error("Failed to fetch coin details");
            }

            return response.json();
        },
        enabled: !!id,
    });

    const { data: watchlist = [] } = useQuery<WatchlistItem[]>({
        queryKey: ["watchlist"],
        queryFn: async () => {
            const response = await apiFetcher("/watchlist/coins");

            if (!response.ok) {
                throw new Error("Failed to fetch watchlist");
            }

            const result = await response.json();
            return Array.isArray(result) ? result : result.watchlist ?? [];
        },
        retry: false,
    });

    const isSaved = watchlist.some((item) => item.coin_id === id);

    const watchlistMutation = useMutation({
        mutationFn: async () => {
            if (!id) throw new Error("Coin ID is missing");

            const response = isSaved
                ? await apiFetcher(`/watchlist/${encodeURIComponent(id)}`, {
                    method: "DELETE",
                })
                : await apiFetcher("/watchlist", {
                    method: "POST",
                    body: JSON.stringify({ coin_id: id }),
                });

            if (!response.ok) {
                const result = await response.json().catch(() => null);
                throw new Error(result?.message || "Failed to update watchlist");
            }

            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["watchlist"] });
            queryClient.invalidateQueries({ queryKey: ["watchlist-market-data"] });
        },
    });

    const alertMutation = useMutation({
        mutationFn: async () => {
            if (!id) throw new Error("Coin ID is missing");

            const price = Number(targetPrice);

            if (!targetPrice.trim() || !Number.isFinite(price) || price <= 0) {
                throw new Error("Enter a valid target price.");
            }

            const response = await apiFetcher("/api/v1/price-alerts", {
                method: "POST",
                body: JSON.stringify({
                    coin_id: id,
                    target_price: price,
                    condition,
                }),
            });

            if (!response.ok) {
                const result = await response.json().catch(() => null);
                throw new Error(result?.message || "Failed to create price alert");
            }

            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["price-alerts"] });
            setShowAlertModal(false);
            setTargetPrice("");
            setCondition("above");
        },
    });

    if (isPending) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#070b14] px-4">
                <div className="text-center">
                    <Loader2 className="mx-auto mb-3 animate-spin text-blue-400" size={28} />
                    <p className="text-sm text-slate-400">Loading coin details...</p>
                </div>
            </div>
        );
    }

    if (isError || !coin) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#070b14] px-4">
                <p className="text-center text-red-400">Failed to load coin details.</p>
                <button
                    onClick={() => window.history.back()}
                    className="text-sm text-blue-400 hover:text-blue-300"
                >
                    Go back
                </button>
            </div>
        );
    }

    const market = coin.market_data;
    const priceChange = market.price_change_percentage_24h ?? 0;
    const currentPrice = market.current_price.usd;

    const stats = [
        { label: "Market capitalization", value: `$${formatCompact(market.market_cap.usd)}` },
        { label: "24h trading volume", value: `$${formatCompact(market.total_volume.usd)}` },
        { label: "24h high", value: formatPrice(market.high_24h.usd) },
        { label: "24h low", value: formatPrice(market.low_24h.usd) },
    ];

    const supplies = [
        { label: "Circulating supply", value: formatCompact(market.circulating_supply) },
        {
            label: "Total supply",
            value: market.total_supply != null ? formatCompact(market.total_supply) : "Unlimited",
        },
        {
            label: "Maximum supply",
            value: market.max_supply != null ? formatCompact(market.max_supply) : "Unlimited",
        },
    ];

    return (
        <main className="min-h-screen bg-[#070b14] px-4 py-6 text-white sm:px-8 sm:py-8 lg:px-12">
            <div className="mx-auto max-w-[1400px] space-y-6 sm:space-y-8">
                {/* Back navigation */}
                <button
                    onClick={() => window.history.back()}
                    className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
                >
                    <ArrowLeft size={16} />
                    Back to markets
                </button>

                {/* Coin overview */}
                <section className="rounded-2xl border border-white/[0.07] bg-[#0c1220] p-4 sm:p-7">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                            <img
                                src={coin.image.large}
                                alt={coin.name}
                                className="h-12 w-12 shrink-0 rounded-full sm:h-16 sm:w-16"
                            />

                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                                    <h1 className="text-xl font-bold tracking-tight sm:text-3xl">
                                        {coin.name}
                                    </h1>
                                    <span className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-xs uppercase text-slate-400">
                                        {coin.symbol}
                                    </span>
                                </div>

                                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 sm:text-sm">
                                    <span>Market rank #{coin.market_cap_rank}</span>
                                    <span>·</span>
                                    <span>Cryptocurrency</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-4 border-t border-white/[0.06] pt-5 sm:flex-row sm:items-center sm:justify-between lg:border-0 lg:pt-0 lg:justify-end">
                            <div className="lg:text-right">
                                <p className="text-xs text-slate-500">Current price</p>
                                <p className="mt-1 break-words text-2xl font-bold tracking-tight sm:text-4xl">
                                    {formatPrice(currentPrice)}
                                </p>
                                <p className={`mt-2 inline-flex items-center gap-1 text-sm font-medium ${
                                    priceChange >= 0 ? "text-emerald-400" : "text-rose-400"
                                }`}>
                                    {priceChange >= 0
                                        ? <TrendingUp size={15} />
                                        : <TrendingDown size={15} />
                                    }
                                    {priceChange > 0 ? "+" : ""}
                                    {priceChange.toFixed(2)}% in 24h
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-2 sm:flex">
                                <button
                                    onClick={() => watchlistMutation.mutate()}
                                    disabled={watchlistMutation.isPending}
                                    title={isSaved ? "Remove from watchlist" : "Add to watchlist"}
                                    className={`flex min-w-0 items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-medium transition disabled:opacity-50 sm:px-4 sm:text-sm ${
                                        isSaved
                                            ? "border-blue-500/30 bg-blue-500/10 text-blue-400"
                                            : "border-white/[0.09] bg-white/[0.03] text-slate-300 hover:border-blue-500/40 hover:text-blue-400"
                                    }`}
                                >
                                    <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} />
                                    {isSaved ? "Saved" : "Watchlist"}
                                </button>

                                <button
                                    onClick={() => {
                                        setTargetPrice("");
                                        setShowAlertModal(true);
                                    }}
                                    className="flex min-w-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-3 text-xs font-medium text-white transition hover:bg-blue-500 sm:px-4 sm:text-sm"
                                >
                                    <Bell size={16} />
                                    Price alert
                                </button>
                            </div>
                        </div>
                    </div>

                    {watchlistMutation.isError && (
                        <p className="mt-4 text-sm text-rose-400">
                            {watchlistMutation.error instanceof Error
                                ? watchlistMutation.error.message
                                : "Failed to update watchlist."}
                        </p>
                    )}
                </section>

                {/* Market statistics */}
                <section>
                    <div className="mb-4">
                        <h2 className="text-lg font-semibold">Market statistics</h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Key figures and trading activity for {coin.name}
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                        {stats.map((stat) => (
                            <div
                                key={stat.label}
                                className="min-w-0 rounded-2xl border border-white/[0.07] bg-[#0c1220] p-3.5 sm:p-5"
                            >
                                <p className="text-xs text-slate-500 sm:text-sm">{stat.label}</p>
                                <p className="mt-2 break-words text-base font-semibold tracking-tight sm:mt-3 sm:text-xl">
                                    {stat.value}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Price chart */}
                <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0c1220] p-3 sm:p-6">
                    <div className="mb-5 sm:mb-6">
                        <h2 className="text-lg font-semibold">Price history</h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Explore historical price movements
                        </p>
                    </div>

                    {id && <CandleChart id={id} />}
                </section>

                {/* Supply and about */}
                <section className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
                    <div className="rounded-2xl border border-white/[0.07] bg-[#0c1220] p-5 sm:p-6 lg:col-span-4">
                        <div className="mb-6">
                            <h2 className="text-lg font-semibold">Supply information</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                {coin.symbol.toUpperCase()} token supply
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:grid-cols-1 lg:gap-6">
                            {supplies.map((item) => (
                                <div key={item.label}>
                                    <p className="text-sm text-slate-500">{item.label}</p>
                                    <p className="mt-2 break-words text-xl font-semibold">
                                        {item.value}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="min-w-0 rounded-2xl border border-white/[0.07] bg-[#0c1220] p-5 sm:p-6 lg:col-span-8">
                        <div className="mb-5">
                            <h2 className="text-lg font-semibold">About {coin.name}</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Learn more about {coin.name} and its technology
                            </p>
                        </div>

                        <div
                            className="break-words text-sm leading-7 text-slate-400 [&_a]:text-blue-400 [&_a]:underline [&_p]:mb-3 [&_p:last-child]:mb-0 [&_img]:max-w-full"
                            dangerouslySetInnerHTML={{
                                __html: coin.description.en || "No description available.",
                            }}
                        />
                    </div>
                </section>
            </div>

            {/* Price alert modal */}
            {showAlertModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 px-3 py-4 backdrop-blur-sm sm:px-4"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) {
                            setShowAlertModal(false);
                        }
                    }}
                >
                    <div className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-white/[0.09] bg-[#101522] p-4 shadow-2xl sm:p-6">
                        <div className="mb-5 flex items-start justify-between gap-3 sm:mb-6">
                            <div className="min-w-0">
                                <div className="mb-3 inline-flex rounded-xl bg-blue-500/10 p-3 text-blue-400">
                                    <Bell size={21} />
                                </div>
                                <h2 className="text-xl font-semibold">Create price alert</h2>
                                <p className="mt-1 text-sm text-slate-400">
                                    Choose the price you want to track for {coin.name}.
                                </p>
                            </div>

                            <button
                                onClick={() => setShowAlertModal(false)}
                                aria-label="Close modal"
                                className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-white/[0.06] hover:text-white"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
                            <div className="flex min-w-0 items-center gap-3">
                                <img
                                    src={coin.image.small}
                                    alt={coin.name}
                                    className="h-9 w-9 shrink-0 rounded-full"
                                />
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium">{coin.name}</p>
                                    <p className="text-xs uppercase text-slate-500">{coin.symbol}</p>
                                </div>
                            </div>

                            <div className="shrink-0 text-right">
                                <p className="text-xs text-slate-500">Current price</p>
                                <p className="text-sm font-semibold">{formatPrice(currentPrice)}</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Target price (USD)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="any"
                                    value={targetPrice}
                                    onChange={(e) => setTargetPrice(e.target.value)}
                                    placeholder="Enter target price"
                                    className="w-full rounded-xl border border-white/[0.09] bg-[#080d18] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500/50"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Alert condition
                                </label>
                                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                                    <button
                                        onClick={() => setCondition("above")}
                                        className={`flex items-center justify-center gap-2 rounded-xl border px-2 py-3 text-xs transition sm:px-3 sm:text-sm ${
                                            condition === "above"
                                                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                                                : "border-white/[0.08] text-slate-400 hover:bg-white/[0.03]"
                                        }`}
                                    >
                                        <TrendingUp size={16} />
                                        Goes above
                                    </button>

                                    <button
                                        onClick={() => setCondition("below")}
                                        className={`flex items-center justify-center gap-2 rounded-xl border px-2 py-3 text-xs transition sm:px-3 sm:text-sm ${
                                            condition === "below"
                                                ? "border-rose-500/40 bg-rose-500/10 text-rose-400"
                                                : "border-white/[0.08] text-slate-400 hover:bg-white/[0.03]"
                                        }`}
                                    >
                                        <TrendingDown size={16} />
                                        Goes below
                                    </button>
                                </div>
                            </div>

                            {alertMutation.isError && (
                                <p className="text-sm text-rose-400">
                                    {alertMutation.error instanceof Error
                                        ? alertMutation.error.message
                                        : "Failed to create price alert."}
                                </p>
                            )}

                            <button
                                onClick={() => alertMutation.mutate()}
                                disabled={alertMutation.isPending}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {alertMutation.isPending ? (
                                    <>
                                        <Loader2 size={16} className="animate-spin" />
                                        Creating alert...
                                    </>
                                ) : (
                                    <>
                                        <Check size={16} />
                                        Create price alert
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}

export default CoinsById;
