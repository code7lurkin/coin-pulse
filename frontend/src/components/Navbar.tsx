import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
    UserRound,
    ChevronDown,
    Bell,
    Star,
    LogOut,
    Menu,
    X,
    LayoutDashboard,
} from "lucide-react";
import { useAuth } from "../authContext/authContext";

export default function Navbar() {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();

    const [isScrolled, setIsScrolled] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const profileRef = useRef<HTMLDivElement>(null);

    // Scroll detection
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };

        handleScroll();

        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Close menus when clicking outside or pressing Escape
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                profileRef.current &&
                !profileRef.current.contains(event.target as Node)
            ) {
                setIsProfileOpen(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsProfileOpen(false);
                setIsMobileOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    const closeMobileMenu = () => setIsMobileOpen(false);

    const handleLogout = () => {
        logout();
        setIsProfileOpen(false);
        setIsMobileOpen(false);
        navigate("/sign-in", { replace: true });
    };

    const navLinks = [
        { label: "Markets", href: "/coins", icon: LayoutDashboard },
        { label: "Watchlist", href: "/watchlist", icon: Star },
    ];

    return (
        <>
            {/* Keeps page content from jumping underneath the navbar */}
            <header className="relative z-50 h-[100px] w-full">
                {/* Navbar */}
                <nav
                    className={`fixed left-0 right-0 mx-auto flex w-[80%] max-w-6xl items-center justify-between
                    transition-[top,background-color,border-color,box-shadow,backdrop-filter,padding,border-radius]
                    duration-300 ease-out max-md:w-[92%]
                    ${
                        isScrolled
                            ? "top-2 rounded-2xl border border-white/[0.09] bg-[#0b1120]/75 px-4 py-2.5 shadow-[0_8px_35px_rgba(0,0,0,0.25)] backdrop-blur-2xl md:px-5"
                            : "top-4 rounded-xl border border-transparent bg-transparent px-0 py-3.5 md:py-4"
                    }`}
            >
                {/* Logo */}
                <Link
                    to="/"
                    onClick={closeMobileMenu}
                    className="flex shrink-0 items-center gap-2.5"
                >
                    <span
                        className={`grid place-items-center rounded-lg bg-blue-600 text-white transition-all duration-300 ${
                            isScrolled ? "h-8 w-8" : "h-9 w-9"
                        }`}
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-[18px] w-[18px]"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M4 16.5L9 11.5L12.5 15L20 7.5"
                                stroke="white"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M14.5 7.5H20V13"
                                stroke="white"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </span>

                    <span
                        className={`font-semibold tracking-tight text-white transition-all duration-300 ${
                            isScrolled ? "text-sm" : "text-[15px]"
                        }`}
                    >
                        CoinPulse
                    </span>
                </Link>

                {/* Desktop navigation */}
                <div className="absolute left-1/2 hidden -translate-x-1/2 md:block">
                    <div className="flex items-center gap-8">
                        {navLinks.map(({ label, href }) => (
                            <Link
                                key={label}
                                to={href}
                                className="group relative py-2 text-[13px] font-medium text-slate-400 transition-colors duration-200 hover:text-white"
                            >
                                {label}

                                <span className="absolute bottom-0 left-0 h-[2px] w-0 rounded-full bg-blue-400 transition-all duration-300 group-hover:w-full" />
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Desktop actions */}
                <div className="hidden items-center gap-3 md:flex">
                    {isAuthenticated ? (
                        <div className="relative" ref={profileRef}>
                            {/* Profile button */}
                            <button
                                type="button"
                                onClick={() =>
                                    setIsProfileOpen((prev) => !prev)
                                }
                                aria-expanded={isProfileOpen}
                                aria-label="Open account menu"
                                className={`flex items-center gap-2 rounded-xl border px-2 py-1.5 transition-all duration-200 ${
                                    isProfileOpen
                                        ? "border-blue-400/30 bg-blue-500/10 text-white"
                                        : "border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-blue-400/30 hover:bg-blue-500/[0.08] hover:text-white"
                                }`}
                            >
                                <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-blue-500/20 to-violet-500/20 text-blue-300">
                                    <UserRound size={15} />
                                </span>

                                <ChevronDown
                                    size={14}
                                    className={`text-slate-400 transition-transform duration-200 ${
                                        isProfileOpen ? "rotate-180" : ""
                                    }`}
                                />
                            </button>

                            {/* Profile dropdown */}
                            <div
                                className={`absolute right-0 top-[calc(100%+12px)] z-[100] w-[270px] origin-top-right rounded-2xl border border-white/[0.08] bg-[#0c1220]/95 p-2 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-2xl transition-all duration-200 ${
                                    isProfileOpen
                                        ? "visible translate-y-0 scale-100 opacity-100"
                                        : "invisible -translate-y-2 scale-[0.98] opacity-0"
                                }`}
                            >
                                {/* User info */}
                                <div className="flex items-center gap-3 rounded-xl bg-white/[0.035] p-3">
                                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-blue-500/20 to-violet-500/20 text-blue-300">
                                        <UserRound size={17} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
                                            Signed in as
                                        </p>

                                        <p className="mt-1 truncate text-xs font-medium text-slate-200">
                                            {user?.email}
                                        </p>
                                    </div>
                                </div>

                                {/* Account links */}
                                <div className="mt-1.5 space-y-1">
                                    <Link
                                        to="/watchlist"
                                        onClick={() => setIsProfileOpen(false)}
                                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-white"
                                    >
                                        <Star size={15} className="text-slate-400" />
                                        My Watchlist
                                    </Link>

                                    <Link
                                        to="/price-alerts"
                                        onClick={() => setIsProfileOpen(false)}
                                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-white"
                                    >
                                        <Bell size={15} className="text-slate-400" />
                                        Price Alerts
                                    </Link>
                                </div>

                                {/* Logout */}
                                <div className="mt-1.5 border-t border-white/[0.07] pt-1.5">
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-red-400 transition-colors hover:bg-red-500/[0.08] hover:text-red-300"
                                    >
                                        <LogOut size={15} />
                                        Log out
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <>
                            <Link
                                to="/sign-in"
                                className="text-[13px] font-medium text-slate-400 transition-colors hover:text-white"
                            >
                                Sign in
                            </Link>

                            <Link
                                to="/sign-up"
                                className="rounded-lg bg-blue-600 px-4 py-2 text-[12px] font-semibold text-white shadow-lg shadow-blue-600/15 transition-all duration-200 hover:bg-blue-500 hover:shadow-blue-500/20"
                            >
                                Get started
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile menu button */}
                <button
                    type="button"
                    onClick={() => setIsMobileOpen((prev) => !prev)}
                    aria-label={isMobileOpen ? "Close menu" : "Open menu"}
                    aria-expanded={isMobileOpen}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-slate-200 transition-colors hover:bg-white/[0.08] md:hidden"
                >
                    {isMobileOpen ? <X size={18} /> : <Menu size={18} />}
                </button>

                {/* Mobile dropdown */}
                <div
                    className={`absolute left-0 right-0 top-[calc(100%+8px)] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c1220]/95 shadow-[0_20px_60px_rgba(0,0,0,0.4)] backdrop-blur-2xl transition-all duration-300 md:hidden ${
                        isMobileOpen
                            ? "visible translate-y-0 opacity-100"
                            : "invisible -translate-y-2 opacity-0"
                    }`}
                >
                    <div className="space-y-1 p-2">
                        {navLinks.map(({ label, href, icon: Icon }) => (
                            <Link
                                key={label}
                                to={href}
                                onClick={closeMobileMenu}
                                className="flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-white"
                            >
                                <Icon size={16} className="text-slate-400" />
                                {label}
                            </Link>
                        ))}

                        {isAuthenticated ? (
                            <>
                                <Link
                                    to="/price-alerts"
                                    onClick={closeMobileMenu}
                                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-white"
                                >
                                    <Bell size={16} className="text-slate-400" />
                                    Price Alerts
                                </Link>

                                <div className="my-2 border-t border-white/[0.07]" />

                                {/* Mobile user info */}
                                <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
                                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-500/10 text-blue-300">
                                        <UserRound size={16} />
                                    </span>

                                    <div className="min-w-0">
                                        <p className="text-[10px] uppercase tracking-[0.12em] text-slate-500">
                                            Signed in as
                                        </p>

                                        <p className="mt-1 truncate text-xs text-slate-200">
                                            {user?.email}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium text-red-400 transition-colors hover:bg-red-500/[0.08]"
                                >
                                    <LogOut size={16} />
                                    Log out
                                </button>
                            </>
                        ) : (
                            <div className="grid grid-cols-2 gap-2 pt-2">
                                <Link
                                    to="/sign-in"
                                    onClick={closeMobileMenu}
                                    className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-center text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.06]"
                                >
                                    Sign in
                                </Link>

                                <Link
                                    to="/sign-up"
                                    className="group relative isolate flex items-center justify-center overflow-hidden rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.25)] transition hover:bg-blue-500"
                                >
                                    <span className="absolute inset-0 -z-10 bg-[linear-gradient(110deg,#2563eb,#7c3aed,#06b6d4,#2563eb)] bg-[length:300%_100%] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                                    Get started free →
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </nav>
        </header>
        </>
    );
}