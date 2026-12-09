import { useTranslations } from 'next-intl';

import { cn } from '@/shared/lib/utils';

import {
  REPORT_CATEGORIES,
  type ReportCategory,
  type ReportPlace,
} from './report-issue';

export type ReportScope = 'place' | 'app';

type ScopeSwitchProps = {
  scope: ReportScope;
  onScopeChange: (scope: ReportScope) => void;
};

export function ScopeSwitch({ scope, onScopeChange }: ScopeSwitchProps) {
  const translate = useTranslations('ReportIssue');

  return (
    <fieldset>
      <legend className="sr-only">{translate('scopeLabel')}</legend>
      <div className="inline-flex rounded-lg bg-muted p-[3px] text-xs font-medium">
        {(['place', 'app'] as const).map((value) => (
          <label
            key={value}
            className={cn(
              'cursor-pointer rounded-md px-3 py-1 transition-colors focus-within:ring-[3px] focus-within:ring-ring/50',
              scope === value
                ? 'bg-card text-foreground shadow-sm'
                : 'text-foreground/60 hover:text-foreground',
            )}
          >
            <input
              type="radio"
              name="report-scope"
              value={value}
              checked={scope === value}
              onChange={() => onScopeChange(value)}
              className="sr-only"
            />
            {translate(`scope.${value}`)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

type IncludedDetailsProps = {
  scope: ReportScope;
  place?: ReportPlace;
  datasetVersion?: string;
  locale: string;
};

export function IncludedDetails({
  scope, place, datasetVersion, locale,
}: IncludedDetailsProps) {
  const translate = useTranslations('ReportIssue');
  const scopedPlace = scope === 'place' ? place : undefined;

  return (
    <div className="space-y-1 rounded-xl border border-border px-3 py-2.5 text-xs">
      <p className="text-muted-foreground">{translate('includedLabel')}</p>
      <dl className="space-y-1">
        {scopedPlace
          ? (
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 text-muted-foreground">
                {translate('placeLabel')}
              </dt>
              <dd className="min-w-0 flex-1">
                {scopedPlace.name}
                {' '}
                <span className="font-mono text-muted-foreground">
                  · {scopedPlace.slug}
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
    </div>
  );
}

type CategoryPickerProps = {
  category: ReportCategory;
  onCategoryChange: (category: ReportCategory) => void;
};

export function CategoryPicker({
  category, onCategoryChange,
}: CategoryPickerProps) {
  const translate = useTranslations('ReportIssue');

  return (
    <fieldset className="space-y-1.5">
      <legend className="text-xs text-muted-foreground">
        {translate('categoryLabel')}
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {REPORT_CATEGORIES.map((value) => (
          <label
            key={value}
            className={cn(
              'cursor-pointer rounded-lg border px-3 py-1 text-xs font-medium transition-colors focus-within:ring-[3px] focus-within:ring-ring/50',
              category === value
                ? 'border-foreground bg-card text-foreground'
                : 'border-border text-muted-foreground hover:bg-muted',
            )}
          >
            <input
              type="radio"
              name="report-category"
              value={value}
              checked={category === value}
              onChange={() => onCategoryChange(value)}
              className="sr-only"
            />
            {translate(`categories.${value}`)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
