import {
  siDocker,
  siGo,
  siKubernetes,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siPinescript,
  siPostgresql,
  siPython,
  siReact,
  siRedis,
  type SimpleIcon,
} from 'simple-icons';
import { ChartCandlestick, type LucideIcon } from 'lucide-react';
import { Section } from './Section';

interface Technology {
  name: string;
  simpleIcon?: SimpleIcon;
  icon?: LucideIcon;
  color: string;
}

const TECHNOLOGY_ROWS: Technology[][] = [
  [
    { name: 'Go', simpleIcon: siGo, color: `#${siGo.hex}` },
    { name: 'Python', simpleIcon: siPython, color: `#${siPython.hex}` },
    { name: 'Node.js', simpleIcon: siNodedotjs, color: `#${siNodedotjs.hex}` },
    { name: 'Next.js', simpleIcon: siNextdotjs, color: `#${siNextdotjs.hex}` },
    { name: 'React', simpleIcon: siReact, color: `#${siReact.hex}` },
    { name: 'MongoDB', simpleIcon: siMongodb, color: `#${siMongodb.hex}` },
  ],
  [
    { name: 'PostgreSQL', simpleIcon: siPostgresql, color: `#${siPostgresql.hex}` },
    { name: 'Redis', simpleIcon: siRedis, color: `#${siRedis.hex}` },
    { name: 'Docker', simpleIcon: siDocker, color: `#${siDocker.hex}` },
    { name: 'Kubernetes', simpleIcon: siKubernetes, color: `#${siKubernetes.hex}` },
    { name: 'MetaTrader', icon: ChartCandlestick, color: '#18a8e0' },
    { name: 'Pine Script', simpleIcon: siPinescript, color: `#${siPinescript.hex}` },
  ],
];

function TechnologyMark({ technology }: { technology: Technology }) {
  if (technology.simpleIcon) {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="currentColor" aria-hidden="true">
        <path d={technology.simpleIcon.path} />
      </svg>
    );
  }

  const Icon = technology.icon;
  return Icon ? <Icon className="h-5 w-5 shrink-0" aria-hidden="true" /> : null;
}

export function TechnologyExpertise() {
  return (
    <Section id="expertise" className="overflow-hidden">
      <header className="text-center">
        <h2 className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-400 sm:text-sm">
          Our Technology Expertise
        </h2>
      </header>

      <div className="mt-8 flex flex-col gap-4 sm:mt-10 sm:gap-5">
        {TECHNOLOGY_ROWS.map((row, rowIndex) => {
          const direction = rowIndex === 0 ? 'left' : 'right';

          return (
            <div
              key={direction}
              role="group"
              tabIndex={0}
              aria-label={`Technology logo row ${rowIndex + 1}`}
              className={`tech-marquee tech-marquee-${direction}`}
            >
              <div className="tech-marquee-track">
                {[0, 1].map((copy) => (
                  <ul className="tech-marquee-group" key={copy} aria-hidden={copy > 0}>
                    {row.map((technology) => (
                      <li
                        key={technology.name}
                        className="tech-marquee-pill flex shrink-0 items-center gap-2.5 rounded-full border border-ink-700/60 bg-surface/45 px-4 py-3 text-sm font-medium text-slate-700 transition-all duration-300"
                        style={{ color: technology.color }}
                      >
                        <TechnologyMark technology={technology} />
                        <span className="text-slate-700">{technology.name}</span>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
