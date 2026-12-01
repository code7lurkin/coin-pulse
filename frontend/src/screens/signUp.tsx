
import { useState, type SubmitEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router";
import { apiFetcher } from "@/api";
import {
    Activity,
    ArrowRight,
    Eye,
    EyeOff,
    ShieldCheck,
    TrendingUp,
    Mail,
    CheckCircle2,
} from "lucide-react";

export function SignUp() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [validationError, setValidationError] = useState("");
    const [emailSent, setEmailSent] = useState(false);
    const [resendMessage, setResendMessage] = useState("");

    const signUpMutation = useMutation({
        mutationFn: async () => {
            const response = await apiFetcher("/api/v1/auth/sign-up", {
                method: "POST",
                body: JSON.stringify({
                    email: email.trim(),
                    password,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || result.error || "Sign up failed"
                );
            }

            return result;
        },

        onSuccess: () => {
            setEmailSent(true);
        },
    });

    const resendMutation = useMutation({
        mutationFn: async () => {
            const response = await apiFetcher(
                "/api/v1/auth/resend-verification",
                {
                    method: "POST",
                    body: JSON.stringify({
                        email: email.trim(),
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Failed to resend verification email"
                );
            }

            return result;
        },

        onSuccess: (result) => {
            setResendMessage(result.message);
        },
    });

    const handleSignUp = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!email.trim() || !password.trim()) {
            setValidationError("Please fill in all fields.");
            return;
        }

        if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
            setValidationError("Please enter a valid email address.");
            return;
        }

        if (password.length < 8) {
            setValidationError("Password must be at least 8 characters.");
            return;
        }

        setValidationError("");
        signUpMutation.mutate();
    };

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070b14] px-4 py-10 text-white">
            <div className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-600/10 blur-[120px]" />
            <div className="pointer-events-none absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-[120px]" />

            <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0b1220]/90 shadow-2xl shadow-black/40 backdrop-blur-xl lg:grid-cols-2">

                {/* Left branding panel */}
                <section className="relative hidden flex-col justify-between overflow-hidden border-r border-white/[0.06] bg-gradient-to-br from-blue-950/50 via-[#0b1425] to-[#10132a] p-12 lg:flex">
                    <div className="pointer-events-none absolute -right-24 top-20 h-72 w-72 rounded-full border border-blue-400/10" />
                    <div className="pointer-events-none absolute -right-12 top-32 h-48 w-48 rounded-full border border-blue-400/10" />
                    <div className="pointer-events-none absolute bottom-20 left-10 h-56 w-56 rounded-full bg-blue-500/10 blur-[80px]" />

                    <div className="relative flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400 ring-1 ring-blue-400/20">
                            <Activity size={23} />
                        </div>
                        <span className="text-xl font-bold tracking-tight">
                            Coin<span className="text-blue-400">Pulse</span>
                        </span>
                    </div>

                    <div className="relative my-16">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/[0.07] px-3 py-1.5 text-xs font-medium text-blue-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                            Your crypto journey starts here
                        </div>

                        <h2 className="max-w-md text-4xl font-bold leading-tight tracking-tight">
                            Stay ahead of the
                            <span className="text-blue-400"> market.</span>
                        </h2>

                        <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
                            Track cryptocurrency prices, follow your favourite
                            coins, and keep an eye on the market — all in one place.
                        </p>

                        <div className="mt-10 space-y-4">
                            <div className="flex items-center gap-3 text-sm text-slate-300">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-400">
                                    <TrendingUp size={18} />
                                </div>
                                Real-time market tracking
                            </div>

                            <div className="flex items-center gap-3 text-sm text-slate-300">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-400/10 text-blue-400">
                                    <ShieldCheck size={18} />
                                </div>
                                Personal watchlists and price alerts
                            </div>
                        </div>
                    </div>

                    <p className="relative text-xs text-slate-600">
                        © {new Date().getFullYear()} CoinPulse. All rights reserved.
                    </p>
                </section>

                {/* Right panel */}
                <section className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">

                    <div className="mb-9 lg:hidden">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                                <Activity size={22} />
                            </div>
                            <span className="text-xl font-bold">
                                Coin<span className="text-blue-400">Pulse</span>
                            </span>
                        </div>
                    </div>

                    {emailSent ? (
                        /* Email verification confirmation */
                        <div className="text-center">
                            <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-400">
                                <Mail size={36} />
                            </div>

                            <p className="mb-3 text-sm font-semibold tracking-wider text-blue-400">
                                ONE MORE STEP
                            </p>

                            <h1 className="text-3xl font-bold tracking-tight">
                                Check your email
                            </h1>

                            <p className="mt-4 text-sm leading-7 text-slate-400">
                                We've sent a verification link to
                            </p>

                            <p className="mt-2 break-all font-semibold text-white">
                                {email.trim()}
                            </p>

                            <div className="mt-8 rounded-xl border border-white/[0.08] bg-white/[0.03] p-5 text-left">
                                <div className="flex items-start gap-3">
                                    <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-400" />
                                    <div>
                                        <p className="text-sm font-medium text-white">
                                            Verify your email address
                                        </p>
                                        <p className="mt-1 text-xs leading-6 text-slate-400">
                                            Open the email from CoinPulse and click
                                            the verification button. The link expires
                                            in 15 minutes.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <p className="mt-7 text-sm text-slate-400">
                                Already verified your email?
                            </p>

                            <Link
                                to="/sign-in"
                                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500"
                            >
                                Continue to sign in
                                <ArrowRight size={17} />
                            </Link>

                            <div className="mt-7">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setResendMessage("");
                                        resendMutation.mutate();
                                    }}
                                    disabled={resendMutation.isPending}
                                    className="text-sm font-semibold text-blue-400 transition hover:text-blue-300 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {resendMutation.isPending
                                        ? "Sending email..."
                                        : "Didn't receive the email? Resend"}
                                </button>

                                {resendMessage && (
                                    <p className="mt-3 text-xs leading-5 text-emerald-400">
                                        {resendMessage}
                                    </p>
                                )}

                                {resendMutation.isError && (
                                    <p className="mt-3 text-xs leading-5 text-rose-400">
                                        {resendMutation.error.message}
                                    </p>
                                )}
                            </div>

                            <button
                                onClick={() => {
                                    setEmailSent(false);
                                    setPassword("");
                                }}
                                className="mt-5 text-xs text-slate-500 transition hover:text-slate-300"
                            >
                                Back to signup
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="mb-8">
                                <p className="mb-3 text-sm font-medium text-blue-400">
                                    GET STARTED
                                </p>
                                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                                    Create your account
                                </h1>
                                <p className="mt-3 text-sm leading-6 text-slate-400">
                                    Join CoinPulse and make tracking the crypto market easier.
                                </p>
                            </div>

                            <form
                                onSubmit={handleSignUp}
                                noValidate
                                autoComplete="off"
                                className="space-y-5"
                            >
                                <div className="space-y-2">
                                    <label htmlFor="signup-email" className="text-sm font-medium text-slate-300">
                                        Email address
                                    </label>
                                    <input
                                        id="signup-email"
                                        type="email"
                                        autoComplete="off"
                                        name="signup-email"
                                        placeholder="you@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full rounded-xl border border-white/10 bg-[#080e19] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="signup-password" className="text-sm font-medium text-slate-300">
                                        Password
                                    </label>

                                    <div className="relative">
                                        <input
                                            id="signup-password"
                                            type={showPassword ? "text" : "password"}
                                            autoComplete="new-password"
                                            name="signup-password"
                                            placeholder="Create a password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full rounded-xl border border-white/10 bg-[#080e19] px-4 py-3.5 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-slate-300"
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>

                                    <p className="text-xs text-slate-500">
                                        Use at least 8 characters.
                                    </p>
                                </div>

                                {validationError && (
                                    <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.07] px-4 py-3 text-sm text-rose-400">
                                        {validationError}
                                    </div>
                                )}

                                {signUpMutation.isError && (
                                    <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.07] px-4 py-3 text-sm text-rose-400">
                                        {signUpMutation.error.message}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={signUpMutation.isPending}
                                    className="group mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 hover:shadow-blue-500/30 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {signUpMutation.isPending ? (
                                        "Creating account..."
                                    ) : (
                                        <>
                                            Create account
                                            <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                                        </>
                                    )}
                                </button>
                            </form>

                            <div className="my-7 flex items-center gap-4">
                                <div className="h-px flex-1 bg-white/[0.08]" />
                                <span className="text-xs text-slate-600">ALREADY A MEMBER?</span>
                                <div className="h-px flex-1 bg-white/[0.08]" />
                            </div>

                            <p className="text-center text-sm text-slate-400">
                                Already have an account?{" "}
                                <Link
                                    to="/sign-in"
                                    className="font-semibold text-blue-400 transition hover:text-blue-300"
                                >
                                    Sign in
                                </Link>
                            </p>
                        </>
                    )}
                </section>
            </div>
        </main>
    );
}
