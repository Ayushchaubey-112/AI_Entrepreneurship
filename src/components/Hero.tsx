import { ArrowRight, BarChart3, Play, Rocket, TrendingUp } from "lucide-react";
import brain from "@/assets/hero-brain.jpg";

const stats = [
  { v: "12K+", l: "Founders onboard" },
  { v: "98%", l: "Satisfaction" },
  { v: "50M+", l: "Tasks automated" },
  { v: "24/7", l: "AI copilot" },
];

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-28 sm:pt-32">
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -left-40 top-20 h-[460px] w-[460px] rounded-full bg-violet-700/30 blur-[140px]" />
      <div className="pointer-events-none absolute -right-32 top-40 h-[420px] w-[420px] rounded-full bg-blue-600/25 blur-[140px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-6">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold text-violet-200">
            <span className="relative h-2 w-2 rounded-full bg-emerald-400 pulse-ring" />
            #1 AI Platform for Entrepreneurs
          </span>
          <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Build <span className="text-gradient">Smarter.</span>
            <br />
            Scale <span className="text-gradient">Faster.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-400">
            Nexora is the AI co-founder that validates your idea, automates your operations, and turns raw data into
            decisions — so you can launch a startup in days, not months.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#cta" className="btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 font-semibold text-white">
              Get Started Free <ArrowRight size={18} />
            </a>
            <a href="#how" className="glass inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 font-semibold text-white transition hover:bg-white/10">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-white/15">
                <Play size={11} fill="currentColor" />
              </span>
              Watch Demo
            </a>
          </div>
          <p className="mt-5 text-sm text-slate-500">No credit card required · 14-day free trial · Cancel anytime</p>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute inset-6 rounded-full bg-gradient-to-tr from-violet-600/40 to-blue-500/40 blur-3xl" />
          <div className="relative overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-violet-900/40">
            <img src={brain} alt="Holographic AI brain on a glowing platform" className="aspect-square w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07061a]/60 via-transparent to-transparent" />
          </div>

          <div className="glass animate-float absolute -left-3 top-10 flex items-center gap-3 rounded-2xl px-4 py-3 shadow-xl sm:-left-8">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <TrendingUp size={20} />
            </span>
            <div>
              <p className="text-xs text-slate-400">Monthly revenue</p>
              <p className="text-sm font-bold text-white">+248% growth</p>
            </div>
          </div>
          <div className="glass animate-float-slow absolute -right-2 bottom-12 flex items-center gap-3 rounded-2xl px-4 py-3 shadow-xl sm:-right-6">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500/20 text-violet-300">
              <Rocket size={20} />
            </span>
            <div>
              <p className="text-xs text-slate-400">Idea validated</p>
              <p className="text-sm font-bold text-white">Launch score 92/100</p>
            </div>
          </div>
          <div className="glass animate-float absolute right-6 top-4 hidden items-center gap-2 rounded-xl px-3 py-2 sm:flex">
            <BarChart3 size={16} className="text-blue-400" />
            <span className="text-xs font-semibold text-slate-200">Live insights</span>
          </div>
        </div>
      </div>

      <div className="relative mx-auto mt-16 max-w-5xl px-5 pb-20 sm:px-8">
        <div className="glass grid grid-cols-2 gap-y-8 rounded-3xl px-4 py-8 md:grid-cols-4">
          {stats.map((s, i) => (
            <div key={s.l} className={`text-center ${i > 0 ? "md:border-l md:border-white/10" : ""}`}>
              <p className="text-3xl font-extrabold text-white sm:text-4xl">{s.v}</p>
              <p className="mt-1 text-sm text-slate-400">{s.l}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
