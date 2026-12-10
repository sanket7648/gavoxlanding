import { ExternalLink } from 'lucide-react';
import { BrandMark } from './BrandMark';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Products', href: '#products' },
  { label: 'Contact', href: '#contact' },
];

const SERVICES = [
  'MetaTrader EA Development',
  'Website Development',
  'SaaS Solutions',
  'Consultancy Services',
  'Software Technical Support',
  'TriangleView Indicator Development',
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
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-600">{title}</h3>
      <div className="mt-4 flex flex-col gap-2.5">{children}</div>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="relative border-t border-ink-700/60 bg-white/70">
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:px-12">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:max-w-xs">
            <div className="-translate-x-4">
              <BrandMark size="md" />
            </div>
            <p className="mt-4 text-justify text-sm leading-relaxed text-slate-600">
              A technology solutions company delivering software development, financial
              technology, SaaS platforms and technical consultancy to businesses worldwide.
            </p>
          </div>

          <FooterColumn title="Company" className="lg:translate-x-8">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm text-slate-600 transition-colors hover:text-slate-950"
              >
                {link.label}
              </a>
            ))}
          </FooterColumn>

          <FooterColumn title="Services">
            {SERVICES.map((service) => (
              <a
                key={service}
                href="#services"
                className="text-sm text-slate-600 transition-colors hover:text-slate-950"
              >
                {service}
              </a>
            ))}
          </FooterColumn>

          <FooterColumn title="Products">
            {PRODUCTS.map((product) => (
              <a
                key={product.name}
                href={product.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-slate-600 transition-colors hover:text-slate-950"
              >
                {product.name}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ))}
          </FooterColumn>
        </div>

        <div className="mt-14 flex flex-col items-center gap-3 border-t border-ink-700/60 pt-8 sm:flex-row sm:justify-between">
          <p className="text-sm text-slate-500">
            &copy; {new Date().getFullYear()} Gavox Global. All rights reserved.
          </p>
          <p className="text-sm font-medium text-slate-600">
            Engineering Tomorrow&rsquo;s Digital Solutions.
          </p>
        </div>
      </div>
    </footer>
  );
}
