'use client';

import { Coffee } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/shared/components/ui/sheet';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui/tabs';

import { useDesktopViewport } from '../../use-desktop-viewport';
import { PaypalPanel } from './paypal-panel';
import { PAYPAL_PAYMENT_LINK } from './support-account';
import { VietQrPanel } from './viet-qr-panel';

type PaymentMethod = 'vietqr' | 'paypal';

const triggerClassName =
  'inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none';

export function SupportCoffeeDialog() {
  const translate = useTranslations('SupportCoffee');
  const headerTranslate = useTranslations('Header');
  const locale = useLocale();
  const isDesktopViewport = useDesktopViewport();
  const [open, setOpen] = useState(false);
  const [methodOverride, setMethodOverride] = useState<PaymentMethod | null>(
    null,
  );

  const defaultMethod: PaymentMethod = PAYPAL_PAYMENT_LINK && locale !== 'vi'
    ? 'paypal'
    : 'vietqr';
  const method = PAYPAL_PAYMENT_LINK
    ? methodOverride ?? defaultMethod
    : 'vietqr';

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);

    if (!nextOpen) {
      setMethodOverride(null);
    }
  }

  const trigger = (
    <button
      type="button"
      aria-label={headerTranslate('buyMeCoffee')}
      className={triggerClassName}
    >
      <Coffee aria-hidden className="size-4 shrink-0" />
    </button>
  );

  const body = (
    <Tabs
      value={method}
      onValueChange={(value) => setMethodOverride(value as PaymentMethod)}
      className="gap-4"
    >
      {PAYPAL_PAYMENT_LINK
        ? (
          <TabsList aria-label={translate('methodLabel')}>
            <TabsTrigger value="vietqr" className="px-3 data-active:bg-card">
              {translate('methodVietQr')}
            </TabsTrigger>
            <TabsTrigger value="paypal" className="px-3 data-active:bg-card">
              {translate('methodPaypal')}
            </TabsTrigger>
          </TabsList>
        )
        : null}

      <TabsContent value="vietqr" keepMounted className="sm:min-h-[435px]">
        <VietQrPanel />
      </TabsContent>

      {PAYPAL_PAYMENT_LINK
        ? (
          <TabsContent
            value="paypal"
            keepMounted
            className="sm:min-h-[435px]"
          >
            <PaypalPanel />
          </TabsContent>
        )
        : null}
    </Tabs>
  );

  if (!isDesktopViewport) {
    return (
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <Tooltip>
          <TooltipTrigger render={<SheetTrigger render={trigger} />} />
          <TooltipContent>{headerTranslate('buyMeCoffee')}</TooltipContent>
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
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <Tooltip>
        <TooltipTrigger render={<DialogTrigger render={trigger} />} />
        <TooltipContent>{headerTranslate('buyMeCoffee')}</TooltipContent>
      </Tooltip>
      <DialogContent className="top-[10vh] max-h-[calc(100svh-8rem)] translate-y-0 overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{translate('title')}</DialogTitle>
          <DialogDescription>{translate('description')}</DialogDescription>
        </DialogHeader>
        {body}
      </DialogContent>
    </Dialog>
  );
}
