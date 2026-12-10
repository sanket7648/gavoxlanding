import {
  Briefcase,
  ChartCandlestick,
  Code2,
  LifeBuoy,
  Sigma,
  Cloud,
  type LucideIcon,
} from 'lucide-react';
import { Reveal } from './Reveal';
import { Section } from './Section';

interface Service {
  icon: LucideIcon;
  title: string;
  description: string;
}

const SERVICES: Service[] = [
  {
    icon: ChartCandlestick,
    title: 'MetaTrader EA Development',
    description:
      'Custom Expert Advisor development, trading automation, strategy implementation, and algorithmic trading solutions for MetaTrader platforms.',
  },
  {
    icon: Code2,
    title: 'Website Development',
    description:
      'Modern, responsive, high-performance websites designed to establish your digital presence and accelerate business growth.',
  },
  {
    icon: Cloud,
    title: 'SaaS Solutions',
    description:
      'End-to-end SaaS product development, cloud-based applications, scalable architectures, and subscription-based platforms.',
  },
  {
    icon: Briefcase,
    title: 'Consultancy Services',
    description:
      'Strategic technology consulting, architecture planning, digital transformation, and expert guidance for technology-driven businesses.',
  },
  {
    icon: LifeBuoy,
    title: 'Software Technical Support',
    description:
      'Reliable software maintenance, troubleshooting, performance optimization, integration support, and ongoing technical assistance.',
  },
  {
    icon: Sigma,
    title: 'TriangleView Indicator Development',
    description:
      'Custom TriangleView indicator development, technical indicator implementation, and specialized solutions for trading platforms.',
  },
];

export function Services() {
  return (
    <Section id="services">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">Our Services</p>
        <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Comprehensive Technology Services
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-slate-600">
          Everything you need to build, automate, and scale your digital ecosystem.
        </p>
      </Reveal>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((service, i) => (
          <Reveal key={service.title} delay={(i % 3) * 100}>
            <article className="group relative h-full overflow-hidden rounded-2xl border border-ink-700/60 bg-white/70 p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-400/40 hover:bg-ink-800/90 hover:shadow-2xl hover:shadow-brand-500/10">
              <div
                className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-brand-500/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                aria-hidden="true"
              />
              <span className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-brand-400/25 bg-gradient-to-br from-brand-500/20 to-coral-500/10 transition-transform duration-300 group-hover:scale-110">
                <service.icon className="h-6 w-6 text-brand-300" aria-hidden="true" />
              </span>
              <h3 className="relative mt-6 font-display text-lg font-semibold text-slate-900">
                {service.title}
              </h3>
              <p className="relative mt-3 text-sm leading-relaxed text-slate-600">
                {service.description}
              </p>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
