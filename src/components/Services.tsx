import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  ChartCandlestick,
  Check,
  Cloud,
  Code2,
  LifeBuoy,
  Sigma,
  type LucideIcon,
} from 'lucide-react';
import { Section } from './Section';

interface Service {
  icon: LucideIcon;
  name: string;
  description: string;
  deliverables: [string, string, string];
  href: string;
}

interface ServicesProps {
  infiniteLoop?: boolean;
  releasePageScrollAtEnds?: boolean;
}

const SERVICES: Service[] = [
  {
    icon: ChartCandlestick,
    name: 'MetaTrader EA Development',
    description:
      'Turn your trading strategy into a reliable automated workflow, tailored for MetaTrader.',
    deliverables: ['Expert Advisors', 'Strategy automation', 'MT4 & MT5'],
    href: '#contact',
  },
  {
    icon: Code2,
    name: 'Website Development',
    description:
      'Build a fast, responsive web presence that makes your product clear and easy to use.',
    deliverables: ['Custom websites', 'Responsive UI', 'Web applications'],
    href: '#contact',
  },
  {
    icon: Cloud,
    name: 'SaaS Solutions',
    description:
      'Bring your software product to life with a scalable foundation built around your users.',
    deliverables: ['Product development', 'Cloud architecture', 'Integrations'],
    href: '#contact',
  },
  {
    icon: Briefcase,
    name: 'Technology Consultancy',
    description:
      'Make confident technology decisions with practical guidance from discovery to delivery.',
    deliverables: ['Technical strategy', 'Architecture reviews', 'Product roadmaps'],
    href: '#contact',
  },
  {
    icon: LifeBuoy,
    name: 'Software Technical Support',
    description:
      'Keep essential software dependable with responsive maintenance and expert troubleshooting.',
    deliverables: ['Ongoing maintenance', 'Issue resolution', 'Performance tuning'],
    href: '#contact',
  },
  {
    icon: Sigma,
    name: 'TriangleView Indicators',
    description:
      'Create custom trading indicators that translate your analysis into useful platform tools.',
    deliverables: ['Custom indicators', 'TradingView tools', 'Platform integration'],
    href: '#contact',
  },
];

const WHEEL_DELTA_THRESHOLD = 48;
const WHEEL_LOCK_MS = 140;
const DRAG_PIXELS_PER_STEP = 112;
const CARD_HEIGHT = 410;
const STEP_ANGLE = 0.55;

function wrapIndex(index: number, length: number) {
  return ((index % length) + length) % length;
}

function shortestDelta(index: number, position: number, length: number) {
  return ((((index - position + length / 2) % length) + length) % length) - length / 2;
}

function nearestPosition(index: number, position: number, length: number) {
  return position + shortestDelta(index, position, length);
}

