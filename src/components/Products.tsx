import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Reveal } from './Reveal';
import { Section } from './Section';

interface Product {
  name: string;
  url: string;
  description: string;
  logo: string;
  logoClassName: string;
  accent: string;
  accentSoft: string;
  tag: string;
  highlight: string;
  desktopImage: string;
  fallbackDesktopImage?: string;
  mobileImage: string;
}

interface ProductsProps {
  infiniteLoop?: boolean;
  autoPlayMs?: number;
}

const PRODUCTS: Product[] = [
  {
    name: 'Nestni',
    url: 'https://nestni.com',
    description:
      'Manage property operations, tenant relationships, and rental workflows in one streamlined platform.',
    logo: '/nestni.png',
    logoClassName: 'h-6 w-6',
    accent: '#008f83',
    accentSoft: 'rgba(0, 143, 131, 0.12)',
    tag: 'PropTech',
    highlight: 'Property operations, simplified',
    desktopImage: '/nestniDesktop.png',
    mobileImage: '/nestniMobile.png',
  },
  {
    name: 'ConnectRTC',
    url: 'https://connectrtc.com',
    description:
      'Real-time communication and connectivity solutions designed to keep people and teams connected.',
    logo: '/connectRTC.png',
    logoClassName: 'h-6 w-6',
    accent: '#5b4fe8',
    accentSoft: 'rgba(91, 79, 232, 0.12)',
    tag: 'Real-Time Communication',
    highlight: 'Built for real-time connection',
    desktopImage: '/connectRTCDesktop.png',
    mobileImage: '/connectRTCMobile.png',
  },
  {
    name: 'FXBotify',
    url: 'https://fxbotify.com',
    description:
      'Forex trading automation and technology designed to support more consistent trading workflows.',
    logo: '/fxbot.png',
    logoClassName: 'h-4 w-10',
    accent: '#10b981',
    accentSoft: 'rgba(16, 185, 129, 0.12)',
    tag: 'Trading Automation',
    highlight: 'Smarter trading workflows',
    desktopImage: '/fcBotifyDesktop.png',
    fallbackDesktopImage: '/fxBotifyDesktop.png',
    mobileImage: '/fxBotifyMobile.png',
  },
];

const WHEEL_DELTA_THRESHOLD = 55;
const WHEEL_LOCK_MS = 220;
const TRANSITION_MS = 420;
const DEFAULT_AUTOPLAY_MS = 5200;

function wrapIndex(index: number, length: number) {
  return ((index % length) + length) % length;
}

function isPointInsideWindow(
  clientX: number,
  clientY: number,
  element: HTMLElement | null,
): boolean {
  if (!element) return false;
  const rect = element.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;
  return (
    clientX >= rect.left &&
    clientX <= rect.right &&
    clientY >= rect.top &&
    clientY <= rect.bottom
  );
}

