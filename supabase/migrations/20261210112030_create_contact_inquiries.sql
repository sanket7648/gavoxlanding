/*
# Create contact_inquiries table (single-tenant, no auth)

1. New Tables
- `contact_inquiries` — stores business inquiries submitted through the Gavox Global contact form.
  - `id` (uuid, primary key)
  - `full_name` (text, not null) — name of the person inquiring
  - `email` (text, not null) — reply-to email address
  - `company_name` (text, nullable) — optional company name
  - `service` (text, not null) — the service the inquiry is about (one of the six services)
  - `project_details` (text, not null) — free-form project description
  - `created_at` (timestamp)

2. Security
- Enable RLS on `contact_inquiries`.
- Grant INSERT to `anon` + `authenticated` (public contact form, no sign-in) plus SELECT on own... no,
  inquiries are one-way: visitors can only insert. No SELECT for public — only the site owner reads
  inquiries (via service_role in a dashboard later).
- Add INSERT policy allowing anonymous + authenticated visitors to submit an inquiry.
- No UPDATE or DELETE: submitted inquiries are immutable to the public.

3. Notes
- Single-tenant marketing site, no sign-in, so policies target `anon, authenticated`.
- Only INSERT is exposed; nothing is readable or editable by the public.
*/

CREATE TABLE IF NOT EXISTS contact_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  company_name text,
  service text NOT NULL,
  project_details text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE contact_inquiries ENABLE ROW LEVEL SECURITY;

GRANT INSERT (full_name, email, company_name, service, project_details) ON contact_inquiries TO anon, authenticated;

DROP POLICY IF EXISTS "public_can_submit_inquiry" ON contact_inquiries;
CREATE POLICY "public_can_submit_inquiry"
ON contact_inquiries FOR INSERT
TO anon, authenticated
WITH CHECK (true);