export function Services({
  infiniteLoop = true,
  releasePageScrollAtEnds = true,
}: ServicesProps) {
  const [currentPos, setCurrentPos] = useState(0);
  const [targetPos, setTargetPos] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [mobile, setMobile] = useState(false);
  const currentPosRef = useRef(0);
  const targetPosRef = useRef(0);
  const interactionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mobileNamesRef = useRef<HTMLDivElement>(null);
  const flatTrackRef = useRef<HTMLDivElement>(null);
  const wheelAccumulatorRef = useRef(0);
  const wheelLockedRef = useRef(false);
  const wheelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressClickRef = useRef(false);
  const dragRef = useRef<{
    pointerId: number;
    axis: 'x' | 'y';
    captureTarget: HTMLElement;
    startCoordinate: number;
    startPosition: number;
    lastPosition: number;
    lastTime: number;
    velocity: number;
  } | null>(null);
  const serviceCount = SERVICES.length;

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const widthQuery = window.matchMedia('(max-width: 767px)');
    const updatePreferences = () => {
      setReducedMotion(motionQuery.matches);
      setMobile(widthQuery.matches);
    };
    updatePreferences();
    motionQuery.addEventListener('change', updatePreferences);
    widthQuery.addEventListener('change', updatePreferences);
    return () => {
      motionQuery.removeEventListener('change', updatePreferences);
      widthQuery.removeEventListener('change', updatePreferences);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      currentPosRef.current = targetPosRef.current;
      setCurrentPos(targetPosRef.current);
      return;
    }

    let frame = 0;
    const animate = () => {
      const difference = targetPosRef.current - currentPosRef.current;
      if (Math.abs(difference) < 0.001) {
        currentPosRef.current = targetPosRef.current;
        setCurrentPos(targetPosRef.current);
        return;
      }

      currentPosRef.current += difference * 0.12;
      setCurrentPos(currentPosRef.current);
      frame = window.requestAnimationFrame(animate);
    };

    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [targetPos, reducedMotion]);

  useEffect(
    () => () => {
      if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
    },
    [],
  );

  const moveTo = useCallback((position: number) => {
    const requestedPosition = infiniteLoop
      ? position
      : Math.max(0, Math.min(serviceCount - 1, position));
    const nextPosition = reducedMotion && infiniteLoop
      ? wrapIndex(Math.round(requestedPosition), serviceCount)
      : requestedPosition;
    targetPosRef.current = nextPosition;
    setTargetPos(nextPosition);

    if (reducedMotion) {
      currentPosRef.current = nextPosition;
      setCurrentPos(nextPosition);
      const track = flatTrackRef.current;
      if (track) {
        track.scrollTo({
          left: nextPosition * track.clientWidth,
          behavior: 'auto',
        });
      }
    }
  }, [infiniteLoop, reducedMotion, serviceCount]);

  const step = (direction: number) => moveTo(targetPosRef.current + direction);

  const selectService = (index: number) => {
    moveTo(
      infiniteLoop
        ? nearestPosition(index, targetPosRef.current, serviceCount)
        : index,
    );
  };

  useEffect(() => {
    const interaction = interactionRef.current;
    if (!interaction) return;

    const handleWheel = (event: WheelEvent) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? event.deltaX
        : event.deltaY;
      if (Math.abs(delta) < 1) return;

      const direction = delta > 0 ? 1 : -1;
      const nextPosition = targetPosRef.current + direction;
      const atEnd =
        !infiniteLoop &&
        (nextPosition < 0 || nextPosition > serviceCount - 1);
      if (atEnd && releasePageScrollAtEnds) return;

      event.preventDefault();
      if (wheelLockedRef.current) return;

      wheelAccumulatorRef.current += delta;
      if (Math.abs(wheelAccumulatorRef.current) < WHEEL_DELTA_THRESHOLD) return;

      wheelAccumulatorRef.current = 0;
      wheelLockedRef.current = true;
      moveTo(nextPosition);
      wheelTimerRef.current = setTimeout(() => {
        wheelLockedRef.current = false;
      }, WHEEL_LOCK_MS);
    };

    interaction.addEventListener('wheel', handleWheel, { passive: false });
    return () => interaction.removeEventListener('wheel', handleWheel);
  }, [infiniteLoop, moveTo, releasePageScrollAtEnds, serviceCount]);

  const handlePointerDown = (
    event: ReactPointerEvent<HTMLDivElement>,
    axis: 'x' | 'y',
  ) => {
    if (
      event.target instanceof Element &&
      event.target.closest('a, button') &&
      !event.target.closest('[data-service-name]')
    ) return;
    const coordinate = axis === 'x' ? event.clientX : event.clientY;
    const captureTarget =
      event.target instanceof HTMLElement
        ? event.target.closest<HTMLElement>('[data-service-name]') ??
          event.currentTarget
        : event.currentTarget;
    dragRef.current = {
      pointerId: event.pointerId,
      axis,
      captureTarget,
      startCoordinate: coordinate,
      startPosition: targetPosRef.current,
      lastPosition: targetPosRef.current,
      lastTime: performance.now(),
      velocity: 0,
    };
    suppressClickRef.current = false;
    captureTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    event.preventDefault();
    const now = performance.now();
    const coordinate = drag.axis === 'x' ? event.clientX : event.clientY;
    const nextPosition =
      drag.startPosition +
      (drag.startCoordinate - coordinate) / DRAG_PIXELS_PER_STEP;
    const elapsed = Math.max(now - drag.lastTime, 1);
    drag.velocity = (nextPosition - drag.lastPosition) / elapsed;
    drag.lastPosition = nextPosition;
    drag.lastTime = now;
    if (Math.abs(coordinate - drag.startCoordinate) > 5) {
      suppressClickRef.current = true;
    }
    moveTo(nextPosition);
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    dragRef.current = null;
    setDragging(false);
    const inertia = Math.max(-1.2, Math.min(1.2, drag.velocity * 180));
    moveTo(Math.round(targetPosRef.current + inertia));
    if (drag.captureTarget.hasPointerCapture(event.pointerId)) {
      drag.captureTarget.releasePointerCapture(event.pointerId);
    }
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 0);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      step(1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      step(-1);
    }
  };

  const activeIndex = infiniteLoop
    ? wrapIndex(Math.round(currentPos), serviceCount)
    : Math.max(0, Math.min(serviceCount - 1, Math.round(currentPos)));
  const radiusX = mobile ? 210 : 340;
  const radiusZ = mobile ? 160 : 280;
  const cardWidth = mobile ? 300 : 340;

  useEffect(() => {
    if (!mobile) return;
    const activeName = mobileNamesRef.current?.querySelector<HTMLElement>(
      `[data-service-index="${activeIndex}"]`,
    );
    activeName?.scrollIntoView({
      block: 'nearest',
      inline: 'center',
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [activeIndex, mobile, reducedMotion]);

  return (
    <Section id="services" className="min-h-[85vh] overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute left-1/2 top-8 h-[28rem] w-[56rem] -translate-x-1/2 rounded-full bg-brand-500/[0.09] blur-3xl" />
      </div>

      <header className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">
          What we do
        </p>
        <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Services that move your business forward
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
          Thoughtful technology, expert execution, and support for every stage of your journey.
        </p>
      </header>

      <div
        ref={interactionRef}
        className="mx-auto mt-8 max-w-7xl sm:mt-10"
        role="region"
        aria-label="Our services"
        aria-roledescription="carousel"
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        <div
          ref={mobileNamesRef}
          className="mb-5 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:hidden"
          role="group"
          aria-label="Choose a service"
          onPointerDown={(event) => handlePointerDown(event, 'x')}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          style={{ touchAction: 'pan-y' }}
        >
          {SERVICES.map((service, index) => (
            <button
              key={service.name}
              type="button"
              data-service-name
              data-service-index={index}
              className={`shrink-0 snap-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400 ${
                index === activeIndex
                  ? 'border-brand-400 bg-brand-500 text-white'
                  : 'border-ink-700 bg-white/70 text-slate-600 hover:border-brand-400/50'
              }`}
              aria-current={index === activeIndex ? 'true' : undefined}
              onClick={() => {
                if (suppressClickRef.current) {
                  suppressClickRef.current = false;
                  return;
                }
                selectService(index);
              }}
            >
              {service.name}
            </button>
          ))}
        </div>

        <div className="grid items-center gap-2 md:grid-cols-[minmax(0,0.32fr)_minmax(0,0.68fr)]">
          <div
            className={`relative hidden h-[460px] touch-none overflow-hidden md:block ${
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            aria-label="Service names"
            onPointerDown={(event) => handlePointerDown(event, 'y')}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
          >
            <div
              className="pointer-events-none absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-gradient-to-r from-brand-400/35 via-brand-400/10 to-transparent"
              aria-hidden="true"
            />
            {SERVICES.map((service, index) => {
              const delta = infiniteLoop
                ? shortestDelta(index, currentPos, serviceCount)
                : index - currentPos;
              const distance = Math.abs(delta);
              const x = (1 - Math.cos(delta * 0.35)) * -24;
              const scale = Math.max(0.78, 1 - distance * 0.08);
              const opacity = distance > 3.2 ? 0 : Math.max(0.12, 1 - distance * 0.3);
              const active = index === activeIndex;

              return (
                <button
                  key={service.name}
                  type="button"
                  data-service-name
                  className={`absolute left-0 top-1/2 flex w-full items-center gap-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400 ${
                    active ? 'text-brand-600' : 'text-slate-500 hover:text-slate-800'
                  }`}
                  style={{
                    transform: `translate3d(${x}px, calc(-50% + ${delta * 56}px), 0) scale(${scale})`,
                    opacity,
                    zIndex: 10 - Math.round(distance),
                  }}
                  aria-current={active ? 'true' : undefined}
                  onClick={() => {
                    if (suppressClickRef.current) {
                      suppressClickRef.current = false;
                      return;
                    }
                    selectService(index);
                  }}
                >
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full transition-all ${
                      active
                        ? 'scale-100 bg-brand-500 shadow-[0_0_16px_rgba(0,165,165,0.65)]'
                        : 'scale-75 bg-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="font-display text-xl font-bold tracking-tight lg:text-2xl">
                    {service.name}
                  </span>
                  {active && (
                    <span
                      className="ml-auto h-8 w-1 rounded-full bg-brand-500"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {reducedMotion ? (
            <div
              ref={flatTrackRef}
              className="flex h-[460px] snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              aria-roledescription="carousel"
              onScroll={(event) => {
                const track = event.currentTarget;
                if (!track.clientWidth) return;
                const position = Math.round(track.scrollLeft / track.clientWidth);
                currentPosRef.current = position;
                targetPosRef.current = position;
                setCurrentPos(position);
                setTargetPos(position);
              }}
            >
              {SERVICES.map((service, index) => (
                <div
                  key={service.name}
                  className="flex h-full w-full shrink-0 snap-center items-center justify-center px-1"
                >
                  <article
                    className={`relative flex h-[410px] w-full max-w-[340px] flex-col overflow-hidden rounded-3xl border p-6 shadow-2xl shadow-slate-900/10 sm:p-8 ${
                      index === activeIndex
                        ? 'border-brand-400/50 bg-white'
                        : 'border-ink-700/60 bg-white/80'
                    }`}
                    aria-roledescription="slide"
                    aria-label={`${index + 1} of ${serviceCount}: ${service.name}`}
                    aria-current={index === activeIndex ? 'true' : undefined}
                    aria-hidden={index !== activeIndex}
                  >
                    <ServiceCardContent
                      service={service}
                      index={index}
                      active={index === activeIndex}
                      hrefTabIndex={index === activeIndex ? 0 : -1}
                    />
                  </article>
                </div>
              ))}
            </div>
          ) : (
            <div
              ref={stageRef}
              className={`relative h-[460px] w-full touch-none overflow-hidden [perspective:1400px] ${
                dragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
              onPointerDown={(event) => handlePointerDown(event, 'x')}
              onPointerMove={handlePointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
            >
              <div
                className="absolute inset-0"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {SERVICES.map((service, index) => {
                  const delta = infiniteLoop
                    ? shortestDelta(index, currentPos, serviceCount)
                    : index - currentPos;
                  const theta = delta * STEP_ANGLE;
                  const cosine = Math.cos(theta);
                  const hidden = cosine < -0.1;
                  const x = Math.sin(theta) * radiusX;
                  const z = (cosine - 1) * radiusZ;
                  const rotateY = theta * (180 / Math.PI) * 0.85;
                  const scale = Math.max(0.74, 1 - Math.abs(delta) * 0.11);
                  const opacity = hidden
                    ? 0
                    : Math.max(0.16, 1 - Math.abs(delta) * 0.24);
                  const active = index === activeIndex;

                  return (
                    <article
                      key={service.name}
                      className={`absolute left-1/2 top-1/2 flex h-[410px] flex-col overflow-hidden rounded-3xl border p-6 shadow-2xl sm:p-8 ${
                        active
                          ? 'border-brand-400/50 bg-white shadow-brand-500/15'
                          : 'border-ink-700/60 bg-white shadow-slate-900/10'
                      }`}
                      style={{
                        width: `${cardWidth}px`,
                        marginLeft: `${-cardWidth / 2}px`,
                        marginTop: `${-CARD_HEIGHT / 2}px`,
                        transform: `translate3d(${x}px, 0, ${z + (active ? 96 : 0)}px) rotateY(${rotateY}deg) scale(${scale})`,
                        transformStyle: 'preserve-3d',
                        opacity,
                        filter: active ? 'none' : `blur(${Math.min(3, Math.abs(delta) * 0.8)}px)`,
                        zIndex: Math.round(cosine * 100),
                        pointerEvents: hidden ? 'none' : 'auto',
                      }}
                      aria-roledescription="slide"
                      aria-label={`${index + 1} of ${serviceCount}: ${service.name}`}
                      aria-current={active ? 'true' : undefined}
                      aria-hidden={hidden}
                      onClick={() => {
                        if (suppressClickRef.current) {
                          suppressClickRef.current = false;
                          return;
                        }
                        if (!active) selectService(index);
                      }}
                    >
                      <div className={active ? 'contents' : 'pointer-events-none contents'}>
                        <ServiceCardContent
                          service={service}
                          index={index}
                          active={active}
                          hrefTabIndex={active ? 0 : -1}
                        />
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-center gap-5">
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-700/60 bg-white/70 text-slate-700 transition hover:border-brand-400/50 hover:text-brand-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
          aria-label="Previous service"
          onClick={() => step(-1)}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2" role="group" aria-label="Choose a service">
          {SERVICES.map((service, index) => (
            <button
              key={service.name}
              type="button"
              className={`h-2.5 rounded-full transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400 ${
                index === activeIndex
                  ? 'w-7 bg-brand-500'
                  : 'w-2.5 bg-slate-300 hover:bg-brand-300'
              }`}
              aria-label={`Go to ${service.name}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              onClick={() => selectService(index)}
            />
          ))}
        </div>

        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-700/60 bg-white/70 text-slate-700 transition hover:border-brand-400/50 hover:text-brand-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
          aria-label="Next service"
          onClick={() => step(1)}
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </Section>
  );
}

interface ServiceCardContentProps {
  service: Service;
  index: number;
  active: boolean;
  hrefTabIndex: number;
}

function ServiceCardContent({
  service,
  index,
  active,
  hrefTabIndex,
}: ServiceCardContentProps) {
  return (
    <>
      <div className="flex items-center justify-between">
        <span className="rounded-full border border-brand-400/25 bg-brand-500/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-brand-600">
          SERVICE {String(index + 1).padStart(2, '0')}
        </span>
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-brand-400/25 bg-gradient-to-br from-brand-500/15 to-brand-600/5 text-brand-600">
          <service.icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>

      <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-slate-900">
        {service.name}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        {service.description}
      </p>

      <ul className="mt-5 space-y-2">
        {service.deliverables.map((deliverable) => (
          <li
            key={deliverable}
            className="flex items-center gap-2 text-xs font-medium text-slate-600"
          >
            <Check className="h-3.5 w-3.5 shrink-0 text-brand-600" aria-hidden="true" />
            {deliverable}
          </li>
        ))}
      </ul>

      <a
        href={service.href}
        tabIndex={hrefTabIndex}
        aria-hidden={!active}
        className="group mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-brand-700 transition-colors hover:text-brand-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-400"
      >
        Explore Service
        <ArrowUpRight
          className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </a>
    </>
  );
}
