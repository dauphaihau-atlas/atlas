'use client';

import { Check, Copy } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/shared/components/ui/input-group';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { cn } from '@/shared/lib/utils';

import { buildQrUrl, SUPPORT_ACCOUNT } from './support-account';

const PRESET_AMOUNTS = [25_000, 50_000, 100_000] as const;
const DEFAULT_AMOUNT = 50_000;
const DEFAULT_MEMO = 'Atlas';
const MAX_AMOUNT = 9_999_999_999_999;
const MEMO_LIMIT = 50;
const QR_DEBOUNCE_MS = 450;

function sanitizeMemo(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u031b]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^\s+/, '')
    .slice(0, MEMO_LIMIT);
}

function formatAccountNo(accountNo: string) {
  return accountNo.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatAmount(digits: string) {
  if (!digits) {
    return '';
  }

  return Number(digits).toLocaleString('en-US');
}

export function VietQrPanel() {
  const translate = useTranslations('SupportCoffee');
  const [amountInput, setAmountInput] = useState(String(DEFAULT_AMOUNT));
  const [memo, setMemo] = useState(DEFAULT_MEMO);
  const [qrSrc, setQrSrc] = useState(() =>
    SUPPORT_ACCOUNT ? buildQrUrl(DEFAULT_AMOUNT, DEFAULT_MEMO) : '',
  );
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const amount = Number(amountInput);
  const hasAmount =
    Number.isInteger(amount) && amount > 0 && amount <= MAX_AMOUNT;
  const qrLoaded = loadedSrc === qrSrc;
  const qrFailed = failedSrc === qrSrc;
  const supportAccount = SUPPORT_ACCOUNT;

  useEffect(() => {
    if (!supportAccount || !hasAmount) {
      return;
    }

    const timer = window.setTimeout(() => {
      setQrSrc(buildQrUrl(amount, memo));
    }, QR_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [amount, hasAmount, memo, supportAccount]);

  async function handleCopy() {
    if (!supportAccount) {
      return;
    }

    try {
      await navigator.clipboard.writeText(supportAccount.accountNo);
      setCopied(true);
    }
    catch {
      toast.error(translate('copyFailed'));
    }
  }

  if (!supportAccount) {
    return null;
  }

  return (
    <div className="grid gap-6 sm:grid-cols-[340px_260px] sm:justify-center">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="coffee-amount"
            className="block text-xs font-semibold tracking-wide text-muted-foreground uppercase"
          >
            {translate('amountLabel')}
          </label>
          <div className="flex flex-wrap gap-2">
            {PRESET_AMOUNTS.map((preset) => {
              const active = amount === preset;

              return (
                <Button
                  key={preset}
                  type="button"
                  size="sm"
                  variant={active ? 'default' : 'outline'}
                  aria-pressed={active}
                  onClick={() => setAmountInput(String(preset))}
                >
                  {preset / 1_000}K
                </Button>
              );
            })}
          </div>
          <InputGroup>
            <InputGroupInput
              id="coffee-amount"
              inputMode="numeric"
              autoComplete="off"
              value={formatAmount(amountInput)}
              onChange={(event) =>
                setAmountInput(
                  event.target.value.replace(/\D/g, '').slice(0, 13),
                )}
              className="tracking-wide tabular-nums"
            />
            <InputGroupAddon align="inline-end">VND</InputGroupAddon>
          </InputGroup>
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="coffee-memo"
            className="block text-xs font-semibold tracking-wide text-muted-foreground uppercase"
          >
            {translate('memoLabel')}
          </label>
          <Input
            id="coffee-memo"
            autoComplete="off"
            maxLength={MEMO_LIMIT}
            value={memo}
            onChange={(event) => setMemo(sanitizeMemo(event.target.value))}
          />
          <p className="text-xs leading-5 text-muted-foreground">
            {translate('memoHint')}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface p-4">
        <p className="text-center text-sm font-semibold text-foreground">
          {translate('scanTitle')}
        </p>

        <div className="relative mx-auto mt-3 aspect-square w-full max-w-[216px] overflow-hidden rounded-lg dark:bg-white">
          {hasAmount
            ? (
              <>
                {qrSrc && !qrFailed
                  ? (
                    <Image
                      src={qrSrc}
                      alt={translate('qrAlt')}
                      fill
                      unoptimized
                      sizes="216px"
                      onLoad={() => setLoadedSrc(qrSrc)}
                      onError={() => setFailedSrc(qrSrc)}
                      className={cn(
                        'object-contain transition-opacity mix-blend-multiply dark:mix-blend-normal',
                        qrLoaded ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                  )
                  : null}
                {!qrLoaded && !qrFailed
                  ? <Skeleton className="absolute inset-0 rounded-none" />
                  : null}
                {qrFailed
                  ? (
                    <p className="flex size-full items-center justify-center p-4 text-center text-xs leading-5 text-muted-foreground">
                      {translate('qrError')}
                    </p>
                  )
                  : null}
              </>
            )
            : (
              <p className="flex size-full items-center justify-center p-4 text-center text-xs leading-5 text-muted-foreground">
                {translate('amountRequired')}
              </p>
            )}
        </div>

        <div className="mt-4 flex flex-col gap-1">
          <div className="flex items-center gap-3 pb-1">
            <span aria-hidden className="h-px flex-1 bg-border" />
            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {translate('accountLabel')}
            </p>
            <span aria-hidden className="h-px flex-1 bg-border" />
          </div>
          <p className="text-sm font-medium text-foreground">
            {supportAccount.bankName}
          </p>
          <p className="font-mono text-sm text-foreground select-all">
            {formatAccountNo(supportAccount.accountNo)}
          </p>
          <p className="text-xs leading-5 text-muted-foreground">
            {supportAccount.accountName}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-1 w-full"
            onClick={handleCopy}
          >
            {copied
              ? <Check aria-hidden className="size-3.5" />
              : <Copy aria-hidden className="size-3.5" />}
            {copied ? translate('copied') : translate('copyAccount')}
          </Button>
        </div>
      </div>
    </div>
  );
}
