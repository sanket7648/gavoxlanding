import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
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
  Monitor,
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
    icon: Code2,
    name: 'Custom Software Development',
    description:
      'Build business applications, tailored systems and APIs around your requirements.',
    deliverables: ['Business applications', 'Custom systems', 'API integrations'],
    href: '#contact',
  },
  {
    icon: ChartCandlestick,
    name: 'MetaTrader EA Development',
    description: 'Develop MT4/MT5 Expert Advisors and strategy automation from your specifications.',
    deliverables: ['MT4/MT5', 'Expert Advisors', 'Strategy automation'],
    href: '#contact',
  },
  {
    icon: Sigma,
    name: 'TradingView & Pine Script Development',
    description: 'Create TradingView indicators, strategies, alerts and automation integrations.',
    deliverables: ['Indicators & strategies', 'Alerts', 'Automation integrations'],
    href: '#contact',
  },
  {
    icon: Monitor,
    name: 'Website & Web Application Development',
    description: 'Develop responsive corporate websites, portals and web applications.',
    deliverables: ['Corporate websites', 'Portals', 'Web applications'],
    href: '#contact',
  },
  {
    icon: Cloud,
    name: 'SaaS Product Development',
    description:
      'Plan and build SaaS products with multi-tenant, subscription and cloud architecture considerations.',
    deliverables: ['Multi-tenant platforms', 'Subscriptions', 'Cloud architecture'],
    href: '#contact',
  },
  {
    icon: Briefcase,
    name: 'Technology Consulting',
    description:
      'Get architecture reviews, product planning and technical assessments for technology decisions.',
    deliverables: ['Architecture', 'Product planning', 'Technical assessments'],
    href: '#contact',
  },
  {
    icon: LifeBuoy,
    name: 'Software Maintenance & Support',
    description:
      'Troubleshooting, maintenance and optimization scoped to your agreed support plan.',
    deliverables: ['Troubleshooting', 'Maintenance', 'Optimization'],
    href: '#contact',
  },
];

const WHEEL_DELTA_THRESHOLD = 48;
const WHEEL_LOCK_MS = 140;
const DRAG_PIXELS_PER_STEP = 112;
const STEP_ANGLE = 0.55;

function wrapIndex(index: number, length: number) {
  return ((index % length) + length) % length;
}

