import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { Reveal } from './Reveal';
import { Section } from './Section';
import { submitInquiry } from '../lib/supabase';

const SERVICE_OPTIONS = [
  'MetaTrader EA Development',
  'Website Development',
  'SaaS Solutions',
  'Consultancy Services',
  'Software Technical Support',
  'TriangleView Indicator Development',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormState {
  fullName: string;
  email: string;
  companyName: string;
  service: string;
  projectDetails: string;
}

const INITIAL_STATE: FormState = {
  fullName: '',
  email: '',
  companyName: '',
  service: '',
  projectDetails: '',
};

type Status = 'idle' | 'submitting' | 'success' | 'error';

interface FieldErrors {
  fullName?: string;
  email?: string;
  service?: string;
  projectDetails?: string;
}

function validate(state: FormState): FieldErrors {
  const errors: FieldErrors = {};
  if (!state.fullName.trim()) errors.fullName = 'Please enter your full name.';
  if (!state.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_REGEX.test(state.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!state.service) errors.service = 'Please select a service.';
  if (state.projectDetails.trim().length < 10) {
    errors.projectDetails = 'Please describe your project (at least 10 characters).';
  }
  return errors;
}

interface FieldProps {
  label: string;
  name: keyof FormState;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}

function Field({ label, name, required, error, children }: FieldProps) {
  return (
    <div>
      <label
        htmlFor={`contact-${name}`}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
        {required && <span className="ml-1 text-brand-400" aria-hidden="true">*</span>}
      </label>
      {children}
      {error && (
        <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-red-400">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass = (hasError: boolean) =>
  `w-full rounded-xl border bg-white/80 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 ${
    hasError
      ? 'border-red-500/60 focus:border-red-400 focus:ring-red-500/30'
      : 'border-ink-700/60 focus:border-brand-400/60 focus:ring-brand-500/30'
  }`;

export function Contact() {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState<string | null>(null);

  const setField = (name: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FieldErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const fieldErrors = validate(form);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setStatus('submitting');
    setServerError(null);
    try {
      await submitInquiry({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        companyName: form.companyName.trim() || null,
        service: form.service,
        projectDetails: form.projectDetails.trim(),
      });
      setStatus('success');
      setForm(INITIAL_STATE);
      setErrors({});
    } catch (err) {
      setStatus('error');
      setServerError(
        err instanceof Error
          ? 'Your inquiry could not be sent right now. Please try again shortly.'
          : 'Something went wrong. Please try again shortly.'
      );
    }
  };

  return (
    <Section id="contact" className="overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
      >
        <div className="absolute bottom-0 left-1/2 h-[24rem] w-[52rem] -translate-x-1/2 rounded-full bg-brand-500/8 blur-3xl" />
      </div>

      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">Contact</p>
        <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Have an Idea? Let&rsquo;s Make It Happen.
        </h2>
        <p className="mt-4 text-center text-lg leading-relaxed text-slate-600">
          Whether you&rsquo;re looking to develop a trading solution, build a SaaS product,
          modernize your website, or need expert technology consultancy, Gavox Global is ready
          to help.
        </p>
      </Reveal>

      <div className="mt-14 grid gap-8 lg:grid-cols-5">
        <Reveal className="lg:col-span-3">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="glass rounded-2xl border border-ink-700/60 p-7 shadow-2xl shadow-slate-900/10 sm:p-9"
          >
            {status === 'success' && (
              <div
                role="status"
                className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-emerald-700">Inquiry sent successfully.</p>
                  <p className="mt-1 text-sm text-emerald-700/80">
                    Thank you for reaching out — the Gavox Global team will get back to you shortly.
                  </p>
                </div>
              </div>
            )}

            {status === 'error' && serverError && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-400/10 p-4"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
                <p className="text-sm text-red-700">{serverError}</p>
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full Name" name="fullName" required error={errors.fullName}>
                <input
                  id="contact-fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Jane Doe"
                  value={form.fullName}
                  onChange={(e) => setField('fullName', e.target.value)}
                  aria-invalid={Boolean(errors.fullName)}
                  className={inputClass(Boolean(errors.fullName))}
                />
              </Field>

              <Field label="Email Address" name="email" required error={errors.email}>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="jane@company.com"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  className={inputClass(Boolean(errors.email))}
                />
              </Field>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Company Name" name="companyName">
                <input
                  id="contact-companyName"
                  name="companyName"
                  type="text"
                  autoComplete="organization"
                  placeholder="Company Inc. (optional)"
                  value={form.companyName}
                  onChange={(e) => setField('companyName', e.target.value)}
                  className={inputClass(false)}
                />
              </Field>

              <Field label="Service Interested In" name="service" required error={errors.service}>
                <select
                  id="contact-service"
                  name="service"
                  value={form.service}
                  onChange={(e) => setField('service', e.target.value)}
                  aria-invalid={Boolean(errors.service)}
                  className={`${inputClass(Boolean(errors.service))} appearance-none ${
                    form.service ? 'text-slate-900' : 'text-slate-500'
                  }`}
                >
                  <option value="" disabled className="bg-ink-950">
                    Select a service
                  </option>
                  {SERVICE_OPTIONS.map((service) => (
                    <option key={service} value={service} className="bg-ink-950 text-slate-900">
                      {service}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="mt-5">
              <Field
                label="Project Details"
                name="projectDetails"
                required
                error={errors.projectDetails}
              >
                <textarea
                  id="contact-projectDetails"
                  name="projectDetails"
                  rows={5}
                  placeholder="Tell us about your project, goals, and timeline..."
                  value={form.projectDetails}
                  onChange={(e) => setField('projectDetails', e.target.value)}
                  aria-invalid={Boolean(errors.projectDetails)}
                  className={`${inputClass(Boolean(errors.projectDetails))} resize-y`}
                />
              </Field>
            </div>

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-500 to-brand-600 px-7 py-3.5 text-sm font-semibold text-slate-900 shadow-lg shadow-brand-500/30 transition-all hover:-translate-y-0.5 hover:shadow-brand-500/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto"
            >
              {status === 'submitting' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Submit Inquiry
                </>
              )}
            </button>

            {/* Integration note: inquiries are stored in the site's Supabase
                database (contact_inquiries table). To deliver submissions to an
                email address or CRM instead, replace submitInquiry() in
                src/lib/supabase.ts. */}
          </form>
        </Reveal>

        <Reveal delay={150} className="lg:col-span-2">
          <div className="flex h-full flex-col gap-5">
            <div className="glass rounded-2xl border border-ink-700/60 p-7">
              <h3 className="font-display text-lg font-semibold text-slate-900">Contact Information</h3>
              <p className="mt-2 text-sm text-slate-600">
                Reach out directly — we respond to every business inquiry.
              </p>
              <ul className="mt-6 space-y-5">
                <li className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand-400/20 bg-brand-400/10">
                    <Mail className="h-5 w-5 text-brand-300" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Business Email
                    </p>
                    {/* TODO: replace with the real business email */}
                    <p className="text-sm font-medium text-slate-700">Add business email</p>
                  </div>
                </li>
                <li className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand-400/20 bg-brand-400/10">
                    <Phone className="h-5 w-5 text-brand-300" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Phone Number
                    </p>
                    {/* TODO: replace with the real phone number */}
                    <p className="text-sm font-medium text-slate-700">Add phone number</p>
                  </div>
                </li>
                <li className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand-400/20 bg-brand-400/10">
                    <MapPin className="h-5 w-5 text-brand-300" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Location
                    </p>
                    {/* TODO: replace with the real location */}
                    <p className="text-sm font-medium text-slate-700">Add location</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="glass relative flex-1 overflow-hidden rounded-2xl border border-ink-700/60 p-7">
              <div
                className="section-ring absolute inset-0 opacity-25"
                aria-hidden="true"
              />
              <div className="relative">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Let&rsquo;s Build Together
                </h3>
                <p className="mt-2 text-justify text-sm leading-relaxed text-slate-600">
                  Every engagement starts with a conversation. Share your idea and we&rsquo;ll
                  map the fastest path from concept to a production-ready solution.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
