import { useId, useRef, type MouseEvent, type ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import { BrandMark } from './BrandMark';

const BRAND_WORDMARK = 'Gavox Global';

const WORDMARK_TEXT_PROPS = {
  x: 6,
  y: 158,
  textLength: 1188,
  lengthAdjust: 'spacingAndGlyphs',
  fontSize: 188,
  fontWeight: 800,
  letterSpacing: '-0.03em',
} as const;

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Products', href: '#products' },
  { label: 'Contact', href: '#contact' },
];

const SERVICES = [
  'Custom Software Development',
  'MetaTrader EA Development',
  'TradingView & Pine Script Development',
  'Website & Web Application Development',
  'SaaS Product Development',
  'Technology Consulting',
  'Software Maintenance & Support',
];

const PRODUCTS = [
  { name: 'Nestni', href: 'https://nestni.com' },
  { name: 'ConnectRTC', href: 'https://connectrtc.com' },
  { name: 'FXBotify', href: 'https://fxbotify.com' },
];

function FooterColumn({
  title,
  children,
  className = '',
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <h3 className="text-xs font-semibold uppercase tracking-widest text-brand-600 sm:text-sm">
        {title}
      </h3>
      <div className="mt-3 flex flex-col gap-2 sm:mt-4 sm:gap-2.5">{children}</div>
    </div>
  );
}