function shortestDelta(index: number, position: number, length: number) {
  // Keep each card on its shortest signed path around the circular track.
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
  const [reducedMotion, setReducedMotion] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [mobile, setMobile] = useState(false);
  const currentPosRef = useRef(0);
  const targetPosRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const nameRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const pagerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mobileNameRef = useRef<HTMLSpanElement>(null);
  const interactionRef = useRef<HTMLDivElement>(null);
  const flatTrackRef = useRef<HTMLDivElement>(null);
  const wheelAccumulatorRef = useRef(0);
  const wheelLockedRef = useRef(false);
  const wheelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressClickRef = useRef(false);
  const dragRef = useRef<{
    pointerId: number;
    captureTarget: HTMLElement;
    startCoordinate: number;
    startY: number;
    startPosition: number;
    lastPosition: number;
    lastTime: number;
    velocity: number;
    axis: 'undecided' | 'horizontal' | 'vertical';
  } | null>(null);
  const serviceCount = SERVICES.length;
  const radiusX = mobile ? 210 : 340;
  const radiusZ = mobile ? 160 : 280;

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

  const updateCarouselElements = useCallback((position: number) => {
    if (reducedMotion) return;

    const activeIndex = infiniteLoop
      ? wrapIndex(Math.round(position), serviceCount)
      : Math.max(0, Math.min(serviceCount - 1, Math.round(position)));

    SERVICES.forEach((_, index) => {
      const delta = infiniteLoop
        ? shortestDelta(index, position, serviceCount)
        : index - position;
      const distance = Math.abs(delta);
      const active = index === activeIndex;
      const name = nameRefs.current[index];
      if (name) {
        const x = (1 - Math.cos(delta * 0.35)) * -24;
        const scale = Math.max(0.78, 1 - distance * 0.08);
        const opacity = distance > 3.2 ? 0 : Math.max(0.12, 1 - distance * 0.3);
        name.style.transform =
          `translate3d(${x}px, calc(-50% + ${delta * 76}px), 0) scale(${scale})`;
        name.style.opacity = String(opacity);
        name.style.zIndex = String(10 - Math.round(distance));
        name.setAttribute('aria-current', String(active));
        name.classList.toggle('text-brand-600', active);
        name.classList.toggle('text-slate-500', !active);
        const marker = name.querySelector<HTMLElement>('[data-service-marker]');
        if (marker) {
          marker.classList.toggle('scale-100', active);
          marker.classList.toggle('scale-75', !active);
          marker.classList.toggle('bg-brand-500', active);
          marker.classList.toggle('bg-slate-300', !active);
          marker.classList.toggle(
            'shadow-[0_0_16px_var(--brand-glow)]',
            active,
          );
        }
        const activeBar = name.querySelector<HTMLElement>('[data-service-active]');
        if (activeBar) activeBar.style.opacity = active ? '1' : '0';
      }

      const card = cardRefs.current[index];
      if (!card) return;

      const theta = delta * STEP_ANGLE;
      const cosine = Math.cos(theta);
      const hidden = cosine <= 0 || distance > 3.2;
      const x = Math.sin(theta) * radiusX;
      const z = (cosine - 1) * radiusZ;
      const rotation = theta * (180 / Math.PI) * 0.85;
      const scale = Math.max(0.74, 1 - distance * 0.11);
      const opacity = hidden ? 0 : Math.min(1, cosine);
      const lift = Math.max(0, 1 - distance) * (mobile ? 48 : 96);

      card.style.transform =
        `translate(-50%, -50%) translate3d(${x}px, 0, ${z + lift}px) rotateY(${rotation}deg) scale(${scale})`;
      card.style.opacity = String(opacity);
      card.style.filter = active ? 'none' : 'blur(1px)';
      card.style.zIndex = String(Math.round(cosine * 100));
      card.style.pointerEvents = hidden ? 'none' : 'auto';
      card.setAttribute('aria-hidden', String(hidden));
      card.setAttribute('aria-current', String(active));
      card.classList.toggle('border-brand-400/50', active);
      card.classList.toggle('shadow-brand-500/15', active);
      card.classList.toggle('border-ink-700/60', !active);
      card.classList.toggle('shadow-slate-900/10', !active);
      const content = card.querySelector<HTMLElement>('[data-service-content]');
      if (content) content.classList.toggle('pointer-events-none', !active);
      const link = card.querySelector<HTMLAnchorElement>('a');
      if (link) {
        link.tabIndex = active ? 0 : -1;
        link.setAttribute('aria-hidden', String(!active));
      }

      const pager = pagerRefs.current[index];
      if (pager) {
        pager.setAttribute('aria-current', String(active));
        pager.classList.toggle('w-7', active);
        pager.classList.toggle('bg-brand-500', active);
        pager.classList.toggle('w-2.5', !active);
        pager.classList.toggle('bg-slate-300', !active);
      }
    });
    if (mobileNameRef.current) {
      mobileNameRef.current.textContent = SERVICES[activeIndex].name;
    }
  }, [infiniteLoop, mobile, radiusX, radiusZ, reducedMotion, serviceCount]);
  const updateCarouselElementsRef = useRef(updateCarouselElements);
  updateCarouselElementsRef.current = updateCarouselElements;

  useLayoutEffect(() => {
    updateCarouselElementsRef.current(currentPosRef.current);
  }, [updateCarouselElements]);

  const startAnimation = useCallback(() => {
    if (reducedMotion || rafIdRef.current !== null) return;
    let previousFrameTime: number | null = null;
    const animate = (timestamp: number) => {
      const difference = targetPosRef.current - currentPosRef.current;
      if (Math.abs(difference) < 0.001) {
        currentPosRef.current = targetPosRef.current;
        updateCarouselElementsRef.current(currentPosRef.current);
        const activeIndex = infiniteLoop
          ? wrapIndex(Math.round(currentPosRef.current), serviceCount)
          : Math.max(0, Math.min(serviceCount - 1, Math.round(currentPosRef.current)));
        setCurrentPos(activeIndex);
        rafIdRef.current = null;
        return;
      }

      // One RAF loop owns all interpolated card/list transforms; no CSS transform transitions compete with it.
      const elapsed = previousFrameTime === null
        ? 16.67
        : Math.min(timestamp - previousFrameTime, 50);
      previousFrameTime = timestamp;
      const easing = 1 - Math.pow(0.88, elapsed / 16.67);
      currentPosRef.current += difference * easing;
      updateCarouselElementsRef.current(currentPosRef.current);
      rafIdRef.current = window.requestAnimationFrame(animate);
    };

    rafIdRef.current = window.requestAnimationFrame(animate);
  }, [infiniteLoop, reducedMotion, serviceCount]);

  useEffect(() => {
    if (!reducedMotion) return;
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    currentPosRef.current = targetPosRef.current;
    const activeIndex = infiniteLoop
      ? wrapIndex(Math.round(targetPosRef.current), serviceCount)
      : Math.max(0, Math.min(serviceCount - 1, Math.round(targetPosRef.current)));
    setCurrentPos(activeIndex);
    const track = flatTrackRef.current;
    if (track) {
      track.scrollTo({
        left: targetPosRef.current * track.clientWidth,
        behavior: 'auto',
      });
    }
  }, [infiniteLoop, reducedMotion, serviceCount]);

  useEffect(
    () => () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    },
    [],
  );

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

    if (reducedMotion) {
      currentPosRef.current = nextPosition;
      const activeIndex = infiniteLoop
        ? wrapIndex(Math.round(nextPosition), serviceCount)
        : Math.max(0, Math.min(serviceCount - 1, Math.round(nextPosition)));
      setCurrentPos(activeIndex);
      const track = flatTrackRef.current;
      if (track) {
        track.scrollTo({
          left: nextPosition * track.clientWidth,
          behavior: 'auto',
        });
      }
    } else {
      startAnimation();
    }
  }, [infiniteLoop, reducedMotion, serviceCount, startAnimation]);

  const step = (direction: number) => moveTo(targetPosRef.current + direction);

  const selectService = (index: number) => {
    moveTo(
      infiniteLoop
        ? nearestPosition(index, targetPosRef.current, serviceCount)
        : index,
    );
  };

  useEffect(() => {
    const section = interactionRef.current?.closest('section');
    if (!section) return;

    const handleWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      const delta = event.deltaX;

      const direction = delta > 0 ? 1 : -1;
      const nextPosition = targetPosRef.current + direction;
      const atEnd =
        !infiniteLoop &&
        (nextPosition < 0 || nextPosition > serviceCount - 1);
      if (atEnd && releasePageScrollAtEnds) return;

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

    section.addEventListener('wheel', handleWheel, { passive: true });
    return () => section.removeEventListener('wheel', handleWheel);
  }, [infiniteLoop, moveTo, releasePageScrollAtEnds, serviceCount]);

  const handlePointerDown = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    if (
      event.target instanceof Element &&
      event.target.closest('a, button') &&
      !event.target.closest('[data-service-name]')
    ) return;
    const captureTarget =
      event.target instanceof HTMLElement
        ? event.target.closest<HTMLElement>('[data-service-name]') ??
          event.currentTarget
        : event.currentTarget;
    dragRef.current = {
      pointerId: event.pointerId,
      captureTarget,
      startCoordinate: event.clientX,
      startY: event.clientY,
      startPosition: targetPosRef.current,
      lastPosition: targetPosRef.current,
      lastTime: performance.now(),
      velocity: 0,
      axis: 'undecided',
    };
    suppressClickRef.current = false;
    captureTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - drag.startCoordinate;
    const deltaY = event.clientY - drag.startY;
    if (drag.axis === 'undecided') {
      if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 5) return;
      drag.axis = Math.abs(deltaX) > Math.abs(deltaY) ? 'horizontal' : 'vertical';
      if (drag.axis === 'vertical') {
        suppressClickRef.current = true;
        setDragging(false);
        return;
      }
    }
    if (drag.axis !== 'horizontal') return;

    event.preventDefault();
    const now = performance.now();
    const coordinate = event.clientX;
    const nextPosition =
      drag.startPosition +
      (drag.startCoordinate - coordinate) / DRAG_PIXELS_PER_STEP;
    const elapsed = Math.max(now - drag.lastTime, 1);
    drag.velocity = (nextPosition - drag.lastPosition) / elapsed;
    drag.lastPosition = nextPosition;
    drag.lastTime = now;
    suppressClickRef.current = true;
    moveTo(nextPosition);
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    dragRef.current = null;
    setDragging(false);
    if (drag.axis !== 'horizontal') {
      if (drag.captureTarget.hasPointerCapture(event.pointerId)) {
        drag.captureTarget.releasePointerCapture(event.pointerId);
      }
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
      return;
    }

    const dragDistance = Math.abs(drag.lastPosition - drag.startPosition);
    const inertia = dragDistance < 0.25
      ? 0
      : Math.max(-0.6, Math.min(0.6, drag.velocity * 100));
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

  return (
    <Section id="services" className="overflow-hidden">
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
          Thoughtful technology and expert execution, with support scoped to your project needs.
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
          className="mb-5 flex justify-center md:hidden"
          role="status"
          aria-label="Current service"
          aria-live="polite"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          style={{ touchAction: 'pan-y' }}
        >
          <span
            data-service-name
            aria-current="true"
            className="rounded-full border border-brand-400 bg-brand-500 px-4 py-2 text-sm font-semibold text-brand-foreground"
            ref={mobileNameRef}
          >
            {SERVICES[activeIndex].name}
          </span>
        </div>

        <div className="grid items-center gap-4 md:grid-cols-[minmax(0,0.38fr)_minmax(0,0.62fr)]">
          <div
            className="relative hidden h-[560px] overflow-hidden md:block"
            aria-label="Service names"
          >
            {SERVICES.map((service, index) => {
              const active = index === activeIndex;

              return (
                <button
                  key={service.name}
                  ref={(element) => {
                    nameRefs.current[index] = element;
                  }}
                  type="button"
                  data-service-name
                  className="absolute left-0 top-1/2 flex w-full items-center gap-4 pr-5 text-left text-slate-500 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400 hover:text-slate-800"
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
                    data-service-marker
                    className="h-2.5 w-2.5 shrink-0 scale-75 rounded-full bg-slate-300 transition-all"
                    aria-hidden="true"
                  />
                  <span className="font-display text-lg font-bold tracking-tight xl:text-xl">
                    {service.name}
                  </span>
                  <span
                    data-service-active
                    className="pointer-events-none absolute right-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-full bg-brand-500"
                    style={{ opacity: active ? 1 : 0 }}
                    aria-hidden="true"
                  />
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
                        ? 'border-brand-400/50 bg-surface'
                        : 'border-ink-700/60 bg-surface/80'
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
              className={`relative h-[460px] w-full touch-pan-y overflow-hidden [perspective:1400px] ${
                dragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
            >
              <div
                className="absolute inset-0"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {SERVICES.map((service, index) => {
                  const active = index === activeIndex;

                  return (
                    <article
                      key={service.name}
                      ref={(element) => {
                        cardRefs.current[index] = element;
                      }}
                      className="absolute left-1/2 top-1/2 flex h-[410px] flex-col overflow-hidden rounded-3xl border border-ink-700/60 bg-surface p-6 shadow-2xl shadow-slate-900/10 sm:p-8"
                      style={{
                        width: mobile ? 'min(300px, calc(100vw - 3rem))' : '340px',
                        transformStyle: 'preserve-3d',
                      }}
                      aria-roledescription="slide"
                      aria-label={`${index + 1} of ${serviceCount}: ${service.name}`}
                      aria-current={active ? 'true' : undefined}
                      onClick={() => {
                        if (suppressClickRef.current) {
                          suppressClickRef.current = false;
                          return;
                        }
                        if (!active) selectService(index);
                      }}
                    >
                      <div data-service-content className="contents pointer-events-none">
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
          className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-700/60 bg-surface/70 text-slate-700 transition hover:border-brand-400/50 hover:text-brand-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
          aria-label="Previous service"
          onClick={() => step(-1)}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2" role="group" aria-label="Choose a service">
          {SERVICES.map((service, index) => (
            <button
              key={service.name}
              ref={(element) => {
                pagerRefs.current[index] = element;
              }}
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
          className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-700/60 bg-surface/70 text-slate-700 transition hover:border-brand-400/50 hover:text-brand-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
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
      <p className="mt-2 text-justify text-sm leading-relaxed text-slate-600">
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
