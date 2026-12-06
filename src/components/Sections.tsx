import { useState } from "react";
import {
  BarChart3,
  Bot,
  Check,
  ChevronDown,
  FileText,
  Lightbulb,
  Link2,
  Lock,
  Plug,
  Rocket,
  Sparkles,
  Star,
  TrendingUp,
  UserPlus,
  Workflow,
  Zap,
} from "lucide-react";
import { Reveal, SectionHead } from "./Reveal";
import { cn } from "@/utils/cn";
import aiHead from "@/assets/ai-head.jpg";
import { GoogleGIcon } from "@/components/GoogleLoginModal";

/* ---------------- Trusted by ---------------- */
const brands = ["Lumenly", "Quantix", "Vertexa", "Stacklo", "Orbitly", "Helixon", "Pulsar", "Novabase"];

export function Logos() {
  const row = [...brands, ...brands];
  return (
    <section className="border-y border-white/5 bg-white/[0.015] py-10">
      <p className="text-center text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
        Trusted by innovative founders & companies
      </p>
      <div className="relative mt-8 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)]">
        <div className="animate-marquee flex w-max gap-16 pr-16">
          {row.map((b, i) => (
            <span key={i} className="flex items-center gap-2 text-2xl font-bold text-slate-500">
              <Sparkles size={18} className="text-slate-600" /> {b}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Features ---------------- */
const features = [
  { icon: Workflow, title: "Smart Automation", text: "Automate repetitive tasks across sales, support and ops. Save 100+ hours every month." },
  { icon: BarChart3, title: "AI Analytics", text: "Get deep, real-time insights on customers and revenue with advanced AI-powered dashboards." },
  { icon: FileText, title: "Content Generation", text: "Create on-brand pitch decks, emails and landing copy in seconds using generative AI." },
  { icon: Lightbulb, title: "Idea Validation", text: "Stress-test your concept against market data, competitors and demand signals before you build." },
  { icon: Bot, title: "AI Co-founder Chat", text: "A tireless strategic partner that answers questions, drafts plans and flags risks 24/7." },
  { icon: Lock, title: "Enterprise Security", text: "SOC 2-ready infrastructure, end-to-end encryption and granular team permissions." },
];

export function Features() {
  return (
    <section id="features" className="relative py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHead
          eyebrow="Features"
          title="Everything You Need To"
          accent="Succeed With AI"
          sub="Powerful tools to automate workflows, generate content, analyze data and make smarter decisions."
        />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 100}>
              <div className="glass group relative h-full overflow-hidden rounded-2xl p-7 transition duration-300 hover:-translate-y-1.5 hover:border-violet-500/40">
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-600/0 blur-3xl transition group-hover:bg-violet-600/30" />
                <span className="grid h-12 w-12 place-items-center rounded-xl border border-violet-500/30 bg-violet-500/10 text-violet-300 transition group-hover:bg-violet-600 group-hover:text-white">
                  <f.icon size={22} />
                </span>
                <h3 className="mt-5 text-lg font-bold text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Showcase ---------------- */
const bullets = [
  "Market research & competitor mapping in under 60 seconds",
  "Auto-generated business plan, pitch deck and financial model",
  "Customer outreach sequences that write and send themselves",
  "Weekly growth briefings with clear next actions",
];

export function Showcase({ onAuthAction }: { onAuthAction?: () => void }) {
  return (
    <section className="py-16">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
        <Reveal className="relative order-2 lg:order-1">
          <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-violet-600/30 to-blue-500/20 blur-2xl" />
          <div className="relative overflow-hidden rounded-3xl border border-white/10">
            <img src={aiHead} alt="Futuristic AI assistant with headphones" className="aspect-[4/3] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07061a]/70 to-transparent" />
            <div className="glass absolute bottom-4 left-4 right-4 rounded-2xl p-4 sm:right-auto sm:max-w-xs">
              <div className="flex items-center gap-2 text-xs font-semibold text-violet-300">
                <Sparkles size={14} /> Nexora AI
              </div>
              <p className="mt-1.5 text-sm text-slate-200">
                “Your target market grew 31% this quarter. Want me to draft a launch campaign?”
              </p>
            </div>
          </div>
        </Reveal>
        <Reveal className="order-1 lg:order-2">
          <span className="inline-block rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-violet-300">
            AI Powered for the Future
          </span>
          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
            Your unfair advantage as a <span className="text-gradient">modern founder</span>
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-400">
            Big teams used to win on headcount. Now a single entrepreneur with the right AI can out-ship, out-learn
            and out-grow them.
          </p>
          <ul className="mt-8 space-y-4">
            {bullets.map((b) => (
              <li key={b} className="flex items-start gap-3 text-slate-300">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-blue-500">
                  <Check size={14} className="text-white" />
                </span>
                {b}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onAuthAction}
            className="btn-primary mt-9 inline-flex min-h-[48px] items-center gap-2 rounded-xl px-7 py-3.5 font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            <Zap size={18} aria-hidden="true" /> Start building today
          </button>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- How it works ---------------- */
const steps = [
  { icon: UserPlus, title: "Sign Up", text: "Create your free Nexora account in under a minute." },
  { icon: Plug, title: "Connect", text: "Connect your tools, data sources and business goals." },
  { icon: Bot, title: "Automate", text: "Let AI automate workflows and analyze performance for you." },
  { icon: Rocket, title: "Grow", text: "Make smarter decisions and grow your business faster." },
];

export function HowItWorks() {
  return (
    <section id="how" className="relative py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHead
          eyebrow="How it works"
          title="Simple Steps,"
          accent="Big Results"
          sub="From zero to a fully AI-powered business in four easy steps."
        />
        <div className="relative mt-16 grid gap-10 md:grid-cols-4 md:gap-4">
          <div className="absolute left-[12.5%] right-[12.5%] top-8 hidden h-px bg-gradient-to-r from-violet-600 via-blue-500 to-violet-600 md:block" />
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 120} className="relative text-center">
              <div className="relative mx-auto grid h-16 w-16 place-items-center rounded-full border border-violet-500/50 bg-[#120f33] text-violet-200 shadow-[0_0_30px_rgba(109,61,245,0.5)]">
                <s.icon size={24} />
                <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-blue-500 text-xs font-bold text-white">
                  {i + 1}
                </span>
              </div>
              <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-violet-400">Step 0{i + 1}</p>
              <h3 className="mt-1 text-lg font-bold text-white">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-[220px] text-sm leading-relaxed text-slate-400">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Pricing ---------------- */
const plans = [
  {
    name: "Starter",
    monthly: 19,
    desc: "For solo founders validating an idea.",
    features: ["AI Automation", "Basic Analytics", "Up to 5 integrations", "Community support"],
  },
  {
    name: "Pro",
    monthly: 49,
    popular: true,
    desc: "For growing startups ready to scale.",
    features: ["Advanced Analytics", "Priority Support", "Unlimited integrations", "AI Co-founder Chat"],
  },
  {
    name: "Business",
    monthly: 99,
    desc: "For teams that need power and control.",
    features: ["Custom Solutions", "Dedicated Support", "Advanced Security", "Team permissions & SSO"],
  },
];

export function Pricing({ onAuthAction }: { onAuthAction?: () => void }) {
  const [yearly, setYearly] = useState(false);
  return (
    <section id="pricing" className="relative py-24">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-700/15 blur-[140px]" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHead
          eyebrow="Pricing"
          title="Simple,"
          accent="Transparent Pricing"
          sub="Choose the perfect plan for your business. Upgrade, downgrade or cancel anytime."
        />
        <div className="mt-8 flex items-center justify-center gap-4 text-sm font-medium">
          <span className={yearly ? "text-slate-500" : "text-white"}>Monthly</span>
          <button
            type="button"
            aria-label="Toggle yearly billing"
            aria-pressed={yearly}
            onClick={() => setYearly(!yearly)}
            className="relative h-7 w-14 rounded-full bg-gradient-to-r from-violet-600 to-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            <span className={cn("absolute top-1 h-5 w-5 rounded-full bg-white transition-all", yearly ? "left-8" : "left-1")} />
          </button>
          <span className={yearly ? "text-white" : "text-slate-500"}>
            Yearly <span className="ml-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-400">Save 20%</span>
          </span>
        </div>

        <div className="mt-12 grid items-center gap-6 md:grid-cols-3">
          {plans.map((p) => {
            const price = yearly ? Math.round(p.monthly * 0.8) : p.monthly;
            return (
              <Reveal key={p.name}>
                <div
                  className={cn(
                    "relative rounded-3xl p-8",
                    p.popular
                      ? "border border-violet-500/60 bg-gradient-to-b from-violet-600/20 to-[#0e0c26] shadow-[0_0_60px_-10px_rgba(109,61,245,0.6)] md:scale-105 md:py-12"
                      : "glass"
                  )}
                >
                  {p.popular && (
                    <span className="btn-primary absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full px-4 py-1 text-xs font-bold text-white">
                      Most Popular
                    </span>
                  )}
                  <h3 className="text-lg font-bold text-white">{p.name}</h3>
                  <p className="mt-1 text-sm text-slate-400">{p.desc}</p>
                  <p className="mt-6 flex items-end gap-1">
                    <span className="text-5xl font-extrabold text-white tabular-nums">${price}</span>
                    <span className="mb-1.5 text-sm text-slate-400">/month</span>
                  </p>
                  <ul className="mt-7 space-y-3.5">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-center gap-3 text-sm text-slate-300">
                        <Check size={16} className="shrink-0 text-violet-400" /> {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={onAuthAction}
                    className={cn(
                      "mt-8 block min-h-[46px] w-full rounded-xl py-3 text-center font-semibold text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400",
                      p.popular ? "btn-primary" : "border border-violet-500/40 hover:bg-violet-500/10"
                    )}
                  >
                    Get Started
                  </button>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Testimonials ---------------- */
const stories = [
  {
    name: "Priya Raman",
    role: "Founder, Lumenly",
    quote: "I validated my SaaS idea over a weekend and landed my first 40 customers in a month. Nexora felt like hiring a whole team.",
    metric: "$38K MRR in 90 days",
  },
  {
    name: "Marcus Webb",
    role: "CEO, Stacklo",
    quote: "The automation alone saves us 120 hours a month. The weekly AI briefings keep our small team laser-focused on what matters.",
    metric: "120 hrs saved / month",
  },
  {
    name: "Sofia Almeida",
    role: "Co-founder, Orbitly",
    quote: "From pitch deck to investor outreach, everything was drafted in minutes. We closed our seed round 2× faster than planned.",
    metric: "Seed round closed",
  },
];

export function Stories() {
  return (
    <section id="stories" className="py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHead
          eyebrow="Founder stories"
          title="Loved by"
          accent="Ambitious Entrepreneurs"
          sub="Thousands of founders use Nexora to launch faster and grow smarter."
        />
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {stories.map((s, i) => (
            <Reveal key={s.name} delay={i * 100}>
              <figure className="glass flex h-full flex-col rounded-2xl p-7">
                <div className="flex gap-0.5 text-amber-400">
                  {Array.from({ length: 5 }).map((_, k) => (
                    <Star key={k} size={16} fill="currentColor" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 leading-relaxed text-slate-300">“{s.quote}”</blockquote>
                <span className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                  <TrendingUp size={13} /> {s.metric}
                </span>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-white/5 pt-5">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-blue-500 text-sm font-bold text-white">
                    {s.name.split(" ").map((n) => n[0]).join("")}
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-white">{s.name}</span>
                    <span className="block text-xs text-slate-400">{s.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- FAQ ---------------- */
const faqs = [
  { q: "Do I need technical skills to use Nexora?", a: "Not at all. Nexora is built for non-technical founders — describe what you want in plain language and the AI handles the heavy lifting." },
  { q: "How does idea validation work?", a: "We analyze market size, search demand, competitors and customer sentiment, then give you a launch score with concrete next steps." },
  { q: "Can I connect my existing tools?", a: "Yes. Nexora integrates with 100+ tools including Slack, Stripe, Notion, HubSpot, Google Workspace and more." },
  { q: "Is my business data secure?", a: "Your data is encrypted in transit and at rest, never used to train public models, and you can delete it at any time." },
  { q: "Can I cancel anytime?", a: "Absolutely. There are no contracts — upgrade, downgrade or cancel whenever you like, and try free for 14 days." },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="py-24">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <SectionHead
          eyebrow="FAQ"
          title="Questions?"
          accent="We've Got Answers"
          sub="Everything you need to know before you get started."
        />
        <div className="mt-12 space-y-3">
          {faqs.map((f, i) => (
            <div key={f.q} className="glass overflow-hidden rounded-2xl">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-semibold text-white"
                aria-expanded={open === i}
              >
                {f.q}
                <ChevronDown size={20} className={cn("shrink-0 text-violet-400 transition", open === i && "rotate-180")} />
              </button>
              <div className={cn("grid transition-all duration-300", open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                <div className="overflow-hidden">
                  <p className="px-6 pb-5 leading-relaxed text-slate-400">{f.a}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- CTA ---------------- */
export function CTA({
  isAuthenticated,
  onAuthAction,
}: {
  isAuthenticated?: boolean;
  onAuthAction?: () => void;
}) {
  return (
    <section id="cta" className="px-5 py-16 sm:px-8">
      <Reveal>
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-700 via-indigo-600 to-blue-600 px-6 py-16 text-center sm:px-12">
          <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-24 -right-10 h-72 w-72 rounded-full bg-fuchsia-400/20 blur-3xl" />
          <div className="relative">
            <Rocket className="mx-auto mb-5 text-white" size={38} aria-hidden="true" />
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Ready to build your AI-powered startup?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-white/85">
              Join 12,000+ founders already scaling faster with Nexora. Sign in with Google to jump straight into the
              Features workspace.
            </p>
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={onAuthAction}
                className="inline-flex min-h-[50px] items-center justify-center gap-3 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-slate-900 shadow-xl transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-600"
              >
                {isAuthenticated ? (
                  <span>Open Nexora Features Hub</span>
                ) : (
                  <>
                    <GoogleGIcon className="h-5 w-5 shrink-0" />
                    <span>Continue with Google</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------------- Footer ---------------- */
export function Footer({ logo }: { logo: React.ReactNode }) {
  const cols = [
    { h: "Product", l: ["Features", "Pricing", "Integrations", "Changelog"] },
    { h: "Company", l: ["About", "Careers", "Blog", "Contact"] },
    { h: "Resources", l: ["Docs", "Community", "Help Center", "Privacy"] },
  ];
  return (
    <footer className="border-t border-white/5 pt-16">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 md:grid-cols-5">
        <div className="md:col-span-2">
          {logo}
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
            The AI platform for entrepreneurs. Build smarter, scale faster and launch the startup you've always
            imagined.
          </p>
          <div className="mt-5 flex items-center gap-2 text-sm text-slate-500">
            <Link2 size={15} /> hello@nexora.ai
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.h}>
            <h4 className="text-sm font-bold text-white">{c.h}</h4>
            <ul className="mt-4 space-y-3">
              {c.l.map((x) => (
                <li key={x}>
                  <a href="#top" className="text-sm text-slate-400 transition hover:text-white">
                    {x}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-14 flex max-w-7xl flex-col items-center justify-between gap-3 border-t border-white/5 px-5 py-6 text-sm text-slate-500 sm:flex-row sm:px-8">
        <p>© {new Date().getFullYear()} Nexora AI. All rights reserved.</p>
        <p>Built for visionary founders.</p>
      </div>
    </footer>
  );
}
