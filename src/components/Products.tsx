import { useEffect, useRef, useState } from 'react';
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from 'react';
import {
  ArrowUpRight,
  Building2,
  Radio,
  Bot,
  type LucideIcon,
} from 'lucide-react';
import { Reveal } from './Reveal';
import { Section } from './Section';

interface Product {
  name: string;
  url: string;
  description: string;
  icon: LucideIcon;
  tag: string;
  highlight: string;
  logo?: string;
  logoClassName?: string;
}

const PRODUCTS: Product[] = [
  {
    name: 'Nestni',
    url: 'https://nestni.com',
    description:
      'Manage property operations, tenant relationships, and rental workflows in one streamlined platform.',
    icon: Building2,
    tag: 'PropTech',
    highlight: 'Property operations, simplified',
    logo: '/nestni.png',
    logoClassName: 'h-12 w-12',
  },
  {
    name: 'ConnectRTC',
    url: 'https://connectrtc.com',
    description:
      'Real-time communication and connectivity solutions designed to keep people and teams connected.',
    icon: Radio,
    tag: 'Real-Time Communication',
    highlight: 'Built for real-time connection',
  },
  {
    name: 'FXBotify',
    url: 'https://fxbotify.com',
    description:
      'Forex trading automation and technology designed to support more consistent trading workflows.',
    icon: Bot,
    tag: 'Trading Automation',
    highlight: 'Smarter trading workflows',
    logo: '/fxbot.png',
    logoClassName: 'h-12 w-28',
  },
];

const STEP_ANGLE = 0.44;
const WHEEL_DELTA_THRESHOLD = 48;
const WHEEL_LOCK_MS = 140;
const DRAG_PIXELS_PER_STEP = 112;
const INFINITE_LOOP = false;

function wrapIndex(index: number, length: number) {
  return ((index % length) + length) % length;
}

function shortestDelta(index: number, position: number, length: number) {
  return ((((index - position + length / 2) % length) + length) % length) - length / 2;
}

function nearestPosition(index: number, position: number, length: number) {
  return position + shortestDelta(index, position, length);
}

