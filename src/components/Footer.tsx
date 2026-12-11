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
  'TradingView Indicator Development',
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
      <h3 className="text-xs font-semibold uppercase tracking-widest text-[#006d68] sm:text-sm">
        {title}
      </h3>
      <div className="mt-3 flex flex-col gap-2 sm:mt-4 sm:gap-2.5">{children}</div>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="relative border-t border-[#006d68]/15 bg-[#e9f5f4]">
      <div className="mx-auto w-full max-w-7xl px-5 pb-5 pt-9 sm:px-8 sm:pb-6 sm:pt-14 lg:px-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-7 lg:grid-cols-4 lg:gap-12">
          <div className="col-span-2 lg:order-1 lg:col-span-1 lg:max-w-xs">
            <div className="-translate-x-4">
              <BrandMark size="md" />
            </div>
            <p className="mt-3 text-justify text-sm leading-relaxed text-slate-700 sm:mt-4">
              A technology solutions company delivering software development, financial
              technology, SaaS platforms and technical consultancy to businesses worldwide.
            </p>
          </div>

          <div className="flex flex-col gap-7 lg:contents">
            <FooterColumn title="Company" className="lg:order-2 lg:translate-x-8">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm text-slate-700 transition-colors hover:text-[#006d68]"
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
                  className="inline-flex items-center gap-1.5 text-sm text-slate-700 transition-colors hover:text-[#006d68]"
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
                href="#services"
                className="text-sm text-slate-700 transition-colors hover:text-[#006d68]"
              >
                {service}
              </a>
            ))}
          </FooterColumn>
        </div>

        <div className="mt-8 flex flex-col items-start gap-1.5 border-t border-[#006d68]/15 pt-5 sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
          <p className="text-xs text-slate-600 sm:text-sm">
            &copy; {new Date().getFullYear()} Gavox Global. All rights reserved.
          </p>
          <p className="text-xs font-medium text-[#006d68] sm:text-sm">
            Engineering Tomorrow&rsquo;s Digital Solutions.
          </p>
        </div>
      </div>
    </footer>
  );
}