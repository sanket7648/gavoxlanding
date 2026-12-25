import { Compass, Handshake, Lightbulb, Rocket, ShieldCheck, TrendingUp } from 'lucide-react';
import { Reveal } from './Reveal';
import { Section } from './Section';

const HIGHLIGHTS = [
  {
    icon: Lightbulb,
    title: 'Innovation-Driven Development',
    description: 'Modern engineering practices and forward-thinking architecture in every build.',
  },
  {
    icon: Rocket,
    title: 'Scalable Digital Solutions',
    description: 'Systems designed to grow with your business, from first release to global scale.',
  },
  {
    icon: ShieldCheck,
    title: 'Reliable Technical Partnership',
    description: 'Dependable delivery and support you can count on, long after launch day.',
  },
];

const JOURNEY_STEPS = [
  { icon: Compass, label: 'Discover', detail: 'Your direction' },
  { icon: Handshake, label: 'Partner', detail: 'Your ambitions' },
  { icon: TrendingUp, label: 'Grow', detail: 'Your momentum' },
];

function AboutVisual() {
  return (
    <div className="relative mx-auto w-full max-w-md" aria-hidden="true">
      <div className="absolute -inset-6 rounded-3xl bg-gradient-to-br from-brand-500/15 to-brand-600/10 blur-2xl" />
      <div className="glass relative rounded-3xl border border-ink-700/60 p-7 shadow-2xl shadow-slate-900/10 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-400">
              The Gavox approach
            </p>
            <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-slate-900">
              From vision to momentum.
            </h3>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-600">
            <TrendingUp className="h-5 w-5" />
          </span>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-2">
          {JOURNEY_STEPS.map((step, index) => (
            <div key={step.label} className="relative text-center">
              {index < JOURNEY_STEPS.length - 1 && (
                <span className="absolute left-[calc(50%+22px)] top-5 h-px w-[calc(100%-12px)] bg-gradient-to-r from-brand-400/60 to-brand-600/40" />
              )}
              <span className="relative mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-brand-400/30 bg-surface text-brand-600 shadow-sm">
                <step.icon className="h-4 w-4" />
              </span>
              <p className="mt-3 text-xs font-semibold text-slate-900">{step.label}</p>
              <p className="mt-1 text-[10px] text-slate-500">{step.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-ink-700/60 bg-surface/70 p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Business momentum</p>
            <span className="rounded-full bg-brand-500/10 px-2.5 py-1 text-[10px] font-semibold text-brand-600">
              Growing
            </span>
          </div>
          <svg viewBox="0 0 320 96" className="mt-4 h-24 w-full">
            <defs>
              <linearGradient id="momentumFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgb(var(--brand-500))" stopOpacity="0.2" />
                <stop offset="100%" stopColor="rgb(var(--brand-500))" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0 78 C38 73, 48 66, 76 69 S117 53, 143 58 S180 45, 202 48 S238 29, 266 34 S296 12, 320 16 V96 H0 Z" fill="url(#momentumFill)" />
            <path d="M0 78 C38 73, 48 66, 76 69 S117 53, 143 58 S180 45, 202 48 S238 29, 266 34 S296 12, 320 16" fill="none" stroke="rgb(var(--brand-400))" strokeWidth="3" strokeLinecap="round" />
            <circle cx="320" cy="16" r="5" fill="rgb(var(--brand-400))" />
          </svg>
        </div>

        <div className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-600">
          <span className="h-2 w-2 rounded-full bg-brand-500" />
          Clear direction, thoughtful execution, lasting value.
        </div>
      </div>
    </div>
  );
}

export function About() {
  return (
    <Section id="about" className="overflow-hidden">
      <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">About Gavox Global</p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.15]">
              Technology Solutions. <span className="text-gradient">Without Boundaries.</span>
            </h2>
            <p className="mt-6 max-w-xl text-justify text-lg leading-relaxed text-slate-500">
              Gavox Global is a technology-driven company focused on delivering innovative
              software solutions, intelligent automation, and digital transformation services.
              We combine technical expertise with practical business understanding to help
              organizations build, scale, and optimize their digital operations.
            </p>
          </Reveal>

          <div className="mt-10 space-y-6">
            {HIGHLIGHTS.map((item, i) => (
              <Reveal key={item.title} delay={i * 100}>
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand-400/20 bg-brand-400/10">
                    <item.icon className="h-5 w-5 text-brand-300" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-900">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-500">{item.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={150}>
          <AboutVisual />
        </Reveal>
      </div>
    </Section>
  );
}
