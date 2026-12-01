
import { useQuery } from "@tanstack/react-query";
import type { Coin } from "../../types";
import { Sparkline } from "../components/sparkline";
import { Reveal } from "../components/Reveal";
import { Link } from "react-router";
import { useAuth } from "../authContext/authContext";
import Navbar from "../components/Navbar";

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

const features = [
    {
        t: "Live price tracking",
        d: "Real-time prices, volume and trend lines for every coin you care about, without the noise.",
        i: "M3 17l6-6 4 4 8-8",
        n: "01",
    },
    {
        t: "Portfolio at a glance",
        d: "See your allocation, gains and recent activity in one place, updated as the market moves.",
        i: "M12 3v9h9a9 9 0 11-9-9z",
        n: "02",
    },
    {
        t: "Alerts that matter",
        d: "Set price targets and get a nudge when a coin crosses them, so you never have to keep watching.",
        i: "M6 8a6 6 0 1112 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 004 0",
        n: "03",
    },
];

const Icon = ({ d }: { d: string }) => (
    <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d={d} />
    </svg>
);

export default function Home() {
    const { isAuthenticated } = useAuth();

    const API_URL = "https://coin-pulse-ebon-nine.vercel.app".replace(/\/+$/, "");

    const {
        data: coins = [],
        isPending: coinsLoading,
        error: coinsError,
    } = useQuery<Coin[]>({
        queryKey: ["coins"],
        queryFn: async () => {
            const response = await fetch(`${API_URL}/coins`);

            if (!response.ok) {
                throw new Error("Failed to fetch coins");
            }

            return response.json();
        },
        staleTime: 60_000,
    });

    const bitcoin = coins[0];

    return (
        <div
            className="min-h-screen overflow-x-hidden text-white"
            style={{
                backgroundColor: "#070b14",
                backgroundImage:
                    "radial-gradient(ellipse at 15% 0%, rgba(37,99,235,0.18), transparent 50%), radial-gradient(ellipse at 100% 45%, rgba(16,185,129,0.08), transparent 40%)",
            }}
        >
            <Navbar />

            <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

                {/* Hero */}
                <Reveal>
                    <section className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-14 lg:py-24">

                        <div>
                            <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-[11px] font-medium text-blue-200 sm:text-xs">
                                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                                Live markets, 24/7
                            </span>

                            <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
                                Every coin.
                                <br />
                                <span className="text-blue-500">
                                    One clear view.
                                </span>
                            </h1>

                            <p className="mt-5 max-w-md text-sm leading-7 text-blue-200/70 sm:text-base">
                                Follow live prices, dig into any coin's details
                                and manage your portfolio from one calm,
                                focused dashboard.
                            </p>

                            <div className="mt-7 flex flex-col gap-3 min-[420px]:flex-row">
                                {!isAuthenticated && (
                                    <Link
                                        to="/sign-up"
                                        className="group relative isolate flex items-center justify-center overflow-hidden rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.25)] transition hover:bg-blue-500"
                                    >
                                        <span className="absolute inset-0 -z-10 bg-[linear-gradient(110deg,#2563eb,#7c3aed,#06b6d4,#2563eb)] bg-[length:300%_100%] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                                        Get started free →
                                    </Link>
                                )}

                                <Link
                                    to="/coins"
                                    className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-blue-400/40 hover:bg-blue-500/10 hover:text-white"
                                >
                                    Explore Market
                                    <span className="text-blue-400">→</span>
                                </Link>
                            </div>
                        </div>

                        {/* Bitcoin card */}
                        <div className="min-w-0">
                            {coinsLoading ? (
                                <div className="flex min-h-[340px] items-center justify-center rounded-2xl border border-white/10 bg-[#0c1220]/80">
                                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-blue-400/20 border-t-blue-400" />
                                </div>
                            ) : coinsError ? (
                                <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-white/10 bg-[#0c1220]/80 p-6 text-center text-sm text-slate-400">
                                    Unable to load market data right now.
                                </div>
                            ) : bitcoin ? (
                                <Link
                                    to={`/coins/${bitcoin.id}`}
                                    className="group block min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#0c1220]/80 p-4 shadow-2xl shadow-blue-900/20 transition hover:border-blue-500/30 sm:rounded-3xl sm:p-6"
                                >
                                    {(() => {
                                        const prices =
                                            bitcoin.sparkline_in_7d?.price ?? [];

                                        const minPrice = prices.length
                                            ? Math.min(...prices)
                                            : 0;

                                        const maxPrice = prices.length
                                            ? Math.max(...prices)
                                            : 0;

                                        const range = maxPrice - minPrice || 1;

                                        const points = prices.map(
                                            (price, index) => {
                                                const x =
                                                    (index /
                                                        Math.max(
                                                            prices.length - 1,
                                                            1
                                                        )) *
                                                    600;

                                                const y =
                                                    180 -
                                                    ((price - minPrice) /
                                                        range) *
                                                        160;

                                                return `${x},${y}`;
                                            }
                                        );

                                        const chartPath = points.length
                                            ? `M ${points.join(" L ")}`
                                            : "";

                                        const chartArea = points.length
                                            ? `${chartPath} L 600,200 L 0,200 Z`
                                            : "";

                                        const lastPrice = prices.at(-1);
                                        const change =
                                            bitcoin.price_change_percentage_24h;

                                        const changeColor =
                                            change != null && change >= 0
                                                ? "text-emerald-400"
                                                : change != null
                                                  ? "text-red-400"
                                                  : "text-slate-400";

                                        return (
                                            <>
                                                {/* Card header */}
                                                <div className="flex items-center justify-between gap-3">
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <img
                                                            src={bitcoin.image}
                                                            alt={bitcoin.name}
                                                            className="h-10 w-10 shrink-0 rounded-full sm:h-12 sm:w-12"
                                                        />

                                                        <div className="min-w-0">
                                                            <h2 className="truncate text-base font-semibold text-white sm:text-lg">
                                                                {bitcoin.name}
                                                            </h2>
                                                            <p className="text-xs uppercase text-slate-400 sm:text-sm">
                                                                {bitcoin.symbol}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <span className="shrink-0 rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-[10px] text-slate-400 transition group-hover:text-blue-400 sm:text-xs">
                                                        View details →
                                                    </span>
                                                </div>

                                                {/* Price */}
                                                <div className="mt-6">
                                                    <p className="text-[10px] font-medium uppercase tracking-widest text-slate-500">
                                                        Current price
                                                    </p>

                                                    <h2 className="mt-2 break-words text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                                                        {formatUSD(bitcoin.current_price)}
                                                    </h2>

                                                    <p className={`mt-2 text-sm font-medium ${changeColor}`}>
                                                        {change != null
                                                            ? `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`
                                                            : "N/A"}

                                                        <span className="ml-2 font-normal text-slate-400">
                                                            · past 24 hours
                                                        </span>
                                                    </p>
                                                </div>

                                                {/* Chart */}
                                                <div className="mt-6 w-full overflow-hidden sm:mt-8">
                                                    <svg
                                                        viewBox="0 0 600 220"
                                                        preserveAspectRatio="none"
                                                        className="h-36 w-full sm:h-48"
                                                    >
                                                        <defs>
                                                            <linearGradient
                                                                id="coinArea"
                                                                x1="0"
                                                                y1="0"
                                                                x2="0"
                                                                y2="1"
                                                            >
                                                                <stop
                                                                    offset="0%"
                                                                    stopColor="#3b82f6"
                                                                    stopOpacity="0.25"
                                                                />
                                                                <stop
                                                                    offset="100%"
                                                                    stopColor="#3b82f6"
                                                                    stopOpacity="0"
                                                                />
                                                            </linearGradient>
                                                        </defs>

                                                        {[40, 90, 140, 190].map(
                                                            (y) => (
                                                                <line
                                                                    key={y}
                                                                    x1="0"
                                                                    y1={y}
                                                                    x2="600"
                                                                    y2={y}
                                                                    stroke="white"
                                                                    strokeOpacity="0.06"
                                                                />
                                                            )
                                                        )}

                                                        {points.length > 1 && (
                                                            <path
                                                                d={chartArea}
                                                                fill="url(#coinArea)"
                                                            />
                                                        )}

                                                        {points.length > 1 && (
                                                            <path
                                                                d={chartPath}
                                                                fill="none"
                                                                stroke="#60a5fa"
                                                                strokeWidth="3"
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                vectorEffect="non-scaling-stroke"
                                                            />
                                                        )}

                                                        {lastPrice !== undefined && (
                                                            <>
                                                                <circle
                                                                    cx="600"
                                                                    cy={
                                                                        180 -
                                                                        ((lastPrice -
                                                                            minPrice) /
                                                                            range) *
                                                                            160
                                                                    }
                                                                    r="10"
                                                                    fill="#3b82f6"
                                                                    fillOpacity="0.2"
                                                                />
                                                                <circle
                                                                    cx="600"
                                                                    cy={
                                                                        180 -
                                                                        ((lastPrice -
                                                                            minPrice) /
                                                                            range) *
                                                                            160
                                                                    }
                                                                    r="5"
                                                                    fill="#60a5fa"
                                                                    stroke="#0e1629"
                                                                    strokeWidth="2"
                                                                />
                                                            </>
                                                        )}
                                                    </svg>

                                                    <div className="flex justify-between text-[10px] text-slate-500 sm:text-xs">
                                                        <span>7 days ago</span>
                                                        <span>Today</span>
                                                    </div>
                                                </div>

                                                {/* Stats */}
                                                <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
                                                    {[
                                                        {
                                                            label: "Market cap",
                                                            value: formatCompactUSD(bitcoin.market_cap),
                                                        },
                                                        {
                                                            label: "24h volume",
                                                            value: formatCompactUSD(bitcoin.total_volume),
                                                        },
                                                        {
                                                            label: "24h high",
                                                            value: formatUSD(bitcoin.high_24h),
                                                        },
                                                        {
                                                            label: "24h low",
                                                            value: formatUSD(bitcoin.low_24h),
                                                        },
                                                    ].map((stat) => (
                                                        <div
                                                            key={stat.label}
                                                            className="min-w-0 rounded-xl bg-[#162137] p-3 sm:rounded-2xl"
                                                        >
                                                            <p className="text-[10px] text-slate-400 sm:text-xs">
                                                                {stat.label}
                                                            </p>
                                                            <p className="mt-1 truncate text-xs font-semibold text-white sm:text-sm">
                                                                {stat.value}
                                                            </p>
                                                        </div>
                                                    ))}
                                                </div>
                                            </>
                                        );
                                    })()}
                                </Link>
                            ) : null}
                        </div>
                    </section>
                </Reveal>

                {/* Market overview */}
                <Reveal>
                    <section id="markets" className="py-12 sm:py-16">
                        <div className="mb-6 flex items-end justify-between gap-3">
                            <div>
                                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-blue-400 sm:text-xs">
                                    Live market data
                                </p>

                                <h2 className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl">
                                    Market overview
                                </h2>

                                <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                                    Track prices and market activity.
                                </p>
                            </div>

                            <Link
                                to="/coins"
                                className="shrink-0 text-xs font-medium text-blue-400 transition hover:text-blue-300 sm:text-sm"
                            >
                                View all →
                            </Link>
                        </div>

                        {/* Mobile coin cards */}
                        <div className="grid gap-3 md:hidden">
                            {coinsLoading ? (
                                <div className="rounded-2xl border border-white/[0.07] bg-[#0c1220]/80 p-6 text-center text-sm text-slate-400">
                                    Loading market data...
                                </div>
                            ) : coinsError ? (
                                <div className="rounded-2xl border border-white/[0.07] bg-[#0c1220]/80 p-6 text-center text-sm text-slate-400">
                                    Failed to load market data.
                                </div>
                            ) : (
                                coins.slice(0, 10).map((c) => {
                                    const change =
                                        c.price_change_percentage_24h ?? 0;

                                    return (
                                        <Link
                                            key={c.id}
                                            to={`/coins/${c.id}`}
                                            className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#0c1220]/80 p-3.5 transition active:bg-white/[0.06]"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <img
                                                    src={c.image}
                                                    alt={c.name}
                                                    className="h-9 w-9 shrink-0 rounded-full"
                                                />

                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-white">
                                                        {c.name}
                                                    </p>
                                                    <p className="text-[10px] uppercase text-slate-500">
                                                        {c.symbol}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="min-w-0 text-right">
                                                <p className="truncate text-sm font-semibold text-white">
                                                    {formatUSD(c.current_price)}
                                                </p>
                                                <p
                                                    className={`mt-1 text-xs font-medium ${
                                                        change >= 0
                                                            ? "text-emerald-400"
                                                            : "text-rose-400"
                                                    }`}
                                                >
                                                    {change >= 0 ? "+" : ""}
                                                    {change.toFixed(2)}%
                                                </p>
                                            </div>
                                        </Link>
                                    );
                                })
                            )}
                        </div>

                        {/* Desktop market table */}
                        <div className="hidden overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0c1220]/80 md:block">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[900px] border-collapse text-sm">
                                    <thead>
                                        <tr className="border-b border-white/[0.07] bg-white/[0.02] text-xs text-slate-500">
                                            <th className="px-5 py-4 text-left font-medium">Coin</th>
                                            <th className="px-5 py-4 text-right font-medium">Price</th>
                                            <th className="px-5 py-4 text-right font-medium">24h</th>
                                            <th className="px-5 py-4 text-right font-medium">Volume</th>
                                            <th className="px-5 py-4 text-right font-medium">Market Cap</th>
                                            <th className="px-5 py-4 text-center font-medium">Last 7 days</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {coins.slice(0, 10).map((c) => {
                                            const prices =
                                                c.sparkline_in_7d?.price ?? [];

                                            const change =
                                                c.price_change_percentage_24h ?? 0;

                                            return (
                                                <tr
                                                    key={c.id}
                                                    className="border-b border-white/[0.04] transition-colors hover:bg-white/[0.025]"
                                                >
                                                    <td className="px-5 py-4">
                                                        <Link
                                                            to={`/coins/${c.id}`}
                                                            className="flex items-center gap-3"
                                                        >
                                                            <img
                                                                src={c.image}
                                                                alt={c.name}
                                                                className="h-8 w-8 rounded-full"
                                                            />

                                                            <div className="text-left">
                                                                <p className="font-medium text-white">
                                                                    {c.name}
                                                                </p>
                                                                <p className="text-xs uppercase text-slate-500">
                                                                    {c.symbol}
                                                                </p>
                                                            </div>
                                                        </Link>
                                                    </td>

                                                    <td className="whitespace-nowrap px-5 py-4 text-right font-medium text-white">
                                                        {formatUSD(c.current_price)}
                                                    </td>

                                                    <td
                                                        className={`whitespace-nowrap px-5 py-4 text-right font-medium ${
                                                            change >= 0
                                                                ? "text-emerald-400"
                                                                : "text-rose-400"
                                                        }`}
                                                    >
                                                        {change >= 0 ? "+" : ""}
                                                        {change.toFixed(2)}%
                                                    </td>

                                                    <td className="whitespace-nowrap px-5 py-4 text-right text-slate-300">
                                                        {formatCompactUSD(c.total_volume)}
                                                    </td>

                                                    <td className="whitespace-nowrap px-5 py-4 text-right text-slate-300">
                                                        {formatCompactUSD(c.market_cap)}
                                                    </td>

                                                    <td className="px-5 py-4">
                                                        <div className="flex justify-center">
                                                            <Sparkline prices={prices} />
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-3 text-[10px] text-slate-500 sm:text-xs">
                            <p>Showing top 10 cryptocurrencies</p>
                            <Link
                                to="/coins"
                                className="font-medium text-blue-400 hover:text-blue-300"
                            >
                                Explore all coins →
                            </Link>
                        </div>
                    </section>
                </Reveal>

                {/* Features */}
                <Reveal>
                    <section className="py-12 sm:py-16">
                        <div className="mb-7">
                            <p className="text-[10px] font-medium uppercase tracking-widest text-blue-400 sm:text-xs">
                                What you get
                            </p>

                            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                                Built to keep you focused
                            </h2>
                        </div>

                        <div className="grid gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {features.map((f) => (
                                <div
                                    key={f.t}
                                    className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0c1220]/70 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/25 hover:bg-[#10182a] sm:p-6"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/[0.04] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                                    <div className="relative flex items-center justify-between">
                                        <div className="grid h-10 w-10 place-items-center rounded-xl border border-blue-500/20 bg-blue-500/[0.08] text-blue-400 transition-colors group-hover:bg-blue-500/[0.14]">
                                            <Icon d={f.i} />
                                        </div>

                                        <span className="text-xs font-medium tracking-widest text-white/20">
                                            {f.n}
                                        </span>
                                    </div>

                                    <div className="relative mt-5">
                                        <h3 className="text-base font-semibold tracking-tight text-white">
                                            {f.t}
                                        </h3>
                                        <p className="mt-2 text-sm leading-6 text-slate-400">
                                            {f.d}
                                        </p>
                                    </div>

                                    <div className="relative mt-5 h-px w-full bg-white/[0.06]">
                                        <div className="h-px w-0 bg-blue-400 transition-all duration-500 group-hover:w-full" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </Reveal>

                {/* CTA */}
                <Reveal>
                    <section className="py-12 sm:py-16">
                        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0c1220] px-5 py-12 sm:rounded-3xl sm:px-12 sm:py-16">
                            <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-600/10 blur-[100px]" />
                            <div className="pointer-events-none absolute -bottom-32 -left-20 h-64 w-64 rounded-full bg-violet-600/10 blur-[90px]" />

                            <div
                                className="pointer-events-none absolute inset-0 opacity-[0.04]"
                                style={{
                                    backgroundImage:
                                        "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
                                    backgroundSize: "40px 40px",
                                }}
                            />

                            <div className="relative z-10 mx-auto max-w-2xl text-center">
                                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/5 px-3 py-1.5 text-[10px] font-medium text-blue-400 sm:text-xs">
                                    <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                                    Your market dashboard awaits
                                </div>

                                <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                                    Make your next move
                                    <span className="mt-2 block text-blue-400">
                                        with confidence.
                                    </span>
                                </h2>

                                <p className="mx-auto mt-5 max-w-md text-sm leading-6 text-slate-400">
                                    Track the market, follow your favorite
                                    coins, and keep everything you need in one
                                    place.
                                </p>

                                <div className="mt-7 flex flex-col justify-center gap-3 min-[420px]:flex-row">
                                    {!isAuthenticated && (
                                        <Link
                                            to="/sign-up"
                                            className="rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500"
                                        >
                                            Get started free →
                                        </Link>
                                    )}

                                    <Link
                                        to="/coins"
                                        className="rounded-xl border border-white/10 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-blue-400/40 hover:bg-blue-500/10 hover:text-white"
                                    >
                                        Explore Market →
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </section>
                </Reveal>
            </main>

            {/* Footer */}
            <footer className="relative mt-8 overflow-hidden border-t border-white/5">
                <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-5 px-4 py-7 text-[11px] text-gray-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2">
                        <span className="grid h-5 w-5 place-items-center rounded bg-blue-600 text-[10px] text-white">
                            ∿
                        </span>
                        © 2026 CoinPulse
                    </div>

                    <div className="flex flex-wrap gap-5">
                        <a href="#" className="transition hover:text-white">Terms</a>
                        <a href="#" className="transition hover:text-white">Privacy</a>
                        <a href="#" className="transition hover:text-white">Support</a>
                    </div>
                </div>

                {/* Full-width fading brand text */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none relative -mt-2 w-full select-none overflow-hidden text-center font-black uppercase leading-[0.78] tracking-[-0.07em] sm:leading-[0.8]"
                    style={{
                        fontSize: "clamp(58px, 17.5vw, 260px)",
                        backgroundImage:
                            "linear-gradient(to bottom, rgba(96,165,250,0.65) 0%, rgba(59,130,246,0.25) 45%, rgba(7,11,20,0) 100%)",
                        WebkitBackgroundClip: "text",
                        backgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        color: "transparent",
                        paddingBottom: "0.12em",
                    }}
                >
                    COINPULSE
                </div>
            </footer>

        </div>
    );
}
