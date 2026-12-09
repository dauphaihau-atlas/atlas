export const REPORT_CATEGORIES = [
  'data-error',
  'broken-link',
  'map-bug',
  'suggestion',
  'other',
] as const;

export type ReportCategory = (typeof REPORT_CATEGORIES)[number];

export type ReportPlace = {
  slug: string;
  name: string;
};

export type ReportDraft = {
  category: ReportCategory;
  message: string;
  replyTo: string;
  locale: string;
  url: string;
  place?: ReportPlace;
  datasetVersion?: string;
};

const CATEGORY_LABELS: Record<ReportCategory, string> = {
  'data-error': 'Data error',
  'broken-link': 'Broken link',
  'map-bug': 'Map bug',
  suggestion: 'Suggestion',
  other: 'Other',
};

export function buildReportSubject(draft: ReportDraft): string {
  const scope = draft.place
    ? `${draft.place.name} (${draft.place.slug})`
    : 'App';

  return `[Atlas] ${CATEGORY_LABELS[draft.category]} — ${scope}`;
}

export function buildReportBody(draft: ReportDraft): string {
  const lines = [`Category: ${CATEGORY_LABELS[draft.category]}`];

  if (draft.place) {
    lines.push(`Place: ${draft.place.name} (${draft.place.slug})`);
  }

  if (draft.datasetVersion) {
    lines.push(`Dataset: ${draft.datasetVersion}`);
  }

  lines.push(`Locale: ${draft.locale}`, `URL: ${draft.url}`);

  if (draft.replyTo) {
    lines.push('', `Reply to: ${draft.replyTo}`);
  }

  lines.push('', 'What\'s wrong:', draft.message);

  return lines.join('\n');
}

export function buildReportText(draft: ReportDraft): string {
  return `Subject: ${buildReportSubject(draft)}\n\n${buildReportBody(draft)}`;
}

export function buildReportMailto(
  draft: ReportDraft & { email: string },
): string {
  const subject = encodeURIComponent(buildReportSubject(draft));
  const body = encodeURIComponent(buildReportBody(draft));

  return `mailto:${draft.email}?subject=${subject}&body=${body}`;
}

// Optional: the dialog falls back to copy-only when the address is unset.
export function readReportEmail(): string | null {
  const value = process.env.NEXT_PUBLIC_REPORT_EMAIL?.trim();

  return value && value.includes('@') ? value : null;
}
