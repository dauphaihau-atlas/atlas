'use client';

import { Flag } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  useEffect, useRef, useState, type SubmitEvent,
} from 'react';

import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import {
  Field,
  FieldGroup,
  FieldLabel,
} from '@/shared/components/ui/field';
import { Input } from '@/shared/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/shared/components/ui/sheet';
import { Textarea } from '@/shared/components/ui/textarea';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';

import { useDataVersion } from '@/domains/places';

import { useDesktopViewport } from '../../use-desktop-viewport';

import {
  CategoryPicker,
  IncludedDetails,
  ScopeSwitch,
  type ReportScope,
} from './report-issue-fields';
import {
  buildReportMailto,
  buildReportText,
  readReportEmail,
  type ReportCategory,
  type ReportPlace,
} from './report-issue';

const triggerClassName =
  'inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none';

const MESSAGE_LIMIT = 1000;

type ReportIssueDialogProps = {
  place?: ReportPlace;
};

export function ReportIssueDialog({ place }: ReportIssueDialogProps) {
  const translate = useTranslations('ReportIssue');
  const headerTranslate = useTranslations('Header');
  const locale = useLocale();
  const datasetVersion = useDataVersion();
  const email = readReportEmail();
  const isDesktopViewport = useDesktopViewport();
  const [scope, setScope] = useState<ReportScope | null>(null);
  const [category, setCategory] = useState<ReportCategory | null>(null);
  const [replyTo, setReplyTo] = useState('');
  const [message, setMessage] = useState('');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copyTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => {
    window.clearTimeout(copyTimer.current);
  }, []);

  const activeScope: ReportScope = place ? scope ?? 'place' : 'app';
  const activeCategory: ReportCategory = category ?? (place ? 'data-error' : 'other');
  const canCopy = message.trim().length > 0;
  const canEmail = canCopy && replyTo.trim().length > 0;

  function buildDraft() {
    return {
      category: activeCategory,
      message: message.trim(),
      replyTo: replyTo.trim(),
      locale,
      url: window.location.href,
      place: activeScope === 'place' ? place : undefined,
      datasetVersion,
    };
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildReportText(buildDraft()));
      setCopyState('copied');
    }
    catch {
      setCopyState('failed');
    }

    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopyState('idle'), 2000);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (email && canEmail) {
      window.location.href = buildReportMailto({ ...buildDraft(), email });
    }
  }

  const trigger = (
    <button
      type="button"
      aria-label={headerTranslate('reportIssue')}
      className={triggerClassName}
    >
      <Flag aria-hidden className="size-4 shrink-0" />
    </button>
  );

  const body = (
    <form onSubmit={handleSubmit}>
      <FieldGroup className="gap-4">
        {place
          ? (
            <ScopeSwitch
              scope={activeScope}
              onScopeChange={setScope}
            />
          )
          : null}

        <IncludedDetails
          scope={activeScope}
          place={place}
          datasetVersion={datasetVersion}
          locale={locale}
        />

        <CategoryPicker
          category={activeCategory}
          onCategoryChange={setCategory}
        />

        <Field className="gap-1.5">
          <FieldLabel htmlFor="report-email">
            {translate('emailLabel')}
            <span className="font-normal text-muted-foreground">
              ({translate('optional')})
            </span>
          </FieldLabel>
          <Input
            id="report-email"
            type="email"
            autoComplete="email"
            value={replyTo}
            placeholder={translate('emailPlaceholder')}
            onChange={(event) => setReplyTo(event.target.value)}
          />
        </Field>

        <Field className="gap-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <FieldLabel htmlFor="report-message">
              {translate('messageLabel')}
            </FieldLabel>
            <span className="text-[11px] text-muted-foreground" aria-hidden>
              {message.length}
              {' / '}
              {MESSAGE_LIMIT}
            </span>
          </div>
          <Textarea
            id="report-message"
            required
            rows={4}
            maxLength={MESSAGE_LIMIT}
            value={message}
            placeholder={translate('messagePlaceholder')}
            onChange={(event) => setMessage(event.target.value)}
          />
        </Field>

        <div className="flex flex-col gap-2">
          {email
            ? (
              <p className="text-[11px] text-muted-foreground">
                {translate('footerHint')}
              </p>
            )
            : null}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
            <Button
              type="button"
              variant={email ? 'outline' : 'default'}
              disabled={!canCopy}
              onClick={handleCopy}
            >
              <span aria-live="polite">
                {copyState === 'copied'
                  ? translate('copied')
                  : translate('copyReport')}
              </span>
            </Button>
            {email
              ? (
                <Button type="submit" disabled={!canEmail}>
                  {translate('openEmail')}
                </Button>
              )
              : null}
          </div>
        </div>

        {copyState === 'failed'
          ? (
            <p role="alert" className="text-xs text-destructive">
              {translate('copyFailed')}
            </p>
          )
          : null}
      </FieldGroup>
    </form>
  );

  if (!isDesktopViewport) {
    return (
      <Sheet>
        <Tooltip>
          <TooltipTrigger render={<SheetTrigger render={trigger} />} />
          <TooltipContent>{headerTranslate('reportIssue')}</TooltipContent>
        </Tooltip>
        <SheetContent
          side="bottom"
          className="max-h-[90svh] overflow-y-auto rounded-t-xl"
        >
          <SheetHeader className="pb-0">
            <SheetTitle>{translate('title')}</SheetTitle>
            <SheetDescription>{translate('description')}</SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-4">{body}</div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog>
      <Tooltip>
        <TooltipTrigger render={<DialogTrigger render={trigger} />} />
        <TooltipContent>{headerTranslate('reportIssue')}</TooltipContent>
      </Tooltip>
      <DialogContent className="top-[10vh] max-h-[calc(100svh-8rem)] translate-y-0 overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{translate('title')}</DialogTitle>
          <DialogDescription>{translate('description')}</DialogDescription>
        </DialogHeader>
        {body}
      </DialogContent>
    </Dialog>
  );
}
