import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { BrandMark } from './BrandMark';

type Theme = 'light' | 'dark';
type ThemePreference = 'manual' | 'system';

const THEME_STORAGE_KEY = 'theme-preference';

function readSavedTheme(): Theme | null {
  try {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    return savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : null;
  } catch (error) {
    console.error('Unable to read the saved theme preference.', error);
    return null;
  }
}

function getSystemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getInitialTheme(): Theme {
  const savedTheme = readSavedTheme();
  if (savedTheme) return savedTheme;
  const theme = document.documentElement.dataset.theme;
  if (theme === 'light' || theme === 'dark') return theme;
  return getSystemTheme();
}

function applyTheme(theme: Theme, preference: ThemePreference) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.themePreference = preference;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = `${theme} only`;
  root.style.backgroundColor = theme === 'dark' ? '#081013' : '#f7fbfa';
  if (document.body) document.body.style.colorScheme = `${theme} only`;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#081013' : '#f7fbfa');
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Products', href: '#products' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const hasManualThemePreference = useRef(
    document.documentElement.dataset.themePreference === 'manual' ||
      readSavedTheme() !== null,
  );
  const themePersistenceUnavailable = useRef(false);
  const onLegalPage =
    window.location.pathname === '/privacy-policy' ||
    window.location.pathname === '/terms-of-service';
  const getSectionHref = (href: string) => (onLegalPage ? `/${href}` : href);

  useLayoutEffect(() => {
    applyTheme(theme, hasManualThemePreference.current ? 'manual' : 'system');
  }, [theme]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemThemeChange = (event: MediaQueryListEvent) => {
      if (readSavedTheme()) {
        hasManualThemePreference.current = true;
        return;
      }

      if (themePersistenceUnavailable.current && hasManualThemePreference.current) return;

      hasManualThemePreference.current = false;
      const nextTheme = event.matches ? 'dark' : 'light';
      applyTheme(nextTheme, 'system');
      setTheme(nextTheme);
    };

    const onStorageChange = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY && event.key !== null) return;

      const savedTheme = readSavedTheme();
      if (savedTheme) {
        hasManualThemePreference.current = true;
        themePersistenceUnavailable.current = false;
        applyTheme(savedTheme, 'manual');
        setTheme(savedTheme);
        return;
      }

      hasManualThemePreference.current = false;
      themePersistenceUnavailable.current = false;
      const nextTheme = getSystemTheme();
      applyTheme(nextTheme, 'system');
      setTheme(nextTheme);
    };

    systemTheme.addEventListener('change', onSystemThemeChange);
    window.addEventListener('storage', onStorageChange);
    return () => {
      systemTheme.removeEventListener('change', onSystemThemeChange);
      window.removeEventListener('storage', onStorageChange);
    };
  }, []);

  const themeToggle = (
    <button
      type="button"
      className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-400/30 bg-surface/70 text-brand-600 transition-colors hover:bg-brand-500/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
      onClick={() => {
        const nextTheme = theme === 'light' ? 'dark' : 'light';
        hasManualThemePreference.current = true;
        applyTheme(nextTheme, 'manual');
        setTheme(nextTheme);
        try {
          window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
          themePersistenceUnavailable.current = false;
        } catch (error) {
          themePersistenceUnavailable.current = true;
          console.error('Unable to save the theme preference.', error);
        }
      }}
    >
      {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    </button>
  );

  return (
    <header
      className="sticky top-4 z-50 mx-auto mt-4 w-full max-w-6xl px-4 transition-all duration-300 sm:px-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-0 z-40 h-[36px]"
        style={{
          background: 'transparent',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter:'blur(12px)',
          maskImage: 'linear-gradient(to bottom, black 75%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 75%, transparent 100%)',
        }}
      />
      <nav
        className={`relative z-50 mx-auto flex h-[4.5rem] w-full items-center justify-between rounded-full border border-slate-200/80 bg-surface/70 px-5 shadow-sm shadow-slate-900/5 backdrop-blur-xl transition-all duration-300 sm:px-8 ${
          scrolled || open ? 'bg-surface/75 shadow-md shadow-slate-900/10' : ''
        }`}
      >
        <a
          href={onLegalPage ? '/' : '#home'}
          aria-label="Gavox Global home"
          className="shrink-0"
          onClick={() => setOpen(false)}
        >
          <BrandMark size="lg" />
        </a>

        <div className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={getSectionHref(link.href)}
              className="text-sm font-medium text-slate-700 transition-colors hover:text-slate-950"
            >
              {link.label}
            </a>
          ))}
          <a
            href={getSectionHref('#contact')}
            className="rounded-full bg-gradient-to-r from-brand-500 to-brand-600 px-5 py-2.5 text-sm font-semibold text-brand-foreground shadow-lg shadow-brand-500/25 transition-all hover:-translate-y-0.5 hover:shadow-brand-500/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
          >
            Let&rsquo;s Talk
          </a>
          {themeToggle}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {themeToggle}
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200/80 bg-surface/70 text-slate-800"
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="absolute inset-x-4 top-[calc(100%+0.5rem)] rounded-2xl border border-slate-200/80 bg-surface/95 p-3 shadow-lg shadow-slate-900/10 backdrop-blur-md lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={getSectionHref(link.href)}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-base font-medium text-slate-800 transition-colors hover:bg-slate-100 hover:text-slate-950"
              >
                {link.label}
              </a>
            ))}
            <a
              href={getSectionHref('#contact')}
              onClick={() => setOpen(false)}
              className="mt-3 rounded-full bg-gradient-to-r from-brand-500 to-brand-600 px-5 py-3 text-center text-sm font-semibold text-brand-foreground shadow-lg shadow-brand-500/25"
            >
              Let&rsquo;s Talk
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
