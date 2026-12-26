import { ArrowRight, ChevronDown, Layers } from 'lucide-react';
import { Reveal } from './Reveal';

const NODE_CALLOUTS = [
  { label: 'Trading Technology', value: 'MT4/MT5 & Pine Script', x: 50, y: 24.1, placement: 'above' },
  { label: 'SaaS Platforms', value: 'White-Label Solutions', x: 70.7, y: 37, placement: 'right' },
  { label: 'Connectivity', value: 'Real-Time Comms', x: 70.7, y: 63, placement: 'right' },
  { label: 'Technology Consulting', value: 'Tech Strategy', x: 50, y: 75.9, placement: 'below' },
  { label: 'Web & App Development', value: 'Custom Web Apps', x: 29.3, y: 63, placement: 'left' },
  { label: 'Software Maintenance & Support', value: 'Technical Support', x: 29.3, y: 37, placement: 'left' },
] as const;

function NetworkVisual() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[35rem]">
      <div className="absolute left-1/2 top-1/2 h-[55%] w-[55%] -translate-x-1/2 -translate-y-1/2 animate-pulse-glow rounded-full bg-brand-500/25 blur-3xl" />
      <div className="absolute right-[12%] top-[15%] h-[30%] w-[30%] animate-pulse-glow rounded-full bg-brand-500/20 blur-3xl" />

      <div className="section-ring absolute inset-0 rounded-full opacity-40 [mask-image:radial-gradient(circle_at_center,black,transparent_72%)]" />

      <svg
        viewBox="0 0 400 400"
        className="absolute left-[14.2857%] top-[14.2857%] h-[71.4286%] w-[71.4286%]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgb(var(--brand-300))" stopOpacity="0.7" />
            <stop offset="100%" stopColor="rgb(var(--brand-400))" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="nodeFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgb(var(--brand-300))" />
            <stop offset="100%" stopColor="rgb(var(--brand-600))" />
          </linearGradient>
          <radialGradient id="coreFill" cx="0.4" cy="0.35" r="0.9">
            <stop offset="0%" stopColor="rgb(var(--surface))" />
            <stop offset="100%" stopColor="rgb(var(--ink-900))" />
          </radialGradient>
        </defs>

        <g className="animate-spin-slower origin-center" style={{ transformOrigin: '200px 200px' }}>
          <polygon
            points="200,55 316,127 316,273 200,345 84,273 84,127"
            fill="none"
            stroke="url(#edge)"
            strokeWidth="1"
            opacity="0.55"
          />
          <polygon
            points="200,110 268,155 268,245 200,290 132,245 132,155"
            fill="none"
            stroke="rgb(var(--brand-300))"
            strokeWidth="0.7"
            opacity="0.3"
          />
        </g>

        <g stroke="url(#edge)" strokeWidth="1.1" opacity="0.75">
          <line x1="200" y1="200" x2="200" y2="55" />
          <line x1="200" y1="200" x2="316" y2="127" />
          <line x1="200" y1="200" x2="316" y2="273" />
          <line x1="200" y1="200" x2="200" y2="345" />
          <line x1="200" y1="200" x2="84" y2="273" />
          <line x1="200" y1="200" x2="84" y2="127" />
          <line x1="84" y1="127" x2="316" y2="273" strokeDasharray="3 6" />
          <line x1="316" y1="127" x2="84" y2="273" strokeDasharray="3 6" />
        </g>

        <circle cx="200" cy="200" r="42" fill="url(#coreFill)" stroke="url(#edge)" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="42" fill="none" stroke="rgb(var(--brand-300))" strokeWidth="0.6" opacity="0.5" />
        <text x="200" y="206" textAnchor="middle" fill="rgb(var(--brand-300))" fontSize="17" fontWeight="700" fontFamily="Sora, sans-serif">
          GAVOX
        </text>

        {[
          [200, 55],
          [316, 127],
          [316, 273],
          [200, 345],
          [84, 273],
          [84, 127],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="7" fill="url(#nodeFill)">
            <animate
              attributeName="r"
              values="6;8.5;6"
              dur={`${3.4 + i * 0.45}s`}
              repeatCount="indefinite"
            />
          </circle>
        ))}

        {[
          [258, 91],
          [288, 245],
          [120, 300],
          [126, 118],
        ].map(([cx, cy], i) => (
          <rect
            key={i}
            x={cx - 4}
            y={cy - 4}
            width="8"
            height="8"
            fill="none"
            stroke="rgb(var(--brand-400))"
            strokeWidth="1.2"
            opacity="0.7"
            transform={`rotate(45 ${cx} ${cy})`}
          />
        ))}
      </svg>

      {NODE_CALLOUTS.map(({ label, value, x, y, placement }) => (
        <div
          key={label}
          className="glass absolute z-10 w-[min(140px,22vw)] min-w-0 rounded-xl border border-ink-700/60 px-2 py-1.5 shadow-xl shadow-slate-900/10 sm:w-[140px] sm:min-w-[140px] sm:max-w-[175px] sm:px-3.5 sm:py-2.5"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            transform: {
              right: 'translate(12px, -50%)',
              left: 'translate(calc(-100% - 12px), -50%)',
              above: 'translate(-50%, calc(-100% - 12px))',
              below: 'translate(-50%, 12px)',
            }[placement],
          }}
        >
          <p className="text-[10px] font-medium leading-tight text-slate-600 sm:text-xs">
            {label}
          </p>
          <p className="mt-1 font-display text-xs font-bold leading-tight text-slate-900 sm:text-base">
            {value}
          </p>
        </div>
      ))}
    </div>
  );
}

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden pb-20 pt-6 sm:pt-8">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -top-40 left-1/2 h-[34rem] w-[60rem] -translate-x-1/2 rounded-full bg-brand-500/12 blur-3xl" />
        <div className="absolute right-[-10rem] top-1/3 h-[26rem] w-[26rem] rounded-full bg-brand-600/10 blur-3xl" />
        <div className="section-ring absolute inset-0 opacity-30 [mask-image:linear-gradient(to_bottom,black_10%,transparent_75%)]" />
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-5 sm:px-8 xl:grid-cols-2 xl:gap-10 lg:px-12">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/25 bg-brand-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-brand-300">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Technology. Innovation. Digital Solutions.
            </span>
          </Reveal>

          <Reveal delay={100}>
            <h1 className="mt-6 font-display text-[2.625rem] font-bold leading-[1.12] tracking-tight text-slate-900">
              Building Technology That
              <span className="text-gradient block">Moves Businesses Forward.</span>
            </h1>
          </Reveal>

          <Reveal delay={200}>
            <p className="mt-6 max-w-xl text-justify text-xl leading-relaxed text-slate-600">
              From intelligent trading automation and custom software development to scalable
              SaaS platforms, Gavox Global transforms ideas into powerful digital solutions.
            </p>
          </Reveal>

          <Reveal delay={300}>
            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <a
                href="#services"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-500 to-brand-600 px-7 py-3.5 text-sm font-semibold text-brand-foreground shadow-lg shadow-brand-500/30 transition-all hover:-translate-y-0.5 hover:shadow-brand-500/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
              >
                Explore Our Services
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
              <a
                href="#products"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-ink-700/70 bg-ink-800/45 px-7 py-3.5 text-sm font-semibold text-slate-900 backdrop-blur transition-all hover:-translate-y-0.5 hover:border-brand-500/40 hover:bg-ink-800/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
              >
                View Our Products
              </a>
            </div>
          </Reveal>

          <Reveal delay={400}>
            <p className="mt-10 text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
              Engineering Innovation. Empowering Growth.
            </p>
          </Reveal>
        </div>

        <Reveal delay={250} className="w-full xl:justify-self-end">
          <NetworkVisual />
        </Reveal>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-2 hidden justify-center sm:flex">
        <ChevronDown className="h-5 w-5 animate-bounce text-slate-600" aria-hidden="true" />
      </div>
    </section>
  );
}
