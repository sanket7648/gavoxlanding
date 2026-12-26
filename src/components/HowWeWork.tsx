import { useEffect, useRef, useState } from 'react';
import {
  ClipboardList,
  Code2,
  Headset,
  MessagesSquare,
  Rocket,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { Section } from './Section';

interface WorkStep {
  icon: LucideIcon;
  title: string;
  description: string;
}

const WORK_STEPS: WorkStep[] = [
  {
    icon: MessagesSquare,
    title: 'Discovery & Consultation',
    description: 'Understand your requirements, objectives and challenges.',
  },
  {
    icon: ClipboardList,
    title: 'Planning & Proposal',
    description: 'Define the scope, deliverables, pricing and estimated timeline.',
  },
  {
    icon: Code2,
    title: 'Design & Development',
    description: 'Build the solution according to approved specifications.',
  },
  {
    icon: ShieldCheck,
    title: 'Testing & Quality Assurance',
    description: 'Validate functionality, performance and reliability.',
  },
  {
    icon: Rocket,
    title: 'Deployment & Delivery',
    description: 'Deliver and deploy the agreed solution.',
  },
  {
    icon: Headset,
    title: 'Support & Maintenance',
    description: 'Provide ongoing assistance according to the agreed support plan.',
  },
];

export function HowWeWork() {
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<Array<HTMLLIElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.length === 0) return;

        const viewportCenter = window.innerHeight / 2;
        let closestIndex = -1;
        let closestDistance = Number.POSITIVE_INFINITY;

        stepRefs.current.forEach((step, index) => {
          if (!step) return;

          const bounds = step.getBoundingClientRect();
          const distance = Math.abs(bounds.top + bounds.height / 2 - viewportCenter);
          if (distance < closestDistance) {
            closestIndex = index;
            closestDistance = distance;
          }
        });

        if (closestIndex >= 0) setActiveStep(closestIndex);
      },
      {
        rootMargin: '-160px 0px -160px 0px',
        threshold: [0, 0.25, 0.5, 0.75, 1],
      },
    );

    stepRefs.current.forEach((step) => {
      if (step) observer.observe(step);
    });

    return () => observer.disconnect();
  }, []);

  const progress = (activeStep / (WORK_STEPS.length - 1)) * 100;

  return (
    <Section id="how-we-work" className="overflow-visible">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-400">
            How We Work
          </p>
          <h2 className="mt-4 max-w-xl font-display text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem]">
            From your idea to a working technology solution.
          </h2>
          <a
            href="#contact"
            className="mt-8 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-brand-500 to-brand-600 px-6 py-3 text-sm font-semibold text-brand-foreground shadow-lg shadow-brand-500/25 transition-all hover:-translate-y-0.5 hover:shadow-brand-500/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
          >
            Book a Discovery Call
          </a>
        </div>

        <div className="relative">
          <div
            className="pointer-events-none absolute bottom-20 left-[9px] top-20 w-px bg-ink-700/80"
            aria-hidden="true"
          >
            <span
              className="absolute left-0 top-0 w-full bg-brand-400 shadow-[0_0_12px_var(--brand-glow)] transition-[height] duration-700 ease-out"
              style={{ height: `${progress}%` }}
            />
          </div>

          <ol className="relative grid grid-rows-[repeat(6,10rem)] gap-4">
            {WORK_STEPS.map((step, index) => {
              const isActive = index === activeStep;

              return (
                <li
                  key={step.title}
                  ref={(element) => {
                    stepRefs.current[index] = element;
                  }}
                  aria-current={isActive ? 'step' : undefined}
                  className="relative flex items-center pl-9"
                >
                  <span
                    className={`absolute left-0 top-1/2 z-10 h-5 w-5 -translate-y-1/2 rounded-full border-2 transition-all duration-300 ${
                      isActive
                        ? 'border-brand-300 bg-brand-400 shadow-[0_0_16px_var(--brand-glow)]'
                        : 'border-ink-600 bg-ink-900'
                    }`}
                    aria-hidden="true"
                  />
                  <article
                    className={`flex h-full w-full items-center rounded-2xl border p-4 transition-all duration-300 sm:p-5 ${
                      isActive
                        ? 'border-brand-400/45 bg-gradient-to-br from-brand-400/10 to-surface/75 shadow-lg shadow-brand-500/5'
                        : 'border-ink-700/60 bg-surface/55'
                    }`}
                  >
                    <div className="grid w-full grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2">
                      <span className="row-span-2 flex h-9 w-9 items-center justify-center rounded-xl border border-brand-400/20 bg-brand-500/10 text-brand-300">
                        <step.icon className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <div className="flex min-w-0 items-baseline gap-2">
                        <span className="shrink-0 font-mono text-xs font-medium text-slate-500">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <h3 className="font-display text-sm font-semibold leading-snug text-slate-900 sm:text-base">
                          {step.title}
                        </h3>
                      </div>
                      <p className="col-start-2 text-sm leading-relaxed text-slate-600">
                        {step.description}
                      </p>
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </Section>
  );
}
