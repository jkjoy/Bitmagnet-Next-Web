import clsx from "clsx";
import { getTranslations } from "next-intl/server";
import { z } from "zod";

import { AdSenseUnit } from "@/components/AdSenseUnit";
import { AdPlacement, getAdSenseClient, getAdSenseSlot } from "@/config/adsense";

const webUrl = z.string().trim().url().regex(/^https?:\/\//i);
const adSchema = z.object({
  enabled: z.boolean().default(true),
  title: z.string().trim().min(1),
  url: webUrl,
  description: z.string().trim().optional(),
  imageUrl: webUrl.optional().catch(undefined),
});

function getAd(placement: AdPlacement) {
  const config = process.env.ADS_CONFIG;

  if (!config) return null;

  try {
    const ads = JSON.parse(config);
    const ad = adSchema.safeParse(ads?.[placement]);

    return ad.success && ad.data.enabled ? ad.data : null;
  } catch {
    return null;
  }
}

export async function AdSlot({
  placement,
  className,
}: {
  placement: AdPlacement;
  className?: string;
}) {
  const ad = getAd(placement);
  const client = getAdSenseClient();
  const slot = getAdSenseSlot(placement);

  if (!ad && (!client || !slot)) return null;

  const t = await getTranslations("Ads");

  if (!ad && client && slot) {
    return (
      <aside
        className={clsx(
          "w-full min-w-0 has-[ins[data-ad-status=unfilled]]:hidden",
          className,
        )}
      >
        <span className="mb-1 block text-xs text-foreground-600">
          {t("advertisements")}
        </span>
        <AdSenseUnit key={`${client}:${slot}`} client={client} slot={slot} />
      </aside>
    );
  }

  if (!ad) return null;

  return (
    <aside className={clsx("w-full min-w-0", className)}>
      <a
        aria-label={t("linkLabel", { title: ad.title })}
        className="flex min-h-16 items-center gap-3 rounded-2xl border border-default-200 bg-content1/80 p-3 text-foreground transition-colors hover:bg-default-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        href={ad.url}
        rel="sponsored noopener noreferrer"
        target="_blank"
      >
        {ad.imageUrl && (
          <img
            alt=""
            className="h-12 w-12 shrink-0 rounded object-cover outline outline-1 outline-black/10 dark:outline-white/10 sm:h-14 sm:w-14"
            height={56}
            loading="lazy"
            referrerPolicy="no-referrer"
            src={ad.imageUrl}
            width={56}
          />
        )}
        <span className="min-w-0 flex-1 break-words">
          <span className="block text-xs text-foreground-600">{t("label")}</span>
          <span className="block text-balance text-sm font-semibold leading-snug">
            {ad.title}
          </span>
          {ad.description && (
            <span className="mt-0.5 block text-xs leading-relaxed text-foreground-600">
              {ad.description}
            </span>
          )}
        </span>
        <span aria-hidden="true" className="shrink-0 text-foreground-600">
          ↗
        </span>
      </a>
    </aside>
  );
}
