
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2, Star, TrendingUp, TrendingDown, ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { apiFetcher } from "../api";

type WatchlistCoin = {
    id: string;
    coin_id: string;
    user_id: string;
    created_at: string;
};

type MarketCoin = {
    id: string;
    symbol: string;
    name: string;
    image: string;
    current_price: number;
    market_cap: number;
    price_change_percentage_24h: number | null;
};

export function Watchlist() {
    const queryClient = useQueryClient();

    const {
        data: watchlist = [],
        isPending: watchlistLoading,
        isError: watchlistError,
    } = useQuery<WatchlistCoin[]>({
        queryKey: ["watchlist"],
        queryFn: async () => {
            const response = await apiFetcher("/watchlist/coins");

            if (!response.ok) {
                throw new Error("Failed to fetch watchlist");
            }

            const result = await response.json();
            return Array.isArray(result) ? result : result.watchlist ?? [];
        },
    });

    const {
        data: marketCoins = [],
        isPending: marketLoading,
        isError: marketError,
    } = useQuery<MarketCoin[]>({
        queryKey: ["watchlist-market-data", watchlist],
        queryFn: async () => {
            if (watchlist.length === 0) return [];

            const ids = watchlist.map((coin) => coin.coin_id).join(",");
            const response = await fetch(
                `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${encodeURIComponent(ids)}&order=market_cap_desc&sparkline=false`
            );

            if (!response.ok) {
                throw new Error("Failed to fetch market data");
            }

            return response.json();
        },
        enabled: watchlist.length > 0,
    });

    const deleteMutation = useMutation({
        mutationFn: async (coinId: string) => {
            const response = await apiFetcher(`/watchlist/${encodeURIComponent(coinId)}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                throw new Error("Failed to remove coin");
            }

            return response;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["watchlist"] });
            queryClient.invalidateQueries({ queryKey: ["watchlist-market-data"] });
        },
    });

    const formatPrice = (price: number) =>
        new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: price < 1 ? 6 : 2,
        }).format(price);

    const formatMarketCap = (value: number) =>
        new Intl.NumberFormat("en-US", {
            notation: "compact",
            maximumFractionDigits: 2,
        }).format(value);

    const isLoading = watchlistLoading || (watchlist.length > 0 && marketLoading);

    return (
        <main className="min-h-screen bg-[#080b14] px-4 py-8 text-white sm:px-8 sm:py-10">
            <div className="mx-auto max-w-7xl">
                <section className="mb-8 sm:mb-10">
                    <div className="mb-3 flex items-center gap-3">
                        <div className="rounded-xl border border-amber-400/10 bg-amber-400/10 p-3 text-amber-400">
                            <Star size={22} />
                        </div>
                        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                            My Watchlist
                        </h1>
                    </div>
                    <p className="text-sm text-gray-400 sm:text-base">
                        Keep track of the cryptocurrencies you're watching.
                    </p>
                </section>

                <section className="mb-7 rounded-2xl border border-white/[0.07] bg-[#101522] p-5 sm:mb-8 sm:p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Coins saved</p>
                            <p className="mt-2 text-3xl font-semibold">
                                {watchlist.length}
                            </p>
                        </div>
                        <div className="rounded-xl bg-white/[0.04] p-4 text-gray-400">
                            <Star size={22} />
                        </div>
                    </div>
                </section>

                {isLoading && (
                    <div className="py-20 text-center text-gray-400">
                        Loading your watchlist...
                    </div>
                )}

                {(watchlistError || marketError) && !isLoading && (
                    <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-center text-sm text-red-400 sm:p-8">
                        {watchlistError
                            ? "You need to sign in to get access to your watchlist."
                            : "Failed to load watchlist market data."
                        }
                    </div>
                )}

                {!isLoading && !watchlistError && watchlist.length === 0 && (
                    <div className="rounded-2xl border border-white/[0.07] bg-[#101522] px-5 py-16 text-center sm:px-6 sm:py-20">
                        <Star size={36} className="mx-auto mb-4 text-gray-500" />
                        <h2 className="text-lg font-medium">
                            Your watchlist is empty
                        </h2>
                        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                            Add cryptocurrencies from the markets page to keep track of them here.
                        </p>
                        <Link
                            to="/coins"
                            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium transition hover:bg-blue-500"
                        >
                            Explore coins
                            <ArrowUpRight size={16} />
                        </Link>
                    </div>
                )}

                {!isLoading && !watchlistError && !marketError && watchlist.length > 0 && marketCoins.length === 0 && (
                    <div className="rounded-2xl border border-white/[0.07] bg-[#101522] p-8 text-center text-sm text-gray-400">
                        No market data is currently available for your saved coins.
                    </div>
                )}

                {!isLoading && !watchlistError && !marketError && marketCoins.length > 0 && (
                    <>
                        {/* Mobile cards */}
                        <div className="grid gap-3 md:hidden">
                            {marketCoins.map((coin) => {
                                const change = coin.price_change_percentage_24h ?? 0;
                                const positive = change >= 0;

                                return (
                                    <div
                                        key={coin.id}
                                        className="rounded-2xl border border-white/[0.07] bg-[#101522] p-4"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <Link
                                                to={`/coins/${coin.id}`}
                                                className="flex min-w-0 items-center gap-3"
                                            >
                                                <img
                                                    src={coin.image}
                                                    alt={coin.name}
                                                    className="h-10 w-10 shrink-0 rounded-full"
                                                />
                                                <div className="min-w-0">
                                                    <p className="truncate font-medium text-white">
                                                        {coin.name}
                                                    </p>
                                                    <p className="text-xs uppercase text-gray-500">
                                                        {coin.symbol}
                                                    </p>
                                                </div>
                                            </Link>

                                            <button
                                                onClick={() => deleteMutation.mutate(coin.id)}
                                                disabled={deleteMutation.isPending}
                                                title="Remove from watchlist"
                                                className="shrink-0 rounded-lg border border-white/[0.07] p-2.5 text-gray-400 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>

                                        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/[0.06] pt-4">
                                            <div>
                                                <p className="text-xs text-gray-500">Price</p>
                                                <p className="mt-1 text-sm font-semibold">
                                                    {formatPrice(coin.current_price)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-500">24h change</p>
                                                <span className={`mt-1 inline-flex items-center gap-1 text-sm font-medium ${
                                                    positive ? "text-emerald-400" : "text-rose-400"
                                                }`}>
                                                    {positive
                                                        ? <TrendingUp size={14} />
                                                        : <TrendingDown size={14} />
                                                    }
                                                    {positive ? "+" : ""}{change.toFixed(2)}%
                                                </span>
                                            </div>
                                            <div className="col-span-2">
                                                <p className="text-xs text-gray-500">Market cap</p>
                                                <p className="mt-1 text-sm font-medium text-gray-300">
                                                    ${formatMarketCap(coin.market_cap)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Desktop table */}
                        <div className="hidden overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101522] md:block">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[750px]">
                                    <thead>
                                        <tr className="border-b border-white/[0.07] text-left text-xs uppercase tracking-wider text-gray-500">
                                            <th className="px-6 py-4 font-medium">Asset</th>
                                            <th className="px-6 py-4 font-medium">Price</th>
                                            <th className="px-6 py-4 font-medium">24h</th>
                                            <th className="px-6 py-4 font-medium">Market Cap</th>
                                            <th className="px-6 py-4 text-right font-medium">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/[0.05]">
                                        {marketCoins.map((coin) => {
                                            const change = coin.price_change_percentage_24h ?? 0;
                                            const positive = change >= 0;

                                            return (
                                                <tr key={coin.id} className="transition hover:bg-white/[0.025]">
                                                    <td className="px-6 py-5">
                                                        <Link to={`/coins/${coin.id}`} className="flex w-fit items-center gap-3">
                                                            <img src={coin.image} alt={coin.name} className="h-9 w-9 rounded-full" />
                                                            <div>
                                                                <p className="font-medium text-white">{coin.name}</p>
                                                                <p className="text-xs uppercase text-gray-500">{coin.symbol}</p>
                                                            </div>
                                                        </Link>
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-5 font-medium">
                                                        {formatPrice(coin.current_price)}
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <span className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-sm ${
                                                            positive ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                                                        }`}>
                                                            {positive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                                            {positive ? "+" : ""}{change.toFixed(2)}%
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-5 text-gray-300">
                                                        ${formatMarketCap(coin.market_cap)}
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <div className="flex justify-end">
                                                            <button
                                                                onClick={() => deleteMutation.mutate(coin.id)}
                                                                disabled={deleteMutation.isPending}
                                                                title="Remove from watchlist"
                                                                className="rounded-lg border border-white/[0.07] p-2.5 text-gray-400 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}

                {deleteMutation.isError && (
                    <p className="mt-4 text-sm text-red-400">
                        Failed to remove coin from watchlist.
                    </p>
                )}
            </div>
        </main>
    );
}
