import {
  ArrowUpRight,
  Building2,
  Radio,
  Bot,
} from 'lucide-react';
import { Reveal } from './Reveal';
import { Section } from './Section';

interface Product {
  name: string;
  url: string;
  description: string;
  icon: typeof Building2;
  initial: string;
  identityClass: string;
  tag: string;
  logo?: string;
  logoClassName?: string;
}

const PRODUCTS: Product[] = [
  {
    name: 'Nestni',
    url: 'https://nestni.com',
    description:
      'A modern property management platform designed to simplify property operations, tenant management, rental workflows, and property administration.',
    icon: Building2,
    initial: 'N',
    identityClass:
      'from-emerald-400 to-teal-600 shadow-emerald-500/25 border-emerald-400/25',
    tag: 'PropTech',
    logo: '/nestni.png',
    logoClassName: 'h-12 w-12',
  },
  {
    name: 'ConnectRTC',
    url: 'https://connectrtc.com',
    description:
      'A digital platform focused on real-time communication and connectivity solutions.',
    icon: Radio,
    initial: 'C',
    identityClass:
      'from-brand-400 to-blue-600 shadow-brand-500/25 border-brand-400/25',
    tag: 'Real-Time Communication',
  },
  {
    name: 'FXBotify',
    url: 'https://fxbotify.com',
    description:
      'A platform dedicated to forex trading automation and technology-driven trading solutions.',
    icon: Bot,
    initial: 'F',
    identityClass:
      'from-amber-400 to-orange-600 shadow-amber-500/25 border-amber-400/25',
    tag: 'Trading Automation',
    logo: '/fxbot.png',
    logoClassName: 'h-12 w-28',
  },
];

export function Products() {
  return (
    <Section id="products" className="overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
      >
        <div className="absolute left-1/2 top-0 h-[26rem] w-[50rem] -translate-x-1/2 rounded-full bg-coral-600/8 blur-3xl" />
      </div>

      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">Our Products</p>
        <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Products Built to Make a Difference.
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-slate-600">
          Discover the digital platforms developed and powered by Gavox Global.
        </p>
      </Reveal>

      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {PRODUCTS.map((product, i) => (
          <Reveal key={product.name} delay={i * 120}>
            <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-ink-700/60 bg-white/80 p-8 transition-all duration-300 hover:-translate-y-1.5 hover:border-ink-700/80 hover:shadow-2xl hover:shadow-slate-900/10">
              <div
                className={`pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-gradient-to-br ${product.identityClass} opacity-[0.08] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.18]`}
                aria-hidden="true"
              />

              <div className="relative flex items-start justify-between">
                {product.logo ? (
                  <div
                    className={`flex h-14 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white px-2 shadow-lg ${product.logoClassName ?? ''}`}
                    aria-hidden="true"
                  >
                    <img
                      src={product.logo}
                      alt=""
                      className="h-full w-full object-contain"
                    />
                  </div>
                ) : (
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${product.identityClass} font-display text-xl font-bold text-slate-900 shadow-lg`}
                    aria-hidden="true"
                  >
                    {product.initial}
                  </span>
                )}
                <span
                  className={`rounded-full border ${product.identityClass} bg-ink-800/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-700`}
                >
                  {product.tag}
                </span>
              </div>

              <h3 className="relative mt-6 font-display text-2xl font-bold tracking-tight text-slate-900">
                {product.name}
              </h3>
              <p className="relative mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                {product.description}
              </p>

              <a
                href={product.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`relative mt-7 inline-flex items-center justify-between gap-2 rounded-xl border ${product.identityClass} bg-ink-800/60 px-5 py-3 text-sm font-semibold text-slate-900 transition-all duration-300 hover:shadow-lg`}
              >
                <span>Explore {product.name}</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
