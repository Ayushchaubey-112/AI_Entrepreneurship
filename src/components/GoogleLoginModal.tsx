import { useEffect, useRef } from "react";
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function GoogleGIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

interface GoogleLoginModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function GoogleLoginModal({ open, onClose, onSuccess }: GoogleLoginModalProps) {
  const { signInWithGoogle, signingIn, authError, clearAuthError } = useAuth();
  const googleBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => {
      googleBtnRef.current?.focus();
    }, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !signingIn) {
        e.preventDefault();
        clearAuthError();
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      previousFocusRef.current?.focus();
    };
  }, [open, signingIn, onClose, clearAuthError]);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    const ok = await signInWithGoogle();
    if (ok) {
      onClose();
      onSuccess();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#04030f]/80 px-4 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget && !signingIn) {
          clearAuthError();
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="google-login-title"
        aria-describedby="google-login-desc"
        className="relative w-full max-w-md rounded-2xl border border-white/12 bg-[#0e0c26] p-7 shadow-2xl shadow-black/60 sm:p-8"
      >
        <button
          type="button"
          onClick={() => {
            clearAuthError();
            onClose();
          }}
          disabled={signingIn}
          aria-label="Close sign in dialog"
          className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:opacity-50"
        >
          <X size={20} aria-hidden="true" />
        </button>

        <div className="pr-8">
          <p className="text-xs font-semibold tracking-wide text-violet-300">Nexora Account</p>
          <h2 id="google-login-title" className="mt-2 text-2xl font-bold tracking-tight text-white">
            Sign in to Nexora
          </h2>
          <p id="google-login-desc" className="mt-2 text-sm leading-relaxed text-slate-300">
            Continue with your Google account to unlock the interactive Nexora Features workspace and save your startup
            workflows.
          </p>
        </div>

        {authError && (
          <div
            role="alert"
            aria-live="assertive"
            className="mt-5 flex items-start gap-3 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-sm text-rose-200"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-rose-400" aria-hidden="true" />
            <span>{authError}</span>
          </div>
        )}

        <div className="mt-6">
          <button
            ref={googleBtnRef}
            type="button"
            onClick={() => void handleGoogleSignIn()}
            disabled={signingIn}
            aria-busy={signingIn}
            className="flex min-h-[48px] w-full items-center justify-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-lg transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e0c26] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {signingIn ? (
              <>
                <Loader2 size={18} className="animate-spin text-slate-700" aria-hidden="true" />
                <span>Signing in with Google…</span>
              </>
            ) : (
              <>
                <GoogleGIcon className="h-5 w-5 shrink-0" />
                <span>Continue with Google</span>
              </>
            )}
          </button>
        </div>

        <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-xs text-slate-300">
          <li className="flex items-center gap-2.5">
            <CheckCircle2 size={15} className="shrink-0 text-emerald-400" aria-hidden="true" />
            <span>Instant access to all 6 AI founder features after login</span>
          </li>
          <li className="flex items-center gap-2.5">
            <ShieldCheck size={15} className="shrink-0 text-violet-400" aria-hidden="true" />
            <span>Protected by verified Google identity and private workspace rules</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
