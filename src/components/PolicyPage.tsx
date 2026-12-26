import { useEffect, useState } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import { ArrowLeft } from 'lucide-react';

interface PolicyPageProps {
  title: string;
  documentPath: string;
}

const markdownComponents: Components = {
  h1: ({ children }) => (
    <h1 className="mb-6 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mb-4 mt-10 border-b border-slate-200 pb-3 text-xl font-bold text-slate-950 first:mt-0 sm:text-2xl">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-3 mt-7 text-lg font-bold text-slate-900">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="mb-4 text-justify text-[15px] leading-7 text-slate-700 sm:text-base">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="mb-5 ml-5 list-disc space-y-2 text-justify text-[15px] leading-7 text-slate-700 marker:text-brand-600 sm:text-base">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-5 ml-5 list-decimal space-y-2 text-justify text-[15px] leading-7 text-slate-700 sm:text-base">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-1 text-justify">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-slate-900">{children}</strong>,
  a: ({ children, href }) => (
    <a
      href={href}
      className="font-medium text-brand-600 underline decoration-brand-600/30 underline-offset-4 hover:text-brand-400"
    >
      {children}
    </a>
  ),
};

export function PolicyPage({ title, documentPath }: PolicyPageProps) {
  const [content, setContent] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    setContent('');
    setError(false);

    fetch(documentPath)
      .then((response) => {
        if (!response.ok) throw new Error(`Unable to load ${documentPath}`);
        return response.text();
      })
      .then((text) => {
        if (active) setContent(text);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
    };
  }, [documentPath]);

  useEffect(() => {
    document.title = `${title} | Gavox Global`;
    window.scrollTo(0, 0);
  }, [title]);

  return (
    <main className="min-h-[70vh] bg-slate-50 px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:px-8">
      <article className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-slate-200/80 bg-surface shadow-xl shadow-slate-900/5">
        <div className="border-b border-slate-200 bg-gradient-to-r from-ink-800 to-ink-900 px-6 py-5 sm:px-10">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-400"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </a>
        </div>

        <div className="px-6 py-8 text-justify sm:px-10 sm:py-10 lg:px-14">
          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              This document could not be loaded. Please try again.
            </p>
          ) : content ? (
            <ReactMarkdown components={markdownComponents}>{content}</ReactMarkdown>
          ) : (
            <p className="text-sm text-slate-500">Loading...</p>
          )}
        </div>
      </article>
    </main>
  );
}
