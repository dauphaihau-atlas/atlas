'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/shared/components/ui/input-group';

import {
  buildPaypalUrl,
  PAYPAL_AMOUNT_PRESETS,
  PAYPAL_SUPPORTS_AMOUNT,
} from './support-account';

const MAX_PAYPAL_AMOUNT = 100_000;

export function PaypalPanel() {
  const translate = useTranslations('SupportCoffee');
  const [amountInput, setAmountInput] = useState(
    String(PAYPAL_AMOUNT_PRESETS[1]),
  );

  const amount = Number(amountInput);
  const hasAmount =
    Number.isInteger(amount) && amount > 0 && amount <= MAX_PAYPAL_AMOUNT;
  const url = hasAmount ? buildPaypalUrl(amount) : null;

  return (
    <div className="grid gap-6 sm:grid-cols-[340px_260px] sm:justify-center">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="paypal-amount"
            className="block text-xs font-semibold tracking-wide text-muted-foreground uppercase"
          >
            {translate('paypalAmountLabel')}
          </label>
          {PAYPAL_SUPPORTS_AMOUNT
            ? (
              <div className="flex flex-wrap gap-2">
                {PAYPAL_AMOUNT_PRESETS.map((usd) => {
                  const active = amount === usd;

                  return (
                    <Button
                      key={usd}
                      type="button"
                      size="sm"
                      variant={active ? 'default' : 'outline'}
                      aria-pressed={active}
                      onClick={() => setAmountInput(String(usd))}
                    >
                      {`$${usd}`}
                    </Button>
                  );
                })}
              </div>
            )
            : null}
          {PAYPAL_SUPPORTS_AMOUNT
            ? (
              <InputGroup>
                <InputGroupInput
                  id="paypal-amount"
                  inputMode="numeric"
                  autoComplete="off"
                  value={amountInput}
                  onChange={(event) =>
                    setAmountInput(
                      event.target.value.replace(/\D/g, '').slice(0, 6),
                    )}
                  className="tracking-wide tabular-nums"
                />
                <InputGroupAddon align="inline-end">USD</InputGroupAddon>
              </InputGroup>
            )
            : null}
          <p className="text-xs leading-5 text-muted-foreground">
            {PAYPAL_SUPPORTS_AMOUNT
              ? translate('paypalAmountHint')
              : translate('paypalChooseAmount')}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface p-4">
        <p className="text-sm font-semibold text-foreground">
          {translate('paypalCardTitle')}
        </p>
        {url
          ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={PAYPAL_SUPPORTS_AMOUNT
                ? translate('paypalCtaAmount', { amount: `$${amount}` })
                : translate('paypalCta')}
              className="mt-4 flex h-11 w-full items-center justify-center rounded-sm bg-[#FFC439] transition-colors hover:bg-[#F2BA36] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <Image
                src="/brand/paypal-wordmark.svg"
                alt=""
                aria-hidden
                width={89}
                height={33}
                unoptimized
                className="h-6 w-auto"
              />
            </a>
          )
          : (
            <p className="mt-4 text-xs leading-5 text-muted-foreground">
              {translate('paypalAmountRequired')}
            </p>
          )}
        <div className="mt-4 flex flex-col gap-1 border-t border-border pt-3">
          <p className="text-xs leading-5 text-muted-foreground">
            {translate('paypalOneTime')}
          </p>
          <p className="text-[11px] leading-4 text-muted-foreground">
            {translate('paypalCardNote')}
          </p>
        </div>
      </div>
    </div>
  );
}