export function Footer() {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');
  const onLegalPage =
    window.location.pathname === '/privacy-policy' ||
    window.location.pathname === '/terms-of-service';

  const svgRef = useRef<SVGSVGElement>(null);
  const glowFillRef = useRef<SVGRadialGradientElement>(null);
  const glowStrokeRef = useRef<SVGRadialGradientElement>(null);

  const baseFillId = `${uid}-base-fill`;
  const baseStrokeId = `${uid}-base-stroke`;
  const glowFillId = `${uid}-glow-fill`;
  const glowStrokeId = `${uid}-glow-stroke`;
  const fadeMaskGradientId = `${uid}-fade-gradient`;
  const fadeMaskId = `${uid}-fade-mask`;

  function handleWordmarkMouseMove(e: MouseEvent<HTMLDivElement>) {
    const svg = svgRef.current;
    if (!svg) return;

    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const x = ((e.clientX - rect.left) / rect.width) * 1200;
    const y = ((e.clientY - rect.top) / rect.height) * 152;

    glowFillRef.current?.setAttribute('cx', String(x));
    glowFillRef.current?.setAttribute('cy', String(y));
    glowStrokeRef.current?.setAttribute('cx', String(x));
    glowStrokeRef.current?.setAttribute('cy', String(y));
  }

  return (
    <footer className="relative overflow-hidden border-t border-brand-400/20 bg-footer">
      <div className="mx-auto w-full max-w-7xl px-5 pt-9 sm:px-8 sm:pt-14 lg:px-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-7 lg:grid-cols-4 lg:gap-12">
          <div className="col-span-2 lg:order-1 lg:col-span-1 lg:max-w-xs">
            <div className="-translate-x-4">
              <BrandMark size="md" />
            </div>
            <p className="mt-3 text-justify text-sm leading-relaxed text-slate-700 sm:mt-4">
              A technology solutions company delivering software development, financial
              technology, SaaS platforms and technology consulting to businesses worldwide.
            </p>
          </div>

          <div className="flex flex-col gap-7 lg:contents">
            <FooterColumn title="Company" className="lg:order-2 lg:translate-x-8">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={onLegalPage ? `/${link.href}` : link.href}
                  className="text-sm text-slate-700 transition-colors hover:text-brand-300"
                >
                  {link.label}
                </a>
              ))}
            </FooterColumn>

            <FooterColumn title="Products" className="lg:order-4">
              {PRODUCTS.map((product) => (
                <a
                  key={product.name}
                  href={product.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-slate-700 transition-colors hover:text-brand-300"
                >
                  {product.name}
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </FooterColumn>
          </div>

          <FooterColumn title="Services" className="lg:order-3">
            {SERVICES.map((service) => (
              <a
                key={service}
                href={onLegalPage ? '/#services' : '#services'}
                className="text-sm text-slate-700 transition-colors hover:text-brand-300"
              >
                {service}
              </a>
            ))}
          </FooterColumn>
        </div>

        <div className="mt-8 flex flex-col items-start gap-1.5 border-t border-brand-400/20 pt-5 sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-5">
            <p className="text-xs text-slate-600 sm:text-sm">
              &copy; {new Date().getFullYear()} Gavox Global. All rights reserved.
            </p>
            <nav aria-label="Legal" className="flex items-center gap-4">
              <a
                href="/privacy-policy"
                className="text-xs text-slate-600 underline decoration-slate-400/60 underline-offset-4 transition-colors hover:text-brand-300 sm:text-sm"
              >
                Privacy Policy
              </a>
              <a
                href="/terms-of-service"
                className="text-xs text-slate-600 underline decoration-slate-400/60 underline-offset-4 transition-colors hover:text-brand-300 sm:text-sm"
              >
                Terms of Service
              </a>
            </nav>
          </div>
          <p className="mt-2 text-xs font-medium text-brand-600 sm:mt-0 sm:text-sm">
            Engineering Tomorrow&rsquo;s Digital Solutions.
          </p>
        </div>

        {/* Oversized bottom brand wordmark */}
        <div
          onMouseMove={handleWordmarkMouseMove}
          className="group relative mt-6 select-none sm:mt-10"
          aria-hidden="true"
        >
          <svg
            ref={svgRef}
            viewBox="0 0 1200 152"
            className="block h-auto w-full overflow-visible"
          >
            <defs>
              <linearGradient id={baseFillId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="var(--footer-wordmark-start)" />
                <stop offset="60%" stopColor="var(--footer-wordmark-mid)" />
                <stop offset="100%" stopColor="var(--footer-wordmark-end)" />
              </linearGradient>

              <linearGradient id={baseStrokeId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--footer-glow)" stopOpacity="0.2" />
                <stop offset="30%" stopColor="var(--footer-glow-secondary)" stopOpacity="0.34" />
                <stop offset="55%" stopColor="var(--footer-glow-blue)" stopOpacity="0.26" />
                <stop offset="80%" stopColor="var(--footer-glow-green)" stopOpacity="0.32" />
                <stop offset="100%" stopColor="var(--footer-glow)" stopOpacity="0.2" />
              </linearGradient>

              <radialGradient
                id={glowFillId}
                ref={glowFillRef}
                cx="600"
                cy="76"
                r="260"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="var(--footer-glow)" stopOpacity="0.18" />
                <stop offset="100%" stopColor="var(--footer-glow)" stopOpacity="0" />
              </radialGradient>

              <radialGradient
                id={glowStrokeId}
                ref={glowStrokeRef}
                cx="600"
                cy="76"
                r="260"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="var(--footer-glow)" stopOpacity="0.8" />
                <stop offset="45%" stopColor="var(--footer-glow-secondary)" stopOpacity="0.45" />
                <stop offset="100%" stopColor="var(--footer-glow)" stopOpacity="0" />
              </radialGradient>

              <linearGradient id={fadeMaskGradientId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="white" stopOpacity="1" />
                <stop offset="55%" stopColor="white" stopOpacity="0.78" />
                <stop offset="88%" stopColor="white" stopOpacity="0.22" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </linearGradient>

              <mask id={fadeMaskId}>
                <rect
                  x="-20"
                  y="-20"
                  width="1240"
                  height="172"
                  fill={`url(#${fadeMaskGradientId})`}
                />
              </mask>
            </defs>

            <g mask={`url(#${fadeMaskId})`}>
              {/* 1. Base outer stroke */}
              <text
                {...WORDMARK_TEXT_PROPS}
                fill="none"
                stroke={`url(#${baseStrokeId})`}
                strokeWidth="2.8"
                strokeLinejoin="round"
                strokeLinecap="round"
                className="font-sans"
              >
                {BRAND_WORDMARK}
              </text>

              {/* 2. Hover spotlight outer stroke */}
              <text
                {...WORDMARK_TEXT_PROPS}
                fill="none"
                stroke={`url(#${glowStrokeId})`}
                strokeWidth="3.6"
                strokeLinejoin="round"
                strokeLinecap="round"
                className="font-sans opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              >
                {BRAND_WORDMARK}
              </text>

              {/* 3. Opaque gradient fill (knocks out all inner overlapping strokes) */}
              <text
                {...WORDMARK_TEXT_PROPS}
                fill={`url(#${baseFillId})`}
                className="font-sans"
              >
                {BRAND_WORDMARK}
              </text>

              {/* 4. Hover spotlight fill */}
              <text
                {...WORDMARK_TEXT_PROPS}
                fill={`url(#${glowFillId})`}
                className="font-sans opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              >
                {BRAND_WORDMARK}
              </text>
            </g>
          </svg>
        </div>
      </div>
    </footer>
  );
}