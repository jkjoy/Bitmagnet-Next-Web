"use client";

import { useEffect, useRef } from "react";

type AdSenseWindow = Window & {
  adsbygoogle?: Record<string, never>[];
};

let adSenseScript: Promise<void> | undefined;

function loadAdSense(client: string) {
  adSenseScript ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");

    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
    script.onload = () => resolve();
    script.onerror = reject;
    document.head.appendChild(script);
  });

  return adSenseScript;
}

export function AdSenseUnit({ client, slot }: { client: string; slot: string }) {
  const unit = useRef<HTMLModElement>(null);
  const initializedUnit = useRef<HTMLModElement | null>(null);

  useEffect(() => {
    const element = unit.current;

    if (!element) return;

    loadAdSense(client)
      .then(() => {
        if (!element.isConnected || initializedUnit.current === element) return;

        const adWindow = window as AdSenseWindow;

        initializedUnit.current = element;
        (adWindow.adsbygoogle ??= []).push({});
      })
      .catch(() => {
        element.dataset.adStatus = "unfilled";
      });
  }, [client, slot]);

  return (
    <ins
      className="adsbygoogle"
      data-ad-client={client}
      data-ad-format="auto"
      data-ad-slot={slot}
      data-full-width-responsive="true"
      ref={unit}
      style={{ display: "block" }}
    />
  );
}
