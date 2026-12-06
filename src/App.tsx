import { Logo, Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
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

export default function App() {
  return (
    <div className="min-h-screen bg-[#07061a]">
      <Navbar />
      <main>
        <Hero />
        <Logos />
        <Features />
        <Showcase />
        <HowItWorks />
        <Pricing />
        <Stories />
        <FAQ />
        <CTA />
      </main>
      <Footer logo={<Logo />} />
    </div>
  );
}
