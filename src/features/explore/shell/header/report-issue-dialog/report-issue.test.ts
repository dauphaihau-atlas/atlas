import { describe, expect, test } from 'vitest';

import {
  buildReportBody,
  buildReportMailto,
  buildReportSubject,
  buildReportText,
  type ReportDraft,
} from './report-issue';

function makeDraft(overrides: Partial<ReportDraft> = {}): ReportDraft {
  return {
    category: 'data-error',
    message: 'The marker is wrong.',
    replyTo: 'reader@example.com',
    locale: 'en',
    url: 'https://atlas.example/?place=jerusalem',
    place: { slug: 'jerusalem', name: 'Jerusalem' },
    datasetVersion: 'e87cc96a',
    ...overrides,
  };
}

describe('report issue payload', () => {
  test('subject names the category and place', () => {
    expect(buildReportSubject(makeDraft())).toBe(
      '[Atlas] Data error — Jerusalem (jerusalem)',
    );
  });

  test('subject falls back to the app scope without a place', () => {
    expect(buildReportSubject(makeDraft({ place: undefined }))).toBe(
      '[Atlas] Data error — App',
    );
  });

  test('body lists provenance and the reply address', () => {
    const body = buildReportBody(makeDraft());

    expect(body).toContain('Category: Data error');
    expect(body).toContain('Place: Jerusalem (jerusalem)');
    expect(body).toContain('Dataset: e87cc96a');
    expect(body).toContain('Locale: en');
    expect(body).toContain('URL: https://atlas.example/?place=jerusalem');
    expect(body).toContain('Reply to: reader@example.com');
    expect(body).toContain('The marker is wrong.');
  });

  test('body omits the place and version when absent', () => {
    const body = buildReportBody(
      makeDraft({ place: undefined, datasetVersion: undefined }),
    );

    expect(body).not.toContain('Place:');
    expect(body).not.toContain('Dataset:');
    expect(body).toContain('Locale: en');
  });

  test('body omits the reply address when the email is empty', () => {
    const body = buildReportBody(makeDraft({ replyTo: '' }));

    expect(body).not.toContain('Reply to:');
    expect(body).toContain('What\'s wrong:');
  });

  test('mailto encodes subject and body so specials round-trip', () => {
    const draft = makeDraft({ message: 'Am & B #1\nnext line' });
    const mailto = buildReportMailto({ ...draft, email: 'reports@example.com' });
    const query = mailto.slice(mailto.indexOf('?') + 1);
    const params = new URLSearchParams(query);

    expect(mailto.startsWith('mailto:reports@example.com?subject=')).toBe(true);
    expect(params.get('subject')).toBe(buildReportSubject(draft));
    expect(params.get('body')).toBe(buildReportBody(draft));
    expect(params.get('body')).toContain('Am & B #1\nnext line');
  });

  test('copy text includes the subject line', () => {
    const draft = makeDraft();

    expect(buildReportText(draft)).toBe(
      `Subject: ${buildReportSubject(draft)}\n\n${buildReportBody(draft)}`,
    );
  });
});
