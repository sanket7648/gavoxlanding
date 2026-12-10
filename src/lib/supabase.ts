import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export interface InquiryInput {
  fullName: string;
  email: string;
  companyName: string | null;
  service: string;
  projectDetails: string;
}

/**
 * Integration point: submits a contact inquiry to the `contact_inquiries`
 * table. Swap this function out to wire a different backend (CRM, email
 * service, etc.) without touching the form UI.
 */
export async function submitInquiry(input: InquiryInput): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { error } = await supabase.from('contact_inquiries').insert({
    full_name: input.fullName,
    email: input.email,
    company_name: input.companyName,
    service: input.service,
    project_details: input.projectDetails,
  });

  if (error) {
    throw new Error(error.message);
  }
}