export function Products() {
  const [currentPos, setCurrentPos] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [dragging, setDragging] = useState(false);
  const currentPosRef = useRef(0);
  const targetPosRef = useRef(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const wheelAccumulatorRef = useRef(0);
  const wheelLockedRef = useRef(false);
  const wheelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const touchGestureHandledRef = useRef(false);
  const dragRef = useRef<{
    pointerId: number;
    startY: number;
    startPosition: number;
    lastPosition: number;
    lastTime: number;
    velocity: number;
  } | null>(null);
  const productCount = PRODUCTS.length;

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => setReducedMotion(mediaQuery.matches);
    updateMotionPreference();
    mediaQuery.addEventListener('change', updateMotionPreference);
    return () => mediaQuery.removeEventListener('change', updateMotionPreference);
  }, []);

  useEffect(
    () => () => {
      if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    const section = stageRef.current?.closest('section');
    if (!section) return;

    const handleWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (Math.abs(event.deltaY) < 1) return;

      const direction = event.deltaY > 0 ? 1 : -1;
      const nextPosition = targetPosRef.current + direction;
      const atEnd = nextPosition < 0 || nextPosition > productCount - 1;
      if (atEnd) return;

      event.preventDefault();
      if (wheelLockedRef.current) return;

      wheelAccumulatorRef.current += event.deltaY;
      if (Math.abs(wheelAccumulatorRef.current) < WHEEL_DELTA_THRESHOLD) return;

      wheelAccumulatorRef.current = 0;
      wheelLockedRef.current = true;
      const boundedPosition = Math.max(0, Math.min(productCount - 1, nextPosition));
      targetPosRef.current = boundedPosition;
      currentPosRef.current = boundedPosition;
      setCurrentPos(boundedPosition);
      wheelTimerRef.current = setTimeout(() => {
        wheelLockedRef.current = false;
      }, WHEEL_LOCK_MS);
    };

    section.addEventListener('wheel', handleWheel, { passive: false });
    return () => section.removeEventListener('wheel', handleWheel);
  }, [productCount]);

  useEffect(() => {
    const section = stageRef.current?.closest('section');
    if (!section) return;

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        touchStartRef.current = null;
        return;
      }
      const touch = event.touches[0];
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
      touchGestureHandledRef.current = false;
    };

    const handleTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      const start = touchStartRef.current;
      if (!touch || !start || event.touches.length !== 1) return;

      const deltaX = touch.clientX - start.x;
      const deltaY = start.y - touch.clientY;
      if (Math.abs(deltaY) <= Math.abs(deltaX)) return;

      if (touchGestureHandledRef.current) {
        event.preventDefault();
        return;
      }

      const direction = deltaY > 0 ? 1 : -1;
      const nextPosition = targetPosRef.current + direction;
      if (nextPosition < 0 || nextPosition > productCount - 1) return;

      event.preventDefault();
      if (
        Math.abs(deltaY) < WHEEL_DELTA_THRESHOLD ||
        wheelLockedRef.current
      ) return;

      touchGestureHandledRef.current = true;
      wheelLockedRef.current = true;
      const boundedPosition = Math.max(0, Math.min(productCount - 1, nextPosition));
      targetPosRef.current = boundedPosition;
      currentPosRef.current = boundedPosition;
      setCurrentPos(boundedPosition);
      wheelTimerRef.current = setTimeout(() => {
        wheelLockedRef.current = false;
      }, WHEEL_LOCK_MS);
    };

    const resetTouch = () => {
      touchStartRef.current = null;
      touchGestureHandledRef.current = false;
    };

    section.addEventListener('touchstart', handleTouchStart, { passive: true });
    section.addEventListener('touchmove', handleTouchMove, { passive: false });
    section.addEventListener('touchend', resetTouch, { passive: true });
    section.addEventListener('touchcancel', resetTouch, { passive: true });
    return () => {
      section.removeEventListener('touchstart', handleTouchStart);
      section.removeEventListener('touchmove', handleTouchMove);
      section.removeEventListener('touchend', resetTouch);
      section.removeEventListener('touchcancel', resetTouch);
    };
  }, [productCount]);

  const moveTo = (position: number) => {
    const nextPosition = INFINITE_LOOP
      ? position
      : Math.max(0, Math.min(productCount - 1, position));
    targetPosRef.current = nextPosition;
    currentPosRef.current = nextPosition;
    setCurrentPos(nextPosition);
  };

  const step = (direction: number) => {
    moveTo(targetPosRef.current + direction);
  };

  const selectProduct = (index: number) => {
    moveTo(
      INFINITE_LOOP
        ? nearestPosition(index, targetPosRef.current, productCount)
        : index,
    );
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    if (event.target instanceof Element && event.target.closest('a, button')) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startPosition: targetPosRef.current,
      lastPosition: targetPosRef.current,
      lastTime: performance.now(),
      velocity: 0,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    event.preventDefault();
    const now = performance.now();
    const nextPosition =
      drag.startPosition + (drag.startY - event.clientY) / DRAG_PIXELS_PER_STEP;
    const elapsed = Math.max(now - drag.lastTime, 1);
    drag.velocity = (nextPosition - drag.lastPosition) / elapsed;
    drag.lastPosition = nextPosition;
    drag.lastTime = now;
    moveTo(nextPosition);
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    dragRef.current = null;
    setDragging(false);
    const dragDistance = Math.abs(drag.lastPosition - drag.startPosition);
    const inertia = dragDistance < 0.25
      ? 0
      : Math.max(-0.6, Math.min(0.6, drag.velocity * 100));
    const destination = Math.round(targetPosRef.current + inertia);
    moveTo(destination);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      step(1);
      event.currentTarget.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      step(-1);
      event.currentTarget.focus();
    }
  };

  const activeIndex = wrapIndex(Math.round(currentPos), productCount);

  return (
    <Section id="products" className="min-h-[85vh] overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute left-1/2 top-0 h-[26rem] w-[50rem] -translate-x-1/2 rounded-full bg-brand-500/10 blur-3xl" />
      </div>

      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">
          Our Products
        </p>
        <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Products Built to Make a Difference.
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-slate-600">
          Discover the digital platforms developed and powered by Gavox Global.
        </p>
      </Reveal>

      <div
        className="mt-12"
        role="region"
        aria-label="Gavox Global products"
        aria-roledescription="carousel"
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        <div
          className="relative z-10 mb-6 flex -translate-y-4 justify-center md:hidden"
          role="status"
          aria-label="Current product"
          aria-live="polite"
        >
          <span
            aria-current="true"
            className="rounded-full border border-brand-400 bg-brand-500 px-4 py-2 text-sm font-semibold text-white"
          >
            {PRODUCTS[activeIndex].name}
          </span>
        </div>

        <div className="grid items-center gap-8 md:grid-cols-[0.38fr_0.62fr] md:gap-4 lg:gap-8">
          <div
            className="relative hidden h-[34rem] overflow-hidden md:block"
            aria-label="Product names"
          >
            {PRODUCTS.map((product, index) => {
              const delta = shortestDelta(index, currentPos, productCount);
              const distance = Math.abs(delta);
              const scale = Math.max(0.82, 1 - distance * 0.12);
              const opacity = Math.max(0.16, 1 - distance * 0.58);
              const curveX = Math.sign(delta) * (1 - Math.cos(distance * 0.38)) * 70;
              const isActive = index === activeIndex;

              return (
                <button
                  key={product.name}
                  type="button"
                  onClick={() => selectProduct(index)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`absolute left-0 top-1/2 flex w-full items-center gap-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400 ${
                    isActive ? 'text-brand-600' : 'text-slate-500 hover:text-slate-800'
                  }`}
                  style={{
                    transform: `translate3d(${curveX}px, calc(-50% + ${delta * 84}px), 0) scale(${scale})`,
                    opacity,
                    zIndex: 10 - Math.round(distance),
                  }}
                >
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full transition-all ${
                      isActive ? 'scale-100 bg-brand-500 shadow-[0_0_16px_rgba(0,165,165,0.65)]' : 'scale-75 bg-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="font-display text-2xl font-bold tracking-tight lg:text-3xl">
                    {product.name}
                  </span>
                  {isActive && (
                    <span className="ml-auto h-8 w-1 rounded-full bg-brand-500" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          <div
            ref={stageRef}
            className={`relative h-[32rem] select-none touch-auto [perspective:1200px] md:h-[36rem] ${
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            aria-label="Product cards; scroll, drag, or use the arrow keys to navigate"
          >
            <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[28rem] -translate-y-1/2 rounded-full bg-brand-500/[0.06] blur-3xl" />
            {PRODUCTS.map((product, index) => {
              const delta = shortestDelta(index, currentPos, productCount);
              const distance = Math.abs(delta);
              const theta = delta * STEP_ANGLE;
              const radiusY = 350;
              const y = Math.sin(theta) * radiusY;
              const x = (Math.cos(theta) - 1) * 112;
              const z = (Math.cos(theta) - 1) * 340;
              const rotation = reducedMotion ? 0 : -theta * (180 / Math.PI) * 0.65;
              const scale = Math.max(0.68, 1 - distance * 0.085);
              const opacity = distance > 2.6 ? 0 : Math.max(0.18, 1 - distance * 0.48);
              const isActive = index === activeIndex;
              const Icon = product.icon;

              return (
                <article
                  key={product.name}
                  aria-label={`${product.name}, product ${index + 1} of ${productCount}`}
                  aria-roledescription="slide"
                  aria-current={isActive ? 'true' : undefined}
                  aria-hidden={distance > 2.6}
                  onClick={(event) => {
                    if (event.target instanceof Element && event.target.closest('a')) return;
                    selectProduct(index);
                  }}
                  className={`absolute left-1/2 top-1/2 w-[min(100%,36rem)] overflow-hidden rounded-3xl border bg-white/95 p-6 shadow-2xl shadow-slate-900/10 transition-[border-color,box-shadow] duration-300 sm:p-8 ${
                    isActive
                      ? 'border-brand-400/60 shadow-brand-500/15'
                      : 'border-ink-700/80'
                  }`}
                  style={{
                    transform: `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateX(${rotation}deg) scale(${scale})`,
                    opacity,
                    zIndex: 100 - Math.round(distance * 10),
                    pointerEvents: distance > 2.6 ? 'none' : 'auto',
                    visibility: distance > 2.6 ? 'hidden' : 'visible',
                    transition:
                      reducedMotion || dragging
                        ? 'none'
                        : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease-out',
                  }}
                >
                  <div className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-brand-500/10 blur-3xl" aria-hidden="true" />
                  <div className="relative flex items-start justify-between gap-4">
                    {product.logo ? (
                      <div
                        className={`flex h-16 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white px-2 shadow-sm ${product.logoClassName ?? ''}`}
                        aria-hidden="true"
                      >
                        <img src={product.logo} alt="" className="h-full w-full object-contain" />
                      </div>
                    ) : (
                      <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-brand-400/20 bg-brand-500/10 text-brand-600" aria-hidden="true">
                        <Icon className="h-8 w-8" />
                      </span>
                    )}
                    <span className="rounded-full border border-brand-400/20 bg-brand-500/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-600">
                      {product.tag}
                    </span>
                  </div>

                  <h3 className="relative mt-6 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {product.name}
                  </h3>
                  <p className="relative mt-3 min-h-[3.5rem] max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
                    {product.description}
                  </p>

                  <div className="relative mt-5 flex items-center gap-2 text-sm font-semibold text-brand-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
                    {product.highlight}
                  </div>

                  <a
                    href={product.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={isActive ? 0 : -1}
                    aria-hidden={!isActive}
                    className="group relative mt-7 inline-flex w-full items-center justify-between gap-2 rounded-xl bg-brand-500 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/20 transition-all hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-brand-500/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
                  >
                    <span>Explore {product.name}</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </a>
                </article>
              );
            })}
          </div>
        </div>

      </div>
    </Section>
  );
}