export function Products({
  infiniteLoop = true,
  autoPlayMs = DEFAULT_AUTOPLAY_MS,
}: ProductsProps = {}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const activeIndexRef = useRef(0);
  const nameWindowRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressBarRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const pointerInsideNameWindowRef = useRef(false);
  const pointerInsideCardWindowRef = useRef(false);
  const isTouchHoldingRef = useRef(false);
  const isPausedRef = useRef(false);
  const progressElapsedRef = useRef(0);
  const autoPlayRafRef = useRef<number | null>(null);

  const wheelAccumulatorRef = useRef(0);
  const wheelLockedRef = useRef(false);
  const wheelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const touchHandledRef = useRef(false);

  const productCount = PRODUCTS.length;

  const syncPausedState = useCallback(() => {
    isPausedRef.current =
      pointerInsideNameWindowRef.current ||
      pointerInsideCardWindowRef.current ||
      isTouchHoldingRef.current;
  }, []);

  const syncProgressBarDOM = useCallback((index: number, ratio: number) => {
    const clamped = Math.max(0, Math.min(1, ratio));
    progressBarRefs.current.forEach((bar, idx) => {
      if (!bar) return;
      bar.style.transform = `scaleX(${idx === index ? clamped : 0})`;
    });
  }, []);

  const goToProduct = useCallback(
    (nextRawIndex: number) => {
      const current = activeIndexRef.current;
      const next = infiniteLoop
        ? wrapIndex(nextRawIndex, productCount)
        : Math.max(0, Math.min(productCount - 1, nextRawIndex));

      progressElapsedRef.current = 0;
      syncProgressBarDOM(next, 0);

      if (next === current) return;

      activeIndexRef.current = next;
      setActiveIndex(next);
    },
    [infiniteLoop, productCount, syncProgressBarDOM],
  );

  const stepProduct = useCallback(
    (direction: 1 | -1) => {
      const current = activeIndexRef.current;
      const candidate = current + direction;
      if (!infiniteLoop && (candidate < 0 || candidate >= productCount)) return;
      goToProduct(candidate);
    },
    [goToProduct, infiniteLoop, productCount],
  );

  const setPointerWindow = useCallback(
    (windowName: 'names' | 'cards', inside: boolean) => {
      if (windowName === 'names') {
        pointerInsideNameWindowRef.current = inside;
      } else {
        pointerInsideCardWindowRef.current = inside;
      }
      syncPausedState();
      if (
        !pointerInsideNameWindowRef.current &&
        !pointerInsideCardWindowRef.current
      ) {
        wheelAccumulatorRef.current = 0;
      }
    },
    [syncPausedState],
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener('change', updatePreference);
    return () => mediaQuery.removeEventListener('change', updatePreference);
  }, []);

  // Smooth bottom progress bar + infinite auto-advance loop (pauses on mouse hover or active touch hold)
  useEffect(() => {
    if (reducedMotion || autoPlayMs <= 0) {
      syncProgressBarDOM(activeIndexRef.current, 1);
      return;
    }

    let lastTimestamp: number | null = null;

    const tick = (timestamp: number) => {
      if (lastTimestamp === null) {
        lastTimestamp = timestamp;
      }
      const delta = Math.min(timestamp - lastTimestamp, 64);
      lastTimestamp = timestamp;

      if (!isPausedRef.current) {
        progressElapsedRef.current += delta;
        const ratio = progressElapsedRef.current / autoPlayMs;
        syncProgressBarDOM(activeIndexRef.current, ratio);

        if (progressElapsedRef.current >= autoPlayMs) {
          progressElapsedRef.current = 0;
          stepProduct(1);
        }
      }

      autoPlayRafRef.current = window.requestAnimationFrame(tick);
    };

    autoPlayRafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (autoPlayRafRef.current !== null) {
        window.cancelAnimationFrame(autoPlayRafRef.current);
      }
    };
  }, [autoPlayMs, reducedMotion, stepProduct, syncProgressBarDOM]);

  // Strictly attach non-passive wheel listeners ONLY to the left text window and right card window
  useEffect(() => {
    const nameWindow = nameWindowRef.current;
    const cardWindow = stageRef.current;
    const windows = [nameWindow, cardWindow].filter(
      (el): el is HTMLDivElement => el !== null,
    );
    if (windows.length === 0) return;

    const handleWheel = (event: WheelEvent) => {
      const insideNames =
        pointerInsideNameWindowRef.current ||
        isPointInsideWindow(event.clientX, event.clientY, nameWindow);
      const insideCards =
        pointerInsideCardWindowRef.current ||
        isPointInsideWindow(event.clientX, event.clientY, cardWindow);

      // Outside both windows -> allow normal page scroll
      if (!insideNames && !insideCards) return;

      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (Math.abs(event.deltaY) < 1) return;

      // Infinite back-and-forth wheel scrolling strictly inside either window
      event.preventDefault();

      if (wheelLockedRef.current) return;

      wheelAccumulatorRef.current += event.deltaY;
      if (Math.abs(wheelAccumulatorRef.current) < WHEEL_DELTA_THRESHOLD) return;

      const direction: 1 | -1 = wheelAccumulatorRef.current > 0 ? 1 : -1;
      wheelAccumulatorRef.current = 0;
      wheelLockedRef.current = true;

      stepProduct(direction);

      wheelTimerRef.current = window.setTimeout(() => {
        wheelLockedRef.current = false;
      }, WHEEL_LOCK_MS);
    };

    windows.forEach((el) =>
      el.addEventListener('wheel', handleWheel, { passive: false }),
    );
    return () => {
      windows.forEach((el) => el.removeEventListener('wheel', handleWheel));
    };
  }, [stepProduct]);

  // Touch swipe inside the showcase window on mobile/tablet
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        touchStartRef.current = null;
        return;
      }
      const touch = event.touches[0];
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
      touchHandledRef.current = false;
      isTouchHoldingRef.current = true;
      syncPausedState();
    };

    const handleTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      const start = touchStartRef.current;
      if (!touch || !start || event.touches.length !== 1) return;

      const deltaX = start.x - touch.clientX;
      const deltaY = start.y - touch.clientY;
      const primaryDelta =
        Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;

      if (Math.abs(deltaY) > Math.abs(deltaX)) {
        event.preventDefault();
      }

      if (
        touchHandledRef.current ||
        Math.abs(primaryDelta) < 42 ||
        wheelLockedRef.current
      ) {
        return;
      }

      touchHandledRef.current = true;
      wheelLockedRef.current = true;
      stepProduct(primaryDelta > 0 ? 1 : -1);

      wheelTimerRef.current = window.setTimeout(() => {
        wheelLockedRef.current = false;
      }, WHEEL_LOCK_MS);
    };

    const handleTouchEnd = () => {
      touchStartRef.current = null;
      touchHandledRef.current = false;
      isTouchHoldingRef.current = false;
      syncPausedState();
    };

    stage.addEventListener('touchstart', handleTouchStart, { passive: true });
    stage.addEventListener('touchmove', handleTouchMove, { passive: false });
    stage.addEventListener('touchend', handleTouchEnd, { passive: true });
    stage.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      stage.removeEventListener('touchstart', handleTouchStart);
      stage.removeEventListener('touchmove', handleTouchMove);
      stage.removeEventListener('touchend', handleTouchEnd);
      stage.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [stepProduct, syncPausedState]);

  useEffect(
    () => () => {
      if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
      if (autoPlayRafRef.current !== null) {
        window.cancelAnimationFrame(autoPlayRafRef.current);
      }
    },
    [],
  );

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      stepProduct(1);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      stepProduct(-1);
    }
  };

  const activeProduct = PRODUCTS[activeIndex];
  const maxDepth = productCount - 1;
  const scaleStep = 0.04;

  return (
    <Section id="products" className="overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
      >
        <div className="absolute left-1/2 top-6 h-[28rem] w-[56rem] -translate-x-1/2 rounded-full bg-brand-500/[0.08] blur-3xl" />
      </div>

      <Reveal className="mx-auto max-w-[86rem]">
        <div
          className="overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white p-4 shadow-[0_22px_65px_-24px_rgba(15,23,42,0.1)] sm:p-9 lg:px-11 lg:py-12"
          role="region"
          aria-label="Gavox Global products"
          aria-roledescription="carousel"
          tabIndex={0}
          onKeyDown={handleKeyDown}
        >
          <div className="grid items-center gap-8 lg:grid-cols-[0.36fr_0.64fr] lg:gap-8 xl:gap-10">
            {/* Left Column: Eyebrow, Heading, Accordion Window & CTAs */}
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">
                Our Products
              </p>
              <h2 className="mt-2.5 font-display text-2xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:mt-3 sm:text-3xl lg:text-4xl">
                Products Built to Make a Difference.
              </h2>

              {/* Left Interactive Text / Accordion Window (Wheel-Gated & Mouse-Hover Paused) */}
              <div
                ref={nameWindowRef}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setPointerWindow('names', true);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === 'mouse') setPointerWindow('names', false);
                }}
                className="mt-5 space-y-1.5 sm:mt-6"
                aria-label="Product list"
              >
                {PRODUCTS.map((product, index) => {
                  const isActive = index === activeIndex;

                  return (
                    <div key={product.name} className="min-w-0 rounded-xl">
                      <button
                        type="button"
                        onClick={() => goToProduct(index)}
                        aria-expanded={isActive}
                        aria-current={isActive ? 'true' : undefined}
                        style={
                          isActive
                            ? { backgroundColor: product.accentSoft }
                            : undefined
                        }
                        className={`group relative flex w-full min-w-0 items-center gap-2.5 overflow-hidden rounded-xl px-3 py-2.5 text-left transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500 sm:gap-3 sm:px-3.5 ${
                          isActive
                            ? ''
                            : 'bg-transparent hover:bg-slate-100/90'
                        }`}
                      >
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200/80 bg-white sm:h-9 sm:w-9"
                          aria-hidden="true"
                        >
                          <img
                            src={product.logo}
                            alt=""
                            className={`object-contain ${product.logoClassName}`}
                          />
                        </span>

                        <span className="truncate font-display text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                          {product.name}
                        </span>

                        <span
                          style={
                            isActive
                              ? {
                                  backgroundColor: product.accentSoft,
                                  color: product.accent,
                                }
                              : undefined
                          }
                          className={`ml-auto max-w-[46%] shrink-0 truncate rounded-full px-2 py-0.5 text-[10px] font-semibold transition-opacity duration-200 sm:max-w-none sm:px-2.5 sm:text-[11px] ${
                            isActive
                              ? 'opacity-100'
                              : 'text-slate-400 opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          {product.tag}
                        </span>

                        {/* Animated bottom progress bar */}
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-x-3 bottom-0 h-[2.5px] overflow-hidden rounded-full transition-opacity duration-200 sm:inset-x-3.5 ${
                            isActive ? 'opacity-100' : 'opacity-0'
                          }`}
                          style={{
                            backgroundColor: product.accentSoft,
                          }}
                        >
                          <span
                            ref={(el) => {
                              progressBarRefs.current[index] = el;
                            }}
                            className="block h-full w-full origin-left bg-brand-600"
                            style={{
                              transform: 'scaleX(0)',
                              backgroundColor: product.accent,
                            }}
                          />
                        </span>
                      </button>

                      {/* Uniform height drawer tuned per breakpoint so tablets have no excess gap */}
                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                          isActive
                            ? 'grid-rows-[1fr] opacity-100'
                            : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="flex h-[5.75rem] items-start pl-3 pr-2 pt-2 sm:h-[3.75rem] sm:pl-[3.25rem] sm:pr-2.5 lg:h-[5.25rem]">
                            <p className="line-clamp-4 text-justify text-sm leading-snug text-slate-600">
                              <strong className="font-semibold text-slate-900">
                                {product.highlight}.
                              </strong>{' '}
                              {product.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Uniformly aligned Bottom Action Buttons */}
              <div className="mt-5 flex flex-nowrap items-center gap-2 sm:mt-6 sm:gap-3">
                <a
                  href={activeProduct.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ backgroundColor: activeProduct.accent }}
                  className="group inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-xs font-semibold text-white shadow-md transition-all hover:brightness-90 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 sm:flex-initial sm:gap-2.5 sm:px-5 sm:py-3 sm:text-sm"
                >
                  <span>Explore {activeProduct.name}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 sm:h-4 sm:w-4"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href="#contact"
                  className="inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 sm:flex-initial sm:px-5 sm:py-3 sm:text-sm"
                >
                  Request a Demo
                </a>
              </div>
            </div>

            {/* Right Column: Straight Large Desktop + Lower Mobile Tucked Slightly Over Right Edge (Wheel-Gated & Mouse-Hover Paused) */}
            <div
              ref={stageRef}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setPointerWindow('cards', true);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') setPointerWindow('cards', false);
              }}
              className="relative flex w-full min-w-0 select-none items-center justify-center py-2 sm:py-6"
              aria-label="Product showcase; scroll or click a product tab to switch products"
            >
              {/* Soft radial ambient glow behind the devices */}
              <div
                className="pointer-events-none absolute right-6 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full blur-3xl sm:h-96 sm:w-96"
                aria-hidden="true"
                style={{
                  background: `radial-gradient(circle, ${activeProduct.accent} 0%, transparent 70%)`,
                  opacity: 0.18,
                }}
              />

              {/* Straight Stage */}
              <div
                className="relative w-full max-w-[52rem] [--step-x:18px] [--step-y:-26px] sm:[--step-x:26px] sm:[--step-y:-30px]"
                style={
                  {
                    '--max-depth': maxDepth,
                    '--back-scale': 1 - maxDepth * scaleStep,
                  } as CSSProperties
                }
              >
                {/* Top Pill Bar: Centered Active Capsule on Mobile, Full Stack Row on sm+ */}
                <div className="relative z-30 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <div
                    className="inline-flex h-8 items-center gap-2.5 rounded-full border bg-white px-3.5 shadow-sm"
                    style={{
                      backgroundColor: activeProduct.accentSoft,
                      borderColor: activeProduct.accent,
                    }}
                  >
                    <span
                      className="flex shrink-0 items-center justify-center"
                      aria-hidden="true"
                    >
                      <img
                        src={activeProduct.logo}
                        alt=""
                        className={`object-contain ${activeProduct.logoClassName}`}
                      />
                    </span>
                    <span
                      className="font-display text-xs font-bold tracking-tight sm:text-[13px]"
                      style={{ color: activeProduct.accent }}
                    >
                      {activeProduct.name}
                    </span>
                    <a
                      href={activeProduct.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${activeProduct.name} in a new tab`}
                      className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded text-slate-400 transition-colors hover:text-brand-600"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  {PRODUCTS.map((product, index) => {
                    if (index === activeIndex) return null;
                    const depth = wrapIndex(index - activeIndex, productCount);
                    return (
                      <button
                        key={product.name}
                        type="button"
                        onClick={() => goToProduct(index)}
                        style={{
                          opacity: depth === 1 ? 0.72 : 0.48,
                          backgroundColor: product.accentSoft,
                          borderColor: product.accent,
                          transition: reducedMotion
                            ? 'none'
                            : `transform ${TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity 250ms ease`,
                        }}
                        className="hidden h-7 cursor-pointer items-center gap-2 rounded-full border px-3 text-left shadow-sm transition-colors hover:brightness-95 sm:inline-flex"
                      >
                        <span
                          className="flex shrink-0 items-center justify-center"
                          aria-hidden="true"
                        >
                          <img
                            src={product.logo}
                            alt=""
                            className={`object-contain ${product.logoClassName}`}
                          />
                        </span>
                        <span
                          className="font-display text-xs font-semibold tracking-tight"
                          style={{ color: product.accent }}
                        >
                          {product.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Locked-in-Place Straight Desktop + Mobile Showcase (Flush Left, Contained Bottom on Mobile/Tablet/Desktop) */}
                <div className="relative z-20 mt-3 pb-[26%] sm:mt-2.5 sm:pb-[24%] lg:pb-[20%]">
                  {/* Straight Large Desktop Laptop */}
                  <div className="w-[82%]">
                    <div className="overflow-hidden rounded-t-[12px] border-[3.5px] border-b-0 border-slate-900 bg-white shadow-[0_20px_42px_-12px_rgba(15,23,42,0.34)] sm:rounded-t-[14px] sm:border-[4px] sm:border-b-0">
                      <div
                        className="flex h-[5px] items-center justify-center bg-slate-900 sm:h-[6px]"
                        aria-hidden="true"
                      >
                        <span className="h-[2.5px] w-[2.5px] rounded-full bg-slate-600" />
                      </div>

                      <div className="relative w-full overflow-hidden rounded-t-[2px] bg-white">
                        {PRODUCTS.map((product, index) => (
                          <img
                            key={product.name}
                            src={product.desktopImage}
                            alt={`${product.name} desktop interface`}
                            className={`block h-auto w-full object-left-top ${
                              index === activeIndex
                                ? 'relative z-10 opacity-100'
                                : 'pointer-events-none absolute inset-0 z-0 opacity-0'
                            }`}
                            draggable={false}
                            onError={(e) => {
                              if (
                                product.fallbackDesktopImage &&
                                !e.currentTarget.src.endsWith(
                                  product.fallbackDesktopImage,
                                )
                              ) {
                                e.currentTarget.src =
                                  product.fallbackDesktopImage;
                              }
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Metallic Laptop Base Lip */}
                    <div
                      className="relative -ml-[2.5%] h-[7px] w-[104.5%] rounded-b-[10px] rounded-t-[2px] border-t border-white/90 bg-gradient-to-r from-slate-300 via-slate-100 to-slate-300 shadow-[0_10px_18px_-5px_rgba(15,23,42,0.3)] sm:h-[9px]"
                      aria-hidden="true"
                    >
                      <div className="mx-auto h-[2.5px] w-10 rounded-b-md bg-slate-400/90 sm:w-14" />
                    </div>
                  </div>

                  {/* Straight Mobile Phone — pre-mounted images for instant switching */}
                  <div
                    className="absolute z-20 w-[24%] sm:w-[23%]"
                    style={{
                      top: '28%',
                      left: '72%',
                    }}
                  >
                    <div className="rounded-[1rem] bg-slate-900 p-[2.5px] shadow-[0_22px_40px_-8px_rgba(15,23,42,0.44)] ring-[1.5px] ring-slate-300/90 sm:rounded-[1.3rem] sm:p-[3.5px]">
                      <div className="relative aspect-[9/19.5] w-full overflow-hidden rounded-[0.85rem] bg-white sm:rounded-[1.08rem]">
                        <div
                          className="pointer-events-none absolute left-1/2 top-1.5 z-20 h-1 w-1 -translate-x-1/2 rounded-full bg-slate-950/85 sm:top-2 sm:h-1.5 sm:w-1.5"
                          aria-hidden="true"
                        />
                        {PRODUCTS.map((product, index) => (
                          <img
                            key={product.name}
                            src={product.mobileImage}
                            alt={`${product.name} mobile interface`}
                            className={`absolute inset-0 h-full w-full object-cover object-top ${
                              index === activeIndex
                                ? 'z-10 opacity-100'
                                : 'pointer-events-none z-0 opacity-0'
                            }`}
                            draggable={false}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}