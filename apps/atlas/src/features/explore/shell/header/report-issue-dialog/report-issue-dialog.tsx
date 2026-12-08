'use client';

import { Flag } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  useEffect, useRef, useState, type SubmitEvent, 
} from 'react';

import { Button } from '@shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@shared/components/ui/dialog';
import { Input } from '@shared/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@shared/components/ui/sheet';
import { Textarea } from '@shared/components/ui/textarea';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@shared/components/ui/tooltip';

import { useDataVersion } from '@/domains/places';
import { Label } from '@/shared/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/shared/ui/tabs';

import { useDesktopViewport } from '../../use-desktop-viewport';

import {
  REPORT_CATEGORIES,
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
  const [category, setCategory] = useState<ReportCategory>('data-error');
  const [replyTo, setReplyTo] = useState('');
  const [message, setMessage] = useState('');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copyTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => {
    window.clearTimeout(copyTimer.current);
  }, []);

  const canSubmit = replyTo.trim().length > 0 && message.trim().length > 0;

  function buildDraft() {
    return {
      category,
      message: message.trim(),
      replyTo: replyTo.trim(),
      locale,
      url: window.location.href,
      place,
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

    if (email) {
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
    <form className="space-y-4" onSubmit={handleSubmit}>
      <dl className="space-y-1 rounded-xl border border-border px-3 py-2.5 text-xs">
        {place
          ? (
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 text-muted-foreground">
                {translate('placeLabel')}
              </dt>
              <dd className="min-w-0 flex-1">
                {place.name}
                {' '}
                <span className="font-mono text-muted-foreground">
                  · {place.slug}
                </span>
              </dd>
            </div>
          )
          : null}
        <div className="flex gap-3">
          <dt className="w-16 shrink-0 text-muted-foreground">
            {translate('datasetLabel')}
          </dt>
          <dd className="font-mono">{datasetVersion ?? '—'}</dd>
        </div>
        <div className="flex gap-3">
          <dt className="w-16 shrink-0 text-muted-foreground">
            {translate('languageLabel')}
          </dt>
          <dd className="font-mono">{locale}</dd>
        </div>
      </dl>

      <div className="space-y-1.5">
        <p className="text-xs text-muted-foreground">
          {translate('categoryLabel')}
        </p>
        <Tabs
          value={category}
          onValueChange={(value) => setCategory(value as ReportCategory)}
          className="gap-4"
        >
          <TabsList
            className="h-auto! flex-wrap"
            aria-label={translate('categoryLabel')}
          >
            {REPORT_CATEGORIES.map((value) => (
              <TabsTrigger
                key={value}
                value={value}
                className="h-7 px-3 data-active:bg-card"
              >
                {translate(`categories.${value}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="report-email">{translate('emailLabel')}</Label>
        <Input
          id="report-email"
          type="email"
          autoComplete="email"
          required
          value={replyTo}
          placeholder={translate('emailPlaceholder')}
          onChange={(event) => setReplyTo(event.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between gap-3">
          <Label htmlFor="report-message">{translate('messageLabel')}</Label>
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
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant={email ? 'outline' : 'default'}
          disabled={!canSubmit}
          onClick={handleCopy}
        >
          {copyState === 'copied'
            ? translate('copied')
            : translate('copyReport')}
        </Button>
        {email
          ? (
            <Button type="submit" disabled={!canSubmit}>
              {translate('openEmail')}
            </Button>
          )
          : null}
      </div>

      {copyState === 'failed'
        ? (
          <p role="alert" className="text-xs text-destructive">
            {translate('copyFailed')}
          </p>
        )
        : null}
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
