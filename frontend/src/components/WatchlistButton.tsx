import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark } from "lucide-react";
import { apiFetcher } from "@/api";

type WatchlistResponse = {
    success: boolean;
    watchlist: { id: string; coin_id: string }[];
};

type Props = {
    coinId: string;
    variant?: "icon" | "button";
};

export function WatchlistButton({ coinId, variant = "icon" }: Props) {
    const queryClient = useQueryClient();
    const [message, setMessage] = useState("");

    const authenticated = Boolean(localStorage.getItem("token"));

    const { data } = useQuery<WatchlistResponse>({
        queryKey: ["watchlist"],
        queryFn: async () => {
            const response = await apiFetcher("/watchlist/coins");

            if (!response.ok) throw new Error("Failed to load watchlist");

            return response.json();
        },
        enabled: authenticated,
        staleTime: 30_000,
    });

    const isSaved = data?.watchlist?.some(
        (item) => item.coin_id === coinId
    ) ?? false;

    const mutation = useMutation({
        mutationFn: async () => {
            const response = isSaved
                ? await apiFetcher(`/watchlist/${encodeURIComponent(coinId)}`, {
                    method: "DELETE",
                })
                : await apiFetcher("/watchlist/", {
                    method: "POST",
                    body: JSON.stringify({ coin_id: coinId }),
                });

            if (!response.ok) {
                const result = await response.json().catch(() => null);
                throw new Error(result?.message || "Failed to update watchlist");
            }
        },
        onSuccess: () => {
            setMessage("");
            queryClient.invalidateQueries({ queryKey: ["watchlist"] });
        },
        onError: (error) => {
            setMessage(error instanceof Error ? error.message : "Something went wrong");
        },
    });

    const handleClick = () => {
        if (!authenticated) {
            setMessage("Sign in to save coins to your watchlist.");
            return;
        }

        setMessage("");
        mutation.mutate();
    };

    return (
        <div className="relative">
            <button
                type="button"
                onClick={handleClick}
                disabled={mutation.isPending}
                title={isSaved ? "Remove from watchlist" : "Add to watchlist"}
                aria-label={isSaved ? "Remove from watchlist" : "Add to watchlist"}
                className={
                    variant === "icon"
                        ? `rounded-lg p-2 transition disabled:opacity-50 ${
                            isSaved
                                ? "text-blue-400 hover:bg-blue-500/10"
                                : "text-slate-500 hover:bg-white/[0.06] hover:text-blue-400"
                        }`
                        : `inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition disabled:opacity-50 ${
                            isSaved
                                ? "border-blue-500/30 bg-blue-500/10 text-blue-300 hover:bg-blue-500/15"
                                : "border-white/10 bg-white/[0.04] text-slate-200 hover:border-blue-500/30 hover:bg-blue-500/10"
                        }`
                }
            >
                <Bookmark
                    size={variant === "icon" ? 18 : 16}
                    fill={isSaved ? "currentColor" : "none"}
                />
                {variant === "button" && (
                    isSaved ? "In watchlist" : "Add to watchlist"
                )}
            </button>

            {message && (
                <p className="absolute right-0 top-full z-20 mt-2 w-56 rounded-lg border border-white/10 bg-[#111827] p-2 text-xs text-slate-300 shadow-xl">
                    {message}
                </p>
            )}
        </div>
    );
}