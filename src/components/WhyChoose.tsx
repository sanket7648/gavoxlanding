import { Cpu, Layers, Lightbulb, Handshake, type LucideIcon } from 'lucide-react';
import { Reveal } from './Reveal';
import { Section } from './Section';

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  {
    icon: Cpu,
    title: 'Technical Expertise',
    description: 'Solutions built with modern technologies and industry-focused knowledge.',
  },
  {
    icon: Layers,
    title: 'End-to-End Solutions',
    description: 'From planning and development through deployment, with support defined by the agreed scope.',
  },
  {
    icon: Lightbulb,
    title: 'Innovation First',
    description: 'Continuously exploring better ways to solve complex business challenges.',
  },
  {
    icon: Handshake,
    title: 'Technical Partnership',
    description: 'Support and maintenance follow the agreed scope and support plan.',
  },
];

export function WhyChoose() {
  return (
    <Section className="overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
      >
        <div className="absolute left-[-12rem] top-1/4 h-[24rem] w-[24rem] rounded-full bg-brand-500/8 blur-3xl" />
        <div className="absolute bottom-0 right-[-10rem] h-[20rem] w-[20rem] rounded-full bg-brand-600/8 blur-3xl" />
      </div>

      <Reveal className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">Why Choose Gavox Global</p>
        <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Your Technology Partner for What&rsquo;s Next.
        </h2>
      </Reveal>

      <div className="mt-8 grid gap-3 sm:mt-14 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
        {FEATURES.map((feature, i) => (
          <Reveal key={feature.title} delay={i * 100}>
            <div className="group relative flex h-full items-start gap-4 rounded-2xl border border-ink-700/60 bg-gradient-to-b from-ink-800/55 to-transparent p-4 text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-400/35 hover:shadow-xl hover:shadow-brand-500/10 md:flex-col md:items-center md:p-7 md:text-center">
              <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-brand-400/25 bg-gradient-to-br from-brand-500/20 to-brand-600/10 transition-transform duration-300 group-hover:scale-110 md:h-14 md:w-14">
                <feature.icon className="h-5 w-5 text-brand-300 md:h-6 md:w-6" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 md:flex-none">
                <h3 className="font-display text-base font-semibold text-slate-900 md:mt-5">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-justify text-sm leading-relaxed text-slate-600 md:mt-2.5">
                  {feature.description}
                </p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
