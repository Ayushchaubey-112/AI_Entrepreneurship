import { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Logo, Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { GoogleLoginModal } from "@/components/GoogleLoginModal";
import { FeaturesWelcomePage } from "@/components/FeaturesWelcomePage";
import {
  CTA,
  FAQ,
  Features,
  Footer,
  HowItWorks,
  Logos,
  Pricing,
  Showcase,
  Stories,
} from "@/components/Sections";

function AppShell() {
  const { user, authReady, justSignedIn } = useAuth();
  const [activeView, setActiveView] = useState<"landing" | "features">("landing");
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  // Immediately welcome user to the Features page upon successful login or active returning session
  useEffect(() => {
    if (!authReady) return;
    if (user && justSignedIn) {
      setActiveView("features");
      setLoginModalOpen(false);
    } else if (!user) {
      setActiveView("landing");
    }
  }, [authReady, user, justSignedIn]);

  // If a returning user already has a valid Google session on initial load, welcome them to the Features page
  const [initialRedirectDone, setInitialRedirectDone] = useState(false);
  useEffect(() => {
    if (!authReady || initialRedirectDone) return;
    setInitialRedirectDone(true);
    if (user) {
      setActiveView("features");
    }
  }, [authReady, initialRedirectDone, user]);

  const handlePrimaryAuthAction = () => {
    if (user) {
      setActiveView("features");
    } else {
      setLoginModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#07061a]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-900 focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Navbar
        activeView={activeView}
        onNavigate={(view) => setActiveView(view)}
        onOpenLogin={() => setLoginModalOpen(true)}
      />

      <main id="main-content">
        {user && activeView === "features" ? (
          <FeaturesWelcomePage onGoHome={() => setActiveView("landing")} />
        ) : (
          <>
            <Hero isAuthenticated={Boolean(user)} onPrimaryAction={handlePrimaryAuthAction} />
            <Logos />
            <Features />
            <Showcase onAuthAction={handlePrimaryAuthAction} />
            <HowItWorks />
            <Pricing onAuthAction={handlePrimaryAuthAction} />
            <Stories />
            <FAQ />
            <CTA isAuthenticated={Boolean(user)} onAuthAction={handlePrimaryAuthAction} />
          </>
        )}
      </main>

      <Footer
        logo={
          <Logo
            onClick={() => {
              setActiveView("landing");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        }
      />

      <GoogleLoginModal
        open={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onSuccess={() => setActiveView("features")}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
