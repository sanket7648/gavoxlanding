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
    description: 'From initial planning and development to deployment and ongoing support.',
  },
  {
    icon: Lightbulb,
    title: 'Innovation First',
    description: 'Continuously exploring better ways to solve complex business challenges.',
  },
  {
    icon: Handshake,
    title: 'Long-Term Partnership',
    description: 'Committed to building reliable solutions and supporting clients beyond delivery.',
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

      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">Why Choose Gavox Global</p>
        <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Your Technology Partner for What&rsquo;s Next.
        </h2>
      </Reveal>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((feature, i) => (
          <Reveal key={feature.title} delay={i * 100}>
            <div className="group relative h-full rounded-2xl border border-ink-700/60 bg-gradient-to-b from-ink-800/55 to-transparent p-7 text-center transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-400/35 hover:shadow-xl hover:shadow-brand-500/10">
              <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-400/25 bg-gradient-to-br from-brand-500/20 to-brand-600/10 transition-transform duration-300 group-hover:scale-110">
                <feature.icon className="h-6 w-6 text-brand-300" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-base font-semibold text-slate-900">
                {feature.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{feature.description}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
