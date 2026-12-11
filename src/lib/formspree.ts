export interface InquiryInput {
  fullName: string;
  email: string;
  companyName: string | null;
  service: string;
  projectDetails: string;
}

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xbgygdzq';

export async function submitInquiry(input: InquiryInput): Promise<void> {
  const response = await fetch(FORMSPREE_ENDPOINT, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: input.fullName,
      email: input.email,
      company: input.companyName ?? '',
      service: input.service,
      project_details: input.projectDetails,
      _subject: 'New website inquiry',
    }),
  });

  if (!response.ok) {
    throw new Error(`Formspree request failed with status ${response.status}.`);
  }
}
