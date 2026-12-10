'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';

import type { ModernSiteImage, PlaceLocale } from '@/domains/places';
import { cn } from '@/shared/lib/utils';

function creditHostName(url: string | undefined) {
  if (!url) {
    return undefined;
  }

  try {
    const host = new URL(url).hostname.replace(/^www\./u, '');

    return host === 'commons.wikimedia.org' ? 'Wikimedia Commons' : host;
  }
  catch {
    return undefined;
  }
}

function descriptionAlt(image: ModernSiteImage, locale: PlaceLocale) {
  if (locale !== 'en' || !image.description) {
    return undefined;
  }

  return image.description.replace(/<[^>]*>/gu, '').trim() || undefined;
}

export function ModernSitePhotoCredit({
  image,
  className,
}: {
  image: ModernSiteImage;
  className?: string;
}) {
  const translate = useTranslations('Panel');
  const host = creditHostName(image.creditUrl);
  const label = translate('location.photoCredit', { credit: image.credit });

  return (
    <p className={cn('text-[11px] leading-4 text-muted-foreground', className)}>
      {image.creditUrl
        ? (
          <a
            href={image.creditUrl}
            target="_blank"
            rel="noreferrer"
            className="underline-offset-2 transition-colors hover:text-foreground hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {label}
            {host ? ` · ${host} ↗` : ' ↗'}
          </a>
        )
        : label}
    </p>
  );
}

type ModernSitePhotoProps = {
  image: ModernSiteImage | undefined;
  placeName: string;
  locale: PlaceLocale;
  isLoading?: boolean;
};

/** OpenBible thumbnail for a modern site, cropped to the card's 3:2 frame. */
export function ModernSitePhoto({
  image,
  placeName,
  locale,
  isLoading = false,
}: ModernSitePhotoProps) {
  const translate = useTranslations('Panel');
  const testId = 'modern-photo';
  const ratio = 'aspect-[3/2]';

  if (!image) {
    return isLoading
      ? (
        <div
          data-testid={`${testId}-loading`}
          aria-hidden
          className={cn(ratio, 'w-full animate-pulse bg-muted')}
        />
      )
      : null;
  }

  return (
    <figure data-testid={testId} className="w-full">
      <div
        className={cn('relative w-full overflow-hidden bg-muted', ratio)}
        style={{
          backgroundImage: image.placeholder
            ? `linear-gradient(${image.placeholder})`
            : undefined,
        }}
      >
        <Image
          src={image.url}
          alt={descriptionAlt(image, locale) ?? translate('location.photoAlt', { place: placeName })}
          width={512}
          height={512}
          loading="lazy"
          className="size-full object-cover"
        />
      </div>
    </figure>
  );
}
