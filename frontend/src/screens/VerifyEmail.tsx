
import { useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";
import { apiFetcher } from "@/api";
import {
    Activity,
    CheckCircle2,
    XCircle,
    LoaderCircle,
    ArrowRight,
    Mail,
} from "lucide-react";

export function VerifyEmail() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");
    const hasStarted = useRef(false);

    const verifyMutation = useMutation({
        mutationFn: async (verificationToken: string) => {
            const response = await apiFetcher("/api/v1/auth/verify-email", {
                method: "POST",
                body: JSON.stringify({
                    token: verificationToken,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Email verification failed"
                );
            }

            return result;
        },
    });

    useEffect(() => {
        if (hasStarted.current) return;

        hasStarted.current = true;

        if (token) {
            verifyMutation.mutate(token);
        }
    }, [token]);

    const isLoading = verifyMutation.isPending;
    const isSuccess = verifyMutation.isSuccess;
    const isError = !token || verifyMutation.isError;

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070b14] px-4 py-10 text-white">

            {/* Background effects */}
            <div className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-600/10 blur-[120px]" />
            <div className="pointer-events-none absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-[120px]" />

            <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/[0.08] bg-[#0b1220]/90 p-8 text-center shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-12">

                {/* Branding */}
                <div className="mb-10 flex items-center justify-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400 ring-1 ring-blue-400/20">
                        <Activity size={23} />
                    </div>

                    <span className="text-xl font-bold tracking-tight">
                        Coin<span className="text-blue-400">Pulse</span>
                    </span>
                </div>

                {/* Loading */}
                {isLoading && (
                    <>
                        <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-400">
                            <LoaderCircle size={38} className="animate-spin" />
                        </div>

                        <h1 className="text-2xl font-bold">
                            Verifying your email
                        </h1>

                        <p className="mt-3 text-sm leading-6 text-slate-400">
                            Please wait while we verify your email address.
                        </p>
                    </>
                )}

                {/* Success */}
                {isSuccess && (
                    <>
                        <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-500/10 text-emerald-400">
                            <CheckCircle2 size={38} />
                        </div>

                        <p className="mb-3 text-sm font-semibold tracking-wider text-emerald-400">
                            EMAIL VERIFIED
                        </p>

                        <h1 className="text-3xl font-bold">
                            You're all set!
                        </h1>

                        <p className="mt-4 text-sm leading-7 text-slate-400">
                            Your email has been successfully verified.
                            You can now sign in to your CoinPulse account.
                        </p>

                        <Link
                            to="/sign-in"
                            className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500"
                        >
                            Continue to sign in
                            <ArrowRight size={17} />
                        </Link>
                    </>
                )}

                {/* Error */}
                {isError && (
                    <>
                        <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-500/10 text-rose-400">
                            {token ? (
                                <XCircle size={38} />
                            ) : (
                                <Mail size={38} />
                            )}
                        </div>

                        <p className="mb-3 text-sm font-semibold tracking-wider text-rose-400">
                            VERIFICATION FAILED
                        </p>

                        <h1 className="text-2xl font-bold">
                            Unable to verify email
                        </h1>

                        <p className="mt-4 text-sm leading-7 text-slate-400">
                            {!token
                                ? "The verification link is missing its token."
                                : verifyMutation.error?.message ||
                                  "Your verification link is invalid or has expired."}
                        </p>

                        <Link
                            to="/sign-in"
                            className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] py-3.5 text-sm font-semibold text-white transition hover:bg-white/[0.08]"
                        >
                            Go to sign in
                            <ArrowRight size={17} />
                        </Link>
                    </>
                )}
            </div>
        </main>
    );
}
