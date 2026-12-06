import { useEffect, useState } from "react";
import { LayoutGrid, LogOut, Menu, Sparkles, X } from "lucide-react";
import { cn } from "@/utils/cn";
import { useAuth } from "@/context/AuthContext";
import { GoogleGIcon } from "@/components/GoogleLoginModal";

const landingLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how" },
  { label: "Pricing", href: "#pricing" },
  { label: "Stories", href: "#stories" },
  { label: "FAQ", href: "#faq" },
];

export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <a
      href="#top"
      onClick={(e) => {
        if (onClick) {
          e.preventDefault();
          onClick();
        }
      }}
      className="flex shrink-0 items-center gap-2 whitespace-nowrap text-xl font-extrabold tracking-tight text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-lg"
    >
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-violet-600 to-blue-500 shadow-lg shadow-violet-600/40">
        <Sparkles size={17} aria-hidden="true" />
      </span>
      Nexora
    </a>
  );
}

interface NavbarProps {
  activeView: "landing" | "features";
  onNavigate: (view: "landing" | "features") => void;
  onOpenLogin: () => void;
}

export function Navbar({ activeView, onNavigate, onOpenLogin }: NavbarProps) {
  const { user, profile, signOutUser } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const displayName = profile?.displayName || user?.displayName || "Founder";
  const firstName = displayName.trim().split(/\s+/)[0] || "Founder";
  const photoURL = profile?.photoURL || user?.photoURL || "";

  const handleAnchorClick = (href: string) => {
    setOpen(false);
    if (activeView !== "landing") {
      onNavigate("landing");
      window.setTimeout(() => {
        const el = document.querySelector(href);
        el?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all",
        scrolled || open || activeView === "features"
          ? "border-b border-white/10 bg-[#07061a]/90 backdrop-blur-xl"
          : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-5 sm:px-8">
        <Logo
          onClick={() => {
            onNavigate("landing");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {user && (
            <button
              type="button"
              onClick={() => onNavigate("features")}
              className={cn(
                "inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-md px-1 py-0.5",
                activeView === "features" ? "text-white underline decoration-violet-400 underline-offset-8" : "text-violet-300 hover:text-white"
              )}
            >
              <LayoutGrid size={15} aria-hidden="true" />
              Features Hub
            </button>
          )}
          {landingLinks.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => handleAnchorClick(l.href)}
              className="whitespace-nowrap text-sm font-medium text-slate-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-md px-1 py-0.5"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 md:flex">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate("features")}
                className="flex min-h-[40px] items-center gap-2.5 whitespace-nowrap rounded-xl border border-white/12 bg-white/5 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                {photoURL && !avatarFailed ? (
                  <img
                    src={photoURL}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="grid h-6 w-6 place-items-center rounded-full bg-violet-600 text-xs font-bold text-white"
                  >
                    {firstName[0]?.toUpperCase() || "F"}
                  </span>
                )}
                <span className="max-w-[120px] truncate">{firstName}</span>
              </button>
              <button
                type="button"
                onClick={() => void signOutUser()}
                aria-label="Sign out"
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <LogOut size={15} aria-hidden="true" />
                Sign out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onOpenLogin}
                className="min-h-[40px] whitespace-nowrap rounded-lg px-3.5 text-sm font-medium text-slate-200 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-md transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07061a]"
              >
                <GoogleGIcon className="h-4 w-4 shrink-0" />
                Sign in with Google
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 md:hidden"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-[#07061a] px-5 pb-6 pt-3 md:hidden">
          {user && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onNavigate("features");
              }}
              className="flex w-full items-center gap-2 py-3 text-left text-base font-semibold text-violet-300"
            >
              <LayoutGrid size={17} aria-hidden="true" />
              Welcome to Features Hub
            </button>
          )}
          {landingLinks.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => handleAnchorClick(l.href)}
              className="block py-3 text-base font-medium text-slate-200"
            >
              {l.label}
            </a>
          ))}
          <div className="mt-4 space-y-2.5 border-t border-white/10 pt-4">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  void signOutUser();
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-2.5 text-sm font-semibold text-slate-200"
              >
                <LogOut size={16} aria-hidden="true" />
                Sign out ({firstName})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenLogin();
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-xl bg-white py-2.5 text-sm font-semibold text-slate-900"
              >
                <GoogleGIcon className="h-4 w-4 shrink-0" />
                Continue with Google
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

