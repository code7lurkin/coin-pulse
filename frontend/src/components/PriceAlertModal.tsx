import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, X, TrendingUp, TrendingDown } from "lucide-react";
import { apiFetcher } from "@/api";

type Props = {
    coinId: string;
    coinName: string;
    currentPrice: number;
    onClose: () => void;
};

export function PriceAlertModal({
    coinId,
    coinName,
    currentPrice,
    onClose,
}: Props) {
    const queryClient = useQueryClient();
    const [targetPrice, setTargetPrice] = useState("");
    const [condition, setCondition] = useState<"above" | "below">("above");
    const [error, setError] = useState("");

    const mutation = useMutation({
        mutationFn: async () => {
            const response = await apiFetcher("/api/v1/price-alerts", {
                method: "POST",
                body: JSON.stringify({
                    coin_id: coinId,
                    target_price: Number(targetPrice),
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
            onClose();
        },
        onError: (err) => {
            setError(err instanceof Error ? err.message : "Something went wrong");
        },
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        const price = Number(targetPrice);

        if (!Number.isFinite(price) || price <= 0) {
            setError("Enter a valid target price.");
            return;
        }

        if (condition === "above" && price <= currentPrice) {
            setError("For an above alert, choose a price higher than the current price.");
            return;
        }

        if (condition === "below" && price >= currentPrice) {
            setError("For a below alert, choose a price lower than the current price.");
            return;
        }

        mutation.mutate();
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-sm"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#101827] p-6 shadow-2xl shadow-black/40">
                <div className="mb-6 flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-3 text-blue-400">
                            <Bell size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-white">
                                Create price alert
                            </h2>
                            <p className="mt-0.5 text-sm text-slate-400">
                                {coinName}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-white/[0.06] hover:text-white"
                        aria-label="Close"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="mb-5 rounded-xl border border-white/[0.06] bg-white/[0.025] p-4">
                    <p className="text-xs text-slate-500">Current price</p>
                    <p className="mt-1 text-xl font-semibold text-white">
                        {new Intl.NumberFormat("en-US", {
                            style: "currency",
                            currency: "USD",
                            maximumFractionDigits: currentPrice < 1 ? 6 : 2,
                        }).format(currentPrice)}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label
                            htmlFor="target-price"
                            className="mb-2 block text-sm font-medium text-slate-300"
                        >
                            Target price (USD)
                        </label>

                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                                $
                            </span>
                            <input
                                id="target-price"
                                type="number"
                                min="0"
                                step="any"
                                required
                                value={targetPrice}
                                onChange={(e) => setTargetPrice(e.target.value)}
                                placeholder="Enter target price"
                                className="w-full rounded-xl border border-white/10 bg-[#080e19] py-3 pl-8 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500/50"
                            />
                        </div>
                    </div>

                    <div>
                        <p className="mb-2 text-sm font-medium text-slate-300">
                            Notify me when price goes
                        </p>

                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setCondition("above")}
                                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm transition ${
                                    condition === "above"
                                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                                        : "border-white/10 bg-white/[0.02] text-slate-400 hover:bg-white/[0.05]"
                                }`}
                            >
                                <TrendingUp size={16} />
                                Above
                            </button>

                            <button
                                type="button"
                                onClick={() => setCondition("below")}
                                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm transition ${
                                    condition === "below"
                                        ? "border-rose-500/40 bg-rose-500/10 text-rose-400"
                                        : "border-white/10 bg-white/[0.02] text-slate-400 hover:bg-white/[0.05]"
                                }`}
                            >
                                <TrendingDown size={16} />
                                Below
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p className="rounded-lg border border-red-500/20 bg-red-500/[0.06] px-3 py-2 text-xs text-red-400">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={mutation.isPending || !targetPrice}
                        className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {mutation.isPending ? "Creating alert..." : "Create price alert"}
                    </button>
                </form>
            </div>
        </div>
    );
}