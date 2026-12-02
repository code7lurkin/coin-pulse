
import { useMemo, useState } from "react";
import type { Coin, Trending } from "../../types";
import { Link } from "react-router";
import { Sparkline } from "@/components/sparkline";
import { useQuery } from "@tanstack/react-query";
import { apiFetcher } from "@/api";
import {
    Search,
    TrendingUp,
    TrendingDown,
    ArrowUpDown,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    ChevronDown,
} from "lucide-react";

type SortKey = "market_cap" | "current_price" | "total_volume" | "name";

const COINS_PER_PAGE = 20;
const PAGES_PER_GROUP = 5;

const formatUSD = (value?: number | null) => {
    if (value == null) return "—";

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: value < 1 ? 6 : 2,
    }).format(value);
};

const formatCompactUSD = (value?: number | null) => {
    if (value == null) return "—";

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        notation: "compact",
        maximumFractionDigits: 2,
    }).format(value);
};

const get7dRange = (prices?: number[]) => {
    if (!prices?.length) return { high: null, low: null };

    return {
        high: Math.max(...prices),
        low: Math.min(...prices),
    };
};

export function Coins() {
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState<SortKey>("market_cap");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const [expandedCoin, setExpandedCoin] = useState<string | null>(null);

    const {
        data: coins = [],
        isPending: coinsLoading,
        isError: coinsError,
        refetch,
        isFetching,
    } = useQuery<Coin[]>({
        queryKey: ["coins", currentPage],
        queryFn: async () => {
            const response = await apiFetcher(`/coins?page=${currentPage}`);

            if (!response.ok) {
                throw new Error("Failed to fetch market data");
            }

            return response.json();
        },
        staleTime: 60_000,
    });

    const {
        data: trending = [],
        isPending: trendingLoading,
        isError: trendingError,
    } = useQuery<Trending[]>({
        queryKey: ["trending"],
        queryFn: async () => {
            const response = await apiFetcher("/search/trending");

            if (!response.ok) {
                throw new Error("Failed to fetch trending coins");
            }

            const result = await response.json();
            return result.coins;
        },
        staleTime: 60_000,
    });

    const filteredCoins = useMemo(() => {
        const searchValue = search.toLowerCase().trim();

        return coins.filter((coin) =>
            coin.name.toLowerCase().includes(searchValue) ||
            coin.symbol.toLowerCase().includes(searchValue)
        );
    }, [coins, search]);

    const sortedCoins = useMemo(() => {
        const sorted = [...filteredCoins];

        sorted.sort((a, b) => {
            if (sortBy === "name") {
                return a.name.localeCompare(b.name);
            }

            return (a[sortBy] ?? 0) - (b[sortBy] ?? 0);
        });

        if (sortOrder === "desc") sorted.reverse();

        return sorted;
    }, [filteredCoins, sortBy, sortOrder]);

    const pageGroup = Math.floor((currentPage - 1) / PAGES_PER_GROUP);

    const pageNumbers = Array.from(
        { length: PAGES_PER_GROUP },
        (_, index) => pageGroup * PAGES_PER_GROUP + index + 1
    );

    const handleSort = (key: SortKey) => {
        if (sortBy === key) {
            setSortOrder((prev) => prev === "asc" ? "desc" : "asc");
        } else {
            setSortBy(key);
            setSortOrder("desc");
        }
    };

    const sortLabel = (key: SortKey) => {
        if (sortBy !== key) return "";

        return sortOrder === "asc" ? " ↑" : " ↓";
    };

    const handleSearch = (value: string) => {
        setSearch(value);
        setCurrentPage(1);
        setExpandedCoin(null);
    };

    const toggleExpanded = (coinId: string) => {
        setExpandedCoin((previous) =>
            previous === coinId ? null : coinId
        );
    };

    return (
        <main className="min-h-screen bg-[#070b14] px-4 py-8 text-white sm:px-8 sm:py-12 lg:px-12">
            <div className="mx-auto max-w-[1500px]">

                {/* Header */}
                <section className="mb-9 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-blue-400">
                            <TrendingUp size={15} />
                            Crypto markets
                        </div>

                        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-4xl">
                            Cryptocurrency markets
                        </h1>

                        <p className="mt-2 text-sm text-slate-400">
                            Explore prices, market performance and trading activity.
                        </p>
                    </div>

                    <button
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/[0.07] disabled:opacity-50"
                    >
                        <RefreshCw
                            size={15}
                            className={isFetching ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </section>

                {/* Trending */}
                <section className="mb-10 sm:mb-12">
                    <div className="mb-5 flex items-center gap-2">
                        <TrendingUp size={17} className="text-blue-400" />

                        <h2 className="text-lg font-semibold">
                            Trending coins
                        </h2>

                        <span className="rounded-full border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 text-[10px] text-slate-500">
                            HOT
                        </span>
                    </div>

                    {trendingLoading && (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="h-[92px] animate-pulse rounded-2xl border border-white/[0.05] bg-white/[0.03]"
                                />
                            ))}
                        </div>
                    )}

                    {trendingError && (
                        <div className="rounded-xl border border-red-500/10 bg-red-500/[0.04] p-4 text-sm text-red-400">
                            Failed to load trending coins.
                        </div>
                    )}

                    {!trendingLoading && !trendingError && (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {trending.slice(0, 4).map((c, index) => (
                                <Link
                                    key={c.item.id}
                                    to={`/coins/${c.item.id}`}
                                    className="group rounded-2xl border border-white/[0.07] bg-[#0c1220]/80 p-4 transition duration-200 hover:border-blue-500/25 hover:bg-[#10192a]"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <img
                                                src={c.item.large}
                                                alt={c.item.name}
                                                className="h-10 w-10 shrink-0 rounded-full"
                                            />

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-white">
                                                    {c.item.name}
                                                </p>

                                                <p className="text-xs text-slate-500">
                                                    {c.item.symbol}
                                                </p>
                                            </div>
                                        </div>

                                        <span className="text-xs text-slate-600">
                                            #{index + 1}
                                        </span>
                                    </div>

                                    <div className="mt-4 flex items-end justify-between gap-2">
                                        <p className="truncate text-sm font-semibold text-white">
                                            {c.item.data.price}
                                        </p>

                                        <span className="shrink-0 text-xs text-blue-400 transition group-hover:translate-x-1">
                                            View →
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>

                {/* All coins */}
                <section>
                    <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h2 className="text-xl font-semibold">
                                All cryptocurrencies
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                Page {currentPage} · {COINS_PER_PAGE} coins per page
                            </p>
                        </div>

                        <div className="relative w-full sm:w-72">
                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                            />

                            <input
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                placeholder="Search coin or symbol..."
                                className="w-full rounded-xl border border-white/[0.08] bg-[#0c1220] py-3 pl-9 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500/40"
                            />
                        </div>
                    </div>

                    {/* Sorting controls */}
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                        <span className="mr-1 text-xs text-slate-500">
                            Sort by:
                        </span>

                        {([
                            ["market_cap", "Market cap"],
                            ["current_price", "Price"],
                            ["total_volume", "Volume"],
                            ["name", "Name"],
                        ] as const).map(([key, label]) => (
                            <button
                                key={key}
                                onClick={() => handleSort(key)}
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs transition ${
                                    sortBy === key
                                        ? "border-blue-500/30 bg-blue-500/10 text-blue-400"
                                        : "border-white/[0.07] bg-[#0c1220] text-slate-400 hover:border-white/20 hover:text-white"
                                }`}
                            >
                                {label}

                                <ArrowUpDown size={12} />

                                {sortLabel(key)}
                            </button>
                        ))}
                    </div>

                    {/* Desktop market table */}
                    <div className="hidden overflow-x-auto lg:block">
                        <table className="w-full min-w-[1100px] border-separate border-spacing-y-2 text-left">
                            <thead>
                                <tr className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                                    <th scope="col" className="px-5 py-3">Asset</th>
                                    <th scope="col" className="px-4 py-3 text-right">Price</th>
                                    <th scope="col" className="px-4 py-3 text-right">24h</th>
                                    <th scope="col" className="px-4 py-3 text-right">Volume (24h)</th>
                                    <th scope="col" className="px-4 py-3 text-right">Market cap</th>
                                    <th scope="col" className="px-5 py-3 text-right">Last 7 days</th>
                                </tr>
                            </thead>
                            <tbody>
                                {coinsLoading && Array.from({ length: 7 }).map((_, i) => (
                                    <tr key={i}>
                                        <td colSpan={6} className="px-5 py-5">
                                            <div className="h-8 animate-pulse rounded-lg bg-[#0c1220]" />
                                        </td>
                                    </tr>
                                ))}

                                {coinsError && (
                                    <tr>
                                        <td colSpan={6} className="rounded-2xl border border-red-500/10 bg-red-500/[0.04] p-6 text-center">
                                            <p className="text-sm text-red-400">Failed to load market data.</p>
                                            <button
                                                onClick={() => refetch()}
                                                className="mt-3 text-xs text-blue-400 hover:text-blue-300"
                                            >
                                                Try again
                                            </button>
                                        </td>
                                    </tr>
                                )}

                                {!coinsLoading && !coinsError && sortedCoins.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="rounded-2xl border border-white/[0.07] bg-[#0c1220] px-5 py-12 text-center">
                                            <Search size={24} className="mx-auto mb-3 text-slate-600" />
                                            <p className="text-sm text-slate-400">No coins found.</p>
                                            <p className="mt-1 text-xs text-slate-600">Try a different name or symbol.</p>
                                        </td>
                                    </tr>
                                )}

                                {!coinsLoading && !coinsError && sortedCoins.map((coin, index) => {
                                    const prices = coin.sparkline_in_7d?.price ?? [];
                                    const change = coin.price_change_percentage_24h ?? 0;
                                    const rank = (currentPage - 1) * COINS_PER_PAGE + index + 1;

                                    return (
                                        <tr key={coin.id} className="group bg-[#0c1220]/90 text-sm transition-colors hover:bg-[#10192a]">
                                            <td className="rounded-l-xl border-y border-l border-white/[0.07] px-5 py-4">
                                                <Link
                                                    to={`/coins/${coin.id}`}
                                                    className="flex min-w-0 items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                                >
                                                    <span className="w-7 shrink-0 text-xs tabular-nums text-slate-500">#{rank}</span>
                                                    <img src={coin.image} alt={coin.name} className="h-10 w-10 shrink-0 rounded-full" />
                                                    <div className="min-w-0">
                                                        <p className="truncate font-semibold text-white transition group-hover:text-blue-400">{coin.name}</p>
                                                        <p className="mt-0.5 text-xs uppercase text-slate-500">{coin.symbol}</p>
                                                    </div>
                                                </Link>
                                            </td>
                                            <td className="border-y border-white/[0.07] px-4 py-4 text-right font-semibold tabular-nums text-white">
                                                {formatUSD(coin.current_price)}
                                            </td>
                                            <td className={`border-y border-white/[0.07] px-4 py-4 text-right font-medium tabular-nums ${change >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                                                <span className="inline-flex items-center justify-end gap-1">
                                                    {change >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                                    {change > 0 ? "+" : ""}{change.toFixed(2)}%
                                                </span>
                                            </td>
                                            <td className="border-y border-white/[0.07] px-4 py-4 text-right tabular-nums text-slate-300">
                                                {formatCompactUSD(coin.total_volume)}
                                            </td>
                                            <td className="border-y border-white/[0.07] px-4 py-4 text-right tabular-nums text-slate-300">
                                                {formatCompactUSD(coin.market_cap)}
                                            </td>
                                            <td className="rounded-r-xl border-y border-r border-white/[0.07] px-5 py-4">
                                                <div className="flex justify-end"><Sparkline prices={prices} /></div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile coin dropdown list */}
                    <div className="grid gap-3 lg:hidden">
                        {coinsLoading && Array.from({ length: 7 }).map((_, i) => (
                            <div
                                key={i}
                                className="h-20 animate-pulse rounded-2xl border border-white/[0.05] bg-[#0c1220]"
                            />
                        ))}

                        {coinsError && (
                            <div className="rounded-2xl border border-red-500/10 bg-red-500/[0.04] p-6 text-center">
                                <p className="text-sm text-red-400">Failed to load market data.</p>
                                <button
                                    onClick={() => refetch()}
                                    className="mt-3 text-xs text-blue-400 hover:text-blue-300"
                                >
                                    Try again
                                </button>
                            </div>
                        )}

                        {!coinsLoading && !coinsError && sortedCoins.length === 0 && (
                            <div className="rounded-2xl border border-white/[0.07] bg-[#0c1220] px-5 py-12 text-center">
                                <Search size={24} className="mx-auto mb-3 text-slate-600" />
                                <p className="text-sm text-slate-400">No coins found.</p>
                                <p className="mt-1 text-xs text-slate-600">Try a different name or symbol.</p>
                            </div>
                        )}

                        {!coinsLoading && !coinsError && sortedCoins.map((coin, index) => {
                            const prices = coin.sparkline_in_7d?.price ?? [];
                            const { high, low } = get7dRange(prices);
                            const change = coin.price_change_percentage_24h ?? 0;
                            const rank = (currentPage - 1) * COINS_PER_PAGE + index + 1;
                            const isExpanded = expandedCoin === coin.id;

                            return (
                                <article
                                    key={coin.id}
                                    className={`overflow-hidden rounded-2xl border bg-[#0c1220]/90 transition-colors ${
                                        isExpanded
                                            ? "border-blue-500/25"
                                            : "border-white/[0.07] hover:border-white/[0.12]"
                                    }`}
                                >
                                    <div className="flex items-center gap-2 p-3 sm:gap-4 sm:p-4">
                                        <Link
                                            to={`/coins/${coin.id}`}
                                            className="flex min-w-0 flex-1 items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:gap-4"
                                        >
                                            <span className="w-6 shrink-0 text-xs tabular-nums text-slate-600">
                                                #{rank}
                                            </span>
                                            <img
                                                src={coin.image}
                                                alt={coin.name}
                                                className="h-9 w-9 shrink-0 rounded-full sm:h-10 sm:w-10"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-semibold text-white">
                                                    {coin.name}
                                                </p>
                                                <p className="text-xs uppercase text-slate-500">
                                                    {coin.symbol}
                                                </p>
                                            </div>
                                            <p className="shrink-0 text-right text-sm font-semibold text-white">
                                                {formatUSD(coin.current_price)}
                                            </p>
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={() => toggleExpanded(coin.id)}
                                            aria-label={`${isExpanded ? "Collapse" : "Expand"} ${coin.name} details`}
                                            aria-expanded={isExpanded}
                                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
                                                isExpanded
                                                    ? "border-blue-500/30 bg-blue-500/10 text-blue-400"
                                                    : "border-white/[0.07] bg-white/[0.02] text-slate-500 hover:border-blue-500/30 hover:text-blue-400"
                                            }`}
                                        >
                                            <ChevronDown
                                                size={18}
                                                className={`transition-transform duration-200 ${
                                                    isExpanded ? "rotate-180" : ""
                                                }`}
                                            />
                                        </button>
                                    </div>

                                    {isExpanded && (
                                        <div className="border-t border-white/[0.06] px-4 pb-4 pt-4 sm:px-5">
                                            <div className="mb-4 flex items-center justify-between gap-3">
                                                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                                                    Market details
                                                </span>
                                                <Link
                                                    to={`/coins/${coin.id}`}
                                                    className="text-xs font-medium text-blue-400 transition hover:text-blue-300"
                                                >
                                                    View coin →
                                                </Link>
                                            </div>

                                            <div className="mb-5 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
                                                <div>
                                                    <p className="text-xs text-slate-500">24h change</p>
                                                    <span className={`mt-1 inline-flex items-center gap-1 text-sm font-medium ${
                                                        change >= 0 ? "text-emerald-400" : "text-rose-400"
                                                    }`}>
                                                        {change >= 0
                                                            ? <TrendingUp size={14} />
                                                            : <TrendingDown size={14} />
                                                        }
                                                        {change > 0 ? "+" : ""}{change.toFixed(2)}%
                                                    </span>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-500">Market cap</p>
                                                    <p className="mt-1 text-sm font-medium text-slate-200">
                                                        {formatCompactUSD(coin.market_cap)}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-500">24h high</p>
                                                    <p className="mt-1 text-sm text-slate-300">{formatUSD(coin.high_24h)}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-500">24h low</p>
                                                    <p className="mt-1 text-sm text-slate-300">{formatUSD(coin.low_24h)}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-500">7d high</p>
                                                    <p className="mt-1 text-sm text-slate-300">{formatUSD(high)}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-500">7d low</p>
                                                    <p className="mt-1 text-sm text-slate-300">{formatUSD(low)}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-500">24h volume</p>
                                                    <p className="mt-1 text-sm text-slate-300">
                                                        {formatCompactUSD(coin.total_volume)}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
                                                <span className="text-xs text-slate-500">Last 7 days</span>
                                                <Sparkline prices={prices} />
                                            </div>
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>

                    {/* Footer */}
                    {!coinsLoading && !coinsError && (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
                            <p className="text-xs text-slate-500">
                                Showing {sortedCoins.length} of {coins.length} coins
                            </p>

                            <p className="text-xs text-slate-600">
                                Market data provided by CoinGecko
                            </p>
                        </div>
                    )}

                    {/* Pagination */}
                    {!coinsLoading && !coinsError && (
                        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-slate-500">
                                Page {currentPage}
                            </p>

                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    onClick={() => {
                                        setCurrentPage((page) => Math.max(1, page - 1));
                                        setExpandedCoin(null);
                                    }}
                                    disabled={currentPage === 1}
                                    className="flex h-10 items-center gap-1 rounded-xl border border-white/[0.08] bg-[#0c1220] px-3 text-sm text-slate-400 transition hover:border-blue-500/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                                >
                                    <ChevronLeft size={16} />
                                    <span className="hidden sm:inline">Previous</span>
                                </button>

                                {pageNumbers.map((page) => (
                                    <button
                                        key={page}
                                        onClick={() => {
                                            setCurrentPage(page);
                                            setExpandedCoin(null);
                                        }}
                                        className={`h-10 w-10 rounded-xl border text-sm font-medium transition ${
                                            currentPage === page
                                                ? "border-blue-500 bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                                                : "border-white/[0.08] bg-[#0c1220] text-slate-400 hover:border-blue-500/40 hover:text-white"
                                        }`}
                                    >
                                        {page}
                                    </button>
                                ))}

                                <button
                                    onClick={() => {
                                        setCurrentPage((page) => page + 1);
                                        setExpandedCoin(null);
                                    }}
                                    disabled={coins.length < COINS_PER_PAGE}
                                    className="flex h-10 items-center gap-1 rounded-xl border border-white/[0.08] bg-[#0c1220] px-3 text-sm text-slate-400 transition hover:border-blue-500/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                                >
                                    <span className="hidden sm:inline">Next</span>
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}

export default Coins;
