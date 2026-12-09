import { useTranslations } from 'next-intl';

import {
  FieldLegend,
  FieldSet,
} from '@/shared/components/ui/field';
import { ToggleGroup, ToggleGroupItem } from '@/shared/components/ui/toggle-group';

import {
  REPORT_CATEGORIES,
  type ReportCategory,
  type ReportPlace,
} from './report-issue';

export type ReportScope = 'place' | 'app';

const SCOPES = ['place', 'app'] as const;

type ScopeSwitchProps = {
  scope: ReportScope;
  onScopeChange: (scope: ReportScope) => void;
};

export function ScopeSwitch({ scope, onScopeChange }: ScopeSwitchProps) {
  const translate = useTranslations('ReportIssue');

  return (
    <FieldSet>
      <FieldLegend className="sr-only">{translate('scopeLabel')}</FieldLegend>
      <ToggleGroup
        value={[scope]}
        spacing={2}
        className="h-8 w-fit gap-0 rounded-lg bg-muted p-[3px] text-muted-foreground"
        onValueChange={(value) => {
          const next = value[0];

          if (next === 'place' || next === 'app') {
            onScopeChange(next);
          }
        }}
      >
        {SCOPES.map((value) => (
          <ToggleGroupItem
            key={value}
            value={value}
            className="h-[calc(100%-1px)] min-w-0 flex-1 rounded-md px-3 py-0.5 text-sm font-medium text-foreground/60 aria-pressed:bg-card aria-pressed:text-foreground"
          >
            {translate(`scope.${value}`)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </FieldSet>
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
    <div className="flex flex-col gap-1 rounded-xl border border-border px-3 py-2.5 text-xs">
      <p className="text-muted-foreground">{translate('includedLabel')}</p>
      <dl className="flex flex-col gap-1">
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

function isReportCategory(value: string | undefined): value is ReportCategory {
  return value !== undefined && REPORT_CATEGORIES.includes(value as ReportCategory);
}

export function CategoryPicker({
  category, onCategoryChange,
}: CategoryPickerProps) {
  const translate = useTranslations('ReportIssue');

  return (
    <FieldSet className="gap-1.5">
      <FieldLegend
        variant="label"
        className="mb-0 text-xs font-normal text-muted-foreground"
      >
        {translate('categoryLabel')}
      </FieldLegend>
      <ToggleGroup
        value={[category]}
        spacing={1.5}
        className="flex-wrap"
        onValueChange={(value) => {
          if (isReportCategory(value[0])) {
            onCategoryChange(value[0]);
          }
        }}
      >
        {REPORT_CATEGORIES.map((value) => (
          <ToggleGroupItem
            key={value}
            value={value}
            className="h-auto min-w-0 rounded-lg border border-border px-3 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-muted-foreground aria-pressed:border-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:hover:bg-card"
          >
            {translate(`categories.${value}`)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </FieldSet>
  );
}
