export type AdPlacement = "home" | "search" | "detail";

const slotVariables = {
  home: "ADSENSE_HOME_SLOT",
  search: "ADSENSE_SEARCH_SLOT",
  detail: "ADSENSE_DETAIL_SLOT",
} as const;

export function getAdSenseClient() {
  const client = process.env.ADSENSE_CLIENT?.trim();

  return client && /^ca-pub-\d{16}$/.test(client) ? client : null;
}

export function getAdSenseSlot(placement: AdPlacement) {
  const slot = process.env[slotVariables[placement]]?.trim();

  return slot && /^\d+$/.test(slot) ? slot : null;
}
